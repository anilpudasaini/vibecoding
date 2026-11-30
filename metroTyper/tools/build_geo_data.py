"""
Builds geo-data.js (real track shapes + station positions) for Metro Typer.

Inputs (Transport Victoria open data, filtered to METRO TRAIN with a streaming script):
  metro_lines.json        track shapes (GeoJSON lines, each tagged with SHORT_NAME = line name)
  metro_lines_stops.json  stops (GeoJSON points, STOP_NAME like "Flinders Street Station")
  lines.json              station order for each line, city -> outer

Usage:
  pip install numpy scipy
  python build_geo_data.py metro_lines.json metro_lines_stops.json lines.json ../geo-data.js
"""
import json, math, re, sys, collections
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra, connected_components

TRACKS, STOPS, LINES, OUT = (sys.argv[1:5] + [None] * 4)[:4]
TRACKS = TRACKS or "metro_lines.json"
STOPS = STOPS or "metro_lines_stops.json"
LINES = LINES or "lines.json"
OUT = OUT or "geo-data.js"

# --- work in metres around Melbourne so distances are easy -------------------
LAT0, LNG0 = -37.8, 144.9
KX = 111320 * math.cos(math.radians(37.8))   # metres per degree of longitude
KY = 110574                                   # metres per degree of latitude
to_m = lambda lng, lat: ((lng - LNG0) * KX, (lat - LAT0) * KY)
to_deg = lambda x, y: (round(x / KX + LNG0, 5), round(y / KY + LAT0, 5))

# --- 1. stations: average the platform stops of each station -----------------
def load_stops(path):
    stops = collections.defaultdict(list)
    for f in json.load(open(path))["features"]:
        m = re.fullmatch(r"(.+?) (Railway )?Station", f["properties"]["STOP_NAME"])
        if m:
            stops[m.group(1).lower()].append(to_m(*f["geometry"]["coordinates"]))
    return stops

def station_position(stops, name):
    pts = stops.get(name.lower()) or next(      # e.g. "Jolimont-MCG Station"
        (v for k, v in stops.items() if k.startswith(name.lower() + "-")), None)
    if not pts:
        return None
    pts = np.array(pts)
    near = pts[np.linalg.norm(pts - pts[0], axis=1) < 400]   # ignore same-name stops far away
    return near.mean(axis=0)

# --- 2. track network: merge close points, join neighbours -------------------
def make_graph(features, cell=3.0, join=7.0):
    index, pts, edges = {}, [], []
    def node(x, y):                              # points within ~3 m share one node
        key = (round(x / cell), round(y / cell))
        if key not in index:
            index[key] = len(pts); pts.append((x, y))
        return index[key]
    for f in features:
        prev = None
        for lng, lat in f["geometry"]["coordinates"]:
            n = node(*to_m(lng, lat))
            if prev is not None and prev != n:
                edges.append((prev, n))
            prev = n
    P = np.array(pts); tree = cKDTree(P)
    edges += list(tree.query_pairs(join))        # join shapes that meet at junctions
    E = np.array(edges); w = np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1) + 0.01
    N = len(P)
    M = coo_matrix((np.r_[w, w], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(N, N)).tocsr()
    # bridge small disconnected pieces (e.g. the Stony Point track) to the main network
    ncomp, lab = connected_components(M, directed=False)
    big = np.bincount(lab).argmax(); bi = np.where(lab == big)[0]; big_tree = cKDTree(P[bi]); bridges = []
    for c in range(ncomp):
        if c == big: continue
        ci = np.where(lab == c)[0]; d, j = big_tree.query(P[ci]); k = int(d.argmin())
        if d[k] < 400: bridges.append((ci[k], bi[j[k]]))
    if bridges:
        B = np.array(bridges); wb = np.linalg.norm(P[B[:, 0]] - P[B[:, 1]], axis=1) + 0.01
        M = M + coo_matrix((np.r_[wb, wb], (np.r_[B[:, 0], B[:, 1]], np.r_[B[:, 1], B[:, 0]])), shape=(N, N)).tocsr()
    return P, tree, M

# --- 3. clean the route -------------------------------------------------------
def despike(xy, window=5, max_back=900, tol=15):
    """Cut out-and-back excursions: where the route turns round, remove the whole detour."""
    xy = np.array(xy)
    for _ in range(400):
        n = len(xy)
        if n < 2 * window + 3: break
        v1 = xy[window:n - window] - xy[:n - 2 * window]; v2 = xy[2 * window:] - xy[window:n - window]
        l1 = np.hypot(v1[:, 0], v1[:, 1]) + 1e-9; l2 = np.hypot(v2[:, 0], v2[:, 1]) + 1e-9
        turned_back = np.where((v1[:, 0] * v2[:, 0] + v1[:, 1] * v2[:, 1]) / (l1 * l2) < -0.4)[0]
        if not len(turned_back): break
        tip = int(turned_back[0]) + window; best = None
        for k in range(max(0, tip - max_back), tip):          # find where the route comes back to
            d = np.linalg.norm(xy[tip + 1:tip + max_back + 1] - xy[k], axis=1); m = np.where(d < tol)[0]
            if len(m):
                j = tip + 1 + int(m[-1])
                if best is None or j - k > best[1] - best[0]: best = (k, j)
        if not best: break
        xy = np.vstack([xy[:best[0] + 1], xy[best[1]:]])
    return xy

def resample(xy, step):                          # evenly spaced points (8 m)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(xy, axis=0).T))]; t = np.r_[np.arange(0, d[-1], step), d[-1]]
    return np.stack([np.interp(t, d, xy[:, 0]), np.interp(t, d, xy[:, 1])], 1)

def smooth(xy, w=3, passes=3):                   # moving average removes small sideways zigzags
    first, last = xy[0].copy(), xy[-1].copy()
    for _ in range(passes):
        pad = np.vstack([np.repeat(xy[:1], w, 0), xy, np.repeat(xy[-1:], w, 0)]); k = np.ones(2 * w + 1) / (2 * w + 1)
        xy = np.stack([np.convolve(pad[:, 0], k, "valid"), np.convolve(pad[:, 1], k, "valid")], 1)
    xy[0], xy[-1] = first, last
    return xy

def rdp(pts, tol):                               # drop points that barely change the shape
    keep = [0, len(pts) - 1]; stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        if b <= a + 1: continue
        A, B = pts[a], pts[b]; AB = B - A; L2 = AB @ AB; seg = pts[a + 1:b] - A
        d = np.linalg.norm(seg, axis=1) if L2 == 0 else np.abs(AB[0] * seg[:, 1] - AB[1] * seg[:, 0]) / math.sqrt(L2)
        i = int(d.argmax())
        if d[i] > tol: keep.append(a + 1 + i); stack += [(a, a + 1 + i), (a + 1 + i, b)]
    return sorted(keep)

# --- 4. build each line --------------------------------------------------------
def main():
    tracks = [f for f in json.load(open(TRACKS))["features"] if f["properties"]["SHORT_NAME"] != "Replacement Bus"]
    stops = load_stops(STOPS); out = {}
    for line in json.load(open(LINES)):
        name = line["n"]
        own = [f for f in tracks if f["properties"]["SHORT_NAME"] == name]   # only this line's own track
        P, tree, M = make_graph(own or tracks)
        nodes, names = [], []
        for st in line["s"]:                                                   # snap stations to the track
            pos = station_position(stops, st)
            if pos is None: print(name, st, "NO STOP"); continue
            d, i = tree.query(pos)
            if d > 150: print(name, st, f"far from track: {d:.0f} m")
            nodes.append(i); names.append(st)
        path = []
        for a, b in zip(nodes, nodes[1:]):                                     # shortest track path between neighbours
            dist, pre = dijkstra(M, indices=a, return_predecessors=True); seg = [b]
            if not np.isfinite(dist[b]): print(name, "NO PATH to", b); seg = [b, a]
            else:
                while seg[-1] != a: seg.append(pre[seg[-1]])
            path += seg[::-1][:-1]
        path.append(nodes[-1])
        xy = smooth(resample(despike(P[path]), 8.0))
        idx, prev = [], 0
        for q in P[nodes]:                                                     # put each station on the cleaned route, in order
            d = np.linalg.norm(xy[prev:] - q, axis=1); j = prev + int(d.argmin())
            if idx and j <= idx[-1]: j = min(idx[-1] + 1, len(xy) - 1)
            if d.min() > 120: print(name, "station off route:", round(float(d.min())), "m")
            idx.append(j); prev = j
        keep = []
        for a, b in zip(idx, idx[1:]): keep += [a + j for j in rdp(xy[a:b + 1], 2.0)][:-1]
        keep = sorted(set(keep + [idx[-1]]))
        pts = [to_deg(*xy[j]) for j in keep]
        out[name] = {"names": names, "p": [c for q in pts for c in q], "s": [keep.index(j) for j in idx]}
        km = sum(math.dist(xy[a], xy[b]) for a, b in zip(keep, keep[1:])) / 1000
        print(f"{name}: {len(names)}/{len(line['s'])} stations, {km:.1f} km, {len(pts)} points")
    open(OUT, "w").write('const GEO={"lines":' + json.dumps(out, separators=(",", ":")) + "};\n")
    print("wrote", OUT)

if __name__ == "__main__":
    main()

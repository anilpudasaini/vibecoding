"""
Step 1: cut the huge Transport Victoria GeoJSON (500 MB+) down to just Metro trains.

Reads the file one feature at a time, so it never loads the whole thing into memory.
Works for both the lines file (tracks) and the stops file.

Usage:
  python filter_geo.py public_transport_lines.geojson metro_lines.json
  python filter_geo.py public_transport_stops.geojson metro_lines_stops.json

Needs the file to be "pretty printed" (one "{" on its own line per feature), as the
Transport Victoria downloads are.
"""
import json, math, sys

SRC, DST = sys.argv[1], sys.argv[2]

def features(path):
    """Yield one GeoJSON feature at a time by counting braces line by line."""
    buf, depth, started = None, 0, False
    with open(path, encoding="utf-8") as f:
        for line in f:
            s = line.strip()
            if not started:                       # skip the header until the "features" list
                started = s.startswith('"features"')
                continue
            if buf is None:
                if s in ("{", "{,"):
                    buf, depth = [line], 1
                continue
            buf.append(line)
            depth += s.count("{") - s.count("}")
            if depth <= 0:
                yield json.loads("".join(buf).rstrip().rstrip(","))
                buf = None

def thin(coords, step=10.0):
    """Keep a point only if it is at least ~10 m from the last kept point."""
    out = [coords[0]]
    for x, y in coords[1:-1]:
        if math.hypot((x - out[-1][0]) * 88000, (y - out[-1][1]) * 111000) >= step:
            out.append([round(x, 5), round(y, 5)])
    out.append([round(coords[-1][0], 5), round(coords[-1][1], 5)])
    return out

seen, kept, n = set(), [], 0
for ft in features(SRC):
    n += 1
    props = ft.get("properties") or {}
    if n % 20000 == 0:
        print("read", n, "kept", len(kept))
    # keep only Metro train features (any property saying METRO TRAIN)
    if not any(isinstance(v, str) and "METRO TRAIN" in v.upper() for v in props.values()):
        continue
    g = ft["geometry"]
    if g["type"] == "LineString":
        g["coordinates"] = thin(g["coordinates"])
    elif g["type"] == "MultiLineString":
        g["coordinates"] = [thin(c) for c in g["coordinates"]]
    elif g["type"] == "Point":
        g["coordinates"] = [round(c, 6) for c in g["coordinates"]]
    key = json.dumps(g["coordinates"])            # drop exact duplicates
    if key in seen:
        continue
    seen.add(key)
    kept.append(ft)

json.dump({"type": "FeatureCollection", "features": kept}, open(DST, "w", encoding="utf-8"), separators=(",", ":"))
print("done: read", n, "features, kept", len(kept))

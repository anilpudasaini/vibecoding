const B = "#004B99", R = "#CC122E", Y = "#F5BF00", C = "#00A1E3", G = "#00943D", P = "#F580B5";
const S = s => s.split(",");
const BU = "Flinders Street,Richmond,East Richmond,Burnley",
  HB = "Flinders Street,Jolimont,West Richmond,North Richmond,Collingwood,Victoria Park,Clifton Hill",
  NM = "Flinders Street,Southern Cross,North Melbourne",
  DG = "Flinders Street,Richmond,South Yarra,Hawksburn,Toorak,Armadale,Malvern,Caulfield",
  PK = "Town Hall,Anzac,South Yarra,Hawksburn,Toorak,Armadale,Malvern,Caulfield",
  DD = PK + ",Carnegie,Murrumbeena,Hughesdale,Oakleigh,Huntingdale,Clayton,Westall,Springvale,Sandown Park,Noble Park,Yarraman,Dandenong",
  WB = NM + ",South Kensington,Footscray,Seddon,Yarraville,Spotswood,Newport",
  CAM = BU + ",Hawthorn,Glenferrie,Auburn,Camberwell",
  RW = CAM + ",East Camberwell,Canterbury,Chatham,Union,Box Hill,Laburnum,Blackburn,Nunawading,Mitcham,Heatherdale,Ringwood",
  SK = "Flinders Street,Richmond,South Yarra,Prahran,Windsor,Balaclava,Ripponlea,Elsternwick";
const LINES = [
  { n: "Alamein", c: B, s: CAM + ",Riversdale,Willison,Hartwell,Burwood,Ashburton,Alamein" },
  { n: "Belgrave", c: B, s: RW + ",Heathmont,Bayswater,Boronia,Ferntree Gully,Upper Ferntree Gully,Upwey,Tecoma,Belgrave" },
  { n: "Lilydale", c: B, s: RW + ",Ringwood East,Croydon,Mooroolbark,Lilydale" },
  { n: "Glen Waverley", c: B, s: BU + ",Heyington,Kooyong,Tooronga,Gardiner,Glen Iris,Darling,East Malvern,Holmesglen,Jordanville,Mount Waverley,Syndal,Glen Waverley" },
  { n: "Hurstbridge", c: R, s: HB + ",Westgarth,Dennis,Fairfield,Alphington,Darebin,Ivanhoe,Eaglemont,Heidelberg,Rosanna,Macleod,Watsonia,Greensborough,Montmorency,Eltham,Diamond Creek,Wattle Glen,Hurstbridge" },
  { n: "Mernda", c: R, s: HB + ",Rushall,Merri,Northcote,Croxton,Thornbury,Bell,Preston,Regent,Reservoir,Ruthven,Keon Park,Thomastown,Lalor,Epping,South Morang,Middle Gorge,Hawkstowe,Mernda" },
  { n: "Craigieburn", c: Y, s: NM + ",Kensington,Newmarket,Ascot Vale,Moonee Ponds,Essendon,Glenbervie,Strathmore,Pascoe Vale,Oak Park,Glenroy,Jacana,Broadmeadows,Coolaroo,Roxburgh Park,Craigieburn" },
  { n: "Sunbury", c: C, s: "Town Hall,State Library,Parkville,Arden,South Kensington,Footscray,Middle Footscray,West Footscray,Tottenham,Sunshine,Albion,Ginifer,St Albans,Keilor Plains,Watergardens,Diggers Rest,Sunbury" },
  { n: "Upfield", c: Y, s: NM + ",Macaulay,Flemington Bridge,Royal Park,Jewell,Brunswick,Anstey,Moreland,Coburg,Batman,Merlynston,Fawkner,Gowrie,Upfield" },
  { n: "Pakenham", c: C, s: DD + ",Hallam,Narre Warren,Berwick,Beaconsfield,Officer,Cardinia Road,Pakenham,East Pakenham" },
  { n: "Cranbourne", c: C, s: DD + ",Lynbrook,Merinda Park,Cranbourne" },
  { n: "Frankston", c: G, s: DG + ",Glen Huntly,Ormond,McKinnon,Bentleigh,Patterson,Moorabbin,Highett,Southland,Cheltenham,Mentone,Parkdale,Mordialloc,Aspendale,Edithvale,Chelsea,Bonbeach,Carrum,Seaford,Kananook,Frankston" },
  { n: "Werribee", c: P, s: WB + ",Seaholme,Altona,Westona,Laverton,Aircraft,Williams Landing,Hoppers Crossing,Werribee" },
  { n: "Williamstown", c: P, s: WB + ",North Williamstown,Williamstown Beach,Williamstown" },
  { n: "Stony Point", c: G, s: "Frankston,Leawarra,Baxter,Somerville,Tyabb,Hastings,Bittern,Morradoo,Crib Point,Stony Point" },
  { n: "Sandringham", c: P, s: SK + ",Gardenvale,North Brighton,Middle Brighton,Brighton Beach,Hampton,Sandringham" }
].map(l => ({ ...l, s: S(l.s), tc: l.c === Y || l.c === P || l.c === C ? "#111" : "#fff" }));
const ANG = { Alamein: 0, Belgrave: 20, Lilydale: -15, "Glen Waverley": 40, Hurstbridge: -60, Mernda: -80, Craigieburn: -110, Sunbury: -145, Upfield: -100, Pakenham: 55, Cranbourne: 70, Frankston: 100, Werribee: 160, Williamstown: 140, Sandringham: 85 };
LINES.forEach(l => l.a = ANG[l.n]);
const FACTS = {
  "Stony Point": "The Stony Point line is one of Melbourne’s few suburban lines still run by diesel trains instead of electric ones.", Alamein: "The Alamein line is named after the suburb of Alamein, which was itself named for the WWII Battle of El Alamein in Egypt.",
  Belgrave: "Belgrave station sits right next to Puffing Billy, the heritage steam railway that chugs into the Dandenong Ranges.",
  Lilydale: "The Lilydale line is the gateway to the Yarra Valley, one of Victoria’s most famous wine regions.",
  "Glen Waverley": "Holmesglen station sits right beside the Holmesglen TAFE campus it serves.",
  Hurstbridge: "Eltham, on the Hurstbridge line, is famous for its mudbrick houses and artistic community.",
  Mernda: "The Mernda extension opened in 2018 and added three stations: Middle Gorge, Hawkstowe and Mernda.",
  Craigieburn: "Moonee Ponds, on the Craigieburn line, is the fictional suburban home of Dame Edna Everage.",
  Sunbury: "Rupertswood mansion in Sunbury is where the legend of the Ashes cricket trophy began in 1882.",
  Upfield: "The Upfield line runs alongside the Upfield bike path, a popular route for cyclists heading into the city.",
  Pakenham: "Pakenham is the last Metro stop on its line, but V/Line trains continue on into Gippsland.",
  Cranbourne: "Cranbourne is home to the Australian Garden, part of the Royal Botanic Gardens Cranbourne.",
  Frankston: "Caulfield station, on the way to Frankston, sits beside Caulfield Racecourse, home of the Caulfield Cup.",
  Werribee: "Werribee is home to Werribee Open Range Zoo and the grand Werribee Park Mansion.",
  Williamstown: "Williamstown was named after King William IV and is one of Melbourne’s oldest seaside settlements.",
  Sandringham: "Ripponlea station is named for Ripponlea, the grand 19th-century estate that is now open to visitors."
};
const WX = [["sunny", "☀️ Sunny"], ["cloudy", "☁️ Cloudy"], ["windy", "💨 Windy"], ["rain", "🌧️ Showers"], ["storm", "⛈️ Storm"], ["fog", "🌫️ Foggy"]];
const $ = id => document.getElementById(id), GAP = 150;
let score = 0, streak = 0, stErr = false, amb = [], thT, thI, nbuf, mode = "learn", dir = "out", L, st, idx, t0, typed, good, hints, timer, prev, revealed, over, sl, sp, pb, pd, pw, total, cp, mv, wasMv, last = 0, chug = 0, combo = 0, wxk = "sunny", raf;
const store = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) { } } };
/* 8-bit sound */
let ac, muted = false;
function init() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume() } catch (e) { } }
function tone(f, d, type = "square", v = .05, t = 0, to) { if (muted || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.linearRampToValueAtTime(to, s + d); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + d + .03) }
function noise(d, v = .04) { if (muted || !ac) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++)a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = v; s.buffer = b; s.connect(g); g.connect(ac.destination); s.start() }
const sfx = {
  key: () => tone(520 + Math.min(combo, 14) * 38, .05), err: () => tone(130, .16, "sawtooth", .07, 0, 70), hint: () => tone(330, .12, "triangle", .07, 0, 220),
  depart: () => { tone(220, .12, "square", .05, 0, 440); noise(.2) }, arrive: () => { tone(784, .08); tone(1175, .16, "square", .05, .09) },
  streak: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, .07, "square", .06, i * .06)), wx: () => [392, 494, 587, 494].forEach((f, i) => tone(f, .1, "triangle", .07, i * .08)), done: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .14, "square", .05, i * .11))
};
$("mute").onclick = () => { muted = !muted; $("mute").textContent = muted ? "🔇 Muted" : "🔊 Sound"; init(); if (muted) stopAmb(); else if (L && !over) ambient(wxk) };
function stopAmb() { amb.forEach(n => { try { n.stop() } catch (e) { } }); amb = []; clearTimeout(thT); clearInterval(thI) }
function nb() { if (!nbuf) { const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++)a[i] = Math.random() * 2 - 1; nbuf = b } return nbuf }
function thunder() { if (muted || !ac) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb(); f.type = "lowpass"; f.frequency.value = 160; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.6); s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t); s.stop(t + 1.7) }
function ambient(k) {
  stopAmb(); const sp = { rain: ["highpass", 3500, .8, .05], storm: ["highpass", 2500, .7, .07], windy: ["bandpass", 600, 1.2, .07], fog: ["bandpass", 250, .5, .025] }[k]; if (!sp || !ac || muted) return;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb(); s.loop = true; f.type = sp[0]; f.frequency.value = sp[1]; f.Q.value = sp[2]; g.gain.value = sp[3]; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(); amb.push(s);
  if (k === "windy") { const o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = .3; og.gain.value = .05; o.connect(og); og.connect(g.gain); o.start(); amb.push(o) }
  if (k === "storm") thT = setTimeout(() => { thunder(); thI = setInterval(thunder, 5000) }, 4700)
}
const fmt = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") };
function seg(id, fn) { $(id).onclick = e => { const b = e.target.closest("button"); if (!b) return;[...$(id).children].forEach(x => x.classList.toggle("on", x === b)); fn(b.dataset.v); buildMenu() } }
seg("modeSeg", v => mode = v); seg("dirSeg", v => dir = v);
function buildMenu() {
  $("lines").innerHTML = "";
  LINES.forEach((l, i) => {
    const b = document.createElement("button"); b.className = "chip"; b.style.setProperty("--c", l.c);
    const best = store.get("mt-" + l.n + mode + dir);
    b.innerHTML = `<i></i><span><b>${l.n}</b><small>${GEO.lines[l.n].names.length} stations</small>${best ? `<span class="best">Best ${fmt(+best)}</span>` : ""}</span>`;
    b.onclick = () => { init(); tone(660, .08); tone(880, .1, "square", .05, .08); start(i) }; $("lines").appendChild(b)
  })
}
function setWx(k) { wxk = k; ambient(k); $("stage").className = "stage w-" + k; $("wxb").textContent = WX.find(w => w[0] === k)[1] }
const Z0 = 16, WS = 256 * 2 ** Z0, RAD = Math.PI / 180;
const pxx = lng => (lng + 180) / 360 * WS, pyy = lat => { const s = Math.sin(lat * RAD); return (.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * WS };
const OX = pxx(144.9), OY = pyy(-37.8);
let PT, CUM, tiles = {}, zoom = 15, ha = null;
const zTarget = () => { const W = $("stage").clientHeight || 460, a = sl[idx], b = sl[Math.min(idx + 1, sl.length - 1)]; return Math.max(12.6, Math.min(17.3, Math.log2(.42 * W / Math.max(Math.abs(b - a), 50)) + 16)) };
const KEY = typeof CARTO_KEY === "string" ? CARTO_KEY : "";
const tileUrl = (z, x, y) => `https://${"abcd"[(x + y) & 3]}.basemaps.cartocdn.com/rastertiles/${mode === "recall" ? "voyager_nolabels" : "voyager"}/${z}/${x}/${y}@2x.png${KEY ? "?key=" + encodeURIComponent(KEY) : ""}`;
function build() {
  const G = GEO.lines[L.n], n = G.p.length / 2; let pts = []; for (let i = 0; i < n; i++)pts.push([pxx(G.p[2 * i]) - OX, pyy(G.p[2 * i + 1]) - OY]);
  let si = [...G.s]; if (dir === "in") { pts.reverse(); si = si.map(i => n - 1 - i).reverse() }
  CUM = [0]; for (let i = 1; i < n; i++)CUM.push(CUM[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  PT = pts; total = CUM[n - 1]; sl = si.map(i => CUM[i]); sp = si.map(i => pts[i]);
  tiles = {}; $("tiles").innerHTML = ""; ha = null; zoom = zTarget();
  const car = f => `<svg width="44" height="26" viewBox="-22 -13 44 26" style="position:absolute;left:-22px;top:-13px;overflow:visible" shape-rendering="crispEdges"><rect x="-14" y="-10" width="28" height="20" fill="#0f1f3f"/><rect x="-12" y="-8" width="24" height="16" fill="#cdd3da"/><rect x="-12" y="-8" width="24" height="3" fill="#eef1f4"/><rect x="-12" y="-1" width="24" height="6" fill="#14346e"/><rect x="-12" y="6" width="24" height="2" fill="#ffc928"/><rect x="-3" y="-6" width="6" height="3" fill="#8d96a3"/>${f ? '<rect x="12" y="-8" width="6" height="16" fill="#0f1f3f"/><rect x="12" y="-6" width="4" height="12" fill="#ffc928"/><rect x="16" y="-5" width="2" height="2" fill="#fff"/><rect x="16" y="3" width="2" height="2" fill="#fff"/>' : ""}</svg>`;
  $("trainEl").innerHTML = [0, 1, 2].map(i => `<div class="car" style="position:absolute;left:0;top:0;will-change:transform">${car(i === 0)}</div>`).join("")
}
function labels() { }
function pointAt(l) {
  let lo = 0, hi = CUM.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (CUM[m] <= l) lo = m; else hi = m }
  const a = PT[lo], b = PT[hi], t = (l - CUM[lo]) / ((CUM[hi] - CUM[lo]) || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}
function render() {
  const sg = $("stage"), W = sg.clientWidth, H = sg.clientHeight, cv = $("cv"), dpr = window.devicePixelRatio || 1;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr) }
  const p = pointAt(cp), k = 2 ** (zoom - 16), X = x => W / 2 + (x - p[0]) * k, Y = y => H / 2 + (y - p[1]) * k;
  const zt = Math.max(10, Math.min(18, Math.round(zoom))), sz = 256 * 2 ** (16 - zt), x0 = Math.floor((OX + p[0] - W / 2 / k) / sz), x1 = Math.floor((OX + p[0] + W / 2 / k) / sz), y0 = Math.floor((OY + p[1] - H / 2 / k) / sz), y1 = Math.floor((OY + p[1] + H / 2 / k) / sz);
  let need = 0, got = 0;
  for (let ty = y0; ty <= y1; ty++)for (let tx = x0; tx <= x1; tx++) {
    const key = zt + "/" + tx + "/" + ty + mode; need++; let im = tiles[key];
    if (!im) { im = new Image(); im.draggable = false; im.alt = ""; im.tz = zt; im.tx = tx; im.ty = ty; im.onload = () => { im.ld = 1 }; im.src = tileUrl(zt, tx, ty); $("tiles").appendChild(im); tiles[key] = im }
    if (im.ld) got++
  }
  for (const key in tiles) {
    const im = tiles[key], s0 = 256 * 2 ** (16 - im.tz), l = X(im.tx * s0 - OX), t = Y(im.ty * s0 - OY), s = s0 * k + 1;
    if (l > W + 300 || t > H + 300 || l + s < -300 || t + s < -300 || (im.tz !== zt && got >= need)) { im.remove(); delete tiles[key]; continue }
    im.style.cssText = `left:${l}px;top:${t}px;width:${s}px;height:${s}px;z-index:${im.tz === zt ? 2 : 1}`
  }
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = "round";
  let e = 0; while (e < CUM.length - 1 && CUM[e + 1] <= cp) e++;
  const line = (n, upTo, w, col, al) => { g.beginPath(); g.moveTo(X(PT[0][0]), Y(PT[0][1])); for (let i = 1; i <= n; i++)g.lineTo(X(PT[i][0]), Y(PT[i][1])); if (upTo) g.lineTo(X(p[0]), Y(p[1])); g.lineWidth = w; g.strokeStyle = col; g.globalAlpha = al; g.stroke(); g.globalAlpha = 1 };
  line(PT.length - 1, 0, 12, "#fff", .9); line(PT.length - 1, 0, 7, L.c, .55); line(e, 1, 15, "#fff", .95); line(e, 1, 10, L.c, 1);
  let lx = -1e9, ly = -1e9; g.font = "700 13px system-ui,sans-serif"; g.textBaseline = "middle";
  st.forEach((nm, i) => {
    const q = sp[i], x = X(q[0]), y = Y(q[1]); if (x < -60 || x > W + 220 || y < -30 || y > H + 30) return;
    const r = i === idx + 1 ? 8 : 6; g.fillStyle = i <= idx ? L.c : "#fff"; g.strokeStyle = L.c; g.lineWidth = 3; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.strokeRect(x - r, y - r, 2 * r, 2 * r);
    if (i === idx + 1) { g.globalAlpha = .35; g.lineWidth = 5; g.strokeRect(x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8); g.globalAlpha = 1 }
    if (mode !== "learn" && i > idx) return;
    if (!(i >= idx - 1 && i <= idx + 1) && Math.hypot(x - lx, y - ly) < 64) return; lx = x; ly = y;
    g.lineWidth = 4; g.strokeStyle = "#fff"; g.strokeText(nm, x + 12, y - 12); g.fillStyle = "#14213d"; g.fillText(nm, x + 12, y - 12)
  });
  const cars = $("trainEl").children, PITCH = 33 / k;
  const chordFind = (s0, dr) => {
    const A = pointAt(s0), f = d => { const q = pointAt(s0 + dr * d); return Math.hypot(q[0] - A[0], q[1] - A[1]) }; let lo = 0, hi = PITCH;
    while (f(hi) < PITCH && hi < PITCH * 8) hi *= 1.5; for (let j = 0; j < 14; j++) { const mid = (lo + hi) / 2; if (f(mid) < PITCH) lo = mid; else hi = mid } return s0 + dr * hi
  };
  const C = [chordFind(cp, 1), cp, chordFind(cp, -1)].map(pointAt);
  const AN = [Math.atan2(C[0][1] - C[1][1], C[0][0] - C[1][0]), Math.atan2(C[0][1] - C[2][1], C[0][0] - C[2][0]), Math.atan2(C[1][1] - C[2][1], C[1][0] - C[2][0])];
  for (let i = 0; i < 3; i++) {
    let ang = AN[i];
    if (cars[i]._a !== undefined) { const d = Math.atan2(Math.sin(ang - cars[i]._a), Math.cos(ang - cars[i]._a)); if (Math.abs(d) > 1.75) ang = cars[i]._a }
    cars[i]._a = ang; cars[i].style.transform = `translate(${X(C[i][0])}px,${Y(C[i][1])}px) rotate(${ang * 180 / Math.PI}deg) scale(1.25)`
  }
}
function loop(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
  if (L) {
    const d = sl[idx] - cp;
    if (Math.abs(d) > .4) { cp += Math.sign(d) * Math.min(Math.abs(d), Math.max(Math.abs(d) * 3, 80) * dt); mv = true; chug += dt; if (chug > .22) { chug = 0; noise(.07, .03) } }
    else { cp = sl[idx]; mv = false }
    zoom += (zTarget() - zoom) * Math.min(1, dt * 2.2);
    if (wasMv && !mv && !over) sfx.arrive(); wasMv = mv; render()
  }
  raf = requestAnimationFrame(loop)
}
function start(i) {
  L = LINES[i]; st = dir === "out" ? [...GEO.lines[L.n].names] : [...GEO.lines[L.n].names].reverse(); idx = 0; typed = good = hints = combo = score = streak = 0; stErr = false; t0 = 0; prev = 0; revealed = false; over = false; mv = wasMv = false; clearInterval(timer);
  $("menu").style.display = "none"; $("game").style.display = "block"; $("end").style.display = "none";
  const g = $("game"); g.style.setProperty("--c", L.c); g.style.setProperty("--tc", L.tc);
  const bd = $("badge"); bd.style.setProperty("--c", L.c); bd.style.setProperty("--tc", L.tc); bd.textContent = L.n + " line";
  build(); cp = 0; labels(); setWx(WX[Math.random() * WX.length | 0][0]);
  cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  $("inp").value = ""; $("inp").style.borderColor = L.c; $("inp").focus(); draw(); stats()
}
const tgt = () => st[idx + 1], mult = () => 1 + Math.min(4, Math.floor(streak / 3));
function pop(t, big) { const d = document.createElement("div"); d.className = "pop"; d.textContent = t; if (big) d.style.top = "110px"; $("stage").appendChild(d); setTimeout(() => d.remove(), 1200) }
function draw() {
  const t = tgt(), v = $("inp").value; let h = "";
  [...t].forEach((ch, i) => {
    if (i < v.length) { const ok = v[i] === ch; h += `<span class="${ok ? "ok" : "bad"}">${ok ? ch : (ch === " " ? "␣" : ch)}</span>` }
    else if (mode === "learn" || revealed) h += `<span class="rest">${ch}</span>`;
    else h += `<span class="rest">${i === 0 ? ch : (ch === " " ? " " : "_")}</span>`
  });
  $("prompt").innerHTML = h;
  $("hint").textContent = mode === "learn" ? "Next station:" : (revealed ? "Hint used — type it to continue" : "Next station (from memory — Tab for a hint):")
}
function stats() {
  const el = t0 ? performance.now() - t0 : 0, m = el / 60000;
  $("sT").textContent = fmt(el); $("sW").textContent = m > .02 ? Math.round(good / 5 / m) : 0;
  $("sA").textContent = typed ? Math.round(good / typed * 100) + "%" : "100%"; $("sP").textContent = idx + "/" + (st.length - 1); $("sS").textContent = score; $("sK").textContent = "x" + mult() + " · " + streak;
  $("bar").style.width = idx / (st.length - 1) * 100 + "%"
}
$("inp").addEventListener("input", () => {
  if (over) return; init(); const i = $("inp"), v = i.value, t = tgt();
  if (!t0) { t0 = performance.now(); timer = setInterval(stats, 250) }
  if (v.length > prev) { typed++; if (t.startsWith(v)) { good++; combo++; sfx.key() } else { combo = 0; stErr = true; sfx.err(); i.classList.remove("shake"); void i.offsetWidth; i.classList.add("shake") } }
  prev = v.length; draw();
  if (v === t) advance(); stats()
});
$("inp").addEventListener("keydown", e => {
  if (e.key === "Tab") { e.preventDefault(); if (mode === "recall" && !revealed) { revealed = true; hints++; sfx.hint(); draw() } }
  if (e.key === "Escape") menu()
});
function advance() {
  const w = tgt(), bad = stErr || revealed, om = mult(); streak = bad ? 0 : streak + 1; const m = mult(), pts = Math.round((w.length * 10 + (bad ? 0 : 50)) * m);
  score += pts; pop("+" + pts + (m > 1 ? " x" + m : "")); if (m > om) { pop("🔥 STREAK x" + m + "!", 1); sfx.streak() }
  stErr = false; idx++; prev = 0; revealed = false; $("inp").value = ""; labels();
  if (idx >= st.length - 1) { over = true; return setTimeout(() => { sfx.done(); finish() }, 900) }
  sfx.depart();
  if (idx % 4 === 0) { let k; do { k = WX[Math.random() * WX.length | 0][0] } while (k === wxk); setWx(k); setTimeout(sfx.wx, 250) }
  draw()
}
function finish() {
  stopAmb(); clearInterval(timer); stats();
  const el = performance.now() - t0, m = el / 60000, wpm = Math.round(good / 5 / m), acc = typed ? Math.round(good / typed * 100) : 100, key = "mt-" + L.n + mode + dir, old = +store.get(key);
  const nb = !old || el < old; if (nb) store.set(key, String(Math.round(el)));
  const e = $("end"); e.style.display = "block"; e.style.setProperty("--c", L.c); e.style.setProperty("--tc", L.tc);
  const rk = acc >= 97 && wpm >= 50 ? "Network Legend" : acc >= 95 ? "Station Master" : acc >= 90 ? "Senior Driver" : acc >= 80 ? "Conductor" : "Trainee Driver";
  e.innerHTML = `<div class="conf" id="conf"></div><h2>🏁 ${st[st.length - 1]} — all stations reached!</h2><div class="rank">${rk}</div><div>${nb ? "🎉 New personal best on this line!" : "Best: " + fmt(old)}</div>
 <div class="res"><div><b>${score}</b><span>SCORE</span></div><div><b>${fmt(el)}</b><span>TIME</span></div><div><b>${wpm}</b><span>WPM</span></div><div><b>${acc}%</b><span>ACCURACY</span></div><div><b>${hints}</b><span>HINTS</span></div></div>
 <div class="ticket"><b>🎫 Did you know?</b><p style="margin:8px 0 0">${FACTS[L.n]}</p><p style="margin:8px 0 0;color:var(--mut)">Flinders Street Station opened in 1854, and “meet me under the clocks” has been Melburnians’ catch-up line ever since.</p></div>
 <button class="primary" style="--c:${L.c};--tc:${L.tc}" id="again">Run it again</button><button class="ghost" id="other">Choose another line</button>`;
  const cf = $("conf"), cl = [L.c, "#FFBE00", "#fff", "#BE1014", "#279FD5", "#028430"];
  for (let i = 0; i < 70; i++) { const q = document.createElement("i"); q.style.cssText = `left:${Math.random() * 100}%;background:${cl[i % 6]};animation-duration:${2 + Math.random() * 2}s;animation-delay:${Math.random()}s`; cf.appendChild(q) }
  $("again").onclick = () => start(LINES.indexOf(L)); $("other").onclick = menu; $("inp").blur(); e.scrollIntoView({ behavior: "smooth", block: "center" })
}
function menu() { stopAmb(); clearInterval(timer); cancelAnimationFrame(raf); L = null; over = true; $("game").style.display = "none"; $("menu").style.display = "block"; buildMenu() }
$("back").onclick = menu;
function enter() { const sp = $("splash"); if (!sp || sp.classList.contains("out")) return; init();[523, 659, 784, 1047].forEach((f, i) => tone(f, .1, "square", .06, i * .09)); sp.classList.add("out"); setTimeout(() => sp.remove(), 600) }
$("splash").addEventListener("pointerdown", enter); addEventListener("keydown", enter);
buildMenu();

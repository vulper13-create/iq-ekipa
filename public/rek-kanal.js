/* Kanaly pod miastem: rysowane kodem, piksel w piksel w skali postaci (kafel 16x16).
   Kazda komorka dostaje wariant z hasza, sciany maja front tylko od strony przejscia. */
const H = (x, y, s) => { let h = (Math.imul(x + 101, 0x9E3779B1) + Math.imul(y + 211, 0x85EBCA6B) + Math.imul(s + 307, 0xC2B2AE35)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D) >>> 0; h ^= h >>> 12; h = Math.imul(h, 0x297A2D39) >>> 0; h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const mix = (a, b, t) => { const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const PAL = { brick: ["#4A5675", "#434E6B", "#515E7F", "#3D4863"], mortar: "#2B3350", cap: "#6C7A9E", capLo: "#566386", base: "#232A44", rockA: "#1B2038", rockB: "#222845", rockC: "#2A3152", floorA: ["#8794AE", "#7E8BA6", "#919EB8", "#7A879F"], seam: "#5E6A86", seamLo: "#6B7794", hi: "#A8B4CB", dark: "#4D5873", water: ["#2F6F66", "#2A645C"], waterHi: "#58B79A", waterDk: "#1F4F4A", foam: "#9FE0C4", sludge: "#5D7A2E", sludgeHi: "#8FAE45", sludgeDk: "#3F5620", moss: "#4E8A3C", mossHi: "#79B554", rust: "#9A5B34", rustHi: "#C58656", pipe: "#7C8AA8", pipeHi: "#A9B6CF", pipeDk: "#55617E", lamp: "#FFD866", lampDk: "#C9953A" };

export function kanalCanvas(M, fr, cv) {
  const w = M.w, h = M.h, c = cv(w * 16, h * 16), g = c.getContext("2d");
  const ch = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? "C" : M.g[y][x]);
  const wall = (x, y) => ch(x, y) === "C" || ch(x, y) === "V";
  const wat = (x, y) => ch(x, y) === "~";
  const R = (col, x, y, ww, hh) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = ch(x, y), X = x * 16, Y = y * 16, r = (s) => H(x, y, s);
    const P = (col, a, b, ww = 1, hh = 1) => R(col, X + a, Y + b, ww, hh);
    if (q === "C") { if (!wall(x, y + 1)) face(P, r, x, y); else top(P, r, wall(x, y - 1), wall(x - 1, y), wall(x + 1, y)); continue; }
    if (wat(x, y)) { water(P, r, fr, x, y, wall(x, y - 1), !wat(x, y + 1), wat(x - 1, y) || wall(x - 1, y), wat(x + 1, y) || wall(x + 1, y)); continue; }
    floor(P, r, x, y, wall(x, y - 1) || wat(x, y - 1), wall(x - 1, y), wall(x + 1, y), q);
    if (q === "e") sludge(P, r, fr);
    if (q === "K") rubble(P, r);
    if (q === "N") hatch(P, r);
    if (q === "l") lantern(P);
  }
  return c;
}
function floor(P, r, x, y, nUp, nL, nR, q) {
  P(PAL.floorA[(r(1) * 4) | 0], 0, 0, 16, 16);
  /* plyty 8x8 z przesunieciem co drugi rzad */
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const o = j ? 4 : 0, a = ((r(10 + i + j * 2) * 4) | 0); P(PAL.floorA[a], i * 8 - o + (o && i === 0 ? 0 : 0), j * 8, 8, 8); }
  for (let j = 0; j < 2; j++) { P(PAL.seam, 0, j * 8 + 7, 16, 1); P(PAL.seamLo, 0, j * 8, 16, 1); const o = j ? 4 : 0; for (let i = 0; i < 3; i++) { const sx = (i * 8 + o) % 16; P(PAL.seam, sx, j * 8, 1, 8); P(PAL.seamLo, (sx + 1) % 16, j * 8 + 1, 1, 6); } }
  /* pekniecie, plama, kratka */
  if (r(2) < 0.18) { const sx = 2 + ((r(3) * 10) | 0), sy = 2 + ((r(4) * 8) | 0); P(PAL.dark, sx, sy, 1, 2); P(PAL.dark, sx + 1, sy + 2, 1, 2); P(PAL.dark, sx + 1, sy + 4, 2, 1); }
  if (r(5) < 0.2) { const sx = (r(6) * 10) | 0, sy = (r(7) * 10) | 0; P("#6F7B96", sx, sy, 5, 3); P("#6F7B96", sx + 1, sy + 3, 3, 1); P("#7B87A1", sx + 1, sy + 1, 2, 1); }
  if (r(8) < 0.05 && q === "c") { P(PAL.dark, 3, 3, 10, 10); P("#2E3550", 4, 4, 8, 8); for (let k = 0; k < 4; k++) P("#7A879F", 4 + k * 2 + (k > 1 ? 0 : 0), 4, 1, 8); P("#3E4764", 4, 7, 8, 1); }
  if (r(9) < 0.12) { const sx = 3 + ((r(13) * 8) | 0), sy = 3 + ((r(14) * 8) | 0); P("#56A8A2", sx, sy, 3, 1); P("#7FD0C6", sx, sy, 1, 1); } /* kalu\u017ca */
  /* cien od sciany z gory i z bokow */
  if (nUp) { P("rgba(15,20,40,.55)", 0, 0, 16, 3); P("rgba(15,20,40,.3)", 0, 3, 16, 2); }
  if (nL) { P("rgba(15,20,40,.35)", 0, 0, 2, 16); }
  if (nR) { P("rgba(15,20,40,.35)", 14, 0, 2, 16); }
}
/* front sciany (tam, gdzie mozna podejsc): cegly, rury, mech, cieknaca woda */
function face(P, r, x, y) {
  P(PAL.mortar, 0, 0, 16, 16);
  for (let j = 0; j < 4; j++) { const o = j % 2 ? 4 : 0; for (let i = -1; i < 3; i++) { const bx = i * 8 + o, ww = 7, col = PAL.brick[(r(20 + i + j * 3) * 4) | 0], x0 = Math.max(0, bx), x1 = Math.min(16, bx + ww); if (x1 <= x0) continue; P(col, x0, j * 4, x1 - x0, 3); P("rgba(255,255,255,.10)", x0, j * 4, x1 - x0, 1); P("rgba(0,0,0,.18)", x0, j * 4 + 2, x1 - x0, 1); } }
  P(PAL.cap, 0, 0, 16, 1); P(PAL.capLo, 0, 1, 16, 1); /* gorna krawedz */
  P(PAL.base, 0, 14, 16, 2); P("#34405F", 0, 13, 16, 1); /* cokol, mokry */
  const k = r(30);
  if (k < 0.2) { /* rura pozioma z obejmami */ P(PAL.pipeDk, 0, 5, 16, 5); P(PAL.pipe, 0, 5, 16, 3); P(PAL.pipeHi, 0, 5, 16, 1); P("#3B4560", 0, 10, 16, 1); for (const bx of [2, 11]) { P("#38425E", bx, 4, 3, 7); P(PAL.pipeHi, bx, 4, 1, 7); } if (r(31) < 0.5) { P(PAL.rust, 6, 8, 3, 2); P(PAL.rustHi, 6, 8, 1, 1); } }
  else if (k < 0.34) { /* mech */ for (let i = 0; i < 9; i++) { const mx = (r(40 + i) * 15) | 0, my = 2 + ((r(50 + i) * 11) | 0); P(PAL.moss, mx, my, 2, 1 + ((r(60 + i) * 2) | 0)); if (r(70 + i) < 0.5) P(PAL.mossHi, mx, my, 1, 1); } }
  else if (k < 0.46) { /* wylot z kratka i woda */ P("#161B30", 3, 3, 10, 9); P("#0F1426", 4, 4, 8, 7); for (let i = 0; i < 4; i++) P("#7A879F", 4 + i * 2, 4, 1, 7); P("#7A879F", 4, 7, 8, 1); P("#58B79A", 6, 12, 2, 2); P("#58B79A", 7, 14, 1, 2); }
  else if (k < 0.54) { /* lampa */ P("#2A2F48", 6, 2, 4, 2); P("#2A2F48", 7, 4, 2, 1); P(PAL.lampDk, 5, 5, 6, 6); P(PAL.lamp, 6, 6, 4, 4); P("#FFF3B0", 7, 7, 2, 2); P("rgba(255,216,102,.18)", 3, 4, 10, 10); }
  else if (k < 0.60) { /* drabinka */ P("#9AA6BD", 4, 0, 1, 14); P("#9AA6BD", 11, 0, 1, 14); for (let j = 1; j < 14; j += 3) P("#B8C2D8", 4, j, 8, 1); P("#56617E", 5, 0, 1, 14); }
  else if (k < 0.66) { /* plama wilgoci */ P("rgba(20,30,50,.35)", 2, 1, 6, 6); P("rgba(20,30,50,.3)", 3, 7, 3, 4); P("rgba(88,183,154,.5)", 4, 11, 1, 2); }
  else if (k < 0.72) { /* graffiti IQ */ P("#E8B93A", 3, 5, 1, 5); P("#E8B93A", 5, 5, 3, 1); P("#E8B93A", 5, 9, 3, 1); P("#E8B93A", 5, 6, 1, 3); P("#E8B93A", 7, 6, 1, 3); P("#E8B93A", 7, 8, 1, 2); }
  else if (r(80) < 0.25) { P("#27304C", (r(81) * 12) | 0, 3 + ((r(82) * 8) | 0), 3, 1); }
}
/* gorna powierzchnia muru: ciemny kamien z krawedzia swiatla od strony przejsc */
function top(P, r, nU, nL, nR) {
  P(PAL.rockA, 0, 0, 16, 16);
  for (let i = 0; i < 6; i++) { const a = (r(90 + i) * 14) | 0, b = (r(100 + i) * 14) | 0; P(r(110 + i) < 0.5 ? PAL.rockB : PAL.rockC, a, b, 2 + ((r(120 + i) * 3) | 0), 1 + ((r(130 + i) * 2) | 0)); }
  if (!nU) P("#323A5E", 0, 0, 16, 1); if (!nL) P("#2C3454", 0, 0, 1, 16); if (!nR) P("#2C3454", 15, 0, 1, 16);
}
function water(P, r, fr, x, y, nUp, edgeDown, nL, nR) {
  P(PAL.water[(x + y + fr) & 1], 0, 0, 16, 16);
  for (let k = 0; k < 4; k++) { const sx = (((r(140 + k) * 12) | 0) + fr * 3 + k) % 13, sy = 2 + k * 3 + ((r(150 + k) * 2) | 0); P(PAL.waterHi, sx, sy, 3, 1); P(PAL.waterDk, sx + 1, sy + 1, 2, 1); }
  if (r(160) < 0.25) { const sx = (3 + fr * 2 + ((r(161) * 8) | 0)) % 14, sy = (r(162) * 12) | 0; P(PAL.foam, sx, sy, 1, 1); P(PAL.foam, sx + 1, sy, 1, 1); }
  if (nUp) { P("rgba(8,16,28,.45)", 0, 0, 16, 4); } else { P(PAL.waterDk, 0, 0, 16, 1); }
  if (edgeDown) { P("#8D9AB5", 0, 14, 16, 2); P("#A8B4CB", 0, 14, 16, 1); P(PAL.waterDk, 0, 13, 16, 1); }
  if (!nL) P(PAL.waterDk, 0, 0, 1, 16); if (!nR) P(PAL.waterDk, 15, 0, 1, 16);
}
function sludge(P, r, fr) {
  const blobs = [[2, 3, 6, 4], [8, 8, 6, 5], [1, 10, 4, 3], [9, 1, 5, 3]];
  blobs.forEach(([a, b, ww, hh], i) => { if (r(170 + i) < 0.85) { P(PAL.sludgeDk, a, b + 1, ww, hh); P(PAL.sludge, a + 1, b, ww - 2, hh); P(PAL.sludge, a, b + 1, ww, hh - 1); P(PAL.sludgeHi, a + 1, b, 2, 1); } });
  for (let k = 0; k < 3; k++) { const bx = 2 + ((r(180 + k) * 11) | 0), by = 2 + ((r(190 + k) * 10) | 0), on = (fr + k) & 1; if (on) { P("#C8E37A", bx, by, 1, 1); P("rgba(255,255,255,.6)", bx, by - 1, 1, 1); } }
}
function rubble(P, r) {
  P("rgba(10,14,30,.5)", 2, 12, 12, 3); P("#5B6586", 3, 5, 10, 8); P("#5B6586", 5, 3, 6, 3); P("#7C88AA", 4, 5, 4, 3); P("#7C88AA", 6, 3, 3, 2); P("#3A4363", 3, 11, 10, 2); P("#4B5576", 9, 7, 3, 4);
  P("#2B3350", 7, 8, 1, 3); P("#2B3350", 8, 6, 3, 1);
  if (r(200) < 0.5) { P(PAL.mossHi, 4, 4, 2, 1); P(PAL.moss, 3, 5, 2, 1); }
}
function hatch(P, r) {
  P("#2B3350", 0, 0, 16, 16); P("#6C7A9E", 1, 1, 14, 14); P("#161B30", 2, 2, 12, 12); P("#0B0F20", 3, 3, 10, 10);
  P("#9AA6BD", 4, 3, 1, 10); P("#9AA6BD", 11, 3, 1, 10); for (let j = 4; j < 13; j += 3) P("#B8C2D8", 4, j, 8, 1);
  P(PAL.lamp, 7, 1, 2, 1);
}
function lantern(P) { P("#2A2F48", 7, 1, 2, 3); P(PAL.lampDk, 5, 4, 6, 7); P(PAL.lamp, 6, 5, 4, 5); P("#FFF3B0", 7, 6, 2, 3); }
/* chodnik/bruk miasta: plyty z wariantami, pekniecia, krawezniki od strony trawy */
export function brukTile(g, x, y, ch) {
  const X = x * 16, Y = y * 16, r = (s) => H(x, y, s), P = (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(X + a, Y + b, w, h); };
  const base = ["#C3C8D4", "#BCC1CE", "#C9CEDA", "#B8BDCA"];
  P(base[(r(1) * 4) | 0], 0, 0, 16, 16);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) P(base[(r(5 + i + j * 2) * 4) | 0], i * 8, j * 8, 8, 8);
  P("#A3A9BA", 0, 7, 16, 1); P("#A3A9BA", 7, 0, 1, 16); P("#D6DAE4", 0, 0, 16, 1); P("#D6DAE4", 0, 8, 16, 1); P("#D6DAE4", 8, 0, 1, 16); P("#D6DAE4", 0, 0, 1, 16);
  if (r(2) < 0.16) { const sx = 2 + ((r(3) * 10) | 0), sy = 2 + ((r(4) * 9) | 0); P("#8C93A8", sx, sy, 1, 2); P("#8C93A8", sx + 1, sy + 2, 1, 2); P("#8C93A8", sx + 1, sy + 4, 2, 1); }
  if (r(9) < 0.14) { const sx = (r(10) * 10) | 0, sy = (r(11) * 10) | 0; P("#AEB4C5", sx, sy, 5, 3); P("#AEB4C5", sx + 1, sy + 3, 3, 1); }
  if (r(12) < 0.06) { P("#8FB5A0", 3 + ((r(13) * 9) | 0), 5 + ((r(14) * 7) | 0), 2, 1); P("#6FA06F", 5, 13, 1, 1); } /* chwast w szczelinie */
  if (r(15) < 0.05) { const sx = 3 + ((r(16) * 8) | 0), sy = 3 + ((r(17) * 8) | 0); P("#7CC9E8", sx, sy, 3, 1); P("#B5E6F7", sx, sy, 1, 1); }
  const grassAt = (dx, dy) => { const q = ch(x + dx, y + dy); return q === "." || q === "," || q === "f"; };
  if (grassAt(0, -1)) { P("#8F96AB", 0, 0, 16, 1); P("#6F7690", 0, 1, 16, 1); }
  if (grassAt(0, 1)) { P("#E3E6EE", 0, 14, 16, 1); P("#8F96AB", 0, 15, 16, 1); }
  if (grassAt(-1, 0)) { P("#8F96AB", 0, 0, 1, 16); P("#6F7690", 1, 0, 1, 16); }
  if (grassAt(1, 0)) { P("#E3E6EE", 14, 0, 1, 16); P("#8F96AB", 15, 0, 1, 16); }
}

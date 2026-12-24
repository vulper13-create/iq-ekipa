/* Teren na zewnatrz: trawa z plamami tonow, wysoka trawa z czarnymi obrysami i falowaniem, sciezka z krawedzia. Wszystko 16x16, piksel w piksel. */
const H = (x, y, s) => { let h = (Math.imul(x + 101, 0x9E3779B1) + Math.imul(y + 211, 0x85EBCA6B) + Math.imul(s + 307, 0xC2B2AE35)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D) >>> 0; h ^= h >>> 12; h = Math.imul(h, 0x297A2D39) >>> 0; h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const noise = (x, y, sc, s) => { const fx = x / sc, fy = y / sc, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sm = (t) => t * t * (3 - 2 * t), a = H(ix, iy, s), b = H(ix + 1, iy, s), c = H(ix, iy + 1, s), d = H(ix + 1, iy + 1, s); return (a + (b - a) * sm(tx)) * (1 - sm(ty)) + (c + (d - c) * sm(tx)) * sm(ty); };
const TONES = ["#5FB651", "#69BE5A", "#73C763", "#7ED16C"];
const mk = (g, X, Y) => (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(X + a, Y + b, w, h); };
export function trawa(g, x, y, ch) {
  const X = x * 16, Y = y * 16, P = mk(g, X, Y), r = (s) => H(x, y, s);
  const t = noise(x, y, 4.5, 3) * 0.7 + noise(x, y, 1.6, 9) * 0.3, ti = Math.max(0, Math.min(3, Math.floor(t * 4.6 - 0.3)));
  P(TONES[ti], 0, 0, 16, 16);
  const dk = ti > 0 ? TONES[ti - 1] : "#55AA48", lt = ti < 3 ? TONES[ti + 1] : "#8BDB78";
  /* delikatna kratka wzoru jak w FRLG (naprzemienne pasy), przesunieta losowo, zeby nie bylo siatki */
  for (let j = 0; j < 4; j++) { const ox = ((j + ((r(1) * 2) | 0)) % 2) * 8; P(dk, ox + ((r(2 + j) * 4) | 0), j * 4 + 1, 5, 1); }
  /* kepki trawy: V z 3 pikseli */
  const n = 3 + ((r(20) * 3) | 0);
  for (let i = 0; i < n; i++) { const tx = 2 + ((r(30 + i) * 12) | 0), ty = 3 + ((r(40 + i) * 11) | 0); P(dk, tx, ty, 1, 1); P(lt, tx - 1, ty - 1, 1, 1); P(lt, tx + 1, ty - 1, 1, 1); P(dk, tx - 1, ty - 2, 1, 1) ; }
  for (let i = 0; i < 5; i++) P(dk, (r(50 + i) * 16) | 0, (r(60 + i) * 16) | 0, 1, 1);
  if (r(70) < 0.13) { const fx = 2 + ((r(71) * 11) | 0), fy = 3 + ((r(72) * 10) | 0), c = ["#FFFFFF", "#FFE15A", "#F26A8D", "#9CC9FF"][(r(73) * 4) | 0]; P(c, fx, fy, 1, 1); P(c, fx - 1, fy + 1, 1, 1); P(c, fx + 1, fy + 1, 1, 1); P(c, fx, fy + 2, 1, 1); P("#F2B544", fx, fy + 1, 1, 1); P("#3E8E3A", fx, fy + 3, 1, 1); }
  if (r(80) < 0.07) { const cx = 3 + ((r(81) * 9) | 0), cy = 4 + ((r(82) * 8) | 0); P("#3F8F3C", cx, cy, 2, 1); P("#3F8F3C", cx + 1, cy - 1, 1, 3); P("#3F8F3C", cx - 1, cy + 1, 1, 1); P("#5FB651", cx + 1, cy, 1, 1); }
  if (r(90) < 0.04) { const sx = 2 + ((r(91) * 11) | 0), sy = 5 + ((r(92) * 8) | 0); P("#9AA2B4", sx, sy, 2, 1); P("#C6CDDB", sx, sy, 1, 1); P("#6C748A", sx + 1, sy + 1, 2, 1); }
}
/* blade: obrys ciemny, wypelnienie dwutonowe, wierzcholek odchylony o lean */
function blade(P, bx, by, h, lean) {
  const OUT = "#1E5B2E", MID = "#3F9A45", LIT = "#86DD6F";
  for (let i = 0; i < h; i++) { const x = bx + Math.round(lean * (i / (h - 1))), y = by - i; P(OUT, x - 1, y, 1, 1); P(OUT, x + 1, y, 1, 1); }
  P(OUT, bx + lean, by - h, 1, 1); P(OUT, bx + lean - 1, by - h + 1, 3, 1);
  for (let i = 0; i < h; i++) { const x = bx + Math.round(lean * (i / (h - 1))), y = by - i; P(i % 2 ? LIT : MID, x, y, 1, 1); }
}
export function wysoka(g, x, y, fr) {
  const X = x * 16, Y = y * 16, P = mk(g, X, Y), r = (s) => H(x, y, s);
  P("#4C9E4D", 0, 0, 16, 16); P("#448F46", 0, 8, 16, 8);
  for (let i = 0; i < 8; i++) P("#3A8040", (r(100 + i) * 15) | 0, (r(110 + i) * 15) | 0, 2, 1);
  const cl = [[3, 8], [11, 8], [7, 15], [0, 15], [14, 15], [4, 4], [12, 4]];
  const order = [[4, 4], [12, 4], [3, 10], [11, 10], [7, 15], [0, 15], [15, 15]];
  order.forEach(([cx, cy], i) => {
    const ph = r(120 + i) < 0.5 ? 1 : -1, sw = fr ? ph : -ph, hh = 6 + ((r(130 + i) * 3) | 0);
    blade(P, cx - 1, cy + 3, hh - 1, sw);
    blade(P, cx + 1, cy + 3, hh, -sw > 0 ? 1 : 0 + (sw > 0 ? 0 : -1));
    blade(P, cx, cy + 3, hh + 1, sw);
  });
}
export function sciezka(g, x, y, ch) {
  const X = x * 16, Y = y * 16, P = mk(g, X, Y), r = (s) => H(x, y, s), base = ["#EBD9A0", "#E9D79E", "#EDDBA3"][(r(1) * 3) | 0];
  P(base, 0, 0, 16, 16);
  for (let i = 0; i < 9; i++) P(r(10 + i) < 0.5 ? "#D8C486" : "#F5E8BE", (r(20 + i) * 16) | 0, (r(30 + i) * 16) | 0, 1 + ((r(40 + i) * 2) | 0), 1);
  if (r(50) < 0.15) { const sx = 2 + ((r(51) * 11) | 0), sy = 2 + ((r(52) * 11) | 0); P("#B8A272", sx, sy, 2, 1); P("#D5C490", sx, sy + 1, 2, 1); }
  const gr = (dx, dy) => { const q = ch(x + dx, y + dy); return q !== "_" && q !== "D" && q !== "v" && q !== "m" && q !== "n"; };
  if (gr(0, -1)) { P("#C9B47A", 0, 0, 16, 1); P("#DCCB92", 0, 1, 16, 1); }
  if (gr(0, 1)) { P("#C9B47A", 0, 15, 16, 1); P("#DCCB92", 0, 14, 16, 1); }
  if (gr(-1, 0)) { P("#C9B47A", 0, 0, 1, 16); P("#DCCB92", 1, 0, 1, 16); }
  if (gr(1, 0)) { P("#C9B47A", 15, 0, 1, 16); P("#DCCB92", 14, 0, 1, 16); }
}

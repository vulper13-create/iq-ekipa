// Model 3D z rzutu: sciany, okna, drzwi i osprzet odczytane z linii PDF (CAD). Tu tylko odczyt, rysowanie jest w view3d.js.
import * as G from "./plan-geo.js?v=102";
import * as Y from "./symbols.js?v=102";
import { furniture } from "./furn3d.js?v=102";
const fold = (s) => String(s).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const mul = (m, t) => [m[0] * t[0] + m[2] * t[1], m[1] * t[0] + m[3] * t[1], m[0] * t[2] + m[2] * t[3], m[1] * t[2] + m[3] * t[3], m[0] * t[4] + m[2] * t[5] + m[4], m[1] * t[4] + m[3] * t[5] + m[5]];
/* sciezki z gruboscia, barwa i nazwa warstwy CAD: { S: [x1, y1, x2, y2, luk?], w, c, l } */
export function paths(ops, O, base, name) {
  const out = []; let m = base, w = 1, col = 0, path = null; const st = [], mc = [], pt = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]], k0 = Math.sqrt(Math.abs(base[0] * base[3] - base[1] * base[2]));
  const add = (a, b, q) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-3) path.push([a[0], a[1], b[0], b[1], q]); };
  ops.fnArray.forEach((f, i) => {
    const a = ops.argsArray[i];
    if (f === O.save) st.push([m, w, col]); else if (f === O.restore) { const q = st.pop(); if (q) [m, w, col] = q; } else if (f === O.transform) m = mul(m, a); else if (f === O.setLineWidth) w = a[0]; else if (f === O.setStrokeRGBColor) col = (a[0] << 16) | (a[1] << 8) | a[2];
    else if (f === O.paintFormXObjectBegin) { st.push([m, w, col]); if (a && a[0]) m = mul(m, a[0]); } else if (f === O.paintFormXObjectEnd) { const q = st.pop(); if (q) [m, w, col] = q; }
    else if (f === O.beginMarkedContentProps) mc.push(a && a[0] === "OC" && a[1] ? name(a[1].id) : ""); else if (f === O.beginMarkedContent) mc.push(""); else if (f === O.endMarkedContent) mc.pop();
    else if (f === O.constructPath) {
      path = path || []; const [T, V] = a; let k = 0, c = [0, 0], s = c;
      for (const t of T) {
        if (t === O.rectangle) { const x = V[k++], y = V[k++], W = V[k++], h = V[k++], q = [pt(x, y), pt(x + W, y), pt(x + W, y + h), pt(x, y + h)]; for (let j = 0; j < 4; j++) add(q[j], q[(j + 1) % 4], 0); c = s = q[0]; }
        else if (t === O.moveTo) c = s = pt(V[k++], V[k++]); else if (t === O.lineTo) { const n = pt(V[k++], V[k++]); add(c, n, 0); c = n; }
        else if (t === O.curveTo || t === O.curveTo2 || t === O.curveTo3) { const n = t === O.curveTo ? 6 : 4, R = []; for (let j = 0; j < n; j += 2) R.push(pt(V[k + j], V[k + j + 1])); k += n; const e = R[R.length - 1], p1 = t === O.curveTo2 ? c : R[0], p2 = t === O.curveTo ? R[1] : t === O.curveTo2 ? R[0] : e; let q = c; for (let j = 1; j <= 6; j++) { const u = j / 6, v = 1 - u, g = (d) => v * v * v * c[d] + 3 * v * v * u * p1[d] + 3 * v * u * u * p2[d] + u * u * u * e[d], z = [g(0), g(1)]; add(q, z, 1); q = z; } c = e; }
        else if (t === O.closePath) { add(c, s, 0); c = s; }
      }
    } else if ([O.stroke, O.closeStroke, O.fillStroke, O.eoFillStroke, O.closeFillStroke, O.closeEOFillStroke].includes(f)) { if (path && path.length) { let l = ""; for (const q of mc) if (q) l = q; out.push({ S: path, w: (w * Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]))) / k0, c: col, l }); } path = null; }
    else if ([O.fill, O.eoFill, O.endPath].includes(f)) path = null;
  });
  return out;
}
const dark = (c) => Math.max(c >> 16, (c >> 8) & 255, c & 255) < 110, len = (s) => Math.hypot(s[2] - s[0], s[3] - s[1]);
const BOX = (S) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of S) { a = Math.min(a, s[0], s[2]); b = Math.min(b, s[1], s[3]); c = Math.max(c, s[0], s[2]); d = Math.max(d, s[1], s[3]); } return { x0: a, y0: b, x1: c, y1: d }; };
/* linie scian: z warstwy o czytelnej nazwie, a bez niej najgrubsze ciemne linie rysunku */
function wallPaths(P, u) {
  const nm = (p) => { const f = fold(p.l); return /(^|[^a-z])(sc[ -_]|mur|sciany?|wall|zelbet|slup|konstruk)/.test(f) && !/(hatch|kresk|opis|welna|wymiar|text|tekst|dim|osie)/.test(f); }; let L = P.filter((p) => nm(p) && dark(p.c)); const tot = (Q) => Q.reduce((a, p) => a + p.S.reduce((b, s) => b + len(s), 0), 0) * u;
  if (tot(L) < 15) { const W = new Map(); P.filter((p) => dark(p.c) && p.S.every((s) => len(s) < 600)).forEach((p) => { const k = p.w.toFixed(2); W.set(k, (W.get(k) || 0) + p.S.reduce((b, s) => b + len(s) * u, 0)); }); const B = [...W].filter((q) => q[1] >= 25).sort((a, b) => b[0] - a[0])[0]; if (!B) return []; L = P.filter((p) => dark(p.c) && p.w >= B[0] * 0.85 && p.S.every((s) => len(s) < 600)); }
  if (!L.length) return []; const wm = Math.max(...L.map((p) => p.w)), C = P.filter((p) => !L.includes(p) && p.w >= wm * 0.6 && p.S.length >= 4 && p.S.length <= 6 && !p.S.some((s) => s[4])).filter((p) => { const b = BOX(p.S), w = (b.x1 - b.x0) * u, h = (b.y1 - b.y0) * u; return w > 0.12 && h > 0.12 && w < 0.7 && h < 0.7; }); return L.concat(C);
}
const Cc = 0.02; /* oczko siatki w metrach */
function grid(L, u) {
  const b = BOX(L.flatMap((p) => p.S)), pad = 0.4 / u, o = { x: b.x0 - pad, y: b.y0 - pad }, k = u / Cc, W = Math.ceil((b.x1 - b.x0 + 2 * pad) * k), H = Math.ceil((b.y1 - b.y0 + 2 * pad) * k); if (W * H > 9e6 || W < 20 || H < 20) return null;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d", { willReadFrequently: true }); g.lineWidth = 2; g.lineCap = "square"; g.beginPath(); L.forEach((p) => p.S.forEach((s) => { g.moveTo((s[0] - o.x) * k, (s[1] - o.y) * k); g.lineTo((s[2] - o.x) * k, (s[3] - o.y) * k); })); g.stroke();
  const D = g.getImageData(0, 0, W, H).data, ln = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) ln[i] = D[i * 4 + 3] > 90 ? 1 : 0; cv.width = cv.height = 0;
  /* odleglosc od najblizszej linii, potem obszary: waskie to sciany, szerokie to pokoje */
  const d = new Uint16Array(W * H); for (let i = 0; i < W * H; i++) d[i] = ln[i] ? 0 : 60000; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (x) d[i] = Math.min(d[i], d[i - 1] + 1); if (y) d[i] = Math.min(d[i], d[i - W] + 1); } for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (x < W - 1) d[i] = Math.min(d[i], d[i + 1] + 1); if (y < H - 1) d[i] = Math.min(d[i], d[i + W] + 1); }
  const seen = new Uint8Array(W * H), M = new Uint8Array(W * H), Q = new Int32Array(W * H);
  for (let i0 = 0; i0 < W * H; i0++) { if (seen[i0] || ln[i0]) continue; let a = 0, z = 0, mx = 0, edge = false; Q[z++] = i0; seen[i0] = 1; while (a < z) { const i = Q[a++], x = i % W, y = (i / W) | 0; if (d[i] > mx) mx = d[i]; if (!x || !y || x === W - 1 || y === H - 1) edge = true; if (x && !seen[i - 1] && !ln[i - 1]) { seen[i - 1] = 1; Q[z++] = i - 1; } if (x < W - 1 && !seen[i + 1] && !ln[i + 1]) { seen[i + 1] = 1; Q[z++] = i + 1; } if (y && !seen[i - W] && !ln[i - W]) { seen[i - W] = 1; Q[z++] = i - W; } if (y < H - 1 && !seen[i + W] && !ln[i + W]) { seen[i + W] = 1; Q[z++] = i + W; } }
    if (!edge && mx * Cc <= 0.27 && z * Cc * Cc > 0.004) for (let j = 0; j < z; j++) M[Q[j]] = 1; }
  const R = M.slice(); for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const i = y * W + x; if (ln[i] && (M[i - 1] || M[i + 1] || M[i - W] || M[i + W] || M[i - 2] || M[i + 2] || M[i - 2 * W] || M[i + 2 * W] || M[i - W - 1] || M[i - W + 1] || M[i + W - 1] || M[i + W + 1])) R[i] = 1; }
  return { W, H, M: R, o, k };
}
/* przerwy do 30 cm w jednej linii (pion, wneka) domykam, zeby sciana byla ksztaltem zamknietym */
function bridge(L, u) {
  const E = []; for (const v of [0, 1]) { const A = []; L.forEach((p) => p.S.forEach((s) => { if (s[4] || Math.abs(s[v ? 0 : 1] - s[v ? 2 : 3]) * u > 0.006) return; const a = Math.min(s[v ? 1 : 0], s[v ? 3 : 2]), b = Math.max(s[v ? 1 : 0], s[v ? 3 : 2]); if ((b - a) * u >= 0.25) A.push([a, b, s[v ? 0 : 1]]); })); A.forEach((q) => { let n = null; A.forEach((z) => { const d = (z[0] - q[1]) * u; if (z !== q && Math.abs(z[2] - q[2]) * u < 0.012 && d > 0.01 && d < 0.3 && (!n || d < n.d)) n = { d, z }; }); if (n) E.push(v ? [q[2], q[1], n.z[2], n.z[0], 0] : [q[1], q[2], n.z[0], n.z[2], 0]); }); }
  /* wolne konce linii (przy oscieznicach) lacze z najblizszym wolnym koncem */
  const N = L.flatMap((p) => p.S.filter((q) => !q[4])).concat(E), D = N.flatMap((q, i) => [[q[0], q[1], i], [q[2], q[3], i]]), on = (e) => N.some((q, i) => { if (i === e[2]) return false; const x = q[2] - q[0], y = q[3] - q[1], l = x * x + y * y, t = l ? Math.max(0, Math.min(1, ((e[0] - q[0]) * x + (e[1] - q[1]) * y) / l)) : 0; return Math.hypot(e[0] - q[0] - x * t, e[1] - q[1] - y * t) * u < 0.015; }), free = D.filter((e) => !on(e));
  free.forEach((e, i) => { let b = null; free.forEach((z, j) => { if (j === i || z[2] === e[2]) return; const d = Math.hypot(z[0] - e[0], z[1] - e[1]) * u; if (d < 0.22 && (!b || d < b.d)) b = { d, z }; }); if (b) E.push([e[0], e[1], b.z[0], b.z[1], 0]); });
  return E.length ? L.concat([{ S: E, w: 1, c: 0, l: "" }]) : L;
}
/* budynek to najwieksza grupa scian; strzalka polnocy i legenda leza osobno */
function main(R) {
  const G1 = []; R.forEach((r) => { const N = G1.filter((g) => g.some((q) => Math.max(q.x0 - r.x1, r.x0 - q.x1, q.y0 - r.y1, r.y0 - q.y1) < 2.6)); if (!N.length) return G1.push([r]); N[0].push(r); N.slice(1).forEach((g) => { N[0].push(...g); G1.splice(G1.indexOf(g), 1); }); }); const ar = (g) => g.reduce((a, r) => a + (r.x1 - r.x0) * (r.y1 - r.y0), 0); if (G1.length < 2) return null; const g = G1.sort((a, b) => ar(b) - ar(a))[0]; return { x0: Math.min(...g.map((r) => r.x0)), y0: Math.min(...g.map((r) => r.y0)), x1: Math.max(...g.map((r) => r.x1)), y1: Math.max(...g.map((r) => r.y1)) };
}
function rects(g) {
  const { W, H, M } = g, out = []; let A = [];
  for (let y = 0; y <= H; y++) { const N = []; if (y < H) for (let x = 0; x < W; x++) { if (!M[y * W + x]) continue; const s = x; while (x < W && M[y * W + x]) x++; N.push({ s, e: x, y }); }
    const K = []; for (const q of A) { const n = N.find((r) => !r.u && Math.abs(r.s - q.s) <= 1 && Math.abs(r.e - q.e) <= 1); if (n) { n.u = 1; K.push(q); } else out.push({ x0: q.s, x1: q.e, y0: q.y, y1: y }); } A = K.concat(N.filter((r) => !r.u)); }
  return out.map((r) => ({ x0: r.x0 * Cc, x1: r.x1 * Cc, y0: r.y0 * Cc, y1: r.y1 * Cc }));
}
/* przerwy miedzy koncami scian: kandydaci na okna i drzwi */
function gaps(g) {
  const { W, H, M } = g, out = []; for (const v of [0, 1]) { const A = v ? H : W, B = v ? W : H, at = (a, b) => M[v ? a * W + b : b * W + a]; let open = [];
    for (let b = 0; b <= B; b++) { const N = []; if (b < B) { let last = -1; for (let a = 0; a < A; a++) if (at(a, b)) { const l = (a - last - 1) * Cc; if (last >= 0 && l > 0.5 && l < 5.2) N.push({ s: last + 1, e: a, b }); last = a; } } const K = []; for (const q of open) { const n = N.find((r) => !r.u && Math.abs(r.s - q.s) <= 3 && Math.abs(r.e - q.e) <= 3); if (n) { n.u = 1; K.push(q); } else { const t = (b - q.b) * Cc; if (t >= 0.06 && t <= 0.55) out.push({ v, a0: q.s * Cc, a1: q.e * Cc, b0: q.b * Cc, b1: b * Cc }); } } open = K.concat(N.filter((r) => !r.u)); } }
  return out;
}
/* P: sciezki, S/T: linie i teksty planu, u: metry na jednostke planu */
export function model(P, S, T, u, Hs = 2.55) {
  let L = wallPaths(P, u); if (!L.length) return null; let g = grid(bridge(L, u), u); if (!g) return null; let R = rects(g); const B0 = main(R);
  if (B0) { const e = 0.3; L = L.filter((p) => { const b = BOX(p.S), x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2; return (x - g.o.x) * u > B0.x0 - e && (x - g.o.x) * u < B0.x1 + e && (y - g.o.y) * u > B0.y0 - e && (y - g.o.y) * u < B0.y1 + e; }); g = grid(bridge(L, u), u); if (!g) return null; R = rects(g); }
  if (R.reduce((a, r) => a + (r.x1 - r.x0) * (r.y1 - r.y0), 0) < 0.8) return null;
  const mx = (x) => (x - g.o.x) * u, my = (y) => (y - g.o.y) * u, w = g.W * Cc, h = g.H * Cc, X = T.map((t) => ({ s: t.s.trim(), x: mx(t.x), y: my(t.y), w: (t.w || 0) * u })).filter((t) => t.x > -4 && t.y > -4 && t.x < w + 4 && t.y < h + 4), all = fold(T.map((t) => t.s).join(" ")), Lset = new Set(L);
  const Q = P.filter((p) => !Lset.has(p)).map((p) => ({ l: fold(p.l), c: p.c, S: p.S.map((s) => [mx(s[0]), my(s[1]), mx(s[2]), my(s[3]), s[4]]) })).filter((p) => p.S.some((s) => s[0] > -3 && s[0] < w + 3 && s[1] > -3 && s[1] < h + 3));
  /* ---- okna i drzwi ---- */
  const dr = Q.filter((p) => /drzwi|door/.test(p.l)).flatMap((p) => p.S), arcs = Q.filter((p) => G.gray(p.c)).flatMap((p) => { const c = p.S.filter((s) => s[4]); return c.length >= 5 ? [{ a: [c[0][0], c[0][1]], b: [c[c.length - 1][2], c[c.length - 1][3]] }] : []; }).filter((a) => { const l = Math.hypot(a.a[0] - a.b[0], a.a[1] - a.b[1]); return l > 0.7 && l < 1.9; });
  const pl = Q.filter((p) => dark(p.c) && !/wymiar|dim|osie|mebl|welna|hatch|opis|drzwi|door/.test(p.l)).flatMap((p) => p.S).filter((s) => !s[4] && len(s) > 0.35), wins = [], doors = [], NUM = X.filter((t) => /^\d{2,3}$/.test(t.s)).map((t) => ({ ...t, n: +t.s }));
  for (const q of gaps(g)) {
    const Lg = q.a1 - q.a0, a = (x, y) => (q.v ? y : x), b = (x, y) => (q.v ? x : y), off = new Set(); let cov = 0; pl.forEach((s) => { const p0 = b(s[0], s[1]), p1 = b(s[2], s[3]); if (Math.abs(p0 - p1) > 0.02 || p0 < q.b0 - 0.04 || p0 > q.b1 + 0.04) return; const l = Math.min(q.a1, Math.max(a(s[0], s[1]), a(s[2], s[3]))) - Math.max(q.a0, Math.min(a(s[0], s[1]), a(s[2], s[3]))); if (l > 0.38 * Lg) { off.add(Math.round(p0 / 0.02)); cov = Math.max(cov, l); } });
    const near = (x, y, e) => a(x, y) > q.a0 - e && a(x, y) < q.a1 + e && b(x, y) > q.b0 - e && b(x, y) < q.b1 + e, isD = Lg < 1.35 && q.b1 - q.b0 > 0.075 && (dr.some((s) => near(s[0], s[1], 0.06) || near(s[2], s[3], 0.06)) || arcs.some((c) => near(...c.a, 0.12) || near(...c.b, 0.12)));
    if (off.size >= 3 && !dr.some((s) => near((s[0] + s[2]) / 2, (s[1] + s[3]) / 2, 0.02) && len(s) > 0.3)) {
      const m = (q.a0 + q.a1) / 2; let hh = 0, sill = -1, bd = 3.4; NUM.forEach((t) => { if (Math.abs(t.n / 100 - Lg) > 0.14) return; NUM.forEach((z) => { if (z === t || z.n < 40 || z.n > 330 || Math.hypot(z.x - t.x, z.y - t.y) > 0.36) return; const e = Math.abs(b(t.x, t.y) - (q.b0 + q.b1) / 2), f = Math.abs(a(t.x, t.y) - m); if (f < 0.6 && e + f < bd) { bd = e + f; hh = z.n / 100; } }); });
      X.forEach((t) => { const z = /^h\s*=\s*(\d{1,3})$/.exec(t.s); if (z && +z[1] <= 130 && Math.abs(a(t.x, t.y) - m) < 0.6 && Math.abs(b(t.x, t.y) - (q.b0 + q.b1) / 2) < 1.3) sill = +z[1] / 100; });
      const gl = [...off].map((z) => z * 0.02), mid = gl.reduce((s, z) => s + z, 0) / gl.length; const lb = hh ? { h: hh, s: sill } : null; if (!hh) hh = 1.5; if (sill < 0) sill = hh >= 2 ? 0 : 0.9; wins.push({ ...q, lb, h: hh, sill, g: Math.max(q.b0 + 0.04, Math.min(q.b1 - 0.04, mid)) });
    } else if (isD) { /* skrzydlo: dluga kreska z warstwy drzwi zaczynajaca sie przy oscieznicy */
      let lf = null; dr.forEach((s) => { const l = len(s); if (l < 0.55 || l > 1.3) return; for (const [p, z] of [[[s[0], s[1]], [s[2], s[3]]], [[s[2], s[3]], [s[0], s[1]]]]) if (near(...p, 0.16) && !near(...z, 0.16) && Math.min(Math.abs(a(...p) - q.a0), Math.abs(a(...p) - q.a1)) < 0.18) lf = { x0: p[0], y0: p[1], x1: z[0], y1: z[1] }; }); doors.push({ ...q, h: 2.05, leaf: lf });
    }
  }
  const uniq = (A) => A.filter((q, i) => !A.some((z, j) => j < i && Math.min(q.a1, z.a1) - Math.max(q.a0, z.a0) > 0 && z.v === q.v && Math.abs(z.b0 - q.b0) < 0.5 && Math.abs((z.a0 + z.a1) / 2 - (q.a0 + q.a1) / 2) < 0.3));
  /* ---- osprzet ---- */
  const def = (re, d) => { const z = re.exec(all); return z ? +z[1] / 100 : d; }, hG = def(/h gniazd\D{0,4}(\d{2,3})\s*cm/, 0) || def(/gniazdo wtykowe\D{0,6}h\s*=\s*(\d{2,3})\s*cm/, 0.3), hK = def(/h kinkiet\w*\D{0,4}(\d{3})\s*cm/, 2), hL = hG > 0.7 && hG < 1.3 ? hG : 1.1, it = [];
  const inB = (x, y, e = 3) => x > -e && y > -e && x < w + e && y < h + e; Y.find(S, { x0: g.o.x - 3 / u, y0: g.o.y - 3 / u, x1: g.o.x + (w + 3) / u, y1: g.o.y + (h + 3) / u }).forEach((s) => { const r = s.r * u; if (r < 0.025 || r > 0.16) return; if (s.kind === "lampa" && r < 0.05) return; it.push({ k: s.kind, col: s.c, x: mx(s.x), y: my(s.y) }); });
  const small = [], AR = []; Q.forEach((p) => { const c = p.S.filter((s) => s[4]); if (c.length < 5) return; const b = BOX(c), W2 = b.x1 - b.x0, H2 = b.y1 - b.y0, cl = Math.hypot(c[0][0] - c[c.length - 1][2], c[0][1] - c[c.length - 1][3]) < 0.004; if (cl) { if (W2 < 0.07) small.push([(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]); return; } const D = Math.max(W2, H2), d2 = Math.min(W2, H2); if (D < 0.07 || D > 0.32 || Math.abs(d2 / D - 0.5) > 0.09) return; const n = c[(c.length / 2) | 0]; AR.push({ r: D / 2, a: [c[0][0], c[0][1]], b: [c[c.length - 1][2], c[c.length - 1][3]], m: [n[0], n[1]], col: p.c }); });
  const segs = Q.flatMap((p) => p.S.filter((s) => !s[4] && len(s) < 0.4)); AR.forEach((q) => { if (AR.some((z) => z !== q && z.r > q.r * 1.3 && Math.hypot(z.m[0] - q.m[0], z.m[1] - q.m[1]) < z.r)) return; const cx = (q.a[0] + q.b[0]) / 2, cy = (q.a[1] + q.b[1]) / 2, tang = segs.some((s) => Math.abs(len(s) - 2 * q.r) < 0.5 * q.r && Math.hypot((s[0] + s[2]) / 2 - q.m[0], (s[1] + s[3]) / 2 - q.m[1]) < 0.35 * q.r); if (tang) it.push({ k: "gniazdo", col: q.col, x: q.m[0], y: q.m[1], wet: AR.some((z) => z !== q && z.r < q.r * 0.75 && Math.hypot(z.m[0] - q.m[0], z.m[1] - q.m[1]) < q.r) }); else if (!G.gray(q.col) && small.some((z) => Math.min(Math.hypot(z[0] - q.a[0], z[1] - q.a[1]), Math.hypot(z[0] - q.b[0], z[1] - q.b[1])) < q.r * 0.7)) it.push({ k: "kinkiet", col: q.col, x: cx, y: cy }); });
  const I = it.filter((q, i) => inB(q.x, q.y, q.k === "lampa" ? 0.2 : 3) && !it.some((z, j) => j < i && z.k === q.k && Math.hypot(z.x - q.x, z.y - q.y) < 0.05)), /* sam numer (np. 8, 17) jest obwodem, gdy ma te sama wielkosc pisma co opisy typu 13a; wymiary maja inna */ SZ = T.filter((t) => t.z && /^\d{1,2}[a-z](,|$)/.test(t.s)).map((t) => t.z).sort((a, b) => a - b), sz = SZ[SZ.length >> 1], bare = (t) => (sz && t.z && Math.abs(t.z / sz - 1) < 0.004 && /^\d{1,2}$/.test(t.s) && +t.s > 0 && +t.s < 41 ? [t.s] : []), TT = T.filter((t) => { const x = mx(t.x), y = my(t.y); return inB(x, y); }).map((t) => ({ x: mx(t.x), y: my(t.y), w: (t.w || 0) * u, r: t.r, k: G.shorts([t]).map((z) => z.k).concat(bare(t)), h: (/(?:^|[^a-z])h\s*=?\s*(\d{2,3})(?!\d)/i.exec(t.s) || [])[1] })).filter((t) => t.k.length || t.h);
  const td = (t, q) => { const a = t.w / 2, dx = Math.abs(t.x - q.x), dy = Math.abs(t.y - q.y); return t.r ? Math.hypot(dx, Math.max(0, dy - a)) : Math.hypot(Math.max(0, dx - a), dy); };
  /* wysokosc opisuje caly rzad jednakowych symboli; "16b h60" (z numerem obwodu) dotyczy lacznika albo kinkietu, samo "h20" raczej gniazd */
  const cls = (k) => (k === "gniazdo" || k === "siec" ? "g" : k === "kinkiet" ? "k" : k === "lampa" ? "" : "l"), rows = [];
  I.forEach((q) => { const C = TT.filter((t) => t.k.length).map((t) => [td(t, q), t]).sort((a, b) => a[0] - b[0])[0]; q.c = C && C[0] < 0.34 ? C[1].k : []; const c = cls(q.k); q.h = !c ? 0 : c === "k" ? hK : c === "g" ? hG : hL; if (!c) return; const N = rows.filter((z) => z.c === c && z.L.some((p) => Math.hypot(p.x - q.x, p.y - q.y) < 0.27)); if (!N.length) return rows.push({ c, L: [q] }); N[0].L.push(q); N.slice(1).forEach((z) => { N[0].L.push(...z.L); rows.splice(rows.indexOf(z), 1); }); });
  const pair = []; TT.filter((t) => t.h && +t.h <= 260).forEach((t) => rows.forEach((z) => { const d = Math.min(...z.L.map((q) => td(t, q))); if (d > 0.5) return; const h = +t.h / 100; if (z.c !== "k" && h > 1.8) return; pair.push({ t, z, h, v: d + (t.k.length ? (z.c === "g" ? 0.3 : 0) : z.c === "g" ? 0 : 0.14) }); })); pair.sort((a, b) => a.v - b.v).forEach((p) => { if (p.t.used || p.z.done) return; p.t.used = p.z.done = true; p.z.L.forEach((q) => { q.h = p.h; q.hl = 1; }); });
  /* osprzet w jednej ramce stoi na rzucie jeden za drugim: przyklejam go do najblizszej sciany i rozkladam obok siebie */
  const wall = (x, y) => { let b = null; const n = Math.ceil(0.85 / Cc), cx = Math.round(x / Cc), cy = Math.round(y / Cc); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X1 = cx + i, Y1 = cy + j; if (X1 < 0 || Y1 < 0 || X1 >= g.W || Y1 >= g.H || !g.M[Y1 * g.W + X1]) continue; const d = i * i + j * j; if (!b || d < b.d) b = { d, x: X1 * Cc, y: Y1 * Cc }; } return b && { x: b.x, y: b.y, d: Math.sqrt(b.d) * Cc }; };
  const onW = I.filter((q) => q.k !== "lampa"), gr = []; onW.forEach((q) => { const N = gr.filter((z) => z.some((p) => Math.hypot(p.x - q.x, p.y - q.y) < 0.3 && (p.k === "kinkiet") === (q.k === "kinkiet"))); if (!N.length) return gr.push([q]); N[0].push(q); N.slice(1).forEach((z) => { N[0].push(...z); gr.splice(gr.indexOf(z), 1); }); });
  /* kreska odnosnika: jeden koniec przy symbolach, drugi na scianie, tam naprawde ma stac osprzet */
  const lead = Q.flatMap((p) => (G.gray(p.c) ? [] : p.S.filter((s) => !s[4]).map((s) => ({ s, c: p.c })))).filter((q) => len(q.s) > 0.22 && len(q.s) < 3.2 && Math.abs(q.s[0] - q.s[2]) > 0.03 && Math.abs(q.s[1] - q.s[3]) > 0.03);
  /* ramka z osprzetem narysowana poza sciana to jeden zestaw */
  for (let i = 0; i < gr.length; i++) for (let j = i + 1; j < gr.length; j++) { const a = gr[i], b = gr[j], off = (z) => z.every((q) => { const e = wall(q.x, q.y); return q.k !== "kinkiet" && (!e || e.d > 0.3); }); if (a[0].col === b[0].col && off(a) && off(b) && a.some((p) => b.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 0.62))) { a.push(...b); a.fr = true; gr.splice(j, 1); j = i; } }
  const anchor = (z) => { let b = null; lead.forEach(({ s, c }) => { if (c !== z[0].col) return; for (const [p, e] of [[[s[0], s[1]], [s[2], s[3]]], [[s[2], s[3]], [s[0], s[1]]]]) { const d = Math.min(...z.map((q) => Math.hypot(q.x - p[0], q.y - p[1]))); if (d > (z.length > 3 || z.fr ? 0.45 : 0.3) || (b && d >= b.d)) continue; const w = wall(e[0], e[1]); if (w && w.d < 0.07 && Math.hypot(e[0] - p[0], e[1] - p[1]) > 0.22) b = { d, x: e[0], y: e[1], w, px: p[0], py: p[1] }; } }); return b; };
  const items = I.filter((q) => q.k === "lampa").map((q) => ({ ...q, nx: 0, ny: 0 })); const put = (z, an) => {
    const D = z.map((q) => ({ q, w: wall(q.x, q.y) })).filter((e) => e.w).sort((a, b) => a.w.d - b.w.d); if (!D.length && !an) return; const w0 = an ? an.w : D[0].w, ax = an ? an.px - an.x : D[0].q.x - w0.x, ay = an ? an.py - an.y : D[0].q.y - w0.y, free = (x, y) => { const p = Math.floor(x / Cc), q = Math.floor(y / Cc); return !(p >= 0 && q >= 0 && p < g.W && q < g.H && g.M[q * g.W + p]); }; let nx = Math.abs(ax) >= Math.abs(ay) ? Math.sign(ax) || 1 : 0, ny = nx ? 0 : Math.sign(ay) || 1;
    if (an) { /* odnosnik bywa ukosny, wiec strone sciany sprawdzam na planie; punkt stawiam na jej licu */ const O2 = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([p, q]) => (p ? p * ax > 0 : q * ay > 0) && free(w0.x + p * 0.1, w0.y + q * 0.1) && !free(w0.x - p * 0.05, w0.y - q * 0.05)); if (O2.length) [nx, ny] = O2.length > 1 ? (Math.abs(ax) >= Math.abs(ay) ? O2.find((q) => q[0]) || O2[0] : O2.find((q) => q[1]) || O2[0]) : O2[0]; }
    const box = an && (z.length > 3 || z.fr) && new Set(z.filter((q) => q.hl).map((q) => q.h)).size < 2 && Math.max(...z.map((q) => q.y)) - Math.min(...z.map((q) => q.y)) > 0.12 && Math.max(...z.map((q) => q.x)) - Math.min(...z.map((q) => q.x)) > 0.25, lv = new Map(); if (box) { const hb = (z.find((q) => q.hl) || z[0]).h; z.forEach((q) => { q.h = hb; }); const y0 = Math.min(...z.map((q) => q.y)), xm = (Math.max(...z.map((q) => q.x)) + Math.min(...z.map((q) => q.x))) / 2; z.forEach((q) => { const o = (nx ? w0.y : w0.x) + ((q.x - xm) / 0.17) * 0.075; items.push({ ...q, hs: hb, h: Math.max(0.1, q.h + (q.y - y0 < 0.09 ? 0.04 : -0.04)), x: nx ? w0.x + nx * 0.02 : o, y: nx ? o : w0.y + ny * 0.02, nx, ny }); }); return; }
    z.forEach((q) => { const k = q.h.toFixed(2); if (!lv.has(k)) lv.set(k, []); lv.get(k).push(q); }); lv.forEach((A) => { /* symbole jeden za drugim, w glab od sciany = zestaw pionowy; najblizszy scianie jest na dole */
      const dp = (q) => (nx ? Math.abs(q.x - w0.x) : Math.abs(q.y - w0.y)), al = (q) => (nx ? q.y : q.x), rg = (f) => Math.max(...A.map(f)) - Math.min(...A.map(f)), pv = A.length > 1 && (!an || Math.min(...A.map(dp)) < 0.35) && rg(dp) > 0.12 && rg(dp) > rg(al) * 1.2;
      if (pv) { const B = A.slice().sort((a, b) => dp(a) - dp(b)), m = an ? al(w0) : al(B[0]); B.forEach((q, i) => items.push({ ...q, hs: q.h, pv: true, h: Math.max(0.08, q.h - ((B.length - 1) / 2) * 0.085) + i * 0.085, x: nx ? w0.x + nx * 0.02 : m, y: nx ? m : w0.y + ny * 0.02, nx, ny })); return; }
      const spread = Math.max(...A.map((q) => (nx ? q.y : q.x))) - Math.min(...A.map((q) => (nx ? q.y : q.x))), along = !an && A.length > 1 && spread > 0.09 * (A.length - 1), m = nx ? w0.y : w0.x; A.forEach((q, i) => { const o = along ? (nx ? q.y : q.x) : m + (i - (A.length - 1) / 2) * 0.085; items.push({ ...q, x: nx ? w0.x + nx * 0.02 : o, y: nx ? o : w0.y + ny * 0.02, nx, ny }); }); });
  }; gr.forEach((z) => put(z, anchor(z)));
  /* meble: z warstwy o czytelnej nazwie, a gdy rysunek nie ma warstw, z cienkich szarych linii */
  /* numer obwodu oswietlenia stojacy obok gniazda nie jest jego obwodem */
  const LC = new Set(items.filter((q) => q.k === "lampa" || q.k === "kinkiet").flatMap((q) => q.c)); items.forEach((q) => { if (q.k === "gniazdo" || q.k === "siec") q.c = q.c.filter((c) => !LC.has(c)); });
  const named = P.some((p) => p.l), FS = Q.filter((p) => (named ? /mebl|furn|wypos|sanit|bialy/.test(p.l) : G.gray(p.c) && !dark(p.c))).flatMap((p) => p.S); let fur = []; try { fur = FS.length && FS.length < 20000 ? furniture(FS, X, (x, y) => { const a = Math.floor(x / Cc), b = Math.floor(y / Cc); return a >= 0 && b >= 0 && a < g.W && b < g.H && !!g.M[b * g.W + a]; }) : []; } catch (e) { console.warn("meble", e); }
  const W1 = uniq(wins), top = Hs;
  return { w, h, H: Math.round(top * 100) / 100, walls: R, wins: W1, doors: uniq(doors.sort((a, b) => a.a1 - a.a0 - b.a1 + b.a0)), items, fur, org: { x: g.o.x, y: g.o.y, u } };
}

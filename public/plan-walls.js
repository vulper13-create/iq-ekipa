// Sciany z rysunku, na ktorym wszystko jest narysowane ta sama szara kreska (bez warstw): decyduje ksztalt, nie grubosc ani kolor.
// Sciana to para rownoleglych linii co 6-55 cm; schody, wymiary, tabelki i panele krosowe (rzedy malych prostokatow) odpadaja.
const neutral = (c) => { const r = c >> 16, g = (c >> 8) & 255, b = c & 255, a = Math.max(r, g, b); return a < 215 && a - Math.min(r, g, b) < 40; };
const W0 = 0.06, W1 = 0.55;

/* grupa scian jest budynkiem, gdy ma dlugie sciany w obu kierunkach i nie jest rzedem powtarzalnych klockow */
export function building(R) {
  const x0 = Math.min(...R.map((r) => r.x0)), x1 = Math.max(...R.map((r) => r.x1)), y0 = Math.min(...R.map((r) => r.y0)), y1 = Math.max(...R.map((r) => r.y1)), H = R.map((r) => r.x1 - r.x0), V = R.map((r) => r.y1 - r.y0);
  if (Math.min(x1 - x0, y1 - y0) < 2.4 || Math.max(x1 - x0, y1 - y0) < 3.5) return null; if (Math.max(...H) < 1.2 || Math.max(...V) < 1.2) return null;
  const long = R.reduce((a, r) => { const w = r.x1 - r.x0, h = r.y1 - r.y0; return a + (Math.max(w, h) >= 0.9 && Math.min(w, h) <= 0.7 ? Math.max(w, h) : 0); }, 0); if (long < 9) return null;
  const S = new Map(); R.forEach((r) => { const w = r.x1 - r.x0, h = r.y1 - r.y0; if (Math.max(w, h) > 0.8) return; const k = Math.round(w / 0.04) + ":" + Math.round(h / 0.04); S.set(k, (S.get(k) || 0) + 1); }); if (R.length > 14 && Math.max(0, ...S.values()) > R.length * 0.55) return null;
  return { x0, y0, x1, y1 };
}
/* osobne skrzydla i budynki na jednym arkuszu zostaja, legenda, strzalka polnocy i wrzutki nie */
export function buildings(R, share = 0.12) {
  const G = []; R.forEach((r) => { const N = G.filter((g) => g.some((q) => Math.max(q.x0 - r.x1, r.x0 - q.x1, q.y0 - r.y1, r.y0 - q.y1) < 2.6)); if (!N.length) return G.push([r]); N[0].push(r); N.slice(1).forEach((g) => { N[0].push(...g); G.splice(G.indexOf(g), 1); }); });
  const A = G.map((g) => ({ g, b: building(g) })).filter((q) => q.b).map((q) => ({ ...q, a: (q.b.x1 - q.b.x0) * (q.b.y1 - q.b.y0) })).sort((a, b) => b.a - a.a); return { n: G.length, L: A.filter((q) => q.a >= A[0].a * share) };
}
/* linie poziome (v = 0) i pionowe (v = 1) w metrach: { c, a, b }; kreski w jednej linii skladam w calosc */
function lines(P, u) {
  const L = [[], []], T = [], A = [];
  let run = []; const end = () => { if (run.length > 4) A.push(run); run = []; }; /* luk bywa zapisany jako wiele osobnych kresek */
  P.forEach((p) => { if (!neutral(p.c)) return;
    p.S.forEach((s) => { const q = [s[0] * u, s[1] * u, s[2] * u, s[3] * u], dx = Math.abs(q[2] - q[0]), dy = Math.abs(q[3] - q[1]), l = Math.hypot(dx, dy); if (l < 1e-4) return;
      const z = run[run.length - 1]; if (l > 0.45 || (z && (Math.hypot(z[2] - q[0], z[3] - q[1]) > 0.004 || (z[2] - z[0]) * (q[2] - q[0]) + (z[3] - z[1]) * (q[3] - q[1]) < 0.8 * l * Math.hypot(z[2] - z[0], z[3] - z[1])))) end(); if (l <= 0.45) run.push(q);
      if (s[4]) return; if (dy < 0.004 + l * 0.003) L[0].push({ c: (q[1] + q[3]) / 2, a: Math.min(q[0], q[2]), b: Math.max(q[0], q[2]) }); else if (dx < 0.004 + l * 0.003) L[1].push({ c: (q[0] + q[2]) / 2, a: Math.min(q[1], q[3]), b: Math.max(q[1], q[3]) });
      else if (l > 0.08 && l < 0.8 && Math.min(dx, dy) / Math.max(dx, dy) > 0.3) T.push([(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]); }); }); end();
  const join = (K) => { K.sort((p, q) => p.c - q.c || p.a - q.a); const O = [], B = new Map(); K.forEach((q) => { const k = Math.round(q.c / 0.01); let h = null; for (const d of [0, -1, 1]) for (const z of B.get(k + d) || []) if (Math.abs(z.c - q.c) < 0.008 && q.a <= z.b + 0.02 && q.b >= z.a - 0.02) { h = z; break; } if (h) { h.a = Math.min(h.a, q.a); h.b = Math.max(h.b, q.b); } else { const n = { ...q }; O.push(n); if (!B.has(k)) B.set(k, []); B.get(k).push(n); } }); return O; };
  /* linia wymiarowa ma ukosne kreseczki przy obu koncach */
  const dim = (q, v) => { if (q.b - q.a < 0.3) return false; let l = 0, r = 0; for (const t of T) { const c = v ? t[0] : t[1], a = v ? t[1] : t[0]; if (Math.abs(c - q.c) > 0.035) continue; if (Math.abs(a - q.a) < 0.4 && a < (q.a + q.b) / 2) l = 1; if (Math.abs(a - q.b) < 0.4 && a > (q.a + q.b) / 2) r = 1; if (l && r) return true; } return false; };
  return { L: L.map((K, v) => join(join(K).filter((q) => !dim(q, v)))), A };
}
/* czyste linie rzutu bez wymiarow, do przyciagania punktow pomiaru */
export const plain = (P, u) => lines(P, u).L;
/* stopnie: co najmniej 4 podobne linie w rownych odstepach */
function noStairs(K) {
  const S = K.filter((q) => q.b - q.a > 0.7 && q.b - q.a < 4).sort((a, b) => a.c - b.c), bad = new Set(), like = (p, q) => { const o = Math.min(p.b, q.b) - Math.max(p.a, q.a); return o > 0.8 * Math.max(p.b - p.a, q.b - q.a); };
  S.forEach((p, i) => { for (let j = i + 1; j < S.length; j++) { const d = S[j].c - p.c; if (d > 0.42) break; if (d < 0.2 || !like(p, S[j])) continue; const C = [p, S[j]]; let at = S[j].c; for (;;) { const n = S.find((q) => Math.abs(q.c - at - d) < 0.025 && like(p, q)); if (!n) break; C.push(n); at = n.c; } if (C.length >= 4) C.forEach((q) => bad.add(q)); } }); return K.filter((q) => !bad.has(q));
}
/* wzdluz linii: dwie obok siebie to sciana, trzy i wiecej w grubosci sciany to okno */
function pairs(K0) {
  const K = K0.filter((q) => q.b - q.a > 0.1), X = [...new Set(K.flatMap((q) => [q.a, q.b]).map((x) => Math.round(x * 1000) / 1000))].sort((a, b) => a - b), out = [], open = new Map(), Q = K.slice().sort((a, b) => a.a - b.a); let i0 = 0, act = [];
  const put = (k, c0, c1, a, b, w) => { const z = open.get(k); if (z && Math.abs(z.b - a) < 0.012) z.b = b; else { const n = { c0, c1, a, b, w }; open.set(k, n); out.push(n); } };
  for (let i = 0; i + 1 < X.length; i++) { const a = X[i], b = X[i + 1]; if (b - a < 0.002) { const z = X[i]; X[i + 1] = z; continue; } const m = (a + b) / 2; while (i0 < Q.length && Q[i0].a < m) act.push(Q[i0++]); act = act.filter((q) => q.b > m); const C = act.slice().sort((p, q) => p.c - q.c); let k = 0;
    while (k < C.length) { let e = k; while (e + 1 < C.length && C[e + 1].c - C[k].c <= W1) e++; const n = e - k + 1; if (n === 1) { k++; continue; } const t = C[e].c - C[k].c;
      if (n === 2) { if (t >= W0) put(C[k].c.toFixed(2) + ":" + C[e].c.toFixed(2), C[k].c, C[e].c, a, b, 0); k = e; if (C[e + 1] && C[e + 1].c - C[e].c > W1) k++; else if (!C[e + 1]) k++; else { k++; } continue; }
      if (t >= 0.12) put("w" + C[k].c.toFixed(2) + ":" + C[e].c.toFixed(2), C[k].c, C[e].c, a, b, n); k = e + 1; } }
  return out;
}
export function walls(P, u, cell) {
  const { L, A } = lines(P, u), Z = [noStairs(L[0]), noStairs(L[1])]; if (Z[0].length + Z[1].length > 60000) return null; let R = [];
  Z.forEach((K, v) => pairs(K).forEach((q) => { const l = q.b - q.a; if (q.w ? l > 4.6 || l < 0.12 : l >= 0.08) R.push(v ? { v, x0: q.c0, x1: q.c1, y0: q.a, y1: q.b } : { v, x0: q.a, x1: q.b, y0: q.c0, y1: q.c1 }); }));
  if (R.length < 4 || R.length > 9000) return null; const l = (r) => (r.v ? r.y1 - r.y0 : r.x1 - r.x0), near = (a, b, e) => a.x0 < b.x1 + e && b.x0 < a.x1 + e && a.y0 < b.y1 + e && b.y0 < a.y1 + e;
  /* naroza i polaczenia T: kwadrat miedzy koncem jednej sciany a bokiem drugiej */
  const E = []; const Hz = R.filter((r) => !r.v), Vt = R.filter((r) => r.v); Hz.forEach((h) => Vt.forEach((q) => { if (!near(h, q, 0.05)) return; const ex = Math.abs(h.x1 - q.x0) < 0.05 || Math.abs(h.x0 - q.x1) < 0.05, ey = Math.abs(q.y1 - h.y0) < 0.05 || Math.abs(q.y0 - h.y1) < 0.05; if (ex && ey) E.push({ v: 2, x0: q.x0, x1: q.x1, y0: h.y0, y1: h.y1 }); }));
  /* luzne kawalki bez polaczenia z niczym (meble, ramki tekstu) */
  const all = R.concat(E), id = all.map((x, i) => i), root = (i) => { while (id[i] !== i) i = id[i] = id[id[i]]; return i; }, O = all.map((r, i) => i).sort((a, b) => all[a].x0 - all[b].x0); for (let i = 0; i < O.length; i++) for (let j = i + 1; j < O.length && all[O[j]].x0 < all[O[i]].x1 + 0.03; j++) if (near(all[O[i]], all[O[j]], 0.03)) id[root(O[i])] = root(O[j]);
  const sum = new Map(); all.forEach((r, i) => { const k = root(i); sum.set(k, (sum.get(k) || 0) + (r.v === 2 ? 0 : l(r))); }); const keep = [], left = new Set(); all.forEach((r, i) => (sum.get(root(i)) >= 2.5 ? keep.push(r) : left.add(r)));
  /* filarki miedzy oknami: ta sama linia sciany, do 4,6 m dalej; kolejne filarki dolaczaja po kolei */
  const band = (q, r) => (q.v !== 1 && r.v !== 1 && Math.abs(q.y0 - r.y0) < 0.04 && Math.abs(q.y1 - r.y1) < 0.04 && Math.max(q.x0 - r.x1, r.x0 - q.x1) < 4.6) || (q.v !== 0 && r.v !== 0 && Math.abs(q.x0 - r.x0) < 0.04 && Math.abs(q.x1 - r.x1) < 0.04 && Math.max(q.y0 - r.y1, r.y0 - q.y1) < 4.6);
  for (let k = 0; k < keep.length; k++) for (const r of left) if (band(keep[k], r)) { left.delete(r); keep.push(r); }
  const B = buildings(keep); if (!B.L.length) return null; R = B.L.flatMap((q) => q.g);
  const x0 = Math.min(...R.map((r) => r.x0)) - 0.4, y0 = Math.min(...R.map((r) => r.y0)) - 0.4, x1 = Math.max(...R.map((r) => r.x1)) + 0.4, y1 = Math.max(...R.map((r) => r.y1)) + 0.4, C = Math.max(cell, Math.ceil(Math.sqrt(((x1 - x0) * (y1 - y0)) / 9e6) * 200) / 200), W = Math.ceil((x1 - x0) / C), H = Math.ceil((y1 - y0) / C), M = new Uint8Array(W * H);
  R.forEach((r) => { const a = Math.max(0, Math.round((r.x0 - x0) / C)), b = Math.min(W, Math.max(a + 1, Math.round((r.x1 - x0) / C))), c = Math.max(0, Math.round((r.y0 - y0) / C)), d = Math.min(H, Math.max(c + 1, Math.round((r.y1 - y0) / C))); for (let y = c; y < d; y++) M.fill(1, y * W + a, y * W + b); });
  /* luk drzwi: cwiartka okregu, takze pocieta na krotkie proste */
  const arcs = []; A.forEach((r0) => { for (const [f, e] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [0, 2]]) { const r = r0.slice(f, r0.length - e); if (r.length < 4) continue; const a = [r[0][0], r[0][1]], z = r[r.length - 1], b = [z[2], z[3]], c = Math.hypot(a[0] - b[0], a[1] - b[1]); if (c < 0.7 || c > 1.9) continue; for (const o of [[a[0], b[1]], [b[0], a[1]]]) { const d = c / Math.SQRT2; if (r.every((s) => Math.abs(Math.hypot(s[0] - o[0], s[1] - o[1]) - d) < d * 0.09)) { arcs.push({ a: [a[0] - x0, a[1] - y0], b: [b[0] - x0, b[1] - y0], o: [o[0] - x0, o[1] - y0] }); return; } } } });
  const pl = Z.flatMap((K, v) => K.map((q) => (v ? [q.c - x0, q.a - y0, q.c - x0, q.b - y0, 0] : [q.a - x0, q.c - y0, q.b - x0, q.c - y0, 0])));
  return { g: { W, H, M, C, o: { x: x0 / u, y: y0 / u }, k: u / C }, arcs, pl, area: B.L.reduce((a, q) => a + q.a, 0) };
}

// Dopasowanie dwoch rysunkow i szukanie miejsc, gdzie ich kolorowe linie na siebie nachodza. Czyste obliczenia.
// Przeksztalcenie podobienstwa: x' = a*x - b*y + e, y' = b*x + a*y + f, zapis [a, b, e, f].
export const ap = (M, x, y) => [M[0] * x - M[1] * y + M[2], M[1] * x + M[0] * y + M[3]];
export const inv = (M) => { const d = M[0] * M[0] + M[1] * M[1], a = M[0] / d, b = -M[1] / d; return [a, b, -(a * M[2] - b * M[3]), -(b * M[2] + a * M[3])]; };
/* z dwoch par punktow: B -> A */
export const from2 = (b1, a1, b2, a2) => { const dx = b2[0] - b1[0], dy = b2[1] - b1[1], ex = a2[0] - a1[0], ey = a2[1] - a1[1], d = dx * dx + dy * dy; if (d < 1) return null; const a = (dx * ex + dy * ey) / d, b = (dx * ey - dy * ex) / d; if (!(Math.hypot(a, b) > 0.02)) return null; return [a, b, a1[0] - a * b1[0] + b * b1[1], a1[1] - b * b1[0] - a * b1[1]]; };
const lsq = (P) => { const n = P.length, m = [0, 0, 0, 0]; P.forEach(([b, a]) => { m[0] += b[0] / n; m[1] += b[1] / n; m[2] += a[0] / n; m[3] += a[1] / n; }); let c = 0, s = 0, d = 0; P.forEach(([b, a]) => { const x = b[0] - m[0], y = b[1] - m[1], u = a[0] - m[2], v = a[1] - m[3]; c += x * u + y * v; s += x * v - y * u; d += x * x + y * y; }); const a = c / d, q = s / d; return [a, q, m[2] - a * m[0] + q * m[1], m[3] - q * m[0] - a * m[1]]; };
/* wspolne numery sal i oznaczenia wystepujace raz na kazdym rysunku */
export function autoFit(A, B, size) {
  const uniq = (T) => { const m = new Map(); T.forEach((t) => { const k = t.s.replace(/\s/g, "").toUpperCase(); if (/^\d{1,3}[A-Z]?$/.test(k) || (/\d/.test(k) && /^[A-Z][A-Z0-9./-]{2,14}$/.test(k))) m.set(k, m.has(k) ? null : [t.x, t.y]); }); return m; };
  const a = uniq(A), b = uniq(B), P = []; b.forEach((v, k) => { if (v && a.get(k)) P.push([v, a.get(k)]); }); if (P.length < 3) return null;
  const tol = size * 0.008; let best = [];
  for (let i = 0; i < P.length && i < 60; i++) for (let j = i + 1; j < P.length && j < 60; j++) { const M = from2(P[i][0], P[i][1], P[j][0], P[j][1]); if (!M || Math.hypot(P[i][1][0] - P[j][1][0], P[i][1][1] - P[j][1][1]) < size * 0.05) continue; const h = P.filter(([q, r]) => { const [x, y] = ap(M, q[0], q[1]); return Math.hypot(x - r[0], y - r[1]) < tol; }); if (h.length > best.length) best = h; }
  return best.length >= Math.max(3, P.length * 0.3) ? { M: lsq(best), n: best.length } : null;
}
/* maski kolorowych (nie szaro-czarnych) linii -> skupiska wspolnych pikseli */
export function mask(d, w, h) { const m = new Uint8Array(w * h); let n = 0; for (let i = 0, k = 0; k < m.length; i += 4, k++) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (Math.max(r, g, b) - Math.min(r, g, b) > 80) { m[k] = 1; n++; } } return { m, n }; }
export function hits(a, b, w, h, cell = 10) {
  const W = Math.ceil(w / cell), H = Math.ceil(h / cell), G = new Uint16Array(W * H);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x; if (a[k] && (b[k] || b[k - 1] || b[k + 1] || b[k - w] || b[k + w])) G[((y / cell) | 0) * W + ((x / cell) | 0)]++; }
  const seen = new Uint8Array(W * H), R = [];
  for (let i = 0; i < G.length; i++) { if (!G[i] || seen[i]) continue; const q = [i]; seen[i] = 1; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0, c = 0; while (q.length) { const k = q.pop(), x = k % W, y = (k / W) | 0; c += G[k]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, j = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && G[j] && !seen[j]) { seen[j] = 1; q.push(j); } } }
    const bw = (x1 - x0 + 1) * cell, bh = (y1 - y0 + 1) * cell; if (c < 3 || bw > w * 0.6 || bh > h * 0.6) continue; /* ramka arkusza */ R.push({ x: x0 * cell, y: y0 * cell, w: bw, h: bh, c }); }
  return R.sort((p, q) => q.c - p.c);
}

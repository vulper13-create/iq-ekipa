// Geometria rzutu: linie i teksty z PDF w jednostkach planu (1000 x 560). Czyste funkcje, bez ekranu i sieci.
const mul = (m, t) => [m[0] * t[0] + m[2] * t[1], m[1] * t[0] + m[3] * t[1], m[0] * t[2] + m[2] * t[3], m[1] * t[2] + m[3] * t[3], m[0] * t[4] + m[2] * t[5] + m[4], m[1] * t[4] + m[3] * t[5] + m[5]];
/* linie rysowane kreska: [x1, y1, x2, y2, kolor]; base = przeksztalcenie strony na jednostki planu */
export function lines(ops, O, base) {
  const S = []; let m = base, col = 0; const st = []; let path = null;
  const pt = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const add = (a, b) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-3) path.push([a[0], a[1], b[0], b[1], 0]); };
  ops.fnArray.forEach((f, i) => {
    const a = ops.argsArray[i];
    if (f === O.save) st.push([m, col]); else if (f === O.restore) { const q = st.pop(); if (q) [m, col] = q; } else if (f === O.transform) m = mul(m, a);
    else if (f === O.paintFormXObjectBegin) { st.push([m, col]); if (a && a[0]) m = mul(m, a[0]); } else if (f === O.paintFormXObjectEnd) { const q = st.pop(); if (q) [m, col] = q; }
    else if (f === O.setStrokeRGBColor) col = (a[0] << 16) | (a[1] << 8) | a[2];
    else if (f === O.constructPath) {
      path = path || []; const [T, V] = a; let k = 0, c = [0, 0], s = c;
      for (const t of T) {
        if (t === O.rectangle) { const x = V[k++], y = V[k++], w = V[k++], h = V[k++], q = [pt(x, y), pt(x + w, y), pt(x + w, y + h), pt(x, y + h)]; for (let j = 0; j < 4; j++) add(q[j], q[(j + 1) % 4]); c = s = q[0]; }
        else if (t === O.moveTo) { c = s = pt(V[k++], V[k++]); } else if (t === O.lineTo) { const n = pt(V[k++], V[k++]); add(c, n); c = n; }
        else if (t === O.curveTo || t === O.curveTo2 || t === O.curveTo3) { const n = t === O.curveTo ? 6 : 4, R = []; for (let j = 0; j < n; j += 2) R.push(pt(V[k + j], V[k + j + 1])); k += n; const e = R[R.length - 1], p1 = t === O.curveTo2 ? c : R[0], p2 = t === O.curveTo ? R[1] : t === O.curveTo2 ? R[0] : e; let q = c; for (let j = 1; j <= 6; j++) { const u = j / 6, v = 1 - u, g = (d) => v * v * v * c[d] + 3 * v * v * u * p1[d] + 3 * v * u * u * p2[d] + u * u * u * e[d], z = [g(0), g(1)]; add(q, z); q = z; } c = e; }
        else if (t === O.closePath) { add(c, s); c = s; }
      }
    } else if ([O.stroke, O.closeStroke, O.fillStroke, O.eoFillStroke, O.closeFillStroke, O.closeEOFillStroke].includes(f)) { if (path) for (const q of path) { q[4] = col; S.push(q); } path = null; }
    else if ([O.fill, O.eoFill, O.endPath].includes(f)) path = null;
  });
  return S;
}
export const gray = (c) => { const r = c >> 16, g = (c >> 8) & 255, b = c & 255; return Math.max(r, g, b) - Math.min(r, g, b) < 30; };
/* najblizszy punkt odcinka: [x, y, t, odleglosc] */
const near = (s, p) => { const dx = s[2] - s[0], dy = s[3] - s[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((p.x - s[0]) * dx + (p.y - s[1]) * dy) / L)) : 0, x = s[0] + t * dx, y = s[1] + t * dy; return [x, y, t, Math.hypot(p.x - x, p.y - y)]; };
/* trasa przewodu jest kolorowa; szare i czarne linie to podklad budowlany, bierzemy je dopiero, gdy nic innego nie ma */
export function hit(S, p, tol) { let b = null, g = null; for (const s of S) { const d = near(s, p)[3]; if (d > tol) continue; if (gray(s[4])) { if (!g || d < g.d) g = { s, d }; } else if (!b || d < b.d) b = { s, d }; } return (b || g || {}).s || null; }
export const snap = (S, p, tol) => { let b = null, d0 = tol; for (const s of S) for (const j of [0, 2]) { const d = Math.hypot(s[j] - p.x, s[j + 1] - p.y); if (d < d0) { d0 = d; b = { x: s[j], y: s[j + 1] }; } } return b || p; };

/* siec polaczonych linii tego samego koloru. eps: styk, gap: przerwa linii przerywanej (jednostki planu) */
export function net(S, seed, eps, gap) {
  const A = S.filter((s) => s[4] === seed[4]), cell = Math.max(gap, eps) * 2, G = new Map(), key = (x, y) => Math.floor(x / cell) + ":" + Math.floor(y / cell);
  const len = A.map((s) => Math.hypot(s[2] - s[0], s[3] - s[1]));
  A.forEach((s, i) => { const n = Math.ceil(len[i] / cell) + 1; let l = ""; for (let j = 0; j <= n; j++) { const k = key(s[0] + (s[2] - s[0]) * j / n, s[1] + (s[3] - s[1]) * j / n); if (k !== l) { if (!G.has(k)) G.set(k, new Set()); G.get(k).add(i); l = k; } } });
  const around = (x, y) => { const R = new Set(), a = Math.floor(x / cell), b = Math.floor(y / cell); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) (G.get((a + i) + ":" + (b + j)) || []).forEach((q) => R.add(q)); return R; };
  const cuts = new Map(), jumps = [], seen = new Set(), Q = [A.indexOf(seed)]; seen.add(Q[0]); const cut = (i, t) => { if (!cuts.has(i)) cuts.set(i, [0, 1]); cuts.get(i).push(t); };
  /* ktore linie maja koniec na wnetrzu i-tej: szukamy przez komorki wzdluz niej */
  const along = (i) => { const s = A[i], n = Math.ceil(len[i] / cell) + 1, R = new Set(); for (let j = 0; j <= n; j++) around(s[0] + (s[2] - s[0]) * j / n, s[1] + (s[3] - s[1]) * j / n).forEach((q) => R.add(q)); return R; };
  while (Q.length) {
    const i = Q.pop(), s = A[i]; if (!cuts.has(i)) cuts.set(i, [0, 1]);
    for (const j of along(i)) {
      if (j === i) continue; const q = A[j]; let on = false;
      for (const e of [0, 2]) { const a = near(q, { x: s[e], y: s[e + 1] }); if (a[3] <= eps) { on = true; cut(j, a[2]); } const b = near(s, { x: q[e], y: q[e + 1] }); if (b[3] <= eps) { on = true; cut(i, b[2]); } }
      if (!on && len[i] && len[j]) { /* kreski linii przerywanej: ten sam kierunek, mala przerwa */
        const ux = (s[2] - s[0]) / len[i], uy = (s[3] - s[1]) / len[i]; if (Math.abs(ux * (q[3] - q[1]) - uy * (q[2] - q[0])) / len[j] < 0.05)
          for (const e of [0, 2]) for (const f of [0, 2]) { const dx = q[f] - s[e], dy = q[f + 1] - s[e + 1], d = Math.hypot(dx, dy); if (!on && d <= Math.min(gap, 1.5 * Math.max(len[i], len[j])) && Math.abs(ux * dy - uy * dx) <= eps && near(s, { x: q[f], y: q[f + 1] })[3] > eps) { on = true; jumps.push([s[e], s[e + 1], q[f], q[f + 1]]); } } }
      if (on && !seen.has(j)) { seen.add(j); Q.push(j); }
    }
  }
  /* graf */
  const N = [], H = new Map(), E = [], hk = (x, y) => Math.floor(x / eps) + ":" + Math.floor(y / eps);
  const node = (x, y) => { const a = Math.floor(x / eps), b = Math.floor(y / eps); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const n of H.get((a + i) + ":" + (b + j)) || []) if (Math.hypot(N[n].x - x, N[n].y - y) <= eps) return n; N.push({ x, y, e: [] }); const k = hk(x, y); if (!H.has(k)) H.set(k, []); H.get(k).push(N.length - 1); return N.length - 1; };
  const have = new Set(), edge = (a, b) => { const k = a < b ? a + "-" + b : b + "-" + a; if (a === b || have.has(k)) return; have.add(k); const e = { a, b, w: Math.hypot(N[a].x - N[b].x, N[a].y - N[b].y) }; E.push(e); N[a].e.push(e); N[b].e.push(e); };
  for (const [i, T] of cuts) { const s = A[i]; T.sort((a, b) => a - b); let p = null; for (const t of T) { const n = node(s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t); if (p !== null) edge(p, n); p = n; } }
  jumps.forEach((j) => edge(node(j[0], j[1]), node(j[2], j[3])));
  return { N, E, c: seed[4] };
}
/* najkrotsza droga po sieci; no = pomijana krawedz, max = limit dlugosci */
function dij(g, a, b, no, max = Infinity) {
  const D = new Map([[a, 0]]), P = new Map(), H = [[0, a]], done = new Set(); const push = (v) => { H.push(v); let i = H.length - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return t; };
  while (H.length) { const [d, n] = pop(); if (done.has(n)) continue; done.add(n); if (n === b) { const R = [n]; let q = n; while (P.has(q)) R.push(q = P.get(q)); return { d, p: R.reverse() }; } if (d > max) return null; for (const e of g.N[n].e) { if (e === no) continue; const o = e.a === n ? e.b : e.a, v = d + e.w; if (v < (D.has(o) ? D.get(o) : Infinity)) { D.set(o, v); P.set(o, n); push([v, o]); } } }
  return null;
}
/* suma dlugosci bez malych petli (ramki symboli gniazd); loop = najwiekszy obwod takiej petli */
export function total(g, loop) { if (g.E.length > 6000) return { d: g.E.reduce((a, e) => a + e.w, 0), E: g.E }; const E = g.E.filter((e) => e.w >= loop || !dij(g, e.a, e.b, e, loop - e.w)); return { d: E.reduce((a, e) => a + e.w, 0), E }; }
/* droga po linii miedzy dwoma dotknietymi miejscami */
export function between(g, p, q, tol) {
  const at = (z) => { let b = null; for (const e of g.E) { const A = g.N[e.a], B = g.N[e.b], r = near([A.x, A.y, B.x, B.y], z); if (r[3] <= tol && (!b || r[3] < b.r[3])) b = { e, r }; } return b; };
  const a = at(p), b = at(q); if (!a || !b) return null; const N = g.N.map((n) => ({ ...n, e: n.e.slice() })), h = { N }; const put = (z) => { N.push({ x: z.r[0], y: z.r[1], e: [] }); const n = N.length - 1; [z.e.a, z.e.b].forEach((k) => { const e = { a: n, b: k, w: Math.hypot(N[k].x - N[n].x, N[k].y - N[n].y) }; N[n].e.push(e); N[k].e.push(e); }); return n; };
  const i = put(a), j = put(b); if (a.e === b.e) { const e = { a: i, b: j, w: Math.hypot(N[i].x - N[j].x, N[i].y - N[j].y) }; N[i].e.push(e); N[j].e.push(e); }
  const r = dij(h, i, j); return r && { d: r.d, p: r.p.map((k) => ({ x: N[k].x, y: N[k].y })) };
}
/* napisy w prostokacie B = { x0, y0, x1, y1 } i ile jest kazdego wzoru, np. "GPD/#/#-#": 13 */
export function inside(T, B) {
  const L = T.filter((t) => t.x >= B.x0 && t.x <= B.x1 && t.y >= B.y0 && t.y <= B.y1).sort((a, b) => a.y - b.y || a.x - b.x), M = new Map();
  L.forEach((t) => { if (!/[A-Za-z]/.test(t.s) || !/\d/.test(t.s) || /m\s*[²2]\s*$/.test(t.s)) return; const k = t.s.replace(/\s+/g, "").replace(/\d+/g, "#"); M.set(k, (M.get(k) || 0) + 1); });
  const all = [...M.entries()].sort((a, b) => b[1] - a[1]); return { T: L.map((t) => t.s), G: all.filter((q) => q[1] > 1), G1: all };
}
/* male prostokaty (ramki symboli), a: bok 0.1-2.5 m; zwraca { x0, y0, x1, y1, c } */
export function boxes(S, mpu) {
  const u = 1 / mpu, e = 0.03 * u, k = (v) => Math.round(v / e), H = new Map(), V = new Map(), R = [], add = (M, a, b, p, c) => { const q = k(a) + ":" + k(b); if (!M.has(q)) M.set(q, []); M.get(q).push([a, b, p, c]); }, ok = (l) => l > 0.1 * u && l < 2.5 * u;
  const get = (M, a, b) => { const o = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) (M.get((k(a) + i) + ":" + (k(b) + j)) || []).forEach((q) => { if (Math.abs(q[0] - a) <= e && Math.abs(q[1] - b) <= e) o.push(q); }); return o; };
  for (const s of S) { if (Math.abs(s[1] - s[3]) < e / 3) { const a = Math.min(s[0], s[2]), b = Math.max(s[0], s[2]); if (ok(b - a)) add(H, a, b, s[1], s[4]); } else if (Math.abs(s[0] - s[2]) < e / 3) { const a = Math.min(s[1], s[3]), b = Math.max(s[1], s[3]); if (ok(b - a)) add(V, a, b, s[0], s[4]); } }
  const seen = new Set(); for (const L of H.values()) for (const [a, b, y, c] of L) for (const q of get(H, a, b)) { const d = q[2] - y; if (d <= e || !ok(d) || q[3] !== c) continue; const w = get(V, y, q[2]); if (!w.some((z) => Math.abs(z[2] - a) <= e && z[3] === c) || !w.some((z) => Math.abs(z[2] - b) <= e && z[3] === c)) continue; const id = [a, b, y, q[2]].map(k).join(); if (seen.has(id)) continue; seen.add(id); R.push({ x0: a, y0: y, x1: b, y1: q[2], c }); }
  return R;
}
/* symbol pod palcem: najmniejsza ramka wokol punktu z zawartoscia, a bez ramki kreski stykajace sie z dotknieta */
export function symbol(S, B, p, mpu, tol) {
  const u = 1 / mpu, m = 0.02 * u, inR = (s, r) => Math.min(s[0], s[2]) >= r.x0 - m && Math.max(s[0], s[2]) <= r.x1 + m && Math.min(s[1], s[3]) >= r.y0 - m && Math.max(s[1], s[3]) <= r.y1 + m, col = (L) => L.some((s) => !gray(s[4]));
  const r = B.filter((q) => p.x >= q.x0 - tol / 3 && p.x <= q.x1 + tol / 3 && p.y >= q.y0 - tol / 3 && p.y <= q.y1 + tol / 3).sort((a, b) => (a.x1 - a.x0) * (a.y1 - a.y0) - (b.x1 - b.x0) * (b.y1 - b.y0)).find((q) => col(S.filter((s) => inR(s, q))));
  if (r) return { L: S.filter((s) => inR(s, r)), r };
  const N = S.filter((s) => Math.hypot(s[0] - s[2], s[1] - s[3]) < 1.2 * u && near(s, p)[3] < 1.5 * u); let f = null; for (const s of N) { if (gray(s[4])) continue; const d = near(s, p)[3]; if (d < tol && (!f || d < f.d)) f = { s, d }; } if (!f) return null;
  const L = [f.s], T = new Set(L); for (let i = 0; i < L.length && L.length < 200; i++) for (const s of N) if (!T.has(s) && [[s[0], s[1]], [s[2], s[3]]].some(([x, y]) => near(L[i], { x, y })[3] < m) | [[L[i][0], L[i][1]], [L[i][2], L[i][3]]].some(([x, y]) => near(s, { x, y })[3] < m)) { T.add(s); L.push(s); }
  return L.length > 1 ? { L, r: bound(L) } : null;
}
const bound = (L) => ({ x0: Math.min(...L.map((s) => Math.min(s[0], s[2]))), x1: Math.max(...L.map((s) => Math.max(s[0], s[2]))), y0: Math.min(...L.map((s) => Math.min(s[1], s[3]))), y1: Math.max(...L.map((s) => Math.max(s[1], s[3]))) });
/* te same symbole na calym rzucie, takze obrocone i odbite: zgadza sie co najmniej 80% kresek */
export function same(S, Y, mpu) {
  const e = 0.025 / mpu, len = (s) => Math.hypot(s[0] - s[2], s[1] - s[3]), key = (x, y) => Math.floor(x / e) + ":" + Math.floor(y / e), L = Y.L.length > 80 ? Y.L.slice().sort((a, b) => len(b) - len(a)).slice(0, 80) : Y.L, M = new Map(), big = Math.max(...L.map(len)) + e;
  const P = S.filter((s) => len(s) <= big); P.forEach((s) => { const q = key((s[0] + s[2]) / 2, (s[1] + s[3]) / 2); if (!M.has(q)) M.set(q, []); M.get(q).push(s); });
  const has = (x, y, l, c) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of M.get(key(x + i * e, y + j * e)) || []) if (s[4] === c && Math.abs(len(s) - l) <= e && Math.hypot((s[0] + s[2]) / 2 - x, (s[1] + s[3]) / 2 - y) <= e) return true; return false; };
  /* kotwica: kreska, ktorej na rzucie jest najmniej, ale nie za krotka */
  const like = (a) => P.filter((s) => s[4] === a[4] && Math.abs(len(s) - len(a)) <= e / 2), long = L.filter((s) => len(s) >= big / 4); let a = null, C = null; for (const s of long.slice(0, 12)) { const q = like(s); if (!C || q.length < C.length) { a = s; C = q; } }
  const an = Math.atan2(a[3] - a[1], a[2] - a[0]), cx = (Y.r.x0 + Y.r.x1) / 2, cy = (Y.r.y0 + Y.r.y1) / 2, T = L.map((s) => [(s[0] + s[2]) / 2 - a[0], (s[1] + s[3]) / 2 - a[1], len(s), s[4]]), out = [], w = Y.r.x1 - Y.r.x0, h = Y.r.y1 - Y.r.y0, near2 = Math.max(e * 4, Math.min(w, h) / 2);
  for (const s of C.slice(0, 20000)) for (const [ox, oy, tx, ty] of [[s[0], s[1], s[2], s[3]], [s[2], s[3], s[0], s[1]]]) for (const f of [1, -1]) {
    const t = Math.atan2(ty - oy, tx - ox) - f * an, co = Math.cos(t), si = Math.sin(t), go = (x, y) => [ox + co * x - si * f * y, oy + si * x + co * f * y]; let ok = 0, no = 0; const lim = T.length * 0.2;
    for (const q of T) { const z = go(q[0], q[1]); if (has(z[0], z[1], q[2], q[3])) ok++; else if (++no > lim) break; } if (no > lim) continue;
    const z = go(cx - a[0], cy - a[1]); if (out.some((o) => Math.hypot(o.x - z[0], o.y - z[1]) < near2)) continue; const R = Math.abs(si) > 0.7 ? [h, w] : [w, h]; out.push({ x: z[0], y: z[1], x0: z[0] - R[0] / 2, x1: z[0] + R[0] / 2, y0: z[1] - R[1] / 2, y1: z[1] + R[1] / 2 });
  }
  return out;
}
/* obwody i panele z opisow gniazd. Obwod: opis, ktorego wzor powtarza sie w calosci przy kilku gniazdach (LTK/01/F4.5).
   Panel: poczatek opisu z zakresem portow (GPD/3/1-2 -> GPD/3). */
export function circuits(T) {
  const A = T.map((t) => ({ t, s: t.s.replace(/\s+/g, "") })).filter((q) => /^[A-Z][A-Z0-9_.\/\-]{2,24}$/i.test(q.s) && /\d/.test(q.s) && /[\/.]/.test(q.s)), pat = (s) => s.replace(/\d+/g, "#"), C = new Map(), P = new Map(), rep = new Set(), one = new Map(); const put = (M, k, t) => { if (!M.has(k)) M.set(k, []); M.get(k).push(t); };
  A.forEach((q) => { const r = /^(.*)\/\d+-\d+$/.exec(q.s); if (r) put(P, r[1], q.t); else { if (one.has(q.s)) rep.add(pat(q.s)); one.set(q.s, 1); } });
  A.forEach((q) => { if (rep.has(pat(q.s)) && !/\d-\d+$/.test(q.s)) put(C, q.s, q.t); }); const srt = (M, kind) => [...M.entries()].map(([k, L]) => ({ k, kind, L })).sort((a, b) => a.k.localeCompare(b.k, "pl", { numeric: true })); return srt(C, "obwód").concat(srt(P, "panel"));
}
/* prawdziwa skala z wymiarow: liczba przy linii wymiarowej i odleglosc miedzy jej kreskami. Zwraca metry na jednostke planu, gdy zgadza sie wiele roznych wymiarow. */
export function dimScale(S, T) {
  const V = [], Hh = []; for (const s of S) { const a = Math.abs(s[0] - s[2]), b = Math.abs(s[1] - s[3]); if (a < 0.06 && b > 0.5) V.push([s[0], Math.min(s[1], s[3]), Math.max(s[1], s[3]), s[4]]); else if (b < 0.06 && a > 0.5) Hh.push([s[1], Math.min(s[0], s[2]), Math.max(s[0], s[2]), s[4]]); } V.sort((a, b) => a[0] - b[0]); Hh.sort((a, b) => a[0] - b[0]);
  const from = (A, x) => { let l = 0, r = A.length; while (l < r) { const m = (l + r) >> 1; if (A[m][0] < x) l = m + 1; else r = m; } return l; }, R = [];
  for (const t of T) { if (!/^\d{2,4}$/.test(t.s) || !t.w) continue; const v = +t.s, c = t.w / t.s.length, p = t.r ? t.y : t.x, q = t.r ? t.x : t.y, A = t.r ? V : Hh, B = t.r ? Hh : V; let n = 0;
    for (let i = from(A, q - 3.4 * c); i < A.length && A[i][0] < q + 3.4 * c && n < 24; i++) { const [y, a, b, col] = A[i]; if (p < a - 3 * c || p > b + 3 * c || b - a < 1.5 * c) continue; n++; const L = [], P = []; for (let j = from(B, p) - 1; j >= 0 && L.length < 2 && p - B[j][0] < 220; j--) if (B[j][3] === col && B[j][1] <= y + 0.1 && B[j][2] >= y - 0.1 && B[j][2] - B[j][1] < 14 * c && p - B[j][0] > 0.4 && (!L.length || L[0] - B[j][0] > 0.3)) L.push(B[j][0]); for (let j = from(B, p); j < B.length && P.length < 2 && B[j][0] - p < 220; j++) if (B[j][3] === col && B[j][1] <= y + 0.1 && B[j][2] >= y - 0.1 && B[j][2] - B[j][1] < 14 * c && B[j][0] - p > 0.4 && (!P.length || B[j][0] - P[0] > 0.3)) P.push(B[j][0]); for (const l of L) for (const r of P) R.push([v / 100 / (r - l), v]); } }
  if (R.length < 6) return 0; R.sort((a, b) => a[0] - b[0]); let best = null; for (let i = 0, j = 0; i < R.length; i++) { while (R[i][0] > R[j][0] * 1.016) j++; const D = new Set(R.slice(j, i + 1).map((q) => q[1])).size; if (!best || D > best.n) best = { n: D, j, i }; } return best.n >= 6 ? R[(best.i + best.j) >> 1][0] : 0;
}
/* krotkie oznaczenia obwodow przy symbolach: "20a", "20a,20b", "2e - osw. nad stol". Samo "20A" to zwykle ampery, wiec bierzemy je tylko, gdy nie ma malych liter. */
const toks = (s) => s.split(/[\s,;+/()]+/).map((q) => q.replace(/[.:]+$/, "")).filter(Boolean);
export function short(T, n) {
  n = String(n).trim(); const k = n.toLowerCase(); if (!/^\d{1,3}[a-z]{0,2}$/.test(k)) return []; const ok = (q) => (/[a-z]/.test(k) ? q === k : /^\d+[a-z]$/.test(q) && q.slice(0, -1) === k);
  const a = T.filter((t) => toks(t.s).some(ok)); return a.length ? a : T.filter((t) => toks(t.s).some((q) => /[a-z]/.test(k) ? q.toLowerCase() === k : q === k));
}
export function shorts(T) { const M = new Map(); T.forEach((t) => new Set(toks(t.s).filter((q) => /^\d{1,3}[a-z]$/.test(q) && !/[mxvw]$/.test(q))).forEach((q) => { if (!M.has(q)) M.set(q, []); M.get(q).push(t); })); return [...M.entries()].map(([k, L]) => ({ k, kind: "krotki", L })).sort((a, b) => a.k.localeCompare(b.k, "pl", { numeric: true })); }
/* symbol najblizszy krotkiemu opisowi: zlepek krotkich kolorowych kresek; miara jest szerokosc litery, wiec dziala tez bez skali planu */
export function beside(S, t) {
  const c = (t.w || 6) / Math.max(1, t.s.length), a = (t.w || c) / 2, h = c * 0.9, l = t.r ? { x0: t.x - h, x1: t.x + h, y0: t.y - a, y1: t.y + a } : { x0: t.x - a, x1: t.x + a, y0: t.y - h, y1: t.y + h }, R = 12 * c, e = 0.18 * c;
  const N = S.filter((s) => !gray(s[4]) && Math.min(s[0], s[2]) > l.x0 - R && Math.max(s[0], s[2]) < l.x1 + R && Math.min(s[1], s[3]) > l.y0 - R && Math.max(s[1], s[3]) < l.y1 + R && Math.hypot(s[2] - s[0], s[3] - s[1]) < 9 * c).slice(0, 900), P = N.map((_, i) => i), f = (i) => { while (P[i] !== i) i = P[i] = P[P[i]]; return i; };
  const tch = (s, q) => near(s, { x: q[0], y: q[1] })[3] <= e || near(s, { x: q[2], y: q[3] })[3] <= e || near(q, { x: s[0], y: s[1] })[3] <= e || near(q, { x: s[2], y: s[3] })[3] <= e;
  for (let i = 0; i < N.length; i++) for (let j = 0; j < i; j++) if (N[i][4] === N[j][4] && f(i) !== f(j) && tch(N[i], N[j])) P[f(i)] = f(j);
  const C = new Map(); N.forEach((s, i) => { const k = f(i), b = C.get(k) || { n: 0, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; b.n++; b.x0 = Math.min(b.x0, s[0], s[2]); b.x1 = Math.max(b.x1, s[0], s[2]); b.y0 = Math.min(b.y0, s[1], s[3]); b.y1 = Math.max(b.y1, s[1], s[3]); C.set(k, b); });
  let o = null, d = 4 * c; for (const b of C.values()) { const w = b.x1 - b.x0, v = b.y1 - b.y0, q = Math.hypot(Math.max(0, b.x0 - l.x1, l.x0 - b.x1), Math.max(0, b.y0 - l.y1, l.y0 - b.y1)); if (b.n >= 6 && Math.max(w, v) > c && Math.max(w, v) < 12 * c && q < d) { d = q; o = b; } }
  return o ? { x0: Math.min(l.x0, o.x0), x1: Math.max(l.x1, o.x1), y0: Math.min(l.y0, o.y0), y1: Math.max(l.y1, o.y1), sym: true } : l;
}
/* ramka symbolu, do ktorego nalezy opis: najblizsza wzdluz linii tekstu */
export function owner(B, t, lim) { let b = null; for (const r of B) { const dx = Math.max(0, r.x0 - t.x, t.x - r.x1), dy = Math.max(0, r.y0 - t.y, t.y - r.y1), d = t.r ? dx * 3 + Math.max(0, dy - (t.w || 0) / 2) : dy * 3 + Math.max(0, dx - (t.w || 0) / 2), m = Math.hypot((r.x0 + r.x1) / 2 - t.x, (r.y0 + r.y1) / 2 - t.y) * 0.05; if (d <= lim && (!b || d + m < b.d)) b = { r, d: d + m }; } return b && b.r; }
export const ports = (L) => L.reduce((a, s) => { const m = /(\d+)-(\d+)$/.exec(s.replace(/\s+/g, "")), n = m ? +m[2] - +m[1] + 1 : 1; return a + (n > 0 && n < 100 ? n : 1); }, 0);
export const area = (P) => Math.abs(P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p.x * q.y - q.x * p.y; }, 0)) / 2;
export const along = (P) => P.slice(1).reduce((a, p, i) => a + Math.hypot(p.x - P[i].x, p.y - P[i].y), 0);

/* opisy powierzchni na rzucie: "49,6m²", "49,6 m" + osobne "2", "49,6" + "m2". Rura "L=0,70 m" nie zaczyna sie od liczby, wiec odpada */
export function areas(T, lim) {
  const sure = [], maybe = [];
  T.forEach((t) => { const v = (m) => parseFloat(m[1].replace(",", ".")); let m = /(\d{1,4}[.,]\d{1,2})\s*m\s*(²|2)(?!\d)/.exec(t.s); if (m) return void sure.push({ x: t.x, y: t.y, v: v(m) }); m = /^\s*(\d{1,4}[.,]\d{1,2})\s*(m\s*\S?)?\s*$/.exec(t.s); if (!m) return;
    const by = T.some((q) => q !== t && (m[2] ? /^\s*(²|2)\s*$/ : /^\s*m\s*(²|2)/).test(q.s) && Math.abs(q.y - t.y) < lim * 0.06 && q.x > t.x && q.x - t.x < lim * 0.35); (by ? sure : m[2] && /m\s*[^\s.,;)]$/.test(t.s.trim()) ? sure : maybe).push({ x: t.x, y: t.y, v: v(m), u: !!m[2] }); });
  return sure.length ? sure : maybe.filter((q) => q.u && q.v >= 1);
}
/* pokoj przy punkcie. known: numery sal znane z projektu; bez nich liczba obok to moze byc wymiar, wiec jej nie zgadujemy */
export function room(T, p, lim, known) {
  const L = areas(T, lim), D = (q) => Math.hypot(q.x - p.x, q.y - p.y), a = L.sort((x, y) => D(x) - D(y))[0], ok = a && D(a) <= lim; return { v: ok ? a.v : 0, ...label(T, ok ? a : p, ok ? lim * 0.45 : lim, known, ok), at: ok ? { x: a.x, y: a.y } : null };
}
export function label(T, c, R, known, stamp) {
  const d = (t) => Math.hypot(t.x - c.x, t.y - c.y), near = T.filter((t) => d(t) < R).sort((x, y) => d(x) - d(y)), N = near.filter((t) => /^\s*\d{1,4}[a-zA-Z]?\s*$/.test(t.s)), k = N.find((t) => known && known.has(t.s.trim().toLowerCase())), n = k || (stamp && !(known && known.size) ? N[0] : null), w = near.find((t) => /^[A-ZĄĆĘŁŃÓŚŹŻa-ząćęłńóśźż .\-]{4,40}$/.test(t.s.trim()));
  return { no: n ? n.s.trim() : "", name: w ? w.s.trim() : "" };
}
/* prostokatny pokoj wokol punktu, zmierzony ze scian: sciana to dluga szara linia, za ktora jest druga, rownolegla (grubosc 6-70 cm).
   Z kilku mozliwych ukladow wygrywa ten, ktorego wymiary sa podpisane na rysunku w centymetrach (np. 573 i 861). sure = potwierdzone oba. */
export function walls(S, p, mpu, T = []) {
  const u = 1 / mpu, far = 16 * u, e = 0.02 * u, A = [[], []];
  for (const s of S) { if (!gray(s[4]) || Math.max(s[0], s[2]) < p.x - far || Math.min(s[0], s[2]) > p.x + far || Math.max(s[1], s[3]) < p.y - far || Math.min(s[1], s[3]) > p.y + far) continue; if (Math.hypot(s[0] - s[2], s[1] - s[3]) < 0.1 * u) continue; if (Math.abs(s[0] - s[2]) < e * 0.5) A[0].push([(s[0] + s[2]) / 2, Math.min(s[1], s[3]), Math.max(s[1], s[3])]); else if (Math.abs(s[1] - s[3]) < e * 0.5) A[1].push([(s[1] + s[3]) / 2, Math.min(s[0], s[2]), Math.max(s[0], s[2])]); }
  A.forEach((L) => L.sort((a, b) => a[0] - b[0]));
  const from = (L, c) => { let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m][0] < c) a = m + 1; else b = m; } return a; };
  const cov = (L, c, lo, hi) => { const Q = []; for (let i = from(L, c - e); i < L.length && L[i][0] <= c + e; i++) if (L[i][2] > lo && L[i][1] < hi) Q.push([Math.max(lo, L[i][1]), Math.min(hi, L[i][2])]); Q.sort((a, b) => a[0] - b[0]); let r = 0, z = lo; for (const [a, b] of Q) if (b > z) { r += b - Math.max(a, z); z = b; } return r / (hi - lo); };
  const pick = (L, c0, sg, lo, hi, k) => { const P = L.map((q) => q[0]).filter((c) => (c - c0) * sg > 0.3 * u).sort((a, b) => (a - b) * sg).filter((c, i, z) => !i || Math.abs(c - z[i - 1]) > e / 2), R = []; for (const x of P) { if (R.length > 3) break; if (cov(L, x, lo, hi) < k) continue; const y = P.find((q) => (q - x) * sg >= 0.06 * u && (q - x) * sg <= 0.7 * u && cov(L, q, lo, hi) >= 0.3); if (y !== undefined) R.push(x); } return R; };
  const near = (sg) => { for (const [w, k] of [[1.5, 0.55], [3, 0.45], [0.8, 0.6]]) { const R = pick(A[0], p.x, sg, p.y - w * u, p.y + w * u, k); if (R.length) return R; } return []; };
  const D = T.filter((t) => /^\s*\d{3,4}\s*$/.test(t.s) && Math.abs(t.x - p.x) < far && Math.abs(t.y - p.y) < far).map((t) => +t.s), dim = (v) => D.some((d) => Math.abs(v * mpu * 100 - d) <= 2);
  let best = null; const X0 = near(-1), X1 = near(1);
  X0.forEach((a, i) => X1.forEach((b, j) => { const w = b - a; if (w > far) return; const Y0 = pick(A[1], p.y, -1, a, b, 0.55), Y1 = pick(A[1], p.y, 1, a, b, 0.55);
    Y0.forEach((c, k) => Y1.forEach((d, l) => { if (cov(A[0], a, c, d) < 0.4 || cov(A[0], b, c, d) < 0.4) return; const n = (dim(w) ? 1 : 0) + (dim(d - c) ? 1 : 0), q = n * 2 - 0.3 * (i + j + k + l); if (!best || q > best.q) best = { x0: a, x1: b, y0: c, y1: d, q, sure: n === 2 }; })); }));
  return best;
}
/* gniazda przy scianach: W = [[p, q], ...], n sztuk, co najmniej min metrow od siebie, mar metrow od koncow sciany */
export function sockets(W, n, min, mpu, side = 1, mar = 0.3) {
  const L = W.map(([p, q]) => Math.hypot(q.x - p.x, q.y - p.y) * mpu), cap = L.map((l) => (l < 2 * mar ? (l > 0.2 ? 1 : 0) : Math.floor((l - 2 * mar) / min + 1e-6) + 1)), max = cap.reduce((a, b) => a + b, 0), k = cap.map(() => 0); let left = Math.min(n, max);
  while (left > 0) { let b = -1; cap.forEach((c, i) => { if (k[i] < c && (b < 0 || L[i] / (k[i] + 1) > L[b] / (k[b] + 1))) b = i; }); k[b]++; left--; }
  const out = []; let gap = Infinity;
  W.forEach(([p, q], i) => { const l = L[i]; if (!k[i]) return; const ux = (q.x - p.x) * mpu / l, uy = (q.y - p.y) * mpu / l, st = k[i] > 1 ? (l - 2 * mar) / (k[i] - 1) : 0; if (st) gap = Math.min(gap, st); for (let j = 0; j < k[i]; j++) { const t = (k[i] > 1 ? mar + j * st : l / 2) / mpu; out.push({ x: p.x + ux * t, y: p.y + uy * t, ux, uy, nx: -uy * side, ny: ux * side }); } });
  return { out, max, gap: gap === Infinity ? 0 : gap, L };
}

// Miara na planie: odcinek i trasa lamana to ta sama lista punktow P; punkt moze miec naddatek "a" w metrach (obejscie kolizji).
// Zapis zostaje zgodny ze starszym { x1, y1, x2, y2 }: to pierwszy i ostatni punkt.
const K0 = 0.39, TOP = 115, GRN = "#12805A", F = "'Plus Jakarta Sans',sans-serif";
const pts = (m) => (m.P && m.P.length > 1 ? m.P : [{ x: m.x1, y: m.y1 }, { x: m.x2, y: m.y2 }]);
const item = (P) => { const a = P[0], b = P[P.length - 1]; return { x1: a.x, y1: a.y, x2: b.x, y2: b.y, P }; };
const len = (P) => P.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - P[i].x, p.y - P[i].y), 0), extra = (P) => P.reduce((s, p) => s + (p.a || 0), 0);
const f1 = (v) => v.toFixed(1), path = (P) => P.map((p, i) => (i ? "L" : "M") + f1(p.x) + " " + f1(p.y)).join("");
const num = (v, d = 2) => v.toFixed(d).replace(".", ",");
/* jednostki dlugosci wybrane w kolku zebatym: tylko zapis, w pamieci zawsze sa metry */
const UN = { u: "m", d: 2, s: 0.5 }; try { const q = JSON.parse(localStorage.getItem("iqUnit") || "{}"); if (["m", "cm", "mm"].includes(q.u)) UN.u = q.u; if ([1, 2, 3].includes(q.d)) UN.d = q.d; if ([0.1, 0.25, 0.5, 1].includes(q.s)) UN.s = q.s; } catch {}
const L1 = (v, d = UN.d) => (UN.u === "m" ? num(v, d) : String(Math.round(v * (UN.u === "cm" ? 100 : 1000))).replace(/\B(?=(\d{3})+$)/g, "\u00a0")) + " " + UN.u;
const xt = (v) => "+" + (UN.u === "m" ? num(v, 2).replace(/,?0+$/, "") + " m" : L1(v));
const total = (P, mpu) => { const e = extra(P); return mpu ? L1(len(P) * mpu + e) : "brak miary" + (e ? " " + xt(e) : ""); };
const mid = (P) => { let h = len(P) / 2; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = Math.hypot(b.x - a.x, b.y - a.y); if (h <= d) { const t = d ? h / d : 0; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; } h -= d; } return P[0]; };
const list = (S, sh) => (S.meas || {})[sh] || [], picked = (S, sh) => { const q = S.ms; return q && q.sh === sh && list(S, sh)[q.i] ? q : null; };
/* zapis z mozliwoscia cofniecia */
function save(self, sh, L, ms, more) { const S = self.state, m = { ...(S.meas || {}) }, prev = m[sh] || []; m[sh] = L; self.setState({ meas: m, ms, hist: (S.hist || []).concat([{ k: "mm", sh, prev }]).slice(-60), ...more }); }
const put = (self, sh, i, P, ms) => save(self, sh, list(self.state, sh).map((m, k) => (k === i ? item(P) : m)), ms);
const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const seg = (p, a, b) => { const x = b.x - a.x, y = b.y - a.y, l = x * x + y * y, t = l ? Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / l)) : 0; return Math.hypot(p.x - a.x - x * t, p.y - a.y - y * t); };
const nearPt = (P, p, t) => { let j = -1, d = t; P.forEach((q, i) => { const e = d2(p, q); if (e < d) { d = e; j = i; } }); return j < 0 ? null : { j, d }; };
const mids = (P, s) => P.slice(1).map((b, i) => ({ k: i + 1, x: (b.x + P[i].x) / 2, y: (b.y + P[i].y) / 2, l: d2(b, P[i]) * s * K0 })).filter((q) => q.l > 64);
const ok = (p) => ({ x: Math.max(0, Math.min(1000, p.x)), y: Math.max(0, Math.min(560, p.y)) });

/* pigulka z dlugoscia pod palcem (napis stoi 24 px nad srodkiem linii); wybranej linii nie ma na planie */
const pillAt = (self, p, s) => { const v = self._vp, L = list(self.state, self._sheet); if (!v) return -1; let r = -1; v.querySelectorAll("[data-ml]").forEach((e) => { const i = +e.dataset.ml; if (!L[i]) return; const c = mid(pts(L[i])); if (Math.abs((p.x - c.x) * s * K0) < e.offsetWidth / 2 + 3 && Math.abs((p.y - c.y) * s * K0 + 24) < 14) r = i; }); return r; };
/* punkt istniejacego pomiaru blisko palca: nowy punkt trasy staje dokladnie na nim */
const onto = (self, p, s) => { let b = null; list(self.state, self._sheet).forEach((m) => { const P = pts(m), n = nearPt(P, p, 16 / (s * K0)); if (n && (!b || n.d < b.d)) b = { d: n.d, x: P[n.j].x, y: P[n.j].y }; }); return b ? { x: b.x, y: b.y } : ok(p); };
/* palec na punkcie: zaczynam przesuwanie; na malym plusie w polowie odcinka: nowy punkt */
function down(self, p, s) {
  const S = self.state, sh = self._sheet, L = list(S, sh), q = picked(S, sh), t = (q && q.go ? 14 : 24) / (s * K0); self._md = null; if (S.pend || (!(q && q.go) && pillAt(self, p, s) >= 0)) return;
  if (q) { const P = pts(L[q.i]), n = nearPt(P, p, t); if (n) { self._md = { sh, i: q.i, j: n.j, P: P.map((x) => ({ ...x })), at: p, el: "p" + n.j, add: !!q.go, was: q.j }; return; }
    const m = mids(P, s).map((x) => ({ x, d: d2(p, x) })).filter((x) => x.d < t * 0.8).sort((a, b) => a.d - b.d)[0]; if (m) { const N = P.map((x) => ({ ...x })); N.splice(m.x.k, 0, { x: m.x.x, y: m.x.y }); self._md = { sh, i: q.i, j: m.x.k, P: N, at: p, el: "m" + m.x.k, ins: true }; return; } if (q.go) return; }
  let b = null; L.forEach((m, i) => { const P = pts(m), n = nearPt(P, p, t); if (n && (!b || n.d < b.d)) b = { i, j: n.j, d: n.d, P }; }); if (b) self._md = { sh, i: b.i, j: b.j, P: b.P.map((x) => ({ ...x })), at: p, el: "" };
}
/* podglad bez przerysowania calego ekranu */
function live(self, i, P, el) {
  const v = self._vp, S = self.state, mpu = self._pl && self._pl.mpu, q = picked(S, self._sheet); if (!v) return; const A = v.querySelector("#msA"), B = v.querySelector("#msB");
  const L = list(S, self._sheet); if (q && q.i === i && B) B.setAttribute("d", path(P)); else if (A) A.setAttribute("d", L.map((m, k) => (q && k === q.i ? "" : path(k === i ? P : pts(m)))).join(""));
  const lb = v.querySelector(`[data-ml="${i}"]`), c = mid(P); if (lb) { lb.style.left = c.x * K0 + "px"; lb.style.top = TOP + c.y * K0 + "px"; lb.textContent = total(P, mpu); } const big = v.querySelector("[data-mt]"); if (big && q && q.i === i) big.textContent = total(P, mpu);
  v.querySelectorAll("[data-mh]").forEach((h) => { if (h.dataset.mh === el) { const p = P[self._md ? self._md.j : 0]; h.style.left = p.x * K0 + "px"; h.style.top = TOP + p.y * K0 + "px"; } else if (h.dataset.mh[0] === "m") h.style.visibility = "hidden"; });
  v.querySelectorAll(`[data-mx^="${i}:"]`).forEach((h) => { const p = P[+h.dataset.mx.split(":")[1] + (self._md && self._md.ins && +h.dataset.mx.split(":")[1] >= self._md.j ? 1 : 0)]; if (p) { h.style.left = p.x * K0 + "px"; h.style.top = TOP + p.y * K0 + "px"; } });
}
function move(self, p) { const m = self._md; if (!m) return; if (!m.o) m.o = { ...m.P[m.j] }; const n = ok({ x: m.o.x + p.x - m.at.x, y: m.o.y + p.y - m.at.y }); m.P[m.j] = { ...m.o, ...n }; live(self, m.i, m.P, m.el); }
/* koniec dotkniecia punktu; true: obsluzone */
function up(self, moved, good) {
  const m = self._md; if (!m) return false; self._md = null; const q = picked(self.state, m.sh), go = !!(q && q.i === m.i && q.go);
  if (!good) { upd(self); return true; }
  if (!moved && !m.ins && q && q.i === m.i) { /* dotkniecie punktu: w trakcie trasy dociaga do niego linie, na ostatnim konczy; drugi koniec trasy ja zamyka */
    const P = pts(list(self.state, m.sh)[m.i]).map((x) => ({ ...x })), e = P.length - 1, shut = d2(P[0], P[e]) < 0.01; if (m.add && m.j === e) { self.setState({ ms: { sh: m.sh, i: m.i, j: e, go: false } }); return true; }
    const ends = e > 1 && !shut && ((m.was === e && m.j === 0) || (m.was === 0 && m.j === e)); if (m.add || ends) { const o = m.was === 0 && !m.add ? P[0] : P[m.j], cl = m.add ? m.j === 0 : true; put(self, m.sh, m.i, P.concat([{ x: o.x, y: o.y }]), { sh: m.sh, i: m.i, j: e + 1, go: !cl }); if (cl) window.IQ.toast("Trasa zamknięta."); return true; }
  }
  const ms = { sh: m.sh, i: m.i, j: m.j, go }; if (moved || m.ins) put(self, m.sh, m.i, m.P, ms); else self.setState({ ms }); return true;
}
const upd = (self) => self.setState({ _r: Date.now() });
/* dotkniecie planu: kolejny punkt, wybor istniejacej linii albo poczatek nowej */
function tap(self, p, s) {
  const S = self.state, sh = self._sheet, L = list(S, sh), q = picked(S, sh), pe = S.pend, n = (q && q.go) || (pe && pe.sh === sh) ? onto(self, p, s) : ok(p);
  if (!(q && q.go) && !(pe && pe.sh === sh)) { const k = pillAt(self, p, s); if (k >= 0) { save(self, sh, L.filter((x, i) => i !== k), null); window.IQ.toast("Usunięto pomiar. Strzałka ↶ cofa."); return; } }
  if (q && q.go) { const P = pts(L[q.i]).concat([n]); return put(self, sh, q.i, P, { ...q, j: P.length - 1 }); }
  if (pe && pe.sh === sh) { if (d2(pe, n) * s * K0 < 5) return; return save(self, sh, L.concat([item([{ x: pe.x, y: pe.y }, n])]), { sh, i: L.length, j: 1, go: !!S.mRoute }, { pend: null }); }
  let b = null; L.forEach((m, i) => { const P = pts(m); for (let k = 1; k < P.length; k++) { const d = seg(p, P[k - 1], P[k]); if (d < 14 / (s * K0) && (!b || d < b.d)) b = { i, d }; } }); if (b) return self.setState({ ms: { sh, i: b.i, j: null, go: false } });
  self.setState({ pend: { x: n.x, y: n.y, sh }, ms: null });
}
function undo(self, h) { const S = self.state, m = { ...(S.meas || {}) }, q = S.ms; m[h.sh] = h.prev; const same = q && q.sh === h.sh && h.prev[q.i]; self.setState({ meas: m, ms: same ? { ...q, j: Math.min(q.j == null ? 0 : q.j, pts(h.prev[q.i]).length - 1) } : null, hist: S.hist.slice(0, -1) }); }
/* naddatek trafia do wybranego punktu, a gdy zaden nie jest wybrany, do ostatniego */
function add(self, dir) {
  const S = self.state, sh = self._sheet, q = picked(S, sh); if (!q) return; const P = pts(list(S, sh)[q.i]).map((x) => ({ ...x })); let j = q.j == null ? P.length - 1 : q.j;
  if (dir < 0 && !(P[j].a > 0)) { j = P.map((x) => x.a > 0).lastIndexOf(true); if (j < 0) return; } const a = Math.round(((P[j].a || 0) + dir * UN.s) * 100) / 100; if (a > 0) P[j].a = a; else delete P[j].a; put(self, sh, q.i, P, { ...q, j });
}
function less(self) {
  const S = self.state, sh = self._sheet, q = picked(S, sh); if (!q) return; const P = pts(list(S, sh)[q.i]).map((x) => ({ ...x })); if (P.length < 3) return; const j = q.j == null ? P.length - 1 : q.j, [x] = P.splice(j, 1), k = Math.max(0, j - 1);
  if (x.a) P[k].a = (P[k].a || 0) + x.a; /* naddatek nie ginie razem z punktem */ put(self, sh, q.i, P, { ...q, j: k });
}
function ui(self, c) {
  const S = self.state || {}, sh = c.sheet, L = list(S, sh), on = c.tool === "ruler", q = on ? picked(S, sh) : null, mpu = c.PL.mpu, o = { msB: c.FS ? 52 : 8 }, sel = q && pts(L[q.i]);
  o.ovM = L.map((m, i) => (q && i === q.i ? "" : path(pts(m)))).join(""); o.msS = sel ? path(sel) : "";
  o.measLabels = L.map((m, i) => { const p = mid(pts(m)); return { i, left: p.x * K0, top: TOP + p.y * K0, label: total(pts(m), mpu) }; }).filter((m) => !q || m.i !== q.i); /* dlugosc wybranej jest w okienku */
  o.msX = L.flatMap((m, i) => pts(m).map((p, j) => ({ id: i + ":" + j, a: p.a, left: p.x * K0, top: TOP + p.y * K0, t: xt(p.a || 0) })).filter((p) => p.a));
  o.msH = sel ? sel.map((p, j) => ({ id: "p" + j, left: p.x * K0, top: TOP + p.y * K0, w: j === q.j ? 24 : 18, h: -(j === q.j ? 12 : 9), bg: j === q.j ? "#FFC93C" : GRN, bd: j === q.j ? "#14213D" : "#fff", t: "" })).concat(q.go ? [] : mids(sel, c.view.s).map((p) => ({ id: "m" + p.k, left: p.x * K0, top: TOP + p.y * K0, w: 20, h: -10, bg: "#fff", bd: GRN, t: "+" }))) : [];
  o.msOn = !!q; o.msRow = !!sel && (sel.length > 2 || !!S.mRoute || !!q.go || extra(sel) > 0); o.msHint = on && !q; o.msHt = S.pend && S.pend.sh === sh ? "Dotknij drugiego punktu" : S.mRoute ? "Dotknij początku trasy" : "Dotknij pierwszego punktu"; const e = sel ? extra(sel) : 0;
  o.msT = sel ? total(sel, mpu) : ""; o.msSub = !sel ? "" : !mpu ? "Podaj prawdziwą długość: Kalibruj" : (sel.length > 2 ? sel.length + " pkt" : "Odcinek") + (q.go ? " · dotykaj kolejnych punktów" : " · przesuń punkt palcem"); o.msE = e ? xt(e) : "0 " + UN.u; o.msEo = e ? 1 : 0.4; o.msLo = sel && sel.length > 2 ? 1 : 0.4;
  o.msAdd = () => add(self, 1); o.msSubt = () => add(self, -1); o.msLess = () => less(self); o.msGoBg = q && q.go ? "#14213D" : "#E3E8F2"; o.msGoFg = q && q.go ? "#fff" : "#14213D"; o.msGo = () => { const m = picked(self.state, sh); if (m) self.setState({ ms: { ...m, go: !m.go } }); };
  o.msFix = () => fix(self); o.msFo = c.PL.p && c.PL.p.px ? 1 : 0.4; o.msDel = () => { const m = picked(self.state, sh); if (m) save(self, sh, list(self.state, sh).filter((x, i) => i !== m.i), null); }; o.msEnd = () => self.setState({ ms: null, pend: null });
  o.msModes = [["Odcinek", false], ["Trasa", true]].map(([t, r]) => { const a = !!S.mRoute === r; return { t, bg: a ? "#14213D" : "#fff", fg: a ? "#fff" : "#14213D", go: () => self.setState({ mRoute: r, ms: null, pend: null }) }; });
  return o;
}
/* do kalibracji: wybrana linia albo ostatnia, bez naddatkow */
const forCal = (self) => { const S = self.state, sh = self._pl.sheet, q = picked(S, sh), L = list(S, sh), m = q ? L[q.i] : L[L.length - 1]; return m ? { len: len(pts(m)), sel: !!q } : null; };
/* rozdzka: punkty na narozniki i przeciecia linii rzutu; naddatki zostaja. Wybieram caly uklad naraz, zeby proste sciany zostaly proste */
let busy = false;
async function fix(self) {
  const S0 = self.state, PL = self._pl, sh = self._sheet, q = picked(S0, sh), toast = window.IQ.toast; if (!q || busy) return; if (!PL.p || !PL.p.px) return toast("Ten plan to zdjęcie albo rysunek pokazowy, nie ma linii do przyciągania."); if (!PL.mpu) return toast("Najpierw ustaw miarę: Kalibruj."); busy = true;
  try {
    const u = PL.mpu, src = pts(list(S0, sh)[q.i]), D = await window.IQ.pai.data(PL.p), W = await import("./plan-walls.js?v=206"), P = D.S.map((s) => ({ c: s[4], S: [[s[0], s[1], s[2], s[3], 0]] })), [H, V] = W.plain(P, u).map((K) => K.filter((l) => l.b - l.a > 0.18)); if (H.length + V.length < 4) return toast("Nie widzę na tym planie linii do przyciągania.");
    const R = 0.6, C = src.map((p) => { const x = p.x * u, y = p.y * u, o = [{ x, y, k: 0, w: 0.55 }], h = H.filter((l) => Math.abs(l.c - y) < R && l.a < x + R && l.b > x - R), v = V.filter((l) => Math.abs(l.c - x) < R && l.a < y + R && l.b > y - R);
      h.forEach((a) => v.forEach((b) => { if (b.c < a.a - 0.03 || b.c > a.b + 0.03 || a.c < b.a - 0.03 || a.c > b.b + 0.03) return; const d = Math.hypot(b.c - x, a.c - y); if (d < R) o.push({ x: b.c, y: a.c, k: 2, w: d }); }));
      h.forEach((a) => { const d = Math.abs(a.c - y); if (d < 0.35 && a.a <= x && a.b >= x) o.push({ x, y: a.c, k: 1, w: d + 0.28 }); }); v.forEach((b) => { const d = Math.abs(b.c - x); if (d < 0.35 && b.a <= y && b.b >= y) o.push({ x: b.c, y, k: 1, w: d + 0.28 }); }); return o.sort((a, b) => a.w - b.w).slice(0, 24); });
    /* odcinek, ktory byl prawie poziomy albo pionowy, ma taki zostac */
    const bend = (i, a, b) => { const dx = Math.abs(src[i].x - src[i - 1].x), dy = Math.abs(src[i].y - src[i - 1].y), X = Math.abs(a.x - b.x), Y = Math.abs(a.y - b.y); if (Math.hypot(X, Y) < 0.04 && Math.hypot(dx, dy) * u > 0.1) return 2; return dy < dx * 0.13 ? Math.min(0.5, Y * 4) : dx < dy * 0.13 ? Math.min(0.5, X * 4) : 0; };
    const T = [C[0].map((c) => ({ v: c.w, f: -1 }))]; for (let i = 1; i < C.length; i++) T.push(C[i].map((c) => { let m = { v: 1e9, f: 0 }; C[i - 1].forEach((a, j) => { const v = T[i - 1][j].v + bend(i, a, c); if (v < m.v) m = { v, f: j }; }); return { v: m.v + c.w, f: m.f }; }));
    let j = T[T.length - 1].reduce((b, t, i, A) => (t.v < A[b].v ? i : b), 0); const N = []; for (let i = C.length - 1; i >= 0; i--) { N[i] = C[i][j]; j = T[i][j].f; }
    /* punkt lezacy na scianie miedzy dwoma innymi wyrownuje do ich linii */
    N.forEach((c, i) => { if (c.k === 2) return; const A = N[i - 1], B = N[i + 1]; for (const z of [A, B]) { if (!z || z.k === 0) continue; if (Math.abs(z.y - c.y) < 0.2 && Math.abs(z.x - c.x) > 0.4) c.y = z.y; else if (Math.abs(z.x - c.x) < 0.2 && Math.abs(z.y - c.y) > 0.4) c.x = z.x; } });
    if (list(self.state, sh)[q.i] !== list(S0, sh)[q.i]) return; const out = src.map((p, i) => ({ ...p, x: N[i].x / u, y: N[i].y / u })), moved = out.filter((p, i) => d2(p, src[i]) * u > 0.005).length, hit = N.filter((c) => c.k).length;
    if (!hit) return toast("Nie widzę narożników ani linii przy tych punktach."); if (!moved) return toast("Punkty już leżą na narożnikach."); const a = total(src, u), b = total(out, u); put(self, sh, q.i, out, { ...picked(self.state, sh), go: false }); toast("Poprawiono punkty: " + moved + " z " + src.length + ". " + a + " → " + b + (extra(src) ? ", naddatek bez zmian." : "."));
  } catch (e) { console.warn("rozdzka", e); toast("Nie udało się odczytać linii planu."); } finally { busy = false; }
}
window.IQ = window.IQ || {}; window.IQ.un = { v: UN, len: L1, set(o) { Object.assign(UN, o); try { localStorage.setItem("iqUnit", JSON.stringify(UN)); } catch {} } }; window.IQ.mea = { ui, down, move, up, tap, undo, live: (self) => { const m = self._md; if (m) { self._md = null; live(self, m.i, pts(list(self.state, m.sh)[m.i]), ""); } }, forCal, pts, path, len, extra, total, mid, xt };

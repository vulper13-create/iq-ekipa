// Swiatlowod na wsi: menedzer ekip. Rysujesz trase miedzy budynkami, patrzysz na koszt i trudnosc, zatwierdzasz, a ekipy dojezdzaja i kopia.
// Poziomy odblokowuja dzielnice, ekipy i towary w sklepach. Baza to miejsce, gdzie ekipa zmienia transport i ubranie.
import { GW, GH, TS, M, T, KOSZT, TRUD, NAZ, BORE, TYPY, gen, teren, dom } from "./gry-row-mapa.js?v=145";
import { MAXLV, XPZL, need, DIST, distOf, TR, OU, KRETI, SHOPS, ORDER, itemsOf, unlocks, CREW } from "./gry-row-sklep.js?v=145";
export const idle = true, full = true; const KEY = "iqSiec", F0 = "'Plus Jakarta Sans',system-ui,sans-serif", INK = "#14213D";
export const num = (v) => { v = Math.floor(v); if (v >= 1e9) return (v / 1e9).toFixed(2).replace(".", ",") + " mld"; if (v >= 1e6) return (v / 1e6).toFixed(2).replace(".", ",") + " mln"; return String(v).replace(/\B(?=(\d{3})+$)/g, " "); };
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",");
export const brag = (v) => [`Sieć: ${v} m`, `${v} m światłowodu na wsi`];
const START = 600, RATE = 0.2;
const spd = (c) => 1.25 ** (c.lv - 1), upC = (c) => Math.round(150 * 1.8 ** (c.lv - 1));
const blank = () => ({ seed: 1 + Math.floor(Math.random() * 90000), z: START, lv: 1, xp: 0, own: { noga: 1, zwykle: 1 }, crews: [{ lv: 1, seg: -1, tr: "noga", ou: "zwykle", st: "base", mo: 100, vac: 0, vq: 0, aw: [0, 0, 0] }], segs: [], cour: [], at: 0, awT: 80 });
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (!v || !v.seed || !Array.isArray(v.segs)) return blank(); const b = blank(); return { ...b, ...v, own: { ...b.own, ...(v.own || {}), ...(v.kret ? { kret: 1 } : {}) }, lv: Math.max(1, Math.min(MAXLV, +v.lv || 1)), xp: +v.xp || 0, crews: (v.crews && v.crews.length ? v.crews : b.crews).map((c) => ({ lv: Math.max(1, +c.lv || 1), seg: Number.isInteger(c.seg) ? c.seg : -1, tr: TR[c.tr] ? c.tr : "noga", ou: OU[c.ou] ? c.ou : "zwykle", st: c.st || "", x: c.x, y: c.y, mo: typeof c.mo === "number" ? Math.max(0, Math.min(100, c.mo)) : 100, vac: +c.vac || 0, vq: c.vq ? 1 : 0, aw: Array.isArray(c.aw) ? [!!c.aw[0] ? 1 : 0, !!c.aw[1] ? 1 : 0, !!c.aw[2] ? 1 : 0] : [0, 0, 0] })), cour: Array.isArray(v.cour) ? v.cour.filter((k) => k && Number.isInteger(k.seg) && Number.isInteger(k.ci)) : [], segs: v.segs.map((q) => { const o = { ...q, p: q.p.map((c) => [c[0], c[1]]) }; if (typeof o.d !== "number") { o.d = o.k = o.f = o.st === "d" ? 1 : o.prog || 0; o.mt = "ok"; } return o; }) }; } catch { return blank(); } };
export const trudLabel = (dif, tiles, bores) => { const a = dif / Math.max(1, tiles); return bores ? (a > 3 ? "Bardzo trudna" : "Trudna") : a < 1.2 ? "Łatwa" : a < 2 ? "Średnia" : a < 3 ? "Trudna" : "Bardzo trudna"; };
/* gdzie stoja baza i sklepy: tylko w dzielnicy startowej, na laczce, z dala od budynkow */
const TARG = { baza: [18, 45], rowery: [7, 34], emob: [28, 34], skuter: [7, 42], dacia: [29, 42], ford: [7, 50], audi: [28, 51], bmw: [18, 52], odziez: [18, 36], outdoor: [12, 41], hurt: [24, 40], magazyn: [14, 45] };
function place(map, segs) {
  const A = map.A, N = map.N, used = new Set(); segs.forEach((q) => q.p.forEach((c) => used.add(c[0] + "," + c[1]))); const out = {}, taken = [];
  for (const strict of [1, 0]) {
    const C = []; for (let y = DIST[0].y0 + 1; y < GH - 2; y++) for (let x = 2; x < GW - 2; x++) { if (A[y][x] !== T.P || used.has(x + "," + y)) continue; if (N.some((n) => Math.abs(n.x - x) < 3 && Math.abs(n.y - y) < 3)) continue; if (strict) { let ok = 1; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (A[y + dy][x + dx] !== T.P) ok = 0; if (!ok) continue; } C.push([x, y]); }
    ORDER.forEach((id) => { if (out[id]) return; const [tx, ty] = TARG[id]; let b = null, bd = 1e9; C.forEach(([x, y]) => { if (taken.some(([a, c]) => Math.abs(a - x) < 4 && Math.abs(c - y) < 4)) return; const d = Math.hypot(x - tx, y - ty); if (d < bd) { bd = d; b = [x, y]; } }); if (b) { out[id] = { x: b[0], y: b[1] }; taken.push(b); } });
    if (ORDER.every((id) => out[id])) break;
  }
  ORDER.forEach((id) => { if (!out[id]) out[id] = { x: 18 + ORDER.indexOf(id), y: GH - 3 }; });
  return out;
}

export function make(S, api) {
  let s = load(), map = gen(s.seed), land = teren(map), N = map.N, A = map.A, SP = place(map, s.segs), tm = 0, sv = 0, pops = [], mode = false, path = null, pend = null, ptr = null, away = null, dirty = true, NT = { inc: 0, on: new Set() }, sel = -1, z0 = 1, ui = null; const lvq = [];
  const cam = { x: (GW * TS - S.W) / 2, y: GH * TS * 0.55, z: 1 };
  const ri = (n) => Math.floor(Math.random() * n), nodeAt = (x, y) => N.find((n) => n.x === x && n.y === y), TU = (t) => TYPY[t].u, B = () => SP.baza;
  const lockY = (y) => { const d = DIST[distOf(y)]; return d && s.lv < d.lv ? d : null; };
  const clamp = () => { const mg = 30; cam.z = Math.max(0.5, Math.min(2.4, cam.z)); cam.x = Math.max(-mg, Math.min(GW * TS - S.W / cam.z + mg, cam.x)); cam.y = Math.max(-mg - 60, Math.min(GH * TS - S.H / cam.z + mg + 90, cam.y)); };
  const focus = (cx, cy) => { cam.x = (cx + 0.5) * TS - S.W / 2 / cam.z; cam.y = (cy + 0.5) * TS - S.H / 2 / cam.z; clamp(); };
  const centr = () => { if (!s.segs.length) { focus(B().x, B().y - 3); return; } const q = N.filter((n) => NT.on.has(n.id)), L = q.length ? q : N, mx = L.reduce((a, n) => a + n.x, 0) / L.length, my = L.reduce((a, n) => a + n.y, 0) / L.length; focus(mx, my); };
  const save = () => { s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const toast = (t) => { try { api.toast(t); } catch {} };
  /* sprzet ekipy: mnozniki pracy zaleza od transportu, ubrania i rodzaju odcinka */
  const flOf = (q) => { if (q.fl) return q.fl; let r = 0, b = 0; for (let i = 1; i < q.p.length - 1; i++) { const t = A[q.p[i][1]][q.p[i][0]]; if (t === T.U || t === T.L) r++; if (t === T.R || t === T.A) b = 1; } return (q.fl = { r: r / Math.max(1, q.p.length - 2), b }); };
  const wm = (c, fl) => { const t = TR[c.tr] || TR.noga, o = OU[c.ou] || OU.zwykle; return t.w * o.w * (fl && fl.r >= 0.35 ? o.pl || 1 : 1) * (fl && fl.b ? o.b || 1 : 1); };
  /* siec: ktore budynki sa polaczone i ile to daje na sekunde */
  const net = () => { const p = N.map((_, i) => i), f = (i) => (p[i] === i ? i : (p[i] = f(p[i]))), on = new Set(); s.segs.forEach((q) => { if (q.st === "d" && !q.dm) { p[f(q.a)] = f(q.b); on.add(q.a); on.add(q.b); } }); const C = {}; on.forEach((id) => { const r = f(id), c = (C[r] = C[r] || { u: 0, n: 0 }); c.u += TU(N[id].t); c.n++; }); let inc = 0; Object.values(C).forEach((c) => { inc += RATE * c.u * (1 + 0.06 * (c.n - 2)); }); return { inc, on, f }; };
  const reNet = () => { NT = net(); dirty = false; S.score = Math.floor(s.segs.reduce((a, q) => a + (q.st === "d" ? (q.p.length - 1) * M : 0), 0)); };
  const gain = (x, live) => { if (s.lv >= MAXLV) { s.xp = 0; return; } s.xp += x; while (s.lv < MAXLV && s.xp >= need(s.lv)) { s.xp -= need(s.lv); s.lv++; lvq.push(s.lv); if (live) { try { api.buzz([40, 40, 120]); } catch {} } } };
  /* ocena narysowanej trasy: koszt, trudnosc, przewierty */
  const evalP = (c) => { let cost = 0, dif = 0, tiles = 0, run = null, r = 0, b = 0; const bores = []; for (let i = 1; i < c.length - 1; i++) { const t = A[c[i][1]][c[i][0]]; dif += TRUD[t]; tiles++; if (t === T.U || t === T.L) r++; if (t === T.R || t === T.A) { b = 1; if (run && run.t === t) run.len++; else { run = { t, len: 1 }; bores.push(run); } } else { run = null; cost += KOSZT[t]; } } bores.forEach((q) => { cost += BORE[q.t].base + BORE[q.t].tile * q.len; }); return { cost: Math.round(cost), dif: Math.max(1, dif), tiles, bores, len: c.length - 1, fl: { r: r / Math.max(1, tiles), b } }; };
  const prio = (ex) => { let b = -1, n = 99; s.segs.forEach((q, i) => { if (i === ex || q.st !== "b") return; const k = s.crews.filter((c) => c.seg === i).length; if (k < n) { n = k; b = i; } }); return b; };
  const dmgSeg = () => s.segs.findIndex((q) => q.dm);
  const pop = (x, y, t, c = "#FFE07A", big = 0) => { if (pops.length < 14) pops.push({ x, y, t, c, a: 0, big }); };
  const cpos = (q, f) => { const k = Math.max(0, Math.min(q.p.length - 1, f * (q.p.length - 1))), i = Math.floor(k), a = q.p[i], b = q.p[Math.min(q.p.length - 1, i + 1)], u = k - i; return [(a[0] + (b[0] - a[0]) * u + 0.5) * TS, (a[1] + (b[1] - a[1]) * u + 0.5) * TS]; };
  const fpos = (q) => { if (q.dm) { const m = q.p[Math.floor((q.dm.i0 + q.dm.i1) / 2)]; return [m[0], m[1]]; } const p = cpos(q, q.d || 0); return [p[0] / TS - 0.5, p[1] / TS - 0.5]; };
  const route = (c, seg) => { c.seg = seg; c.st = seg < 0 ? "back" : "go"; };
  const nextJob = (ex) => prio(ex);
  function finish(q, i, live) {
    const fresh = (NT.on.has(q.a) ? 0 : 1) + (NT.on.has(q.b) ? 0 : 1); q.st = "d"; q.prog = q.d = q.k = q.f = 1; const bonus = 40 + (TU(N[q.a].t) + TU(N[q.b].t)) * 8; s.z += bonus; dirty = true; gain(25 + (q.p.length - 1) * 3 + q.dif * 1.5 + fresh * 20, live);
    if (live) { const m = cpos(q, 0.5); pop(m[0], m[1], "+" + num(bonus) + " zł", "#7CF29A", 1); try { api.buzz([30, 30, 70]); } catch {} if (ui) ui.changed(); }
    s.crews.forEach((c) => { if (c.seg === i) route(c, nextJob(i)); });
  }
  const AW = { 0: "Gryzonie przegryzły kabel", 1: "Pług rolnika zahaczył o kabel", 2: "Korzenie uszkodziły kabel", 3: "Rozmyło przewiert pod rzeką", 4: "Ciężarówka naruszyła przewiert pod szosą", 6: "Ciągnik uszkodził kabel na polnej drodze" };
  function awaria() { const L = s.segs.map((q, i) => [q, i]).filter(([q]) => q.st === "d" && !q.dm && q.p.length >= 6); if (!L.length || s.segs.filter((q) => q.dm).length >= 2) return; const [q] = L[ri(L.length)], i0 = 1 + ri(q.p.length - 4), i1 = Math.min(q.p.length - 2, i0 + 2 + ri(3)); let dif = 0; for (let k = i0; k <= i1; k++) dif += TRUD[A[q.p[k][1]][q.p[k][0]]] * 0.8; const mid = q.p[Math.floor((i0 + i1) / 2)]; q.dm = { i0, i1, prog: 0, dif: Math.max(2, dif), why: AW[A[mid[1]][mid[0]]] || "Awaria kabla" }; dirty = true; try { api.buzz([80, 40, 80]); } catch {} if (ui) ui.changed(); toast("Awaria: " + q.dm.why); }
  const VAC = 90, vacC = (c) => 80 * c.lv, bonC = (c) => 50 * c.lv;
  const moodMul = (c) => (c.mo <= 5 ? 0 : c.mo >= 60 ? 1 : 0.5 + c.mo / 120);
  const drain = (c) => { const t = TR[c.tr] || TR.noga; return 0.1 * (t.k === "car" ? 0.7 : t.k === "moto" ? 0.85 : 1) * (c.ou === "zima" ? 0.7 : 1); };
  const free = (c) => c.seg < 0 && c.st !== "vac" && !c.vq;
  /* ruch ekipy po prostej: zwraca true, gdy dotarla */
  const mv = (c, v) => { const dx = c.tg[0] - c.x, dy = c.tg[1] - c.y, d = Math.hypot(dx, dy); if (d <= Math.max(0.35, v)) { c.x = c.tg[0]; c.y = c.tg[1]; return true; } c.x += (dx / d) * v; c.y += (dy / d) * v; return false; };
  const arrive = (c, dt) => mv(c, (TR[c.tr] || TR.noga).v * dt);
  const MG = () => SP.magazyn;
  /* kurier z ekipy jedzie do magazynu po material i wiezie go na budowe */
  const simCour = (dt, live) => { s.cour = s.cour.filter((k) => { const c = s.crews[k.ci], q = s.segs[k.seg]; if (!c || !q) { if (c) c.aw[k.r] = 0; return false; } if (typeof k.x !== "number") { k.x = typeof c.x === "number" ? c.x : B().x; k.y = typeof c.y === "number" ? c.y : B().y; k.ph = "toW"; } const v = (TR[c.tr] || TR.noga).v * dt; if (k.ph === "toW") { k.tg = [MG().x, MG().y]; if (mv(k, v)) { k.ph = "ld"; k.t = 2; } return true; } if (k.ph === "ld") { k.t -= dt; if (k.t <= 0) k.ph = "toS"; return true; } k.tg = [q.p[0][0], q.p[0][1]]; if (mv(k, v)) { q.mt = "ok"; c.aw[k.r] = 0; if (live) { pop((k.x + 0.5) * TS, (k.y + 0.5) * TS, "Materiał na miejscu", "#FFE07A"); if (ui) ui.changed(); } return false; } return true; }); };
  const courier = (si, ci, r) => { const q = s.segs[si], c = s.crews[ci]; if (!q || !c || q.mt !== "need" || c.aw[r] || c.st === "vac" || c.vq) return false; c.aw[r] = 1; q.mt = "go"; s.cour.push({ seg: si, ci, r, ph: "toW" }); save(); if (ui) ui.changed(); return true; };
  const autoCour = (si) => { for (let ci = 0; ci < s.crews.length; ci++) { const c = s.crews[ci]; if (c.st === "vac" || c.vq) continue; for (let r = 2; r >= 0; r--) if (!c.aw[r]) return courier(si, ci, r); } return false; };
  function sim(dt, live) {
    const RT = {};
    s.crews.forEach((c) => {
      if (typeof c.x !== "number") { c.x = B().x; c.y = B().y; c.st = c.seg < 0 ? "base" : "go"; }
      if (typeof c.mo !== "number") c.mo = 100;
      if (c.st === "vac") { c.x = B().x; c.y = B().y; c.seg = -1; c.vac -= dt; c.mo = Math.min(100, c.mo + (100 / VAC) * dt * 1.2); if (c.vac <= 0) { c.vac = 0; c.st = "base"; c.mo = 100; if (live) toast("Ekipa wróciła z urlopu, pełna sił"); const j = prio(-1); if (j >= 0) route(c, j); } return; }
      if (c.st === "base") c.mo = Math.min(100, c.mo + 0.25 * dt); else { c.mo = Math.max(live ? 0 : 30, c.mo - drain(c) * dt); if (live && c.mo < 5 && !c.sw) { c.sw = 1; toast("Ekipa jest wykończona i nie pracuje. Wyślij ją na urlop"); } if (c.mo > 20) c.sw = 0; }
      let q = c.seg >= 0 ? s.segs[c.seg] : null; if (q && q.st === "d" && !q.dm) q = null;
      if (!q && c.seg >= 0) { const j = nextJob(-2); route(c, j); q = j >= 0 ? s.segs[j] : null; }
      if (!q) { c.seg = -1; if (c.st === "base") return; c.tg = [B().x, B().y]; c.st = "back"; if (arrive(c, dt)) { c.st = "base"; if (c.vq) { c.vq = 0; c.st = "vac"; c.vac = VAC; } } return; }
      const f = fpos(q), ok = q.dm || q.mt === "ok"; if (c.st !== "work" && c.st !== "wait") { c.tg = f; c.st = "go"; if (arrive(c, dt)) c.st = ok ? "work" : "wait"; return; }
      if (c.st === "wait") { if (!ok) return; c.st = "work"; }
      c.x = f[0]; c.y = f[1]; const sp = spd(c) * wm(c, flOf(q)) * moodMul(c), i = c.seg;
      if (q.dm) { q.dm.prog += (sp * dt) / q.dm.dif; if (q.dm.prog >= 1) { q.dm = null; dirty = true; gain(12, live); if (live) { const m = cpos(q, 0.5); pop(m[0], m[1], "Naprawione!", "#7CF29A"); if (ui) ui.changed(); } s.crews.forEach((d) => { if (d.seg === i) route(d, nextJob(i)); }); } }
      else if (q.st === "b") { const R = (RT[i] = RT[i] || [0, 0, 0]); for (let r = 0; r < 3; r++) if (!c.aw[r]) R[r] += sp; }
    });
    s.segs.forEach((q, i) => { if (q.st !== "b") return; if (q.mt === "need" && !live && s.crews.length) autoCour(i); const R = RT[i]; if (!R || q.mt !== "ok") return; q.d = Math.min(1, q.d + (R[0] * dt) / q.dif); q.k = Math.min(q.d >= 1 ? 1 : Math.max(0, q.d - 0.1), q.k + (R[1] * dt) / q.dif); q.f = Math.min(q.k >= 1 ? 1 : Math.max(0, q.k - 0.1), q.f + (R[2] * dt) / q.dif); q.prog = q.f; if (q.f >= 1) finish(q, i, live); });
    simCour(dt, live);
    if (dirty) reNet(); s.z += NT.inc * dt; if (NT.inc > 0) gain(NT.inc * dt * XPZL, live);
  }
  reNet(); centr();
  /* robota idzie dalej, gdy aplikacja jest zamknieta: najwyzej 8 godzin, na pol gwizdka */
  if (s.at && s.segs.length) { const h = Math.min(8 * 3600, Math.max(0, (Date.now() - s.at) / 1000)) * 0.5; if (h > 60) { const zz = s.z, lv0 = s.lv; for (let i = 0; i < 600; i++) sim(h / 600, false); if (s.z - zz > 1 || s.lv > lv0) away = { z: s.z - zz, m: 0 }; } } save();
  const hud = () => { S.head = num(s.z) + " zł"; S.note = "Poz. " + s.lv + " · +" + f1(NT.inc) + " zł/s"; }; hud();
  const cellOf = (x, y) => [Math.floor((cam.x + x / cam.z) / TS), Math.floor((cam.y + y / cam.z) / TS)];
  const nodeNear = (x, y) => { const [wx, wy] = [cam.x + x / cam.z, cam.y + y / cam.z]; let b = null, d = 1.5 * TS; N.forEach((n) => { if (lockY(n.y) && !NT.on.has(n.id)) return; const k = Math.hypot((n.x + 0.5) * TS - wx, (n.y + 0.5) * TS - wy); if (k < d) { d = k; b = n; } }); return b; };
  const spotAt = (cx, cy) => ORDER.find((id) => SP[id].x === cx && SP[id].y === cy);
  function extend(cx, cy) {
    if (!path || path.end) return; cx = Math.max(0, Math.min(GW - 1, cx)); cy = Math.max(0, Math.min(GH - 1, cy)); let last = path.c[path.c.length - 1], g = 0;
    while ((last[0] !== cx || last[1] !== cy) && g++ < 90) {
      const dx = cx - last[0], dy = cy - last[1]; let nx = last[0], ny = last[1]; if (Math.abs(dx) >= Math.abs(dy)) nx += Math.sign(dx); else ny += Math.sign(dy);
      const i = path.c.findIndex((q) => q[0] === nx && q[1] === ny); if (i >= 0) { path.c.length = i + 1; path.bad = null; last = path.c[i]; continue; }
      const t = A[ny][nx], lk = lockY(ny); if (lk) { path.bad = { m: `${lk.n}: odblokujesz na poziomie ${lk.lv}`, x: nx, y: ny }; return; }
      const sp = spotAt(nx, ny); if (sp) { path.bad = { m: `Tu stoi: ${SHOPS[sp].n}`, x: nx, y: ny }; return; }
      if (t === T.F) { path.bad = { m: "Fabryka: tędy nie przejdziesz", x: nx, y: ny }; return; }
      if ((t === T.R || t === T.A) && !s.own.kret) { path.bad = { m: "Przewiert wymaga kreta (kup go w Hurtowni)", x: nx, y: ny }; return; }
      path.bad = null; path.c.push([nx, ny]); last = [nx, ny]; const nd = nodeAt(nx, ny); if (nd) { path.end = nd; return; }
    }
  }
  function tap(x, y) {
    const [wx, wy] = [cam.x + x / cam.z, cam.y + y / cam.z];
    for (const id of ORDER) { const p = SP[id]; if (Math.hypot((p.x + 0.5) * TS - wx, (p.y + 0.5) * TS - wy) < 1.2 * TS) { if (ui) ui.shop(id); return; } }
    let best = -1, bd = 0.9 * TS; s.segs.forEach((q, i) => q.p.forEach((c) => { const d = Math.hypot((c[0] + 0.5) * TS - wx, (c[1] + 0.5) * TS - wy); if (d < bd) { bd = d; best = i; } })); const n = nodeNear(x, y);
    if (n && Math.hypot((n.x + 0.5) * TS - wx, (n.y + 0.5) * TS - wy) < 0.9 * TS) { sel = n.id; toast(`${n.n}: ${TU(n.t)} użytkowników. ${NT.on.has(n.id) ? "Podłączony." : "Niepodłączony."}`); return; }
    if (best >= 0 && ui) ui.seg(best);
  }
  const atBase = (c) => c.st === "base";
  const game = {
    get s() { return s; }, get ma() { return s.segs.length > 0 || s.z !== START || s.lv > 1; }, get away() { return away; }, set away(v) { away = v; },
    get cam() { return cam; }, get mode() { return mode; }, set mode(v) { mode = !!v; if (!mode) { path = null; } }, get net() { return NT; }, get pend() { return pend; }, get lvq() { return lvq; },
    get ui() { return ui; }, set ui(v) { ui = v; }, vacC, bonC, VAC, free, moodMul, evalP, dmgSeg, prio, spd, upC, wm, flOf, N, A, nodeAt, SP, atBase, need, lockY,
    reset() { s = blank(); map = gen(s.seed); land = teren(map); N = map.N; A = map.A; SP = place(map, []); game.N = N; game.A = A; game.SP = SP; pend = path = null; mode = false; dirty = true; lvq.length = 0; reNet(); centr(); save(); if (ui) ui.changed(); },
    fit() { clamp(); },
    stop() { save(); },
    pinch(k, ph) { const cx = S.W / 2, cy = S.H / 2; if (ph === "start") { z0 = cam.z; return; } if (ph === "koniec") return; const wx = cam.x + cx / cam.z, wy = cam.y + cy / cam.z; cam.z = Math.max(0.5, Math.min(2.4, z0 * k)); cam.x = wx - cx / cam.z; cam.y = wy - cy / cam.z; clamp(); },
    plan(p) { return { ...evalP(p.c), a: p.from, b: p.end }; },
    /* ile potrwa: dojazd najblizszej ekipy plus praca wszystkich wolnych ekip razem */
    eta(p) { const e = evalP(p.c); const cr = s.crews.filter(free); const use = cr.length ? cr : s.crews; let rate = 0, tr = 1e9; use.forEach((c) => { rate += spd(c) * wm(c, e.fl); const d = Math.hypot((typeof c.x === "number" ? c.x : B().x) - p.from.x, (typeof c.y === "number" ? c.y : B().y) - p.from.y) / TR[c.tr].v; if (d < tr) tr = d; }); return { go: Math.round(tr), work: Math.round(e.dif / Math.max(0.01, rate)) }; },
    accept(p) { const e = evalP(p.c); if (s.z < e.cost || (e.bores.length && !s.own.kret)) return false; s.z -= e.cost; const fr = s.crews.filter(free); s.segs.push({ a: p.from.id, b: p.end.id, p: p.c.map((c) => [c[0], c[1]]), cost: e.cost, dif: e.dif, prog: 0, d: 0, k: 0, f: 0, mt: "need", st: "b", dm: null, fl: e.fl }); const i = s.segs.length - 1; fr.forEach((c) => route(c, i)); pend = path = null; save(); if (ui) { ui.changed(); ui.disp(i); } return true; },
    cancel() { pend = path = null; },
    assign(ci, si) { const c = s.crews[ci]; if (!c || c.st === "vac") return; c.vq = 0; route(c, si); if (ui) ui.changed(); },
    courier, autoCour, MG,
    vacation(ci) { const c = s.crews[ci]; if (!c || c.st === "vac" || c.vq || s.z < vacC(c)) return false; s.z -= vacC(c); if (c.st === "base") { c.st = "vac"; c.vac = VAC; } else { c.vq = 1; route(c, -1); } save(); if (ui) ui.changed(); return true; },
    bonus(ci) { const c = s.crews[ci]; if (!c || c.mo >= 99 || s.z < bonC(c)) return false; s.z -= bonC(c); c.mo = Math.min(100, c.mo + 25); save(); if (ui) ui.changed(); return true; },
    toBase(ci) { const c = s.crews[ci]; if (!c) return; route(c, -1); if (ui) ui.changed(); },
    buy(it) { if (s.lv < (it.lv || 1) || s.z < it.p || s.own[it.id]) return false; s.z -= it.p; s.own[it.id] = 1; save(); return true; },
    equip(ci, k, id) { const c = s.crews[ci]; if (!c || !atBase(c) || !s.own[id]) return false; c[k] = id; save(); return true; },
    buyCrew() { const k = s.crews.length; if (k >= CREW.length) return false; const [lv, price] = CREW[k]; if (s.lv < lv || s.z < price) return false; s.z -= price; s.crews.push({ lv: 1, seg: -1, tr: "noga", ou: "zwykle", st: "base", x: B().x, y: B().y, mo: 100, vac: 0, vq: 0, aw: [0, 0, 0] }); const j = prio(-1); if (j >= 0) route(s.crews[k], j); save(); return true; },
    upCrew(i) { const c = s.crews[i]; if (!c || s.z < upC(c)) return false; s.z -= upC(c); c.lv++; save(); return true; },
    send() { const d = dmgSeg(); if (d < 0) return false; if (s.crews.some((c) => c.seg === d)) return true; let ci = s.crews.findIndex(free); if (ci < 0) ci = s.crews.findIndex((c) => c.st !== "vac" && !c.vq); if (ci < 0) return false; route(s.crews[ci], d); if (ui) ui.changed(); return true; },
    focus(id) { const p = SP[id]; if (p) focus(p.x, p.y); },
    tick(dt) {
      tm += dt; sim(dt, true); s.awT -= dt; if (s.awT <= 0) { s.awT = 90 + Math.random() * 100; if (s.segs.some((q) => q.st === "d")) awaria(); }
      pops.forEach((p) => { p.a += dt; }); pops = pops.filter((p) => p.a < 1.6); sv += dt; if (sv > 5) { sv = 0; save(); } hud();
    },
    down(x, y) { ptr = { x, y, sx: x, sy: y, mv: false }; if (mode && !pend) { const n = nodeNear(x, y); if (n) { path = { from: n, c: [[n.x, n.y]], end: null, bad: null }; } } },
    move(x, y) { if (!ptr) return; const dx = x - ptr.x, dy = y - ptr.y; if (Math.hypot(x - ptr.sx, y - ptr.sy) > 8) ptr.mv = true; ptr.x = x; ptr.y = y; if (path) { const [cx, cy] = cellOf(x, y); extend(cx, cy); } else if (ptr.mv) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; clamp(); } },
    up() { if (!ptr) return; const p = ptr; ptr = null; if (path) { const pa = path; if (pa.end && pa.c.length >= 2) { pend = pa; path = null; if (ui) ui.sum(pa); } else { path = null; toast(pa.bad ? pa.bad.m : "Trasa musi kończyć się na innym budynku"); } return; } if (!p.mv) tap(p.sx, p.sy); },
    draw(g, now) {
      g.fillStyle = "#BEDC8A"; g.fillRect(0, 0, S.W, S.H); g.save(); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y); g.drawImage(land, 0, 0);
      const C = (c) => [(c[0] + 0.5) * TS, (c[1] + 0.5) * TS], poly = (P, w, col, dash) => { g.beginPath(); P.forEach((c, i) => { const [x, y] = C(c); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineWidth = w; g.strokeStyle = col; g.setLineDash(dash || []); g.lineCap = g.lineJoin = "round"; g.stroke(); g.setLineDash([]); };
      /* zablokowane dzielnice */
      DIST.forEach((d) => { if (s.lv >= d.lv) return; const y0 = d.y0 * TS, y1 = (Math.min(d.y1, GH - 1) + 1) * TS; g.fillStyle = "rgba(36,48,88,.40)"; g.fillRect(0, y0, GW * TS, y1 - y0); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(0, y1 - 1); g.lineTo(GW * TS, y1 - 1); g.moveTo(0, y0 + 1); g.lineTo(GW * TS, y0 + 1); g.stroke(); g.setLineDash([]); const my = Math.max(y0 + 30, Math.min(y1 - 30, cam.y + S.H / cam.z / 2)), mx = cam.x + S.W / cam.z / 2, t = `${d.n}: poziom ${d.lv}`; g.font = `800 ${Math.round(13 / cam.z)}px ${F0}`; const w = g.measureText(t).width + 20 / cam.z; g.fillStyle = "rgba(20,33,61,.9)"; g.beginPath(); g.roundRect(mx - w / 2, my - 14 / cam.z, w, 28 / cam.z, 14 / cam.z); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, mx, my); });
      /* kable */
      s.segs.forEach((q, i) => {
        if (q.st === "b") { poly(q.p, 5, "rgba(40,50,70,.35)", [4, 6]); const nn = q.p.length - 1, sl = (f) => q.p.slice(0, Math.floor(f * nn) + 1); if (q.d * nn >= 1) poly(sl(q.d), 8, "#8A5A2B"); if (q.k * nn >= 1) poly(sl(q.k), 3.5, "#18C1B5"); if (q.f * nn >= 1) { poly(sl(q.f), 7, "#2C2836"); poly(sl(q.f), 4, "#18C1B5"); } }
        else { poly(q.p, 7, "#2C2836"); poly(q.p, 4, "#18C1B5"); if (!q.dm && !game.reduced) { const u = (now / 900 + i * 0.37) % 1, [x, y] = cpos(q, u); g.fillStyle = "#E9FFFB"; g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } }
        if (q.dm) { const P = q.p.slice(q.dm.i0, q.dm.i1 + 1); poly(P, 8, "#2C2836"); poly(P, 5, "#E5202E", [5, 4]); const m = C(P[Math.floor(P.length / 2)]); g.fillStyle = "#E5202E"; g.beginPath(); g.arc(m[0], m[1] - 14, 9, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = `800 13px ${F0}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("!", m[0], m[1] - 14); if (q.dm.prog > 0) { g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(m[0] - 14, m[1] + 2, 28, 5); g.fillStyle = "#7CF29A"; g.fillRect(m[0] - 13, m[1] + 3, 26 * q.dm.prog, 3); } }
      });
      /* trasa w trakcie rysowania albo czekajaca na zatwierdzenie */
      const cur = path || pend; if (cur) { cur.c.forEach((c, i) => { if (i === 0 || (cur.end && i === cur.c.length - 1)) return; const t = A[c[1]][c[0]], col = t === T.R || t === T.A ? "#B07CF2" : t === T.L ? "#F2994A" : t === T.U ? "#F2C94C" : "#5FE08A", [x, y] = C(c); g.fillStyle = "rgba(30,40,60,.45)"; g.fillRect(x - 6, y - 6, 12, 12); g.fillStyle = col; g.fillRect(x - 4.5, y - 4.5, 9, 9); }); if (cur.bad) { const [x, y] = C([cur.bad.x, cur.bad.y]); g.strokeStyle = "#E5202E"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 8, y - 8); g.lineTo(x + 8, y + 8); g.moveTo(x + 8, y - 8); g.lineTo(x - 8, y + 8); g.stroke(); } }
      /* baza i sklepy */
      ORDER.forEach((id) => { const p = SP[id], sh = SHOPS[id], x = (p.x + 0.5) * TS, y = (p.y + 0.5) * TS, big = sh.base ? 1.25 : 1; g.fillStyle = "rgba(30,40,60,.25)"; g.beginPath(); g.ellipse(x, y + 10, 14 * big, 5, 0, 0, 7); g.fill(); g.fillStyle = "#F4F1E8"; g.strokeStyle = "#2C2836"; g.lineWidth = 1.8; g.beginPath(); g.roundRect(x - 12 * big, y - 8 * big, 24 * big, 17 * big, 3); g.fill(); g.stroke(); g.fillStyle = sh.col; g.beginPath(); g.moveTo(x - 15 * big, y - 7 * big); g.lineTo(x, y - 18 * big); g.lineTo(x + 15 * big, y - 7 * big); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.font = `800 ${Math.round(11 * big)}px ${F0}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(sh.ic, x, y + 1.5 * big); if (sh.base) { g.strokeStyle = "#2C2836"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 11, y - 15); g.lineTo(x + 11, y - 30); g.stroke(); g.fillStyle = "#FFC93C"; g.beginPath(); g.moveTo(x + 11, y - 30); g.lineTo(x + 22, y - 26); g.lineTo(x + 11, y - 22); g.closePath(); g.fill(); g.stroke(); } if (cam.z > 0.8) { g.font = `800 9.5px ${F0}`; const tw = g.measureText(sh.n).width + 10; g.fillStyle = "rgba(255,255,255,.94)"; g.beginPath(); g.roundRect(x - tw / 2, y + 12 * big, tw, 14, 7); g.fill(); g.fillStyle = INK; g.fillText(sh.n, x, y + 19 * big); } });
      /* ekipy: w drodze, w bazie i przy pracy */
      const veh = (x, y, c, sc) => { const t = TR[c.tr] || TR.noga; if (t.k === "foot") return; g.save(); g.translate(x, y); g.scale(sc, sc); g.fillStyle = "rgba(30,40,60,.3)"; g.beginPath(); g.ellipse(0, 8, 9, 3, 0, 0, 7); g.fill(); if (t.k === "car") { g.fillStyle = t.col; g.strokeStyle = "#2C2836"; g.lineWidth = 1.5; g.beginPath(); g.roundRect(-11, -2, 22, 9, 3); g.fill(); g.stroke(); g.fillStyle = "#CFE6FF"; g.fillRect(-6, -5, 12, 4); g.strokeRect(-6, -5, 12, 4); g.fillStyle = "#2C2836"; g.beginPath(); g.arc(-6, 7, 2.6, 0, 7); g.arc(6, 7, 2.6, 0, 7); g.fill(); } else { g.strokeStyle = "#2C2836"; g.lineWidth = 2.2; g.beginPath(); g.arc(-6, 6, 3.2, 0, 7); g.arc(6, 6, 3.2, 0, 7); g.stroke(); g.strokeStyle = t.col; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-6, 6); g.lineTo(0, 0); g.lineTo(6, 6); g.moveTo(0, 0); g.lineTo(3, -5); g.stroke(); } g.restore(); };
      const man = (x, y, b, hat, vest) => { g.fillStyle = "rgba(30,40,60,.3)"; g.beginPath(); g.ellipse(x, y + 8, 7, 3, 0, 0, 7); g.fill(); g.fillStyle = vest; g.fillRect(x - 4, y - 3 + b, 8, 9); g.fillStyle = "#F0C09A"; g.beginPath(); g.arc(x, y - 6 + b, 4, 0, 7); g.fill(); g.fillStyle = hat; g.beginPath(); g.arc(x, y - 7.5 + b, 4.6, Math.PI, 0); g.fill(); };
      const vc = (c) => { const o = c.ou; return o === "kombi" ? "#FF8A1F" : o === "kurtka" ? "#12805A" : o === "kalosze" ? "#9C6B2E" : o === "przew" ? "#0E7490" : o === "zima" ? "#7C3AED" : "#2F6FED"; };
      s.crews.forEach((c, i) => { if (typeof c.x !== "number") return; if (c.st === "vac") { const px = (c.x + 0.5) * TS + (i - (s.crews.length - 1) / 2) * 13, py = (c.y + 0.5) * TS + 14; g.globalAlpha = 0.85; man(px, py, 0, "#9AA6BD", "#7C8FB5"); g.globalAlpha = 1; g.fillStyle = "#14213D"; g.font = `800 ${9 + Math.sin(now / 400 + i) * 1.5}px ${F0}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Z z", px + 8, py - 16 - Math.abs(Math.sin(now / 500 + i)) * 3); return; } const px = (c.x + 0.5) * TS, py = (c.y + 0.5) * TS, b = c.st === "base" ? 0 : Math.sin(now / 160 + i) * 1.6, off = c.st === "base" ? (i - (s.crews.length - 1) / 2) * 13 : c.st === "work" ? (i % 2 ? 7 : -7) : 0, TT = TR[c.tr] || TR.noga; const sq = c.seg >= 0 ? s.segs[c.seg] : null; if (c.st === "work" && sq && !sq.dm && sq.st === "b") { veh(px - 16, py + 6, c, 0.7); [sq.d, sq.k, sq.f].forEach((fr, r) => { if (c.aw[r]) return; const [mx, my] = cpos(sq, fr), RC = ["#8A5A2B", "#18C1B5", "#9AA6BD"][r], bb = Math.sin(now / 150 + r + i) * 1.4; man(mx + (i % 2 ? 5 : -5), my, bb, "#FFC93C", vc(c)); g.fillStyle = RC; g.fillRect(mx + (i % 2 ? 5 : -5) + 4, my - 2 + bb, 4, 4); }); } else if (c.st === "work") { veh(px - 14, py + 4, c, 0.8); man(px + off, py, b, "#FFC93C", vc(c)); g.strokeStyle = "#6B4A1E"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px + off + 4, py + b); g.lineTo(px + off + 9, py + 7 - Math.abs(b)); g.stroke(); } else { const x = px + off; veh(x, py + 2, c, 1); man(x, py - (TT.k === "foot" ? 0 : 4), c.st === "base" ? 0 : b, "#FFC93C", vc(c)); } });
      s.cour.forEach((k) => { if (typeof k.x !== "number") return; const c = s.crews[k.ci]; if (!c) return; const px = (k.x + 0.5) * TS, py = (k.y + 0.5) * TS, bb = Math.sin(now / 130 + k.r) * 1.4; veh(px, py + 2, c, 1); man(px, py - ((TR[c.tr] || TR.noga).k === "foot" ? 0 : 4), bb, "#FF8A1F", vc(c)); if (k.ph === "toS") { g.fillStyle = "#B9803A"; g.strokeStyle = "#2C2836"; g.lineWidth = 1.2; g.fillRect(px + 4, py - 4, 8, 7); g.strokeRect(px + 4, py - 4, 8, 7); } });
      /* budynki */
      N.forEach((n) => { const x = (n.x + 0.5) * TS, y = (n.y + 0.5) * TS, on = NT.on.has(n.id), lk = lockY(n.y) && !on, pul = Math.sin(now / 300 + n.id) * 0.5 + 0.5; if ((mode || path) && !lk) { g.strokeStyle = `rgba(255,255,255,${0.5 + pul * 0.4})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y + 2, 20 + pul * 3, 0, 7); g.stroke(); } if (on) { g.strokeStyle = "rgba(24,193,181,.9)"; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y + 2, 18, 0, 7); g.stroke(); } else { g.strokeStyle = "rgba(60,70,90,.5)"; g.lineWidth = 2; g.setLineDash([3, 4]); g.beginPath(); g.arc(x, y + 2, 18, 0, 7); g.stroke(); g.setLineDash([]); } dom(g, n.t, x, y, 1); g.fillStyle = on ? "#18C1B5" : "#fff"; g.strokeStyle = "#2C2836"; g.lineWidth = 1.8; const w = 26; g.beginPath(); g.roundRect(x - w / 2, y + 12, w, 13, 6); g.fill(); g.stroke(); g.fillStyle = on ? "#fff" : INK; g.font = `800 10px ${F0}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(lk ? "x" : String(TU(n.t)), x, y + 18.5); if (cam.z > 1.15 || sel === n.id) { g.font = `800 9.5px ${F0}`; const tw = g.measureText(n.n).width + 10; g.fillStyle = "rgba(255,255,255,.92)"; g.beginPath(); g.roundRect(x - tw / 2, y - 34, tw, 14, 7); g.fill(); g.fillStyle = INK; g.fillText(n.n, x, y - 27); } });
      if (cur && cur.c.length > 1) { const e = evalP(cur.c), [x, y] = C(cur.c[cur.c.length - 1]), t = `${num(e.cost)} zł · ${e.len * M} m`; g.font = `800 11px ${F0}`; const w = g.measureText(t).width + 14; g.fillStyle = "rgba(20,33,61,.92)"; g.beginPath(); g.roundRect(x - w / 2, y - 44, w, 20, 10); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, y - 34); }
      pops.forEach((p) => { g.globalAlpha = Math.max(0, 1 - p.a / 1.6); g.font = `800 ${p.big ? 16 : 13}px ${F0}`; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "rgba(20,33,61,.85)"; g.strokeText(p.t, p.x, p.y - 12 - p.a * 24); g.fillStyle = p.c; g.fillText(p.t, p.x, p.y - 12 - p.a * 24); g.globalAlpha = 1; });
      g.restore();
      if (path && path.bad) { g.fillStyle = "rgba(229,32,46,.92)"; g.beginPath(); g.roundRect(S.W / 2 - 150, S.H - 190, 300, 28, 14); g.fill(); g.fillStyle = "#fff"; g.font = `800 12.5px ${F0}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(path.bad.m, S.W / 2, S.H - 176); }
    }
  };
  game.reduced = S.calm;
  return game;
}

/* ---------- panel: gorny pasek, dolne przyciski i okna ---------- */
export function panel(host, game, S, el, F2, ctx) {
  const P = (css, x) => el("div", css, x), pe = "pointer-events:auto;touch-action:manipulation";
  const bt = (t, css, go) => { const b = el("button", `border:3px solid ${INK};border-radius:14px;font:800 14px ${F2};color:${INK};cursor:pointer;${pe};${css}`, t); b.type = "button"; b.addEventListener("click", go); return b; };
  host.style.pointerEvents = "none"; host.replaceChildren();
  const top = P(`position:absolute;left:8px;right:8px;top:max(8px,env(safe-area-inset-top));display:flex;gap:8px;align-items:stretch;pointer-events:none`), cash = P(`flex:1;min-width:0;background:rgba(255,255,255,.96);border:3px solid ${INK};border-radius:14px;padding:5px 12px 6px;${pe}`), c1 = P(`font:800 20px/1.1 ${F2};color:${INK};font-variant-numeric:tabular-nums`), c2 = P(`font:700 12px/1.2 ${F2};color:#12805A`), xb = P("height:7px;border-radius:4px;background:#DDE3EE;margin-top:4px;overflow:hidden"), xf = P("height:100%;width:0;background:#FFC93C"), xt = P(`font:700 11px/1.2 ${F2};color:#4A5568;margin-top:2px`), mn = bt("Menu", "flex:none;width:76px;background:#fff", () => ctx.exit());
  xb.append(xf); cash.append(c1, c2, xb, xt); top.append(cash, mn);
  const alert = P(`position:absolute;left:8px;right:8px;top:calc(max(8px,env(safe-area-inset-top)) + 86px);display:none;gap:8px;align-items:center;background:#FFE3E0;border:3px solid #E5202E;border-radius:14px;padding:7px 10px;${pe}`), at = P(`flex:1;min-width:0;font:800 12.5px/1.25 ${F2};color:#8A1E1E`), ab = bt("Do biura", "flex:none;background:#E5202E;color:#fff;border-color:#8A1E1E;padding:8px 10px;font-size:13px", () => office("pulpit")); alert.append(at, ab);
  const tired = P(`position:absolute;left:8px;right:8px;top:calc(max(8px,env(safe-area-inset-top)) + 86px);display:none;gap:8px;align-items:center;background:#FFF3CF;border:3px solid #E0A100;border-radius:14px;padding:7px 10px;${pe}`), tt = P(`flex:1;min-width:0;font:800 12.5px/1.25 ${F2};color:#6B4A00`), tb = bt("Do biura", "flex:none;background:#FFC93C;padding:8px 10px;font-size:13px", () => office("ekipy")); tired.append(tt, tb);
  const matb = P(`position:absolute;left:8px;right:8px;top:calc(max(8px,env(safe-area-inset-top)) + 86px);display:none;gap:8px;align-items:center;background:#E6F0FF;border:3px solid #2F6FED;border-radius:14px;padding:7px 10px;${pe}`), mt2 = P(`flex:1;min-width:0;font:800 12.5px/1.25 ${F2};color:#1B3A7A`), mb2 = bt("Do biura", "flex:none;background:#FFC93C;padding:8px 10px;font-size:13px", () => office("pulpit")); matb.append(mt2, mb2);
  const hint = P(`position:absolute;left:8px;right:8px;top:calc(max(8px,env(safe-area-inset-top)) + 86px);display:none;background:rgba(20,33,61,.93);color:#fff;border-radius:12px;padding:8px 12px;font:700 12.5px/1.35 ${F2};text-align:center`);
  const bar = P(`position:absolute;left:8px;right:8px;bottom:max(10px,env(safe-area-inset-bottom));display:flex;gap:8px`), bd = bt("Biuro w Warszawie", "flex:2.2;min-height:56px;background:#FFC93C;font-size:15px", () => { const G = game(); if (G.mode) { G.mode = false; upd(true); office("trasy"); } else office("pulpit"); }), bb = bt("Baza", "flex:1;min-height:56px;background:#fff", () => { game().focus("baza"); base(); });
  bar.append(bd, bb); host.append(top, alert, tired, matb, hint, bar);
  let ov = null, of = null, retO = false; const rmSheet = () => { if (ov) ov.remove(); ov = null; }, close = () => { if (of) { home(); return; } rmSheet(); if (retO) { retO = false; office("odcinki"); } }, cardBox = () => { if (of) { of.c.replaceChildren(); of.c.scrollTop = 0; return of.c; } rmSheet(); ov = P(`position:absolute;inset:0;background:rgba(14,23,43,.55);display:flex;align-items:flex-end;justify-content:center;${pe};z-index:5`); const b = P(`box-sizing:border-box;width:100%;max-width:420px;max-height:84%;overflow-y:auto;overscroll-behavior:contain;background:#F7F9FC;border-radius:20px 20px 0 0;padding:14px 14px max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:9px;color:${INK}`); b.dataset.noswipe = "1"; ov.append(b); host.append(ov); ov.addEventListener("click", (e) => { if (e.target === ov) { if (game().pend) game().cancel(); close(); } }); return b; };
  const title = (t, sub) => { const h = P(""); h.append(P(`font:800 19px/1.2 ${F2}`, t)); if (sub) h.append(P(`font:700 12.5px/1.3 ${F2};color:#4A5568;margin-top:2px`, sub)); return h; };
  const row = (a, b, c) => { const r = P(`display:flex;justify-content:space-between;gap:10px;font:700 13.5px/1.3 ${F2};padding:4px 0;border-bottom:1px solid #E3E8F1`); r.append(P("", a), P(`font-weight:800;text-align:right;${c ? "color:" + c : ""}`, b)); return r; };
  const ml = (v) => (v >= 1000 ? f1(v / 1000) + " km" : v + " m");
  const stTxt = (c) => (c.st === "vac" ? `Na urlopie (jeszcze ${Math.ceil(c.vac)} s)` : c.vq ? "Wraca do bazy na urlop" : c.mo <= 5 ? "Wykończona, nie pracuje" : c.st === "wait" ? "Czeka na materiał" : c.st === "base" ? "W bazie" : c.st === "work" ? "Pracuje" : c.st === "back" ? "Wraca do bazy" : "Jedzie na robotę");
  const fx = (it) => { const o = []; if (it.k === "tr") { const v = TR[it.id]; o.push(`Dojazd ×${f1(v.v / TR.noga.v)}`); if (v.w > 1) o.push(`Praca ×${f1(v.w)}`); } else if (it.k === "ou") { const v = OU[it.id]; o.push(`Praca ×${f1(v.w)}`); if (v.pl) o.push(`Pola i las ×${f1(v.pl)}`); if (v.b) o.push(`Przewierty ×${f1(v.b)}`); } else o.push("Pozwala na przewierty pod rzekami i szosami"); return o.join(" · "); };
  /* podsumowanie nowej trasy */
  function sum(p) {
    const G = game(), b = cardBox(), e = G.plan(p), et = G.eta(p), bonus = 40 + 8 * (TYPY[p.from.t].u + TYPY[p.end.t].u), nk = e.bores.length && !G.s.own.kret, poor = G.s.z < e.cost, k = G.s.crews.filter((c) => c.seg < 0).length || G.s.crews.length;
    b.append(title("Nowy odcinek", `${p.from.n} → ${p.end.n}`), row("Długość", `${e.len} pól (${ml(e.len * M)})`), row("Koszt", num(e.cost) + " zł", poor ? "#C62F3A" : ""), row("Trudność", trudLabel(e.dif, e.tiles, e.bores.length)), row("Dojazd ekipy", `ok. ${et.go} s`), row("Czas budowy", `ok. ${et.work} s (${k} ${k === 1 ? "ekipa" : "ekipy"})`), row("Premia za podłączenie", "+" + num(bonus) + " zł", "#12805A"));
    if (e.bores.length) b.append(row("Przewierty", e.bores.map((q) => `${BORE[q.t].n} (${q.len} ${q.len === 1 ? "pole" : "pola"})`).join(", "), "#7A3EC8"));
    b.append(P(`font:700 12.5px/1.4 ${F2};color:${nk || poor ? "#C62F3A" : "#4A5568"}`, nk ? "Potrzebny kret do przewiertów. Kup go w Hurtowni (budynek na mapie)." : poor ? "Za mało pieniędzy na ten odcinek." : "Trasa wymaga trzech osób: kopacza, kablarza i zasypującego. Po zatwierdzeniu wydzielisz kogoś, kto przywiezie materiał z magazynu. Bez materiału nikt nie zacznie."));
    const r = P("display:flex;gap:8px;margin-top:4px"), ok = bt("Zatwierdź", `flex:1.4;min-height:50px;background:${nk || poor ? "#D5DAE5" : "#15935B"};color:${nk || poor ? "#7A8499" : "#fff"}`, () => { if (nk || poor) return; G.mode = false; retO = true; if (!G.accept(p)) { retO = false; return; } upd(true); }), no = bt("Anuluj", "flex:1;min-height:50px;background:#fff", () => { G.cancel(); G.mode = false; retO = true; close(); upd(true); }); r.append(ok, no); b.append(r);
  }
  /* odcinek: stan, ekipy */
  function seg(i) {
    const G = game(), q = G.s.segs[i]; if (!q) return; const b = cardBox(), n = G.N, e = G.evalP(q.p), st = q.dm ? "AWARIA: " + q.dm.why : q.st === "b" ? `Budowa: ${Math.round(q.prog * 100)}%` : "Gotowy i zarabia";
    b.append(title(`${n[q.a].n} → ${n[q.b].n}`, st), row("Długość", `${q.p.length - 1} pól (${ml((q.p.length - 1) * M)})`), row("Koszt budowy", num(q.cost) + " zł"), row("Trudność", trudLabel(q.dif, e.tiles, e.bores.length)));
    if (q.st === "b") { b.append(row("Materiał", q.mt === "ok" ? "na miejscu" : q.mt === "go" ? "w drodze z magazynu" : "leży w magazynie", q.mt === "ok" ? "#12805A" : "#C62F3A"), row("Kopanie", Math.round((q.d || 0) * 100) + "%"), row("Kładzenie kabla", Math.round((q.k || 0) * 100) + "%"), row("Zasypywanie", Math.round((q.f || 0) * 100) + "%")); if (q.mt === "need" && of) b.append(bt("Wydziel, kto jedzie po materiał", "min-height:46px;background:#FFC93C", () => disp(i))); }
    const work = q.dm || q.st === "b"; b.append(P(`font:800 14px ${F2};margin-top:4px`, work ? "Ekipy na tym odcinku" : "Ekipy"));
    const ro = !of; if (ro) b.append(P(`font:700 12.5px/1.4 ${F2};color:#4A5568;background:#fff;border-radius:10px;padding:8px 10px`, "Zarządzanie ekipami i materiałem odbywa się tylko z komputera w biurze w Warszawie.")); else G.s.crews.forEach((c, ci) => { const here = c.seg === i, r = P(`display:flex;align-items:center;gap:8px;border:2.5px solid ${INK};border-radius:12px;padding:6px 8px;background:${here ? "#E4F6EA" : "#fff"}`), t = P(`flex:1;min-width:0;font:700 13px/1.25 ${F2}`, `Ekipa ${ci + 1}, poz. ${c.lv}, ${TR[c.tr].n}` + (here ? "" : c.seg >= 0 ? " (pracuje gdzie indziej)" : " (wolna)")), x = bt(here ? "Zdejmij" : "Przydziel", `flex:none;min-height:40px;padding:0 12px;background:${here ? "#fff" : "#FFC93C"};font-size:13px`, () => { G.assign(ci, here ? -1 : i); seg(i); }); if (!work && !here) x.style.opacity = 0.45; r.append(t, x); b.append(r); });
    if (!work) b.append(P(`font:600 12.5px/1.4 ${F2};color:#4A5568`, "Odcinek działa. Ekipy są potrzebne tylko do budowy i napraw."));
    if (ro) b.append(bt("Idź do biura", "min-height:48px;background:#FFC93C", () => office("odcinki"))); b.append(bt(ro ? "Zamknij" : "Wróć", "min-height:48px;background:#fff;margin-top:4px", ro ? close : segList));
  }
  function segList() {
    const G = game(), b = cardBox(); b.append(title("Odcinki", G.s.segs.length ? "Dotknij, żeby zobaczyć szczegóły i ekipy." : "Nie ma jeszcze żadnego odcinka. Włącz „Rysuj trasę” i połącz dwa budynki."));
    G.s.segs.forEach((q, i) => { const st = q.dm ? "awaria" : q.st === "b" ? (q.mt === "need" ? "czeka na materiał" : q.mt === "go" ? "materiał w drodze" : Math.round(q.prog * 100) + "%") : "gotowy", k = G.s.crews.filter((c) => c.seg === i).length, r = bt("", `display:flex;justify-content:space-between;gap:8px;text-align:left;min-height:48px;background:${q.dm ? "#FFE3E0" : "#fff"};padding:6px 10px`, () => seg(i)); r.append(P(`font:800 13px/1.25 ${F2};flex:1;min-width:0`, `${G.N[q.a].n} → ${G.N[q.b].n}`), P(`font:800 12.5px ${F2};flex:none;color:${q.dm ? "#C62F3A" : "#12805A"}`, st + (k ? ` · ${k} ek.` : ""))); b.append(r); });
    b.append(bt("Zamknij", "min-height:48px;background:#fff", close));
  }
  const mood = (c) => { const w = P(`display:flex;align-items:center;gap:8px;margin-top:3px`), bar = P("flex:1;height:9px;border-radius:5px;background:#DDE3EE;overflow:hidden"), f = P(`height:100%;width:${Math.round(c.mo)}%;background:${c.mo > 60 ? "#15935B" : c.mo > 30 ? "#F2B01E" : "#E5202E"}`); bar.append(f); w.append(P(`font:700 11.5px ${F2};color:#4A5568`, "Zadowolenie"), bar, P(`font:800 11.5px ${F2}`, Math.round(c.mo) + "%")); return w; };
  /* ekipy: lista, ulepszenia, zatrudnianie */
  function menu() {
    const G = game(), b = cardBox(), s = G.s; b.append(title("Ekipy", `Podłączone budynki: ${G.net.on.size}. Zmęczeni ludzie pracują wolniej, a wykończeni wcale. Urlop i premia poprawiają zadowolenie. Transport i ubranie zmienia się w bazie.`));
    s.crews.forEach((c, i) => { const q = c.seg >= 0 ? s.segs[c.seg] : null, r = P(`display:flex;flex-direction:column;gap:6px;border:2.5px solid ${INK};border-radius:12px;padding:8px 9px;background:#fff`), t = P(`font:700 12.5px/1.35 ${F2}`), u = bt(`Ulepsz ${num(G.upC(c))} zł`, `flex:1;min-height:42px;padding:0 10px;font-size:12.5px;background:${s.z >= G.upC(c) ? "#FFC93C" : "#E4DCCB"}`, () => { if (G.upCrew(i)) menu(); }), rw = P("display:flex;gap:8px"); t.append(P(`font:800 14px ${F2}`, `Ekipa ${i + 1}, poziom ${c.lv}`), P("", `${stTxt(c)}${q ? ": " + G.N[q.a].n + " → " + G.N[q.b].n : ""}`), P(`color:#4A5568`, `${TR[c.tr].n} · ${OU[c.ou].n} · szybkość ×${f1(G.spd(c))}`), P(`color:#4A5568`, "Skład: " + ROLE.map((n, k) => n + (c.aw[k] ? " (po materiał)" : "")).join(", ")), mood(c)); rw.append(u, bt(`Premia ${G.bonC(c)} zł`, `flex:1;min-height:42px;padding:0 8px;font-size:12.5px;background:${c.mo < 99 && s.z >= G.bonC(c) ? "#BFE8CC" : "#E4DCCB"}`, () => { if (G.bonus(i)) menu(); }), bt(c.st === "vac" || c.vq ? "Na urlopie" : `Urlop ${G.vacC(c)} zł`, `flex:1;min-height:42px;padding:0 8px;font-size:12.5px;background:${c.st === "vac" || c.vq ? "#E4DCCB" : s.z >= G.vacC(c) ? "#CFE0FF" : "#E4DCCB"}`, () => { if (G.vacation(i)) menu(); })); if (c.st !== "base" && c.st !== "back" && c.st !== "vac") rw.append(bt("Do bazy", "flex:1;min-height:42px;background:#fff;font-size:12.5px", () => { G.toBase(i); menu(); })); r.append(t, rw); b.append(r); });
    const k = s.crews.length; if (k < CREW.length) { const [lv, price] = CREW[k], lock = s.lv < lv, poor = s.z < price; b.append(bt(lock ? `Ekipa ${k + 1}: odblokujesz na poziomie ${lv}` : `Zatrudnij ekipę ${k + 1}: ${num(price)} zł`, `min-height:50px;background:${lock || poor ? "#E4DCCB" : "#FFC93C"};text-align:left;padding:6px 12px`, () => { if (!lock && G.buyCrew()) menu(); })); }
    b.append(bt("Zamknij", "min-height:48px;background:#fff", close));
  }
  /* baza: tu zmienia sie transport i ubranie */
  function base() {
    const G = game(), b = cardBox(), s = G.s; b.append(title("Baza", "Tu ekipa zmienia transport i ubranie. Ekipa musi być w bazie, a wolne ekipy wracają tu same."));
    s.crews.forEach((c, i) => {
      const r = P(`display:flex;flex-direction:column;gap:7px;border:2.5px solid ${INK};border-radius:12px;padding:8px 9px;background:#fff`); r.append(P(`font:800 14px ${F2}`, `Ekipa ${i + 1}`), P(`font:700 12px/1.3 ${F2};color:${c.st === "base" ? "#12805A" : "#C62F3A"}`, c.st === "base" ? "W bazie" : stTxt(c) + ". Zmiana możliwa po powrocie do bazy."), mood(c));
      const chips = (k, tbl, lab) => { r.append(P(`font:700 12px ${F2};color:#4A5568`, lab)); const w = P("display:flex;flex-wrap:wrap;gap:6px"); Object.keys(tbl).filter((id) => s.own[id]).forEach((id) => { const on = c[k] === id; w.append(bt(tbl[id].n, `padding:7px 10px;font-size:12px;border-width:2.5px;background:${on ? "#FFC93C" : "#fff"};${c.st === "base" ? "" : "opacity:.45"}`, () => { if (c.st === "base" && G.equip(i, k, id)) base(); })); }); r.append(w); };
      chips("tr", TR, "Transport"); chips("ou", OU, "Ubranie"); b.append(r);
    });
    b.append(P(`font:600 12px/1.4 ${F2};color:#4A5568`, "Nowy transport i ubrania kupisz w sklepach rozstawionych w dzielnicy startowej. Dotknij budynku sklepu na mapie."), P(`font:600 12px/1.4 ${F2};color:#4A5568`, "Zatrudnianie, urlopy, premie i polecenia dla ekip są w biurze w Warszawie."), bt("Zamknij", "min-height:48px;background:#fff", close));
  }
  /* biuro w Warszawie: tu odbywa sie cale zarzadzanie */
  function home() {
    const G = game(), s = G.s, b = cardBox(), inc = G.net.inc, done = s.segs.filter((q) => q.st === "d").length;
    b.append(title("Pulpit", "Stąd zarządzasz całą firmą. Na mapie widzisz tylko podgląd."), row("Konto", num(s.z) + " zł"), row("Zarobek", "+" + f1(inc) + " zł/s", "#12805A"), row("Poziom", `${s.lv} (${Math.floor(s.xp)}/${s.lv >= MAXLV ? "–" : G.need(s.lv)} XP)`), row("Podłączone budynki", String(G.net.on.size)), row("Odcinki", `${done} gotowych, ${s.segs.length - done} w budowie`), row("Ekipy", String(s.crews.length)));
    const issues = []; const d = G.dmgSeg(); if (d >= 0) { const q = s.segs[d]; issues.push([`Awaria: ${q.dm.why} (${G.N[q.a].n} → ${G.N[q.b].n}).`, "#FFE3E0", [["Wyślij ekipę", () => { G.send(); home(); }]]]); }
    s.segs.forEach((q, i) => { if (q.st === "b" && q.mt === "need") issues.push([`Odcinek ${G.N[q.a].n} → ${G.N[q.b].n} czeka na materiał z magazynu.`, "#E6F0FF", [["Wydziel kogoś", () => disp(i)]]]); });
    s.crews.forEach((c, i) => { if (c.mo < 30 && c.st !== "vac" && !c.vq) issues.push([`Ekipa ${i + 1} jest zmęczona (${Math.round(c.mo)}%).`, "#FFF3CF", [[`Urlop ${G.vacC(c)} zł`, () => { if (G.vacation(i)) home(); }], [`Premia ${G.bonC(c)} zł`, () => { if (G.bonus(i)) home(); }]]]); });
    b.append(P(`font:800 14px ${F2};margin-top:4px`, issues.length ? "Do załatwienia" : "Wszystko w porządku"));
    issues.forEach(([t, bg, acts]) => { const r = P(`display:flex;flex-direction:column;gap:6px;border:2.5px solid ${INK};border-radius:12px;padding:8px 10px;background:${bg}`); r.append(P(`font:700 12.5px/1.35 ${F2}`, t)); const w = P("display:flex;gap:6px"); acts.forEach(([n, f]) => w.append(bt(n, "flex:1;min-height:40px;font-size:12.5px;background:#fff", f))); r.append(w); b.append(r); });
    b.append(bt("Zaplanuj nową trasę", "min-height:52px;background:#FFC93C", () => go("trasy")));
  }
  function trasy() {
    const G = game(), b = cardBox(); b.append(title("Planowanie tras", "Trasę rysujesz na mapie wsi, ale tylko z biura. Przeciągnij palcem od jednego budynku do drugiego, a przed zatwierdzeniem zobaczysz koszt, trudność i czas."), P(`font:600 12.5px/1.5 ${F2};color:#4A5568`, "Łąka i polna droga są tanie. Pola uprawne i lasy kosztują więcej. Fabryki są nie do przejścia. Rzekę i szosę przejdziesz tylko przewiertem, do którego potrzebny jest kret z Hurtowni. Zablokowane dzielnice odblokowujesz poziomami."), bt("Rysuj na mapie", "min-height:54px;background:#FFC93C", () => { leave(); G.mode = true; upd(true); }));
  }
  const leave = () => { if (of) of.root.remove(); of = null; };
  function go(tab) { if (!of) return; of.tab = tab; [...of.tb.children].forEach((x) => { const on = x.dataset.t === tab; x.style.background = on ? "#14213D" : "#fff"; x.style.color = on ? "#fff" : INK; }); ({ pulpit: home, trasy, ekipy: menu, odcinki: segList, magazyn: wh })[tab](); }
  function office(tab = "pulpit") {
    rmSheet(); leave(); const root = P(`position:absolute;inset:0;background:#E9EEF7;display:flex;flex-direction:column;${pe};z-index:6;color:${INK}`), hd = P(`flex:none;background:#14213D;color:#fff;padding:max(10px,env(safe-area-inset-top)) 14px 10px;display:flex;align-items:center;gap:10px`), tb = P("flex:none;display:flex;gap:6px;padding:8px 10px;overflow-x:auto;background:#fff;border-bottom:1px solid #D5DBE8"), c = P("flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:12px 14px max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:9px"); c.dataset.noswipe = "1";
    hd.append(P(`flex:1;min-width:0;font:800 14.5px/1.25 ${F2}`, "Biuro Integrate Quality · Warszawa"), bt("Wyjdź", "flex:none;background:#fff;padding:6px 12px;font-size:13px", () => { leave(); upd(true); }));
    [["pulpit", "Pulpit"], ["trasy", "Trasy"], ["ekipy", "Ekipy"], ["odcinki", "Odcinki"], ["magazyn", "Magazyn"]].forEach(([t, n]) => { const x = bt(n, "flex:none;padding:7px 12px;font-size:13px;border-width:2.5px", () => go(t)); x.dataset.t = t; tb.append(x); });
    root.append(hd, tb, c); host.append(root); of = { root, c, tb, tab }; go(tab);
  }
  const ROLE = ["Kopacz", "Kablarz", "Zasypujący"], etaC = (G, c, q) => { const px = typeof c.x === "number" ? c.x : G.SP.baza.x, py = typeof c.y === "number" ? c.y : G.SP.baza.y, m = G.SP.magazyn, a = q.p[0], v = (TR[c.tr] || TR.noga).v; return Math.round((Math.hypot(px - m.x, py - m.y) + Math.hypot(m.x - a[0], m.y - a[1])) / v + 2); };
  /* wydzielenie kogos z ekipy, kto pojedzie po material do magazynu */
  function disp(i) {
    const G = game(), q = G.s.segs[i]; if (!q) return; const b = cardBox();
    if (q.mt !== "need") { b.append(title("Materiał", q.mt === "ok" ? "Materiał jest już na miejscu." : "Materiał jest w drodze."), bt("Zamknij", "min-height:48px;background:#fff", close)); return; }
    b.append(title("Kto jedzie po materiał?", `${G.N[q.a].n} → ${G.N[q.b].n}. Materiał leży w magazynie. Wybierz osobę z ekipy, która go przywiezie. Do czasu powrotu ta osoba nie pracuje, a każda trasa potrzebuje kopacza, kablarza i zasypującego.`));
    G.s.crews.forEach((c, ci) => { const r = P(`display:flex;flex-direction:column;gap:6px;border:2.5px solid ${INK};border-radius:12px;padding:8px 9px;background:#fff`); const off = c.st === "vac" || c.vq; r.append(P(`font:800 14px ${F2}`, `Ekipa ${ci + 1}`), P(`font:700 12px/1.3 ${F2};color:#4A5568`, `${TR[c.tr].n} · ${off ? "na urlopie" : "dojazd z materiałem ok. " + etaC(G, c, q) + " s"}`)); const w = P("display:flex;gap:6px"); ROLE.forEach((n, k) => { const no = off || c.aw[k]; w.append(bt(c.aw[k] ? n + " (w drodze)" : n, `flex:1;min-height:42px;padding:0 4px;font-size:12px;background:${no ? "#E4DCCB" : "#FFC93C"};${no ? "opacity:.6" : ""}`, () => { if (!no && G.courier(i, ci, k)) { close(); upd(true); } })); }); r.append(w); b.append(r); });
    b.append(bt("Później", "min-height:48px;background:#fff", close));
  }
  function wh() {
    const G = game(), b = cardBox(), L = G.s.segs.map((q, i) => [q, i]).filter(([q]) => q.st === "b" && q.mt !== "ok"); b.append(title("Magazyn", "Tu leży kabel, rury i piasek. Po materiał trzeba pojechać."));
    if (!L.length) b.append(P(`font:700 13px/1.4 ${F2};color:#4A5568`, "Żaden odcinek nie czeka teraz na materiał."));
    L.forEach(([q, i]) => { const r = bt("", `display:flex;justify-content:space-between;gap:8px;text-align:left;min-height:48px;background:${q.mt === "need" ? "#FFE3E0" : "#fff"};padding:6px 10px`, () => { if (of) disp(i); }); r.append(P(`font:800 13px/1.25 ${F2};flex:1;min-width:0`, `${G.N[q.a].n} → ${G.N[q.b].n}`), P(`font:800 12.5px ${F2};flex:none;color:${q.mt === "need" ? "#C62F3A" : "#12805A"}`, q.mt === "need" ? (of ? "wydziel kogoś" : "czeka") : "w drodze")); b.append(r); });
    if (!of) b.append(P(`font:600 12px/1.4 ${F2};color:#4A5568`, "Wydzielać ludzi po materiał można tylko z komputera w biurze w Warszawie."), bt("Idź do biura", "min-height:48px;background:#FFC93C", () => office("magazyn")));
    b.append(bt("Zamknij", "min-height:48px;background:#fff", close));
  }
  /* sklep */
  function shop(id) {
    if (id === "baza") return base();
    if (id === "magazyn") return wh();
    const G = game(), s = G.s, sh = SHOPS[id], b = cardBox(); b.append(title(sh.n, `${sh.d}. Masz ${num(s.z)} zł, poziom ${s.lv}.`));
    itemsOf(id).forEach((it) => { const own = s.own[it.id], lock = s.lv < it.lv, poor = s.z < it.p, r = P(`display:flex;align-items:center;gap:8px;border:2.5px solid ${INK};border-radius:12px;padding:7px 9px;background:${own ? "#E4F6EA" : "#fff"}`), t = P(`flex:1;min-width:0;font:700 12px/1.35 ${F2};color:#4A5568`); t.append(P(`font:800 14px ${F2};color:${INK}`, it.n), P("", fx(it))); const x = bt(own ? "Masz" : lock ? `Poz. ${it.lv}` : `Kup ${num(it.p)} zł`, `flex:none;min-height:42px;padding:0 10px;font-size:12.5px;background:${own ? "#fff" : lock || poor ? "#E4DCCB" : "#FFC93C"}`, () => { if (!own && !lock && !poor && G.buy(it)) { shop(id); upd(true); } }); r.append(t, x); b.append(r); });
    b.append(P(`font:600 12px/1.4 ${F2};color:#4A5568`, "Kupione rzeczy zakłada się w bazie."), bt("Zamknij", "min-height:48px;background:#fff", close));
  }
  function lvUp(l) {
    const b = cardBox(), u = unlocks(l); b.append(title(`Awans! Poziom ${l}`, u.length ? "Odblokowane:" : "Kolejny poziom za tobą."));
    u.forEach((x) => b.append(P(`border:2.5px solid ${INK};border-radius:12px;padding:8px 10px;background:#E4F6EA;font:800 13.5px ${F2}`, x))); b.append(bt("Super", "min-height:50px;background:#FFC93C", close));
  }
  game().ui = { sum, seg, shop, disp, changed: () => upd(true), office };
  let last = "";
  const upd = (f) => {
    const G = game(), s = G.s, d = G.dmgSeg(); if (G.lvq.length) { const l = G.lvq[G.lvq.length - 1]; G.lvq.length = 0; if (!G.pend) lvUp(l); }
    const key = [s.segs.map((q) => q.mt).join(""), s.crews.map((c) => Math.round(c.mo / 5) + c.st).join(","), Math.floor(s.z), Math.round(G.net.inc * 10), G.mode, d, s.segs.length, s.lv, Math.floor(s.xp)].join("|"); if (key === last && !f) return; last = key;
    c1.textContent = num(s.z) + " zł"; c2.textContent = `+${f1(G.net.inc)} zł/s · ${s.segs.filter((q) => q.st === "d").length} odc. gotowych`;
    const nd = G.need(s.lv); xf.style.width = (s.lv >= MAXLV ? 100 : Math.min(100, (s.xp / nd) * 100)) + "%"; xt.textContent = s.lv >= MAXLV ? `Poziom ${s.lv} (maks.)` : `Poziom ${s.lv} · ${Math.floor(s.xp)}/${nd} XP`;
    bd.style.background = G.mode ? "#15935B" : "#FFC93C"; bd.style.color = G.mode ? "#fff" : INK; bd.textContent = G.mode ? "Zakończ planowanie" : "Biuro w Warszawie";
    const hs = G.mode || (!s.segs.length && !of); hint.style.display = hs && d < 0 ? "block" : "none"; hint.textContent = G.mode ? "Planowanie z biura: przeciągnij palcem od jednego budynku do drugiego. Koszt zobaczysz przed zatwierdzeniem." : "Zarządzasz z komputera w biurze w Warszawie. Dotknij przycisku na dole.";
    const tc = s.crews.map((c, i) => [c, i]).filter(([c]) => c.mo < 30 && c.st !== "vac" && !c.vq); tired.style.display = tc.length ? "flex" : "none"; tired.style.top = `calc(max(8px,env(safe-area-inset-top)) + ${d >= 0 ? 150 : 86}px)`; if (tc.length) tt.textContent = tc.length === 1 ? `Ekipa ${tc[0][1] + 1} jest zmęczona (${Math.round(tc[0][0].mo)}%). Wyślij ją na urlop albo daj premię.` : `${tc.length} ekipy są zmęczone. Wyślij je na urlop albo daj premię.`;
    const nm = s.segs.filter((q) => q.st === "b" && q.mt === "need").length; matb.style.display = nm ? "flex" : "none"; matb.style.top = `calc(max(8px,env(safe-area-inset-top)) + ${86 + (d >= 0 ? 64 : 0) + (tc.length ? 64 : 0)}px)`; if (nm) mt2.textContent = nm === 1 ? "Odcinek czeka na materiał z magazynu. Wydziel, kto po niego pojedzie." : `${nm} odcinki czekają na materiał z magazynu.`;
    alert.style.display = d >= 0 ? "flex" : "none"; if (d >= 0) { const q = s.segs[d]; at.textContent = `Awaria: ${q.dm.why} (${G.N[q.a].n} → ${G.N[q.b].n}). Ten odcinek nie zarabia, dopóki go nie przekopiesz.`; }
  };
  upd(true); return upd;
}

export function cover(g, W, H) {
  const m = gen(11), t = teren(m), z = Math.max(W / (GW * TS * 0.55), H / (GH * TS * 0.4)); g.save(); g.fillStyle = "#BEDC8A"; g.fillRect(0, 0, W, H); g.scale(z, z); g.translate(-GW * TS * 0.18, -GH * TS * 0.3); g.drawImage(t, 0, 0);
  const P = m.N.filter((n) => n.x > GW * 0.15 && n.x < GW * 0.75 && n.y > GH * 0.28 && n.y < GH * 0.6).slice(0, 4); if (P.length > 1) { g.lineCap = g.lineJoin = "round"; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; g.beginPath(); g.moveTo((a.x + 0.5) * TS, (a.y + 0.5) * TS); g.lineTo((b.x + 0.5) * TS, (a.y + 0.5) * TS); g.lineTo((b.x + 0.5) * TS, (b.y + 0.5) * TS); g.lineWidth = 7; g.strokeStyle = "#2C2836"; g.stroke(); g.lineWidth = 4; g.strokeStyle = "#18C1B5"; g.stroke(); } } P.forEach((n) => dom(g, n.t, (n.x + 0.5) * TS, (n.y + 0.5) * TS, 1.3)); g.restore();
}

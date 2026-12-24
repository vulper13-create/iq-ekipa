// Swiatlowod na wsi: menedzer ekip. Rysujesz trase miedzy budynkami, patrzysz na koszt i trudnosc, zatwierdzasz, a ekipy kopia same.
// Zarabia sie premia za polaczenie i potem stale za uzytkownikow. Czasem trasa ulega awarii i trzeba ja przekopac na nowo.
import { GW, GH, TS, M, T, KOSZT, TRUD, NAZ, BORE, TYPY, gen, teren, dom } from "./gry-row-mapa.js?v=141";
export const idle = true, full = true; const KEY = "iqSiec", F0 = "'Plus Jakarta Sans',system-ui,sans-serif", INK = "#14213D";
export const num = (v) => { v = Math.floor(v); if (v >= 1e9) return (v / 1e9).toFixed(2).replace(".", ",") + " mld"; if (v >= 1e6) return (v / 1e6).toFixed(2).replace(".", ",") + " mln"; return String(v).replace(/\B(?=(\d{3})+$)/g, " "); };
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace(".", ",");
export const brag = (v) => [`Sieć: ${v} m`, `${v} m światłowodu na wsi`];
/* ekipy: wymagania i ceny kolejnych */
const CREW = [[0, 0], [3, 400], [6, 1100], [9, 2600], [12, 5200]], KRET = 1800, START = 600, RATE = 0.12;
const spd = (c) => 1.25 ** (c.lv - 1), upC = (c) => Math.round(150 * 1.8 ** (c.lv - 1));
const blank = () => ({ seed: 1 + Math.floor(Math.random() * 90000), z: START, kret: 0, crews: [{ lv: 1, seg: -1 }], segs: [], at: 0, awT: 80 });
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (!v || !v.seed || !Array.isArray(v.segs)) return blank(); const b = blank(); return { ...b, ...v, crews: (v.crews && v.crews.length ? v.crews : b.crews).map((c) => ({ lv: Math.max(1, +c.lv || 1), seg: Number.isInteger(c.seg) ? c.seg : -1 })), segs: v.segs.map((q) => ({ ...q, p: q.p.map((c) => [c[0], c[1]]) })) }; } catch { return blank(); } };
export const trudLabel = (dif, tiles, bores) => { const a = dif / Math.max(1, tiles); return bores ? (a > 3 ? "Bardzo trudna" : "Trudna") : a < 1.2 ? "Łatwa" : a < 2 ? "Średnia" : a < 3 ? "Trudna" : "Bardzo trudna"; };

export function make(S, api) {
  let s = load(), map = gen(s.seed), land = teren(map), N = map.N, A = map.A, tm = 0, sv = 0, pops = [], mode = false, path = null, pend = null, ptr = null, away = null, dirty = true, NT = { inc: 0, on: new Set() }, sel = -1, z0 = 1, ui = null, shake = 0;
  const cam = { x: (GW * TS - S.W) / 2, y: GH * TS * 0.55, z: 1 };
  const ri = (n) => Math.floor(Math.random() * n), nodeAt = (x, y) => N.find((n) => n.x === x && n.y === y), TU = (t) => TYPY[t].u;
  const clamp = () => { const mg = 30; cam.z = Math.max(0.5, Math.min(2.4, cam.z)); cam.x = Math.max(-mg, Math.min(GW * TS - S.W / cam.z + mg, cam.x)); cam.y = Math.max(-mg - 60, Math.min(GH * TS - S.H / cam.z + mg + 90, cam.y)); };
  const centr = () => { if (!N.length) return; const q = N.filter((n) => !s.segs.length || NT.on.has(n.id)), L = q.length ? q : N, mx = L.reduce((a, n) => a + n.x, 0) / L.length, my = L.reduce((a, n) => a + n.y, 0) / L.length; cam.x = (mx + 0.5) * TS - S.W / 2 / cam.z; cam.y = (my + 0.5) * TS - S.H / 2 / cam.z; clamp(); };
  centr();
  const save = () => { s.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const toast = (t) => { try { api.toast(t); } catch {} };
  /* siec: ktore budynki sa polaczone i ile to daje na sekunde */
  const net = () => { const p = N.map((_, i) => i), f = (i) => (p[i] === i ? i : (p[i] = f(p[i]))), on = new Set(); s.segs.forEach((q) => { if (q.st === "d" && !q.dm) { p[f(q.a)] = f(q.b); on.add(q.a); on.add(q.b); } }); const C = {}; on.forEach((id) => { const r = f(id), c = (C[r] = C[r] || { u: 0, n: 0 }); c.u += TU(N[id].t); c.n++; }); let inc = 0; Object.values(C).forEach((c) => { inc += RATE * c.u * (1 + 0.06 * (c.n - 2)); }); return { inc, on, f }; };
  const reNet = () => { NT = net(); dirty = false; S.score = Math.floor(s.segs.reduce((a, q) => a + (q.st === "d" ? (q.p.length - 1) * M : 0), 0)); };
  /* ocena narysowanej trasy: koszt, trudnosc, przewierty */
  const evalP = (c) => { let cost = 0, dif = 0, tiles = 0, run = null; const bores = []; for (let i = 1; i < c.length - 1; i++) { const t = A[c[i][1]][c[i][0]]; dif += TRUD[t]; tiles++; if (t === T.R || t === T.A) { if (run && run.t === t) run.len++; else { run = { t, len: 1 }; bores.push(run); } } else { run = null; cost += KOSZT[t]; } } bores.forEach((b) => { cost += BORE[b.t].base + BORE[b.t].tile * b.len; }); return { cost: Math.round(cost), dif: Math.max(1, dif), tiles, bores, len: c.length - 1 }; };
  const crewSpd = (i) => s.crews.filter((c) => c.seg === i).reduce((a, c) => a + spd(c), 0);
  const prio = (ex) => { let b = -1, n = 99; s.segs.forEach((q, i) => { if (i === ex || q.st !== "b") return; const k = s.crews.filter((c) => c.seg === i).length; if (k < n) { n = k; b = i; } }); return b; };
  const dmgSeg = () => s.segs.findIndex((q) => q.dm);
  const pop = (x, y, t, c = "#FFE07A", big = 0) => { if (pops.length < 14) pops.push({ x, y, t, c, a: 0, big }); };
  const cpos = (q, f) => { const k = Math.max(0, Math.min(q.p.length - 1, f * (q.p.length - 1))), i = Math.floor(k), a = q.p[i], b = q.p[Math.min(q.p.length - 1, i + 1)], u = k - i; return [(a[0] + (b[0] - a[0]) * u + 0.5) * TS, (a[1] + (b[1] - a[1]) * u + 0.5) * TS]; };
  function finish(q, i, live) { q.st = "d"; q.prog = 1; const bonus = 40 + (TU(N[q.a].t) + TU(N[q.b].t)) * 8; s.z += bonus; dirty = true; if (live) { const m = cpos(q, 0.5); pop(m[0], m[1], "+" + num(bonus) + " zł", "#7CF29A", 1); try { api.buzz([30, 30, 70]); } catch {} if (ui) ui.changed(); } s.crews.forEach((c) => { if (c.seg === i) c.seg = prio(i); }); }
  const AW = { 0: "Gryzonie przegryzły kabel", 1: "Pług rolnika zahaczył o kabel", 2: "Korzenie uszkodziły kabel", 3: "Rozmyło przewiert pod rzeką", 4: "Ciężarówka naruszyła przewiert pod szosą", 6: "Ciągnik uszkodził kabel na polnej drodze" };
  function awaria() { const L = s.segs.map((q, i) => [q, i]).filter(([q]) => q.st === "d" && !q.dm && q.p.length >= 6); if (!L.length || s.segs.filter((q) => q.dm).length >= 2) return; const [q] = L[ri(L.length)], i0 = 1 + ri(q.p.length - 4), i1 = Math.min(q.p.length - 2, i0 + 2 + ri(3)); let dif = 0; for (let k = i0; k <= i1; k++) dif += TRUD[A[q.p[k][1]][q.p[k][0]]] * 0.8; const mid = q.p[Math.floor((i0 + i1) / 2)]; q.dm = { i0, i1, prog: 0, dif: Math.max(2, dif), why: AW[A[mid[1]][mid[0]]] || "Awaria kabla" }; dirty = true; try { api.buzz([80, 40, 80]); } catch {} if (ui) ui.changed(); toast("Awaria: " + q.dm.why); }
  function sim(dt, live) {
    s.crews.forEach((c) => { if (c.seg < 0) return; const q = s.segs[c.seg]; if (!q) { c.seg = -1; return; } const sp = spd(c); if (q.dm) { q.dm.prog += (sp * dt) / q.dm.dif; if (q.dm.prog >= 1) { q.dm = null; dirty = true; if (live) { const m = cpos(q, 0.5); pop(m[0], m[1], "Naprawione!", "#7CF29A"); if (ui) ui.changed(); } s.crews.forEach((d) => { if (d.seg === s.segs.indexOf(q)) d.seg = prio(s.segs.indexOf(q)); }); } } else if (q.st === "b") { q.prog += (sp * dt) / q.dif; if (q.prog >= 1) finish(q, c.seg, live); } else c.seg = -1; });
    if (dirty) reNet(); s.z += NT.inc * dt;
  }
  /* robota idzie dalej, gdy aplikacja jest zamknieta: najwyzej 8 godzin, na pol gwizdka */
  reNet(); if (s.at && s.segs.length) { const h = Math.min(8 * 3600, Math.max(0, (Date.now() - s.at) / 1000)) * 0.5; if (h > 60) { const z0 = s.z; for (let i = 0; i < 600; i++) sim(h / 600, false); if (s.z - z0 > 1) away = { z: s.z - z0, m: 0 }; } } save();
  const hud = () => { S.head = num(s.z) + " zł"; S.note = "+" + f1(NT.inc) + " zł/s"; }; hud();
  const cellOf = (x, y) => [Math.floor((cam.x + x / cam.z) / TS), Math.floor((cam.y + y / cam.z) / TS)];
  const nodeNear = (x, y) => { const [wx, wy] = [cam.x + x / cam.z, cam.y + y / cam.z]; let b = null, d = 1.5 * TS; N.forEach((n) => { const k = Math.hypot((n.x + 0.5) * TS - wx, (n.y + 0.5) * TS - wy); if (k < d) { d = k; b = n; } }); return b; };
  function extend(cx, cy) {
    if (!path || path.end) return; cx = Math.max(0, Math.min(GW - 1, cx)); cy = Math.max(0, Math.min(GH - 1, cy)); let last = path.c[path.c.length - 1], g = 0;
    while ((last[0] !== cx || last[1] !== cy) && g++ < 90) {
      const dx = cx - last[0], dy = cy - last[1]; let nx = last[0], ny = last[1]; if (Math.abs(dx) >= Math.abs(dy)) nx += Math.sign(dx); else ny += Math.sign(dy);
      const i = path.c.findIndex((q) => q[0] === nx && q[1] === ny); if (i >= 0) { path.c.length = i + 1; path.bad = null; last = path.c[i]; continue; }
      const t = A[ny][nx]; if (t === T.F) { path.bad = { m: "Fabryka: tędy nie przejdziesz", x: nx, y: ny }; return; }
      if ((t === T.R || t === T.A) && !s.kret) { path.bad = { m: "Przewiert wymaga kreta (kup go w sklepie)", x: nx, y: ny }; return; }
      path.bad = null; path.c.push([nx, ny]); last = [nx, ny]; const nd = nodeAt(nx, ny); if (nd) { path.end = nd; return; }
    }
  }
  function tap(x, y) {
    const [wx, wy] = [cam.x + x / cam.z, cam.y + y / cam.z]; let best = -1, bd = 0.9 * TS; s.segs.forEach((q, i) => q.p.forEach((c) => { const d = Math.hypot((c[0] + 0.5) * TS - wx, (c[1] + 0.5) * TS - wy); if (d < bd) { bd = d; best = i; } })); const n = nodeNear(x, y);
    if (n && Math.hypot((n.x + 0.5) * TS - wx, (n.y + 0.5) * TS - wy) < 0.9 * TS) { sel = n.id; toast(`${n.n}: ${TU(n.t)} użytkowników. ${NT.on.has(n.id) ? "Podłączony." : "Niepodłączony."}`); return; }
    if (best >= 0 && ui) ui.seg(best);
  }
  const game = {
    get s() { return s; }, get ma() { return s.segs.length > 0 || s.z !== START; }, get away() { const a = away; return a; }, set away(v) { away = v; },
    get cam() { return cam; }, get mode() { return mode; }, set mode(v) { mode = !!v; if (!mode) { path = null; } }, get net() { return NT; }, get pend() { return pend; },
    set ui(v) { ui = v; }, evalP, crewSpd, dmgSeg, prio, spd, upC, REQ: CREW, KRET, N, A, nodeAt,
    reset() { s = blank(); map = gen(s.seed); land = teren(map); N = map.N; A = map.A; pend = path = null; mode = false; dirty = true; reNet(); centr(); save(); if (ui) ui.changed(); },
    fit() { clamp(); },
    stop() { save(); },
    pinch(k, ph) { const cx = S.W / 2, cy = S.H / 2; if (ph === "start") { z0 = cam.z; return; } if (ph === "koniec") return; const wx = cam.x + cx / cam.z, wy = cam.y + cy / cam.z; cam.z = Math.max(0.5, Math.min(2.4, z0 * k)); cam.x = wx - cx / cam.z; cam.y = wy - cy / cam.z; clamp(); },
    plan(p) { return { ...evalP(p.c), a: p.from, b: p.end }; },
    accept(p) { const e = evalP(p.c); if (s.z < e.cost || (e.bores.length && !s.kret)) return false; s.z -= e.cost; const free = s.crews.map((c, i) => [c, i]).filter(([c]) => c.seg < 0); s.segs.push({ a: p.from.id, b: p.end.id, p: p.c.map((c) => [c[0], c[1]]), cost: e.cost, dif: e.dif, prog: 0, st: "b", dm: null }); const i = s.segs.length - 1; free.forEach(([c]) => { c.seg = i; }); pend = path = null; save(); if (ui) ui.changed(); return true; },
    cancel() { pend = path = null; },
    assign(ci, si) { const c = s.crews[ci]; if (!c) return; c.seg = si; if (ui) ui.changed(); },
    buyKret() { if (s.kret || s.z < KRET) return false; s.z -= KRET; s.kret = 1; save(); return true; },
    buyCrew() { const k = s.crews.length; if (k >= CREW.length) return false; const [req, price] = CREW[k]; if (NT.on.size < req || s.z < price) return false; s.z -= price; s.crews.push({ lv: 1, seg: prio(-1) }); save(); return true; },
    upCrew(i) { const c = s.crews[i]; if (!c || s.z < upC(c)) return false; s.z -= upC(c); c.lv++; save(); return true; },
    send() { const d = dmgSeg(); if (d < 0) return false; if (s.crews.some((c) => c.seg === d)) return true; let ci = s.crews.findIndex((c) => c.seg < 0); if (ci < 0) ci = 0; s.crews[ci].seg = d; if (ui) ui.changed(); return true; },
    tick(dt) {
      tm += dt; shake += dt; sim(dt, true); s.awT -= dt; if (s.awT <= 0) { s.awT = 90 + Math.random() * 100; if (s.segs.some((q) => q.st === "d")) awaria(); }
      pops.forEach((p) => { p.a += dt; }); pops = pops.filter((p) => p.a < 1.6); sv += dt; if (sv > 5) { sv = 0; save(); } hud();
    },
    down(x, y) { ptr = { x, y, sx: x, sy: y, mv: false }; if (mode && !pend) { const n = nodeNear(x, y); if (n) { path = { from: n, c: [[n.x, n.y]], end: null, bad: null }; } } },
    move(x, y) { if (!ptr) return; const dx = x - ptr.x, dy = y - ptr.y; if (Math.hypot(x - ptr.sx, y - ptr.sy) > 8) ptr.mv = true; ptr.x = x; ptr.y = y; if (path) { const [cx, cy] = cellOf(x, y); extend(cx, cy); } else if (ptr.mv) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; clamp(); } },
    up() { if (!ptr) return; const p = ptr; ptr = null; if (path) { const pa = path; if (pa.end && pa.c.length >= 2) { pend = pa; path = null; if (ui) ui.sum(pa); } else { path = null; toast(pa.bad ? pa.bad.m : "Trasa musi kończyć się na innym budynku"); } return; } if (!p.mv) tap(p.sx, p.sy); },
    draw(g, now) {
      g.fillStyle = "#BEDC8A"; g.fillRect(0, 0, S.W, S.H); g.save(); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y); g.drawImage(land, 0, 0);
      const C = (c) => [(c[0] + 0.5) * TS, (c[1] + 0.5) * TS], poly = (P, w, col, dash) => { g.beginPath(); P.forEach((c, i) => { const [x, y] = C(c); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineWidth = w; g.strokeStyle = col; g.setLineDash(dash || []); g.lineCap = g.lineJoin = "round"; g.stroke(); g.setLineDash([]); };
      /* kable */
      s.segs.forEach((q, i) => {
        if (q.st === "b") { poly(q.p, 5, "rgba(40,50,70,.35)", [4, 6]); const k = Math.floor(q.prog * (q.p.length - 1)); if (k >= 1) { poly(q.p.slice(0, k + 1), 7, "#2C2836"); poly(q.p.slice(0, k + 1), 4, "#FFC21E"); } }
        else { poly(q.p, 7, "#2C2836"); poly(q.p, 4, "#18C1B5"); if (!q.dm && !game.reduced) { const u = (now / 900 + i * 0.37) % 1, [x, y] = cpos(q, u); g.fillStyle = "#E9FFFB"; g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } }
        if (q.dm) { const P = q.p.slice(q.dm.i0, q.dm.i1 + 1); poly(P, 8, "#2C2836"); poly(P, 5, "#E5202E", [5, 4]); const m = C(P[Math.floor(P.length / 2)]); g.fillStyle = "#E5202E"; g.beginPath(); g.arc(m[0], m[1] - 14, 9, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = `800 13px ${F0}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("!", m[0], m[1] - 14); if (q.dm.prog > 0) { g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(m[0] - 14, m[1] + 2, 28, 5); g.fillStyle = "#7CF29A"; g.fillRect(m[0] - 13, m[1] + 3, 26 * q.dm.prog, 3); } }
        if (sel === -2 - i) poly(q.p, 11, "rgba(255,255,255,.55)");
      });
      /* trasa w trakcie rysowania albo czekajaca na zatwierdzenie */
      const cur = path || pend; if (cur) { cur.c.forEach((c, i) => { if (i === 0 || (cur.end && i === cur.c.length - 1)) return; const t = A[c[1]][c[0]], col = t === T.R || t === T.A ? "#B07CF2" : t === T.L ? "#F2994A" : t === T.U ? "#F2C94C" : "#5FE08A", [x, y] = C(c); g.fillStyle = "rgba(30,40,60,.45)"; g.fillRect(x - 6, y - 6, 12, 12); g.fillStyle = col; g.fillRect(x - 4.5, y - 4.5, 9, 9); }); if (cur.bad) { const [x, y] = C([cur.bad.x, cur.bad.y]); g.strokeStyle = "#E5202E"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 8, y - 8); g.lineTo(x + 8, y + 8); g.moveTo(x + 8, y - 8); g.lineTo(x - 8, y + 8); g.stroke(); } }
      /* ekipy przy pracy */
      s.crews.forEach((c, i) => { if (c.seg < 0) return; const q = s.segs[c.seg]; if (!q) return; let x, y; if (q.dm) { [x, y] = C(q.p[Math.floor((q.dm.i0 + q.dm.i1) / 2)]); x += i * 6 - 6; } else { [x, y] = cpos(q, q.prog); x += (i % 2 ? 6 : -6); } const b = Math.sin(now / 160 + i) * 1.6; g.fillStyle = "rgba(30,40,60,.3)"; g.beginPath(); g.ellipse(x, y + 8, 7, 3, 0, 0, 7); g.fill(); g.fillStyle = "#2F6FED"; g.fillRect(x - 4, y - 3 + b, 8, 9); g.fillStyle = "#F0C09A"; g.beginPath(); g.arc(x, y - 6 + b, 4, 0, 7); g.fill(); g.fillStyle = "#FFC93C"; g.beginPath(); g.arc(x, y - 7.5 + b, 4.6, Math.PI, 0); g.fill(); g.strokeStyle = "#6B4A1E"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 4, y + b); g.lineTo(x + 9, y + 7 - Math.abs(b)); g.stroke(); });
      /* budynki */
      N.forEach((n) => { const x = (n.x + 0.5) * TS, y = (n.y + 0.5) * TS, on = NT.on.has(n.id), pul = Math.sin(now / 300 + n.id) * 0.5 + 0.5; if (mode || path) { g.strokeStyle = `rgba(255,255,255,${0.5 + pul * 0.4})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y + 2, 20 + pul * 3, 0, 7); g.stroke(); } if (on) { g.strokeStyle = "rgba(24,193,181,.9)"; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y + 2, 18, 0, 7); g.stroke(); } else { g.strokeStyle = "rgba(60,70,90,.5)"; g.lineWidth = 2; g.setLineDash([3, 4]); g.beginPath(); g.arc(x, y + 2, 18, 0, 7); g.stroke(); g.setLineDash([]); } dom(g, n.t, x, y, 1); g.fillStyle = on ? "#18C1B5" : "#fff"; g.strokeStyle = "#2C2836"; g.lineWidth = 1.8; const w = 26; g.beginPath(); g.roundRect(x - w / 2, y + 12, w, 13, 6); g.fill(); g.stroke(); g.fillStyle = on ? "#fff" : INK; g.font = `800 10px ${F0}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(TU(n.t)), x, y + 18.5); if (cam.z > 1.15 || sel === n.id) { g.font = `800 9.5px ${F0}`; const tw = g.measureText(n.n).width + 10; g.fillStyle = "rgba(255,255,255,.92)"; g.beginPath(); g.roundRect(x - tw / 2, y - 34, tw, 14, 7); g.fill(); g.fillStyle = INK; g.fillText(n.n, x, y - 27); } });
      /* podglad kosztu przy koncu trasy */
      if (cur && cur.c.length > 1) { const e = evalP(cur.c), [x, y] = C(cur.c[cur.c.length - 1]), t = `${num(e.cost)} zł · ${e.len * M} m`; g.font = `800 11px ${F0}`; const w = g.measureText(t).width + 14; g.fillStyle = "rgba(20,33,61,.92)"; g.beginPath(); g.roundRect(x - w / 2, y - 44, w, 20, 10); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, y - 34); }
      pops.forEach((p) => { g.globalAlpha = Math.max(0, 1 - p.a / 1.6); g.font = `800 ${p.big ? 16 : 13}px ${F0}`; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "rgba(20,33,61,.85)"; g.strokeText(p.t, p.x, p.y - 12 - p.a * 24); g.fillStyle = p.c; g.fillText(p.t, p.x, p.y - 12 - p.a * 24); g.globalAlpha = 1; });
      g.restore();
      if (path && path.bad) { g.fillStyle = "rgba(229,32,46,.92)"; g.beginPath(); g.roundRect(S.W / 2 - 140, S.H - 190, 280, 28, 14); g.fill(); g.fillStyle = "#fff"; g.font = `800 12.5px ${F0}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(path.bad.m, S.W / 2, S.H - 176); }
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
  const top = P(`position:absolute;left:8px;right:8px;top:max(8px,env(safe-area-inset-top));display:flex;gap:8px;align-items:stretch;${pe.replace("auto", "none")}`), cash = P(`flex:1;min-width:0;background:rgba(255,255,255,.96);border:3px solid ${INK};border-radius:14px;padding:5px 12px;${pe}`), c1 = P(`font:800 20px/1.1 ${F2};color:${INK};font-variant-numeric:tabular-nums`), c2 = P(`font:700 12px/1.2 ${F2};color:#12805A`), mn = bt("Menu", "flex:none;width:76px;background:#fff", () => ctx.exit());
  cash.append(c1, c2); top.append(cash, mn);
  const alert = P(`position:absolute;left:8px;right:8px;top:calc(max(8px,env(safe-area-inset-top)) + 64px);display:none;gap:8px;align-items:center;background:#FFE3E0;border:3px solid #E5202E;border-radius:14px;padding:7px 10px;${pe}`), at = P(`flex:1;min-width:0;font:800 12.5px/1.25 ${F2};color:#8A1E1E`), ab = bt("Wyślij ekipę", "flex:none;background:#E5202E;color:#fff;border-color:#8A1E1E;padding:8px 10px;font-size:13px", () => { game().send(); upd(true); }); alert.append(at, ab);
  const hint = P(`position:absolute;left:8px;right:8px;top:calc(max(8px,env(safe-area-inset-top)) + 64px);display:none;background:rgba(20,33,61,.93);color:#fff;border-radius:12px;padding:8px 12px;font:700 12.5px/1.35 ${F2};text-align:center`);
  const bar = P(`position:absolute;left:8px;right:8px;bottom:max(10px,env(safe-area-inset-bottom));display:flex;gap:8px`), bd = bt("Rysuj trasę", "flex:1.3;min-height:54px;background:#FFC93C", () => { const G = game(); G.mode = !G.mode; upd(true); }), be = bt("Ekipy i sklep", "flex:1;min-height:54px;background:#fff", () => menu()), bo = bt("Odcinki", "flex:1;min-height:54px;background:#fff", () => segList());
  bar.append(bd, be, bo); host.append(top, alert, hint, bar);
  let ov = null; const close = () => { if (ov) ov.remove(); ov = null; game().cancel && !game().pend && 0; }, cardBox = () => { close(); ov = P(`position:absolute;inset:0;background:rgba(14,23,43,.55);display:flex;align-items:flex-end;justify-content:center;${pe};z-index:5`); const b = P(`box-sizing:border-box;width:100%;max-width:420px;max-height:84%;overflow-y:auto;overscroll-behavior:contain;background:#F7F9FC;border-radius:20px 20px 0 0;padding:14px 14px max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:9px;color:${INK}`); ov.append(b); host.append(ov); ov.addEventListener("click", (e) => { if (e.target === ov) { cancelPend(); close(); } }); return b; };
  const cancelPend = () => { if (game().pend) game().cancel(); };
  const title = (t, sub) => { const h = P(""); h.append(P(`font:800 19px/1.2 ${F2}`, t)); if (sub) h.append(P(`font:700 12.5px/1.3 ${F2};color:#4A5568;margin-top:2px`, sub)); return h; };
  const row = (a, b, c) => { const r = P(`display:flex;justify-content:space-between;gap:10px;font:700 13.5px/1.3 ${F2};padding:4px 0;border-bottom:1px solid #E3E8F1`); r.append(P("", a), P(`font-weight:800;text-align:right;${c ? "color:" + c : ""}`, b)); return r; };
  const ml = (v) => (v >= 1000 ? f1(v / 1000) + " km" : v + " m");
  /* podsumowanie nowej trasy */
  function sum(p) {
    const G = game(), b = cardBox(), e = G.plan(p), sp = G.s.crews.reduce((a, c) => a + G.spd(c), 0), t = Math.max(1, Math.round(e.dif / Math.max(0.01, sp))), bonus = 40 + 8 * (TYPY[p.from.t].u + TYPY[p.end.t].u), inc0 = G.net.inc, need = e.bores.length && !G.s.kret, poor = G.s.z < e.cost;
    b.append(title("Nowy odcinek", `${p.from.n} → ${p.end.n}`), row("Długość", `${e.len} pól (${ml(e.len * M)})`), row("Koszt", num(e.cost) + " zł", poor ? "#C62F3A" : ""), row("Trudność", trudLabel(e.dif, e.tiles, e.bores.length)), row("Czas budowy", `ok. ${t} s (${G.s.crews.length} ${G.s.crews.length === 1 ? "ekipa" : "ekipy"})`), row("Premia za podłączenie", "+" + num(bonus) + " zł", "#12805A"));
    if (e.bores.length) b.append(row("Przewierty", e.bores.map((q) => `${BORE[q.t].n} (${q.len} ${q.len === 1 ? "pole" : "pola"})`).join(", "), "#7A3EC8"));
    const m = P(`font:700 12.5px/1.4 ${F2};color:${need || poor ? "#C62F3A" : "#4A5568"}`, need ? "Potrzebny kret do przewiertów. Kup go w „Ekipy i sklep”." : poor ? "Za mało pieniędzy na ten odcinek." : "Po zatwierdzeniu wolne ekipy ruszą do pracy. Odcinek zacznie zarabiać, gdy będzie gotowy."); b.append(m);
    const r = P("display:flex;gap:8px;margin-top:4px"), ok = bt("Zatwierdź", `flex:1.4;min-height:50px;background:${need || poor ? "#D5DAE5" : "#15935B"};color:${need || poor ? "#7A8499" : "#fff"}`, () => { if (need || poor) return; if (G.accept(p)) { close(); upd(true); } }), no = bt("Anuluj", "flex:1;min-height:50px;background:#fff", () => { G.cancel(); close(); }); r.append(ok, no); b.append(r);
  }
  /* odcinek: stan, ekipy */
  function seg(i) {
    const G = game(), q = G.s.segs[i]; if (!q) return; const b = cardBox(), n = G.N, e = G.evalP(q.p), st = q.dm ? "AWARIA: " + q.dm.why : q.st === "b" ? `Budowa: ${Math.round(q.prog * 100)}%` : "Gotowy i zarabia";
    b.append(title(`${n[q.a].n} → ${n[q.b].n}`, st), row("Długość", `${q.p.length - 1} pól (${ml((q.p.length - 1) * M)})`), row("Koszt budowy", num(q.cost) + " zł"), row("Trudność", trudLabel(q.dif, e.tiles, e.bores.length)));
    const work = q.dm || q.st === "b"; b.append(P(`font:800 14px ${F2};margin-top:4px`, work ? "Ekipy na tym odcinku" : "Ekipy"));
    G.s.crews.forEach((c, ci) => { const here = c.seg === i, r = P(`display:flex;align-items:center;gap:8px;border:2.5px solid ${INK};border-radius:12px;padding:6px 8px;background:${here ? "#E4F6EA" : "#fff"}`), t = P(`flex:1;min-width:0;font:700 13px/1.25 ${F2}`, `Ekipa ${ci + 1}, poz. ${c.lv}` + (here ? "" : c.seg >= 0 ? " (pracuje gdzie indziej)" : " (wolna)")), x = bt(here ? "Zdejmij" : "Przydziel", `flex:none;min-height:40px;padding:0 12px;background:${here ? "#fff" : "#FFC93C"};font-size:13px`, () => { G.assign(ci, here ? -1 : i); seg(i); }); if (!work && !here) x.style.opacity = 0.45; r.append(t, x); b.append(r); });
    if (!work) b.append(P(`font:600 12.5px/1.4 ${F2};color:#4A5568`, "Odcinek działa. Ekipy są potrzebne tylko do budowy i napraw."));
    b.append(bt("Zamknij", "min-height:48px;background:#fff;margin-top:4px", close));
  }
  function segList() {
    const G = game(), b = cardBox(); b.append(title("Odcinki", G.s.segs.length ? "Dotknij, żeby zobaczyć szczegóły i ekipy." : "Nie ma jeszcze żadnego odcinka. Włącz „Rysuj trasę” i połącz dwa budynki."));
    G.s.segs.forEach((q, i) => { const st = q.dm ? "awaria" : q.st === "b" ? Math.round(q.prog * 100) + "%" : "gotowy", k = G.s.crews.filter((c) => c.seg === i).length, r = bt("", `display:flex;justify-content:space-between;gap:8px;text-align:left;min-height:48px;background:${q.dm ? "#FFE3E0" : "#fff"};padding:6px 10px`, () => seg(i)); r.append(P(`font:800 13px/1.25 ${F2};flex:1;min-width:0`, `${G.N[q.a].n} → ${G.N[q.b].n}`), P(`font:800 12.5px ${F2};flex:none;color:${q.dm ? "#C62F3A" : "#12805A"}`, st + (k ? ` · ${k} ek.` : ""))); b.append(r); });
    b.append(bt("Zamknij", "min-height:48px;background:#fff", close));
  }
  /* ekipy i sklep */
  function menu() {
    const G = game(), b = cardBox(), s = G.s; b.append(title("Ekipy i sklep", `Podłączone budynki: ${G.net.on.size}`));
    s.crews.forEach((c, i) => { const q = c.seg >= 0 ? s.segs[c.seg] : null, r = P(`display:flex;align-items:center;gap:8px;border:2.5px solid ${INK};border-radius:12px;padding:7px 9px;background:#fff`), t = P(`flex:1;min-width:0;font:700 12.5px/1.3 ${F2}`), u = bt(`Ulepsz ${num(G.upC(c))} zł`, `flex:none;min-height:42px;padding:0 10px;font-size:12.5px;background:${s.z >= G.upC(c) ? "#FFC93C" : "#E4DCCB"}`, () => { if (G.upCrew(i)) menu(); }); t.append(P(`font:800 14px ${F2}`, `Ekipa ${i + 1}, poziom ${c.lv}`), P("", `Szybkość ×${f1(G.spd(c))}. ` + (q ? `Pracuje: ${G.N[q.a].n} → ${G.N[q.b].n}` : "Wolna."))); r.append(t, u); b.append(r); });
    const k = s.crews.length; if (k < G.REQ.length) { const [req, price] = G.REQ[k], lock = G.net.on.size < req, poor = s.z < price; b.append(bt(lock ? `Ekipa ${k + 1}: połącz ${req} budynków (masz ${G.net.on.size})` : `Zatrudnij ekipę ${k + 1}: ${num(price)} zł`, `min-height:50px;background:${lock || poor ? "#E4DCCB" : "#FFC93C"};text-align:left;padding:6px 12px`, () => { if (!lock && G.buyCrew()) menu(); })); }
    b.append(P(`font:800 14px ${F2};margin-top:6px`, "Wyposażenie"), s.kret ? P(`border:2.5px solid ${INK};border-radius:12px;padding:8px 10px;background:#E4F6EA;font:700 13px/1.35 ${F2}`, "Kret do przewiertów: masz. Możesz przechodzić pod rzekami i szosami, ale to drogie i trudne.") : bt(`Kup kreta (przewierty): ${num(G.KRET)} zł`, `min-height:52px;background:${s.z >= G.KRET ? "#FFC93C" : "#E4DCCB"};text-align:left;padding:6px 12px`, () => { if (G.buyKret()) menu(); }));
    b.append(P(`font:600 12px/1.4 ${F2};color:#4A5568`, "Rzeki i drogi szybkiego ruchu przechodzisz tylko przewiertem. Fabryk nie da się przejść. Pola uprawne i lasy są droższe i trudniejsze niż łąka, a polne drogi są tanie."), bt("Zamknij", "min-height:48px;background:#fff", close));
  }
  game().ui = { sum, seg, changed: () => upd(true) };
  let last = "";
  const upd = (f) => {
    const G = game(), s = G.s, d = G.dmgSeg(), key = [Math.floor(s.z), Math.round(G.net.inc * 10), G.mode, d, s.segs.length].join("|"); if (key === last && !f) return; last = key;
    c1.textContent = num(s.z) + " zł"; c2.textContent = `+${f1(G.net.inc)} zł/s · ${s.segs.filter((q) => q.st === "d").length} odc. gotowych`;
    bd.style.background = G.mode ? "#15935B" : "#FFC93C"; bd.style.color = G.mode ? "#fff" : INK; bd.textContent = G.mode ? "Rysuję: kliknij, by wyjść" : "Rysuj trasę";
    hint.style.display = G.mode && d < 0 ? "block" : "none"; hint.textContent = s.segs.length || G.mode === false ? "Przeciągnij palcem od jednego budynku do drugiego. Koszt zobaczysz przed zatwierdzeniem." : "";
    if (G.mode && !hint.textContent) hint.textContent = "Przeciągnij palcem od jednego budynku do drugiego."; else if (G.mode) hint.textContent = "Przeciągnij palcem od jednego budynku do drugiego. Koszt zobaczysz przed zatwierdzeniem.";
    alert.style.display = d >= 0 ? "flex" : "none"; if (d >= 0) { const q = s.segs[d]; at.textContent = `Awaria: ${q.dm.why} (${G.N[q.a].n} → ${G.N[q.b].n}). Ten odcinek nie zarabia, dopóki go nie przekopiesz.`; }
  };
  upd(true); return upd;
}

export function cover(g, W, H) {
  const m = gen(11), t = teren(m), z = Math.max(W / (GW * TS * 0.55), H / (GH * TS * 0.4)); g.save(); g.fillStyle = "#BEDC8A"; g.fillRect(0, 0, W, H); g.scale(z, z); g.translate(-GW * TS * 0.18, -GH * TS * 0.3); g.drawImage(t, 0, 0);
  const P = m.N.filter((n) => n.x > GW * 0.15 && n.x < GW * 0.75 && n.y > GH * 0.28 && n.y < GH * 0.6).slice(0, 4); if (P.length > 1) { g.lineCap = g.lineJoin = "round"; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; g.beginPath(); g.moveTo((a.x + 0.5) * TS, (a.y + 0.5) * TS); g.lineTo((b.x + 0.5) * TS, (a.y + 0.5) * TS); g.lineTo((b.x + 0.5) * TS, (b.y + 0.5) * TS); g.lineWidth = 7; g.strokeStyle = "#2C2836"; g.stroke(); g.lineWidth = 4; g.strokeStyle = "#18C1B5"; g.stroke(); } } P.forEach((n) => dom(g, n.t, (n.x + 0.5) * TS, (n.y + 0.5) * TS, 1.3)); g.restore();
}

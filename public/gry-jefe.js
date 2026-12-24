// El Jefe: kamery w firmie. Przelaczasz pomieszczenia, prowadzisz kwadratowa ramke kamery i nagrywasz ludzi, ktorzy zamiast pracowac siedza w telefonie.
// Obraz to jedna scena 3D (low poly) z kamera w jednym punkcie. Poza ramka obraz jest rozmyty, w ramce ostry.
const F = "'Plus Jakarta Sans',system-ui,sans-serif", RED = "#E5202E", INK = "#0E172B";
export const styl = { o: "rgba(8,12,24,.6)", k: "background:#101A31;border:3px solid #E5202E;border-radius:18px;color:#fff;padding:18px", b: "border:3px solid #fff;box-shadow:none;border-radius:12px", g: "background:#E5202E;color:#fff", w: "background:#FFC93C;color:#0E172B", c: "background:#1B2A4A;color:#fff", z: "background:#2A3B63;color:#fff" };
export const opts = null;
const ROOMS = [
  { n: "Plac", sky: "#CFE0F2", spots: [[-3, -1], [3, -1.4], [0, 0.6], [-3.8, 1.6], [1.6, 2.6], [-1.4, 3]] },
  { n: "Garaż", sky: "#9AA3B4", spots: [[-3.4, -1.4], [-0.8, -0.4], [2.2, 0.6], [-3, 2], [0.6, 2.8], [3.5, -0.8]] },
  { n: "Biuro", sky: "#B8C6DA", spots: [[-3.2, -1.1], [0, -1.1], [3.2, -1.1], [-3, 1.8], [1, 2.3], [3.6, 2.2]] },
  { n: "Kuchnia", sky: "#D9D2C4", spots: [[-3.5, -2.6], [0, -2.6], [-2.5, 1.5], [0.9, 1.5], [-1, 3.1], [3, 1.2]] }
];
const DOOR = [4.8, 2.6], KROK = 3.1;
const IM = ["Mateusz P.", "Kamil K.", "Karol C.", "Kacper N.", "Jakub D.", "Jarosław L.", "Andrzej M.", "Patryk K.", "Krzysztof A.", "Michał M.", "Sebastian T.", "Maciej W.", "Gurami J.", "Stanisław K.", "Piotr R.", "Rafał R.", "Jakub O.", "Bartosz A.", "Rusłan"];
const rnd = (a, b) => a + Math.random() * (b - a), pick = (A) => A[Math.floor(Math.random() * A.length)];
const mmss = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s) % 60).padStart(2, "0");
const ease = (t) => t * t * (3 - 2 * t);

export function make(S, api) {
  let T = null, R = null, sc = null, cam = null, rooms = [], P = [], wait = true, dead = false, bl = null, bg = null, sw = 0, sh = 0;
  let room = 0, t = 0, slack = 0, caught = 0, target = 1, spawnT = 2.5, flick = 0, shake = 0, fx = 0, fy = 0, tx = 0, ty = 0, drag = false, fs = 120, over = false, msg = [], pop = [], hint = 8, mem = 0, flash = 0, onRoomKey = null, lastFlash = [0, 0, 0, 0];
  const names = (() => { let L = IM.slice(); try { const me = localStorage.getItem("iqName"); L = L.filter((n) => n !== me); } catch {} for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; })();
  const say = (s, c = "#fff") => { msg = msg.filter((m) => m.s !== s).slice(-1); msg.push({ s, c, t: 2.6 }); };
  const sessLen = () => Math.max(4.6, 9.5 - t / 45), need = 1.5;

  /* ---------- scena ---------- */
  const mats = {}, M = (c) => mats[c] || (mats[c] = new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.9 }));
  let UB = null;
  const bx = (p, w, h, d, c, x, y, z) => { const m = new T.Mesh(UB, M(c)); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); p.add(m); return m; };
  const cy = (p, r, h, c, x, y, z, n = 10) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, n), M(c)); m.position.set(x, y + h / 2, z); p.add(m); return m; };
  const cn = (p, r, h, c, x, y, z, n = 7) => { const m = new T.Mesh(new T.ConeGeometry(r, h, n), M(c)); m.position.set(x, y + h / 2, z); p.add(m); return m; };
  const screen = (p, x, y, z, ry = 0) => { bx(p, 0.9, 0.6, 0.08, "#1E2536", x, y + 0.25, z); const s = new T.Mesh(UB, new T.MeshBasicMaterial({ color: "#7FD3FF" })); s.scale.set(0.78, 0.48, 0.02); s.position.set(x, y + 0.55, z + 0.05); p.add(s); bx(p, 0.12, 0.25, 0.12, "#1E2536", x, y, z); };
  function build(i) {
    const g = new T.Group(), W = 11, D = 10;
    const floor = ["#8E98A8", "#A9B0BC", "#C9A27A", "#E8E3D6"][i], wall = ["#CFE0F2", "#D7DCE5", "#EEF1F6", "#F2EEE4"][i];
    if (i === 0) { bx(g, 60, 0.3, 40, "#7DB45A", 0, -0.35, -4); bx(g, W, 0.25, D, floor, 0, -0.25, 0); for (let k = -4; k < 5; k += 2) bx(g, 0.9, 0.02, 0.2, "#F4F5F8", k, 0, 4.4); }
    else { bx(g, W, 0.25, D, floor, 0, -0.25, 0); bx(g, W, 4.2, 0.3, wall, 0, 0, -5); bx(g, 0.3, 4.2, D, wall, -W / 2, 0, 0); bx(g, W + 0.3, 0.25, 0.4, "#9BA6BA", 0, 4.2, -5); }
    if (i === 0) {
      bx(g, 5, 3, 3, "#B07C52", -3, 0, -3.4); bx(g, 5.5, 0.25, 3.5, "#8A5A38", -3, 3, -3.4); bx(g, 1.4, 2.2, 0.1, "#2B2522", -3, 0, -1.88); for (let k = 0; k < 10; k++) bx(g, 0.12, 3, 0.1, "#9A6A44", -5.2 + k * 0.5, 0, -1.88);
      bx(g, 4, 2.4, 2.2, "#4A86D0", 3, 0, -3.6); bx(g, 4.2, 0.2, 2.4, "#3566A8", 3, 2.4, -3.6); bx(g, 1.1, 0.9, 0.06, "#E8F1FA", 2, 1.2, -2.46); bx(g, 1, 2, 0.06, "#F4F6F9", 4, 0, -2.46);
      for (let k = 0; k < 3; k++) bx(g, 1.9, 0.16, 1.4, "#C99355", -0.2, k * 0.2, 0.3 + (k % 2) * 0.05); for (let k = 0; k < 3; k++) cy(g, 0.22, 1.8, k % 2 ? "#F7A35B" : "#EE8A3C", -2 + k * 0.5, 0.3, 1.6, 8).rotation.z = Math.PI / 2;
      [[-4.6, 3.6], [4.6, 3.2], [-0.3, 3.9], [4.2, -0.4]].forEach(([x, z]) => cn(g, 0.3, 0.8, "#F0701E", x, 0, z, 8)); cy(g, 0.2, 1.3, "#7A5A3C", 5, 0, 0.2, 6); cn(g, 1.2, 2.2, "#4F9A5C", 5, 1, 0.2); cn(g, 0.9, 1.8, "#5DAD6B", 5, 2.3, 0.2);
      bx(g, 2.2, 1.5, 4.2, "#F4F6F9", 4.2, 0.4, 1.4); bx(g, 2.1, 1, 1.5, "#33415C", 4.2, 1.2, 3); [[-1, 0.6], [1, 0.6], [-1, 2.4], [1, 2.4]].forEach(([x, z]) => cy(g, 0.38, 0.3, "#222", 4.2 + x, 0, z, 10).rotation.z = Math.PI / 2);
    }
    if (i === 1) {
      for (let k = 0; k < 6; k++) bx(g, 1.4, 3.2, 0.12, k % 2 ? "#C7CEDA" : "#DDE2EA", -3.9 + k * 1.55, 0.2, -4.78); bx(g, 9.6, 0.3, 0.2, "#7B8598", 0, 3.4, -4.7);
      bx(g, 2.2, 1.4, 4.6, "#F4F6F9", 3.6, 0.5, -1.6); bx(g, 2.1, 1, 1.6, "#33415C", 3.6, 1.4, -0.5); [[-0.9, -3], [0.9, -3], [-0.9, -0.5], [0.9, -0.5]].forEach(([x, z]) => cy(g, 0.4, 0.3, "#222", 3.6 + x, 0, z, 10).rotation.z = Math.PI / 2);
      for (let r = 0; r < 3; r++) { bx(g, 0.25, 3, 2.4, "#6E7B93", -5.2, 0, -3.6 + r * 0, 0); } bx(g, 0.2, 3, 4, "#6E7B93", -4.9, 0, -2.5); [0.6, 1.5, 2.4].forEach((y, k) => { bx(g, 0.7, 0.12, 3.8, "#9AA6BC", -4.55, y, -2.5); for (let j = 0; j < 4; j++) bx(g, 0.5, 0.5, 0.6, ["#E9A23B", "#4A86D0", "#C9573A", "#7FB069"][(j + k) % 4], -4.55, y + 0.12, -4 + j * 0.9); });
      bx(g, 3, 0.15, 1.2, "#C99355", -1.5, 0.95, -3.4); [[-2.9, -3.8], [-0.1, -3.8], [-2.9, -3], [-0.1, -3]].forEach(([x, z]) => bx(g, 0.15, 0.95, 0.15, "#4B5464", x, 0, z)); bx(g, 0.5, 0.3, 0.5, "#D9262B", -1, 1.1, -3.4);
      for (let k = 0; k < 3; k++) cy(g, 0.5, 0.35, "#2B2E36", -3.8, k * 0.36, 3.3, 12);
    }
    if (i === 2) {
      for (let k = 0; k < 3; k++) { bx(g, 1.6, 2.2, 0.08, "#9FD3F2", -3.2 + k * 3.2, 1.4, -4.82); }
      [-3.2, 0, 3.2].forEach((x) => { bx(g, 2.1, 0.12, 1.1, "#E0A458", x, 0.95, -3.3); bx(g, 0.12, 0.95, 1, "#8A6B4F", x - 0.95, 0, -3.3); bx(g, 0.12, 0.95, 1, "#8A6B4F", x + 0.95, 0, -3.3); screen(g, x, 1.07, -3.4); bx(g, 0.7, 0.2, 0.6, "#4A5870", x, 0.5, -2.2); bx(g, 0.6, 0.9, 0.12, "#2B3A55", x, 0.7, -1.9); });
      bx(g, 1.5, 1.1, 1, "#EEF2F7", 4.2, 0, -4.1); bx(g, 1.6, 0.25, 1.1, "#4A5870", 4.2, 1.1, -4.1); bx(g, 2.4, 1.5, 0.08, "#FFFFFF", -5.3, 1.3, -1.4).rotation.y = Math.PI / 2; cy(g, 0.35, 0.6, "#F2603C", -4.5, 0, 3.4, 8); cn(g, 0.5, 1.2, "#35B257", -4.5, 0.6, 3.4, 6);
      bx(g, 2.6, 0.12, 1.2, "#E0A458", 1, 0.8, 2.6); bx(g, 0.5, 0.5, 0.5, "#7FD3FF", 2, 0.9, 2.6);
    }
    if (i === 3) {
      bx(g, 7, 1, 1.1, "#8A6B4F", -1, 0, -4.4); bx(g, 7.2, 0.12, 1.2, "#EDEDED", -1, 1, -4.4); bx(g, 1.3, 2.8, 1.3, "#DDE6EE", 4, 0, -4.2); bx(g, 0.6, 0.12, 0.1, "#9AA6BC", 4, 1.7, -3.5); bx(g, 0.7, 0.7, 0.6, "#2B3A55", -3.6, 1.1, -4.4); bx(g, 0.5, 0.5, 0.5, "#D9262B", -2.2, 1.1, -4.4); bx(g, 1, 0.55, 0.7, "#EEF2F7", 0.8, 1.1, -4.4); bx(g, 1.3, 0.3, 0.8, "#9AA6BC", -0.8, 1.05, -4.4);
      cy(g, 1.2, 0.12, "#E0A458", -1, 0.85, 1.6, 12); cy(g, 0.12, 0.85, "#6E7B93", -1, 0, 1.6, 6); [0, 1.6, 3.2, 4.8].forEach((a) => { const x = -1 + Math.cos(a) * 1.9, z = 1.6 + Math.sin(a) * 1.9; cy(g, 0.28, 0.55, "#D9262B", x, 0, z, 8); }); cy(g, 0.14, 0.2, "#fff", -0.6, 0.97, 1.4, 8); cy(g, 0.14, 0.2, "#fff", -1.6, 0.97, 1.9, 8);
      bx(g, 1.2, 0.9, 0.1, "#9FD3F2", -4.2, 1.5, -4.82); bx(g, 1.2, 0.9, 0.1, "#9FD3F2", -0.2, 1.7, -4.82);
    }
    return g;
  }
  /* ---------- ludzie ---------- */
  let glowTex = null;
  const glowT = () => glowTex || (glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, "rgba(220,250,255,1)"); q.addColorStop(0.35, "rgba(130,220,255,.7)"); q.addColorStop(1, "rgba(80,190,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })());
  const SK = ["#F0C09A", "#E2A982", "#C98E68", "#F5CDAA", "#B97B56"], TS = ["#E58A2B", "#3E7BD8", "#4FA36B", "#C9573A", "#7A64C8", "#2F9DB5", "#D8B13A"], HE = ["#FFD23C", "#F5F5F5", "#FF8A1F", "#FFD23C"];
  function person(i) {
    const g = new T.Group(), col = TS[i % TS.length], skin = pick(SK), piv = (x, y, z) => { const q = new T.Group(); q.position.set(x, y, z); g.add(q); return q; };
    const legL = piv(-0.19, 0.82, 0), legR = piv(0.19, 0.82, 0); [legL, legR].forEach((l) => { bx(l, 0.28, 0.8, 0.32, "#2B3A55", 0, -0.82, 0); bx(l, 0.3, 0.16, 0.42, "#3B3126", 0, -0.82, 0.05); });
    const body = piv(0, 0, 0); bx(body, 0.8, 0.95, 0.46, col, 0, 0.8, 0); bx(body, 0.82, 0.12, 0.5, "#E8F04A", 0, 1.05, 0); bx(body, 0.82, 0.12, 0.5, "#E8F04A", 0, 1.4, 0);
    const armL = piv(-0.54, 1.68, 0), armR = piv(0.54, 1.68, 0); [armL, armR].forEach((a) => { bx(a, 0.24, 0.72, 0.26, col, 0, -0.72, 0); bx(a, 0.22, 0.22, 0.24, skin, 0, -0.92, 0); });
    const head = piv(0, 1.92, 0); const h = new T.Mesh(new T.IcosahedronGeometry(0.34, 0), M(skin)); h.position.y = 0.22; head.add(h);
    const hm = new T.Mesh(new T.SphereGeometry(0.4, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), M(HE[i % HE.length])); hm.position.y = 0.3; head.add(hm); bx(head, 0.62, 0.07, 0.34, HE[i % HE.length], 0, 0.3, 0.3);
    bx(head, 0.07, 0.09, 0.05, "#1B1B1B", -0.12, 0.2, 0.31); bx(head, 0.07, 0.09, 0.05, "#1B1B1B", 0.12, 0.2, 0.31);
    const ph = new T.Group(); ph.visible = false; ph.position.set(0, -0.95, 0.16); armR.add(ph); const pm = new T.Mesh(UB, new T.MeshBasicMaterial({ color: "#E6FBFF" })); pm.scale.set(0.2, 0.32, 0.04); ph.add(pm);
    const gl = new T.Sprite(new T.SpriteMaterial({ map: glowT(), blending: T.AdditiveBlending, depthTest: false, transparent: true })); gl.scale.set(1.5, 1.5, 1); gl.position.set(0, 1.2, 0.5); gl.visible = false; gl.renderOrder = 5; g.add(gl);
    return { g, legL, legR, armL, armR, head, body, ph, gl };
  }
  function mk(i) {
    const rm = i < 2 ? 0 : i < 5 ? 1 : i < 8 ? 2 : 3, k = person(i), w = Object.assign(k, { i, room: [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3][i], name: names[i % names.length], st: "work", x: 0, z: 0, a: 0, tx: 0, tz: 0, spot: -1, tm: rnd(2, 9), cd: rnd(3, 10), pt: 0, rec: 0, fa: 0, fcd: 0, ph0: rnd(0, 7), want: -1, ng: 0, next: null, yaw: 0 });
    void rm; goSpot(w, true); return w;
  }
  const used = (r) => P.filter((w) => w.room === r && w.spot >= 0).map((w) => w.spot);
  function goSpot(w, snap) { const S0 = ROOMS[w.room].spots, free = S0.map((_, j) => j).filter((j) => !used(w.room).includes(j) || j === w.spot); const j = pick(free.length ? free : S0.map((_, q) => q)); w.spot = j; w.tx = S0[j][0]; w.tz = S0[j][1]; if (snap) { w.x = w.tx; w.z = w.tz; w.st = "work"; w.tm = rnd(2, 9); w.yaw = rnd(-0.5, 0.5); } else w.st = "walk"; }
  function leave(w) { w.spot = -1; w.tx = DOOR[0]; w.tz = DOOR[1]; w.st = "walk"; w.out = true; }
  const proj = (x, y, z) => { const v = new T.Vector3(x, y, z); v.project(cam); return [(v.x * 0.5 + 0.5) * sw, (-v.y * 0.5 + 0.5) * sh]; };
  const phoners = () => P.filter((w) => w.st === "phone");

  function tickW(w, dt) {
    w.ph0 += dt;
    if (w.cd > 0) w.cd -= dt; if (w.fcd > 0) w.fcd -= dt;
    if (w.st === "work") { w.tm -= dt; if (w.tm <= 0) { const q = Math.random(); if (q < 0.28) leave(w); else if (q < 0.7) goSpot(w); else w.tm = rnd(3, 9); } }
    else if (w.st === "walk") {
      const dx = w.tx - w.x, dz = w.tz - w.z, d = Math.hypot(dx, dz), sp = 1.7;
      if (d < 0.12) { if (w.out) { w.out = false; w.room = pick([0, 1, 2, 3].filter((r) => r !== w.room)); w.x = DOOR[0]; w.z = DOOR[1]; goSpot(w); return; } w.st = "work"; w.tm = rnd(3, 10); w.yaw = rnd(-0.5, 0.5); }
      else { const s = Math.min(d, sp * dt); w.x += (dx / d) * s; w.z += (dz / d) * s; w.yaw = Math.atan2(dx, dz); }
    } else if (w.st === "phone") { w.pt -= dt; if (w.pt <= 0) { w.st = "work"; w.tm = rnd(3, 7); w.cd = rnd(9, 16); w.rec = 0; slack = Math.min(100, slack + 15); lastFlash[w.room] = 1.6; if (w.room === room) pop.push({ x: sw / 2, y: sh * 0.4, s: "Wymknął się! Luz rośnie", c: "#FF6B6B", t: 1.8 }); else say("W pomieszczeniu „" + ROOMS[w.room].n + "” ktoś się wymknął", "#FFB3B3"); api.buzz([60, 40, 60]); if (slack >= 100) finish(); }
    } else if (w.st === "caught") { w.ng -= dt; if (w.ng <= 0) { w.st = "work"; w.tm = rnd(3, 7); } }
  }
  function pose(w, dt) {
    const s = w.st, tt = w.ph0; w.g.visible = w.room === room; if (!w.g.visible) return;
    w.g.position.set(w.x, 0, w.z); const dy = ((w.yaw - w.g.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; w.g.rotation.y += dy * Math.min(1, dt * 8);
    let ll = 0, ar = 0, al = 0, hd = 0, bob = 0, ph = false;
    if (s === "walk") { ll = Math.sin(tt * 9) * 0.7; ar = -ll * 0.7; al = ll * 0.7; }
    else if (s === "work") { ar = -0.7 + Math.sin(tt * 6 + w.i) * 0.5; al = -0.5; bob = Math.abs(Math.sin(tt * 6 + w.i)) * 0.04; }
    else if (s === "phone") { ar = -1.25; al = -0.1; hd = 0.6; ph = true; w.yaw = w.yaw * 0.9; }
    else if (s === "caught") { ar = -2.8; al = -2.8; hd = -0.3; bob = Math.abs(Math.sin(tt * 14)) * 0.25; }
    w.legL.rotation.x = ll; w.legR.rotation.x = -ll; w.armR.rotation.x = ar; w.armL.rotation.x = al; w.head.rotation.x = hd; w.body.position.y = bob; w.head.position.y = 1.92 + bob; w.ph.visible = ph; w.gl.visible = ph;
    if (ph) { const k = 1.3 + Math.sin(tt * 7) * 0.18; w.gl.scale.set(k, k, 1); w.gl.position.set(0, 1.25 + bob, 0.55); }
  }
  function spawn() {
    const ok = P.filter((w) => w.st === "work" && w.cd <= 0 && Math.abs(w.x - w.tx) < 0.2); if (!ok.length) return;
    const pr = ok.filter((w) => w.room !== room), w = pick(pr.length && Math.random() < 0.6 ? pr : ok); w.st = "phone"; w.pt = sessLen() * rnd(0.9, 1.2); w.ph0 = 0; w.rec = 0; w.sess = w.ph; w.yaw = rnd(-0.35, 0.35);
  }
  function finish() { if (over) return; over = true; api.end(`Ekipa za bardzo się rozluźniła. Nagrane: ${caught}`); }

  /* ---------- sterowanie ---------- */
  const btnRect = (k) => { const bw = (S.W - 10 - 3 * 6) / 4; return [5 + k * (bw + 6), S.H - 66, bw, 58]; };
  const sel = (k) => { if (k === room || k < 0 || k > 3) return; room = k; flick = 0.32; hint = 0; try { api.buzz(10); } catch {} };
  const key = (e) => { if (/^[1-4]$/.test(e.key)) sel(+e.key - 1); };
  document.addEventListener("keydown", key); onRoomKey = key;

  return {
    get dbg() { return { P, room, slack, caught, sel, target, proj, get fs() { return fs; }, get t() { return t; }, set(o) { if (o.slack != null) slack = o.slack; if (o.t != null) t = o.t; if (o.fx != null) { fx = tx = o.fx; fy = ty = o.fy; } } }; },
    fit() { sw = 0; },
    stop() { dead = true; if (onRoomKey) document.removeEventListener("keydown", onRoomKey); onRoomKey = null; try { if (R) { R.dispose(); R.forceContextLoss(); } } catch {} R = null; },
    tick(dt) {
      if (wait) { if (!T && !mem) { mem = 1; import("./vendor/three/three.module.min.js").then((m) => { if (dead) return; T = m; R = new T.WebGLRenderer({ antialias: true, powerPreference: "low-power", preserveDrawingBuffer: true }); R.setClearColor("#101A31"); sc = new T.Scene(); cam = new T.PerspectiveCamera(46, 1, 0.5, 80); UB = new T.BoxGeometry(1, 1, 1); sc.add(new T.HemisphereLight("#FFFFFF", "#9AA3B4", 1.6)); const sun = new T.DirectionalLight("#FFF1D8", 1.9); sun.position.set(-6, 12, 8); sc.add(sun); rooms = [0, 1, 2, 3].map((i) => { const g = build(i); g.visible = false; sc.add(g); return g; }); P = Array.from({ length: 12 }, (_, i) => mk(i)); P.forEach((w) => sc.add(w.g)); wait = false; fx = tx = S.W / 2; fy = ty = S.H * 0.4; }).catch((e) => { console.warn("El Jefe 3D", e); mem = 2; }); } return; }
      if (over) return; t += dt; hint = Math.max(0, hint - dt); if (flick > 0) flick -= dt; flash = Math.max(0, flash - dt * 2.5);
      target = Math.min(4, 1 + Math.floor(t / 38)); spawnT -= dt; if (phoners().length < target && spawnT <= 0) { spawn(); spawnT = rnd(1.4, 3.6); }
      P.forEach((w) => tickW(w, dt)); if (over) return;
      /* kamera: ramka goni palec, ale nie natychmiast */
      const dx = tx - fx, dy = ty - fy, d = Math.hypot(dx, dy); if (d > 0.5) { const s = Math.min(d, Math.min(250, 40 + d * 5) * dt); fx += (dx / d) * s; fy += (dy / d) * s; }
      fs = Math.min(128, S.W * 0.36); const lim = fs / 2; fx = Math.max(lim, Math.min(S.W - lim, fx)); fy = Math.max(lim, Math.min(sh - lim, fy));
      const half = fs / 2 - 6; let any = null;
      for (const w of P) {
        if (w.room !== room || flick > 0.1) { if (w.rec > 0) w.rec = Math.max(0, w.rec - dt * 2); continue; }
        const [px, py] = proj(w.x, 1.3, w.z), inn = Math.abs(px - fx) < half && Math.abs(py - fy) < half;
        if (w.st === "phone") { if (inn) { w.rec += dt; any = w; if (w.rec >= need) { w.st = "caught"; w.ng = 1.5; w.cd = rnd(12, 20); w.rec = 0; caught++; const q = w.pt > w.sess * 0.55 ? 15 : 10; S.score += q; flash = 1; pop.push({ x: px, y: py - 70, s: "NAGRANE: " + w.name + " +" + q, c: "#FFE07A", t: 2 }); api.buzz([40, 30, 90]); slack = Math.max(0, slack - 6); } } else w.rec = Math.max(0, w.rec - dt * 1.5); }
        else if (w.st === "work" && inn) { w.fa += dt; if (w.fa > 2.2 && w.fcd <= 0) { w.fa = 0; w.fcd = 6; slack = Math.min(100, slack + 7); pop.push({ x: px, y: py - 60, s: "Pracował! Luz +7%", c: "#FF9B9B", t: 1.8 }); api.buzz(30); if (slack >= 100) finish(); } } else w.fa = Math.max(0, w.fa - dt);
      }
      S.head = "Nagrane: " + caught; S.note = "Luz " + Math.round(slack) + "%"; void any;
      lastFlash = lastFlash.map((v) => Math.max(0, v - dt));
      msg = msg.filter((m) => (m.t -= dt) > 0); pop = pop.filter((p) => (p.t -= dt) > 0);
    },
    down(x, y) { if (wait || over) return; if (y >= S.H - 72) { for (let k = 0; k < 4; k++) { const b = btnRect(k); if (x >= b[0] && x <= b[0] + b[2]) return sel(k); } return; } drag = true; hint = 0; tx = x; ty = y; },
    move(x, y) { if (drag) { tx = x; ty = y; } },
    up() { drag = false; },
    draw(g, now) {
      g.fillStyle = "#101A31"; g.fillRect(0, 0, S.W, S.H);
      if (wait) { g.fillStyle = "#fff"; g.font = `800 17px ${F}`; g.textAlign = "center"; g.fillText(mem === 2 ? "Nie udało się włączyć grafiki 3D" : "Włączam kamery…", S.W / 2, S.H / 2); return; }
      const h = S.H - 76, rw = Math.round(S.W * 1.5), rh = Math.round(h * 1.5);
      if (sw !== S.W || sh !== h) { sw = S.W; sh = h; R.setSize(rw, rh, false); cam.aspect = sw / sh; cam.fov = 54; cam.position.set(0, 10.4, 11.8); cam.lookAt(0, 0.4, 0.2); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); bl = document.createElement("canvas"); bl.width = Math.round(sw / 3.5); bl.height = Math.round(sh / 3.5); fx = Math.min(Math.max(fx, 0), sw); }
      rooms.forEach((r, i) => (r.visible = i === room)); sc.background = new T.Color(ROOMS[room].sky); P.forEach((w) => pose(w, 0.016));
      if (flick > 0) { cam.position.x = Math.sin(now / 20) * 0.08 * (flick / 0.32); } else cam.position.x = 0; cam.updateMatrixWorld();
      R.render(sc, cam); const cv = R.domElement;
      /* rozmyty obraz tla: maly rysunek rozciagniety, w ramce obraz ostry */
      const b = bl.getContext("2d"); b.imageSmoothingEnabled = true; b.drawImage(cv, 0, 0, bl.width, bl.height); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(bl, 0, 0, sw, sh);
      g.fillStyle = "rgba(10,18,40,.32)"; g.fillRect(0, 0, sw, sh);
      g.save(); g.beginPath(); g.rect(fx - fs / 2, fy - fs / 2, fs, fs); g.clip(); g.drawImage(cv, 0, 0, sw, sh); if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash * 0.7})`; g.fillRect(0, 0, sw, sh); } g.restore();
      /* ramka kamery */
      const x0 = fx - fs / 2, y0 = fy - fs / 2, c = 16, on = Math.floor(now / 500) % 2 === 0; g.lineWidth = 3.4; g.strokeStyle = RED; g.strokeRect(x0, y0, fs, fs); g.lineWidth = 5; [[x0, y0, 1, 1], [x0 + fs, y0, -1, 1], [x0, y0 + fs, 1, -1], [x0 + fs, y0 + fs, -1, -1]].forEach(([x, y, a, bb]) => { g.beginPath(); g.moveTo(x + a * c, y); g.lineTo(x, y); g.lineTo(x, y + bb * c); g.stroke(); });
      if (on) { g.fillStyle = RED; g.beginPath(); g.arc(x0 + 13, y0 + 13, 5, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.font = `800 11px ${F}`; g.textAlign = "left"; g.fillText("REC", x0 + 22, y0 + 17); g.font = `700 10px ${F}`; g.textAlign = "right"; g.fillText("CAM " + (room + 1), x0 + fs - 8, y0 + 17);
      const best = P.reduce((a, w) => (w.room === room && w.rec > (a ? a.rec : 0) ? w : a), null);
      if (best) { const k = Math.min(1, best.rec / need); g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(x0, y0 + fs + 5, fs, 9); g.fillStyle = RED; g.fillRect(x0 + 1.5, y0 + fs + 6.5, (fs - 3) * k, 6); }
      /* gorny pasek: pomieszczenie, zegar, luz */
      g.fillStyle = "rgba(12,20,40,.72)"; g.fillRect(0, 0, sw, 30); g.fillStyle = "#fff"; g.font = `800 13px ${F}`; g.textAlign = "left"; g.fillText("CAM " + (room + 1) + " · " + ROOMS[room].n.toUpperCase(), 10, 20); g.textAlign = "center"; g.font = `700 12px ${F}`; g.fillText(mmss(t), sw / 2 + 36, 20);
      g.textAlign = "right"; g.fillStyle = "#BFC9DD"; g.font = `700 10px ${F}`; g.fillText("LUZ W EKIPIE", sw - 96, 12); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(sw - 92, 8, 84, 12); const sk = slack / 100; g.fillStyle = sk > 0.7 ? "#E5202E" : sk > 0.4 ? "#F2A900" : "#3DBE7A"; g.fillRect(sw - 91, 9, 82 * sk, 10);
      pop.forEach((p) => { g.globalAlpha = Math.min(1, p.t); g.font = `800 14px ${F}`; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "rgba(10,12,24,.85)"; const yy = p.y - (2 - p.t) * 14; g.strokeText(p.s, Math.max(70, Math.min(sw - 70, p.x)), yy); g.fillStyle = p.c; g.fillText(p.s, Math.max(70, Math.min(sw - 70, p.x)), yy); g.globalAlpha = 1; });
      msg.slice(-1).forEach((m) => { g.fillStyle = "rgba(12,20,40,.85)"; g.fillRect(8, 36, sw - 16, 26); g.fillStyle = m.c; g.font = `700 12px ${F}`; g.textAlign = "center"; g.fillText(m.s, sw / 2, 53); });
      if (hint > 0) { g.globalAlpha = Math.min(1, hint); g.fillStyle = "rgba(12,20,40,.85)"; g.fillRect(14, sh - 78, sw - 28, 62); g.fillStyle = "#fff"; g.font = `700 13px ${F}`; g.textAlign = "center"; g.fillText("Prowadź kamerę palcem i wypatruj telefonów.", sw / 2, sh - 54); g.fillText("Przełączaj pomieszczenia 1–4 na dole.", sw / 2, sh - 34); g.globalAlpha = 1; }
      if (flick > 0) { g.fillStyle = `rgba(200,210,230,${0.55 * (flick / 0.32)})`; g.fillRect(0, 0, sw, sh); }
      /* przyciski pomieszczen */
      g.fillStyle = "#0B1428"; g.fillRect(0, S.H - 76, S.W, 76);
      for (let k = 0; k < 4; k++) { const [x, y, w2, h2] = btnRect(k), a = k === room, n = P.filter((w) => w.room === k).length, al = lastFlash[k] > 0 && Math.floor(now / 160) % 2 === 0; g.fillStyle = a ? "#FFC93C" : al ? "#8A1E2A" : "#22325A"; g.beginPath(); g.roundRect(x, y, w2, h2, 12); g.fill(); g.lineWidth = 2.4; g.strokeStyle = a ? "#fff" : "#3C4F80"; g.stroke(); g.fillStyle = a ? INK : "#fff"; g.textAlign = "center"; g.font = `800 17px ${F}`; g.fillText(String(k + 1), x + w2 / 2, y + 24); g.font = `700 11.5px ${F}`; g.fillText(ROOMS[k].n, x + w2 / 2, y + 41); g.font = `700 10px ${F}`; g.fillStyle = a ? "#4B3A00" : "#9FB0D6"; g.fillText(n + " os.", x + w2 / 2, y + 54); }
    }
  };
}
export function cover(g, W, H) {
  const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "#1B2A4A"); q.addColorStop(1, "#0B1428"); g.fillStyle = q; g.fillRect(0, 0, W, H);
  g.fillStyle = "#2A3B63"; g.fillRect(0, H * 0.72, W, H * 0.28); g.fillStyle = "#33487A"; g.fillRect(W * 0.08, H * 0.18, W * 0.26, H * 0.3); g.fillRect(W * 0.66, H * 0.2, W * 0.26, H * 0.28);
  const man = (x, y, s, c, ph) => { g.fillStyle = "#2B3A55"; g.fillRect(x - 9 * s, y + 38 * s, 7 * s, 26 * s); g.fillRect(x + 2 * s, y + 38 * s, 7 * s, 26 * s); g.fillStyle = c; g.fillRect(x - 13 * s, y, 26 * s, 42 * s); g.fillStyle = "#F0C09A"; g.beginPath(); g.arc(x, y - 8 * s, 10 * s, 0, 7); g.fill(); g.fillStyle = "#FFD23C"; g.beginPath(); g.arc(x, y - 11 * s, 11 * s, Math.PI, 0); g.fill(); if (ph) { const r = g.createRadialGradient(x, y + 20 * s, 2, x, y + 20 * s, 34 * s); r.addColorStop(0, "rgba(220,250,255,1)"); r.addColorStop(1, "rgba(80,190,255,0)"); g.fillStyle = r; g.beginPath(); g.arc(x, y + 20 * s, 34 * s, 0, 7); g.fill(); g.fillStyle = "#E6FBFF"; g.fillRect(x - 4 * s, y + 14 * s, 8 * s, 12 * s); } };
  const s = Math.min(W, H) / 150; man(W * 0.2, H * 0.52, s * 1.1, "#E58A2B", false); man(W * 0.78, H * 0.5, s * 1.1, "#4FA36B", false); man(W * 0.5, H * 0.5, s * 1.6, "#3E7BD8", true);
  const fw = Math.min(W, H) * 0.56, x0 = W / 2 - fw / 2, y0 = H * 0.5 - fw * 0.55; g.lineWidth = 5; g.strokeStyle = "#E5202E"; g.strokeRect(x0, y0, fw, fw); g.fillStyle = "#E5202E"; g.beginPath(); g.arc(x0 + 16, y0 + 16, 6, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = `800 ${Math.round(fw / 9)}px ${F}`; g.textAlign = "left"; g.fillText("REC", x0 + 28, y0 + 16 + fw / 28);
}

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
  let T = null, R = null, sc = null, cam = null, rooms = [], P = [], wait = true, dead = false, sw = 0, sh = 0;
  let room = 0, t = 0, slack = 0, caught = 0, target = 1, spawnT = 2.5, flick = 0, shake = 0, fx = 0, fy = 0, tx = 0, ty = 0, drag = false, fs = 120, over = false, msg = [], pop = [], hint = 8, mem = 0, flash = 0, onRoomKey = null, lastFlash = [0, 0, 0, 0];
  const names = (() => { let L = IM.slice(); try { const me = localStorage.getItem("iqName"); L = L.filter((n) => n !== me); } catch {} for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; })();
  const say = (s, c = "#fff") => { msg = msg.filter((m) => m.s !== s).slice(-1); msg.push({ s, c, t: 2.6 }); };
  const sessLen = () => Math.max(4.6, 9.5 - t / 45), need = 1.5;

  /* ---------- scena ---------- */
  /* kazde pomieszczenie i kazda czesc ciala to jedna sklejona siatka z kolorami w wierzcholkach, wiec telefon rysuje tylko kilkadziesiat rzeczy */
  let MV = null, sun = null, LP = [], kon = [], tlo = [], smug = [], nak = null; const geo = (g) => (kon.push(g), g);
  const bufor = () => ({ p: [], n: [], c: [] }), W4 = () => new T.Matrix4();
  function dodaj(B, g, c, m) { const k = new T.Color(c), q = g.index ? g.toNonIndexed() : g; q.applyMatrix4(m); const P0 = q.attributes.position.array, N0 = q.attributes.normal.array; for (let i = 0; i < P0.length; i += 3) { B.p.push(P0[i], P0[i + 1], P0[i + 2]); B.n.push(N0[i], N0[i + 1], N0[i + 2]); B.c.push(k.r, k.g, k.b); } g.dispose(); if (q !== g) q.dispose(); }
  function sklej(B, cien = true) { const g = geo(new T.BufferGeometry()); g.setAttribute("position", new T.Float32BufferAttribute(B.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(B.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(B.c, 3)); const m = new T.Mesh(g, MV); m.castShadow = cien; m.receiveShadow = true; return m; }
  /* szescian z zaokraglonymi krawedziami */
  function kostka(w, h, d, r) { r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const g = new T.BoxGeometry(w, h, d, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), a = new T.Vector3(); const sn = (x, s) => (Math.abs(Math.abs(x) - s / 2) < 1e-6 ? Math.sign(x) * (s / 2) : Math.sign(x) * (s / 2 - r)); for (let i = 0; i < p.count; i++) { v.set(sn(p.getX(i), w), sn(p.getY(i), h), sn(p.getZ(i), d)); a.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z))); v.sub(a).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(a); p.setXYZ(i, v.x, v.y, v.z); } return g; }
  const mac = (x, y, z, rx = 0, ry = 0, rz = 0, s = null) => W4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), s || new T.Vector3(1, 1, 1));
  const bx = (B, w, h, d, c, x, y, z, ry = 0, r = 0.05) => dodaj(B, kostka(w, h, d, r), c, mac(x, y + h / 2, z, 0, ry)), pl = (B, w, h, d, c, x, y, z, ry = 0) => dodaj(B, new T.BoxGeometry(w, h, d), c, mac(x, y + h / 2, z, 0, ry));
  const cy = (B, r, h, c, x, y, z, n = 14, r2 = r) => dodaj(B, new T.CylinderGeometry(r2, r, h, n), c, mac(x, y + h / 2, z)), lz = (B, r, l, c, x, y, z, ry = 0, n = 12) => dodaj(B, new T.CylinderGeometry(r, r, l, n), c, mac(x, y, z, 0, ry, Math.PI / 2)), ku = (B, r, c, x, y, z, sx = 1, sy = 1, sz = 1) => dodaj(B, new T.SphereGeometry(r, 14, 10), c, mac(x, y, z, 0, 0, 0, new T.Vector3(sx, sy, sz))), ob = (B, R0, r, c, x, y, z, rx = 0, ry = 0) => dodaj(B, new T.TorusGeometry(R0, r, 8, 18), c, mac(x, y, z, rx, ry));
  const kwiat = (B, x, z, s = 1) => { cy(B, 0.24 * s, 0.42 * s, "#D9744F", x, 0, z, 12, 0.32 * s); [[0, 0.95, 0], [0.24, 0.75, 0.1], [-0.24, 0.78, -0.05], [0.04, 0.72, 0.26]].forEach(([a, b, c], i) => ku(B, 0.27 * s, i % 2 ? "#4E9B62" : "#6DB878", x + a * s, b * s, z + c * s, 1, 1.25, 1)); };
  const drzewo = (B, x, z, s, c) => { cy(B, 0.16 * s, 1.1 * s, "#80583A", x, 0, z, 8); ku(B, 0.95 * s, c, x, 1.9 * s, z); ku(B, 0.7 * s, c, x + 0.55 * s, 1.5 * s, z + 0.25 * s); ku(B, 0.62 * s, c, x - 0.5 * s, 1.6 * s, z + 0.1 * s); };
  const kolo = (B, x, y, z, ry = 0) => { lz(B, 0.44, 0.3, "#262B36", x, y, z, ry, 18); lz(B, 0.24, 0.33, "#C8D0DB", x, y, z, ry, 12); };
  /* bus stojacy bokiem, przod po prawej */
  const bus = (B, x, y, z, c, sk = 1) => { const X = (v) => x + v * sk; bx(B, 3.1 * sk, 1.75, 1.9, c, X(-0.55), y + 0.42, z, 0, 0.16); bx(B, 1.5 * sk, 1.0, 1.84, c, X(1.45), y + 0.42, z, 0, 0.2); bx(B, 1.05 * sk, 0.86, 1.74, c, X(1.08), y + 1.2, z, 0, 0.24); bx(B, 0.72 * sk, 0.56, 1.78, "#8CC6E8", X(1.14), y + 1.32, z, 0, 0.1); bx(B, 3.0 * sk, 0.2, 1.94, "#FFC93C", X(-0.55), y + 0.92, z, 0, 0.03); bx(B, 4.3 * sk, 0.16, 1.96, "#4B566B", X(0.05), y + 0.38, z); [-0.62, 0.62].forEach((k) => ku(B, 0.14, "#FFF3C4", X(2.2), y + 0.86, z + k, 0.5, 1, 1)); [-1.35, 1.35].forEach((k) => [-0.86, 0.86].forEach((q) => { dodaj(B, new T.CylinderGeometry(0.42, 0.42, 0.28, 18), "#262B36", mac(X(k), y + 0.42, z + q, Math.PI / 2)); dodaj(B, new T.CylinderGeometry(0.22, 0.22, 0.31, 12), "#C8D0DB", mac(X(k), y + 0.42, z + q, Math.PI / 2)); })); };
  const ekr = (B, x, y, z, c = "#7FD3FF") => { bx(B, 0.95, 0.62, 0.09, "#232C3D", x, y + 0.24, z, 0, 0.04); pl(B, 0.8, 0.47, 0.02, c, x, y + 0.32, z + 0.05); pl(B, 0.42, 0.05, 0.02, "#FFFFFF", x - 0.12, y + 0.62, z + 0.062); pl(B, 0.56, 0.05, 0.02, "#D9F2FF", x - 0.05, y + 0.5, z + 0.062); bx(B, 0.1, 0.26, 0.1, "#232C3D", x, y, z, 0, 0.02); bx(B, 0.4, 0.04, 0.24, "#232C3D", x, y, z, 0, 0.02); };
  const paleta = (B, x, z, ry = 0) => { [-0.5, 0, 0.5].forEach((k) => bx(B, 0.14, 0.12, 1.2, "#A9753F", x + k * Math.cos(ry), 0, z - k * Math.sin(ry), ry, 0.02)); [-0.48, -0.16, 0.16, 0.48].forEach((k) => bx(B, 1.3, 0.06, 0.24, "#D39A5C", x + k * Math.sin(ry), 0.12, z + k * Math.cos(ry), ry, 0.02)); };
  const beben = (B, x, y, z, c) => { [-0.36, 0.36].forEach((k) => dodaj(B, new T.CylinderGeometry(0.72, 0.72, 0.1, 20), "#C98F55", mac(x, y + 0.72, z + k, Math.PI / 2))); dodaj(B, new T.CylinderGeometry(0.5, 0.5, 0.64, 20), c, mac(x, y + 0.72, z, Math.PI / 2)); dodaj(B, new T.CylinderGeometry(0.12, 0.12, 0.86, 10), "#5B4330", mac(x, y + 0.72, z, Math.PI / 2)); };
  const pach = (B, x, z) => { bx(B, 0.52, 0.06, 0.52, "#E9622A", x, 0, z, 0, 0.02); cy(B, 0.2, 0.62, "#FF7A33", x, 0.06, z, 12, 0.05); cy(B, 0.155, 0.13, "#FFFFFF", x, 0.28, z, 12, 0.13); };
  const sciany = (B, c, l, pas) => { pl(B, 13, 12, 0.3, c, 0, 0, -5.15); pl(B, 0.3, 12, 24, l, -6.1, 0, 6.6); pl(B, 13, 1.15, 0.06, pas, 0, 0, -4.98); pl(B, 0.06, 1.15, 24, pas, -5.93, 0, 6.6); bx(B, 13, 0.14, 0.12, "#FFFFFF", 0, 1.12, -4.94, 0, 0.02); };
  const okno = (B, x, y, w, h, z = -4.96) => { bx(B, w + 0.24, h + 0.24, 0.1, "#FFFFFF", x, y - 0.12, z, 0, 0.04); pl(B, w, h, 0.06, "#BFE6FA", x, y, z + 0.04); pl(B, w, h * 0.32, 0.02, "#9FD39A", x, y, z + 0.075); ku(B, 0.3, "#FFFFFF", x - w * 0.18, y + h * 0.72, z + 0.06, 1.5, 0.6, 0.1); bx(B, 0.07, h, 0.05, "#FFFFFF", x, y, z + 0.09, 0, 0.01); bx(B, w + 0.4, 0.1, 0.28, "#FFFFFF", x, y - 0.2, z + 0.12, 0, 0.03); };
  const lampa = (B, x, y, z, c) => { cy(B, 0.02, 12 - y, "#3A4458", x, y, z, 6); cy(B, 0.46, 0.34, c, x, y - 0.3, z, 16, 0.14); ku(B, 0.2, "#FFF3C4", x, y - 0.32, z); };
  const mata = (B) => { bx(B, 1.1, 0.04, 1.7, "#54617A", 4.95, 0, 2.6, 0, 0.02); bx(B, 0.8, 0.05, 1.4, "#6D7B96", 4.95, 0, 2.6, 0, 0.02); };
  let UB = null, SM = null, SR = null, GM = null;
  function build(i) {
    const G0 = new T.Group(), B = bufor(), Z = bufor(); /* Z: podlogi i sciany, nie rzucaja cienia */
    if (i === 0) {
      pl(Z, 44, 0.3, 44, "#86BE68", 0, -0.42, 0); pl(Z, 13, 0.25, 19, "#B9BFC9", 0, -0.25, 3.4); [-4.2, 4.2].forEach((x) => pl(Z, 0.1, 0.01, 19, "#CBD0D8", x, 0, 3.4)); [0.4, 3.9, 7.4].forEach((z) => pl(Z, 13, 0.01, 0.07, "#CBD0D8", 0, 0, z)); for (let k = -4; k < 6; k += 2) pl(Z, 1.1, 0.015, 0.22, "#FFF6D5", k, 0, 4.7);
      /* magazyn i kontener biurowy */
      bx(B, 5.2, 3.3, 3, "#C98F5E", -3.6, 0, -4.9, 0, 0.08); for (let k = 0; k < 11; k++) pl(B, 0.06, 3.2, 0.05, "#AD7748", -6.1 + k * 0.5, 0, -3.39); [-0.52, 0.52].forEach((k) => dodaj(B, kostka(5.9, 0.2, 2.2, 0.05), "#B4483A", mac(-3.6, 3.75, -4.95 + k * 1.75, k * 0.95))); bx(B, 1.7, 2.3, 0.12, "#7A4F31", -3.4, 0, -3.36); bx(B, 1.45, 2.1, 0.06, "#4A3324", -3.4, 0, -3.29); ku(B, 0.07, "#FFC93C", -2.85, 1.05, -3.24); bx(B, 0.9, 0.75, 0.08, "#FFFFFF", -5.2, 1.5, -3.37); pl(B, 0.74, 0.6, 0.04, "#FFE9A8", -5.2, 1.57, -3.32); bx(B, 1.9, 0.12, 0.8, "#B4483A", -3.4, 2.5, -3.1);
      bx(B, 4.4, 2.5, 2.4, "#4F8FD6", 2.6, 0.15, -4.5, 0, 0.08); bx(B, 4.6, 0.2, 2.6, "#F4F6F9", 2.6, 2.6, -4.5); bx(B, 4.45, 0.35, 2.45, "#F4F6F9", 2.6, 0.12, -4.5); bx(B, 1.4, 1.0, 0.1, "#FFFFFF", 1.6, 1.1, -3.3); pl(B, 1.2, 0.8, 0.04, "#FFE9A8", 1.6, 1.2, -3.24); bx(B, 1, 2, 0.1, "#FFFFFF", 3.7, 0.3, -3.29); ku(B, 0.06, "#39465C", 3.35, 1.25, -3.2); bx(B, 1.3, 0.28, 0.6, "#8E98A8", 3.7, 0, -3.0); bx(B, 0.8, 0.45, 0.6, "#D7DEE8", 1.0, 2.8, -4.4);
      /* ogrodzenie i drzewa */
      for (let k = -9; k < 10; k++) { bx(B, 0.1, 1.5, 0.1, "#8794A8", k * 1.1, 0, -7.2, 0, 0.02); } [0.45, 1.25].forEach((y) => bx(B, 21, 0.09, 0.06, "#A8B4C6", 0, y, -7.2, 0, 0.02)); [[-7.6, -8.6, 1.5, "#5FA867"], [-4.4, -9.4, 1.8, "#74BB72"], [-1, -8.8, 1.45, "#4F9A5C"], [1.9, -9.6, 1.9, "#69B36C"], [5, -8.8, 1.6, "#5FA867"], [7.8, -8.4, 1.4, "#80C47A"], [-9.4, -11.5, 2.2, "#4F9A5C"], [0.6, -12.5, 2.4, "#5FA867"], [6.6, -12.4, 2.4, "#4F9A5C"], [-5.2, -13, 2.5, "#69B36C"]].forEach((q) => drzewo(B, ...q));
      /* rzeczy na placu; miejsca pracy i przejscia sa wolne */
      paleta(B, -5.1, -1.5); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) bx(B, 0.4, 0.22, 1.0, r % 2 ? "#D9694B" : "#E27F5F", -5.52 + k * 0.42, 0.18 + r * 0.23, -1.5, 0, 0.03); beben(B, -5.1, 0, 0.8, "#FF8A2A"); beben(B, -5.0, 0, 5.6, "#2B2F3A"); beben(B, -3.3, 0, 6.3, "#FFC93C");
      for (let k = 0; k < 5; k++) lz(B, 0.19, 2.6, k % 2 ? "#FF9A4D" : "#F07F2E", -0.5, 0.2 + (k > 2 ? 0.34 : 0), 6.0 + (k > 2 ? (k - 3) * 0.4 + 0.2 : k * 0.4)); bus(B, 3.5, 0, 6.6, "#F7F8FB"); [[-4.6, 3.7], [1.4, 4.9], [4.9, -1.9], [5.2, 1.0], [-1.9, 5.0]].forEach(([x, z]) => pach(B, x, z)); paleta(B, -2.6, 9.8, 0.15); [0, 1].forEach((k) => bx(B, 0.95, 0.42, 0.6, "#E9E3D6", -2.75 + k * 0.3, 0.18 + k * 0.42, 9.8, 0.15, 0.14)); pach(B, 0.1, 9.5); pach(B, 1.6, 10.2); lz(B, 0.05, 1.5, "#FFC93C", 0.85, 0.55, 9.85, -0.43); bx(B, 1.0, 0.7, 1.2, "#7C8798", 5.2, 0, -0.5, 0, 0.1); bx(B, 1.06, 0.12, 1.26, "#5E6A7D", 5.2, 0.66, -0.5); ku(B, 0.75, "#D8B36A", -0.6, 0, -3.6, 1.3, 0.8, 0.9);
    } else {
      const po = ["", "#AEB6C2", "#D8AE82", "#EFE6D6"][i]; pl(Z, 13, 0.25, 24, po, 0, -0.25, 6.9);
      if (i === 1) {
        sciany(Z, "#E3E7EE", "#D3D9E3", "#8FA0B8"); for (let k = 0; k < 4; k++) pl(Z, 0.06, 0.01, 24, "#9DA6B4", -4.5 + k * 3, 0, 6.9); [[2.4, -1.7, 5.2, 0.12], [2.4, -4.8, 5.2, 0.12]].forEach(([x, z, w, d]) => pl(Z, w, 0.012, d, "#FFC93C", x, 0, z));
        /* brama, okna, bus na podnosniku */
        bx(B, 4.4, 4.2, 0.12, "#6E7E98", 2.5, 0, -4.95); for (let k = 0; k < 7; k++) bx(B, 4.1, 0.52, 0.08, k === 5 ? "#BFE6FA" : k % 2 ? "#C9D2DF" : "#D9E0EA", 2.5, 0.1 + k * 0.57, -4.86, 0, 0.03); [0.35, 4.75].forEach((x) => { bx(B, 0.32, 3.5, 0.4, "#E5434A", x, 0, -3.3); bx(B, 0.5, 0.12, 0.9, "#39465C", x, 0, -3.3); }); bx(B, 4.3, 0.16, 0.3, "#E5434A", 2.55, 1.0, -3.3); bus(B, 2.5, 1.05, -3.4, "#4F8FD6", 0.92);
        /* tablica z narzedziami i stol */
        bx(B, 3.2, 1.7, 0.1, "#D9A86C", -3.4, 2.3, -4.93); [["#E5434A", 0], ["#FFC93C", 0.5], ["#2F6FC0", 1], ["#39465C", 1.5], ["#35A05A", 2], ["#FF8A2A", 2.5]].forEach(([c, k], n) => { bx(B, 0.1, 0.7, 0.07, "#59657A", -4.7 + k, 2.6 + (n % 2) * 0.25, -4.84, 0, 0.02); bx(B, 0.3, 0.26, 0.12, c, -4.7 + k, 3.2 + (n % 2) * 0.25, -4.82, 0, 0.05); }); bx(B, 3.5, 0.16, 1.1, "#C98F55", -3.4, 1.0, -4.3); [-4.9, -1.9].forEach((x) => bx(B, 0.18, 1, 0.9, "#59657A", x, 0, -4.3)); bx(B, 1.1, 0.85, 0.85, "#E5434A", -2.7, 0.08, -4.3); [0.28, 0.52, 0.76].forEach((y) => bx(B, 0.7, 0.06, 0.05, "#FFFFFF", -2.7, y, -3.86, 0, 0.02)); bx(B, 0.42, 0.28, 0.4, "#39465C", -4.3, 1.16, -4.3); bx(B, 0.62, 0.32, 0.34, "#FFC93C", -3.3, 1.16, -4.2); cy(B, 0.12, 0.3, "#2F6FC0", -2.5, 1.16, -4.3);
        /* regal z lewej, opony, beczki, skrzynie z przodu */
        [-2.6, -0.2].forEach((z) => bx(B, 0.7, 3.2, 0.1, "#59657A", -5.4, 0, z)); [0.5, 1.4, 2.3, 3.1].forEach((y, k) => { bx(B, 0.74, 0.1, 2.5, "#8A98B0", -5.4, y, -1.4); if (k < 3) for (let j = 0; j < 3; j++) bx(B, 0.52, 0.5, 0.6, ["#E9A23B", "#4F8FD6", "#D9694B", "#7FB069"][(j + k) % 4], -5.4, y + 0.1, -2.2 + j * 0.8); }); for (let k = 0; k < 4; k++) ob(B, 0.38, 0.17, k % 2 ? "#262B36" : "#323846", -5.1, 0.17 + k * 0.32, 4.1, Math.PI / 2); ob(B, 0.38, 0.17, "#262B36", -4.0, 0.17, 4.6, Math.PI / 2);
        [["#2F6FC0", -5.0], ["#E5434A", -4.1]].forEach(([c, x]) => { cy(B, 0.42, 1.1, c, x, 0, 6.2, 18); [0.3, 0.75].forEach((y) => cy(B, 0.445, 0.07, "#FFFFFF", x, y, 6.2, 18)); }); bx(B, 1.5, 0.8, 1, "#D39A5C", -1.6, 0, 6.3); bx(B, 1.0, 0.6, 0.8, "#E2B071", -1.5, 0.8, 6.3, 0.2); beben(B, 0.6, 0, 6.3, "#FF8A2A"); bx(B, 1.5, 0.95, 0.9, "#E5434A", 3.0, 0.15, 6.2, -0.15, 0.08); [0.4, 0.65, 0.9].forEach((y) => bx(B, 1.1, 0.07, 0.05, "#FFFFFF", 2.95, y, 6.66, -0.15, 0.02)); pach(B, 4.9, 5.0); pl(Z, 5.6, 0.012, 0.12, "#FFC93C", 0, 0, 8.6); pl(Z, 5.6, 0.012, 0.12, "#FFC93C", 0, 0, 11.6); paleta(B, -1.3, 10, -0.1); [0, 1, 2].forEach((k) => ob(B, 0.4, 0.11, ["#FF8A2A", "#2B2F3A", "#FFC93C"][k], -1.3, 0.3 + k * 0.2, 10, Math.PI / 2)); bx(B, 0.9, 0.5, 0.5, "#FFC93C", 1.1, 0, 10, 0.25, 0.08); bx(B, 0.4, 0.09, 0.09, "#27313F", 1.1, 0.56, 10, 0.25, 0.03); mata(B); lz(B, 0.11, 13, "#E5434A", 0, 7.1, -4.8); lz(B, 0.08, 13, "#FFC93C", 0, 6.8, -4.85); bx(B, 3.6, 0.8, 0.08, "#2F6FC0", -3.2, 5.0, -4.93); [-1.1, -0.3, 0.6].forEach((k, n) => bx(B, [0.6, 0.9, 0.5][n], 0.14, 0.04, "#FFFFFF", -3.3 + k, 5.33, -4.87, 0, 0.02)); lampa(B, -3.4, 5.3, -3.6, "#39465C"); lampa(B, 0, 5.6, -3.2, "#39465C"); lampa(B, 3.4, 5.3, -3.6, "#39465C");
      }
      if (i === 2) {
        sciany(Z, "#F3E9DA", "#E8DCC9", "#7E9BB8"); for (let k = 0; k < 15; k++) pl(Z, 0.03, 0.008, 24, "#C2976B", -6 + k * 0.85, 0, 6.9); [-3.2, 0, 3.2].forEach((x) => okno(B, x, 2.7, 2.1, 1.7));
        [-3.2, 0, 3.2].forEach((x, k) => { bx(B, 2.3, 0.12, 1.15, "#E3AE6B", x, 0.95, -4.05); [-1.02, 1.02].forEach((q) => bx(B, 0.12, 0.95, 1, "#FFFFFF", x + q, 0, -4.05)); ekr(B, x - 0.2, 1.07, -4.15, ["#7FD3FF", "#8EE0B0", "#FFD98A"][k]); bx(B, 0.72, 0.04, 0.24, "#F4F6F9", x - 0.2, 1.07, -3.7, 0, 0.02); cy(B, 0.09, 0.2, ["#E5434A", "#FFC93C", "#2F6FC0"][k], x + 0.55, 1.07, -3.75, 12); bx(B, 0.4, 0.06, 0.5, "#FFFFFF", x + 0.8, 1.07, -4.2, 0.2, 0.01);
          /* krzeslo obrotowe */ cy(B, 0.36, 0.07, "#39465C", x, 0.02, -2.75, 5); cy(B, 0.05, 0.45, "#8E98A8", x, 0.05, -2.75, 8); bx(B, 0.66, 0.15, 0.6, "#3F6FB0", x, 0.5, -2.75, 0, 0.07); bx(B, 0.62, 0.72, 0.13, "#3F6FB0", x, 0.72, -2.48, 0, 0.06); });
        /* tablica z planem, drukarka, regal z segregatorami */
        bx(B, 0.1, 1.8, 3.0, "#FFFFFF", -5.88, 1.7, 1.0); pl(B, 0.04, 1.5, 2.7, "#EAF3FF", -5.81, 1.85, 1.0); [[2.9, 0.4, 1.4], [2.5, 1.2, 0.9], [2.1, 0.7, 1.8]].forEach(([y, z, d], k) => pl(B, 0.03, 0.2, d, ["#4F8FD6", "#FFC93C", "#35A05A"][k], -5.77, y, z)); bx(B, 0.72, 2.6, 2.3, "#E3C39A", -5.5, 0, -2.6); for (let y = 0; y < 3; y++) for (let k = 0; k < 9; k++) bx(B, 0.4, 0.58, 0.18, ["#E5434A", "#2F6FC0", "#FFC93C", "#35A05A", "#7A64C8"][(k * 2 + y) % 5], -5.28, 0.2 + y * 0.8, -3.5 + k * 0.22, 0, 0.02);
        bx(B, 1.2, 0.95, 0.9, "#EEF1F6", -4.9, 0, 4.6); bx(B, 1.24, 0.3, 0.94, "#55637B", -4.9, 0.95, 4.6); pl(B, 0.7, 0.03, 0.3, "#FFFFFF", -4.9, 1.26, 4.75); dodaj(Z, new T.CylinderGeometry(2.0, 2.0, 0.03, 36), "#C75F4A", mac(0.6, 0.015, 6.1)); dodaj(Z, new T.CylinderGeometry(1.7, 1.7, 0.035, 36), "#E08A6A", mac(0.6, 0.02, 6.1)); bx(B, 2.6, 0.45, 1, "#4E8C86", 0.6, 0.12, 6.5, 0, 0.14); bx(B, 2.6, 0.7, 0.35, "#5FA39C", 0.6, 0.35, 6.95, 0, 0.14); [-0.75, 1.95].forEach((x) => bx(B, 0.3, 0.7, 1.1, "#5FA39C", x, 0.1, 6.5, 0, 0.12)); bx(B, 0.5, 0.4, 0.2, "#FFC93C", 0.0, 0.55, 6.6, 0.2, 0.09); kwiat(B, -2.6, 6.3, 1.25); bx(B, 1.7, 0.12, 0.9, "#FFFFFF", 0.6, 0.42, 9.6, 0, 0.05); [[-0.1, 9.3], [1.3, 9.3], [-0.1, 9.9], [1.3, 9.9]].forEach(([x, z]) => bx(B, 0.1, 0.42, 0.1, "#C98F55", x, 0, z)); bx(B, 0.55, 0.05, 0.4, "#E5434A", 0.3, 0.54, 9.6, 0.3, 0.01); cy(B, 0.1, 0.18, "#4F8FD6", 1.05, 0.54, 9.5, 12); bx(B, 0.9, 0.42, 0.9, "#FFC93C", -1.6, 0, 9.9, 0.2, 0.18); bx(B, 0.9, 0.42, 0.9, "#4F8FD6", 2.8, 0, 9.9, -0.2, 0.18); kwiat(B, 4.6, 5.6, 1.5); kwiat(B, 5.3, -3.9, 1.35); kwiat(B, -5.3, 3.2, 1.0); mata(B); lampa(B, -1.6, 5.9, -3.4, "#E0A03A"); lampa(B, 1.6, 5.9, -3.4, "#E0A03A"); bx(B, 0.9, 0.9, 0.06, "#FFFFFF", 5.0, 3.2, -4.95); bx(B, 0.06, 0.32, 0.03, "#39465C", 5.0, 3.62, -4.9, 0, 0.01); bx(B, 0.24, 0.06, 0.03, "#39465C", 5.1, 3.62, -4.9, 0, 0.01);
      }
      if (i === 3) {
        sciany(Z, "#F8EFDC", "#EFE3CB", "#8FBFAE"); for (let x = 0; x < 13; x++) for (let z = 0; z < 23; z++) if ((x + z) % 2) pl(Z, 1, 0.008, 1, "#DDCDB4", -6 + x, 0, -4.6 + z); for (let k = 0; k < 14; k++) for (let r = 0; r < 2; r++) bx(B, 0.56, 0.42, 0.04, (k + r) % 2 ? "#FFFFFF" : "#CFE7DE", -5.4 + k * 0.6, 1.28 + r * 0.45, -4.95, 0, 0.02);
        /* blat, szafki, zlew, kuchenka */
        for (let k = 0; k < 5; k++) { bx(B, 1.56, 1.0, 1.0, "#5E9C8A", -4.9 + k * 1.6, 0, -4.4, 0, 0.04); bx(B, 0.5, 0.06, 0.06, "#FFFFFF", -4.9 + k * 1.6, 0.76, -3.87, 0, 0.02); } bx(B, 8.2, 0.14, 1.14, "#C98F55", -1.7, 1.0, -4.38); [-4.9, -3.3, 0, 1.5].forEach((x) => { bx(B, 1.45, 1.2, 0.6, "#5E9C8A", x, 3.0, -4.68); bx(B, 0.08, 0.4, 0.06, "#FFFFFF", x + 0.5, 3.12, -4.36, 0, 0.02); }); okno(B, -1.65, 2.75, 1.4, 1.5);
        bx(B, 1.3, 0.05, 0.8, "#D7DEE8", -1.65, 1.13, -4.35); bx(B, 1.0, 0.03, 0.55, "#9AA6B8", -1.65, 1.16, -4.35); cy(B, 0.05, 0.5, "#D7DEE8", -1.65, 1.14, -4.75, 8); bx(B, 0.09, 0.08, 0.4, "#D7DEE8", -1.65, 1.6, -4.6, 0, 0.03); bx(B, 1.05, 0.62, 0.65, "#F4F6F9", 0.1, 1.14, -4.5); pl(B, 0.62, 0.42, 0.03, "#27313F", -0.05, 1.24, -4.16); bx(B, 0.1, 0.1, 0.05, "#35A05A", 0.46, 1.52, -4.16, 0, 0.02); bx(B, 0.72, 0.9, 0.62, "#D93B40", -3.4, 1.14, -4.5, 0, 0.1); bx(B, 0.5, 0.36, 0.1, "#27313F", -3.4, 1.24, -4.17); cy(B, 0.09, 0.18, "#FFFFFF", -3.4, 1.2, -4.05, 12); cy(B, 0.18, 0.34, "#2F6FC0", -4.6, 1.14, -4.4, 14, 0.14); [0, 1, 2].forEach((k) => cy(B, 0.09, 0.2, ["#FFC93C", "#FFFFFF", "#E5434A"][k], -2.7 + k * 0.24, 1.14, -4.2, 12)); cy(B, 0.24, 0.12, "#FFFFFF", 1.5, 1.14, -4.3, 16, 0.32); [[1.4, "#E5434A"], [1.6, "#FFC93C"], [1.5, "#7FB069"]].forEach(([x, c], k) => ku(B, 0.12, c, x, 1.32, -4.35 + k * 0.1));
        bx(B, 1.55, 3.4, 1.3, "#EAF1F6", 4.2, 0, -4.2, 0, 0.12); bx(B, 1.45, 0.05, 0.04, "#AEBBCB", 4.2, 2.1, -3.54, 0, 0.01); [1.3, 2.4].forEach((y) => bx(B, 0.08, 0.6, 0.1, "#8E98A8", 3.65, y, -3.5, 0, 0.03)); [["#FFC93C", 4.3, 2.7], ["#E5434A", 4.6, 2.45], ["#4F8FD6", 4.35, 1.6]].forEach(([c, x, y]) => bx(B, 0.24, 0.26, 0.03, c, x, y, -3.53, 0.0, 0.01));
        /* stol, taborety, kubki */
        cy(B, 1.05, 0.12, "#E3AE6B", -1, 0.86, 1.6, 30); cy(B, 0.13, 0.86, "#FFFFFF", -1, 0, 1.6, 10); cy(B, 0.55, 0.07, "#FFFFFF", -1, 0, 1.6, 20); [0.75, 2.35, 3.95, 5.5].forEach((a) => { const x = -1 + Math.cos(a) * 1.62, z = 1.6 + Math.sin(a) * 1.62; cy(B, 0.31, 0.14, "#E5434A", x, 0.5, z, 18); cy(B, 0.06, 0.5, "#8E98A8", x, 0, z, 8); cy(B, 0.24, 0.05, "#8E98A8", x, 0, z, 14); }); [[-0.55, 1.4, "#FFFFFF"], [-1.55, 1.8, "#4F8FD6"], [-1.0, 2.1, "#FFC93C"]].forEach(([x, z, c]) => { cy(B, 0.12, 0.22, c, x, 0.98, z, 14); cy(B, 0.095, 0.01, "#6B4226", x, 1.2, z, 14); }); cy(B, 0.3, 0.04, "#FFFFFF", -1.05, 0.98, 1.45, 20); [0, 2.1, 4.2].forEach((a) => ob(B, 0.09, 0.05, "#D98A4A", -1.05 + Math.cos(a) * 0.14, 1.06, 1.45 + Math.sin(a) * 0.14, Math.PI / 2));
        /* przod: dystrybutor, kosze, stolik z krzeslami */
        bx(B, 0.6, 1.1, 0.6, "#F4F6F9", -5.2, 0, 4.2, 0, 0.08); cy(B, 0.25, 0.6, "#8CC6E8", -5.2, 1.1, 4.2, 16); [["#FFC93C", -5.0], ["#2F6FC0", -4.2], ["#35A05A", -3.4]].forEach(([c, x]) => { bx(B, 0.62, 0.9, 0.6, c, x, 0, 6.3, 0, 0.08); bx(B, 0.68, 0.14, 0.66, "#39465C", x, 0.88, 6.3); }); bx(B, 2.2, 0.12, 1.1, "#E3AE6B", 1.6, 0.8, 6.4); [[0.7, 6], [2.5, 6], [0.7, 6.8], [2.5, 6.8]].forEach(([x, z]) => bx(B, 0.12, 0.8, 0.12, "#FFFFFF", x, 0, z)); [1, 2.2].forEach((x) => { bx(B, 0.6, 0.12, 0.55, "#4F8FD6", x, 0.48, 5.3, 0, 0.05); cy(B, 0.06, 0.48, "#8E98A8", x, 0, 5.3, 8); }); cy(B, 0.11, 0.2, "#E5434A", 1.3, 0.92, 6.3, 12); bx(B, 0.7, 0.05, 0.5, "#D39A5C", 2.1, 0.92, 6.4, 0.2, 0.02); kwiat(B, 4.8, 5.6, 1.4); kwiat(B, -2.7, 10.2, 1.2); dodaj(Z, kostka(3.4, 0.04, 1.6, 0.02), "#5E9C8A", mac(0.9, 0.03, 9.8)); dodaj(Z, kostka(3.0, 0.05, 1.2, 0.02), "#CFE7DE", mac(0.9, 0.035, 9.8)); mata(B); lampa(B, -1, 5.6, -2.6, "#E5434A"); lampa(B, 2.2, 5.9, -3.2, "#E5434A"); bx(B, 0.1, 1.5, 1.6, "#3B5F4C", -5.88, 1.9, 0.2); bx(B, 0.06, 0.08, 1.0, "#FFFFFF", -5.8, 3.0, 0.2); bx(B, 0.06, 0.08, 0.7, "#FFFFFF", -5.8, 2.7, 0.1);
      }
    }
    G0.add(sklej(Z, false), sklej(B)); return G0;
  }
  /* ---------- ludzie ---------- */
  let glowTex = null;
  const glowT = () => glowTex || (glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, "rgba(220,250,255,1)"); q.addColorStop(0.35, "rgba(130,220,255,.7)"); q.addColorStop(1, "rgba(80,190,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })());
  const SK = ["#F0C09A", "#E2A982", "#C98E68", "#F5CDAA", "#B97B56"], TS = ["#F08A2C", "#3E7BD8", "#4FA36B", "#D9573A", "#7A64C8", "#2F9DB5", "#E0B32E"], HE = ["#FFD23C", "#F7F8FB", "#FF8A1F", "#4F8FD6"], WL = ["#4A342A", "#2A2928", "#8A5A34", "#C99A52", "#7B7F88"], SP = ["#2F4368", "#4A5468", "#5A4632", "#27313F"];
  function person(i) {
    const g = new T.Group(), col = TS[i % TS.length], skin = pick(SK), wl = WL[(i * 3) % WL.length], sp = SP[i % SP.length], piv = (x, y, z, f) => { const q = new T.Group(), B = bufor(); f(B); q.add(sklej(B)); q.position.set(x, y, z); g.add(q); return q; };
    const noga = (B) => { bx(B, 0.31, 0.72, 0.35, sp, 0, -0.68, 0, 0, 0.1); bx(B, 0.34, 0.2, 0.52, "#5B4330", 0, -0.82, 0.07, 0, 0.08); }, reka = (B) => { bx(B, 0.25, 0.68, 0.28, col, 0, -0.66, 0, 0, 0.1); ku(B, 0.15, skin, 0, -0.76, 0.02); };
    const legL = piv(-0.2, 0.82, 0, noga), legR = piv(0.2, 0.82, 0, noga);
    const body = piv(0, 0, 0, (B) => { bx(B, 0.84, 1.0, 0.52, col, 0, 0.76, 0, 0, 0.16); if (i % 3 !== 2) { const kz = i % 2 ? "#FFD84A" : "#FF9A3D"; [-0.25, 0.25].forEach((x) => bx(B, 0.32, 0.86, 0.56, kz, x, 0.84, 0, 0, 0.12)); [1.0, 1.3].forEach((y) => bx(B, 0.86, 0.09, 0.585, "#EEF4F7", 0, y, 0, 0, 0.02)); } else { bx(B, 0.5, 0.5, 0.05, sp, 0, 0.84, 0.25, 0, 0.04); [-0.2, 0.2].forEach((x) => bx(B, 0.09, 0.5, 0.05, sp, x, 1.24, 0.25, 0, 0.02)); } bx(B, 0.86, 0.12, 0.55, "#3A2C22", 0, 0.74, 0, 0, 0.03); bx(B, 0.16, 0.13, 0.05, "#FFC93C", 0, 0.735, 0.27, 0, 0.02); });
    const armL = piv(-0.55, 1.68, 0, reka), armR = piv(0.55, 1.68, 0, reka);
    const head = piv(0, 1.92, 0, (B) => {
      cy(B, 0.14, 0.2, skin, 0, -0.2, 0, 10); ku(B, 0.44, skin, 0, 0.28, 0, 1, 0.98, 0.95); [-0.43, 0.43].forEach((x) => ku(B, 0.1, skin, x, 0.24, 0)); ku(B, 0.085, skin, 0, 0.2, 0.43, 1, 0.9, 1);
      [-0.16, 0.16].forEach((x) => { ku(B, 0.095, "#FFFFFF", x, 0.32, 0.36, 1, 1.15, 0.6); ku(B, 0.055, "#22201F", x, 0.31, 0.41, 1, 1.15, 0.6); bx(B, 0.17, 0.045, 0.06, wl, x, 0.45, 0.4, 0, 0.02); });
      if (i % 4 === 2) { ku(B, 0.33, wl, 0, 0.03, 0.17, 1.05, 0.72, 0.9); bx(B, 0.18, 0.05, 0.04, "#8A3F34", 0, 0.05, 0.465, 0, 0.02); } else { bx(B, 0.2, 0.045, 0.05, "#9A4B3C", 0, 0.03, 0.385, 0, 0.02); if (i % 4 === 1) bx(B, 0.3, 0.075, 0.07, wl, 0, 0.1, 0.4, 0, 0.03); }
      if (i % 5 === 3) { [-0.16, 0.16].forEach((x) => ob(B, 0.12, 0.022, "#27313F", x, 0.32, 0.43)); bx(B, 0.1, 0.03, 0.03, "#27313F", 0, 0.32, 0.45, 0, 0.01); }
      if (i % 3 !== 1) { const h = HE[i % HE.length]; dodaj(B, new T.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), h, mac(0, 0.42, 0)); cy(B, 0.55, 0.06, h, 0, 0.4, 0.03, 22); bx(B, 0.5, 0.05, 0.24, h, 0, 0.4, 0.5, 0, 0.02); ob(B, 0.5, 0.025, "#FFFFFF", 0, 0.46, 0, Math.PI / 2); ku(B, 0.42, wl, 0, 0.3, -0.07, 1.03, 0.75, 0.95); }
      else if (i % 2) { dodaj(B, new T.SphereGeometry(0.48, 16, 9, 0, Math.PI * 2, 0, Math.PI / 2), wl, mac(0, 0.33, -0.04)); [[-0.2, 0.68, 0.2], [0.05, 0.75, 0.18], [0.25, 0.68, 0.15], [-0.05, 0.8, -0.08]].forEach(([x, y, z]) => ku(B, 0.17, wl, x, y, z)); }
      else { dodaj(B, new T.SphereGeometry(0.475, 16, 9, 0, Math.PI * 2, 0, Math.PI / 2), col, mac(0, 0.37, -0.02)); bx(B, 0.56, 0.05, 0.36, col, 0, 0.42, 0.48, 0, 0.02); ku(B, 0.42, wl, 0, 0.27, -0.08, 1.02, 0.72, 0.94); }
    });
    const ph = new T.Group(); ph.visible = false; ph.position.set(0, -0.82, 0.14); armR.add(ph); const pm = new T.Mesh(UB, SM); pm.scale.set(0.24, 0.38, 0.04); ph.add(pm); const pr = new T.Mesh(UB, SR); pr.scale.set(0.28, 0.42, 0.03); pr.position.z = -0.02; ph.add(pr);
    const gl = new T.Sprite(GM); gl.scale.set(1.5, 1.5, 1); gl.position.set(0, 1.2, 0.5); gl.visible = false; gl.renderOrder = 5; g.add(gl);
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

  /* kadr: cala szerokosc pokoju miesci sie na pionowym ekranie, a wysoka sciana i przod wypelniaja gore i dol */
  let KX = 0; const ustaw = () => { const a = Math.min(1.2, sw / sh); cam.fov = 40; KX = -0.15; const D = 5.35 / (Math.tan((cam.fov * Math.PI) / 360) * a), k = 0.6; cam.position.set(KX, 2.1 + D * Math.sin(k), 1.6 + D * Math.cos(k)); cam.lookAt(KX, 2.1, 1.6); };
  /* przyciemnione brzegi i delikatne linie jak na monitorze */
  const nakladka = () => { nak = document.createElement("canvas"); nak.width = Math.round(sw); nak.height = Math.round(sh); const g = nak.getContext("2d"), q = g.createRadialGradient(sw / 2, sh / 2, sh * 0.3, sw / 2, sh / 2, sh * 0.62); q.addColorStop(0, "rgba(8,12,30,0)"); q.addColorStop(1, "rgba(8,12,30,.38)"); g.fillStyle = q; g.fillRect(0, 0, sw, sh); g.fillStyle = "rgba(8,12,30,.055)"; for (let y = 0; y < sh; y += 3) g.fillRect(0, y, sw, 1); };

  /* ---------- sterowanie ---------- */
  const btnRect = (k) => { const bw = (S.W - 10 - 3 * 6) / 4; return [5 + k * (bw + 6), S.H - 66, bw, 58]; };
  const sel = (k) => { if (k === room || k < 0 || k > 3) return; room = k; flick = 0.32; hint = 0; try { api.buzz(10); } catch {} };
  const key = (e) => { if (/^[1-4]$/.test(e.key)) sel(+e.key - 1); };
  document.addEventListener("keydown", key); onRoomKey = key;

  return {
    get dbg() { return { P, room, slack, caught, sel, target, proj, get fs() { return fs; }, get t() { return t; }, set(o) { if (o.slack != null) slack = o.slack; if (o.t != null) t = o.t; if (o.fx != null) { fx = tx = o.fx; fy = ty = o.fy; } } }; },
    fit() { sw = 0; },
    stop() { dead = true; if (onRoomKey) document.removeEventListener("keydown", onRoomKey); onRoomKey = null; try { kon.forEach((g) => g.dispose()); [MV, SM, SR, GM, glowTex].forEach((q) => q && q.dispose()); if (sun) sun.shadow.dispose(); if (R) { R.dispose(); R.forceContextLoss(); } } catch {} kon = []; R = null; },
    tick(dt) {
      if (wait) { if (!T && !mem) { mem = 1; import("./vendor/three/three.module.min.js").then((m) => { if (dead) return; T = m; R = new T.WebGLRenderer({ antialias: true, powerPreference: "low-power", preserveDrawingBuffer: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; sc = new T.Scene(); cam = new T.PerspectiveCamera(46, 1, 1, 80); UB = geo(new T.BoxGeometry(1, 1, 1)); MV = new T.MeshLambertMaterial({ vertexColors: true }); SM = new T.MeshBasicMaterial({ color: "#E6FBFF" }); SR = new T.MeshBasicMaterial({ color: "#1C2331" }); GM = new T.SpriteMaterial({ map: glowT(), blending: T.AdditiveBlending, depthTest: false, transparent: true, opacity: 0.62 });
        sc.add(new T.HemisphereLight("#FFFDF7", "#A9A3B8", 1.75)); sun = new T.DirectionalLight("#FFE8C2", 2.1); sun.position.set(-7, 14, 9); sun.target.position.set(0, 0, 0.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 11, bottom: -11, near: 2, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3; sc.add(sun, sun.target);
        /* stala liczba swiatel telefonow: zmiana ich liczby w trakcie gry zacinalaby obraz */ LP = [0, 1, 2, 3].map(() => { const l = new T.PointLight("#8FE3FF", 0, 3.4, 1.6); sc.add(l); return l; }); tlo = ROOMS.map((q) => new T.Color(q.sky));
        rooms = [0, 1, 2, 3].map((i) => { const g = build(i); g.visible = false; sc.add(g); return g; }); P = Array.from({ length: 12 }, (_, i) => mk(i)); P.forEach((w) => sc.add(w.g)); wait = false; fx = tx = S.W / 2; fy = ty = S.H * 0.4; }).catch((e) => { console.warn("El Jefe 3D", e); mem = 2; }); } return; }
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
      if (sw !== S.W || sh !== h) { sw = S.W; sh = h; R.setSize(rw, rh, false); cam.aspect = sw / sh; ustaw(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); smug = [2, 4, 6].map((k) => { const c = document.createElement("canvas"); c.width = Math.round((sw * 1.5) / k); c.height = Math.round((sh * 1.5) / k); return c; }); nakladka(); fx = Math.min(Math.max(fx, 0), sw); }
      rooms.forEach((r, i) => (r.visible = i === room)); sc.background = tlo[room]; P.forEach((w) => pose(w, 0.016)); { let k = 0; P.forEach((w) => { if (w.room === room && w.st === "phone" && k < 4) { const l = LP[k++], a = w.g.rotation.y; l.intensity = 2.6; l.position.set(w.x + Math.sin(a) * 0.75, 1.75, w.z + Math.cos(a) * 0.75); } }); for (; k < 4; k++) LP[k].intensity = 0; }
      if (flick > 0) { cam.position.x = KX + Math.sin(now / 20) * 0.08 * (flick / 0.32); } else cam.position.x = KX; cam.updateMatrixWorld();
      R.render(sc, cam); const cv = R.domElement;
      /* gladkie rozmycie: obraz schodzi w dol po stopniu i wraca, w ramce zostaje ostry */
      { let z = cv; smug.concat(smug[1], smug[0]).forEach((c) => { const b = c.getContext("2d"); b.imageSmoothingEnabled = true; b.imageSmoothingQuality = "high"; b.drawImage(z, 0, 0, c.width, c.height); z = c; }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(z, 0, 0, sw, sh); }
      g.fillStyle = "rgba(14,22,48,.1)"; g.fillRect(0, 0, sw, sh); if (nak) g.drawImage(nak, 0, 0, sw, sh); if (!S.calm) { const y = (now / 26) % (sh + 90) - 90, q = g.createLinearGradient(0, y, 0, y + 90); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(0.5, "rgba(255,255,255,.05)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, y, sw, 90); }
      g.save(); g.beginPath(); g.rect(fx - fs / 2, fy - fs / 2, fs, fs); g.clip(); g.drawImage(cv, 0, 0, sw, sh); if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash * 0.7})`; g.fillRect(0, 0, sw, sh); } g.restore();
      /* ramka kamery */
      const x0 = fx - fs / 2, y0 = fy - fs / 2, c = 24, rr = 9, on = Math.floor(now / 500) % 2 === 0; g.lineCap = "round"; g.lineWidth = 1.6; g.strokeStyle = "rgba(255,255,255,.75)"; g.strokeRect(x0, y0, fs, fs); [["rgba(12,20,40,.55)", 8], [RED, 5]].forEach(([k, lw]) => { g.strokeStyle = k; g.lineWidth = lw; [[x0, y0, 1, 1], [x0 + fs, y0, -1, 1], [x0, y0 + fs, 1, -1], [x0 + fs, y0 + fs, -1, -1]].forEach(([x, y, a, bb]) => { g.beginPath(); g.moveTo(x + a * c, y); g.lineTo(x + a * rr, y); g.quadraticCurveTo(x, y, x, y + bb * rr); g.lineTo(x, y + bb * c); g.stroke(); }); }); g.lineCap = "butt";
      g.fillStyle = "rgba(12,20,40,.72)"; g.beginPath(); g.roundRect(x0 + 8, y0 + 8, 52, 20, 10); g.fill(); g.fillStyle = on ? RED : "rgba(229,32,46,.35)"; g.beginPath(); g.arc(x0 + 19, y0 + 18, 4.6, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = `800 12px ${F}`; g.textAlign = "left"; g.fillText("REC", x0 + 27, y0 + 22.3);
      const best = P.reduce((a, w) => (w.room === room && w.rec > (a ? a.rec : 0) ? w : a), null);
      if (best) { const k = Math.min(1, best.rec / need); g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(x0, y0 + fs + 5, fs, 9); g.fillStyle = RED; g.fillRect(x0 + 1.5, y0 + fs + 6.5, (fs - 3) * k, 6); }
      /* gorny pasek: pomieszczenie, zegar, luz; kazdy ma swoje miejsce */
      g.fillStyle = "rgba(12,20,40,.8)"; g.fillRect(0, 0, sw, 34); g.textBaseline = "middle"; g.fillStyle = "#fff"; g.font = `800 13px ${F}`; g.textAlign = "left"; g.fillText("CAM " + (room + 1) + " · " + ROOMS[room].n.toUpperCase(), 12, 18); g.textAlign = "center"; g.font = `800 13px ${F}`; g.fillText(mmss(t), sw * 0.52, 18);
      { const sk = slack / 100, x = sw - 92, k = sk > 0.7 ? "#FF4D57" : sk > 0.4 ? "#FFC93C" : "#4FD08A"; g.textAlign = "right"; g.fillStyle = "#D5DDEC"; g.font = `800 12px ${F}`; g.fillText("LUZ", x - 7, 18); g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.roundRect(x, 11, 80, 13, 6.5); g.fill(); if (sk > 0.01) { g.fillStyle = k; g.beginPath(); g.roundRect(x, 11, Math.max(13, 80 * sk), 13, 6.5); g.fill(); } } g.textBaseline = "alphabetic";
      pop.forEach((p) => { g.globalAlpha = Math.min(1, p.t); g.font = `800 14px ${F}`; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "rgba(10,12,24,.85)"; const yy = p.y - (2 - p.t) * 14; g.strokeText(p.s, Math.max(70, Math.min(sw - 70, p.x)), yy); g.fillStyle = p.c; g.fillText(p.s, Math.max(70, Math.min(sw - 70, p.x)), yy); g.globalAlpha = 1; });
      msg.slice(-1).forEach((m) => { g.fillStyle = "rgba(12,20,40,.85)"; g.fillRect(8, 42, sw - 16, 26); g.fillStyle = m.c; g.font = `700 12px ${F}`; g.textAlign = "center"; g.fillText(m.s, sw / 2, 59); });
      if (hint > 0) { g.globalAlpha = Math.min(1, hint); g.fillStyle = "rgba(12,20,40,.85)"; g.fillRect(14, sh - 78, sw - 28, 62); g.fillStyle = "#fff"; g.font = `700 13px ${F}`; g.textAlign = "center"; g.fillText("Prowadź kamerę palcem i wypatruj telefonów.", sw / 2, sh - 54); g.fillText("Przełączaj pomieszczenia 1–4 na dole.", sw / 2, sh - 34); g.globalAlpha = 1; }
      if (flick > 0) { g.fillStyle = `rgba(200,210,230,${0.55 * (flick / 0.32)})`; g.fillRect(0, 0, sw, sh); }
      /* przyciski pomieszczen */
      g.fillStyle = "#0B1428"; g.fillRect(0, S.H - 76, S.W, 76);
      for (let k = 0; k < 4; k++) { const [x, y, w2, h2] = btnRect(k), a = k === room, n = P.filter((w) => w.room === k).length, al = lastFlash[k] > 0 && Math.floor(now / 160) % 2 === 0; g.fillStyle = a ? "#FFC93C" : al ? "#8A1E2A" : "#22325A"; g.beginPath(); g.roundRect(x, y, w2, h2, 12); g.fill(); g.lineWidth = 2.4; g.strokeStyle = a ? "#fff" : "#3C4F80"; g.stroke(); g.fillStyle = a ? INK : "#fff"; g.textAlign = "center"; g.font = `800 17px ${F}`; g.fillText(String(k + 1), x + w2 / 2, y + 20); g.font = `700 12.5px ${F}`; g.fillText(ROOMS[k].n, x + w2 / 2, y + 36); g.font = `700 12px ${F}`; g.fillStyle = a ? "#4B3A00" : "#9FB0D6"; g.fillText(n + " os.", x + w2 / 2, y + 51); }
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

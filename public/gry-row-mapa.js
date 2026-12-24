// Swiatlowod na wsi: generator mapy (pola, lasy, rzeka, drogi, fabryki, budynki) i jej rysunek. Bez stanu gry.
export const GW = 36, GH = 56, TS = 22, M = 50; /* M: metrow na jedno pole */
export const T = { P: 0, U: 1, L: 2, R: 3, A: 4, F: 5, D: 6 };
/* koszt i trudnosc ulozenia kabla na jednym polu; rzeka i szosa wymagaja przewiertu (kreta), fabryka jest nie do przejscia */
export const KOSZT = [12, 26, 36, 0, 0, 0, 6], TRUD = [1, 2, 3, 6, 6, 0, 0.6], NAZ = ["Łąka", "Pole uprawne", "Las", "Rzeka", "Droga szybkiego ruchu", "Fabryka", "Droga polna"];
export const BORE = { 3: { n: "rzeka", base: 200, tile: 150 }, 4: { n: "droga", base: 200, tile: 110 } };
export const TYPY = {
  dom: { n: "Dom", u: 4, c: "#E8765A" },
  stodola: { n: "Stodoła", u: 1, c: "#B5452F" },
  gosp: { n: "Gospodarstwo", u: 6, c: "#C9573A" },
  szkola: { n: "Szkoła", u: 12, c: "#F2B632" },
  sklep: { n: "Sklep", u: 8, c: "#3E7BD8" }
};
const IMION = { dom: ["Dom Kowalskich", "Dom Nowaków", "Dom Zielińskich", "Dom Wójcików", "Dom Lisów", "Dom Mazurów"], stodola: ["Stodoła Pawła", "Stodoła Dąbrowskich", "Stodoła przy lesie", "Stara stodoła"], gosp: ["Gospodarstwo Bartków", "Gospodarstwo Kaczmarków", "Farma Olszewskich", "Gospodarstwo Jabłońskich"], szkola: ["Szkoła podstawowa", "Zespół szkół"], sklep: ["Sklep spożywczy", "Sklep wiejski", "Piekarnia"] };
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
export function gen(seed) {
  const r = rng((seed * 7919 + 17) % 2147483647 || 17), ri = (n) => Math.floor(r() * n), A = Array.from({ length: GH }, () => Array(GW).fill(0)), ok = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH;
  const set = (x, y, v, only) => { if (!ok(x, y)) return; if (only && !only.includes(A[y][x])) return; A[y][x] = v; };
  /* pola uprawne */
  for (let i = 0; i < 7; i++) { const x0 = 1 + ri(GW - 9), y0 = 1 + ri(GH - 8), w = 5 + ri(4), h = 4 + ri(3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) set(x0 + x, y0 + y, T.U, [T.P]); }
  /* lasy */
  for (let i = 0; i < 6; i++) { const cx = 2 + ri(GW - 4), cy = 2 + ri(GH - 4), rx = 3 + ri(3), ry = 3 + ri(4); for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) < 0.9 + (r() - 0.5) * 0.35) set(cx + x, cy + y, T.L, [T.P, T.U]); }
  /* drogi polne */
  for (let i = 0; i < 8; i++) { const hor = i % 2 === 0; let a = 3 + ri((hor ? GH : GW) - 6); const len = hor ? GW : GH; for (let k = 0; k < len; k++) { if (r() < 0.12) a += r() < 0.5 ? -1 : 1; a = Math.max(1, Math.min((hor ? GH : GW) - 2, a)); hor ? set(k, a, T.D, [T.P, T.U, T.L]) : set(a, k, T.D, [T.P, T.U, T.L]); } }
  /* fabryki */
  for (let i = 0, t = 0; i < 3 && t < 200; t++) { const x0 = 1 + ri(GW - 7), y0 = 1 + ri(GH - 6), w = 4 + ri(2), h = 3; let good = true; for (let y = -1; y <= h && good; y++) for (let x = -1; x <= w; x++) if (!ok(x0 + x, y0 + y) || A[y0 + y][x0 + x] !== T.P) { good = false; break; } if (!good) continue; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) A[y0 + y][x0 + x] = T.F; i++; }
  /* rzeka: kreta od gory do dolu, dwa pola szeroka */
  const ph = r() * 6, bx = GW * (0.28 + r() * 0.12); for (let y = 0; y < GH; y++) { const x = Math.round(bx + Math.sin(y * 0.17 + ph) * 4 + Math.sin(y * 0.05) * 3); for (let k = 0; k < 2; k++) set(x + k, y, T.R, [T.P, T.U, T.L, T.D]); }
  /* drogi szybkiego ruchu: pozioma i pionowa */
  const hy = Math.round(GH * (0.55 + r() * 0.12)), vx = Math.round(GW * (0.68 + r() * 0.1)); for (let x = 0; x < GW; x++) { const y = hy + Math.round(Math.sin(x * 0.2) * 1.5); for (let k = 0; k < 2; k++) set(x, y + k, T.A, [T.P, T.U, T.L, T.D, T.R]); } for (let y = 0; y < GH; y++) { const x = vx + Math.round(Math.sin(y * 0.12 + 1) * 1.5); for (let k = 0; k < 2; k++) set(x + k, y, T.A, [T.P, T.U, T.L, T.D, T.R]); }
  /* budynki: tylko na lace, z dala od rzeki, szosy i fabryk, w odstepach */
  const N = [], plan = ["dom", "dom", "dom", "dom", "dom", "gosp", "gosp", "gosp", "stodola", "stodola", "stodola", "stodola", "szkola", "sklep", "sklep", "dom"], used = {};
  const near = (x, y, rad, f) => { for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) if (ok(x + i, y + j) && f(A[y + j][x + i])) return true; return false; };
  plan.forEach((t) => { for (let k = 0; k < 600; k++) { const x = 2 + ri(GW - 4), y = 2 + ri(GH - 4); if (A[y][x] !== T.P) continue; if (near(x, y, 1, (v) => v === T.R || v === T.A || v === T.F)) continue; if (N.some((n) => Math.hypot(n.x - x, n.y - y) < 6)) continue; const L = IMION[t], nm = L[(used[t] = (used[t] || 0) + 1) % L.length]; N.push({ id: N.length, x, y, t, n: nm }); break; } });
  /* krowy przy gospodarstwach */
  const cows = []; N.filter((n) => n.t === "gosp").forEach((n) => { for (let k = 0, c = 0; k < 40 && c < 3; k++) { const x = n.x + ri(7) - 3, y = n.y + ri(7) - 3; if (ok(x, y) && A[y][x] === T.P && !N.some((q) => q.x === x && q.y === y)) { cows.push([x + 0.2 + r() * 0.6, y + 0.3 + r() * 0.4]); c++; } } });
  return { A, N, cows, seed };
}
const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 1000 / 1000;
/* teren rysowany raz do osobnego plotna: lekki styl low poly, plaskie kolory */
export function teren(map) {
  const c = document.createElement("canvas"); c.width = GW * TS; c.height = GH * TS; const g = c.getContext("2d"), A = map.A, at = (x, y) => (x >= 0 && y >= 0 && x < GW && y < GH ? A[y][x] : -1);
  const col = { 0: ["#C7E394", "#BEDC8A", "#CCE79B"], 1: ["#E3D58A", "#DCCB7C"], 2: ["#8DBF7A", "#85B872"], 3: ["#86CBEA", "#7CC2E4"], 4: ["#8A909C"], 5: ["#A5ABB8"], 6: ["#E2CC9E", "#DBC493"] };
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const t = A[y][x], L = col[t], h = hash(x, y); g.fillStyle = L[Math.floor(h * L.length) % L.length]; g.fillRect(x * TS, y * TS, TS + 0.5, TS + 0.5); }
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const t = A[y][x], px = x * TS, py = y * TS, h = hash(x + 5, y + 9);
    if (t === T.U) { g.strokeStyle = "rgba(160,130,50,.45)"; g.lineWidth = 1.4; const v = (hash(Math.floor(x / 4), Math.floor(y / 4)) > 0.5); for (let k = 3; k < TS; k += 5) { g.beginPath(); if (v) { g.moveTo(px + k, py + 1); g.lineTo(px + k, py + TS - 1); } else { g.moveTo(px + 1, py + k); g.lineTo(px + TS - 1, py + k); } g.stroke(); } }
    if (t === T.L) { const n = h > 0.35 ? 2 : 1; for (let i = 0; i < n; i++) { const tx = px + 5 + hash(x + i, y) * (TS - 10), ty = py + 8 + hash(x, y + i) * (TS - 12); g.fillStyle = "rgba(30,60,30,.25)"; g.beginPath(); g.ellipse(tx + 2, ty + 7, 6, 2.4, 0, 0, 7); g.fill(); g.fillStyle = "#3F8250"; g.beginPath(); g.moveTo(tx, ty - 11); g.lineTo(tx + 7, ty + 6); g.lineTo(tx - 7, ty + 6); g.closePath(); g.fill(); g.fillStyle = "#53A062"; g.beginPath(); g.moveTo(tx, ty - 11); g.lineTo(tx + 7, ty + 6); g.lineTo(tx + 1, ty + 6); g.closePath(); g.fill(); } }
    if (t === T.R) { g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1.4; if (h > 0.4) { g.beginPath(); g.moveTo(px + 3, py + 8); g.quadraticCurveTo(px + 9, py + 4, px + 15, py + 8); g.stroke(); } if (at(x - 1, y) !== T.R) { g.fillStyle = "rgba(240,235,200,.7)"; g.fillRect(px, py, 2.5, TS); } if (at(x + 1, y) !== T.R) { g.fillStyle = "rgba(240,235,200,.7)"; g.fillRect(px + TS - 2.5, py, 2.5, TS); } }
    if (t === T.A) { const hor = at(x - 1, y) === T.A || at(x + 1, y) === T.A, edge = hor ? at(x, y - 1) !== T.A : at(x - 1, y) !== T.A, edge2 = hor ? at(x, y + 1) !== T.A : at(x + 1, y) !== T.A; g.fillStyle = "#F4F4F4"; if (hor) { if (edge) g.fillRect(px, py + 1.5, TS, 1.6); if (edge2) g.fillRect(px, py + TS - 3, TS, 1.6); if (at(x, y - 1) === T.A && at(x, y + 1) !== T.A) { g.fillStyle = "#F2C94C"; g.fillRect(px + 2, py + TS - 1, 8, 2); } } else { if (edge) g.fillRect(px + 1.5, py, 1.6, TS); if (edge2) g.fillRect(px + TS - 3, py, 1.6, TS); } if (hor && at(x, y + 1) === T.A) { g.fillStyle = "#F2C94C"; g.fillRect(px + 2, py + TS - 1, 8, 2); } if (!hor && at(x + 1, y) === T.A) { g.fillStyle = "#F2C94C"; g.fillRect(px + TS - 1, py + 2, 2, 8); } }
    if (t === T.D) { g.fillStyle = "rgba(150,110,60,.18)"; if (h > 0.5) g.fillRect(px + 4 + h * 6, py + 5, 4, 3); }
    if (t === T.F && at(x, y - 1) !== T.F) { /* hale z dachami */ }
  }
  /* fabryki: jedna bryla na grupe pol */
  const seen = new Set(); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (A[y][x] === T.F && !seen.has(x + "," + y)) { let w = 0, h = 0; while (at(x + w, y) === T.F) w++; while (at(x, y + h) === T.F) h++; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) seen.add(x + i + "," + (y + j)); const px = x * TS, py = y * TS, W = w * TS, H = h * TS; g.fillStyle = "rgba(30,40,60,.25)"; g.fillRect(px + 4, py + 6, W, H); g.fillStyle = "#C3C8D3"; g.fillRect(px + 2, py + 2, W - 4, H - 4); g.fillStyle = "#9097A6"; g.fillRect(px + 2, py + H * 0.55, W - 4, H * 0.45 - 2); g.fillStyle = "#D8DCE5"; for (let i = 0; i < w - 1; i++) { g.beginPath(); g.moveTo(px + 4 + i * TS, py + H * 0.55); g.lineTo(px + 4 + i * TS + TS / 2, py + 6); g.lineTo(px + 4 + (i + 1) * TS - 2, py + H * 0.55); g.closePath(); g.fill(); } g.fillStyle = "#6F7686"; g.fillRect(px + W - 14, py - 8, 9, 20); g.fillStyle = "#E85D4A"; g.fillRect(px + W - 14, py - 8, 9, 4); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.arc(px + W - 8, py - 12, 5, 0, 7); g.arc(px + W - 3, py - 18, 4, 0, 7); g.fill(); g.fillStyle = "#5B6273"; g.font = "800 10px sans-serif"; g.textAlign = "center"; g.fillText("FABRYKA", px + W / 2 - 4, py + H - 8); }
  /* krowy */
  map.cows.forEach(([cx, cy]) => { const x = cx * TS, y = cy * TS; g.fillStyle = "#fff"; g.fillRect(x - 5, y - 3, 10, 6); g.fillStyle = "#3A3A44"; g.fillRect(x - 3, y - 3, 4, 3); g.fillRect(x + 1, y, 3, 3); g.fillStyle = "#fff"; g.fillRect(x + 4, y - 4, 4, 4); g.fillStyle = "#3A3A44"; g.fillRect(x + 4, y - 4, 4, 2); g.fillRect(x - 4, y + 3, 1.6, 3); g.fillRect(x + 2, y + 3, 1.6, 3); });
  return c;
}
/* budynek rysowany w jednym polu, srodek w (x, y) */
export function dom(g, t, x, y, z = 1) {
  g.save(); g.translate(x, y); g.scale(z, z); const sh = () => { g.fillStyle = "rgba(30,40,60,.25)"; g.beginPath(); g.ellipse(2, 10, 15, 5, 0, 0, 7); g.fill(); }; sh(); g.lineJoin = "round"; g.lineWidth = 2; g.strokeStyle = "#2C2836";
  const box = (x0, y0, w, h, c) => { g.fillStyle = c; g.fillRect(x0, y0, w, h); g.strokeRect(x0, y0, w, h); }, roof = (x0, y0, w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x0 - 2, y0 + h); g.lineTo(x0 + w / 2, y0); g.lineTo(x0 + w + 2, y0 + h); g.closePath(); g.fill(); g.stroke(); };
  if (t === "dom") { box(-10, -3, 20, 13, "#F6EBD9"); roof(-10, -15, 20, 12, "#E8765A"); box(-2.5, 3, 5, 7, "#7A5B3E"); box(4, 0, 4, 4, "#9FD3F2"); }
  else if (t === "stodola") { box(-12, -4, 24, 14, "#B5452F"); roof(-12, -14, 24, 10, "#7A2E20"); g.strokeStyle = "#F6EBD9"; g.lineWidth = 1.6; g.strokeRect(-5, 1, 10, 9); g.beginPath(); g.moveTo(-5, 1); g.lineTo(5, 10); g.moveTo(5, 1); g.lineTo(-5, 10); g.stroke(); }
  else if (t === "gosp") { box(-14, -2, 17, 12, "#C9573A"); roof(-14, -12, 17, 10, "#8A3A28"); box(5, -10, 7, 20, "#C9CED8"); g.fillStyle = "#8F96A5"; g.beginPath(); g.arc(8.5, -10, 3.5, Math.PI, 0); g.fill(); g.stroke(); box(-8, 3, 6, 7, "#F6EBD9"); }
  else if (t === "szkola") { box(-15, -6, 30, 16, "#F2D56B"); roof(-15, -14, 30, 8, "#C9573A"); box(-3, 1, 6, 9, "#7A5B3E"); box(-12, -2, 5, 5, "#9FD3F2"); box(7, -2, 5, 5, "#9FD3F2"); g.strokeStyle = "#2C2836"; g.beginPath(); g.moveTo(0, -14); g.lineTo(0, -22); g.stroke(); g.fillStyle = "#E5202E"; g.fillRect(0, -22, 7, 4); }
  else { box(-13, -5, 26, 15, "#F6EBD9"); g.fillStyle = "#3E7BD8"; g.beginPath(); g.moveTo(-15, -5); g.lineTo(15, -5); g.lineTo(12, -11); g.lineTo(-12, -11); g.closePath(); g.fill(); g.stroke(); box(-4, 1, 8, 9, "#9FD3F2"); }
  g.restore();
}

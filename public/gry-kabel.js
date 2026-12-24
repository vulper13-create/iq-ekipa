// Kabel koltun: szpule i studzienki polaczone cienkim czarnym kablem; trzeba tak je poprzesuwac, zeby nic sie nie krzyzowalo.
import { ustaw } from "./gry-ust.js?v=177";
import { K, rr, line, tx, spool, manhole, confetti, burst, pops, ci, R, ri, mix } from "./gry-rys.js?v=177";
const hit = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), u = o(a, b, c), v = o(a, b, d), w = o(c, d, a), z = o(c, d, b); if (u * v >= 0 || w * z >= 0) return null; const t = w / (w - z); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
const near = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
/* teren z gory: piasek, wykop z pomaranczowa rura, trawa */
function ground(g, W, H) {
  g.fillStyle = "#E3B778"; g.fillRect(0, 0, W, H); g.fillStyle = "#7DB457"; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 26); for (let i = 8; i >= 0; i--) g.quadraticCurveTo((i + 0.5) * (W / 8), i % 2 ? 44 : 18, i * (W / 8), 30); g.fill(); g.beginPath(); g.moveTo(0, H); g.lineTo(W, H); g.lineTo(W, H - 24); for (let i = 8; i >= 0; i--) g.quadraticCurveTo((i + 0.5) * (W / 8), H - (i % 2 ? 42 : 14), i * (W / 8), H - 26); g.fill();
  let s = 7; const q = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 90; i++) { const x = q() * W, y = 44 + q() * (H - 90); g.fillStyle = q() > 0.5 ? "rgba(150,98,44,.35)" : "rgba(255,236,196,.55)"; g.beginPath(); g.ellipse(x, y, 1.5 + q() * 4, 1 + q() * 2, 0, 0, 7); g.fill(); }
}
export const opts = null;
const U = ustaw("iqKabelUst", { ste: "cia" }, [["ste", "Sterowanie", [["cia", "Przeciąganie"], ["dwa", "Dwa dotknięcia"]], null, { cia: "Złap szpulę albo studzienkę i przeciągnij palcem.", dwa: "Dotknij szpuli albo studzienki, a potem miejsca, w które ma trafić." }]]); export const settings = U.settings;
export function make(S, api) {
  let lv = 0, N = [], E = [], X = [], sel = -1, win = 0, conf = [], pop = [], bg = null; const M = 30, dirty = () => { X = []; const bad = new Set(); for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const [a, b] = E[i], [c, d] = E[j]; if (a === c || a === d || b === c || b === d) continue; const p = hit(N[a].p, N[b].p, N[c].p, N[d].p); if (p) { X.push(p); bad.add(i); bad.add(j); } } E.forEach((e, i) => { e.bad = bad.has(i); }); };
  /* najpierw uklad bez skrzyzowan, potem mieszanie: zawsze da sie rozplatac */
  function level() {
    lv++; const n = Math.min(16, 5 + lv), P = []; let tr = 0; while (P.length < n && tr++ < 4000) { const p = [M + R() * (S.W - 2 * M), M + 20 + R() * (S.H - 2 * M - 40)]; if (P.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 62 - n)) P.push(p); } const C = [], m = P.length, ok = (i, j) => C.every(([a, b]) => a === i || a === j || b === i || b === j || !hit(P[i], P[j], P[a], P[b])) && P.every((p, k) => k === i || k === j || near(p, P[i], P[j]) > 16), deg = Array(m).fill(0), all = []; for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) all.push([i, j, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1])]); all.sort((a, b) => a[2] - b[2]);
    /* spojny kabel (kazda studzienka ma polaczenie), potem kilka obejsc */
    const root = P.map((_, i) => i), f = (i) => (root[i] === i ? i : (root[i] = f(root[i]))); all.forEach(([i, j]) => { if (f(i) !== f(j) && ok(i, j)) { root[f(i)] = f(j); C.push([i, j]); deg[i]++; deg[j]++; } }); let ex = Math.round(m * 0.55) + Math.min(4, lv - 1); mix(all.slice(0, m * 3)).forEach(([i, j]) => { if (ex > 0 && deg[i] < 4 && deg[j] < 4 && !C.some(([a, b]) => a === i && b === j) && ok(i, j)) { C.push([i, j]); deg[i]++; deg[j]++; ex--; } });
    E = C.map(([a, b]) => Object.assign([a, b], { bad: false })); const big = mix(P.map((_, i) => i)).slice(0, m > 9 ? 3 : 2); tr = 0; do { const o = mix(P.map((_, i) => i)), cx = S.W / 2, cy = S.H / 2; N = P.map((_, i) => { const k = o.indexOf(i), a = (k / m) * 6.283 + 0.3; return { p: [cx + Math.cos(a) * (cx - M - 6), cy + Math.sin(a) * (cy - M - 26)], big: big.includes(i), t: "S" + (i + 1), r: big.includes(i) ? 25 : 20 }; }); dirty(); } while (X.length < 2 + Math.min(8, lv) && tr++ < 40); if (!X.length && lv < 40) { lv--; return level(); }
    S.time = 20 + m * 6; S.note = ""; win = 0; sel = -1;
  }
  const clampP = (n) => { n.p[0] = Math.max(M - 4, Math.min(S.W - M + 4, n.p[0])); n.p[1] = Math.max(M, Math.min(S.H - M - 4, n.p[1])); }; level(); let dx = 0, dy = 0, dwa = false;
  return {
    get dbg() { return { lv, N, E, X, dirty }; }, fit() { N.forEach(clampP); bg = null; dirty(); },
    tick(dt) { if (win > 0) { win -= dt; if (win <= 0) level(); return; } S.time -= dt; if (S.time <= 0) { S.time = 0; api.end("Czas minął na poziomie " + lv); } },
    down(x, y) { if (win > 0) return; const s0 = sel; dwa = false; let b = 1e9; sel = -1; N.forEach((n, i) => { const d = Math.hypot(n.p[0] - x, n.p[1] - y); if (d < n.r + 20 && d < b) { b = d; sel = i; } }); if (U().ste === "dwa") { if (sel < 0 && s0 >= 0) { sel = s0; dx = dy = 0; this.move(x, y); } else { dwa = sel !== s0; if (!dwa) sel = -1; } return; } if (sel >= 0) { dx = N[sel].p[0] - x; dy = N[sel].p[1] - y; } },
    move(x, y) { if (sel < 0 || win > 0 || dwa) return; N[sel].p = [x + dx, y + dy]; clampP(N[sel]); dirty(); },
    up() { if (sel < 0 || dwa) return; sel = -1; dirty(); if (!X.length && win <= 0) { const b = Math.round(N.length * 10 + S.time * 3); S.score += b; pop.push({ x: S.W / 2, y: S.H / 2 - 40, s: "Rozplątane! +" + b, z: 25, c: "#FFE07A", t: 1.5 }); conf = S.calm ? [] : burst(S.W / 2, S.H / 2, 46); win = 1.5; api.buzz([40, 30, 90]); } },
    draw(g, t) {
      if (!bg || bg.H !== S.H) { bg = document.createElement("canvas"); bg.width = S.W * 2; bg.height = S.H * 2; bg.H = S.H; const b = bg.getContext("2d"); b.scale(2, 2); ground(b, S.W, S.H); } g.drawImage(bg, 0, 0, S.W, S.H);
      E.forEach((e) => { const a = N[e[0]].p, b = N[e[1]].p; line(g, [[a[0] + 2, a[1] + 4], [b[0] + 2, b[1] + 4]], "rgba(70,38,10,.28)", 3.4); }); E.forEach((e) => { const a = N[e[0]].p, b = N[e[1]].p; line(g, [a, b], win > 0 ? "#15935B" : "#0B0910", 2.8); if (win > 0 && !S.calm) { const u = (t / 500 + e[0] * 0.17) % 1; ci(g, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 3.4, "#D8FF9A", 0); } });
      if (win <= 0) X.forEach((p) => ci(g, p[0], p[1], 4.6, "#E5202E", 1.8)); N.map((n, i) => [n, i]).sort((a, b) => a[0].p[1] - b[0].p[1]).forEach(([n, i]) => (n.big ? spool(g, n.p[0], n.p[1], n.r + (i === sel ? 3 : 0), i === sel) : manhole(g, n.p[0], n.p[1], n.r + (i === sel ? 3 : 0), n.t, i === sel)));
      rr(g, 8, 8, 78, 26, 13, "#FFF9EC", 2.4); tx(g, "Poziom " + lv, 47, 21.5, 12.5); if (X.length) { const s = "Skrzyżowania: " + X.length; rr(g, S.W - 128, 8, 120, 26, 13, "#FFF9EC", 2.4); tx(g, s, S.W - 68, 21.5, 12, "#B4232E"); } conf = confetti(g, conf, 0.016); pop = pops(g, pop, 0.016);
    }
  };
}
export function cover(g, W, H) { g.fillStyle = "#E3B778"; g.fillRect(0, 0, W, H); g.fillStyle = "#7DB457"; g.fillRect(0, 0, W, 22); const P = [[34, 52], [130, 44], [40, 116], [126, 112], [84, 82]]; [[0, 3], [1, 2], [0, 4], [1, 4], [2, 3]].forEach(([a, b]) => line(g, [P[a], P[b]], "#0B0910", 2.4)); spool(g, 34, 46, 25); spool(g, 128, 108, 25); manhole(g, 130, 44, 17, "S2"); manhole(g, 38, 116, 17, "S4"); manhole(g, 84, 80, 16, "S3"); }

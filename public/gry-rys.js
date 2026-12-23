// Wspolne rysunki do gier szkoleniowych: gruby ciemny kontur, plaskie kolory, jeden cien.
export const K = "#140a1c", F = "'Plus Jakarta Sans',system-ui,sans-serif", TAU = Math.PI * 2;
export const rr = (g, x, y, w, h, r, f, s = 2.6) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.lineWidth = s; g.strokeStyle = K; g.lineJoin = "round"; g.stroke(); } };
export const ci = (g, x, y, r, f, s = 2.6, q = 1) => { g.beginPath(); g.ellipse(x, y, r, r * q, 0, 0, TAU); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.lineWidth = s; g.strokeStyle = K; g.stroke(); } };
export const poly = (g, P, f, s = 2.6, open) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (!open) g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.lineWidth = s; g.strokeStyle = K; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
export const line = (g, P, c, w) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.stroke(); };
export const tx = (g, t, x, y, z, c = K, o = 0, al = "center") => { g.font = `800 ${z}px ${F}`; g.textAlign = al; g.textBaseline = "middle"; if (o) { g.lineWidth = o; g.strokeStyle = K; g.lineJoin = "round"; g.strokeText(t, x, y); } g.fillStyle = c; g.fillText(t, x, y); };
export const shade = (g, x, y, rx, ry, a = 0.25) => { g.fillStyle = `rgba(20,10,28,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
/* wielka szpula kabla, widok lekko z gory: dwie drewniane tarcze i nawiniety czarny kabel */
export function spool(g, x, y, r, on) {
  shade(g, x + r * 0.2, y + r * 0.72, r * 1.12, r * 0.42); const h = r * 0.62; ci(g, x, y + h * 0.75, r, "#9C6430", 2.6, 0.62); g.beginPath(); g.ellipse(x, y + h * 0.62, r * 0.76, r * 0.47, 0, 0, Math.PI); g.lineTo(x - r * 0.76, y); g.ellipse(x, y, r * 0.76, r * 0.47, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = "#1C1924"; g.fill(); g.lineWidth = 2.4; g.strokeStyle = K; g.stroke();
  for (let i = 1; i < 5; i++) { g.beginPath(); g.ellipse(x, y + (h * 0.62 * i) / 5, r * 0.76, r * 0.47, 0, 0.12, Math.PI - 0.12); g.lineWidth = 1.2; g.strokeStyle = "#5A5470"; g.stroke(); }
  ci(g, x, y, r, on ? "#FFD36B" : "#D9A060", 2.8, 0.62); g.save(); g.beginPath(); g.ellipse(x, y, r - 2, (r - 2) * 0.62, 0, 0, TAU); g.clip(); for (let i = -3; i <= 3; i++) line(g, [[x + i * r * 0.28, y - r], [x + i * r * 0.28, y + r]], "rgba(110,62,22,.5)", 1.4); g.restore(); ci(g, x, y, r * 0.62, null, 1.4, 0.62); ci(g, x, y, r * 0.2, "#4A3220", 2.2, 0.62); for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 + 0.3; ci(g, x + Math.cos(a) * r * 0.81, y + Math.sin(a) * r * 0.5, 1.7, "#EDE6DA", 1.1); }
}
/* studzienka rewizyjna: betonowy pierscien i zeliwny wlaz z wzorem */
export function manhole(g, x, y, r, t, on) {
  shade(g, x + 3, y + 5, r * 1.08, r * 0.92, 0.28); ci(g, x, y, r, on ? "#FFD36B" : "#C9CCD2", 2.8, 0.9); ci(g, x, y, r * 0.76, "#4E5566", 2.4, 0.9); g.save(); g.beginPath(); g.ellipse(x, y, r * 0.68, r * 0.61, 0, 0, TAU); g.clip(); for (let i = -4; i <= 4; i++) { line(g, [[x + i * r * 0.2 - r, y - r], [x + i * r * 0.2 + r, y + r]], "#39404F", 1.5); line(g, [[x + i * r * 0.2 + r, y - r], [x + i * r * 0.2 - r, y + r]], "#6C7488", 1.2); } g.restore(); rr(g, x - r * 0.4, y - r * 0.24, r * 0.8, r * 0.48, r * 0.16, "#2C3240", 1.6); tx(g, t, x, y + 0.5, r * 0.4, "#FFE9A8");
}
export function confetti(g, L, dt) { const C = ["#FFC21E", "#E5202E", "#15935B", "#2A78F0", "#fff"]; L.forEach((p) => { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.t * p.r); g.fillStyle = C[p.c]; g.fillRect(-4, -2.5, 8, 5); g.restore(); }); return L.filter((p) => p.t > 0); }
export const burst = (x, y, n = 26) => Array.from({ length: n }, (_, i) => ({ x, y, vx: (Math.random() - 0.5) * 320, vy: -120 - Math.random() * 230, t: 0.9 + Math.random() * 0.6, r: 6 + Math.random() * 8, c: i % 5 }));
/* napisy punktow, ktore ulatuja w gore */
export const pops = (g, L, dt) => { L.forEach((p) => { p.t -= dt; p.y -= 38 * dt; g.globalAlpha = Math.max(0, Math.min(1, p.t * 2)); tx(g, p.s, p.x, p.y, p.z || 18, p.c, 4); g.globalAlpha = 1; }); return L.filter((p) => p.t > 0); };
export const R = Math.random, ri = (n) => Math.floor(Math.random() * n), pick = (L) => L[ri(L.length)], mix = (L) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

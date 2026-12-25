// ARM: okno robot w stylu Tiny Rails. Trzy bardzo szerokie paski (kopanie, kabel, zasypywanie): ludzie i maszyny stoja, a tlo przesuwa sie wraz z postepem.
import { T, TYPY } from "./gry-row-mapa.js?v=244";
const CELL = 56, DH = 80, Y0 = 36;
const hs = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 1000 / 1000;
function koparka(g, x, t, ruch) {
  const sw = ruch ? Math.sin(t * 4) : 0, a1 = -0.75 + sw * 0.16, a2 = 0.95 - sw * 0.3;
  g.save(); g.translate(x, Y0); g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(0, 1, 26, 3, 0, 0, 7); g.fill();
  g.fillStyle = "#3E4452"; g.beginPath(); g.roundRect(-20, -7, 40, 7, 3.5); g.fill(); g.fillStyle = "#59617A"; for (let i = -16; i <= 16; i += 8) { g.beginPath(); g.arc(i, -3.5, 2, 0, 7); g.fill(); }
  g.fillStyle = "#F2B632"; g.fillRect(-16, -19, 30, 13); g.fillStyle = "#D99A1A"; g.fillRect(-16, -9, 30, 3); g.fillStyle = "#EFD58A"; g.fillRect(-5, -28, 17, 12); g.fillStyle = "#8FCBEF"; g.fillRect(-3, -26, 13, 8); g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(-3, -26, 5, 8);
  g.translate(12, -15); g.rotate(a1); g.fillStyle = "#E3A424"; g.fillRect(0, -2.5, 24, 5); g.translate(24, 0); g.rotate(a2); g.fillRect(0, -2, 17, 4); g.translate(17, 0); g.rotate(0.9 - sw * 0.5); g.fillStyle = "#4C5568"; g.beginPath(); g.moveTo(0, -3); g.lineTo(9, 0); g.lineTo(6, 7); g.lineTo(-2, 5); g.closePath(); g.fill(); g.restore();
}
function robotnik(g, x, t, ruch, kind, i = 0) {
  const sw = ruch ? Math.sin(t * 5 + i) : Math.sin(t * 1.3 + i) * 0.25; g.save(); g.translate(x, Y0); g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(0, 1, 7, 2, 0, 0, 7); g.fill();
  g.fillStyle = "#2F3A5A"; g.fillRect(-3.5, -9, 3, 9); g.fillRect(0.5, -9, 3, 9); g.fillStyle = "#1F2638"; g.fillRect(-4, -1.5, 4, 1.5); g.fillRect(0.5, -1.5, 4, 1.5);
  g.fillStyle = "#FF8A1F"; g.fillRect(-4.5, -19, 9, 11); g.fillStyle = "#DDE3EA"; g.fillRect(-4.5, -15, 9, 1.4); g.fillStyle = "#F0C09A"; g.beginPath(); g.arc(0, -22.5, 3.8, 0, 7); g.fill(); g.fillStyle = "#FFC21E"; g.beginPath(); g.arc(0, -23.5, 4.3, Math.PI, 0); g.fill(); g.fillRect(-5, -23.6, 10, 1.4);
  g.strokeStyle = "#FF8A1F"; g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath(); g.moveTo(2, -17); g.lineTo(8 + sw * 3, -11 + Math.abs(sw) * 2); g.stroke();
  if (kind === "lopata") { g.strokeStyle = "#8A5A2B"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(8 + sw * 3, -11); g.lineTo(13 + sw * 6, -1); g.stroke(); g.fillStyle = "#9AA2B2"; g.beginPath(); g.moveTo(12 + sw * 6, -2); g.lineTo(17 + sw * 6, -2); g.lineTo(15 + sw * 6, 3); g.closePath(); g.fill(); }
  g.restore();
}
function szpula(g, x, t, ruch) { g.save(); g.translate(x, Y0 - 11); g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(0, 12, 12, 2.4, 0, 0, 7); g.fill(); g.fillStyle = "#7A5B3E"; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); g.fillStyle = "#18C1B5"; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); g.fillStyle = "#0E8F86"; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1; const a = ruch ? t * 3 : 0; g.beginPath(); g.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); g.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); g.stroke(); g.fillStyle = "#5C4430"; g.fillRect(-1.5, 10, 3, 2); g.restore(); }
function ladowarka(g, x, t, ruch) { const sw = ruch ? Math.sin(t * 4) : 0; g.save(); g.translate(x, Y0); g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(0, 1, 20, 3, 0, 0, 7); g.fill(); g.fillStyle = "#F2B632"; g.fillRect(-14, -17, 28, 10); g.fillStyle = "#EFD58A"; g.fillRect(-4, -26, 13, 10); g.fillStyle = "#8FCBEF"; g.fillRect(-2, -24, 9, 6); g.fillStyle = "#2B303C"; [-8, 8].forEach((w) => { g.beginPath(); g.arc(w, -5, 6, 0, 7); g.fill(); g.fillStyle = "#6D7587"; g.beginPath(); g.arc(w, -5, 2.4, 0, 7); g.fill(); g.fillStyle = "#2B303C"; }); g.translate(14, -10); g.rotate(-0.2 + sw * 0.25); g.fillStyle = "#4C5568"; g.beginPath(); g.moveTo(0, -3); g.lineTo(12, -4); g.lineTo(10, 7); g.lineTo(0, 5); g.closePath(); g.fill(); g.restore(); }
function drzewko(g, x, s, c) { g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(x + 2, Y0, 8 * s, 2, 0, 0, 7); g.fill(); g.fillStyle = "#6B4A2B"; g.fillRect(x - 1.2 * s, Y0 - 7 * s, 2.4 * s, 7 * s); const cs = ["#2F7D3A", "#3E9447", "#53AD57"]; for (let i = 0; i < 3; i++) { g.fillStyle = cs[i]; g.beginPath(); g.moveTo(x - (9 - i * 2) * s, Y0 - (6 + i * 9) * s); g.lineTo(x, Y0 - (18 + i * 9) * s); g.lineTo(x + (9 - i * 2) * s, Y0 - (6 + i * 9) * s); g.closePath(); g.fill(); } }
/* jeden pasek: kind 0 kopanie, 1 kabel, 2 zasypywanie */
function pasek(g, W, kind, q, A, cx, t, ruch, nazwa) {
  const n = q.p.length, world = (n - 1) * CELL, FX = W * 0.56, cam = cx * world, sx = (wx) => wx - cam + FX;
  const sky = g.createLinearGradient(0, 0, 0, Y0); sky.addColorStop(0, "#7FC4F2"); sky.addColorStop(1, "#DCF1FF"); g.fillStyle = sky; g.fillRect(0, 0, W, Y0 + 2);
  g.fillStyle = "#B7DDB0"; g.beginPath(); g.moveTo(0, Y0); for (let x = 0; x <= W; x += 10) g.lineTo(x, Y0 - 9 - 6 * Math.sin((x + cam * 0.25) / 38) - 4 * Math.sin((x + cam * 0.25) / 15)); g.lineTo(W, Y0); g.closePath(); g.fill();
  g.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 5; i++) { const x = ((i * 190 - cam * 0.12 - t * 4) % (W + 120) + (W + 120)) % (W + 120) - 60; g.beginPath(); g.ellipse(x, 8 + (i % 3) * 5, 22, 5, 0, 0, 7); g.ellipse(x + 12, 5 + (i % 3) * 5, 14, 5, 0, 0, 7); g.fill(); }
  const dig = q.d * world, cab = q.k * world, fil = q.f * world, c0 = Math.max(-5, Math.floor((cam - FX) / CELL) - 1), c1 = Math.min(n + 4, Math.ceil((cam + W - FX) / CELL) + 1), trees = [];
  for (let i = c0; i <= c1; i++) {
    const [cx2, cy2] = q.p[Math.max(0, Math.min(n - 1, i))], tt = A[cy2][cx2], x0 = sx(i * CELL - CELL / 2), w = CELL + 0.6; const top = tt === T.R ? "#4F9FD6" : tt === T.A ? "#6E7480" : tt === T.D ? "#D9C08F" : tt === T.U ? "#C9A94A" : "#6DAE45";
    const sub = g.createLinearGradient(0, Y0, 0, DH); sub.addColorStop(0, "#8A6240"); sub.addColorStop(1, "#5E4129"); g.fillStyle = sub; g.fillRect(x0, Y0, w, DH - Y0);
    if (tt === T.R) { g.fillStyle = "#5FB1E0"; g.fillRect(x0, Y0 - 3, w, 17); g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(x0 + 6, Y0 + 3, 12, 1.4); g.fillRect(x0 + 30, Y0 + 8, 14, 1.4); } else { g.fillStyle = top; g.fillRect(x0, Y0, w, tt === T.A ? 5 : 6); if (tt === T.A) { g.fillStyle = "#F4F4F4"; g.fillRect(x0 + 6, Y0 + 2, 16, 1.2); g.fillRect(x0 + 34, Y0 + 2, 16, 1.2); } if (tt === T.U) { g.strokeStyle = "#E7CF6A"; g.lineWidth = 1.2; for (let k = 2; k < CELL; k += 4) { g.beginPath(); g.moveTo(x0 + k, Y0); g.lineTo(x0 + k + 0.8, Y0 - 5 - 2 * hs(i + k, cy2)); g.stroke(); } } }
    g.fillStyle = "rgba(0,0,0,.14)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x0 + hs(i, k) * CELL, Y0 + 10 + hs(k, i) * 30, 1.2 + hs(i + k, 3) * 1.4, 0, 7); g.fill(); }
    if (tt === T.L) for (let k = 0; k < 2; k++) trees.push([x0 + 12 + k * 28 + hs(i, k) * 8, 0.75 + hs(k, i) * 0.4]);
    if (tt === T.P && hs(i, 7) < 0.25) trees.push([x0 + 28, 0.6]);
  }
  trees.forEach(([x, s]) => drzewko(g, x, s));
  const bore = (i) => { const pp = q.p[Math.max(0, Math.min(n - 1, i))], tt = A[pp[1]][pp[0]]; return tt === T.R || tt === T.A; };
  /* row: otwarty miedzy zasypanym a wykopanym; przewierty to ciemna rura gleboko pod ziemia */
  for (let i = c0; i <= c1; i++) {
    const a = i * CELL - CELL / 2, b = a + CELL;
    if (bore(i)) { if (Math.max(a, 0) < dig) { g.strokeStyle = "#7C3AED"; g.lineWidth = 3; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(sx(a), Y0 + 36); g.lineTo(sx(Math.min(b, dig)), Y0 + 36); g.stroke(); g.setLineDash([]); } continue; }
    const l = Math.max(a, fil), r = Math.min(b, dig); if (r > l) { g.fillStyle = "#33210F"; g.fillRect(sx(l), Y0, sx(r) - sx(l), 24); g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(sx(l), Y0 + 20, sx(r) - sx(l), 4); g.fillStyle = "#6B4A2B"; for (let k = Math.ceil(l / 36) * 36; k < r; k += 36) { g.beginPath(); g.ellipse(sx(k), Y0, 9, 4.5, 0, Math.PI, 0); g.fill(); } }
    if (a < fil) { const r2 = Math.min(b, fil); g.fillStyle = "rgba(160,120,80,.55)"; g.fillRect(sx(a), Y0, sx(r2) - sx(a), 24); }
  }
  /* kabel: w rowie wyrazny, zasypany przygaszony */
  g.lineCap = "round"; const cy = Y0 + 17; if (cab > 0) { const xs = Math.max(-5, sx(0)), xe = Math.min(W + 5, sx(cab)), xf = sx(Math.min(fil, cab)); if (xe > xs) { g.strokeStyle = "rgba(24,193,181,.35)"; g.lineWidth = 2; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(xs, cy); g.lineTo(Math.min(xe, xf), cy); g.stroke(); g.setLineDash([]); const s2 = Math.max(xs, xf); if (xe > s2) { g.strokeStyle = "#1B2A3A"; g.lineWidth = 4; g.beginPath(); g.moveTo(s2, cy); g.lineTo(xe, cy); g.stroke(); g.strokeStyle = "#18C1B5"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(s2, cy); g.lineTo(xe, cy); g.stroke(); } } }
  /* maszyny i ludzie stoja w miejscu */
  const fx = FX, dp = kind === 0 ? (q.d < 1) : kind === 1 ? q.k < 1 : q.f < 1;
  if (kind === 0) { koparka(g, fx - 34, t, ruch); robotnik(g, fx + 2, t, false, "", 1); robotnik(g, fx - 74, t, false, "", 2); }
  else if (kind === 1) { szpula(g, fx - 44, t, ruch); robotnik(g, fx - 16, t, ruch, "", 1); robotnik(g, fx + 8, t, ruch, "", 2); g.fillStyle = "#FF8A1F"; g.beginPath(); g.moveTo(fx + 34, Y0); g.lineTo(fx + 37, Y0 - 9); g.lineTo(fx + 40, Y0); g.fill(); }
  else { ladowarka(g, fx - 28, t, ruch); robotnik(g, fx + 8, t, ruch, "lopata", 1); robotnik(g, fx - 66, t, false, "", 3); }
  g.fillStyle = "rgba(20,33,61,.78)"; g.beginPath(); g.roundRect(6, 4, 128, 13, 6.5); g.fill(); g.fillStyle = "#fff"; g.font = "800 9px sans-serif"; g.textBaseline = "middle"; g.textAlign = "left"; g.fillText(`${nazwa}  ${Math.round(cx * 100)}%`, 12, 10.5);
}
export function roboty(host, game, el, F, zamknij) {
  const root = el("div", `position:absolute;inset:0;z-index:30;background:rgba(14,26,58,.94);display:flex;flex-direction:column;gap:6px;box-sizing:border-box;padding:max(8px,env(safe-area-inset-top)) 10px max(8px,env(safe-area-inset-bottom));pointer-events:auto;touch-action:manipulation;font-family:${F}`);
  const head = el("div", "flex:none;display:flex;align-items:center;gap:8px;height:34px"), tit = el("div", "flex:1;min-width:0;color:#fff;font:800 15px/1.2 " + F + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis"), bt = (t, f) => { const b = el("button", `flex:none;min-width:40px;height:34px;border:2px solid #fff;border-radius:11px;background:#FFC93C;color:#14213D;font:800 14px ${F};padding:0 10px`, t); b.type = "button"; b.addEventListener("click", f); return b; };
  let si = 0, die = false; const prev = bt("◀", () => { si--; }), next = bt("▶", () => { si++; }), x = bt("Zamknij", () => { die = true; root.remove(); zamknij && zamknij(); }); head.append(prev, next, tit, x);
  const cs = [], gs = [], names = ["Kopanie", "Kładzenie kabla", "Zasypywanie"]; const cur = [0, 0, 0], last = [0, 0, 0], mv = [0, 0, 0];
  for (let i = 0; i < 3; i++) { const w = el("div", "flex:1;min-height:0;position:relative;border-radius:12px;overflow:hidden;border:2px solid #fff"), c = el("canvas", "position:absolute;inset:0;width:100%;height:100%;display:block"); w.append(c); cs.push(c); gs.push(c.getContext("2d")); root.append(...(i ? [w] : [head, w])); }
  const info = el("div", "flex:none;color:#C9D6F5;font:700 12px/1.3 " + F + ";min-height:16px"); root.append(info); host.append(root);
  let t0 = performance.now(), prevT = t0, tm = 0; const loop = (now) => {
    if (die || !root.isConnected) return; const dt = Math.min(0.05, (now - prevT) / 1000); prevT = now; tm += dt; const G = game(), L = G.s.segs.map((q, i) => [q, i]).filter(([q]) => q.st === "b"); si = L.length ? (si + L.length * 10) % L.length : 0;
    if (!L.length) { tit.textContent = "Brak trwających robót. Zatwierdź nową trasę."; info.textContent = ""; } else {
      const [q] = L[si], N = G.N; tit.textContent = `${N[q.a].n} → ${N[q.b].n}  (${si + 1}/${L.length})`; prev.style.visibility = next.style.visibility = L.length > 1 ? "visible" : "hidden"; info.textContent = `${(q.p.length - 1) * 50} m trasy  ·  materiał: ${q.mt === "ok" ? "na miejscu" : q.mt === "go" ? "w drodze z magazynu" : "czeka w magazynie"}${q.dm ? "  ·  AWARIA" : ""}`;
      const tg = [q.d, q.k, q.f];
      for (let i = 0; i < 3; i++) { const c = cs[i], r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); if (r.width < 10) continue; const pw = Math.round(r.width * dpr), ph = Math.round(r.height * dpr); if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; } const sc = ph / DH; if (tg[i] > last[i] + 1e-5) mv[i] = tm; last[i] = tg[i]; cur[i] += (tg[i] - cur[i]) * Math.min(1, dt * 2.5); const g = gs[i]; g.setTransform(sc, 0, 0, sc, 0, 0); g.clearRect(0, 0, pw / sc, DH); pasek(g, pw / sc, i, q, G.A, cur[i], tm, tm - mv[i] < 1.2 && q.mt === "ok", names[i]); }
    }
    requestAnimationFrame(loop);
  }; requestAnimationFrame(loop);
  return { close() { die = true; root.remove(); } };
}

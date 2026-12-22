// Wybor godziny: tarcza zegara (godzina, potem minuty) i rozwijana lista co 15 minut.
const F = "'Plus Jakarta Sans',sans-serif", p2 = (n) => ("0" + n).slice(-2), txt = (m) => Math.floor(m / 60) + ":" + p2(m % 60), NS = "http://www.w3.org/2000/svg";
const el = (t, css, x) => { const e = document.createElement(t); e.style.cssText = css; if (x != null) e.textContent = x; return e; };
const sv = (t, a, x) => { const e = document.createElementNS(NS, t); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (x != null) e.textContent = x; return e; };
/* val: minuty od polnocy albo null */
function clock(title, val, cb) {
  const old = document.getElementById("iqToast"); if (old) old.style.display = "none";
  let v = val == null ? 420 : val, st = "h"; const S = window.IQ.L.sheet(title, "Przesuń wskazówkę albo dotknij liczby", null); S.x.textContent = "Anuluj";
  const top = el("div", "display:flex;justify-content:center;align-items:center;gap:6px;flex:none"), B = () => el("button", `border:0;border-radius:14px;min-width:84px;height:64px;font:800 38px ${F};color:#14213D;cursor:pointer`), H = B(), M = B(); H.setAttribute("aria-label", "Ustaw godzinę"); M.setAttribute("aria-label", "Ustaw minuty"); top.append(H, el("b", `font:800 36px ${F};color:#14213D`, ":"), M);
  const svg = sv("svg", { viewBox: "0 0 280 280", role: "application", "aria-label": "Tarcza zegara" }); svg.style.cssText = "width:min(100%,300px);align-self:center;touch-action:none;flex:none;cursor:pointer;user-select:none;-webkit-user-select:none";
  const at = (i, n, r) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return [140 + Math.cos(a) * r, 140 + Math.sin(a) * r]; };
  const draw = () => {
    const h = Math.floor(v / 60), m = v % 60, isH = st === "h"; H.textContent = String(h); M.textContent = p2(m); H.style.background = isH ? "#FFC93C" : "#E3E8F2"; M.style.background = isH ? "#E3E8F2" : "#FFC93C"; H.setAttribute("aria-pressed", String(isH)); M.setAttribute("aria-pressed", String(!isH));
    const inn = isH && (h === 0 || h > 12), r = isH ? (inn ? 72 : 112) : 112, q = isH ? at(h % 12, 12, r) : at(m, 60, r); svg.replaceChildren(sv("circle", { cx: 140, cy: 140, r: 136, fill: "#EEF1F7" }), sv("path", { d: `M140 140L${q[0]} ${q[1]}`, stroke: "#14213D", "stroke-width": 3 }), sv("circle", { cx: 140, cy: 140, r: 5, fill: "#14213D" }), sv("circle", { cx: q[0], cy: q[1], r: 20, fill: "#14213D" }));
    const T = (s, p, on, z) => svg.append(sv("text", { x: p[0], y: p[1], "text-anchor": "middle", "dominant-baseline": "central", "font-family": "Plus Jakarta Sans,sans-serif", "font-weight": 800, "font-size": z, fill: on ? "#fff" : "#14213D" }, s));
    if (isH) for (let i = 0; i < 12; i++) { const a = i || 12, b = i ? i + 12 : 0; T(String(a), at(i, 12, 112), h === a, 18); T(b ? String(b) : "0", at(i, 12, 72), h === b, 14); } else for (let i = 0; i < 12; i++) T(p2(i * 5), at(i, 12, 112), m === i * 5, 17);
  };
  const set = (e) => { const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 280 - 140, y = (e.clientY - b.top) / b.height * 280 - 140, a = (Math.atan2(y, x) / (2 * Math.PI) + 1.25) % 1; if (st === "h") { const i = Math.round(a * 12) % 12, inn = Math.hypot(x, y) < 92; v = (inn ? (i ? i + 12 : 0) : i || 12) * 60 + v % 60; } else v = Math.floor(v / 60) * 60 + (Math.round(a * 12) % 12) * 5; draw(); };
  let dn = false; svg.addEventListener("pointerdown", (e) => { dn = true; try { svg.setPointerCapture(e.pointerId); } catch {} set(e); }); svg.addEventListener("pointermove", (e) => { if (dn) set(e); }); svg.addEventListener("pointerup", () => { if (dn && st === "h") { st = "m"; setTimeout(draw, 160); } dn = false; }); svg.addEventListener("pointercancel", () => { dn = false; });
  H.addEventListener("click", () => { st = "h"; draw(); }); M.addEventListener("click", () => { st = "m"; draw(); });
  const now = el("button", `border:0;border-radius:14px;min-height:48px;background:#E3E8F2;color:#14213D;font:800 14px ${F};flex:1;cursor:pointer`, "Teraz"), ok = el("button", `border:0;border-radius:14px;min-height:48px;background:#FFC93C;color:#14213D;font:800 15px ${F};flex:2;cursor:pointer`, "Ustaw"), R = el("div", "display:flex;gap:8px;flex:none"); R.append(now, ok);
  now.addEventListener("click", () => { const d = new Date(); v = Math.min(1435, Math.round((d.getHours() * 60 + d.getMinutes()) / 5) * 5); draw(); }); ok.addEventListener("click", () => { cb(txt(v)); S.close(true); }); S.b.append(top, svg, R); draw();
}
/* from: gdy podane (lista "Do"), pokazuje tylko pozniejsze godziny i ile to razem */
function list(title, val, cb, from) {
  const S = window.IQ.L.sheet(title, from == null ? "Dotknij godziny" : "Obok widać, ile to razem", null); S.x.textContent = "Anuluj"; let cur = null, d0 = 1e9; const aim = val == null ? (from == null ? 420 : from + 480) : val;
  for (let m = from == null ? 0 : from + 15; m < 1440 && (from == null || m - from <= 1080); m += 15) { const on = m === val, b = el("button", `flex:none;border:0;border-radius:12px;min-height:46px;padding:0 16px;background:${on ? "#14213D" : m % 60 ? "#fff" : "#F2F5FA"};color:${on ? "#fff" : "#14213D"};display:flex;align-items:center;justify-content:space-between;font:${m % 60 ? 600 : 800} 17px ${F};cursor:pointer`); b.append(el("span", "", txt(m))); if (from != null) b.append(el("span", "font-size:13px;opacity:.8", txt(m - from) + " h")); if (on) b.setAttribute("aria-current", "true"); b.addEventListener("click", () => { cb(txt(m)); S.close(true); }); S.b.append(b); if (Math.abs(m - aim) < d0) { d0 = Math.abs(m - aim); cur = b; } }
  S.b.style.gap = "2px"; if (!cur) S.b.append(el("div", `font:600 14px ${F};color:#4A5568;padding:12px`, "Najpierw ustaw wcześniejszą godzinę „Od”.")); else cur.scrollIntoView({ block: "center" });
}
/* przeniesienie wpisu godzin na inny dzien */
function move(day, e, done) {
  const IQ = window.IQ, S = IQ.L.sheet("Przenieś wpis", e.s + " · " + txt(e.f) + "–" + txt(e.t), null), i = el("input", `box-sizing:border-box;width:100%;height:52px;border:2px solid #C9D2E3;border-radius:14px;padding:0 12px;font:700 17px ${F};color:#14213D;background:#fff`), ok = el("button", `border:0;border-radius:14px;min-height:50px;background:#FFC93C;color:#14213D;font:800 15px ${F};cursor:pointer`, "Przenieś"); S.x.textContent = "Anuluj";
  i.type = "date"; i.value = day; i.max = IQ.TODAY; i.setAttribute("aria-label", "Nowy dzień"); ok.addEventListener("click", () => { if (!IQ.okD(i.value) || i.value > IQ.TODAY) return IQ.toast("Wybierz dziś albo wcześniejszy dzień."); if (IQ.move(day, e.id, i.value)) IQ.toast("Przeniesiono na: " + IQ.dl(i.value)); S.close(true); done(); }); S.b.append(i, ok);
}
window.IQ.tp = { clock, list, move };

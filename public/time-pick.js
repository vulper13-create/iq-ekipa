// Wybor godziny: zegar i listy (co pol godziny), pigulki co pol godziny albo wpisanie.
const F = "'Plus Jakarta Sans',sans-serif", p2 = (n) => ("0" + n).slice(-2), txt = (m) => Math.floor(m / 60) + ":" + p2(m % 60), NS = "http://www.w3.org/2000/svg";
const el = (t, css, x) => { const e = document.createElement(t); e.style.cssText = css; if (x != null) e.textContent = x; return e; };
const sv = (t, a, x) => { const e = document.createElementNS(NS, t); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); if (x != null) e.textContent = x; return e; };
/* sposoby wyboru na ekranie "Dodaj godziny": w kafelku, przelaczane strzalkami; wybor zostaje w telefonie */
const WAY = [["zegar", "Zegar"], ["lista", "Lista"], ["pigulki", "Pigułki"], ["wpisz", "Wpisz"]], P = { m: "zegar", act: "f", all: false, sc: {}, self: null };
try { const v = localStorage.getItem("iqTpMode"); if (WAY.some((w) => w[0] === v)) P.m = v; } catch {}
let host = null, sw = null, inF = null, inT = null, C = null;
const field = () => (P.act === "f" ? inF : inT), sml = (t, on, go) => { const b = el("button", `border:0;border-radius:12px;min-height:40px;padding:0 10px;background:${on ? "#FFC93C" : "#E3E8F2"};color:#14213D;font:800 12.5px ${F};cursor:pointer`, t); b.setAttribute("aria-pressed", String(!!on)); b.addEventListener("click", go); return b; };
const look = () => { const two = P.m === "zegar" || P.m === "pigulki"; [[inF, "f"], [inT, "t"]].forEach(([i, k]) => { i.readOnly = P.m !== "wpisz"; i.style.borderColor = two && P.act === k ? "#FFC93C" : "#C9D2E3"; i.style.background = two && P.act === k ? "#FFF6DA" : "#fff"; i.style.cursor = P.m === "wpisz" ? "text" : "pointer"; }); };
const draw = () => { host.replaceChildren(); host.style.marginTop = P.m === "wpisz" ? "0" : "10px"; look(); ({ zegar: clock, lista: list, pigulki: pills })[P.m]?.(); };
function clock() {
  const val = P.act === "f" ? C.f : C.t; let v = val == null ? (P.act === "f" ? 420 : 900) : Math.min(1410, val - (val % 30)), hf = v % 60 >= 30 ? 30 : 0; v = Math.floor(v / 60) * 60 + hf;
  const W = el("div", "display:flex;align-items:center;justify-content:center;gap:14px"), svg = sv("svg", { viewBox: "0 0 280 280", role: "application", "aria-label": "Tarcza zegara" }), side = el("div", "display:flex;flex-direction:column;gap:6px;width:88px"); svg.style.cssText = "width:min(64%,206px);touch-action:none;flex:none;cursor:pointer;user-select:none;-webkit-user-select:none";
  const at = (i, n, r) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return [140 + Math.cos(a) * r, 140 + Math.sin(a) * r]; };
  const face = () => {
    const h = Math.floor(v / 60), inn = h === 0 || h > 12, q = at(h % 12, 12, inn ? 72 : 112); svg.replaceChildren(sv("circle", { cx: 140, cy: 140, r: 136, fill: "#EEF1F7" }), sv("path", { d: `M140 140L${q[0]} ${q[1]}`, stroke: "#14213D", "stroke-width": 3 }), sv("circle", { cx: 140, cy: 140, r: 5, fill: "#14213D" }), sv("circle", { cx: q[0], cy: q[1], r: 21, fill: "#14213D" }));
    const T = (s, p, on, z) => svg.append(sv("text", { x: p[0], y: p[1], "text-anchor": "middle", "dominant-baseline": "central", "font-family": "Plus Jakarta Sans,sans-serif", "font-weight": 800, "font-size": z, fill: on ? "#fff" : "#14213D" }, s));
    for (let i = 0; i < 12; i++) { const a = i || 12, b = i ? i + 12 : 0; T(String(a), at(i, 12, 112), h === a, 21); T(String(b), at(i, 12, 72), h === b, 17); }
  };
  /* dotknij godzine, a potem przesun palec w gore (:00) albo w dol (:30). Okrazanie tarczy zmienia godzine */
  let h0 = null, y0 = 0, x0 = 0, minMode = false; const hint = el("div", `font:600 11.5px/1.3 ${F};color:#4A5568;text-align:center;margin-top:6px`, "Dotknij godzinę. Przesuń palec w górę: :00, w dół: :30."), lbl = el("div", `font:800 12.5px ${F};color:#14213D;text-align:center`, "");
  const hour = (e) => { const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 280 - 140, y = (e.clientY - b.top) / b.height * 280 - 140, a = (Math.atan2(y, x) / (2 * Math.PI) + 1.25) % 1; const i = Math.round(a * 12) % 12, inn = Math.hypot(x, y) < 92; return inn ? (i ? i + 12 : 0) : i || 12; };
  const put = () => { v = h0 * 60 + hf; field().value = txt(v); lbl.textContent = txt(v); face(); };
  const set = (e) => { if (minMode) { const dy = e.clientY - y0; hf = dy > 0 ? 30 : 0; put(); return; } const dx = e.clientX - x0, dy = e.clientY - y0; if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx) * 1.2) { minMode = true; hf = dy > 0 ? 30 : 0; put(); return; } h0 = hour(e); put(); };
  let dn = false; svg.addEventListener("pointerdown", (e) => { dn = true; minMode = false; x0 = e.clientX; y0 = e.clientY; try { svg.setPointerCapture(e.pointerId); } catch {} h0 = hour(e); put(); }); svg.addEventListener("pointermove", (e) => { if (dn) set(e); });
  svg.addEventListener("pointerup", () => { if (!dn) return; dn = false; const k = P.act; if (k === "f") P.act = "t"; C.set(k, txt(v)); }); svg.addEventListener("pointercancel", () => { if (dn) { dn = false; C.set(P.act, txt(v)); } });
  side.append(sml("Od", P.act === "f", () => { P.act = "f"; draw(); }), sml("Do", P.act === "t", () => { P.act = "t"; draw(); }), sml(hf ? "Minuty: 30" : "Minuty: 00", !!hf, () => { hf = hf ? 0 : 30; v = Math.floor(v / 60) * 60 + hf; field().value = txt(v); C.set(P.act, txt(v)); }), sml("Teraz", false, () => { const d = new Date(); C.set(P.act, txt(Math.min(1410, Math.round((d.getHours() * 60 + d.getMinutes()) / 30) * 30))); })); W.append(svg, side); host.append(W, hint); h0 = Math.floor(v / 60); lbl.textContent = txt(v); face();
}
/* dwie krotkie listy, kazda pod swoim polem */
function list() {
  const R = el("div", "display:flex;gap:8px"); host.append(R); [["f", C.f, "Od"], ["t", C.t, "Do"]].forEach(([k, val, n]) => {
    const L = el("div", "flex:1;min-width:0;height:172px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;border-radius:12px;background:#F2F5FA;position:relative"); L.setAttribute("role", "group"); L.setAttribute("aria-label", n + ": lista godzin"); const from = k === "t" ? C.f : null; let cur = null, d0 = 1e9; const aim = val == null ? (from == null ? 420 : from + 480) : val;
    for (let m = from == null ? 0 : from + 30; m < 1440 && (from == null || m - from <= 1080); m += 30) { const on = m === val, b = el("button", `border:0;width:100%;min-height:36px;padding:0 12px;background:${on ? "#14213D" : "transparent"};color:${on ? "#fff" : "#14213D"};border-radius:10px;display:flex;align-items:center;justify-content:${from == null ? "center" : "space-between"};font:${m % 60 ? 600 : 800} 14.5px ${F};cursor:pointer`); b.append(el("span", "", txt(m))); if (from != null) b.append(el("span", "font-size:11.5px;opacity:.75", txt(m - from) + " h")); if (on) b.setAttribute("aria-current", "true"); b.addEventListener("click", () => { P.sc[k] = L.scrollTop; C.set(k, txt(m)); }); L.append(b); if (Math.abs(m - aim) < d0) { d0 = Math.abs(m - aim); cur = b; } }
    R.append(L); if (!cur) L.append(el("div", `font:600 12.5px ${F};color:#4A5568;padding:12px`, "Ustaw wcześniejsze „Od”.")); else { const y = cur.offsetTop, s = P.sc[k]; L.scrollTop = s != null && y >= s && y <= s + 136 ? s : y - 68; }
  });
}
/* male pigulki co pol godziny */
function pills() {
  const k = P.act, val = k === "f" ? C.f : C.t, from = k === "t" ? C.f : null, W = el("div", "display:grid;grid-template-columns:repeat(6,1fr);gap:5px"), lo = P.all ? 0 : k === "f" ? 300 : 360, hi = P.all ? 1410 : k === "f" ? 1200 : 1320; let n = 0;
  for (let m = lo; m <= hi; m += 30) { if (from != null && (m <= from || m - from > 1080)) continue; n++; const on = m === val, b = el("button", `border:1.5px solid ${on ? "#14213D" : "#C9D2E3"};border-radius:99px;min-height:32px;padding:0;background:${on ? "#14213D" : "#fff"};color:${on ? "#fff" : "#14213D"};font:${m % 60 ? 600 : 800} 12.5px ${F};cursor:pointer`, txt(m)); b.setAttribute("aria-pressed", String(on)); b.addEventListener("click", () => { if (k === "f") P.act = "t"; C.set(k, txt(m)); }); W.append(b); }
  const a = el("button", `border:0;border-radius:99px;min-height:32px;padding:0;background:#E3E8F2;color:#14213D;font:700 12px ${F};cursor:pointer;grid-column:span 2`, P.all ? "Mniej" : "Inne godziny"); a.addEventListener("click", () => { P.all = !P.all; draw(); }); W.append(a); host.append(W);
}
function mount(f) {
  host = f.querySelector("[data-tp]"); if (!host || !window.IQ.tp.ctx) return; C = window.IQ.tp.ctx; sw = f.querySelector("[data-tpsw]"); inF = f.querySelector("input[aria-label='Od']"); inT = f.querySelector("input[aria-label='Do']"); if (P.self !== C.self) Object.assign(P, { self: C.self, act: "f", all: false, sc: {} });
  const nm = el("b", `font:800 18px ${F};color:#14213D`, ""), say = () => { nm.textContent = WAY.find((w) => w[0] === P.m)[1]; }, go = (d) => () => { const i = WAY.findIndex((w) => w[0] === P.m); P.m = WAY[(i + d + WAY.length) % WAY.length][0]; P.sc = {}; try { localStorage.setItem("iqTpMode", P.m); } catch {} say(); draw(); }, ar = (d, l, p) => { const b = el("button", /* widoczne tlo ma wysokosc nazwy, pole dotyku jest wyzsze */ "border:0;background:none;width:52px;height:44px;min-height:0;margin:-7px 0;display:grid;place-items:center;padding:0;cursor:pointer"); b.setAttribute("aria-label", l); b.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`; b.addEventListener("click", go(d)); return b; };
  const g = el("div", "display:flex;height:30px;background:#E3E8F2;border-radius:99px;flex:none"); g.append(ar(-1, "Poprzedni sposób", "M15 5l-7 7 7 7"), ar(1, "Następny sposób", "M9 5l7 7-7 7")); nm.setAttribute("aria-live", "polite"); sw.replaceChildren(g, nm); say();
  [[inF, "f"], [inT, "t"]].forEach(([i, k]) => i.addEventListener("click", () => { if (P.m === "wpisz") return; P.act = k; draw(); })); draw();
}
/* przeniesienie wpisu godzin na inny dzien */
function move(day, e, done) {
  const IQ = window.IQ, S = IQ.L.sheet("Przenieś wpis", e.s + " · " + txt(e.f) + "–" + txt(e.t), null), i = el("input", `box-sizing:border-box;width:100%;height:52px;border:2px solid #C9D2E3;border-radius:14px;padding:0 12px;font:700 17px ${F};color:#14213D;background:#fff`), ok = el("button", `border:0;border-radius:14px;min-height:50px;background:#FFC93C;color:#14213D;font:800 15px ${F};cursor:pointer`, "Przenieś"); S.x.textContent = "Anuluj";
  i.type = "date"; i.value = day; i.max = IQ.TODAY; i.setAttribute("aria-label", "Nowy dzień"); ok.addEventListener("click", () => { if (!IQ.okD(i.value) || i.value > IQ.TODAY) return IQ.toast("Wybierz dziś albo wcześniejszy dzień."); if (IQ.move(day, e.id, i.value)) IQ.toast("Przeniesiono na: " + IQ.dl(i.value)); S.close(true); done(); }); S.b.append(i, ok);
}
window.IQ.tp = { mount, move, ctx: null };

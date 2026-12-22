// Zolty przycisk szybkiej wiadomosci: mozna go przesunac palcem. Miejsce jest jedno dla calej aplikacji, liczone od dolnego menu. Czerwony krzyzyk w otwartym oknie usuwa przycisk, wraca w Personalizacji.
const SEL = 'button[data-fab]', S = 46, PAD = 6;
const saved = () => { try { const v = JSON.parse(localStorage.getItem("iqFab2") || "null"); return v && v.fx >= 0 && v.up >= 0 ? v : null; } catch { return null; } }, bar = () => { const b = fr.querySelector(".tabs"); return fr.offsetHeight - (b ? b.offsetHeight : 76); };
let name0 = "", drag = null, fr = null, mute = 0;
/* dozwolone miejsce: pod naglowkiem i nad dolnym paskiem, w jednostkach ramki (390 px szerokosci) */
const room = () => { const h = fr.offsetHeight, t = fr.querySelector(".top"), b = fr.querySelector(".tabs"); return { x0: PAD, x1: fr.offsetWidth - S - PAD, y0: (t ? t.offsetTop + t.offsetHeight : 60) + PAD, y1: h - (b ? b.offsetHeight : 76) - S - PAD }; };
const put = (e, x, y) => { const R = room(); x = Math.max(R.x0, Math.min(R.x1, x)); y = Math.max(R.y0, Math.min(R.y1, y)); e.style.left = x + "px"; e.style.top = y + "px"; e.style.right = e.style.bottom = "auto"; return { x, y }; };
function mount(frame, name) {
  fr = frame; name0 = name; const e = frame.querySelector("button[data-fabx]"); if (!e) return; const open = e.style.width !== S + "px";
  if (!open && !window.IQ.ac.shown("f:fab")) { e.style.display = "none"; return; }
  if (open) return void bin(e); /* otwarte okno: przycisk jest wtedy krzyzykiem w rogu okna */
  e.dataset.fab = "1"; e.style.touchAction = "none"; const vp = frame.querySelector("#vp");
  if (vp && frame.querySelector('[data-ans], .npsh, [aria-label="Zamknij narzędzie AI"]')) { e.style.display = "none"; return; } /* nie zaslania odpowiedzi AI */
  if (drag && drag.on) return void put(e, drag.x, drag.y); const p = saved(); if (p) return void put(e, p.fx * fr.offsetWidth, bar() - p.up);
  if (vp) { let y = vp.offsetHeight, q = vp; while (q && q !== frame) { y += q.offsetTop; q = q.offsetParent; } const b = frame.querySelector(".body"); put(e, 390, y - (b ? b.scrollTop : 0) - S - 8); } /* na planie: nad narzedziami, zeby nie zaslaniac Cofnij */
}
const at = (ev) => { const r = fr.getBoundingClientRect(), k = r.width / fr.offsetWidth || 1; return { x: (ev.clientX - r.left) / k, y: (ev.clientY - r.top) / k }; };
document.addEventListener("pointerdown", (ev) => { const e = ev.target.closest && ev.target.closest(SEL); if (!e || !fr || drag) return; const p = at(ev); drag = { id: ev.pointerId, dx: p.x - e.offsetLeft, dy: p.y - e.offsetTop, sx: p.x, sy: p.y, on: false, x: e.offsetLeft, y: e.offsetTop }; }, true);
document.addEventListener("pointermove", (ev) => {
  if (!drag || ev.pointerId !== drag.id) return; const p = at(ev); if (!drag.on && Math.hypot(p.x - drag.sx, p.y - drag.sy) < 8) return; const e = fr.querySelector(SEL); if (!e) return;
  if (!drag.on) { drag.on = true; try { navigator.vibrate && navigator.vibrate(12); } catch {} } ev.preventDefault(); Object.assign(drag, put(e, p.x - drag.dx, p.y - drag.dy)); e.style.boxShadow = "0 12px 26px rgba(20,33,61,.5)"; e.style.transform = "scale(1.12)";
}, { capture: true, passive: false });
const end = (ev) => {
  if (!drag || ev.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.on) return; mute = Date.now(); const e = fr.querySelector(SEL); if (e) { e.style.boxShadow = "0 6px 16px rgba(20,33,61,.35)"; e.style.transform = ""; }
  try { localStorage.setItem("iqFab2", JSON.stringify({ fx: d.x / fr.offsetWidth, up: bar() - d.y })); localStorage.removeItem("iqFab"); } catch {}
};
document.addEventListener("pointerup", end, true); document.addEventListener("pointercancel", end, true);
/* po przesunieciu puszczenie palca nie otwiera wiadomosci */
document.addEventListener("click", (ev) => { if (Date.now() - mute < 120 && ev.target.closest && ev.target.closest(SEL)) { ev.stopPropagation(); ev.preventDefault(); } }, true);
["selectstart", "dragstart"].forEach((t) => document.addEventListener(t, (ev) => { if (drag) ev.preventDefault(); }, true)); /* myszka na komputerze */
/* maly czerwony krzyzyk obok zamykania: usuwa przycisk ze wszystkich ekranow */
function bin(e) {
  const b = document.createElement("button"); b.setAttribute("aria-label", "Usuń żółty przycisk z ekranów"); b.dataset.fabdel = "1"; b.style.cssText = `position:absolute;right:${parseFloat(e.style.right) + e.offsetWidth + 6}px;bottom:${parseFloat(e.style.bottom) + 1}px;width:40px;height:40px;border:0;background:none;padding:0;display:grid;place-items:center;z-index:70;cursor:pointer`;
  b.innerHTML = '<span style="width:22px;height:22px;border-radius:50%;background:#D22F3A;display:grid;place-items:center"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></span>';
  b.addEventListener("click", () => { if (window.IQ.ac.shown("f:fab")) window.IQ.ac.flip("f:fab"); e.click(); window.IQ.toast("Usunięto przycisk. Wróci w: Ustawienia → Personalizacja."); }); e.after(b);
}
window.addEventListener("resize", () => requestAnimationFrame(() => { if (fr && fr.isConnected && !drag && fr.querySelector(SEL)) mount(fr, name0); }));
window.IQ.fab = { mount };

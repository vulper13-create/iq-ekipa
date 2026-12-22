// Zolty przycisk szybkiej wiadomosci: mozna go przesunac palcem. Miejsce pamietam osobno dla kazdego ekranu, w tym telefonie.
const SEL = 'button[data-fab]', S = 46, PAD = 6;
const all = () => { try { return JSON.parse(localStorage.getItem("iqFab") || "{}") || {}; } catch { return {}; } };
let key = "", drag = null, fr = null, mute = 0;
/* dozwolone miejsce: pod naglowkiem i nad dolnym paskiem, w jednostkach ramki (390 px szerokosci) */
const room = () => { const h = fr.offsetHeight, t = fr.querySelector(".top"), b = fr.querySelector(".tabs"); return { x0: PAD, x1: fr.offsetWidth - S - PAD, y0: (t ? t.offsetTop + t.offsetHeight : 60) + PAD, y1: h - (b ? b.offsetHeight : 76) - S - PAD }; };
const put = (e, x, y) => { const R = room(); x = Math.max(R.x0, Math.min(R.x1, x)); y = Math.max(R.y0, Math.min(R.y1, y)); e.style.left = x + "px"; e.style.top = y + "px"; e.style.right = e.style.bottom = "auto"; return { x, y }; };
function mount(frame, name) {
  fr = frame; key = String(name).replace(".dc.html", ""); const e = frame.querySelector("button[data-fabx]"); if (!e) return;
  if (e.style.width !== S + "px") return; /* otwarte okno: przycisk jest wtedy krzyzykiem w rogu okna */
  e.dataset.fab = "1"; e.style.touchAction = "none"; const vp = frame.querySelector("#vp");
  if (vp && frame.querySelector('[data-ans], .npsh, [aria-label="Zamknij narzędzie AI"]')) { e.style.display = "none"; return; } /* nie zaslania odpowiedzi AI */
  const p = drag && drag.on ? drag : all()[key]; if (p) return void put(e, p.fx === undefined ? p.x : p.fx * fr.offsetWidth, p.fy === undefined ? p.y : p.fy * fr.offsetHeight);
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
  const A = all(); A[key] = { fx: d.x / fr.offsetWidth, fy: d.y / fr.offsetHeight }; try { localStorage.setItem("iqFab", JSON.stringify(A)); } catch {}
};
document.addEventListener("pointerup", end, true); document.addEventListener("pointercancel", end, true);
/* po przesunieciu puszczenie palca nie otwiera wiadomosci */
document.addEventListener("click", (ev) => { if (Date.now() - mute < 120 && ev.target.closest && ev.target.closest(SEL)) { ev.stopPropagation(); ev.preventDefault(); } }, true);
["selectstart", "dragstart"].forEach((t) => document.addEventListener(t, (ev) => { if (drag) ev.preventDefault(); }, true)); /* myszka na komputerze */
window.IQ.fab = { mount };

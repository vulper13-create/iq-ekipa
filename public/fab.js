// Zolty przycisk szybkiej wiadomosci: stale miejsce, bez przesuwania. Na planie stoi przy wysylaniu szkicow, na innych ekranach w prawym dolnym rogu.
// W otwartym oknie: zielona sluchawka dzwoni do wybranej osoby, "Edytuj" ustawia domyslnego odbiorce i przypiete osoby.
const F = "'Plus Jakarta Sans',sans-serif", S = 46, BOSS = "Jarosław L."; try { localStorage.removeItem("iqFab2"); localStorage.removeItem("iqFab"); } catch {}
const lj = (k) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : null; } catch { return null; } }, sj = (k, v) => { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); return true; } catch { window.IQ.toast("Nie zapisano. Brak miejsca w telefonie."); return false; } };
const el = (t, css, x) => { const e = document.createElement(t); e.style.cssText = css; if (x != null) e.textContent = x; return e; }, crew = () => window.IQ.crewOf();
/* domyslni odbiorcy (na poczatku kierownik) i przypiete osoby (null = najczestsze rozmowy) */
const to = () => { const C = crew(); return (lj("iqQDef") || [BOSS]).filter((n) => C.includes(n)); }, pins = () => { const C = crew(), P = (lj("iqQPin") || []).filter((n) => C.includes(n)); return P.length ? P : null; };
function mount(frame) {
  const e = frame.querySelector("button[data-fabx]"); if (!e) return; const open = e.style.width !== S + "px"; if (!open && !window.IQ.ac.shown("f:fab")) { e.style.display = "none"; return; }
  if (!open) { const v = e.querySelector("svg"); if (v) v.innerHTML = e.getAttribute("aria-label") === "Szybkie przypomnienie" ? '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>' : '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>'; }
  if (!open) { att = false; busy = 0; }
  if (open) return void phone(e); /* otwarte okno: przycisk jest wtedy krzyzykiem w rogu okna */
  e.dataset.fab = "1"; const vp = frame.querySelector("#vp"); if (!vp) return;
  const s = vp.querySelector('[aria-label="Zapisz lub wyślij rysunek"]'); if (!s) return; e.style.cssText = "flex:none;width:38px;height:38px;border-radius:12px;border:0;background:#FFC93C;color:#14213D;display:grid;place-items:center;padding:0;box-shadow:0 2px 6px rgba(20,33,61,.25);cursor:pointer"; const v = e.querySelector("svg"); if (v) { v.setAttribute("width", 20); v.setAttribute("height", 20); } s.after(e);
}
const num = (n) => String(window.IQ.db.osoba(n).t || "").replace(/[^\d+]/g, ""), dial = (t) => { const a = document.createElement("a"); a.href = "tel:" + t; a.click(); };
let att = false, tmr = 0, busy = 0;
function phone(e) {
  const fr = e.closest("#frame") || document;
  const b = el("button", "flex:none;width:46px;height:46px;border-radius:50%;border:0;background:#15935B;color:#fff;display:grid;place-items:center;padding:0;cursor:pointer"); b.setAttribute("aria-label", "Zadzwoń do wybranej osoby");
  b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>'.replace(/\.500/g, ".5");
  b.addEventListener("click", () => { const C = crew(), L = (window.IQ.fab.sel || []).filter((n) => C.includes(n)); if (L.length === 1) return call(L[0]); if (!L.length) return window.IQ.toast("Najpierw wybierz osobę, do której dzwonisz."); const D = window.IQ.L.sheet("Do kogo dzwonisz?", null, null); D.x.textContent = "Anuluj"; L.forEach((n) => { const q = el("button", `flex:none;min-height:48px;border:0;border-radius:99px;background:#E4F4EC;color:#0B5F43;font:800 15px ${F};cursor:pointer`, n); q.addEventListener("click", () => { D.close(true); call(n); }); D.b.append(q); }); }); { const s = [...fr.querySelectorAll("button.big.yellow")].find((x) => x.textContent.trim() === "Wyślij wiadomość"); if (!s) return; const r = el("div", "display:flex;align-items:center;gap:10px"); s.before(r); s.style.minHeight = "46px"; s.style.color = "#14213D"; r.append(s, b); }
}
/* bez numeru: pytam o niego raz i zapisuje przy osobie */
function call(n) {
  const t = num(n); if (t.length > 5) return dial(t); const D = window.IQ.L.sheet("Brak numeru", n, null), i = el("input", `flex:none;box-sizing:border-box;width:100%;height:48px;border:1px solid #C9D2E3;border-radius:14px;padding:0 14px;font:700 18px ${F};color:#14213D;background:#fff`), b = el("button", `flex:none;min-height:48px;border:0;border-radius:99px;background:#15935B;color:#fff;font:800 15px ${F};cursor:pointer`, "Zapisz i zadzwoń"); D.x.textContent = "Anuluj"; i.type = "tel"; i.inputMode = "tel"; i.placeholder = "Numer telefonu"; i.setAttribute("aria-label", "Numer telefonu: " + n);
  b.addEventListener("click", () => { const v = i.value.trim(), d = v.replace(/[^\d+]/g, ""); if (d.length < 6) return i.focus(); if (!window.IQ.db.put("person", { id: n, t: v })) return; D.close(true); dial(d); }); D.b.append(i, b, el("div", `font:600 12.5px/1.4 ${F};color:#4A5568`, "Numer zapisze się w tym telefonie, w profilu osoby.")); i.focus();
}
function edit() {
  const D = window.IQ.L.sheet("Szybka wiadomość", "Zapisane w tym telefonie", () => window.IQ.redraw()), box = el("div", "display:flex;flex-direction:column;gap:8px"); D.x.textContent = "Gotowe"; D.b.append(box); const C = crew(); let dflt = to(), pin = pins() || [];
  const row = (t, s, L, lab, go) => { const g = el("div", "display:flex;flex-wrap:wrap;gap:6px"); g.setAttribute("role", "group"); g.setAttribute("aria-label", t); L.forEach(([n, on]) => { const b = el("button", `border:2px solid ${on ? "#14213D" : "#C9D2E3"};border-radius:99px;min-height:38px;padding:0 13px;background:${on ? "#14213D" : "#fff"};color:${on ? "#fff" : "#14213D"};font:700 13px ${F};cursor:pointer`, n); b.setAttribute("aria-pressed", on); b.addEventListener("click", () => { go(n); draw(); }); g.append(b); }); box.append(el("div", `font:800 14px ${F};color:#14213D;margin-top:4px`, t), el("div", `font:600 12.5px/1.35 ${F};color:#4A5568;margin-top:-4px`, s), g); };
  const draw = () => { const y = D.b.scrollTop; box.replaceChildren();
    row("Domyślnie do", "Zaznaczone od razu po otwarciu okna.", C.map((n) => [n, dflt.includes(n)]), "", (n) => { dflt = dflt.includes(n) ? dflt.filter((x) => x !== n) : dflt.concat([n]); sj("iqQDef", dflt); });
    row("Przypięte osoby", pin.length ? "Wybrane: " + pin.length + " z 3." : "Teraz automatycznie: osoby, z którymi piszesz najczęściej.", [["Automatycznie", !pin.length]].concat(C.map((n) => [n, pin.includes(n)])), "", (n) => { if (n === "Automatycznie") pin = []; else if (pin.includes(n)) pin = pin.filter((x) => x !== n); else if (pin.length > 2) return window.IQ.toast("Możesz przypiąć 3 osoby. Najpierw odznacz jedną."); else pin = pin.concat([n]); sj("iqQPin", pin.length ? pin : null); }); D.b.scrollTop = y; };
  draw();
}
/* wysylanie w trakcie robienia obrazu poczeka na niego */
document.addEventListener("click", (e) => { const b = busy && e.isTrusted && e.target.closest && e.target.closest("#frame button.big.yellow"); if (!b || b.textContent.trim() !== "Wyślij wiadomość") return; e.stopPropagation(); e.preventDefault(); window.IQ.toast("Dołączam obraz planu…"); const t0 = Date.now(), w = setInterval(() => { if (busy && Date.now() - t0 < 9000) return; clearInterval(w); busy = 0; const q = [...document.querySelectorAll("#frame button.big.yellow")].find((x) => x.textContent.trim() === "Wyślij wiadomość"); if (q) q.click(); }, 120); }, true);
window.IQ.fab = { done() { busy = 0; }, mount, to, pins, edit, sel: [] };
/* wyszarzony przycisk przy pustym formularzu: zamiast ciszy podpowiedz i kursor w pierwszym pustym polu */
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("#frame button"); if (!b) return; const t = b.textContent.trim(), dim = +getComputedStyle(b).opacity < 0.7 && b.classList.contains("big"), add = t === "Dodaj"; if (!dim && !add) return; const f = document.getElementById("frame"), h = location.hash; let ch = 0; const o = new MutationObserver(() => { ch = 1; }); o.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => { o.disconnect(); if (ch || h !== location.hash) return; const q = [...f.querySelectorAll('.body input:not([type=file]):not([type=checkbox]):not([type=range]),.body textarea')].find((i) => !i.value.trim() && i.offsetHeight && i.offsetHeight > 20); window.IQ.toast(q ? "Najpierw uzupełnij: " + (q.getAttribute("aria-label") || q.placeholder || "puste pole").toLowerCase() + "." : "Najpierw wybierz lub uzupełnij brakujące pola."); if (q) q.focus(); }, 140);
}, true);

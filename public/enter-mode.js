/* Klawisz Enter w polach wiadomosci i przypomnien (Ustawienia > Dzialanie aplikacji):
   "send" = Enter wysyla od razu, "line" (domyslnie) = Enter dodaje nowa linijke, a klawiature zamyka dotkniecie poza nia.
   Przy edycji wiadomosci Enter zawsze zatwierdza zmiane. Shift+Enter zawsze daje nowa linijke. */
const LAB = /^(Wiadomość|Treść wiadomości|Treść przypomnienia)$/;
const mode = () => { try { return localStorage.getItem("iqEnter") === "send" ? "send" : "line"; } catch { return "line"; } };
const isMsg = (t) => !!t && !!t.closest && !!t.closest("#frame") && /^(TEXTAREA|INPUT)$/.test(t.tagName) && LAB.test(t.getAttribute("aria-label") || "");
const editing = (f) => /Edytujesz wiadomość/.test((f && f.textContent) || "");
/* przycisk, ktory wysyla to pole: w czacie "Wyslij", w oknach szybkich wiadomosci i przypomnien zolty "Wyslij ..." */
function sendBtn(t) {
  const f = t.closest("#frame") || document, lab = t.getAttribute("aria-label");
  if (lab === "Wiadomość") { const b = f.querySelector('button[aria-label="Wyślij"]'); if (b) return b; }
  let n = t.parentElement; for (let i = 0; n && i < 7; i++, n = n.parentElement) { const b = [...n.querySelectorAll("button.big.yellow")].find((x) => /^Wyślij/.test(x.textContent.trim())); if (b) return b; if (/\binp\b/.test(n.className || "")) { const q = n.querySelector("button"); if (q) return q; } }
  return null;
}
function fire(t) {
  const b = sendBtn(t); if (b) { b.click(); return true; }
  return false;
}
const grow = (t) => { if (t.tagName !== "TEXTAREA" || t.getAttribute("aria-label") === "Wiadomość") return; const mn = parseFloat(getComputedStyle(t).minHeight) || 44; t.style.height = "auto"; t.style.height = Math.min(104, Math.max(mn, t.scrollHeight)) + "px"; };
document.addEventListener("keydown", (e) => {
  const t = e.target; if (e.key !== "Enter" || e.isComposing || e.shiftKey || !isMsg(t)) return;
  const fr = t.closest("#frame"), ed = editing(fr);
  if (mode() === "send" || ed) { e.preventDefault(); e.stopImmediatePropagation(); fire(t); }
  else if (t.tagName === "INPUT") { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
/* czesc klawiatur zamiast klawisza Enter wysyla zdarzenie wstawienia nowej linii */
document.addEventListener("beforeinput", (e) => {
  const t = e.target; if (!isMsg(t) || (e.inputType !== "insertLineBreak" && e.inputType !== "insertParagraph")) return;
  if (mode() === "send" || editing(t.closest("#frame"))) { e.preventDefault(); fire(t); }
}, true);
document.addEventListener("input", (e) => { const t = e.target; if (isMsg(t)) grow(t); }, true);
new MutationObserver(() => { document.querySelectorAll('#frame textarea[aria-label="Treść wiadomości"],#frame textarea[aria-label="Treść przypomnienia"]').forEach((t) => { if (t.dataset.ag !== String(t.value.length)) { t.dataset.ag = String(t.value.length); grow(t); } }); }).observe(document.documentElement, { childList: true, subtree: true });
/* dotkniecie poza polem zamyka klawiature (nie dotyczy przycisku wysylania, zeby pisac dalej) */
document.addEventListener("click", (e) => {
  const a = document.activeElement; if (!isMsg(a) || a === e.target || a.contains(e.target)) return;
  const b = e.target.closest && e.target.closest("button"); if (b && (b.getAttribute("aria-label") === "Wyślij" || /^Wyślij/.test(b.textContent.trim()))) return;
  setTimeout(() => { if (document.activeElement === a) a.blur(); }, 0);
});

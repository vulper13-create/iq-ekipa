/* Plan wyslany czatem: obraz z rysunkami + stan planu (pinezki, dymki, rysunki, miary).
   Dotkniecie takiego obrazu w czacie otwiera go w Planach, gdzie wszystko mozna edytowac, usuwac i czyscic. */
const toast = (t) => window.IQ.toast(t);
const KEY = "iqPlanImgs", MAXN = 80;
/* skrot obrazu liczony tak samo u nadawcy i odbiorcy (probkowanie, zeby byl szybki) */
const hash = (s) => { let h = 2166136261 >>> 0; const n = s.length, st = Math.max(1, n >> 12); for (let i = 0; i < n; i += st) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return n.toString(36) + h.toString(36); };
const known = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(a) ? a : []; } catch { return []; } };
const idb = () => new Promise((res, rej) => { const r = indexedDB.open("iqPlanChat", 1); r.onupgradeneeded = () => r.result.createObjectStore("p"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = async (mode, fn) => { const d = await idb(); try { return await new Promise((res, rej) => { const t = d.transaction("p", mode), q = fn(t.objectStore("p")); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error || new Error("idb")); }); } finally { d.close(); } };
async function reg(img, pl, mine) {
  try {
    const h = hash(String(img)), k = known().filter((x) => x !== h); k.push(h); const old = k.splice(0, Math.max(0, k.length - MAXN));
    localStorage.setItem(KEY, JSON.stringify(k));
    await tx("readwrite", (s) => { s.put({ pl: String(pl), mine: !!mine }, h); old.forEach((x) => s.delete(x)); return s.count(); });
  } catch (e) { console.warn("plan z czatu", e); }
}
async function open(h) {
  try {
    const r = await tx("readonly", (s) => s.get(h)); if (!r) return toast("Tego planu nie ma już w telefonie. Poproś o ponowne wysłanie.");
    const R = JSON.parse(r.pl); R.key = h; toast("Otwieram plan…"); await window.IQ.plan.adopt(R);
  } catch (e) { console.warn("otwarcie planu", e); toast("Nie udało się otworzyć planu."); }
}
/* dotkniecie obrazu planu w czacie */
document.addEventListener("click", (e) => {
  if (!e.target.closest || !e.target.closest("#frame")) return; const k = known(); if (!k.length) return;
  for (let n = e.target, i = 0; n && n.nodeType === 1 && i < 5; n = n.parentElement, i++) {
    let u = ""; if (n.tagName === "IMG" && /^data:image/.test(n.src || "")) u = n.src; else { const m = /url\(["']?(data:image[^"')]+)["']?\)/.exec((n.style && n.style.backgroundImage) || ""); if (m) u = m[1]; }
    if (!u) continue; const h = hash(u); if (!k.includes(h)) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); open(h); return;
  }
}, true);
const dataUrl = (b) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(""); r.readAsDataURL(b); });
const shrink = async (blob, max, q) => { const b = await createImageBitmap(blob), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); const u = c.toDataURL("image/jpeg", q); c.width = c.height = 0; return u; };
/* przycisk Plan: wysyla od razu aktualny plan do wybranych osob, niezaleznie od tekstu i zdjec */
let busy = false;
async function sendPlan(to) {
  const T = (to || []).map((n) => String(n).replace(/\(.*\)/, "").trim()).filter((k) => k && k !== "AI");
  if (!T.length) { toast("Najpierw wybierz, do kogo wysłać plan."); return false; }
  if (busy) return false; busy = true;
  try {
    toast("Wysyłam plan…");
    const f = await window.IQ.plan.shot(false, true); if (!f) return false;
    let sn = null, pl = "";
    for (const [mx, q] of [[1800, 0.8], [1500, 0.76], [1200, 0.72], [1000, 0.66], [800, 0.58]]) { try { sn = await window.IQ.plan.snap(mx, q); } catch (e) { console.warn("stan planu", e); sn = null; } if (!sn) break; pl = JSON.stringify(sn); if (pl.length <= 560000) break; pl = ""; }
    const img = pl ? await shrink(f, 760, 0.62) : await shrink(f, 1000, 0.7);
    const S = (window.IQ.S && window.IQ.S.by(window.IQ.S.curId())) || {}, nm = (sn && sn.name) || "", text = "📐 Plan · " + (sn ? sn.site : S.n || "") + (nm ? " · " + nm : "") + (pl ? "\nDotknij obrazu, aby otworzyć plan i edytować rysunki." : "");
    T.forEach((k) => window.IQ.chat.send(k, { text, img, pl: pl || undefined }));
    if (pl) await reg(img, pl, true);
    toast("Wysłano plan do: " + T.map((n) => n.replace(/^G:/, "")).join(", ") + (sn && !pl ? ". Za duży, żeby go otworzyć w planach: poszedł jako obraz." : "") + (!sn ? ". Poszedł jako obraz." : ""));
    return true;
  } catch (e) { console.warn("wysylanie planu", e); toast("Nie udało się wysłać planu."); return false; } finally { busy = false; }
}
window.IQ.pchat = { reg, sendPlan, hash, open };

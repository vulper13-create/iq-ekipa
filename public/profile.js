// Kod do trybu edycji i profil na probe (podglad aplikacji jako inna osoba z ekipy).
// Uwaga: kod chroni przed przypadkowym wejsciem. Aplikacja dziala w calosci w przegladarce, wiec nie jest to pelne zabezpieczenie.
const HASH = "85b377c9c43c7c25e5ffb39498427060291b8ec5952a66c1d780071f1d94060e";
const F = "'Plus Jakarta Sans',sans-serif";
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const el = (t, css, txt) => { const e = document.createElement(t); e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
const BTN = `border:0;border-radius:12px;min-height:46px;padding:0 14px;font:800 14px ${F};cursor:pointer`;
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

export function askPin(ok, title) {
  const S = window.IQ.L.sheet(title || "Kod do trybu programisty", "Wpisz 4 cyfry", null), i = el("input", `box-sizing:border-box;width:100%;height:58px;border:2px solid #C9D2E3;border-radius:14px;text-align:center;letter-spacing:14px;font:800 26px ${F};color:#14213D;background:#fff`), m = el("div", "min-height:20px;font-size:13px;font-weight:700;color:#9B1C26;text-align:center");
  i.type = "password"; i.inputMode = "numeric"; i.maxLength = 4; i.autocomplete = "off"; i.setAttribute("aria-label", "Kod, 4 cyfry"); m.setAttribute("role", "status"); S.x.textContent = "Anuluj"; S.b.append(i, m); i.focus();
  i.addEventListener("input", async () => {
    i.value = i.value.replace(/\D/g, ""); m.textContent = ""; if (i.value.length < 4) return;
    let st = {}; try { st = JSON.parse(get("iqPin") || "{}"); } catch {}
    const left = Math.ceil(((st.t || 0) - Date.now()) / 1000);
    if (left > 0) { i.value = ""; m.textContent = "Za dużo prób. Spróbuj za " + left + " s."; return; }
    if (await sha("iq-ekipa:" + i.value) === HASH) { localStorage.removeItem("iqPin"); ok(); S.close(true); return; }
    const n = (st.n || 0) + 1; localStorage.setItem("iqPin", JSON.stringify(n >= 5 ? { n: 0, t: Date.now() + 60000 } : { n })); i.value = ""; m.textContent = n >= 5 ? "Za dużo prób. Spróbuj za minutę." : "Zły kod.";
  });
}

/* ---- profil na probe: dane wlasciciela telefonu czekaja w osobnej bazie i wracaja po powrocie ---- */
const KEEP = /^(firebase|firestore)/i, CARRY = ["iqDev", "iqPills", "iqGKey", "iqCol"];
const db = () => new Promise((res, rej) => { const r = indexedDB.open("iqBak", 1); r.onupgradeneeded = () => r.result.createObjectStore("b"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = async (mode, fn) => { const d = await db(); try { return await new Promise((res, rej) => { const t = d.transaction("b", mode), q = fn(t.objectStore("b")); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }); } finally { d.close(); } };
const dump = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!KEEP.test(k)) o[k] = localStorage.getItem(k); } return o; };
const rawSet = Storage.prototype.setItem;
function swap(data) {
  Object.keys(dump()).forEach((k) => localStorage.removeItem(k));
  Object.entries(data).forEach(([k, v]) => { if (v != null) rawSet.call(localStorage, k, v); });
  Storage.prototype.setItem = () => {}; Storage.prototype.removeItem = () => {}; /* nic juz nie moze nadpisac danych przed odswiezeniem */
}
export const test = () => { try { return JSON.parse(get("iqTest") || "null"); } catch { return null; } };
const go = (h) => { history.replaceState(null, "", "#" + h); location.reload(); };

async function become(who) {
  const T = test(); let from = T ? T.from : get("iqName");
  if (!from) throw new Error("brak profilu");
  if (!T) { const d = dump(), s = JSON.stringify(d); await tx("readwrite", (b) => b.put(s, "me")); if (await tx("readonly", (b) => b.get("me")) !== s) throw new Error("kopia"); }
  const n = { iqName: who, iqTest: JSON.stringify({ from, since: Date.now() - 3600000 }) }; CARRY.forEach((k) => { n[k] = get(k); });
  swap(n); go("Czat.dc.html");
}
async function back() {
  const s = await tx("readonly", (b) => b.get("me")); if (!s) throw new Error("kopia");
  const d = JSON.parse(s); CARRY.forEach((k) => { d[k] = get(k); }); delete d.iqTest;
  swap(d); if (localStorage.getItem("iqName") !== d.iqName) throw new Error("zapis");
  await tx("readwrite", (b) => b.delete("me")); go("Ustawienia.dc.html");
}

export function choose() {
  const T = test(), me = get("iqName"), S = window.IQ.L.sheet("Profil na próbę", T ? "Teraz: " + me + ", Twój profil: " + T.from : "Twój profil: " + me, null), m = el("div", "font-size:13px;font-weight:700;color:#9B1C26;min-height:18px"); m.setAttribute("role", "status");
  const err = (e) => { console.warn("profil", e); m.textContent = "Nie udało się zmienić profilu. Twoje dane są bez zmian."; };
  S.b.append(el("div", "font-size:13px;font-weight:600;color:#4A5568;line-height:1.45", "Zobaczysz czaty i powiadomienia tej osoby z ostatniej godziny. To prawdziwe konto: wiadomości wysłane na próbę pójdą do ekipy pod jej nazwiskiem."));
  if (T) {
    const p = el("button", BTN + ";background:#14213D;color:#fff", "Wyślij próbne powiadomienie do: " + me), r = el("button", BTN + ";background:#FFC93C;color:#14213D", "Wróć do: " + T.from);
    p.addEventListener("click", () => { S.close(true); if (!window.IQ.chat.probe(T.from)) alertBar("Brak połączenia z czatem."); }); r.addEventListener("click", () => back().catch(err)); S.b.append(r, p);
  }
  const c = el("div", "display:flex;flex-wrap:wrap;gap:7px"); window.IQ.people().p.filter((n) => n !== me && !(T && n === T.from)).forEach((n) => { const b = el("button", `border:2px solid #C9D2E3;background:#fff;color:#14213D;border-radius:99px;min-height:42px;padding:0 14px;font:700 14px ${F};cursor:pointer`, n); b.addEventListener("click", () => { m.textContent = ""; become(n).catch(err); }); c.append(b); });
  S.b.append(m, c);
}
const alertBar = (t) => { const b = el("div", `position:fixed;left:50%;bottom:100px;transform:translateX(-50%);background:#14213D;color:#fff;border-radius:14px;padding:10px 16px;font:700 13px ${F};z-index:99999`, t); document.body.append(b); setTimeout(() => b.remove(), 2600); };

if (test()) {
  const b = el("button", `position:fixed;top:calc(3px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:99960;border:0;border-radius:99px;min-height:28px;padding:0 14px;background:#FFC93C;color:#14213D;font:800 12px ${F};white-space:nowrap;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35)`, "👁 " + (get("iqName") || "?") + " · próba · wróć"); b.id = "iqTestBar"; b.addEventListener("click", choose); document.body.append(b);
}
/* inna karta z aplikacja musi przejsc na ten sam profil */
window.addEventListener("storage", (e) => { if (e.key === "iqTest" || e.key === null) location.reload(); });
window.IQ.P = { askPin, choose, test };

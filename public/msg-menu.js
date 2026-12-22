// Menu wiadomosci w czacie: odpowiedz prywatna i "Tłumacz" (AI na serwerze aplikacji, worker/index.js).
const Q = () => window.IQ, done = new Map();
const short = (t) => (t.length > 70 ? t.slice(0, 68) + "…" : t);
const what = (m) => String(m.text || "") || (m.sticker ? "Naklejka" : m.stickers ? "Naklejki" : m.photo ? "📷 Zdjęcie" : m.file ? "📎 " + m.file[0] : m.voice ? "🎤 Głosówka" : "Wiadomość");
const ERR = { limit: "Dzienny limit AI się skończył. Spróbuj jutro.", login: "Zaloguj się ponownie, żeby używać AI." };
async function ask(m, key) {
  const c = (Q().crew().find((x) => x[1] === m.who) || [])[2] || "", prev = Q().chat.list(key).filter((x) => !x.me && x.who === m.who && x.text && x !== m && (x.ts || 0) < (m.ts || Infinity)).slice(-8).map((x) => x.text);
  let r; try { r = await fetch("/api/popraw", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await Q().token()) }, body: JSON.stringify({ text: m.text, role: c, prev }) }); } catch { throw new Error("Brak internetu. Spróbuj ponownie."); }
  const j = await r.json().catch(() => ({})); if (!r.ok || !j.t) throw new Error(ERR[j.err] || "AI teraz nie odpowiada. Spróbuj za chwilę.");
  return j.t;
}
function row(m, self, key) {
  const id = key + "|" + (m.rid || m.cid || m.ts || m.id) + "|" + (m.text || ""), T = done.get(id), other = !m.me && !!m.who, draw = () => { try { self.setState({ _r: Date.now() }); } catch {} };
  const tr = async () => {
    self.setState({ sel: 0 }); const x = done.get(id); if (x && (x.run || x.t)) { x.hide = false; return draw(); }
    done.set(id, { run: true }); draw();
    try { done.set(id, { t: await ask(m, key) }); } catch (e) { done.set(id, { err: e.message }); } draw();
  };
  return { canPriv: other && key.startsWith("G:"), canTr: other && !!m.text && !m.sticker, tr,
    priv: () => { const href = Q().chat.hrefOf(m.who); Q()._priv = { href, r: { who: m.who, text: short("[" + Q().chat.nameOf(key) + "] " + what(m)) } }; self.setState({ sel: 0 }); Q().go(href); },
    hasTr: !!T && !T.hide, trT: !T ? "" : T.run ? "Tłumaczę…" : T.err || T.t, trH: T && T.err ? "⚠️ Nie udało się" : "✨ Tłumaczenie AI · może się mylić", trX: () => { if (T && T.run) return; if (T && T.err) done.delete(id); else if (T) T.hide = true; draw(); } };
}
/* wolane przy otwarciu rozmowy: przejmuje cytat z "Odpowiedz prywatnie" */
const take = (href) => { const p = Q()._priv; Q()._priv = null; return p && p.href === href ? p.r : null; };
window.IQ.mm = { row, take };

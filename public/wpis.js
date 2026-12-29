// Okienko poprawiania wpisu godzin: data, od, do, budowa. Uzywane w podgladzie tekstu i na liscie wpisow dnia.
import { el, btn } from "./zdrowie.js?v=264";
const Q = () => window.IQ, F = "'Plus Jakarta Sans',sans-serif", p2 = (n) => String(n).padStart(2, "0"), hm = (m) => (m == null || !(m >= 0) ? "" : p2(Math.floor((m % 1440) / 60)) + ":" + p2(m % 60)), mn = (v) => { const m = /^(\d{1,2}):(\d{2})/.exec(v); return m ? +m[1] * 60 + +m[2] : null; };
/* maly szary olowek */
export const olowek = (lab, go) => { const b = btn("", "flex:none;width:40px;min-height:40px;padding:0;background:none;display:grid;place-items:center", go, lab); b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6B7688" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19z"/><path d="M14.5 6l3.5 3.5"/></svg>'; return b; };
/* w: { d, f, t, s }, bez: identyfikatory wpisow, ktore zostana zastapione, uwaga: tekst nad polami, ok(v): zapis */
export function popraw({ w, bez = [], uwaga, ok }) {
  const I = Q().st(), N = Q().S.names(), L = w.s && !N.includes(w.s) ? [w.s].concat(N) : N, pole = "width:100%;box-sizing:border-box;min-width:0;min-height:48px;border:2px solid #C9D2E3;border-radius:12px;padding:0 12px;background:#fff;color:#14213D;font:600 16px " + F;
  const dg = el("dialog", "border:0;border-radius:20px;padding:16px;width:min(420px,calc(100vw - 32px));box-sizing:border-box;background:#fff;color:#14213D;box-shadow:0 18px 50px rgba(20,33,61,.35)"), et = (n, x) => { const l = el("label", `display:flex;flex-direction:column;gap:5px;font:700 13px ${F};color:#4A5568;min-width:0`, n); l.append(x); return l; }, inp = (t, v) => { const i = el("input", pole); i.type = t; i.value = v; return i; };
  const d = inp("date", w.d || Q().TODAY), f = inp("time", hm(w.f)), t = inp("time", w.t >= 1440 ? "23:59" : hm(w.t)), s = el("select", pole), zle = el("div", `font:700 13px/1.4 ${F};color:#B3202C;min-height:18px`); zle.setAttribute("role", "alert"); d.max = Q().TODAY;
  L.forEach((n) => { const o = el("option", "", n); o.value = n; o.selected = n === w.s; s.append(o); });
  const zam = () => { dg.close(); dg.remove(); }, zapisz = () => {
    const v = { d: d.value, f: mn(f.value), t: w.t >= 1440 && t.value === "23:59" ? w.t : mn(t.value), s: s.value };
    const kol = v.d && v.f != null && v.t != null ? (I.days[v.d] || []).find((e) => !bez.includes(e.id) && e.f < v.t && v.f < e.t) : null;
    const b = !v.d ? "Wybierz datę." : v.d > Q().TODAY ? "Ten dzień jeszcze nie nadszedł." : v.f == null || v.t == null ? "Podaj godzinę początku i końca." : v.t <= v.f ? "Koniec musi być po początku." : kol ? "Zachodzi na inny wpis: " + Q().fmtT(kol.f) + "–" + Q().fmtT(kol.t) + " · " + kol.s : "";
    if (b) { zle.textContent = b; return; } zam(); ok(v);
  };
  const g = el("div", "display:grid;grid-template-columns:1fr 1fr;gap:10px"), p = el("div", "display:grid;grid-template-columns:1fr 1fr;gap:10px"), c = el("div", "display:flex;flex-direction:column;gap:12px"); g.append(et("Od", f), et("Do", t)); p.append(btn("Anuluj", "min-height:50px", zam), btn("Zapisz", "min-height:50px;background:#FFC93C", zapisz));
  c.append(el("div", `font:800 18px ${F}`, "Popraw wpis")); if (uwaga) c.append(el("div", `font:600 13px/1.45 ${F};color:#7A4B00;background:#FFF1C2;border-radius:12px;padding:9px 12px`, uwaga)); c.append(et("Data", d), g, et("Budowa", s), zle, p); dg.setAttribute("aria-label", "Popraw wpis"); dg.append(c); dg.addEventListener("close", () => dg.remove()); document.body.append(dg); dg.showModal();
}
/* zapisany wpis: ten sam identyfikator znika, a poprawiony wchodzi na jego miejsce */
export const poprawZapisany = (d, e, po) => popraw({ w: { d, f: e.f, t: e.t, s: e.s }, bez: [e.id], ok: (v) => { Q().del(d, e.id); if (!(Q().st().days[d] || []).length) delete Q().st().days[d]; Q().add(v.d, v.s, v.f, v.t); Q().toast("Poprawiono: " + Q().fmtT(v.f) + "–" + Q().fmtT(v.t) + " · " + v.s); po(v); } });
window.IQ.wpis = { popraw, poprawZapisany };

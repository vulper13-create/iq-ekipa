/* Jedna lista budow dla calej aplikacji: piec wbudowanych (wSiteEd = zmiany w ich danych) i dodane na telefonie (wSites). */
const BASE = [
  { id: "W", n: "Hala Wilanów", page: "Budowa.dc.html", ty: "Elektryka", a: "ul. Przyczółkowa 15, Warszawa", st: "2026-03-02", en: "2027-01-29" },
  { id: "U", n: "Światłowód Ursynów", page: "BudowaUrsynow.dc.html", ty: "Światłowód", a: "ul. Kajakowa 7, Warszawa", st: "2026-06-15", en: "2027-02-26" },
  { id: "M", n: "Biurowiec Mokotów", page: "BudowaMokotow.dc.html", ty: "Elektryka", a: "ul. Służewiecka 22, Warszawa", st: "2026-08-03", en: "2027-01-15" },
  { id: "S", n: "Szkoła", page: "BudowaSzkola.dc.html", ty: "Elektryka", a: "ul. Szkolna 3, Warszawa", st: "2026-12-14", en: "2027-04-30" },
  { id: "R", n: "RĘKA", page: "BudowaReka.dc.html", ty: "Światłowód", a: "", st: "2026-12-01", en: "2027-02-12" }
];
const DEF = { c: "", m: "Jarosław L.", stt: "W toku", need: 3 };
const lj = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "") || d; } catch { return d; } };
const ls = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const MON = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
/* dawniej terminy wpisywano slowami ("2 gru", "4.01.2027") */
export const iso = (t, after) => {
  t = String(t || "").trim().toLowerCase(); if (/^\d{4}-\d\d-\d\d$/.test(t)) return t;
  const m = /^(\d{1,2})[ .\/-]+([a-ząćęłńóśźż]{3,}|\d{1,2})\.?(?:[ .\/-]+(\d{4}))?/.exec(t); if (!m) return "";
  const k = /^\d/.test(m[2]) ? +m[2] - 1 : MON.findIndex((x) => m[2].startsWith(x) || (x === "maj" && m[2].startsWith("maja"))); if (k < 0 || k > 11 || +m[1] < 1 || +m[1] > 31) return "";
  const f = (y) => y + "-" + ("0" + (k + 1)).slice(-2) + "-" + ("0" + m[1]).slice(-2), now = new Date().getFullYear();
  if (m[3]) return f(+m[3]); if (after) { const y = +after.slice(0, 4); return f(y) < after ? f(y + 1) : f(y); }
  return [now - 1, now, now + 1].map(f).sort((a, b) => Math.abs(Date.parse(a) - Date.now()) - Math.abs(Date.parse(b) - Date.now()))[0]; /* bez roku: najblizsza taka data */
};
export const pl = (d) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ""); return m ? +m[3] + " " + MON[+m[2] - 1] + " " + m[1] : ""; };
const own = () => { const L = lj("wSites", []); let ch = 0; L.forEach((x, i) => { if (!x.id) { x.id = "N" + i; ch = 1; } if (x.st && !/^\d{4}-/.test(x.st)) { x.st = iso(x.st); ch = 1; } if (x.en && !/^\d{4}-/.test(x.en)) { x.en = iso(x.en, x.st); ch = 1; } }); if (ch) try { ls("wSites", L); } catch { } return L; };
const all = () => { const E = lj("wSiteEd", {}); return BASE.map((b) => ({ ...DEF, ...b, ...(E[b.id] || {}), id: b.id, n: b.n, page: b.page, base: true, ed: !!E[b.id] })).concat(own().map((x) => ({ ...DEF, ...x, page: "BudowaNowa.dc.html", base: false }))); };
const by = (id) => all().find((s) => s.id === id);
const on = () => all().filter((s) => s.stt !== "Zakończona");
const curId = () => localStorage.getItem("wSite") || "W";
const pick = (id) => { try { localStorage.setItem("wSite", id); } catch { } };
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const span = (s) => {
  if (!s.st && !s.en) return null; const p = new Date(), t = p.getFullYear() + "-" + ("0" + (p.getMonth() + 1)).slice(-2) + "-" + ("0" + p.getDate()).slice(-2);
  const o = { t: (pl(s.st) || "?") + " – " + (pl(s.en) || "?"), w: 0, s: "" }; if (!s.st || !s.en) return o;
  const all = days(s.st, s.en), d = days(s.st, t); if (all <= 0) return o;
  o.w = Math.max(0, Math.min(100, Math.round(d / all * 100))); o.s = d < 0 ? "Start za " + -d + " dni" : d > all ? "Po terminie o " + (d - all) + " dni" : "Dzień " + d + " z " + all + " · zostało " + (all - d) + " dni"; return o;
};
/* zmiana nazwy dodanej budowy: przenies to, co telefon zapisal pod stara nazwa */
const move = (a, b) => {
  for (const k of ["iqSiteCol", "iqSiteLoc", "iqEntry"]) { const o = lj(k, {}); if (o[a] !== undefined) { o[b] = o[a]; delete o[a]; ls(k, o); } }
  const P = lj("iqSitePhotos", []); if (P.some((p) => p.site === a)) { P.forEach((p) => { if (p.site === a) p.site = b; }); ls("iqSitePhotos", P); }
  const d = window.IQ.st(); Object.values(d.days || {}).forEach((L) => L.forEach((e) => { if (e.s === a) e.s = b; })); if (d.site === a) d.site = b; window.IQ.save(); if (window.IQ.prj) window.IQ.prj.rename(a, b); if (window.IQ.plan) window.IQ.plan.rename(a, b);
};
const F = ["n", "c", "a", "ty", "st", "en", "m", "stt", "need", "col"];
/* zwraca tekst bledu albo "" */
function put(id, v) {
  const n = String(v.n || "").trim().replace(/\s+/g, " "), x = {}; F.forEach((k) => { if (v[k] !== undefined) x[k] = typeof v[k] === "string" ? v[k].trim() : v[k]; }); x.n = n;
  if (!n) return { err: "Wpisz nazwę budowy." };
  if (all().some((s) => s.id !== id && s.n.toLowerCase() === n.toLowerCase())) return { err: "Budowa o tej nazwie już jest na liście." };
  if (x.st && x.en && x.en < x.st) return { err: "Termin zakończenia jest przed startem." };
  try {
    const b = BASE.find((s) => s.id === id);
    if (b) { const E = lj("wSiteEd", {}); delete x.n; E[id] = x; ls("wSiteEd", E); return { id }; }
    const L = own(), o = L.find((s) => s.id === id);
    if (o) { const was = o.n; Object.assign(o, x); ls("wSites", L); if (was !== n) move(was, n); return { id }; }
    x.id = "N" + Date.now().toString(36); L.push(x); ls("wSites", L); return { id: x.id };
  } catch { return { err: "Brak miejsca w pamięci telefonu. Nie zapisano." }; }
}
const del = (id) => { ls("wSites", own().filter((s) => s.id !== id)); if (curId() === id) pick("W"); };
const el = (t, p, ...c) => { const e = document.createElement(t); Object.entries(p).forEach(([k, v]) => k in e && k !== "style" ? (e[k] = v) : e.setAttribute(k, v)); e.append(...c); return e; };
/* zmiana budowy zostawia na tej samej zakladce; [Hala Wilanow, pozostale] */
const TAB = [[/^Harmonogram(Budowy)?\./, "Harmonogram", "HarmonogramBudowy"], [/^(Projekt|ProjektReka|PlanMoj|PlanyBudowy)\./, "Projekt", "PlanyBudowy"], [/^Zdjecia(Budowy)?\./, "Zdjecia", "ZdjeciaBudowy"], [/^Historia(Budowy)?\./, "Historia", "HistoriaBudowy"]];
const same = (s) => { const h = location.hash.slice(1), t = TAB.find((x) => x[0].test(h)); return !t ? s.page : (s.id === "W" ? t[1] : s.id === "R" && t[1] === "Projekt" ? "ProjektReka" : t[2]) + ".dc.html"; };
/* granatowa lista w naglowku */
function menu(box) {
  if (!box.querySelector('a[href="BudowaSzkola.dc.html"]')) return; const c = box.querySelector(".cur"), was = c && c.textContent, cur = box.hasAttribute("data-now") ? (by(curId()) || {}).n : was;
  box.style.maxHeight = "62vh"; box.style.overflowY = "auto";
  box.replaceChildren(...on().map((s) => { const a = el("a", { href: same(s), className: s.n === cur ? "cur" : "" }, s.n); a.dataset.site = s.id; return a; }));
  if (!all().some((x) => window.IQ.site.can(x))) return; /* zwykly pracownik nie widzi edycji */
  const e = el("a", { href: "EdytujBudowe.dc.html", style: "font-size:15px;color:#C9D2E3;border-top:1px solid rgba(255,255,255,.18)" }, "✎ Edytuj budowy"), k = all().find((s) => s.n === cur); e.dataset.site = k ? k.id : "W"; box.append(e);
}
/* listy wyboru: dopisz dodane budowy, schowaj zakonczone */
function fill(sel) {
  const O = [...sel.options], r = O.find((o) => o.value === "RĘKA"); if (!r || !O.some((o) => o.value === "Szkoła")) return; const A = all(); let last = r;
  A.filter((s) => !s.base).forEach((s) => { const o = el("option", { value: s.n }, s.n); last.after(o); last = o; });
  const want = sel.getAttribute("data-value"); A.filter((s) => s.stt === "Zakończona" && s.n !== want).forEach((s) => { const o = [...sel.options].find((x) => x.value === s.n); if (o) o.remove(); });
}
/* strona wbudowanej budowy: pokaz zmienione dane */
function page(frame, base) {
  const s = BASE.find((b) => b.page === base + ".dc.html"); if (!s) return; pick(s.id); const x = by(s.id); window.IQ.site.patch(frame, x); if (!x.ed) return;
  const h = frame.querySelector(".top h1"), sm = frame.querySelector(".top small"); if (h) h.textContent = x.n + (x.ty ? " · " + x.ty.toLowerCase() : ""); if (sm && x.stt !== "W toku") sm.textContent = "Budowa " + x.stt.toLowerCase();
  const a = frame.querySelector('.body a[href*="google.com/maps"]'); if (a && x.a) { a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(x.a); a.setAttribute("aria-label", "Otwórz w Google Maps: " + x.a); const t = a.querySelector(".t"); if (t) t.textContent = x.a; }
  const l = [...frame.querySelectorAll(".body .s")].find((e) => e.textContent.trim() === "Czas trwania"), p = span(x);
  if (l && p) { const row = l.parentElement, bar = row.nextElementSibling, d = bar && bar.nextElementSibling; row.querySelector("b").textContent = p.t; if (bar && bar.firstElementChild) bar.firstElementChild.style.width = p.w + "%"; if (d) d.textContent = p.s; }
  const has = [...frame.querySelectorAll(".body .s")].some((e) => e.textContent.trim() === "Kierownik budowy");
  if (!has && l) l.parentElement.before(el("div", { className: "row", style: "justify-content:space-between;margin-bottom:6px" }, el("span", { className: "s" }, "Kierownik budowy"), el("b", { style: "font-size:14px" }, x.m)));
  const k = !has ? null : [...frame.querySelectorAll(".body .s")].find((e) => e.textContent.trim() === "Kierownik budowy"), nm = k && k.previousElementSibling; /* inna osoba = stary numer juz nie pasuje */
  if (nm && nm.textContent.trim() !== x.m) { nm.textContent = x.m; const tel = k.closest(".row").querySelector('a[href^="tel:"]'); if (tel) tel.remove(); }
}
document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("[data-site][href]"); if (!a) return; pick(a.dataset.site); if (a.getAttribute("href") === location.hash.replace("#", "")) { e.preventDefault(); e.stopPropagation(); window.IQ.again(); } }, true);
export const S = { all, on, by, curId, pick, put, del, span, pl, iso, menu, fill, page,
  names: () => on().map((s) => s.n),
  /* dodana budowa dla ekranow Harmonogram / Plany / Zdjecia / Historia */
  sub(id) { const s = by(id); return s && !s.base ? { n: s.n, page: s.page, col: "#BE123C" } : null; } };

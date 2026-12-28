// Dodaj godziny > Wklej z notatnika albo wczytaj plik: rozpoznaje daty i godziny w zwyklym tekscie, pokazuje podglad i jednym przyciskiem wpisuje kazdy dzien.
import { el, btn } from "./zdrowie.js?v=258";
const Q = () => window.IQ, F = "'Plus Jakarta Sans',sans-serif", p2 = (n) => String(n).padStart(2, "0");
const bez = (s) => s.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const MIES = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paz", "lis", "gru"], WD = [/^(pn|pon|poniedzial\w*)$/, /^(wt|wto|wtor\w*)$/, /^(sr|sro|srod\w*)$/, /^(cz|czw|czwart\w*)$/, /^(pt|pia|piat\w*)$/, /^(sb|so|sob|sobot\w*)$/, /^(nd|ndz|nie|niedz\w*)$/];
const mies = (w) => (/^(sty(cz\w*)?|lut\w*|mar(z\w*|c\w*)?|kwi\w*|maj\w*|cze(rw\w*)?|lip\w*|sie(rp\w*)?|wrz\w*|paz\w*|lis\w*|gru\w*)$/.test(w) ? MIES.indexOf(w.slice(0, 3)) + 1 : 0);
const G = "(\\d{1,2})(?:[:.,]?([0-5]\\d))?", ZAKR = new RegExp("(?:od\\s*)?(?<!\\d)" + G + "\\s*(?:-|–|—|do)\\s*" + G + "(?![\\d])(?!\\s*(?:h|godz))", "g");
/* dzien.miesiac na poczatku linii; 7.10-15.00 to godziny, a 9-12 jest data tylko wtedy, gdy dalej sa godziny */
const dmr = (l, bezDaty) => {
  const m = /^(\d{1,2})\s?([./-])\s?(\d{1,2})(?:\s?[./-]\s?(\d{4}|\d{2})(?![\d:.]))?(?!\d|:\d)\.?(?:\s*r\b\.?)?[\s,:;)(–-]*/.exec(l); if (!m || +m[1] < 1 || +m[1] > 31 || +m[3] < 1 || +m[3] > 12) return null;
  const r = [m[0], m[1], m[3], m[4]], re = l.slice(m[0].length), z = new RegExp("^" + G + "\\s*(?:-|–|—|do)\\s*" + G + "(?!\\s*(?:h|godz)|[\\d.:])(.*)$").exec(l);
  if (m[4] && m[2] !== "-") return r; if (m[2] === "-") return bezDaty && /\d\s*(-|–|do)\s*\d|\d\s*h/.test(re) ? r : null;
  return z && +z[1] < 25 && +z[3] < 25 && +z[3] * 60 + +(z[4] || 0) > +z[1] * 60 + +(z[2] || 0) && !/\d/.test(z[5]) ? null : r;
};
/* zwraca wiersze { d, f, t, s, nr, txt, err, wolne } */
export function czytaj(tekst, dzis, budowy, dom) {
  const Y = +dzis.slice(0, 4), R = []; let cur = "", mc = 0, rok = Y, blok = "", pusty = false, d0 = 0, ld = 0;
  const plus = (d, n) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return x.getFullYear() + "-" + p2(x.getMonth() + 1) + "-" + p2(x.getDate()); };
  const dt = (d, m, y) => { let Z = y ? (+y < 100 ? 2000 + +y : +y) : 0; const ok = (a) => { const t = new Date(a, m - 1, d); return t.getMonth() === m - 1 && t.getDate() === +d; }; if (!Z) { Z = rok; if (Z === Y && new Date(Z, m - 1, d) - new Date(dzis + "T12:00:00") > 60 * 864e5) Z--; } return ok(Z) ? `${Z}-${p2(m)}-${p2(d)}` : ""; };
  /* sam numer dnia bierze miesiac z poprzedniej linii; po 30 dzien 1 to juz nastepny miesiac */
  const sam = (x) => { d0 = 1; if (ld && +x < ld - 20) { mc++; if (mc > 12) { mc = 1; rok++; } } return dt(x, mc, rok); };
  const B = budowy.map((n) => [n, bez(n)]).sort((a, b) => b[1].length - a[1].length), bud = (l) => { const w = bez(l), W = w.split(/[^a-z0-9]+/).filter((x) => x.length > 2); const h = B.find((b) => w.includes(b[1])) || B.find((b) => b[1].split(/[^a-z0-9]+/).some((x) => x.length > 3 && !/^(hala|biurowiec|budowa|swiatlowod)$/.test(x) && W.some((y) => y.length > 3 && (y.startsWith(x.slice(0, Math.max(4, x.length - 2))))))); return h ? h[0] : ""; };
  String(tekst).replace(/\r/g, "").replace(/[\u00a0\u202f\t]/g, " ").replace(/[,;|]\s*(?=(?:pn|pon|wt|śr|sr|czw|cz|pt|pi|sob|sb|ndz|nd|niedz)[a-ząćęłńóśźż]*\.?,?\s+\d|\d{1,2}\.\d{1,2}(?:\.\d{2,4})?\s+\d)/gi, "\n").split("\n").forEach((surowy, i) => {
    let l = surowy.replace(/^[\s*•>_#-]+/, "").trim(); if (!l) return; const nr = i + 1; let d = "", m, jd = 0;
    /* dzien tygodnia mozna pisac przed data; sam wystarcza, wtedy chodzi o ostatni taki dzien */
    const tyg = () => { const x = /^([^\s\d.,:;()-]+)[.,:;]?\s*/.exec(l); if (!x) return -1; const k = WD.findIndex((r) => r.test(bez(x[1]))); if (k >= 0) l = l.slice(x[0].length).replace(/^[-–,:(\s]+/, ""); return k; }; let wd = tyg();
    if ((m = /^(dzis(?:iaj)?|dziś|wczoraj|przedwczoraj)[\s,:.-]*/i.exec(l))) { d = plus(dzis, /^przed/i.test(m[1]) ? -2 : /^wcz/i.test(m[1]) ? -1 : 0); l = l.slice(m[0].length); }
    else if ((m = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})[\s,:;.)-]*/.exec(l))) { d = dt(m[3], +m[2], m[1]); if (!d) jd = 1; l = l.slice(m[0].length); }
    else if (mc && (m = /^(\d{1,2})[.):]\s+(?=\S)/.exec(l)) && +m[1] >= 1 && +m[1] <= 31) { d = sam(m[1]); if (!d) jd = 1; l = l.slice(m[0].length); }
    else if ((m = dmr(l, !cur))) { d = dt(m[1], +m[2], m[3]); if (!d) jd = 1; l = l.slice(m[0].length); }
    else if ((m = /^(\d{1,2})\.?\s+([^\s\d.,:;-]+)\.?(?:\s+(\d{4}))?(?:\s*r\.?)?[\s,:;)-]*/.exec(l)) && mies(bez(m[2]))) { d = dt(m[1], mies(bez(m[2])), m[3]); if (!d) jd = 1; l = l.slice(m[0].length); }
    else if ((m = /^([^\s\d.,:;-]+)\.?(?:\s+(\d{4}))?\s*:?$/.exec(l)) && mies(bez(m[1]))) { mc = mies(bez(m[1])); rok = m[2] ? +m[2] : mc > +dzis.slice(5, 7) ? Y - 1 : Y; cur = ""; ld = 0; return; }
    else if (mc && (m = /^(\d{1,2})(?:[.):]\s*|\s*[-–]\s+|\s+|$)/.exec(l)) && +m[1] >= 1 && +m[1] <= 31 && !new RegExp("^" + G + "\\s*(?:-|–|—|do)\\s*" + G + "\\s*$").test(l) && !(pusty && /^\d{1,2}\s+\d{1,2}$/.test(l)) && (l === m[0] || /\d|woln|urlop|l4/i.test(l.slice(m[0].length)))) { d = sam(m[1]); if (!d) jd = 1; l = l.slice(m[0].length); }
    if (d || jd) { if (wd < 0) wd = tyg(); } else if (wd >= 0) { const dw = (new Date(dzis + "T12:00:00").getDay() + 6) % 7; d = plus(dzis, -((dw - wd + 7) % 7)); }
    if (d) { cur = d; pusty = true; if (!d0 || +d.slice(5, 7) !== mc) { mc = +d.slice(5, 7); rok = +d.slice(0, 4); } } d0 = 0;
    if (d) ld = +d.slice(8); else if (jd) { cur = ""; R.push({ nr, txt: surowy.trim(), err: "nie ma takiej daty" }); return; }
    const s = bud(l), w = bez(l); l = l.replace(/przerw\w*[^,;]*\d+\s*(min\w*|h)?/gi, " ");
    if (!d && !cur && !/\d/.test(l)) { if (s) blok = s; return; }
    if (/\b(wolne|urlop|l4|chorobowe|swieto|nieobecn\w*|nie bylem)\b/.test(w) && !/\d\s*(-|–|do)\s*\d/.test(l)) { if (cur) R.push({ d: cur, wolne: 1, nr, txt: surowy.trim() }); return; }
    const H = [], dod = (f, t) => H.push([f, t]); let z; ZAKR.lastIndex = 0;
    while ((z = ZAKR.exec(l))) { const a = +z[1] * 60 + +(z[2] || 0), b = +z[3] * 60 + +(z[4] || 0); if (+z[1] <= 24 && +z[3] <= 24) dod(a, b); }
    if (!H.length && (z = /(?:od\s*)?(\d{1,2})[:.](\d\d)\D+(\d{1,2}(?:[.,]\d+)?)\s*(?:h|godz)/i.exec(l))) dod(+z[1] * 60 + +z[2], +z[1] * 60 + +z[2] + Math.round(parseFloat(z[3].replace(",", ".")) * 60));
    if (!H.length && (z = /(\d{1,2}):([0-5]\d)\s*(?:h|godz)/i.exec(l))) dod(420, 420 + +z[1] * 60 + +z[2]);
    /* same dwie liczby obok siebie: 7 17 to od 7 do 17 */
    if (!H.length && (z = new RegExp("^\\s*" + G + "\\s+" + G + "(?![\\d.,:]|\\s*(?:h|godz))").exec(l)) && +z[1] < 25 && +z[3] < 25 && +z[3] * 60 + +(z[4] || 0) > +z[1] * 60 + +(z[2] || 0)) dod(+z[1] * 60 + +(z[2] || 0), +z[3] * 60 + +(z[4] || 0));
    if (!H.length && (z = /(\d{1,2}(?:[.,]\d+)?)\s*(?:h\b|godz|g\b)/i.exec(l) || /^\s*[-–:]?\s*(\d{1,2}(?:[.,]\d+)?)\s*(?:$|[^\d:.,]+$)/.exec(l))) { const n = parseFloat(z[1].replace(",", ".")); if (n > 0 && n <= 18) H.push([420, 420 + Math.round(n * 60), 1]); }
    if (H.length) pusty = false;
    if (!H.length) { if (d && !l.trim()) return; if (s && !/\d/.test(l) && !d) { blok = s; return; } if (d || /\d/.test(l)) R.push({ d: cur, nr, txt: surowy.trim(), err: "nie widzę godzin" }); return; }
    H.forEach(([f, t, h]) => R.push({ d: cur, f, t, s: s || blok || dom, nr, txt: surowy.trim(), h, err: !cur ? "nie widzę daty" : cur > dzis ? "ten dzień jeszcze nie nadszedł" : t <= f ? "koniec jest przed początkiem" : t - f > 1080 ? "ponad 18 godzin" : "" }));
  }); return R;
}
const St = { open: false, t: "" };
export function mount(f) {
  const box = f.querySelector("[data-gtekst]"); if (!box) { St.open = false; St.t = ""; return; } const draw = () => {
    const c = el("div", "background:#fff;border-radius:18px;padding:12px;box-shadow:0 1px 0 #DDE3EE;display:flex;flex-direction:column;gap:10px");
    if (!St.open) { const r = el("div", "display:grid;grid-template-columns:1fr 1fr;gap:8px"); r.append(btn("Wklej z notatnika", "padding:0 8px;background:#EAF1FF", async () => { St.open = true; try { St.t = await navigator.clipboard.readText(); } catch { St.t = ""; } draw(); }), plik()); box.replaceChildren(r); return; }
    const h = el("div", "display:flex;align-items:center;justify-content:space-between;gap:8px"); h.append(el("div", `font:800 15px ${F};color:#14213D`, "Godziny z tekstu"), btn("Zamknij", "min-height:38px;padding:0 12px;font-size:13px", () => { St.open = false; St.t = ""; draw(); }));
    const ta = el("textarea", `width:100%;box-sizing:border-box;min-height:110px;border:2px solid #C9D2E3;border-radius:12px;padding:10px 12px;font:500 16px/1.4 ${F};color:#14213D;background:#fff;resize:vertical`); ta.setAttribute("aria-label", "Tekst z godzinami"); ta.placeholder = "01.12 7-15\n02.12 7:00-17:30\n03 7 17\n04 8h\n05 wolne"; ta.value = St.t; const wy = el("div", "display:flex;flex-direction:column;gap:6px"); let cz = 0; ta.addEventListener("input", () => { St.t = ta.value; clearTimeout(cz); cz = setTimeout(pod, 250); });
    function pod() {
      const I = Q().st(), KN = Q().S.names(), dom = KN.includes(I.site) ? I.site : KN[0], R = czytaj(St.t, Q().TODAY, KN, dom), J = {}; R.forEach((x) => { if (x.err || x.wolne) return; const mam = (I.days[x.d] || []).concat(J[x.d] || []); if (mam.some((e) => e.f < x.t && x.f < e.t)) x.err = "ten czas jest już wpisany"; else (J[x.d] = J[x.d] || []).push(x); });
      const D = R.filter((x) => !x.err && !x.wolne); wy.replaceChildren(); if (!St.t.trim()) { wy.append(el("div", `font:500 13px/1.45 ${F};color:#4A5568`, "Każdy dzień w osobnej linii. Rozpoznaję daty (15.12, 15 grudnia, 2026-12-15), dni tygodnia, „wczoraj”, zakresy 7-15 i 7 17 oraz liczbę godzin, np. 8h. Po pierwszej dacie wystarczy sam numer dnia.")); return; } if (!R.length) wy.append(el("div", `font:700 13px ${F};color:#C62F3A`, "Nie znalazłem tu dni z godzinami."));
      R.forEach((x) => { const zle = !!x.err, r = el("div", `display:flex;align-items:center;gap:8px;border-radius:12px;padding:8px 10px;background:${zle ? "#FDECEE" : x.wolne ? "#F2F5FA" : "#E7F6EF"}`), a = el("div", "flex:1;min-width:0"); a.append(el("div", `font:800 14px ${F};color:#14213D`, x.d ? Q().dl(x.d) : "Linia " + x.nr), el("div", `font:600 12.5px/1.35 ${F};color:${zle ? "#9B1C26" : "#4A5568"};overflow-wrap:anywhere`, zle ? "Pomijam: " + x.err + " · „" + x.txt.slice(0, 60) + "”" : x.wolne ? "Dzień wolny, nic nie wpisuję" : x.s + (x.h ? " · sama liczba godzin, start o 7:00" : ""))); r.append(a); if (!x.wolne && x.t > x.f) r.append(el("div", `flex:none;text-align:right;font:800 14px ${F};color:#14213D`, Q().fmtT(x.f) + "–" + Q().fmtT(x.t))); wy.append(r); });
      if (D.length) { const m = D.reduce((a, x) => a + x.t - x.f, 0), dn = new Set(D.map((x) => x.d)).size; wy.append(btn("Wpisz " + dn + (dn === 1 ? " dzień" : " dni") + " · " + Q().fmt(m) + " h", "background:#FFC93C;min-height:54px;font-size:17px;border-radius:16px", () => { D.forEach((x) => Q().add(x.d, x.s, x.f, x.t)); St.open = false; St.t = ""; Q().toast("Wpisano " + Q().fmt(m) + " h, dni: " + dn); Q().back("Main.dc.html"); })); }
    }
    const r2 = el("div", "display:grid;grid-template-columns:1fr 1fr;gap:8px"); r2.append(btn("Wklej ze schowka", "padding:0 8px", async () => { try { St.t = await navigator.clipboard.readText(); draw(); } catch { ta.focus(); Q().toast("Przytrzymaj palec w polu i wybierz Wklej."); } }), plik()); c.append(h, ta, r2, wy); box.replaceChildren(c); pod();
  }, plik = () => { const l = el("label", `display:grid;place-items:center;text-align:center;border-radius:12px;min-height:44px;padding:0 8px;background:#EAF1FF;color:#14213D;font:800 14px ${F};cursor:pointer`, "Wczytaj plik"), i = el("input", "display:none"); i.type = "file"; i.accept = ".txt,.csv,.md,.log,text/*"; i.addEventListener("change", async () => { const p = i.files[0]; if (!p) return; if (p.size > 1e6) return Q().toast("Plik jest za duży. Wybierz zwykły plik tekstowy."); const b = await p.arrayBuffer(); let t = new TextDecoder("utf-8").decode(b); if (t.includes("\uFFFD")) t = new TextDecoder("windows-1250").decode(b); if (/[\x00-\x08]/.test(t)) return Q().toast("To nie jest plik tekstowy. Zapisz go jako .txt."); St.t = t.slice(0, 40000); St.open = true; draw(); }); l.append(i); return l; }; draw();
}

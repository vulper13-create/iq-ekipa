// Rozpoznawanie czesci projektu wykonawczego po tekscie stron. Czyste funkcje, bez dostepu do ekranu i sieci.
// Wejscie: strony [{ w, h, lines: [tekst] }]. Dziala na spisie tresci, spisie rysunkow i tabelkach rysunkowych; bez nich na slowach kluczowych.
export const CATS = [
  ["rzut", "Rzuty kondygnacji", "#2F6FED"], ["szafa", "Szafy i punkty dystrybucyjne", "#6D4AE8"], ["rozdz", "Rozdzielnice elektryczne", "#C2410C"], ["schemat", "Schematy sieci", "#0E7490"], ["wifi", "Mapy zasięgu Wi-Fi", "#12805A"], ["sytu", "Plan sytuacyjny", "#4B7A0F"], ["rys", "Inne rysunki", "#475569"],
  ["gniazda", "Tabele: gniazda i kable", "#2F6FED"], ["kros", "Tabele: połączenia krosowe", "#6D4AE8"], ["urz", "Tabele: urządzenia", "#0E7490"], ["pom", "Tabele: pomieszczenia", "#4B7A0F"], ["tab", "Inne tabele", "#475569"],
  ["prace", "Opis: zakres i okablowanie", "#2F6FED"], ["elektr", "Opis: zasilanie i ochrona", "#C2410C"], ["pomiary", "Wymagane pomiary", "#12805A"], ["obl", "Obliczenia", "#B7791F"],
  ["slownik", "Słownik pojęć", "#475569"], ["formal", "Dokumenty formalne", "#94A3B8"], ["inne", "Pozostałe strony", "#94A3B8"]
].map(([k, n, c]) => ({ k, n, c }));
export const ROLES = [
  { k: "all", n: "Cały projekt", c: CATS.map((x) => x.k) },
  { k: "wyk", n: "Wykonawca", c: ["rzut", "szafa", "schemat", "sytu", "gniazda", "pom", "prace"] },
  { k: "el", n: "Elektryk", c: ["rozdz", "rzut", "elektr", "obl", "pomiary"] },
  { k: "pom", n: "Pomiary", c: ["gniazda", "rzut", "pomiary", "wifi", "kros"] }
];
/* krotka nazwa strony na przycisk */
export function short(p) {
  if (p.nm) return p.title.length > 22 ? p.title.slice(0, 21) + "…" : p.title;
  const t = p.title, w = p.cats[0] === "wifi" ? (/istniej/i.test(t) ? "Istn. " : "Plan. ") : "";
  if (p.draw && p.floor) return w + p.floor + (p.bld ? " " + p.bld.replace(/\+/g, "") : "");
  const c = p.draw && /\b(GPD|LPD\.?\d*|G?L?TK\/?\d*|[A-Z]{1,4}[\/.]\d+)\b/.exec(t); if (c) return c[1] + (/lokalizacj/i.test(t) ? " miejsce" : /widok szafy/i.test(t) ? " widok" : "");
  if (p.draw) { const s = t.replace(/^Schemat\s+/i, "").trim(); return (s.length > 20 ? s.slice(0, 19) + "…" : s) || "str. " + p.p; }
  return "str. " + p.p;
}
const sp = (s) => String(s || "").replace(/\s+/g, " ").trim();
export const fold = (s) => sp(s).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function drawingCat(t) {
  const f = fold(t);
  if (/mapa cieplna|heat ?map|wi-?fi|zasieg/.test(f)) return "wifi";
  if (/rozdzielnic|tablic[ay]|\btk\b|zasilani/.test(f) && !/^rzut/.test(f)) return "rozdz";
  if (/szaf|punkt dystrybucyjny|rack/.test(f) && !/^rzut/.test(f)) return "szafa";
  if (/sytuacyjn|zagospodarowani/.test(f)) return "sytu";
  if (/rzut|kondygnacj|przekroj|elewacj|plan (instalacji|parteru|pietra)/.test(f)) return "rzut";
  if (/schemat|topologi/.test(f)) return "schemat";
  return "rys";
}
function sectionCat(t, up) {
  const f = fold(t);
  if (/slownik|terminolog|skrot/.test(f)) return "slownik";
  if (/uprawnieni|oswiadczeni|podstawa opracowan|dysponen|status budynku|spis |zestawienie rysunkow|zalaczni|uzgodnieni/.test(f)) return "formal";
  if (/^tabele|zestawieni/.test(f)) return "tab";
  if (/pomiar/.test(f)) return "pomiary";
  if (/obliczeni|bilans|dobor|spadek/.test(f)) return "obl";
  if (/zasilani|rozdzielnic|obwod|ochrona|elektryczn/.test(f)) return "elektr";
  if (/okablowani|punkt|pracowni|tras|szaf|cel |stan |status|zakres|opis/.test(f)) return up && up !== "prace" && /okablowani|tras/.test(f) ? up : "prace";
  return up || "inne";
}
function tableCat(line) {
  const f = fold(line); if (f.length > 70) return "";
  if (/^(polaczenia krosowe|krosowani)/.test(f)) return "kros";
  if (/^(okablowanie (poziome|pionowe)|zestawienie relacji|lista gniazd|zestawienie gniazd)/.test(f)) return "gniazda";
  if (/^(urzadzenia aktywne|wykaz urzadzen|zestawienie (urzadzen|materialow))/.test(f)) return "urz";
  if (/^wykaz pom/.test(f)) return "pom";
  return "";
}
const NUM = /^(?=[A-Z0-9_.\-/]*\d)[A-Z]{1,5}[A-Z0-9]*[_.\-/ ]?\d{1,3}[A-Z]?$/;

export function scan(pages) {
  const P = pages.map((p) => ({ w: p.w, h: p.h, L: p.lines.map(sp).filter(Boolean) })), all = P.map((p) => p.L.join("\n"));
  /* spis tresci: "2.7.1. Tytul ...... 10" */
  const toc = [], tocP = new Set();
  P.forEach((p, i) => { const h = p.L.map((l) => /^(\d+(?:\.\d+)*)\.?\s*(\D.*?)\s*\.{4,}\s*(\d+)$/.exec(l)).filter(Boolean); if (h.length >= 3) { tocP.add(i); h.forEach((m) => toc.push({ no: m[1], t: sp(m[2]), p: +m[3] })); } });
  /* numer drukowany "str. N" moze byc przesuniety wzgledem numeru w pliku */
  const off = {}; P.forEach((p, i) => { const m = /\bstr(?:ona|\.)\s*(\d+)\b/i.exec(all[i]); if (m && !tocP.has(i)) { const d = i + 1 - +m[1]; off[d] = (off[d] || 0) + 1; } });
  const shift = +(Object.entries(off).sort((a, b) => b[1] - a[1])[0] || [0])[0];
  toc.forEach((s) => { s.p += shift; const up = toc.filter((q) => s.no.startsWith(q.no + ".")).sort((a, b) => b.no.length - a.no.length)[0]; s.c = sectionCat(s.t, up && up.c); });
  /* spis rysunkow: "12. Tytul RZ_12" */
  const idx = new Map(); let idxPage = -1;
  P.forEach((p, i) => { const h = p.L.map((l) => /^\d{1,3}\.?\s+(.+?)\s+(\S+)$/.exec(l)).filter((m) => m && NUM.test(m[2]) && m[1].length > 5); if (/(zestawienie|spis|wykaz) rysunk/i.test(all[i]) && h.length >= 2 && !tocP.has(i)) { idxPage = i; h.forEach((m) => idx.set(m[2], sp(m[1]))); } });
  const out = [], sockets = []; let table = "";
  P.forEach((p, i) => {
    const t = all[i], big = Math.max(p.w, p.h) > 900, block = /Numer rysunku|Nazwa rysunku|Nr rys/i.test(t);
    const r = { p: i + 1, w: Math.round(p.w), h: Math.round(p.h), cats: [], title: "", no: "", draw: false, empty: t.replace(/\D*str\.\s*\d+/, "").replace(/\s/g, "").length < 90 };
    if (i !== idxPage && !tocP.has(i) && (block || (big && p.w > p.h))) {
      r.draw = true;
      const words = t.split(/\s+/); r.no = [...idx.keys()].filter((k) => words.includes(k)).sort((a, b) => b.length - a.length)[0] || words.find((w) => /^(RZ|SCH|RYS|IE|IT|TT|E|T|S)[_.\-]?\d{1,3}$/.test(w)) || "";
      r.title = idx.get(r.no) || sp((p.L.find((l) => /(rzut|schemat|mapa cieplna|plan sytuacyjny|widok|lokalizacja)/i.test(l) && l.length < 160) || "").replace(/^.*?(?=(rzut|schemat|mapa|plan syt|widok|punkt|projektowana lok))/i, "").replace(/\s*\d+\/\d+$/, "")) || "Rysunek, strona " + (i + 1);
      r.cats = [drawingCat(r.title)];
      const f = fold(r.title), fl = /parter/.test(f) ? "Parter" : /piwnic/.test(f) ? "Piwnica" : (m => m ? "Piętro " + m[1] : "")(/(?:pietro|poziom|kondygnacja)\s*\+?(\d)/.exec(f)); r.floor = fl;
      const b = /budynek\s*["„”']?([A-Z](?:\s*\+\s*[A-Z])*)["„”']?/.exec(r.title); r.bld = b ? b[1].replace(/\s/g, "") : "";
      table = ""; out.push(r); return;
    }
    if (tocP.has(i)) { r.cats = ["formal"]; r.title = "Spis treści"; out.push(r); return; }
    if (i === idxPage) { r.cats = ["formal"]; r.title = "Zestawienie rysunków"; out.push(r); return; }
    if (toc.length && i + 1 < Math.min(...toc.map((s) => s.p))) { r.cats = ["formal"]; r.title = i ? "Dane kontaktowe i wstęp" : "Strona tytułowa"; out.push(r); return; }
    /* sekcje na stronie: te, ktore sie tu zaczynaja, plus trwajaca z poprzedniej, jesli strona nie zaczyna sie od nowego naglowka */
    const here = toc.filter((s) => s.p === i + 1), before = toc.filter((s) => s.p < i + 1).pop(), first = p.L.filter((l) => !/str\.\s*\d+$/.test(l))[0] || "";
    const cont = before && !(here[0] && fold(first).startsWith(fold(here[0].no))) ? [before] : [], sec = cont.concat(here);
    const leaf = sec.filter((s) => !sec.some((q) => q.no.startsWith(s.no + ".")));
    let cats = leaf.map((s) => s.c); r.title = leaf.map((s) => s.t).slice(0, 3).join(" · ");
    if (!toc.length) { const c = sectionCat(first, ""); cats = [c]; r.title = first.slice(0, 80); }
    const tabs = []; if (cats.includes("tab") || !toc.length) { if (table) tabs.push(table); p.L.forEach((l) => { const c = tableCat(l); if (c) { tabs.push(c); table = c; } }); }
    if (tabs.length) { cats = cats.filter((c) => c !== "tab").concat(tabs); r.title = [...new Set(tabs)].map((c) => CATS.find((x) => x.k === c).n.replace("Tabele: ", "")).join(" · "); r.title = r.title[0].toUpperCase() + r.title.slice(1); }
    r.cats = [...new Set(cats.length ? cats : ["inne"])]; if (!r.title) r.title = "Strona " + (i + 1);
    p.L.forEach((l) => { const m = /^\d+\s+(\S+)\s+([A-Z][\w.]*\/\d+\/\d+)\s+(PL|PEL|AP|TV|TEL|CCTV)\s+(.+?)\s+(\d{1,4})$/.exec(l); if (m) sockets.push({ pd: m[1], id: m[2], use: m[3], room: sp(m[4].replace(/^(Pomieszczenie|Pom\.?)\s*(nr)?\s*/i, "").replace(/\s*[–-]\s*$/, "")), len: +m[5], p: i + 1 }); });
    out.push(r);
  });
  const g = (re, T) => { for (const t of T) { const m = re.exec(t); if (m) return sp(m[1]); } return ""; }, OB = "(?:Szko[łl]a|Przedszkole|Hala|Budynek|Biurowiec|Szpital|Urz[ąa]d|Zesp[óo][łl]|Osiedle|Dom )";
  /* nazwa obiektu: najpierw z tabelki rysunkowej, potem z pierwszych stron */
  const object = g(new RegExp("^(" + OB + "[^\\n]{4,90}(?:\\.\\s*\\n[^\\n]{3,60})?)", "m"), all.filter((t, i) => out[i] && out[i].draw)) || g(new RegExp("(" + OB.replace("Szko[łl]a", "Szko[łl]\\S+") + "[^\\n]{4,90})"), all.slice(0, 3));
  return { pages: out, sockets, object: /\.$/.test(object) ? object.replace(/\s+im\..*$/, "") : object, no: g(/\b(\d{6,8})\s+Wersja/i, all.slice(0, 3)) || g(/Nr projektu:?\s*(\d\S+)/i, all.slice(0, 3)), toc: toc.length, index: idx.size };
}

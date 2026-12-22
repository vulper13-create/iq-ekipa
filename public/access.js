// Dostep wedlug roli (Ustawienia > Role i widocznosc, wspolne dla ekipy) i Personalizacja (co ukryc, tylko w tym telefonie).
// Uwaga: to porzadkuje menu. Wspolne konto i dane w przegladarce nie sa pelnym zabezpieczeniem; to zapewni dopiero docelowy serwer.
const lj = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
/* [klucz, nazwa, opis, ekrany] */
export const MODS = [
  ["tab", "Tablica i czat", "Ogłoszenia, wiadomości", /^(Tablica|Czat|Dm|NoweOgloszenie|NowaGrupa|Przeczytali)/],
  ["own", "Budowa", "Info, harmonogram, plany, zdjęcia, historia", /^(Budowa|Harmonogram|Projekt|Plany|WczytajPlan|Zdjecia|Historia|EdytujBudowe)/],
  ["all", "Lista budów", "Wszystkie budowy i dodawanie nowych", /^(Budowy|NowaBudowa)$/],
  ["plan", "Harmonogram firmy", "Planowanie ludzi, dostępność, wnioski urlopowe", /^(Planowanie|Dostepnosc|Kierownik)$/],
  ["team", "Lista ekipy", "Imiona i kontakty", /^(EkipaLista|EkipaProfil|Ekipy)$/],
  ["card", "Dane pracowników", "Karta pracownika, dodawanie i edycja osób", /^(KartaPracownika|NowaOsoba|EdytujOsobe)$/],
  ["earn", "Moje zarobki", "Własne stawki i premie", /^Finanse/],
  ["fin", "Finanse firmy", "Koszty budów, zakupy, wersja komputerowa", /^Firma(Finanse|Wydatki|Zakupy)$/],
  ["inv", "Faktury", "Zatwierdzanie i płatności", /^FirmaFaktury$/],
  ["mag", "Magazyn i narzędzia", "Stan, przyjęcia, wydania", /^(Magazyn|Materialy|EdytujMaterial|NowyMaterial|PrzelozTowar|PrzyjmijTowar|Sprzet|EdytujSprzet|NowySprzet|MapaSprzet|SkanerQR)$/],
  ["fleet", "Flota", "Auta i przeglądy", /^(Flota|Auto|EdytujPojazd|NowyPojazd|MapaFlota)/],
  ["set", "Role i ustawienia", "Zmiana uprawnień", /^RoleWidocznosc$/]
];
const DEFR = { "Monter": ["tab", "own", "team", "earn", "mag", "fleet"], "Brygadzista": ["tab", "own", "team", "earn", "mag", "fleet", "plan"], "Kierownik budowy": ["tab", "own", "all", "plan", "team", "card", "earn", "mag", "fleet", "fin", "inv"], "Księgowy": ["tab", "all", "fin", "inv", "earn"], "Biuro": ["tab", "own", "all", "plan", "team", "card", "earn", "fin", "mag", "fleet", "set"], "Administrator": MODS.map((m) => m[0]) };
const DP = { "Kierownik": "Kierownik budowy", "Jarosław L.": "Kierownik budowy", "Kamil K.": "Brygadzista", "Jakub D.": "Brygadzista", "Rafał R.": "Biuro" };
const pills = (id) => Object.assign({ n: {}, x: [], a: [], r: {} }, lj("iqPills", {})[id]);
const keys = () => { const p = pills("role"); return Object.keys(DEFR).concat(p.a.map((a) => a[0])).filter((k) => !p.x.includes(k)); };
export const roleOf = (n) => { const K = keys(), k = (pills("osoby").r[n] || [])[0] || DP[n] || "Monter"; return K.includes(k) ? k : K[0]; };
export const modsOf = (role) => (pills("role").r[role] || DEFR[role] || ["tab", "own"]).filter((k) => MODS.some((m) => m[0] === k));
/* tryb edycji = pelne uprawnienia; profil na probe pokazuje aplikacje dokladnie tak, jak widzi ja ta osoba */
const full = () => get("iqDev") === "kod" && !get("iqTest");
const has = (mod) => full() || modsOf(roleOf(get("iqName") || "")).includes(mod);
export const desk = () => !!get("iqName") && has("fin");
const base = (h) => String(h || "").replace(/^#/, "").replace(/\.dc\.html.*$/, "");
const modFor = (h) => MODS.find((m) => m[3].test(base(h)));
const locked = (h) => { const m = modFor(h); return !!m && !has(m[0]); };

/* ---- personalizacja ---- */
const MORE = ["Profil", "Dokumenty", "EkipaLista", "Budowy", "Magazyn", "Sprzet", "Flota", "FirmaFinanse", "Zadania", "Wydatki", "NieobecnoscMenu", "Mapa", "Tablica", "Planowanie"];
const MN = ["Profil", "Dokumenty", "Ekipa", "Budowy", "Materiały", "Narzędzia", "Flota", "Finanse", "Zadania", "Wydatki", "Nieobecności", "Mapa", "Tablica", "Harmonogram"];
const OFF = ["m:Zadania", "m:Wydatki", "m:NieobecnoscMenu", "m:Mapa", "m:Tablica"]; /* domyslnie schowane kafelki */
/* [klucz, nazwa, ekran do sprawdzenia blokady] */
const SEC = [
  ["Dolny pasek", "Dziś i Więcej są zawsze", [["t:Tablica", "Tablica", "Tablica"], ["t:Budowa", "Budowa", "Budowa"], ["t:Czat", "Czat", "Czat"]]],
  ["Menu Więcej", "Kafelki na ekranie Więcej", MORE.map((k, i) => ["m:" + k, MN[i], k])],
  ["Ekran Dziś", "Co widać po otwarciu aplikacji", [["d:Tablica", "Przypomnienie z Tablicy", "Tablica"], ["d:site", "Karta budowy: adres i zadanie"], ["d:DodajGodziny", "Dodaj godziny"], ["d:photo", "Zrób zdjęcie"], ["d:Zglos", "Zgłoś problem"], ["d:DodajWydatek", "Dodaj wydatek"], ["d:NieobecnoscMenu", "Urlop i nieobecność"], ["d:Zadania", "Moje zadania"]]],
  ["Ekran Budowa", "Informacje o budowie i zakładki u góry", [["s:Harmonogram", "Zakładka Harmonogram", "Harmonogram"], ["s:Projekt", "Zakładka Plany", "Projekt"], ["s:Zdjecia", "Zakładka Zdjęcia", "Zdjecia"], ["s:Historia", "Zakładka Historia", "Historia"], ["b:Zabierz", "Lista do zabrania", "Budowa"], ["b:tiles", "Osoby, braki, problemy", "Budowa"], ["b:Zdjęcie wejścia", "Zdjęcie wejścia", "Budowa"], ["b:Na budowie", "Na budowie: protokół, zmiana, zamówienia", "Budowa"], ["b:Statystyki budowy", "Statystyki budowy", "Budowa"], ["b:Dla nowych osób", "Dla nowych osób", "Budowa"], ["b:Ważne telefony", "Ważne telefony", "Budowa"]]]
];
const pers = () => { const v = lj("iqPers", {}); return v && typeof v === "object" ? v : {}; };
const shown = (k) => { const v = pers()[k]; return v === undefined ? !OFF.includes(k) : !!v; };
const flip = (k) => { const P = pers(), v = !shown(k); if (v === !OFF.includes(k)) delete P[k]; else P[k] = v; try { localStorage.setItem("iqPers", JSON.stringify(P)); } catch { window.IQ.toast("Nie zapisano. Brak miejsca w telefonie."); } };

/* po kazdym narysowaniu ekranu: chowa linki do zablokowanych ekranow i rzeczy ukryte w Personalizacji */
function apply(frame, name) {
  const n = base(name), hide = (e) => { if (e) e.style.display = "none"; }, q = (s) => frame.querySelector(s);
  frame.querySelectorAll("a[href]").forEach((a) => { const h = a.getAttribute("href"); if (a.getAttribute("aria-label") !== "Wróć" && (/^[A-Za-z0-9_]+\.dc\.html/.test(h) ? locked(h) : /^desktop\.html/.test(h) && !desk())) hide(a); });
  ["Tablica", "Budowa", "Czat"].forEach((k) => { if (!shown("t:" + k)) hide(q(`.tabs > a[href="${k}.dc.html"]`)); });
  if (n === "Main") {
    if (!shown("d:site")) hide([...frame.querySelectorAll(".body > .card")].find((c) => c.querySelector("select")));
    if (!shown("d:photo")) hide([...frame.querySelectorAll(".body .g2 > label")].find((c) => c.querySelector("input[type=file]")));
    ["Tablica", "DodajGodziny", "Zglos", "DodajWydatek", "NieobecnoscMenu", "Zadania"].forEach((k) => { if (!shown("d:" + k)) hide(q(`.body a[href="${k}.dc.html"]`)); });
    const g = q(".body .g2"), c = g ? [...g.children].filter((e) => e.style.display !== "none").length : 4; if (g && !c) hide(g); else if (c < 3) g.style.gridTemplateRows = "minmax(0,1fr)"; if (c === 1) g.style.gridTemplateColumns = "1fr";
  }
  const seg = frame.querySelector('.seg a[href^="Harmonogram"]') && frame.querySelector(".seg");
  if (seg) ["Harmonogram", "Projekt", "Zdjecia", "Historia"].forEach((k) => { if (!shown("s:" + k)) seg.querySelectorAll(`a[href^="${k}"]:not(.on)`).forEach(hide); });
  if (/^Budowa/.test(n)) {
    if (!shown("b:Zabierz")) hide(q('.body > a[href="Zabierz.dc.html"]')); if (!shown("b:tiles")) hide(q(".body > .tiles"));
    frame.querySelectorAll(".body > .card").forEach((c) => { const t = c.textContent.trim(); SEC[3][2].forEach(([k]) => { if (k.startsWith("b:") && t.startsWith(k.slice(2)) && !shown(k)) hide(c); }); });
  }
}
const more = () => MORE.map((k) => shown("m:" + k) && !locked(k));
/* dane ekranu Personalizacja */
function screen(self) {
  const redraw = () => self.setState({ _r: Date.now() }), me = get("iqName") || "";
  return { info: "Twoja rola: " + window.IQ.L.name("role", roleOf(me)) + ". Wyłącz to, czego nie używasz. Zmiany dotyczą tylko tego telefonu i niczego nie kasują.",
    secs: SEC.map(([t, d, R]) => ({ t, d, rows: R.filter((r) => !r[2] || !locked(r[2])).map(([k, n]) => { const on = shown(k); return { n, on: String(on), bg: on ? "#12805A" : "#C9D2E3", lf: on ? 25 : 3, go: () => { flip(k); redraw(); } }; }) })).filter((s) => s.rows.length),
    ch: Object.keys(pers()).length > 0, reset: () => { try { localStorage.removeItem("iqPers"); } catch { /* brak dostepu */ } redraw(); window.IQ.toast("Przywrócono wszystko."); } };
}
function lock(frame, name) {
  frame.innerHTML = `<div class="ph"><div class="top"><div><small>Brak dostępu</small><h1></h1></div></div><div class="body" style="display:flex;flex-direction:column;gap:12px"><div class="card" style="text-align:center;padding:28px 18px"><div style="font-size:40px" aria-hidden="true">🔒</div><div class="t" style="margin:8px 0 4px">Zablokowane dla Twojej roli</div><div class="s"></div></div><a class="big yellow" href="Main.dc.html" style="text-align:center;text-decoration:none;color:#14213D">Wróć do Dziś</a></div><div class="tabs">${[["Main", "Dziś"], ["Tablica", "Tablica"], ["Budowa", "Budowa"], ["Czat", "Czat"], ["Wiecej", "Więcej"]].map(([h, t]) => `<a class="tb" href="${h}.dc.html">${t}</a>`).join("")}</div></div>`;
  frame.querySelector("h1").textContent = modFor(name)[1]; frame.querySelector(".card .s").textContent = "Rola: " + window.IQ.L.name("role", roleOf(get("iqName") || "")) + ". Jeśli potrzebujesz dostępu, poproś kierownika."; apply(frame, "x");
}
if (typeof window !== "undefined" && window.IQ) window.IQ.ac = { MODS, roleOf, modsOf, locked, apply, more, screen, lock };

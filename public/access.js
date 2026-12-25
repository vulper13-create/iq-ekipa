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
const DEFR = { "Monter": ["tab", "own", "team", "earn", "mag", "fleet"], "Brygadzista": ["tab", "own", "team", "earn", "mag", "fleet", "plan"], "Magazynier": ["tab", "own", "all", "team", "earn", "mag"], "Flotowiec": ["tab", "own", "all", "team", "earn", "fleet"], "Kierownik budowy": ["tab", "own", "all", "plan", "team", "card", "earn", "mag", "fleet", "fin", "inv"], "Księgowy": ["tab", "all", "fin", "inv", "earn"], "Biuro": ["tab", "own", "all", "plan", "team", "card", "earn", "fin", "mag", "fleet", "set"], "Administrator": MODS.map((m) => m[0]) };
const DP = { "Kierownik": "Kierownik budowy", "Jarosław L.": "Administrator", "Kamil K.": "Brygadzista", "Jakub D.": "Brygadzista", "Rafał R.": "Biuro" };
const pills = (id) => Object.assign({ n: {}, x: [], a: [], r: {} }, lj("iqPills", {})[id]);
const keys = () => { const p = pills("role"); return Object.keys(DEFR).concat(p.a.map((a) => a[0])).filter((k) => !p.x.includes(k)); };
export const roleOf = (n) => { const K = keys(), k = (pills("osoby").r[n] || [])[0] || DP[n] || "Monter"; return K.includes(k) ? k : K[0]; };
export const modsOf = (role) => (pills("role").r[role] || DEFR[role] || ["tab", "own"]).filter((k) => MODS.some((m) => m[0] === k));
/* tryb edycji = pelne uprawnienia; profil na probe pokazuje aplikacje dokladnie tak, jak widzi ja ta osoba */
const full = () => get("iqDev") === "kod" && get("iqName") === "Jarosław L." && !get("iqTest");
const all = () => get("iqAllPerm") !== "0"; /* pilotaz: kazdy ma wszystkie uprawnienia; wylaczysz w Tryb programisty > Inne */
const has = (mod) => full() || all() || modsOf(roleOf(get("iqName") || "")).includes(mod);
export const desk = () => !!get("iqName") && has("fin");
const base = (h) => String(h || "").replace(/^#/, "").replace(/\.dc\.html.*$/, "");
const modFor = (h) => MODS.find((m) => m[3].test(base(h)));
const locked = (h) => { const m = modFor(h); return !!m && !has(m[0]); };

/* ---- personalizacja ---- */
const MORE = ["Profil", "Dokumenty", "EkipaLista", "Budowy", "Magazyn", "Sprzet", "Flota", "FirmaFinanse", "Planowanie"];
const MN = ["Profil", "Dokumenty", "Ekipa", "Budowy", "Materiały", "Narzędzia", "Flota", "Finanse", "Harmonogram"];
const OFF = []; /* domyslnie schowane kafelki */
/* [klucz, nazwa, ekran do sprawdzenia blokady] */
const SEC = [
  ["Dolny pasek", "Dziś i Więcej są zawsze", [["t:Tablica", "Tablica", "Tablica"], ["t:Budowa", "Budowa", "Budowa"], ["t:Czat", "Czat", "Czat"]]],
  ["Menu Więcej", "Kafelki na ekranie Więcej", MORE.map((k, i) => ["m:" + k, MN[i], k])],
  ["Żółty przycisk", "Szybka wiadomość i przypomnienie na ekranach", [["f:fab", "Pokazuj żółty przycisk"]]],
  ["Ekran Dziś", "Co widać po otwarciu aplikacji", [["d:Tablica", "Przypomnienie z Tablicy", "Tablica"], ["d:site", "Karta budowy: adres i zadanie"], ["d:DodajGodziny", "Dodaj godziny"], ["d:photo", "Zrób zdjęcie"], ["d:Zglos", "Zgłoś problem"], ["d:DodajWydatek", "Dodaj wydatek"], ["d:NieobecnoscMenu", "Urlop i nieobecność"], ["d:Zadania", "Moje zadania"]]],
  ["Ekran Budowa", "Informacje o budowie i zakładki u góry", [["s:Harmonogram", "Zakładka Harmonogram", "Harmonogram"], ["s:Projekt", "Zakładka Plany", "Projekt"], ["s:Zdjecia", "Zakładka Zdjęcia", "Zdjecia"], ["s:Historia", "Zakładka Historia", "Historia"], ["b:Zabierz", "Lista do zabrania", "Budowa"], ["b:tiles", "Osoby, braki, problemy", "Budowa"], ["b:Zdjęcie wejścia", "Zdjęcie wejścia", "Budowa"], ["b:Na budowie", "Na budowie: protokół, zmiana, zamówienia", "Budowa"], ["b:Statystyki budowy", "Statystyki budowy", "Budowa"], ["b:Dla nowych osób", "Dla nowych osób", "Budowa"], ["b:Ważne telefony", "Ważne telefony", "Budowa"]]]
];
const pers = () => { const v = lj("iqPers", {}); return v && typeof v === "object" ? v : {}; };
const mine = (k) => { const v = pers()[k]; return v === undefined ? !OFF.includes(k) : !!v; };
/* kafel ukryty dla roli (tryb edycji > ikona tarczy); w trybie edycji widac wszystko */
const noFor = (k) => pills("kafle").r[k] || [], allowed = (k) => full() || all() || !noFor(k).includes(roleOf(get("iqName") || ""));
const shown = (k) => mine(k) && allowed(k);
const flip = (k) => { const P = pers(), v = !mine(k); if (v === !OFF.includes(k)) delete P[k]; else P[k] = v; try { localStorage.setItem("iqPers", JSON.stringify(P)); } catch { window.IQ.toast("Nie zapisano. Brak miejsca w telefonie."); } };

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
    if (!shown("b:Zabierz")) hide(q('.body > a[href="Zabierz.dc.html"], .top a[href="Zabierz.dc.html"]')); if (!shown("b:tiles")) hide(q(".body > .tiles"));
    frame.querySelectorAll(".body > .card").forEach((c) => { const t = c.textContent.trim(); SEC.find((s) => s[0] === "Ekran Budowa")[2].forEach(([k]) => { if (k.startsWith("b:") && t.startsWith(k.slice(2)) && !shown(k)) hide(c); }); });
  }
  if (full()) shields(frame, n);
}
/* ---- tryb edycji: kto widzi kafel ---- */
const SHIELD = '<svg width="15" height="15" style="width:15px;height:15px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const SCR = { "d:Tablica": "Tablica", "b:Zabierz": "Budowa" };
const modOf = (k) => { const s = SCR[k] || (/^[md]:/.test(k) ? k.slice(2) : /^b:/.test(k) ? "Budowa" : ""), m = s && modFor(s); return m ? m[0] : ""; };
const sees = (role, k) => { const m = modOf(k); return !noFor(k).includes(role) && (!m || modsOf(role).includes(m)); };
const LABEL = { "Monter": "Zwykły pracownik" };
function tileSheet(k, name) {
  const L = window.IQ.L, S = L.sheet("Kto widzi: " + name, "Dotknij roli, żeby włączyć albo wyłączyć kafel"), F = "'Plus Jakarta Sans',sans-serif", box = document.createElement("div"), note = document.createElement("div"); box.style.cssText = "display:flex;flex-wrap:wrap;gap:12px 10px;padding:8px 6px 4px 2px"; note.style.cssText = `font:600 12.5px/1.4 ${F};color:#4A5568`;
  const draw = (txt) => { box.replaceChildren(); L.keys("role").filter((r) => r !== "Administrator").forEach((r) => { const on = sees(r, k), b = document.createElement("button"); b.setAttribute("aria-pressed", String(on)); b.style.cssText = `position:relative;border:2px solid ${on ? "#14213D" : "#C9D2E3"};background:${on ? "#14213D" : "#fff"};color:${on ? "#fff" : "#14213D"};border-radius:99px;min-height:42px;padding:0 15px;font:700 13.5px ${F};cursor:pointer`; const nm = L.name("role", r); b.textContent = nm === r && LABEL[r] ? LABEL[r] : nm;
    const i = document.createElement("span"); i.style.cssText = "position:absolute;right:-5px;top:-6px;display:grid"; i.innerHTML = `<svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.2" fill="${on ? "#15935B" : "#D22F3A"}" stroke="#fff" stroke-width="1.4"/><g fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8s2-3.6 5-3.6S13 8 13 8s-2 3.6-5 3.6S3 8 3 8z"/><circle cx="8" cy="8" r="1.4"/>${on ? "" : "<path d=\"M3.6 12.4l8.8-8.8\" stroke-width=\"1.7\"/>"}</g></svg>`; b.append(i);
    b.addEventListener("click", () => { const m = modOf(k); let t = ""; if (on) L.setMap("kafle", k, noFor(k).concat([r])); else { L.setMap("kafle", k, noFor(k).filter((x) => x !== r)); if (m && !modsOf(r).includes(m)) { L.setMap("role", r, modsOf(r).concat([m])); t = "Rola „" + b.firstChild.textContent + "” dostała też dostęp do modułu: " + MODS.find((x) => x[0] === m)[1] + "."; } } draw(t); }); box.append(b); });
    note.textContent = (txt ? txt + " " : "") + "Administrator widzi zawsze. Ty w trybie programisty też widzisz wszystko. " + L.info(); };
  draw(""); S.b.append(box, note);
}
function badge(e, k, name) {
  if (!e || e.querySelector(":scope > [data-shield]")) return; const b = document.createElement("span"), part = window.IQ.L.keys("role").some((r) => r !== "Administrator" && !sees(r, k)); b.dataset.shield = k; b.setAttribute("role", "button"); b.tabIndex = 0; b.setAttribute("aria-label", "Kto widzi: " + name);
  b.style.cssText = `position:absolute;${e.classList.contains("card") ? "left" : "right"}:-9px;top:-9px;width:38px;height:38px;display:grid;place-items:center;z-index:3;cursor:pointer`; b.innerHTML = `<span style="width:28px;height:28px;border-radius:50%;display:grid;place-items:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(20,33,61,.35);background:${part ? "#FFC93C" : "#15935B"};color:${part ? "#14213D" : "#fff"}">${SHIELD}</span>`;
  if (getComputedStyle(e).position === "static") e.style.position = "relative"; e.style.overflow = "visible"; const go = (ev) => { ev.preventDefault(); ev.stopPropagation(); tileSheet(k, name); }; b.addEventListener("click", go); b.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") go(ev); }); e.append(b);
}
function shields(frame, n) {
  const q = (s) => frame.querySelector(s), nm = (k) => { for (const s of SEC) { const r = s[2].find((x) => x[0] === k); if (r) return r[1]; } return k; }, put = (k, e) => { if (e && e.style.display !== "none") badge(e, k, nm(k)); };
  if (n === "Wiecej") MORE.forEach((k) => put("m:" + k, q(`.sqg > a[href="${k}.dc.html"]`)));
  if (n === "Main") { put("d:site", [...frame.querySelectorAll(".body > .card")].find((c) => c.querySelector("select"))); put("d:photo", [...frame.querySelectorAll(".body .g2 > label")].find((c) => c.querySelector("input[type=file]"))); ["Tablica", "DodajGodziny", "Zglos", "DodajWydatek", "NieobecnoscMenu", "Zadania"].forEach((k) => put("d:" + k, q(`.body a[href="${k}.dc.html"]`))); }
  if (/^Budowa/.test(n)) { put("b:Zabierz", q('.body > a[href="Zabierz.dc.html"]')); put("b:tiles", q(".body > .tiles")); const S = SEC.find((s) => s[0] === "Ekran Budowa")[2]; frame.querySelectorAll(".body > .card").forEach((c) => { const t = c.textContent.trim(), r = S.find(([k]) => k.startsWith("b:") && t.startsWith(k.slice(2))); if (r) put(r[0], c); }); }
}
const more = () => MORE.map((k) => shown("m:" + k) && !locked(k));
/* dane ekranu Personalizacja */
function screen(self) {
  const redraw = () => self.setState({ _r: Date.now() }), me = get("iqName") || "";
  return { info: "Twoja rola: " + window.IQ.L.name("role", roleOf(me)) + ". Wyłącz to, czego nie używasz. Zmiany dotyczą tylko tego telefonu i niczego nie kasują.",
    secs: SEC.map(([t, d, R]) => ({ t, d, rows: R.filter((r) => (!r[2] || !locked(r[2])) && allowed(r[0])).map(([k, n]) => { const on = mine(k); return { n, on: String(on), bg: on ? "#12805A" : "#C9D2E3", lf: on ? 25 : 3, go: () => { flip(k); redraw(); } }; }) })).filter((s) => s.rows.length),
    ch: Object.keys(pers()).length > 0, reset: () => { try { localStorage.removeItem("iqPers"); } catch { /* brak dostepu */ } redraw(); window.IQ.toast("Przywrócono wszystko."); } };
}
function lock(frame, name) {
  frame.innerHTML = `<div class="ph"><div class="top"><div><small>Brak dostępu</small><h1></h1></div></div><div class="body" style="display:flex;flex-direction:column;gap:12px"><div class="card" style="text-align:center;padding:28px 18px"><div style="font-size:40px" aria-hidden="true">🔒</div><div class="t" style="margin:8px 0 4px">Zablokowane dla Twojej roli</div><div class="s"></div></div><a class="big yellow" href="Main.dc.html" style="text-align:center;text-decoration:none;color:#14213D">Wróć do Dziś</a></div><div class="tabs">${[["Main", "Dziś"], ["Tablica", "Tablica"], ["Budowa", "Budowa"], ["Czat", "Czat"], ["Wiecej", "Więcej"]].map(([h, t]) => `<a class="tb" href="${h}.dc.html">${t}</a>`).join("")}</div></div>`;
  frame.querySelector("h1").textContent = modFor(name)[1]; frame.querySelector(".card .s").textContent = "Rola: " + window.IQ.L.name("role", roleOf(get("iqName") || "")) + ". Jeśli potrzebujesz dostępu, poproś kierownika."; apply(frame, "x");
}
if (typeof window !== "undefined" && window.IQ) window.IQ.ac = { all, MODS, shown, flip, roleOf, modsOf, locked, apply, more, screen, lock };

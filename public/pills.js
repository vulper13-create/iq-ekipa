// Edytowalne listy pigulek (kategorie, rodzaje, jednostki). Nazwy osob, budow i statusy sterujace aplikacja sa poza lista.
// Zapis: localStorage "iqPills" = { id: { n: {klucz: nowa nazwa}, x: [usuniete klucze], a: [[klucz, nazwa, kolor]] } }. Klucz wpisu sie nie zmienia, wiec stare wpisy ida za nowa nazwa.
const F = "'Plus Jakarta Sans',sans-serif", PAL = ["#0E7490", "#B4234F", "#7C3AED", "#4B7A0F", "#B7791F", "#475569", "#2F6FED", "#C2410C"];
const l = (t, w, d, fix) => ({ t, w, d: d.map((x) => (Array.isArray(x) ? x : [x, x, ""])), fix });
const LISTS = {
  foto: l("Rodzaje zdjęć", "Budowa › Zdjęcia", [["Postęp", "Postęp", "#2F6FED"], ["Problem", "Problem", "#C62F3A"], ["Dostawa", "Dostawa", "#12805A"], ["Instalacje", "Instalacje", "#6D4AE8"], ["Brak", "Brak", "#C2410C"], ["Montaż", "Montaż", "#B7791F"]]),
  wyd: l("Kategorie wydarzeń", "Harmonogram, Planowanie", [["Materiał", "Materiał", "#C2410C"], ["Deadline", "Deadline", "#C62F3A"], ["Odbiór", "Odbiór", "#6D4AE8"], ["Ekipa", "Ekipa", "#12805A"]]),
  hist: l("Rodzaje wpisów w historii", "Budowa › Historia", [["dziennik", "Dziennik", "#2F6FED"], ["zgloszenie", "Zgłoszenia", "#C2410C"], ["protokol", "Protokoły", "#12805A"], ["zgoda", "Zgody", "#6D4AE8"], ["zmiana", "Zmiany", "#475569"], ["dostawa", "Dostawy", "#0E7490"]], 1),
  mat: l("Rodzaje wpisów o materiałach", "Historia › Materiały", [["dostawa", "Dostawy", "#12805A"], ["brak", "Braki", "#C62F3A"], ["zuzycie", "Zużycie", "#2F6FED"]], 1),
  jedn: l("Jednostki materiałów", "Nowy materiał", ["m", "szt.", "op.", "kg"]),
  sprz: l("Kategorie narzędzi", "Nowe narzędzie", ["Elektronarzędzia", "Pomiary", "Światłowód", "Dostęp (drabiny)", "Inne"]),
  stan: l("Stanowiska", "Nowa osoba", ["Elektryk", "Monter światłowodów", "Brygadzista", "Kierownik budowy", "Księgowy", "Biuro"]),
  dok: l("Rodzaje dokumentów", "Dodaj dokument", ["Projekt", "Protokół", "Umowa", "Instrukcja", "Zdjęcia", "Inne"]),
  prace: l("Rodzaje prac", "Nowa budowa", ["Elektryka", "Światłowód", "Elektryka + światłowód"]),
  zrob: l("Co zrobiono", "Przekazanie zmiany", ["Trasy kablowe", "Montaż rozdzielnicy RG1", "Ciągnięcie kabli", "Pomiary", "Spawanie światłowodu", "Sprzątanie"]),
  uwagi: l("Uwagi na koniec zmiany", "Przekazanie zmiany", ["Brakuje materiału", "Usterka sprzętu", "Problem na budowie"]),
  co: l("Co się dzieje z materiałem", "Zgłoś materiał", ["Brakuje", "Zużyte", "Uszkodzone", "Dostawa"]),
  kiedy: l("Kiedy potrzebne", "Zgłoś materiał", ["Na dziś", "Na jutro", "W tym tygodniu"]),
  kto: l("Kto zobaczy zgłoszenie", "Wszystkie zgłoszenia", ["Kierownik i ekipa z budowy", "Cała firma", "Kierownik budowy", "Biuro i księgowość", "Kierownik budowy i magazyn", "Kierownik budowy i opiekun floty", "Projektant i kierownik budowy"]),
  kat: l("Kategorie wydatków", "Dodaj wydatek", ["Materiały", "Narzędzia", "Paliwo", "Transport", "Wyżywienie", "Inne"]),
  plac: l("Kto zapłacił", "Dodaj wydatek", ["Moje pieniądze", "Karta firmowa", "Gotówka z firmy"]),
  docw: l("Dokument zakupu", "Dodaj wydatek › Dane do faktury", ["Paragon", "Faktura VAT", "Rachunek"]),
  pomiar: l("Rodzaje pomiarów", "Plan › pinezka Pomiar", ["Rezystancja izolacji", "Ciągłość przewodu", "Tłumienie światłowodu", "Napięcie", "Długość trasy"]),
  role: l("Role", "Role i widoczność", ["Monter", "Brygadzista", "Magazynier", "Flotowiec", "Kierownik budowy", "Księgowy", "Biuro", "Administrator"]),
  kafle: { ...l("Widoczność kafli", "", []), hid: 1 }, /* r: {klucz kafla: [role, ktore go nie widza]} */
  osoby: { ...l("Role osób", "", []), hid: 1 }, /* r: {osoba: [rola]} */
  kond: l("Kondygnacje", "Wczytaj plan", ["Parter", "I piętro", "II piętro"]),
  prot: l("Rodzaje protokołów", "Protokół odbioru", ["Odbiór tras kablowych", "Pomiary elektryczne", "Pomiary światłowodowe", "Odbiór instalacji końcowy"])
};
const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
const row = (id) => Object.assign({ n: {}, x: [], a: [], r: {} }, rd("iqPills", {})[id]);
const setLocal = (id, r) => { const A = rd("iqPills", {}); A[id] = r; wr("iqPills", A); };
const put = (id, r) => { setLocal(id, r); C.push(id); };

/* Wspolny zapis dla calej ekipy: Firestore pills/{lista} = { v: JSON, by, at }. Bez zgody w regulach bazy wszystko dziala jak dotad, tylko na tym telefonie. */
const txt = (v) => typeof v === "string" && v.length > 0 && v.length <= 60;
const clean = (r) => {
  if (!r || typeof r !== "object") return null; const n = {};
  Object.entries(r.n || {}).slice(0, 200).forEach(([k, v]) => { if (txt(v)) n[k] = v; });
  const t = {}; Object.entries(r.r || {}).slice(0, 200).forEach(([k, v]) => { if (txt(k) && Array.isArray(v)) t[k] = v.filter(txt).slice(0, 40); });
  return { n, r: t, x: (Array.isArray(r.x) ? r.x : []).filter(txt), a: (Array.isArray(r.a) ? r.a : []).filter((q) => Array.isArray(q) && txt(q[0]) && txt(q[1])).slice(0, 100).map((q) => [q[0], q[1], /^#[0-9a-f]{6}$/i.test(q[2]) ? q[2] : "#475569"]) };
};
const C = {
  st: "off", t: {},
  set(st) { if (C.st !== st) { C.st = st; if (/^#?Ustawienia/.test(location.hash.slice(1))) redraw(); } },
  start(db, fs, me) {
    if (C.db) return; C.db = db; C.fs = fs; C.me = me || ""; let first = true;
    fs.onSnapshot(fs.collection(db, "pills"), { includeMetadataChanges: true }, (q) => {
      let ch = false; const A = rd("iqPills", {}), seen = [];
      q.forEach((d) => {
        if (d.id === "_google") { const k = d.data().v; if (typeof k === "string" && /^[\w-]{0,80}$/.test(k)) try { k ? localStorage.setItem("iqGKey", k) : localStorage.removeItem("iqGKey"); } catch { } return; }
        if (!LISTS[d.id]) return; seen.push(d.id); if (C.t[d.id]) return; /* wlasnie edytowane tutaj */
        let r = null; try { r = clean(JSON.parse(d.data().v)); } catch { } if (!r) return;
        if (JSON.stringify(clean(A[d.id])) !== JSON.stringify(r)) { A[d.id] = r; ch = true; }
      });
      if (ch) wr("iqPills", A);
      if (!q.metadata.fromCache) { C.set("on"); if (first) { first = false; Object.keys(A).forEach((id) => { if (LISTS[id] && !seen.includes(id)) C.push(id); }); } }
      if (ch) redraw();
    }, (e) => { C.set(e && e.code === "permission-denied" ? "denied" : "off"); });
  },
  push(id) {
    if (!C.db) return; clearTimeout(C.t[id]);
    C.t[id] = setTimeout(() => { delete C.t[id]; if (C.st === "denied") return; const f = C.fs;
      f.setDoc(f.doc(C.db, "pills", id), { v: JSON.stringify(clean(row(id))), by: String(C.me || "?").slice(0, 60), at: f.serverTimestamp() }).catch((e) => { if (e && e.code === "permission-denied") C.set("denied"); });
    }, 700);
  }
};
const all = (id) => { const r = row(id); return LISTS[id].d.concat(r.a).map(([k, n, c]) => ({ k, n: r.n[k] || n, c: c || "#475569", off: r.x.includes(k) })); };
const get = (id) => all(id).filter((x) => !x.off);
const find = (id, k) => all(id).find((x) => x.k === k);
const redraw = () => { try { window.IQ.redraw(); } catch { } };
const el = (tag, css, txt) => { const e = document.createElement(tag); e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
const BTN = `border:0;border-radius:12px;min-height:44px;padding:0 14px;font:800 14px ${F};cursor:pointer;color:#14213D;background:#E3E8F2;flex:none`;

function sheet(title, sub, onClose) {
  const o = document.getElementById("iqPl"); if (o) o.remove();
  const w = el("div", "position:fixed;left:0;right:0;top:0;height:100%;z-index:99970;background:rgba(20,33,61,.45);display:flex;align-items:flex-end;justify-content:center"); w.id = "iqPl";
  const s = el("div", `box-sizing:border-box;width:100%;max-width:560px;max-height:92%;background:#fff;border-radius:24px 24px 0 0;padding:14px 16px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;font-family:${F};color:#14213D;box-shadow:0 -10px 30px rgba(20,33,61,.3)`);
  s.setAttribute("role", "dialog"); s.setAttribute("aria-label", title);
  const h = el("div", "display:flex;align-items:center;gap:10px"), tt = el("div", "flex:1;min-width:0"); tt.append(el("div", "font-size:17px;font-weight:800", title), el("div", "font-size:12px;font-weight:600;color:#4A5568", sub));
  const x = el("button", BTN + ";background:#FFC93C", "Gotowe"); h.append(tt, x);
  const b = el("div", "overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:8px;min-height:0"); s.append(h, b); w.append(s); document.body.append(w);
  const fit = () => { const v = window.visualViewport; if (v) { w.style.height = v.height + "px"; w.style.top = v.offsetTop + "px"; } }; fit();
  const vv = window.visualViewport; if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
  const close = (quiet) => { if (!w.isConnected) return; if (!quiet && onClose) onClose(); w.remove(); if (vv) { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); } window.removeEventListener("hashchange", bye); redraw(); };
  const bye = () => close(); window.addEventListener("hashchange", bye);
  x.addEventListener("click", () => close()); w.addEventListener("click", (e) => { if (e.target === w) close(); });
  return { b, x, close };
}

/* kto dostaje zgloszenie: osoby i czaty przypisane do pigulki; "@budowa" = czat budowy, ktorej dotyczy zgloszenie */
const SITE = "@budowa", TO0 = { "Kierownik i ekipa z budowy": [SITE, "Kierownik"], "Cała firma": ["G:Cała firma"], "Biuro i księgowość": ["G:Biuro"], "Kierownik budowy": ["Kierownik"], "Kierownik budowy i magazyn": ["Kierownik"], "Kierownik budowy i opiekun floty": ["Kierownik"], "Projektant i kierownik budowy": ["Kierownik"] };
const to = (k) => row("kto").r[k] || TO0[k] || [];
const toName = (t, site) => (t === SITE ? "czat budowy" + (site ? " " + site : "") : t.startsWith("G:") ? "czat " + t.slice(2) : t);
/* bez dubli: kto czyta wybrany czat grupowy, nie dostaje jeszcze wiadomosci prywatnej; "Cała firma" zastepuje pozostale czaty */
const split = (k, site) => {
  const T = [...new Set(to(k).map((t) => (t === SITE && site ? (window.IQ.people().g.includes(site) ? "G:" + site : "Kierownik") : t)))], G = T.includes("G:Cała firma") ? ["G:Cała firma"] : T.filter((t) => t === SITE || t.startsWith("G:")), P = T.filter((t) => t !== SITE && !t.startsWith("G:"));
  const seen = (n) => G.some((g) => (g === SITE ? n === "Kierownik" : window.IQ.inGroup(n, g.slice(2))));
  return { send: G.concat(P.filter((n) => !seen(n))), cov: P.filter(seen) };
};
const toTxt = (k, site) => { const { send, cov } = split(k, site); return send.length ? "Dostaną: " + send.map((t) => toName(t, site)).join(", ") + (cov.length ? " (" + cov.join(", ") + ": na czacie, bez prywatnej)" : "") : "Nikt nie jest przypisany, nikt tego nie dostanie."; };
function toBox(k) {
  const w = el("div", "display:flex;flex-direction:column;gap:6px;margin:0 0 6px 20px"), b = el("button", `border:0;background:none;padding:4px 0;min-height:32px;text-align:left;font:700 12.5px/1.35 ${F};color:#2F6FED;cursor:pointer`), p = el("div", "display:none;flex-wrap:wrap;gap:6px");
  const T = window.IQ.people ? window.IQ.people() : { p: [], g: [] };
  const paint = () => {
    const cur = to(k), open = p.style.display !== "none"; b.textContent = toTxt(k) + (open ? " ▴" : " ▾"); b.style.color = cur.length ? "#2F6FED" : "#9B1C26"; b.setAttribute("aria-expanded", String(open)); p.replaceChildren(); if (!open) return;
    const chip = (t, n) => { const on = to(k).includes(t), c = el("button", `border:2px solid #C9D2E3;background:${on ? "#14213D" : "#fff"};color:${on ? "#fff" : "#14213D"};border-radius:99px;min-height:38px;padding:0 12px;font:700 13px ${F};cursor:pointer`, n); c.setAttribute("aria-pressed", String(on));
      c.addEventListener("click", () => { const q = row("kto"), A = to(k); q.r[k] = on ? A.filter((x) => x !== t) : A.concat([t]); put("kto", q); paint(); }); p.append(c); };
    const head = (t) => p.append(el("span", "width:100%;font-size:12px;font-weight:800;color:#6B7690;margin-top:2px", t));
    head("Osoby"); T.p.forEach((n) => chip(n, n)); head("Czaty grupowe"); chip(SITE, "Czat tej budowy"); T.g.forEach((n) => chip("G:" + n, n));
  };
  b.addEventListener("click", () => { p.style.display = p.style.display === "none" ? "flex" : "none"; paint(); }); paint(); w.append(b, p); return w;
}

function edit(id) {
  const L = LISTS[id]; let add = null;
  const commitAdd = () => {
    const t = add ? add.value.trim() : ""; if (!t) return false;
    if (all(id).some((x) => !x.off && x.n.toLowerCase() === t.toLowerCase())) { msg.textContent = "Taka pigułka już jest."; return false; }
    const r = row(id), used = all(id).map((x) => x.k); let k = t; for (let i = 2; used.includes(k); i++) k = t + " " + i;
    r.a.push([k, t, PAL[r.a.length % PAL.length]]); put(id, r); add.value = ""; return true;
  };
  const S = sheet("Edytuj: " + L.t, L.w, commitAdd), list = el("div", "display:flex;flex-direction:column;gap:8px"), msg = el("div", "font-size:12.5px;font-weight:700;color:#9B1C26"); msg.setAttribute("role", "status");
  function draw() {
    list.replaceChildren(); const A = get(id), off = all(id).filter((x) => x.off);
    A.forEach((x) => {
      const r = el("div", "display:flex;align-items:center;gap:8px"), i = el("input", `flex:1;min-width:0;box-sizing:border-box;height:46px;border:1px solid #C9D2E3;border-radius:12px;padding:0 12px;font:700 16px ${F};color:#14213D;background:#fff`), d = el("button", BTN + ";width:46px;padding:0;background:#FDECEC;color:#9B1C26;display:grid;place-items:center");
      i.value = x.n; i.maxLength = 40; i.setAttribute("aria-label", "Nazwa pigułki: " + x.n); d.setAttribute("aria-label", "Usuń: " + x.n); d.disabled = A.length < 2; if (d.disabled) d.style.opacity = ".4";
      d.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';
      i.addEventListener("input", () => { const q = row(id), t = i.value.trim(); if (t) q.n[x.k] = t; put(id, q); });
      i.addEventListener("blur", () => { if (!i.value.trim()) i.value = find(id, x.k).n; });
      i.addEventListener("keydown", (e) => { if (e.key === "Enter") i.blur(); });
      d.addEventListener("click", () => { const q = row(id); q.x.push(x.k); put(id, q); msg.textContent = ""; draw(); });
      r.append(el("span", `flex:none;width:12px;height:12px;border-radius:50%;background:${x.c}`), i, d); list.append(r); if (id === "kto") list.append(toBox(x.k));
    });
    if (off.length) {
      const c = el("div", "display:flex;flex-wrap:wrap;gap:6px;align-items:center"); c.append(el("span", "font-size:12.5px;font-weight:700;color:#4A5568;width:100%", "Usunięte, dotknij, aby przywrócić:"));
      off.forEach((x) => { const p = el("button", `border:2px dashed #C9D2E3;background:#fff;color:#4A5568;border-radius:99px;min-height:38px;padding:0 12px;font:700 13px ${F};cursor:pointer`, "+ " + x.n); p.addEventListener("click", () => { const q = row(id); q.x = q.x.filter((k) => k !== x.k); put(id, q); draw(); }); c.append(p); }); list.append(c);
    }
  }
  draw(); S.b.append(list);
  if (L.fix) S.b.append(el("div", "font-size:12.5px;font-weight:600;color:#4A5568;line-height:1.4", "Te wpisy tworzy sama aplikacja, więc można tu zmieniać nazwy i ukrywać, ale nie dodawać nowych rodzajów."));
  else {
    const r = el("div", "display:flex;gap:8px"); add = el("input", `flex:1;min-width:0;box-sizing:border-box;height:46px;border:2px dashed #C9D2E3;border-radius:12px;padding:0 12px;font:700 16px ${F};color:#14213D;background:#F8FAFD`); add.placeholder = "Nowa pigułka"; add.maxLength = 40; add.setAttribute("aria-label", "Nowa pigułka");
    const go = () => { msg.textContent = ""; if (commitAdd()) draw(); }, b = el("button", BTN + ";background:#14213D;color:#fff", "Dodaj"); b.addEventListener("click", go); add.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); }); r.append(add, b); S.b.append(r);
  }
  S.b.append(msg);
}
/* wybor jednej pigulki, np. rodzaju po zrobieniu zdjecia */
function pick(id, title, cur, cb, sub) {
  const S = sheet(title, sub || "Dotknij rodzaju", null), c = el("div", "display:flex;flex-wrap:wrap;gap:8px"); S.b.append(c);
  get(id).forEach((x) => { const on = x.k === cur, p = el("button", `border:2px solid #C9D2E3;background:${on ? "#14213D" : "#fff"};color:${on ? "#fff" : "#14213D"};border-radius:99px;min-height:44px;padding:0 16px;font:700 14px ${F};cursor:pointer`, x.n); p.addEventListener("click", () => { cb(x.k); S.close(true); }); c.append(p); });
}
/* klucz Google Street View: wspolny dla ekipy, trzymany w bazie (nie w publicznym kodzie) */
function gkey() {
  const save = () => { const k = i.value.trim(); if (k && !/^[\w-]{20,80}$/.test(k)) { m.textContent = "To nie wygląda na klucz Google."; return false; }
    try { k ? localStorage.setItem("iqGKey", k) : localStorage.removeItem("iqGKey"); } catch { }
    if (C.db && C.st !== "denied") C.fs.setDoc(C.fs.doc(C.db, "pills", "_google"), { v: k, by: String(C.me || "?").slice(0, 60), at: C.fs.serverTimestamp() }).catch(() => { }); m.textContent = k ? "Zapisano. Na budowie dotknij „Pobierz”." : "Klucz usunięty."; return true; };
  const S = sheet("Zdjęcia budynków z ulicy", "Klucz Google Street View", null), i = el("input", `box-sizing:border-box;width:100%;height:46px;border:1px solid #C9D2E3;border-radius:12px;padding:0 12px;font:600 16px ${F};color:#14213D;background:#fff`), m = el("div", "font-size:13px;font-weight:700;color:#4A5568;min-height:18px"), b = el("button", BTN + ";background:#14213D;color:#fff", "Zapisz klucz");
  i.value = localStorage.getItem("iqGKey") || ""; i.placeholder = "AIza…"; i.autocomplete = "off"; i.setAttribute("aria-label", "Klucz Google"); m.setAttribute("role", "status"); b.addEventListener("click", save);
  S.b.append(el("div", "font-size:13px;font-weight:600;color:#4A5568;line-height:1.4", "Bez klucza aplikacja pokazuje zdjęcie budynku z lotu. Z kluczem: zdjęcie z ulicy, jeśli Google ma je pod tym adresem."), i, b, m);
}
const OWNER = "Jarosław L."; /* tryb programisty tylko dla wlasciciela */
const owner = () => { const g = (k) => localStorage.getItem(k); if (g("iqName") === OWNER) return true; try { const t = JSON.parse(g("iqTest") || "null"); return !!t && t.from === OWNER; } catch { return false; } };
const on = () => localStorage.getItem("iqDev") === "kod" && owner(); /* wlaczany tylko po wpisaniu kodu (profile.js) */
/* tryb programisty jest zablokowany: piec szybkich dotkniec wersji w "O aplikacji" daje minute na wejscie i wpisanie kodu */
export const WER = "?v=251".slice(3); let stuk = [], okno = 0; const wolno = () => Date.now() < okno, BLOK = "Dostęp zablokowany";
const stuknij = () => { if (!owner()) return; const t = Date.now(); stuk = stuk.filter((x) => t - x < 2500).concat(t); if (stuk.length < 5) return; stuk = []; if (!on()) okno = t + 60000; window.IQ.toast("Takie coś tutaj nie zadziała"); };
/* odbiorcy zgloszenia: trzy pozycje pasuja tylko do swojego formularza i sa tam domyslne */
const KTO1 = { ZglosMaterial: "Kierownik budowy i magazyn", ZglosUsterka: "Kierownik budowy i opiekun floty", ZglosPytanie: "Projektant i kierownik budowy" };
const kto = (base) => { const own = KTO1[base], sp = Object.values(KTO1), R = get("kto").filter((x) => !sp.includes(x.k) || x.k === own); return R.filter((x) => x.k === own).concat(R.filter((x) => x.k !== own)); };
window.IQ.L = {
  gkey, hasG: () => !!localStorage.getItem("iqGKey"), kto, toTxt,
  targets: (k, site) => split(k, site).send,
  start: C.start, shared: () => C.st === "on",
  info: () => (C.st === "on" ? "Zmiany widzi cała ekipa." : C.st === "denied" ? "Zmiany zapisują się na razie tylko na tym telefonie. Wspólny zapis czeka na zgodę w Firebase." : "Brak połączenia ze wspólną bazą. Zmiany zapisują się na tym telefonie."),
  on, WER, stuknij, toggle(po) { const set = (v) => { try { localStorage.setItem("iqDev", v); } catch { } }; if (on()) { set("0"); redraw(); return; } if (!owner() || !wolno()) return window.IQ.toast(BLOK); window.IQ.P.askPin(() => { if (!wolno()) return window.IQ.toast("Minęła minuta. " + BLOK + "."); okno = 0; set("kod"); if (po) po(); }); }, sheet, edit: (id) => { if (on()) edit(id); }, pick,
  ids: () => Object.keys(LISTS).filter((id) => !LISTS[id].hid).map((id) => ({ id, t: LISTS[id].t, w: LISTS[id].w })),
  map: (id, k) => row(id).r[k], setMap(id, k, v) { if (!on()) return; const q = row(id); q.r = { ...q.r, [k]: v }; put(id, q); redraw(); },
  keys: (id) => get(id).map((x) => x.k), names: (id) => get(id).map((x) => x.n), rows: (id) => get(id).map((x) => [x.k, x.n, x.c]),
  name: (id, k) => { const x = find(id, k); return x ? x.n : k; }, col: (id, k) => { const x = find(id, k); return x ? x.c : "#475569"; }, renamed: (id, k) => !!row(id).n[k] && row(id).n[k] !== k,
  first: (id, k) => { const x = find(id, k); return x && !x.off ? x.n : get(id)[0].n; },
  pen: (id, arr) => (on() ? [{ label: "✎ Edytuj", bg: "#FFC93C", fg: "#14213D", go: () => edit(id) }].concat(arr) : arr)
};

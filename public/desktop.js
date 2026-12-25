import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";
import * as DD from "./desk-data.js";
import { desk } from "./access.js?v=223";
import { htmlModal, $, esc, nf, zl, pc, short, norm, chip, bar, UI, saveFold, card, kpi, sub2, TB, tbl, csv, download, bars, line, donut, hbars, openForm, confirmBox, modalClick, closeModal, toast } from "./desk-ui.js";
const { SITES, WORKERS, BRIG, E, MAT, MOVES, REQ, FIN, MONTHS, INV, TASKS, PROT, DOCS, CATS, STAGES, STAGE_IDX, TODAY, iso, D, addD, mLabel, labCost, SUPPLIERS, ORDERS, DIARY, CO, EQUIP, LEAVE, PLAN, APPR, AUDIT, uid, log, persist, recompute, resetDB, mergeForms } = DD;

const fbApp = initializeApp(firebaseConfig);
const auth = getAuth(fbApp);
onAuthStateChanged(auth, (u) => { if (!u || !desk()) location.replace("index.html"); else boot(); });

/* ---------- stan, role ---------- */
const S = { mod: "dash", site: "all", per: "p30", f: {}, tab: {}, sel: null, exp: {}, role: "Właściciel", q: "" };
try { Object.assign(S, JSON.parse(sessionStorage.getItem("iqDesk") || "{}")); } catch {}
try { S.role = localStorage.getItem("iqDeskRole") || S.role; } catch {}
const save = () => { try { sessionStorage.setItem("iqDesk", JSON.stringify({ mod: S.mod, site: S.site, per: S.per, f: S.f, tab: S.tab, exp: S.exp })); localStorage.setItem("iqDeskRole", S.role); } catch {} };
const ROLES = ["Właściciel", "Kierownik", "Księgowa", "Magazynier"];
const MODS = [
  ["dash", "Pulpit", "M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10"],
  ["zlecenia", "Zlecenia i budowy", "M4 20V8l8-5 8 5v12zM9 20v-6h6v6"],
  ["pracownicy", "Pracownicy i brygady", "M16 11a4 4 0 100-8 4 4 0 000 8zM3 21c0-4 3-6 7-6s7 2 7 6M20 21c0-3-1.5-5-4-5.5"],
  ["materialy", "Materiały i magazyn", "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"],
  ["czas", "Czas pracy i rozliczenia", "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2"],
  ["finanse", "Finanse i rentowność", "M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"],
  ["zadania", "Zadania i odbiory", "M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9"],
  ["dok", "Dokumentacja", "M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h6"],
  ["sprzet", "Sprzęt i flota", "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"],
  ["raporty", "Raporty i kontrola", "M3 3v18h18M7 14l4-4 3 3 5-6"],
  ["admin", "Dane i uprawnienia", "M12 15a3 3 0 100-6 3 3 0 000 6zM19 12a7 7 0 00-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 00-2-1.2L14 3h-4l-.6 2.6a7 7 0 00-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 005 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 002 1.2L10 21h4l.6-2.6a7 7 0 002-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"]
];
const TITLE = Object.fromEntries(MODS.map((m) => [m[0], m[1]]));
const ACL = {
  "Właściciel": {},
  "Kierownik": { dash: 1, zlecenia: 2, pracownicy: 2, materialy: 2, czas: 2, finanse: 1, zadania: 2, dok: 2, sprzet: 2, raporty: 1, admin: 0 },
  "Księgowa": { dash: 1, zlecenia: 1, pracownicy: 1, materialy: 1, czas: 1, finanse: 2, zadania: 1, dok: 2, sprzet: 1, raporty: 1, admin: 0 },
  "Magazynier": { dash: 1, zlecenia: 1, pracownicy: 0, materialy: 2, czas: 0, finanse: 0, zadania: 1, dok: 1, sprzet: 2, raporty: 0, admin: 0 }
};
const lvl = (m = S.mod) => (S.role === "Właściciel" ? 2 : ACL[S.role][m] ?? 0);
const canE = (m = S.mod) => lvl(m) >= 2;
const canApprove = () => S.role === "Właściciel" || S.role === "Kierownik";

/* ---------- pomocnicze ---------- */
const sName = (id) => (SITES.find((s) => s.id === id) || { n: id }).n;
const dayDiff = (a, b) => Math.round((D(a) - D(b)) / 864e5);
const dm = (d) => d.slice(8, 10) + "." + d.slice(5, 7);
const PAL = ["#2F6FED", "#14213D", "#9DB8F5", "#8A94A8", "#C9D2E3"];
const SC = { W: "#2F6FED", U: "#14213D", M: "#9DB8F5", S: "#8A94A8", R: "#C9D2E3" };
const scol = (id, i) => SC[id] || PAL[(i || 0) % PAL.length];
const per = () => ({ p7: iso(addD(D(TODAY), -6)), p30: iso(addD(D(TODAY), -29)), m: "2026-12-01", q: "2026-10-01" }[S.per]);
const perLabel = { p7: "Ostatnie 7 dni", p30: "Ostatnie 30 dni", m: "Bieżący miesiąc", q: "Od 1.10.2026" };
const inS = (s) => S.site === "all" || S.site === s;
const EF = () => E.filter((e) => e.d >= per() && inS(e.site));
const tab = (def) => S.tab[S.mod] || def;
const fv = (k) => (S.f[S.mod] || {})[k] || "";
const hrs = (e) => e.h + e.ot;
const weekKey = (d) => { const x = D(d); return iso(new Date(x.getTime() - ((x.getUTCDay() + 6) % 7) * 864e5)); };
const plan = (s) => Math.max(0, Math.min(100, (dayDiff(TODAY, s.start) / Math.max(1, dayDiff(s.end, s.start))) * 100));
const cumCostPct = (s) => (FIN[s.id] ? FIN[s.id].costTotal / Math.max(1, s.budget) * 100 : 0);
const lowMat = () => MAT.filter((m) => m.stock < m.min);
const orderQty = (m) => Math.max(0, Math.ceil(m.min * 2 - m.stock));
const overdue = (t) => t.st !== "Zamknięte" && t.due < TODAY;
const supOf = (m) => m.supplier || ({ Kable: "Kablex", "Światłowody": "Telkom Hurt", Teletechnika: "Telkom Hurt" }[m.cat] || "Elektrohurt Warszawa");
const days = (d) => dayDiff(d, TODAY);
const expChip = (d) => { if (!d) return chip("brak"); const n = days(d); return chip(d + (n < 0 ? " (po terminie)" : n < 45 ? " (" + n + " dni)" : ""), n < 0 ? "r" : n < 45 ? "y" : "g"); };
const mgCls = (p) => (p < 10 ? "neg" : p < 15 ? "warn" : "pos");
const finOf = (ids, months) => { const r = { cert: 0, lab: 0, mat: 0, oth: 0 }; ids.forEach((id) => months.forEach((m) => { const f = FIN[id]; if (!f) return; r.cert += f.cert[m]; r.lab += f.lab[m]; r.mat += f.mat[m]; r.oth += f.oth[m]; })); r.cost = r.lab + r.mat + r.oth; r.mg = r.cert - r.cost; r.mgp = r.cert ? r.mg / r.cert * 100 : 0; return r; };
const monthsIn = () => MONTHS.filter((m) => m >= per().slice(0, 7));
const sitesSel = () => SITES.filter((s) => inS(s.id));
const audit = (txt) => { log(S.role, txt); persist(); };
const after = (txt) => { if (txt) audit(txt); recompute(); persist(); view(); };
const noAccess = () => `<div class="card"><b>Brak dostępu.</b><div class="note">Rola „${esc(S.role)}” nie ma uprawnień do tego modułu. Zmień rolę w prawym górnym rogu.</div></div>`;
MAT.forEach((m) => { if (!m.supplier) m.supplier = supOf(m); });

/* ---------- definicje encji (formularze) ---------- */
const optS = () => SITES.map((s) => [s.id, s.n]);
const optW = () => WORKERS.map((w) => w.n);
const optSup = () => SUPPLIERS.map((s) => s.n);
const nextNo = (arr, pre, key) => { const y = TODAY.slice(0, 4); return pre + "/" + y + "/" + String(arr.length + 100 + 1); };
const ENT = {
  sites: { arr: SITES, name: "zlecenie", lbl: (r) => r.n, mk: () => ({ id: "X" + (SITES.length + 1) + uid().slice(-3), status: "Planowana", stage: "Planowanie", prog: 0, value: 0, budget: 0, mg: 0, start: TODAY, end: iso(addD(D(TODAY), 180)), noise: [1, 1, 1] }),
    fields: [{ k: "n", l: "Nazwa budowy", req: 1 }, { k: "client", l: "Zleceniodawca" }, { k: "addr", l: "Adres", w: 2 }, { k: "status", l: "Status", t: "sel", o: ["Planowana", "W toku", "Odbiory", "Wstrzymana", "Zakończona"] }, { k: "stage", l: "Etap", t: "sel", o: ["Planowanie", "Kanalizacja i kable", "Okablowanie strukturalne", "Instalacje wewnętrzne", "Odbiory", "Zakończona"] }, { k: "start", l: "Start", t: "date" }, { k: "end", l: "Termin", t: "date" }, { k: "value", l: "Wartość kontraktu (zł)", t: "num" }, { k: "budget", l: "Budżet kosztów (zł)", t: "num" }, { k: "prog", l: "Postęp (%)", t: "num" }, { k: "scope", l: "Zakres prac", t: "area" }] },
  workers: { arr: WORKERS, name: "pracownika", lbl: (r) => r.n, mk: () => ({ b: "A", site: "W", rate: 60, comp: [], sep: "", bhp: "", med: "" }),
    fields: [{ k: "n", l: "Imię i nazwisko (np. Kamil K.)", req: 1 }, { k: "role", l: "Rola / stanowisko" }, { k: "b", l: "Brygada", t: "sel", o: Object.entries(BRIG) }, { k: "site", l: "Domyślna budowa", t: "sel", o: optS }, { k: "rate", l: "Stawka (zł/h)", t: "num" }, { k: "comp", l: "Kompetencje", t: "multi", o: ["SEP do 1 kV", "Spawanie światłowodów", "Montaż rozdzielnic", "Pomiary", "Prace na wysokości", "Kat. C", "Koparka"] }, { k: "sep", l: "Ważność uprawnień SEP", t: "date" }, { k: "bhp", l: "Ważność szkolenia BHP", t: "date" }, { k: "med", l: "Ważność badań lekarskich", t: "date" }] },
  mat: { arr: MAT, name: "materiał", lbl: (r) => r.n, mk: () => ({ cat: "Drobne", u: "szt.", price: 0, min: 0, stock: 0, loc: "Garaż", supplier: "" }),
    fields: [{ k: "n", l: "Nazwa materiału", req: 1 }, { k: "cat", l: "Kategoria", t: "sel", o: CATS }, { k: "u", l: "Jednostka" }, { k: "price", l: "Cena jedn. (zł)", t: "num" }, { k: "min", l: "Stan minimalny", t: "num" }, { k: "stock", l: "Stan aktualny", t: "num" }, { k: "loc", l: "Lokalizacja w magazynie" }, { k: "supplier", l: "Domyślny dostawca", t: "sel", o: optSup, opt0: "—" }] },
  inv: { arr: INV, name: "fakturę", lbl: (r) => r.no, mk: () => ({ type: "Koszt", cat: "Materiały", vat: 23, st: "Oczekuje", site: "W", due: TODAY, user: true }),
    fields: [{ k: "no", l: "Numer faktury", req: 1 }, { k: "who", l: "Kontrahent", req: 1 }, { k: "type", l: "Typ", t: "sel", o: ["Koszt", "Przychód"] }, { k: "site", l: "Budowa (MPK)", t: "sel", o: optS }, { k: "cat", l: "Kategoria", t: "sel", o: ["Materiały", "Robocizna", "Sprzęt", "Usługi", "Podwykonawcy", "Roboty", "Inne"] }, { k: "net", l: "Kwota netto (zł)", t: "num", req: 1 }, { k: "vat", l: "VAT (%)", t: "sel", o: [["23", "23%"], ["8", "8%"], ["5", "5%"], ["0", "0% / zw."]] }, { k: "due", l: "Termin płatności", t: "date" }, { k: "st", l: "Status", t: "sel", o: ["Oczekuje", "Opłacona", "Po terminie"] }, { k: "file", l: "Skan / plik faktury", t: "file" }],
    post: (r) => { r.vat = Number(r.vat); r.net = Number(r.net); r.amt = Math.round(r.net * (1 + r.vat / 100) * 100) / 100; r.user = true; } },
  tasks: { arr: TASKS, name: "zadanie", lbl: (r) => r.title, mk: () => ({ type: "Usterka", prio: "Średni", st: "Otwarte", site: "W", due: TODAY, who: "" }),
    fields: [{ k: "title", l: "Tytuł", req: 1, w: 2 }, { k: "type", l: "Typ", t: "sel", o: ["Usterka", "Checklista", "Odbiór"] }, { k: "site", l: "Budowa", t: "sel", o: optS }, { k: "who", l: "Odpowiedzialny", t: "sel", o: optW, opt0: "—" }, { k: "prio", l: "Priorytet", t: "sel", o: ["Wysoki", "Średni", "Niski"] }, { k: "due", l: "Termin", t: "date" }, { k: "st", l: "Status", t: "sel", o: ["Otwarte", "W toku", "Zamknięte"] }] },
  prot: { arr: PROT, name: "protokół", lbl: (r) => r.what, mk: () => ({ d: TODAY, site: "W", res: "Oczekuje" }),
    fields: [{ k: "what", l: "Zakres odbioru", req: 1, w: 2 }, { k: "d", l: "Data", t: "date" }, { k: "site", l: "Budowa", t: "sel", o: optS }, { k: "by", l: "Odbierający (kto podpisuje)" }, { k: "res", l: "Wynik", t: "sel", o: ["Oczekuje", "Przyjęty", "Z uwagami"] }] },
  docs: { arr: DOCS, name: "dokument", lbl: (r) => r.name, mk: () => ({ type: "Dokumentacja", site: "W", d: TODAY, ext: "PDF", kb: 0, who: S.role }),
    fields: [{ k: "name", l: "Nazwa dokumentu", req: 1, w: 2 }, { k: "type", l: "Typ", t: "sel", o: ["Zdjęcie", "Schemat", "Dokumentacja", "Protokół pomiarowy", "Umowa", "Faktura"] }, { k: "site", l: "Budowa", t: "sel", o: optS }, { k: "who", l: "Autor" }, { k: "d", l: "Data", t: "date" }, { k: "file", l: "Plik", t: "file" }] },
  diary: { arr: DIARY, name: "wpis dziennika", lbl: (r) => r.d + " " + sName(r.site), mk: () => ({ d: TODAY, site: "W", crew: 0, who: S.role }),
    fields: [{ k: "d", l: "Data", t: "date" }, { k: "site", l: "Budowa", t: "sel", o: optS }, { k: "weather", l: "Pogoda" }, { k: "crew", l: "Liczba osób na budowie", t: "num" }, { k: "work", l: "Wykonane prace", t: "area", req: 1 }, { k: "notes", l: "Uwagi, utrudnienia", t: "area" }] },
  co: { arr: CO, name: "aneks", lbl: (r) => r.desc, mk: () => ({ d: TODAY, site: "W", st: "Wnioskowany", amt: 0 }),
    fields: [{ k: "desc", l: "Opis zmiany", req: 1, w: 2 }, { k: "d", l: "Data", t: "date" }, { k: "site", l: "Budowa", t: "sel", o: optS }, { k: "amt", l: "Kwota (zł, +/−)", t: "num" }, { k: "st", l: "Status", t: "sel", o: ["Wnioskowany", "Zatwierdzony", "Odrzucony"] }] },
  equip: { arr: EQUIP, name: "pozycję sprzętu", lbl: (r) => r.n, mk: () => ({ type: "Narzędzie", st: "Sprawny", where: "Garaż", nr: "", rev: "" }),
    fields: [{ k: "n", l: "Nazwa", req: 1 }, { k: "type", l: "Rodzaj", t: "sel", o: ["Pojazd", "Narzędzie", "Miernik", "Inne"] }, { k: "nr", l: "Nr seryjny / rejestracyjny" }, { k: "where", l: "Gdzie jest (budowa / osoba)" }, { k: "st", l: "Stan", t: "sel", o: ["Sprawny", "Do przeglądu", "Usterka", "Wypożyczony"] }, { k: "rev", l: "Następny przegląd / legalizacja", t: "date" }] },
  leave: { arr: LEAVE, name: "wniosek", lbl: (r) => r.w + " " + r.type, mk: () => ({ from: TODAY, to: TODAY, type: "Urlop", st: "Czeka" }),
    fields: [{ k: "w", l: "Pracownik", t: "sel", o: optW, req: 1 }, { k: "type", l: "Rodzaj", t: "sel", o: ["Urlop", "L4", "Spóźnienie", "Inna nieobecność"] }, { k: "from", l: "Od", t: "date" }, { k: "to", l: "Do", t: "date" }, { k: "st", l: "Status", t: "sel", o: ["Czeka", "Zatwierdzony", "Odrzucony", "Zgłoszone"] }] },
  hours: { arr: E, name: "wpis godzin", lbl: (r) => r.w + " " + r.d, mk: () => ({ d: TODAY, st: "Obecny", h: 8, ot: 0, deleg: 0, site: "W" }),
    fields: [{ k: "w", l: "Pracownik", t: "sel", o: optW, req: 1 }, { k: "d", l: "Data", t: "date", req: 1 }, { k: "site", l: "Budowa", t: "sel", o: optS }, { k: "st", l: "Status", t: "sel", o: ["Obecny", "Urlop", "L4", "Nieobecny"] }, { k: "h", l: "Godziny zwykłe", t: "num" }, { k: "ot", l: "Nadgodziny", t: "num" }, { k: "deleg", l: "Delegacja", t: "sel", o: [["0", "Nie"], ["1", "Tak"]] }],
    post: (r) => { const w = WORKERS.find((x) => x.n === r.w); r.b = w ? w.b : "A"; r.rate = w ? Number(w.rate) : 60; r.h = Number(r.h) || 0; r.ot = Number(r.ot) || 0; r.deleg = Number(r.deleg) || 0; if (r.st !== "Obecny") { r.h = 0; r.ot = 0; r.deleg = 0; } } },
  suppliers: { arr: SUPPLIERS, name: "dostawcę", lbl: (r) => r.n, mk: () => ({}),
    fields: [{ k: "n", l: "Nazwa firmy", req: 1 }, { k: "cat", l: "Branża / asortyment" }, { k: "nip", l: "NIP" }, { k: "mail", l: "E-mail do zamówień" }] }
};
function weekLocked(w, d) { return !!APPR[w + "|" + weekKey(d)]; }
function editRec(ent, id) { const c = ENT[ent]; const r = id ? c.arr.find((x) => String(x.id) === String(id)) : null; saveForm(ent, r); }
function saveForm(ent, r) {
  const c = ENT[ent], isNew = !r;
  if (!isNew && ent === "hours" && weekLocked(r.w, r.d) && !canApprove()) { toast("Ten tydzień jest zatwierdzony – edycja zablokowana."); return; }
  const rec = isNew ? c.mk() : r;
  const fields = c.fields.map((f) => (f.k === "vat" || f.k === "deleg" ? { ...f, def: String(rec[f.k]) } : f));
  openForm({ title: (isNew ? "Dodaj " : "Edytuj ") + c.name, fields, rec: { ...rec, vat: String(rec.vat), deleg: String(rec.deleg) }, onDelete: isNew ? null : () => delRec(ent, r.id),
    onSave: async (v) => {
      if (ent === "workers" && WORKERS.some((x) => x.n === v.n && x !== r)) return "Pracownik o takiej nazwie już istnieje.";
      if (ent === "inv" && INV.some((x) => x.no === v.no && x !== r)) return "Faktura o tym numerze już istnieje.";
      if (ent === "hours" && weekLocked(v.w, v.d) && !canApprove()) return "Ten tydzień jest zatwierdzony.";
      const file = v.file; delete v.file;
      Object.assign(rec, v); if (c.post) c.post(rec);
      if (file) { const fid = "d" + uid(); try { await putFile(fid, file); rec.fileId = fid; rec.fileName = file.name; if (ent === "docs") { rec.kb = Math.round(file.size / 1024); rec.ext = (file.name.split(".").pop() || "").toUpperCase(); } } catch {} }
      if (isNew) c.arr.unshift(rec);
      after((isNew ? "Dodano " : "Zmieniono ") + c.name + ": " + c.lbl(rec));
    } });
}
function delRec(ent, id) { const c = ENT[ent], r = c.arr.find((x) => String(x.id) === String(id)); if (!r) return; if (ent === "hours" && weekLocked(r.w, r.d) && !canApprove()) { toast("Tydzień zatwierdzony."); return; } confirmBox("Usunąć " + c.name + ": " + c.lbl(r) + "?", () => { c.arr.splice(c.arr.indexOf(r), 1); after("Usunięto " + c.name + ": " + c.lbl(r)); }); }
/* pliki w IndexedDB */
const idb = () => new Promise((res, rej) => { const r = indexedDB.open("iqFiles", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const putFile = async (id, f) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction("f", "readwrite"); t.objectStore("f").put(f, id); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
const getFile = async (id) => { const db = await idb(); return new Promise((res) => { const r = db.transaction("f").objectStore("f").get(id); r.onsuccess = () => res(r.result); r.onerror = () => res(null); }); };

/* ---------- operacje magazynowe, zamowienia, akceptacje ---------- */
const optM = () => MAT.map((m) => [String(m.id), m.n + " (" + nf(m.stock) + " " + m.u + ")"]);
function stockOp(kind) {
  const T = { pz: ["Przyjęcie dostawy (PZ)", "Dostawa"], wz: ["Wydanie na budowę (WZ)", "Wydanie"], zw: ["Zwrot z budowy", "Zwrot"], inw: ["Inwentaryzacja – korekta stanu", "Inwentaryzacja"] }[kind];
  const f = [{ k: "mid", l: "Materiał", t: "sel", o: optM, req: 1 }];
  if (kind === "inw") f.push({ k: "qty", l: "Stan faktyczny (po liczeniu)", t: "num", req: 1 }); else f.push({ k: "qty", l: "Ilość", t: "num", req: 1 });
  if (kind === "pz") f.push({ k: "sup", l: "Dostawca", t: "sel", o: optSup, opt0: "—" }, { k: "doc", l: "Nr dokumentu dostawy" });
  if (kind === "wz" || kind === "zw") f.push({ k: "site", l: "Budowa", t: "sel", o: optS }, { k: "who", l: "Pobrał / zwrócił", t: "sel", o: optW, opt0: "—" });
  f.push({ k: "d", l: "Data", t: "date", def: TODAY });
  openForm({ title: T[0], fields: f, rec: { d: TODAY }, onSave: (v) => {
    const m = MAT.find((x) => String(x.id) === String(v.mid)); const q = Number(v.qty); if (!m) return "Wybierz materiał.";
    if (kind !== "inw" && q <= 0) return "Ilość musi być większa od zera.";
    if (kind === "wz" && q > m.stock) return "Na stanie jest tylko " + nf(m.stock) + " " + m.u + ".";
    let diff = q;
    if (kind === "inw") { diff = q - m.stock; m.stock = q; } else if (kind === "wz") m.stock -= q; else m.stock += q;
    MOVES.unshift({ id: uid(), d: v.d || TODAY, mid: m.id, item: m.n, cat: m.cat, u: m.u, price: m.price, site: kind === "pz" || kind === "inw" ? "—" : v.site, type: T[1], qty: kind === "inw" ? diff : q, who: v.who || S.role, doc: v.doc || "", sup: v.sup || "" });
    after(T[0] + ": " + m.n + " × " + nf(kind === "inw" ? diff : q));
  } });
}
function delMove(id) { const r = MOVES.find((x) => x.id === id); if (!r) return; confirmBox("Usunąć ruch magazynowy i cofnąć jego wpływ na stan?", () => { const m = MAT.find((x) => x.id === r.mid); if (m) { if (r.type === "Wydanie") m.stock += r.qty; else if (r.type === "Zwrot" || r.type === "Dostawa" || r.type === "Inwentaryzacja") m.stock -= r.qty; } MOVES.splice(MOVES.indexOf(r), 1); after("Usunięto ruch magazynowy: " + r.item); }); }
function makeOrders() {
  const low = lowMat(); if (!low.length) { toast("Brak pozycji poniżej minimum."); return; }
  const g = {}; low.forEach((m) => { (g[supOf(m)] = g[supOf(m)] || []).push(m); });
  Object.entries(g).forEach(([sup, ms]) => { const lines = ms.map((m) => ({ mid: m.id, n: m.n, u: m.u, qty: orderQty(m), price: m.price })); ORDERS.unshift({ id: uid(), no: "ZAM/" + TODAY.slice(0, 4) + "/" + String(ORDERS.length + 1).padStart(3, "0"), d: TODAY, supplier: sup, lines, st: "Wysłane", total: lines.reduce((a, l) => a + l.qty * l.price, 0) }); });
  after("Utworzono zamówienia z braków: " + Object.keys(g).join(", "));
}
function receiveOrder(id) { const o = ORDERS.find((x) => x.id === id); if (!o || o.st !== "Wysłane") return; o.lines.forEach((l) => { const m = MAT.find((x) => x.id === l.mid); if (m) { m.stock += l.qty; MOVES.unshift({ id: uid(), d: TODAY, mid: m.id, item: m.n, cat: m.cat, u: m.u, price: m.price, site: "—", type: "Dostawa", qty: l.qty, who: S.role, doc: o.no, sup: o.supplier }); } }); o.st = "Dostarczone"; after("Przyjęto dostawę wg zamówienia " + o.no); }
const setLeave = (id, st) => { const r = LEAVE.find((x) => x.id === id); if (r) { r.st = st; after("Wniosek " + r.w + " (" + r.type + "): " + st); } };
const apprKey = (w, wk) => w + "|" + wk;

/* ---------- alerty ---------- */
function alerts() {
  const a = [];
  SITES.forEach((s) => { if (s.status === "Planowana" || s.status === "Zakończona") return; const g = plan(s) - s.prog; if (g >= 8) a.push({ l: "r", t: "Opóźnienie: " + s.n, d: `Postęp ${s.prog}% przy planie ${nf(plan(s), 0)}% (−${nf(g, 0)} p.p.).` }); if (cumCostPct(s) > s.prog + 5) a.push({ l: "r", t: "Przekroczenie budżetu: " + s.n, d: `Koszty to ${pc(cumCostPct(s), 0)} budżetu przy postępie ${s.prog}%.` }); });
  const low = lowMat(); if (low.length) a.push({ l: "y", t: low.length + " materiały poniżej minimum", d: low.slice(0, 3).map((m) => m.n).join(", ") + (low.length > 3 ? "…" : "") });
  const od = TASKS.filter(overdue); if (od.length) a.push({ l: "y", t: od.length + " zadań po terminie", d: "Najstarsze: " + [...od].sort((x, y) => (x.due > y.due ? 1 : -1))[0].title + "." });
  const iv = INV.filter((i) => i.st === "Po terminie" || (i.st === "Oczekuje" && i.due < TODAY)); if (iv.length) a.push({ l: "r", t: iv.length + " faktur po terminie", d: "Łącznie " + zl(iv.reduce((x, i) => x + i.amt, 0)) + "." });
  const ex = WORKERS.filter((w) => [w.sep, w.bhp, w.med].some((d) => d && days(d) < 30)); if (ex.length) a.push({ l: "y", t: ex.length + " pracowników z kończącymi się uprawnieniami", d: ex.slice(0, 3).map((w) => w.n).join(", ") + " – zobacz Pracownicy → Uprawnienia." });
  const lv = LEAVE.filter((l) => l.st === "Czeka"); if (lv.length) a.push({ l: "y", t: lv.length + " wniosków czeka na zatwierdzenie", d: "Pracownicy → Urlopy i nieobecności." });
  const eq = EQUIP.filter((e) => e.rev && days(e.rev) < 14); if (eq.length) a.push({ l: "y", t: eq.length + " pozycji sprzętu do przeglądu", d: eq.slice(0, 3).map((e) => e.n).join(", ") + "." });
  return a;
}
const alertsHtml = (a) => a.length ? a.map((x) => `<div class="alert">${chip(x.l === "r" ? "Krytyczne" : "Uwaga", x.l)}<div><b>${esc(x.t)}</b><div class="note">${esc(x.d)}</div></div></div>`).join("") : `<div class="note">Brak alertów.</div>`;

/* ---------- widzety pulpitu ---------- */
const kp = (v, s, cls = "") => `<div class="kpi"><b class="${cls}">${v}</b>${s ? `<div class="sub">${s}</div>` : ""}</div>`;
const wkList = () => [...new Set(E.filter((e) => inS(e.site)).map((e) => weekKey(e.d)))].sort();
const siteHours = (wk) => SITES.filter((s) => s.status !== "Planowana" && inS(s.id)).map((s, i) => ({ n: s.n, c: scol(s.id, i), v: wk.map((w) => E.filter((e) => e.site === s.id && weekKey(e.d) === w).reduce((a, e) => a + hrs(e), 0)) }));
const W = {
  k_val: { t: "Wartość kontraktów", s: 1, m: "zlecenia", b: () => { const ss = sitesSel(); return kp(zl(ss.reduce((a, s) => a + Number(s.value), 0)), sub2("Aktywne budowy", ss.filter((s) => s.status === "W toku" || s.status === "Odbiory").length)); } },
  k_bud: { t: "Budżet kosztów", s: 1, m: "finanse", b: () => { const ss = sitesSel(); return kp(zl(ss.reduce((a, s) => a + Number(s.budget), 0)), sub2("Koszty do tej pory", zl(ss.reduce((a, s) => a + (FIN[s.id] ? FIN[s.id].costTotal : 0), 0)))); } },
  k_cert: { t: "Certyfikowane do tej pory", s: 1, m: "finanse", b: () => { const ss = sitesSel(), c = ss.reduce((a, s) => a + (FIN[s.id] ? FIN[s.id].certTotal : 0), 0), v = ss.reduce((a, s) => a + Number(s.value), 0); return kp(zl(c), sub2("Postęp wartościowy", pc(c / (v || 1) * 100))); } },
  k_mg: { t: "Marża w okresie", s: 1, m: "finanse", b: () => { const f = finOf(sitesSel().map((s) => s.id), monthsIn()); return kp(pc(f.mgp), sub2(perLabel[S.per], zl(f.mg)), mgCls(f.mgp)); } },
  k_pres: { t: "Obecni dziś", s: 1, m: "pracownicy", b: () => { const t = E.filter((e) => e.d === TODAY && inS(e.site)), p = t.filter((e) => e.st === "Obecny").length; return kp(p + " / " + t.length, sub2("Nieobecni", t.length - p)); } },
  k_hrs: { t: "Godziny w okresie", s: 1, m: "czas", b: () => { const e = EF(); return kp(nf(e.reduce((a, x) => a + hrs(x), 0)), sub2("w tym nadgodziny", nf(e.reduce((a, x) => a + x.ot, 0)))); } },
  k_low: { t: "Materiały poniżej minimum", s: 1, m: "materialy", b: () => kp(lowMat().length, sub2("Pozycji w magazynie", MAT.length), lowMat().length ? "warn" : "") },
  k_open: { t: "Otwarte usterki", s: 1, m: "zadania", b: () => { const n = TASKS.filter((t) => t.type === "Usterka" && t.st !== "Zamknięte" && inS(t.site)).length; return kp(n, sub2("Zadania po terminie", TASKS.filter((t) => overdue(t) && inS(t.site)).length), n ? "warn" : ""); } },
  k_ppl: { t: "Pracownicy", s: 1, m: "pracownicy", b: () => kp(WORKERS.length, sub2("Brygady", Object.keys(BRIG).length)) },
  k_sites: { t: "Aktywne budowy", s: 1, m: "zlecenia", b: () => kp(SITES.filter((s) => s.status === "W toku" || s.status === "Odbiory").length, sub2("Wszystkich zleceń", SITES.length)) },
  k_inv: { t: "Faktury po terminie", s: 1, m: "finanse", b: () => { const l = INV.filter((i) => i.st === "Po terminie" || (i.st === "Oczekuje" && i.due < TODAY)); return kp(zl(l.reduce((a, i) => a + i.amt, 0)), sub2("Liczba faktur", l.length), l.length ? "neg" : ""); } },
  k_ord: { t: "Zamówienia w drodze", s: 1, m: "materialy", b: () => { const o = ORDERS.filter((x) => x.st === "Wysłane"); return kp(o.length, sub2("Wartość", zl(o.reduce((a, x) => a + x.total, 0)))); } },
  k_leave: { t: "Wnioski do zatwierdzenia", s: 1, m: "pracownicy", b: () => kp(LEAVE.filter((l) => l.st === "Czeka").length, sub2("Wszystkich wniosków", LEAVE.length)) },
  c_hours: { t: "Godziny pracy tygodniowo wg budów", s: 2, m: "czas", b: () => { const wk = wkList(); return bars(wk.map(dm), siteHours(wk), { stack: true, fmt: (v) => nf(v) }); } },
  c_rev: { t: "Przychód vs koszty miesięcznie", s: 2, m: "finanse", b: () => { const ids = sitesSel().map((s) => s.id); return bars(MONTHS.map(mLabel), [{ n: "Przychód", c: "#2F6FED", v: MONTHS.map((m) => finOf(ids, [m]).cert) }, { n: "Koszty", c: "#8A94A8", v: MONTHS.map((m) => finOf(ids, [m]).cost) }]); } },
  c_tasks: { t: "Zadania wg statusu", s: 2, m: "zadania", b: () => donut(["Otwarte", "W toku", "Zamknięte"].map((s, i) => ({ n: s, c: ["#DC2626", "#2F6FED", "#C9D2E3"][i], v: TASKS.filter((t) => t.st === s && inS(t.site)).length }))) },
  c_alerts: { t: "Alerty (automatyczne)", s: 2, m: "dash", b: () => alertsHtml(alerts()) },
  c_bud: { t: "Budżet a postęp", s: 2, m: "finanse", b: () => { const ss = sitesSel().filter((s) => s.status !== "Planowana"); return bars(ss.map((s) => s.n.split(" ")[0]), [{ n: "% budżetu", c: "#8A94A8", v: ss.map((s) => cumCostPct(s)) }, { n: "% postępu", c: "#2F6FED", v: ss.map((s) => Number(s.prog)) }], { fmt: (v) => nf(v, 0) + "%" }); } },
  c_mg: { t: "Marża wg budów", s: 2, m: "finanse", b: () => hbars(sitesSel().filter((s) => s.status !== "Planowana").map((s) => ({ n: s.n, c: "#2F6FED", v: finOf([s.id], monthsIn()).mgp })), (v) => pc(v)) },
  c_stock: { t: "Wartość zapasów wg kategorii", s: 2, m: "materialy", b: () => hbars(CATS.map((c) => ({ n: c, c: "#2F6FED", v: MAT.filter((m) => m.cat === c).reduce((a, m) => a + m.stock * m.price, 0) })), (v) => short(v) + " zł") },
  c_att: { t: "Obecni / nieobecni (14 dni)", s: 2, m: "pracownicy", b: () => { const ds = [...new Set(E.map((e) => e.d))].sort().slice(-14); return bars(ds.map(dm), [{ n: "Obecni", c: "#2F6FED", v: ds.map((d) => E.filter((e) => e.d === d && e.st === "Obecny" && inS(e.site)).length) }, { n: "Nieobecni", c: "#C9D2E3", v: ds.map((d) => E.filter((e) => e.d === d && e.st !== "Obecny" && inS(e.site)).length) }], { stack: true, fmt: (v) => nf(v) }); } },
  c_brig: { t: "Godziny wg brygad", s: 2, m: "czas", b: () => { const e = EF(); return hbars(Object.entries(BRIG).map(([b, n]) => ({ n: n.split(" – ")[0], c: "#2F6FED", v: e.filter((x) => x.b === b).reduce((a, x) => a + hrs(x), 0) })), (v) => nf(v)); } },
  c_inv: { t: "Faktury wg statusu", s: 2, m: "finanse", b: () => donut(["Opłacona", "Oczekuje", "Po terminie"].map((s, i) => ({ n: s, c: ["#C9D2E3", "#2F6FED", "#DC2626"][i], v: INV.filter((x) => x.st === s && inS(x.site)).length }))) },
  c_prog: { t: "Postęp budów", s: 2, m: "zlecenia", b: () => hbars(sitesSel().filter((s) => s.status !== "Planowana").map((s) => ({ n: s.n, c: "#2F6FED", v: Number(s.prog) })), (v) => v + "%") }
};
const DEFLAY = ["k_val", "k_bud", "k_cert", "k_mg", "k_pres", "k_hrs", "k_low", "k_open", "c_hours", "c_alerts", "c_rev", "c_tasks"];
let LAY = null; try { LAY = JSON.parse(localStorage.getItem("iqDeskLayout") || "null"); } catch {}
if (!Array.isArray(LAY)) LAY = DEFLAY.map((id) => ({ id }));
const saveLay = () => { try { localStorage.setItem("iqDeskLayout", JSON.stringify(LAY)); } catch {} };
const spanOf = (x) => x.span || W[x.id].s;
function wgHtml(x) {
  const w = W[x.id]; let body; try { body = w.b(); } catch (e) { body = '<div class="note">Brak danych.</div>'; }
  return `<div class="card wg ${x.fold ? "folded" : ""}" data-wid="${x.id}" style="grid-column:span ${spanOf(x)}"><h3><span style="display:flex;gap:4px;align-items:center"><span class="grip" title="Przeciągnij, aby zmienić miejsce">⠿</span><span>${esc(w.t)}</span></span><span class="wb"><button data-wsize title="Zmień rozmiar">⤢</button><button data-wfold title="Zwiń / rozwiń">${x.fold ? "▸" : "▾"}</button><button data-wrm title="Usuń z pulpitu">✕</button></span></h3><div class="cb">${body}</div></div>`;
}
function wlib() {
  const have = new Set(LAY.map((x) => x.id)), av = Object.entries(W).filter(([id, w]) => !have.has(id) && lvl(w.m) >= 1);
  htmlModal("Dodaj widżet do pulpitu", av.length ? `<div class="fg">${av.map(([id, w]) => `<button class="btn" style="text-align:left;padding:10px" data-wadd="${id}"><b>${esc(w.t)}</b><br><span class="note">${w.s === 1 ? "kafelek" : "wykres / lista"}</span></button>`).join("")}</div>` : '<div class="note">Wszystkie dostępne widżety są już na pulpicie.</div>');
}
const V = {};
V.dash = () => {
  const items = LAY.filter((x) => W[x.id] && lvl(W[x.id].m) >= 1);
  return `<div class="tools"><button class="btn p" data-wlib>+ Dodaj widżet</button><button class="btn" data-wreset>Przywróć układ domyślny</button><span class="note">Przeciągaj za ⠿, zmieniaj rozmiar ⤢, zwijaj ▾, usuwaj ✕. Układ zapisuje się na tym komputerze.</span></div><div class="wgrid" id="wgrid">${items.map(wgHtml).join("")}</div>`;
};

/* ---------- widoki modulow ---------- */
const tabsHtml = (list, cur) => `<div class="tabs2">${list.map(([k, l]) => `<a data-tab="${k}" class="${k === cur ? "on" : ""}">${l}</a>`).join("")}</div>`;
const tools = (arr) => `<div class="tools">${arr.filter(Boolean).join("")}</div>`;
const B = (txt, attr, cls = "p") => `<button class="btn ${cls}" ${attr}>${txt}</button>`;
const wnm = (n) => esc(n);

V.zlecenia = () => {
  const t = tab("zl"), e = canE();
  const tabs = tabsHtml([["zl", "Zlecenia"], ["dz", "Dziennik budowy"], ["ao", "Aneksy i zmiany"]], t);
  if (t === "dz") {
    const q = norm(fv("q")), rows = DIARY.filter((r) => inS(r.site) && (!q || norm(r.work + r.notes).includes(q)));
    const cols = [{ k: "d", h: "Data" }, { k: "site", h: "Budowa", v: (r) => sName(r.site), f: (r) => esc(sName(r.site)) }, { k: "weather", h: "Pogoda" }, { k: "crew", h: "Osób", r: 1 }, { k: "work", h: "Wykonane prace", f: (r) => `<div style="white-space:normal;max-width:380px">${esc(r.work)}</div>` }, { k: "notes", h: "Uwagi", f: (r) => `<div style="white-space:normal;max-width:240px">${esc(r.notes)}</div>` }];
    return tabs + tools([e && B("+ Wpis w dzienniku", 'data-add="diary"')]) + tbl("dziennik", cols, rows, { title: "Dziennik budowy", ent: "diary", can: e });
  }
  if (t === "ao") {
    const rows = CO.filter((r) => inS(r.site)), ok = rows.filter((r) => r.st === "Zatwierdzony").reduce((a, r) => a + Number(r.amt), 0);
    const cols = [{ k: "d", h: "Data" }, { k: "site", h: "Budowa", v: (r) => sName(r.site), f: (r) => esc(sName(r.site)) }, { k: "desc", h: "Opis zmiany" }, { k: "amt", h: "Kwota", r: 1, f: (r) => zl(r.amt) }, { k: "st", h: "Status", f: (r) => chip(r.st, r.st === "Zatwierdzony" ? "g" : r.st === "Odrzucony" ? "r" : "y") }];
    return tabs + `<div class="grid g4">${kpi("Zatwierdzone aneksy", zl(ok), "")}${kpi("Oczekujące", rows.filter((r) => r.st === "Wnioskowany").length, "")}${kpi("Liczba aneksów", rows.length, "")}</div>` + tools([e && B("+ Aneks / zmiana", 'data-add="co"')]) + tbl("aneksy", cols, rows, { title: "Aneksy i zmiany zakresu", ent: "co", can: e });
  }
  const st = fv("st"), et = fv("et"), q = norm(fv("q"));
  const rows = sitesSel().filter((s) => (!st || s.status === st) && (!et || s.stage === et) && (!q || norm([s.n, s.addr, s.client, s.scope].join(" ")).includes(q)));
  const val = rows.reduce((a, s) => a + Number(s.value), 0), pw = val ? rows.reduce((a, s) => a + s.prog * s.value, 0) / val : 0;
  const late = rows.filter((s) => s.status === "W toku" && plan(s) - s.prog >= 8).length;
  const t0 = D("2026-04-01"), t1 = D("2027-07-15"), span = (t1 - t0) / 864e5, Wd = 900, LW = 160, RH = 30;
  const X = (d) => LW + (D(d) - t0) / 864e5 / span * (Wd - LW - 10);
  let g = ""; for (let m = 0; m < 16; m++) { const d = iso(new Date(Date.UTC(2026, 3 + m, 1))); g += `<line x1="${X(d)}" x2="${X(d)}" y1="18" y2="${30 + rows.length * RH}" stroke="#EDF0F6"/><text x="${X(d) + 3}" y="12" font-size="10" fill="#8A94A8">${d.slice(5, 7)}.${d.slice(2, 4)}</text>`; }
  rows.forEach((s, i) => { const y = 22 + i * RH, x0 = X(s.start), x1 = Math.max(x0 + 4, X(s.end)); g += `<text x="0" y="${y + 15}" font-size="12" font-weight="700" fill="#14213D">${esc(s.n)}</text><rect x="${x0}" y="${y + 3}" width="${x1 - x0}" height="18" rx="5" fill="#E3E8F2"/><rect x="${x0}" y="${y + 3}" width="${(x1 - x0) * Math.min(100, s.prog) / 100}" height="18" rx="5" fill="#2F6FED"><title>${esc(s.n)}: ${s.prog}%</title></rect>`; });
  g += `<line x1="${X(TODAY)}" x2="${X(TODAY)}" y1="14" y2="${30 + rows.length * RH}" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  const cols = [{ k: "n", h: "Budowa", f: (s) => `<b>${esc(s.n)}</b>` }, { k: "addr", h: "Adres" }, { k: "client", h: "Zleceniodawca" }, { k: "stage", h: "Etap" },
    { k: "status", h: "Status", f: (s) => chip(s.status, s.status === "W toku" ? "b" : s.status === "Odbiory" ? "g" : s.status === "Wstrzymana" ? "r" : "") }, { k: "start", h: "Start" }, { k: "end", h: "Termin" },
    { k: "dl", h: "Dni do końca", r: 1, v: (s) => dayDiff(s.end, TODAY), f: (s) => nf(dayDiff(s.end, TODAY)) },
    { k: "prog", h: "Postęp", v: (s) => Number(s.prog), f: (s) => `<div style="display:flex;gap:8px;align-items:center">${bar(s.prog)}<b>${s.prog}%</b></div>` },
    { k: "pl", h: "Plan", r: 1, v: (s) => plan(s), f: (s) => `${nf(plan(s), 0)}% ` + (s.status === "W toku" && plan(s) - s.prog >= 8 ? chip("−" + nf(plan(s) - s.prog, 0) + " p.p.", "r") : "") }, { k: "value", h: "Wartość", r: 1, f: (s) => zl(s.value) }];
  let det = ""; const s = SITES.find((x) => x.id === S.sel);
  if (s) { const idx = STAGE_IDX[s.stage] ?? 0, tk = TASKS.filter((t) => t.site === s.id);
    det = card("Szczegóły: " + esc(s.n), `<div class="grid g2"><div><p><b>Zakres prac</b><br>${esc(s.scope || "—")}</p><p><b>Zleceniodawca</b><br>${esc(s.client || "—")}<br><span class="note">${esc(s.addr || "")}</span></p><p class="note">Zadania: ${tk.length}, otwarte: ${tk.filter((t) => t.st !== "Zamknięte").length} · Aneksy: ${CO.filter((c) => c.site === s.id).length} · Wpisy dziennika: ${DIARY.filter((c) => c.site === s.id).length}</p></div><div><b>Etapy</b>${STAGES.map((n, i) => `<div style="display:flex;gap:10px;align-items:center;margin:7px 0">${chip(i < idx ? "Zrobione" : i === idx ? "W trakcie" : "Plan", i < idx ? "g" : i === idx ? "b" : "")} ${esc(n)}</div>`).join("")}</div></div>`, "", "det");
  }
  return tabs + `<div class="grid g4">${kpi("Zlecenia", rows.length, sub2("Aktywne", rows.filter((s) => s.status === "W toku" || s.status === "Odbiory").length))}${kpi("Wartość zleceń", zl(val), "")}${kpi("Średni postęp (ważony)", pc(pw), "")}${kpi("W opóźnieniu", late, "", late ? "neg" : "pos")}</div>` + tools([e && B("+ Nowe zlecenie", 'data-add="sites"')]) + card("Harmonogram budów", `<svg viewBox="0 0 ${Wd} ${30 + rows.length * RH}" width="100%" style="max-height:${40 + rows.length * 34}px">${g}</svg>`) + tbl("zlecenia", cols, rows, { title: "Lista zleceń", row: (s) => s.id, sel: (s) => s.id === S.sel, ent: "sites", can: e }) + det;
};

/* ---------- Planer przydzialow: wykres Gantta (kafelki w kolorze budowy) ---------- */
const SITE_COLS = { W: "#2F6FED", U: "#12805A", M: "#C2410C", S: "#7C3AED", R: "#0E7490" };
const COL_FALL = ["#B45309", "#9D174D", "#475569", "#0369A1", "#4D7C0F"];
const sCol = (id) => { const x = SITES.find((q) => q.id === id); if (!x) return "#9AA6BD"; return x.c || SITE_COLS[id] || COL_FALL[SITES.indexOf(x) % COL_FALL.length]; };
const PS = { sel: new Set(), anchor: null, brush: null, undo: [] };
const pkey = (w, d) => w + "|" + d;
const pparse = (k) => { const i = k.lastIndexOf("|"); return [k.slice(0, i), k.slice(i + 1)]; };
const planDays = () => { const base = D(TODAY), dow = (base.getUTCDay() + 6) % 7, start = addD(base, -dow + 7 * (S.pw || 0)), out = []; for (let i = 0; i < 14; i++) { const d = addD(start, i), wd = d.getUTCDay(); if (wd !== 0 && wd !== 6) out.push(iso(d)); } return out; };
const planLeave = (w, d) => LEAVE.find((l) => l.w === w && l.st === "Zatwierdzony" && l.from <= d && l.to >= d);
const planGet = (w, d) => { if (planLeave(w, d)) return "#"; const v = PLAN[pkey(w, d)]; if (v !== undefined) return v; const wk = WORKERS.find((x) => x.n === w); return wk ? (wk.site || "") : ""; };
const planCtx = () => ({ days: planDays(), ws: WORKERS.filter((w) => !fv("b") || w.b === fv("b")) });
const PX = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem("iqPlanX") || "{}"); } catch {} return Object.assign({ pub: {}, pubAt: null, pubBy: null, sent: {}, sentAt: null, log: [], out: [], auto: "man" }, o); })();
const pxSave = () => { try { localStorage.setItem("iqPlanX", JSON.stringify(PX)); } catch {} };
const nowStr = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return p(d.getDate()) + "." + p(d.getMonth() + 1) + " " + p(d.getHours()) + ":" + p(d.getMinutes()); };
const defOf = (w) => { const wk = WORKERS.find((x) => x.n === w); return wk ? (wk.site || "") : ""; };
const snapGet = (snap, k) => { const v = snap[k]; if (v !== undefined) return v; return defOf(pparse(k)[0]); };
const siteN = (v) => v === "#" ? "urlop" : v ? (SITES.find((x) => x.id === v) || { n: v }).n : "wolne";
const diffKeys = (a, b) => { const ks = new Set([...Object.keys(a), ...Object.keys(b)]), out = []; ks.forEach((k) => { const [w, d] = pparse(k); if (planLeave(w, d)) return; if (snapGet(a, k) !== snapGet(b, k)) out.push(k); }); return out.sort((x, y) => pparse(x)[0].localeCompare(pparse(y)[0]) || pparse(x)[1].localeCompare(pparse(y)[1])); };
const planDirty = () => diffKeys(PX.pub, PLAN);
const planUnsent = () => diffKeys(PX.sent, PX.pub);
const planApply = (changes, txt) => { const prev = [], items = []; let n = 0; changes.forEach(([k, v]) => { const [w, d] = pparse(k); if (planLeave(w, d)) return; const was = planGet(w, d); if (was === v) return; prev.push([k, PLAN[k]]); items.push({ k, a: was, b: v }); PLAN[k] = v; n++; }); if (!n) return 0; PS.undo.push(prev); if (PS.undo.length > 60) PS.undo.shift(); PX.log.unshift({ ts: nowStr(), who: S.role, txt: txt || "zmieniono", items }); PX.log = PX.log.slice(0, 200); pxSave(); after("Plan przydziałów: " + (txt || "zmieniono") + " (" + n + " kafli)"); return n; };
const planUndo = () => { const p = PS.undo.pop(); if (!p) return toast("Nie ma czego cofnąć."); const items = []; p.forEach(([k, v]) => { const [w, d] = pparse(k); items.push({ k, a: planGet(w, d), b: v === undefined ? defOf(w) : v }); if (v === undefined) delete PLAN[k]; else PLAN[k] = v; }); PX.log.unshift({ ts: nowStr(), who: S.role, txt: "cofnięto zmianę", items }); pxSave(); after("Plan przydziałów: cofnięto zmianę"); };
const msgFor = (w, keys) => { const rows = keys.filter((k) => pparse(k)[0] === w).map((k) => { const d = pparse(k)[1], dd = D(d); return ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "So"][dd.getUTCDay()] + " " + dm(d) + ": " + siteN(snapGet(PX.pub, k)); }); return "📅 Zmiana w planie pracy – " + w + "\n" + rows.slice(0, 14).join("\n") + (rows.length > 14 ? "\n… i " + (rows.length - 14) + " więcej" : "") + "\n(zatwierdził: " + PX.pubBy + ", " + PX.pubAt + ")"; };
async function planSend(auto) {
  const keys = planUnsent(); if (!keys.length) return toast("Brak nowych zatwierdzonych zmian do wysłania.");
  const who = [...new Set(keys.map((k) => pparse(k)[0]))], ok = [], fail = [];
  let fm = null; try { fm = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js"); } catch {}
  const db = fm ? (() => { try { return fm.getFirestore(fbApp); } catch { return null; } })() : null;
  const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/Ł/g, "L").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "").toLowerCase();
  for (const w of who) {
    const text = msgFor(w, keys).slice(0, 1000);
    try { if (!db) throw 0; await fm.addDoc(fm.collection(db, "sites", "dm_" + slug(w), "messages"), { name: "Piotr W.", text, st: null, cid: "pl" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), to: w, ts: fm.serverTimestamp() }); ok.push(w); } catch { fail.push(w); }
  }
  const at = nowStr(); PX.out.unshift({ ts: at, auto: !!auto, ok, fail, n: keys.length, role: S.role });
  PX.out = PX.out.slice(0, 50); if (!fail.length) { PX.sent = Object.assign({}, PX.pub); PX.sentAt = at; }
  PX.log.unshift({ ts: at, who: auto ? "automat" : S.role, txt: "wysłano zmiany do: " + (ok.join(", ") || "nikt") + (fail.length ? " · błąd: " + fail.join(", ") : ""), items: [] });
  pxSave(); after("Plan przydziałów: wysłano zmiany do " + ok.length + " osób"); toast(fail.length ? "Nie wysłano do: " + fail.join(", ") + ". Spróbuj ponownie." : "Wysłano do " + ok.length + " osób (czat w telefonach).");
}
function planApprove() {
  const d = planDirty(); if (!d.length) return toast("Brak zmian do zatwierdzenia.");
  PX.pub = Object.assign({}, PLAN); PX.pubAt = nowStr(); PX.pubBy = S.role;
  PX.log.unshift({ ts: PX.pubAt, who: S.role, txt: "ZATWIERDZONO plan (" + d.length + " zmian)", items: [] }); pxSave(); after("Plan przydziałów: zatwierdzono (" + d.length + " zmian)");
  if (PX.auto === "auto") planSend(true);
}
function planDiscard() { const d = planDirty(); Object.keys(PLAN).forEach((k) => { if (k.includes("|")) delete PLAN[k]; }); Object.assign(PLAN, PX.pub); PS.undo = []; PS.sel.clear(); PX.log.unshift({ ts: nowStr(), who: S.role, txt: "odrzucono niezatwierdzone zmiany (" + d.length + ")", items: [] }); pxSave(); after("Plan przydziałów: odrzucono zmiany"); }
function planner(e) {
  const { days, ws } = planCtx(), act = SITES.filter((x) => x.status !== "Zakończona"), nSel = PS.sel.size;
  const WD = ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "So"];
  const legend = act.map((x) => `<button class="lg ${PS.brush === x.id ? "on" : ""}" data-pbr="${x.id}" style="--c:${sCol(x.id)}" title="${nSel ? "Przypisz zaznaczone do tej budowy" : "Pędzel: maluj kafelki tą budową"}"><i></i>${esc(x.n)}</button>`).join("") + `<button class="lg ${PS.brush === "" ? "on" : ""}" data-pbr="_free" style="--c:#C9D2E3"><i></i>Wolne</button>`;
  const head = `<div class="ph0"></div>` + days.map((d) => `<div class="ph ${d === TODAY ? "today" : ""}" data-pcol="${d}">${WD[D(d).getUTCDay()]} ${dm(d)}</div>`).join("");
  const body = ws.map((w) => {
    const vals = days.map((d) => planGet(w.n, d));
    return `<div class="pw" data-prow="${esc(w.n)}"><b>${esc(w.n)}</b><span class="note">${esc(BRIG[w.b].split(" – ")[0])}</span></div>` + days.map((d, i) => {
      const v = vals[i], k = pkey(w.n, d);
      if (v === "#") { const l = planLeave(w.n, d); return `<div class="pc"><div class="pt lv" data-pk="${esc(k)}">${esc(l.type)}</div></div>`; }
      const jl = i > 0 && v && vals[i - 1] === v, jr = i < days.length - 1 && v && vals[i + 1] === v, st = SITES.find((x) => x.id === v);
      return `<div class="pc"><div class="pt ${v ? "" : "free"} ${PS.sel.has(k) ? "sel" : ""} ${jl ? "jl" : ""} ${jr ? "jr" : ""}" data-pk="${esc(k)}" style="--c:${v ? sCol(v) : "#C9D2E3"}" title="${esc(w.n)} · ${dm(d)} · ${esc(st ? st.n : "wolne")}">${jl ? "&nbsp;" : esc(st ? st.n : "wolne")}</div></div>`;
    }).join("");
  }).join("");
  const sums = act.map((x) => `<div class="pf"><i style="background:${sCol(x.id)}"></i>${esc(x.n)}</div>` + days.map((d) => { const c = ws.filter((w) => planGet(w.n, d) === x.id).length; return `<div class="pf n">${c || "·"}</div>`; }).join("")).join("");
  const tot = `<div class="pf t">Razem w pracy</div>` + days.map((d) => `<div class="pf n t">${ws.filter((w) => { const v = planGet(w.n, d); return v && v !== "#"; }).length}</div>`).join("");
  const tools = e ? `<div class="plbar"><span class="note">Zaznaczono: <b>${nSel}</b></span>${nSel === 2 ? `<button class="btn sm" data-psw="1">⇄ Zamień miejscami</button>` : ""}${nSel ? `<button class="btn sm" data-pfree="1">Wolne (Del)</button><button class="btn sm" data-pclr="1">Odznacz (Esc)</button>` : ""}${PS.undo.length ? `<button class="btn sm" data-pundo="1">↶ Cofnij (Ctrl+Z)</button>` : ""}<span style="flex:1"></span><button class="btn sm" data-pwk="-1">‹ Wcześniej</button><button class="btn sm" data-pwk="0">Ten tydzień</button><button class="btn sm" data-pwk="1">Później ›</button></div>` : `<div class="plbar"><span style="flex:1"></span><button class="btn sm" data-pwk="-1">‹ Wcześniej</button><button class="btn sm" data-pwk="0">Ten tydzień</button><button class="btn sm" data-pwk="1">Później ›</button></div>`;
  const help = e ? `Kliknij kafel, aby go zaznaczyć (Ctrl = dodaj, Shift = zakres). Nazwisko zaznacza cały wiersz, data całą kolumnę. Przeciągnij kafel(e) na inny, aby przenieść lub zamienić miejscami (Alt = kopiuj). Kolor budowy z listy przypisuje zaznaczone kafle. Bez zaznaczenia kolor działa jak pędzel.` : `Podgląd planu. Edycja wymaga uprawnień kierownika.`;
  const dirty = planDirty(), unsent = planUnsent(), nw = new Set(unsent.map((k) => pparse(k)[0])).size;
  const status = dirty.length ? `<div class="pst y"><b>Wersja robocza</b> · ${dirty.length} niezatwierdzonych zmian (${new Set(dirty.map((k) => pparse(k)[0])).size} os.)${e && canApprove() ? ` <button class="btn sm p" data-papp="1">✔ Zatwierdź plan</button><button class="btn sm d" data-pdis="1">Odrzuć zmiany</button>` : e ? ` <span class="note">Zatwierdzić może kierownik lub właściciel.</span>` : ""}</div>` : `<div class="pst g"><b>Plan zatwierdzony ✓</b> ${PX.pubAt ? "· " + esc(PX.pubAt) + " · " + esc(PX.pubBy) : "· wersja wyjściowa"}${unsent.length && e && canApprove() ? ` · <b>${nw}</b> os. czeka na powiadomienie <button class="btn sm p" data-psend="1">Wyślij zmiany ekipie</button>` : unsent.length ? "" : PX.sentAt ? " · wysłano ekipie " + esc(PX.sentAt) : ""}</div>`;
  const setts = e ? `<div class="plbar"><label class="note">Wysyłanie zmian ludziom:&nbsp;<select data-paut="1"><option value="man" ${PX.auto === "man" ? "selected" : ""}>Ręcznie (przyciskiem)</option><option value="auto" ${PX.auto === "auto" ? "selected" : ""}>Automatycznie po zatwierdzeniu</option></select></label><span class="note">Osoba dostaje wiadomość na czacie w telefonie ze swoimi zmienionymi dniami.</span></div>` : "";
  const hist = `<details class="phist"><summary>Historia zmian (${PX.log.length})</summary>${PX.log.length ? PX.log.slice(0, 40).map((l) => `<div class="phr"><b>${esc(l.ts)}</b> · ${esc(l.who)} · ${esc(l.txt)}${l.items.length ? `<div class="note">${l.items.slice(0, 8).map((i) => { const [w, d] = pparse(i.k); return esc(w) + " " + dm(d) + ": " + esc(siteN(i.a)) + " → " + esc(siteN(i.b)); }).join(" · ")}${l.items.length > 8 ? " · … +" + (l.items.length - 8) : ""}</div>` : ""}</div>`).join("") : `<div class="note">Brak zmian.</div>`}${PX.out.length ? `<div class="note" style="margin-top:8px"><b>Wysłane powiadomienia:</b> ${PX.out.slice(0, 5).map((o) => esc(o.ts) + (o.auto ? " (auto)" : "") + " → " + o.ok.length + " os.").join(" · ")}</div>` : ""}</details>`;
  return card("Plan przydziału ludzi do budów", status + setts + `<div class="plbar"><span class="note" style="margin-right:4px">Budowy:</span>${legend}</div>${tools}<div class="note" style="margin-bottom:8px">${help}</div><div class="pgwrap"><div class="pgrid ${e ? "" : "ro"}" style="grid-template-columns:170px repeat(${days.length},minmax(66px,1fr))">${head}${body}${sums}${tot}</div></div>` + hist);
}
function wirePlan() {
  let drag = null, ghost = null, hot = null;
  const tileAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest ? el.closest(".pt[data-pk]") : null; };
  const idxOf = (k) => { const { days, ws } = planCtx(), [w, d] = pparse(k); return [ws.findIndex((x) => x.n === w), days.indexOf(d), ws, days]; };
  const paintDom = (t, v) => { t.style.setProperty("--c", v ? sCol(v) : "#C9D2E3"); t.classList.toggle("free", !v); };
  const selectRect = (a, b) => { const [r1, c1] = idxOf(a), [r2, c2, ws, days] = idxOf(b); const out = new Set(); for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) { if (r < 0 || c < 0) continue; const k = pkey(ws[r].n, days[c]); if (planGet(ws[r].n, days[c]) !== "#") out.add(k); } return out; };
  document.addEventListener("mousedown", (ev) => {
    const t = ev.target.closest && ev.target.closest(".pt[data-pk]"); if (!t || ev.button !== 0 || !canE() || t.classList.contains("lv")) return;
    ev.preventDefault();
    if (PS.brush !== null && !PS.sel.size) { drag = { mode: "paint", seen: new Map() }; const k = t.dataset.pk; drag.seen.set(k, 1); paintDom(t, PS.brush); return; }
    drag = { mode: "move", k: t.dataset.pk, sx: ev.clientX, sy: ev.clientY, on: false, ctrl: ev.ctrlKey || ev.metaKey, shift: ev.shiftKey };
  });
  document.addEventListener("mousemove", (ev) => {
    if (!drag) return;
    if (drag.mode === "paint") { const t = tileAt(ev.clientX, ev.clientY); if (t && !t.classList.contains("lv") && !drag.seen.has(t.dataset.pk)) { drag.seen.set(t.dataset.pk, 1); paintDom(t, PS.brush); } return; }
    if (!drag.on) {
      if (Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) < 5) return;
      drag.on = true; drag.alt = ev.altKey;
      if (!PS.sel.has(drag.k)) { PS.sel = new Set([drag.k]); PS.anchor = drag.k; view(); }
      ghost = document.createElement("div"); ghost.className = "pghost"; const [w, d] = pparse(drag.k), v = planGet(w, d); ghost.style.setProperty("--c", v ? sCol(v) : "#14213D"); document.body.appendChild(ghost);
    }
    ghost.textContent = (ev.altKey ? "⧉ Kopiuj " : "") + PS.sel.size + (PS.sel.size === 1 ? " kafel" : " kafli"); ghost.style.left = ev.clientX + 14 + "px"; ghost.style.top = ev.clientY + 10 + "px";
    const t = tileAt(ev.clientX, ev.clientY); if (hot && hot !== t) hot.classList.remove("pdrop"); hot = t; if (t && !t.classList.contains("lv")) t.classList.add("pdrop");
  });
  document.addEventListener("mouseup", (ev) => {
    if (!drag) return; const d0 = drag; drag = null;
    if (ghost) { ghost.remove(); ghost = null; } if (hot) { hot.classList.remove("pdrop"); hot = null; }
    if (d0.mode === "paint") { planApply([...d0.seen.keys()].map((k) => [k, PS.brush]), "pędzel"); return view(); }
    if (!d0.on) {
      const k = d0.k;
      if (d0.shift && PS.anchor) PS.sel = selectRect(PS.anchor, k);
      else if (d0.ctrl) { if (PS.sel.has(k)) PS.sel.delete(k); else PS.sel.add(k); PS.anchor = k; }
      else { PS.sel = new Set([k]); PS.anchor = k; }
      return view();
    }
    const t = tileAt(ev.clientX, ev.clientY); if (!t) return view();
    const [sr, sc, ws, days] = idxOf(d0.k), [tr, tc] = idxOf(t.dataset.pk); if (tr < 0 || tc < 0) return view();
    const dr = tr - sr, dc = tc - sc, src = [...PS.sel].map((k) => ({ k, r: idxOf(k)[0], c: idxOf(k)[1] })), copy = ev.altKey;
    const keyAt = (r, c) => (r < 0 || c < 0 || r >= ws.length || c >= days.length) ? null : pkey(ws[r].n, days[c]);
    const tg = src.map((s) => keyAt(s.r + dr, s.c + dc));
    if (tg.some((k) => !k) || tg.some((k) => { const [w, d] = pparse(k); return planGet(w, d) === "#"; })) { toast("Nie można przenieść: cel poza planem albo urlop."); return view(); }
    const old = (k) => { const [w, d] = pparse(k); return planGet(w, d); };
    const ch = new Map(), srcSet = new Set(src.map((s) => s.k)), tgSet = new Set(tg);
    src.forEach((s, i) => ch.set(tg[i], old(s.k)));
    if (!copy) { const vac = src.filter((s) => !tgSet.has(s.k)).map((s) => s.k), disp = tg.filter((k) => !srcSet.has(k)); vac.forEach((k, i) => ch.set(k, old(disp[i]))); }
    planApply([...ch.entries()], copy ? "skopiowano" : (src.length === 1 ? "zamieniono" : "przeniesiono"));
    PS.sel = new Set(tg); PS.anchor = tg[0]; view();
  });
  document.addEventListener("click", (ev) => {
    const t = ev.target, c = (s) => t.closest && t.closest(s); let x;
    if ((x = c("[data-pbr]"))) { if (!canE()) return; const v = x.dataset.pbr === "_free" ? "" : x.dataset.pbr; if (PS.sel.size) { planApply([...PS.sel].map((k) => [k, v]), v ? "przypisano " + (SITES.find((q) => q.id === v) || {}).n : "wolne"); } else { PS.brush = PS.brush === v ? null : v; } return view(); }
    if (c("[data-papp]")) return planApprove();
    if (c("[data-pdis]")) return planDiscard();
    if (c("[data-psend]")) return planSend(false);
    if (c("[data-pclr]")) { PS.sel.clear(); return view(); }
    if (c("[data-pfree]")) { planApply([...PS.sel].map((k) => [k, ""]), "wolne"); return view(); }
    if (c("[data-pundo]")) return planUndo();
    if (c("[data-psw]")) { const [a, b] = [...PS.sel]; if (!a || !b) return; const [wa, da] = pparse(a), [wb, db] = pparse(b), va = planGet(wa, da), vb = planGet(wb, db); if (va === "#" || vb === "#") return toast("Urlopu nie można zamienić."); planApply([[a, vb], [b, va]], "zamieniono"); return view(); }
    if ((x = c("[data-pwk]"))) { const n = +x.dataset.pwk; S.pw = n === 0 ? 0 : (S.pw || 0) + n; return view(); }
    if ((x = c("[data-prow]")) && canE()) { const { days } = planCtx(), w = x.dataset.prow, ks = days.filter((d) => planGet(w, d) !== "#").map((d) => pkey(w, d)); if (ev.ctrlKey || ev.metaKey) ks.forEach((k) => PS.sel.add(k)); else PS.sel = new Set(ks); PS.anchor = ks[0] || null; return view(); }
    if ((x = c("[data-pcol]")) && canE()) { const { ws } = planCtx(), d = x.dataset.pcol, ks = ws.filter((w) => planGet(w.n, d) !== "#").map((w) => pkey(w.n, d)); if (ev.ctrlKey || ev.metaKey) ks.forEach((k) => PS.sel.add(k)); else PS.sel = new Set(ks); PS.anchor = ks[0] || null; return view(); }
  });
  document.addEventListener("change", (ev) => { const t = ev.target; if (t && t.dataset && t.dataset.paut) { PX.auto = t.value; pxSave(); toast(t.value === "auto" ? "Zmiany będą wysyłane automatycznie po zatwierdzeniu." : "Wysyłanie ręczne."); view(); } });
  document.addEventListener("keydown", (ev) => {
    if (!document.querySelector(".pgrid") || /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target.tagName || ""))) return;
    if (ev.key === "Escape") { PS.sel.clear(); PS.brush = null; view(); }
    else if ((ev.key === "Delete" || ev.key === "Backspace") && PS.sel.size && canE()) { ev.preventDefault(); planApply([...PS.sel].map((k) => [k, ""]), "wolne"); view(); }
    else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z" && canE()) { ev.preventDefault(); planUndo(); }
  });
}
V.pracownicy = () => {
  if (lvl() < 1) return noAccess();
  const t = tab("lista"), e = canE(), tabs = tabsHtml([["lista", "Lista pracowników"], ["przyd", "Przydziały na tydzień"], ["upr", "Uprawnienia i badania"], ["urlop", "Urlopy i nieobecności"]], t);
  const today = Object.fromEntries(E.filter((x) => x.d === TODAY).map((x) => [x.w, x]));
  if (t === "przyd") return tabs + planner(e);
  if (t === "upr") {
    const rows = WORKERS.filter((w) => !fv("b") || w.b === fv("b"));
    const cols = [{ k: "n", h: "Pracownik", f: (w) => `<b>${esc(w.n)}</b>` }, { k: "role", h: "Rola" }, { k: "sep", h: "SEP", f: (w) => expChip(w.sep) }, { k: "bhp", h: "BHP", f: (w) => expChip(w.bhp) }, { k: "med", h: "Badania lekarskie", f: (w) => expChip(w.med) }, { k: "comp", h: "Kompetencje", v: (w) => (w.comp || []).join(", "), f: (w) => (w.comp || []).map((c) => chip(c)).join(" ") }];
    return tabs + `<div class="grid g4">${kpi("Przeterminowane", WORKERS.filter((w) => [w.sep, w.bhp, w.med].some((d) => d && days(d) < 0)).length, "", "neg")}${kpi("Kończą się w 45 dni", WORKERS.filter((w) => [w.sep, w.bhp, w.med].some((d) => d && days(d) >= 0 && days(d) < 45)).length, "", "warn")}${kpi("Pracowników", WORKERS.length, "")}</div>` + tbl("upr", cols, rows, { title: "Uprawnienia, szkolenia i badania", ent: "workers", can: e });
  }
  if (t === "urlop") {
    const st = fv("ls"), rows = LEAVE.filter((l) => !st || l.st === st);
    const cols = [{ k: "w", h: "Pracownik", f: (l) => `<b>${esc(l.w)}</b>` }, { k: "type", h: "Rodzaj" }, { k: "from", h: "Od" }, { k: "to", h: "Do" }, { k: "st", h: "Status", f: (l) => chip(l.st, l.st === "Zatwierdzony" ? "g" : l.st === "Odrzucony" ? "r" : l.st === "Czeka" ? "y" : "") }];
    const act = (l) => (canApprove() && l.st === "Czeka" ? `<button class="btn sm p" data-leave="${l.id}|Zatwierdzony">Zatwierdź</button> <button class="btn sm d" data-leave="${l.id}|Odrzucony">Odrzuć</button> ` : "");
    return tabs + `<div class="grid g4">${kpi("Czekają na decyzję", LEAVE.filter((l) => l.st === "Czeka").length, "", "warn")}${kpi("Zatwierdzone", LEAVE.filter((l) => l.st === "Zatwierdzony").length, "")}${kpi("Wnioski z telefonów", MERGEDN(), "")}</div>` + tools([e && B("+ Wniosek / nieobecność", 'data-add="leave"')]) + tbl("urlopy", cols, rows, { title: "Wnioski urlopowe i nieobecności", ent: "leave", can: e, act });
  }
  const b = fv("b"), cp = fv("cp"), q = norm(fv("q")), eh = EF(), days14 = [...new Set(E.map((x) => x.d))].sort().slice(-14);
  const rows = WORKERS.filter((w) => (!b || w.b === b) && (!cp || (w.comp || []).includes(cp)) && (!q || norm(w.n + w.role).includes(q)) && (S.site === "all" || (today[w.n] && today[w.n].site === S.site))).map((w) => { const es = eh.filter((x) => x.w === w.n), td = today[w.n] || {}; return { ...w, today: td.st || "—", tsite: td.st === "Obecny" ? sName(td.site) : "—", hh: es.reduce((a, x) => a + x.h, 0), ot: es.reduce((a, x) => a + x.ot, 0), att: es.length ? es.filter((x) => x.st === "Obecny").length / es.length * 100 : 0 }; });
  const names = new Set(rows.map((r) => r.n));
  const cols = [{ k: "n", h: "Pracownik", f: (r) => `<b>${esc(r.n)}</b>` }, { k: "role", h: "Rola" }, { k: "b", h: "Brygada", f: (r) => esc(BRIG[r.b] || r.b) }, { k: "tsite", h: "Budowa dziś" }, { k: "today", h: "Dziś", f: (r) => chip(r.today, r.today === "Obecny" ? "g" : r.today === "—" ? "" : "y") }, { k: "comp", h: "Kompetencje", v: (r) => (r.comp || []).join(", "), f: (r) => (r.comp || []).map((c) => chip(c)).join(" ") }, { k: "hh", h: "Godziny", r: 1 }, { k: "ot", h: "Nadgodz.", r: 1 }, { k: "att", h: "Obecność", r: 1, v: (r) => Math.round(r.att), f: (r) => pc(r.att, 0) }, { k: "rate", h: "Stawka", r: 1, f: (r) => nf(r.rate) + " zł/h" }];
  const heat = `<div class="scroll" style="max-height:330px"><table class="heat"><tr><td class="n"></td>${days14.map((d) => `<td style="font-size:9px;color:#8A94A8">${dm(d)}</td>`).join("")}</tr>${WORKERS.filter((w) => names.has(w.n)).map((w) => `<tr><td class="n">${esc(w.n)}</td>${days14.map((d) => { const x = E.find((y) => y.w === w.n && y.d === d); if (!x) return "<td></td>"; const s = x.st; const bg = s === "Obecny" ? (x.ot ? "#2F6FED" : "#9DB8F5") : s === "Urlop" ? "#E3E8F2" : s === "L4" ? "#F5B5B5" : "#DC2626"; return `<td style="background:${bg};color:${s === "Obecny" ? "#fff" : "#44506A"}" title="${esc(w.n)} ${d}: ${s}${x.ot ? " +" + x.ot + "h" : ""}">${s === "Obecny" ? (x.ot ? "+" + x.ot : "") : s === "Urlop" ? "U" : s === "L4" ? "L4" : "N"}</td>`; }).join("")}</tr>`).join("")}</table></div><div class="legend"><span><i style="background:#9DB8F5"></i>obecny</span><span><i style="background:#2F6FED"></i>nadgodziny</span><span><i style="background:#E3E8F2"></i>urlop</span><span><i style="background:#F5B5B5"></i>L4</span><span><i style="background:#DC2626"></i>nieobecny</span></div>`;
  const pr = rows.filter((r) => r.today === "Obecny").length;
  return tabs + `<div class="grid g4">${kpi("Pracownicy", rows.length, "")}${kpi("Obecni dziś", pr, sub2("Nieobecni", rows.length - pr))}${kpi("Godziny w okresie", nf(rows.reduce((a, r) => a + r.hh + r.ot, 0)), "")}${kpi("Nadgodziny", nf(rows.reduce((a, r) => a + r.ot, 0)), "")}</div>` + tools([e && B("+ Dodaj pracownika", 'data-add="workers"')]) + `<div class="grid g2">${card("Obecność – ostatnie 14 dni roboczych", heat)}${card("Obecni / nieobecni dziennie", bars(days14.map(dm), [{ n: "Obecni", c: "#2F6FED", v: days14.map((d) => E.filter((x) => x.d === d && x.st === "Obecny" && names.has(x.w)).length) }, { n: "Nieobecni", c: "#C9D2E3", v: days14.map((d) => E.filter((x) => x.d === d && x.st !== "Obecny" && names.has(x.w)).length) }], { stack: true, fmt: (v) => nf(v) }))}</div>` + tbl("pracownicy", cols, rows, { title: "Lista pracowników", ent: "workers", can: e });
};
const MERGEDN = () => DD.MERGED.length;

V.materialy = () => {
  if (lvl() < 1) return noAccess();
  const t = tab("stany"), e = canE(), cat = fv("cat"), q = norm(fv("q")), sf = fv("stan"), ty = fv("ty"), rs = fv("rs");
  const tabs = tabsHtml([["stany", "Stany magazynowe"], ["ruchy", "Wydania i zwroty"], ["zap", "Zapotrzebowanie z budów"], ["zam", "Zamówienia"], ["dost", "Dostawcy"]], t);
  const mv = MOVES.filter((m) => m.d >= per() && (m.site === "—" || inS(m.site)));
  const ops = e ? tools([B("+ Przyjęcie dostawy (PZ)", 'data-op="pz"'), B("Wydanie na budowę (WZ)", 'data-op="wz"', ""), B("Zwrot z budowy", 'data-op="zw"', ""), B("Inwentaryzacja", 'data-op="inw"', ""), B("+ Nowy materiał", 'data-add="mat"', "")]) : "";
  if (t === "stany") {
    const rows = MAT.filter((m) => (!cat || m.cat === cat) && (!q || norm(m.n).includes(q)) && (!sf || (sf === "low" ? m.stock < m.min : m.stock >= m.min))).map((m) => ({ ...m, val: m.stock * m.price, low: m.stock < m.min, sug: orderQty(m) }));
    const cols = [{ k: "n", h: "Materiał", f: (m) => `<b>${esc(m.n)}</b>` }, { k: "cat", h: "Kategoria" }, { k: "loc", h: "Lokalizacja" }, { k: "stock", h: "Stan", r: 1, f: (m) => nf(m.stock) + " " + esc(m.u) }, { k: "min", h: "Minimum", r: 1, f: (m) => nf(m.min) }, { k: "cov", h: "Pokrycie", v: (m) => m.stock / (m.min || 1), f: (m) => bar(m.stock / ((m.min || 1) * 2) * 100, m.low ? "#DC2626" : "") },
      { k: "price", h: "Cena", r: 1, f: (m) => nf(m.price, 2) + " zł" }, { k: "val", h: "Wartość", r: 1, f: (m) => zl(m.val) }, { k: "low", h: "Status", v: (m) => (m.low ? "Niski" : "OK"), f: (m) => chip(m.low ? "Poniżej minimum" : "OK", m.low ? "r" : "g") }, { k: "sup", h: "Dostawca", v: (m) => supOf(m), f: (m) => esc(supOf(m)) }];
    const wy = mv.filter((m) => m.type === "Wydanie").reduce((a, m) => a + m.qty * m.price, 0);
    return tabs + `<div class="grid g4">${kpi("Pozycji", MAT.length, "")}${kpi("Poniżej minimum", lowMat().length, "", lowMat().length ? "warn" : "pos")}${kpi("Wartość magazynu", zl(MAT.reduce((a, m) => a + m.stock * m.price, 0)), "")}${kpi("Wydania w okresie", zl(wy), sub2(perLabel[S.per], ""))}</div>` + ops + `<div class="grid g3">${tbl("stany", cols, rows, { title: "Stany", ent: "mat", can: e })}${card("Wartość zapasów wg kategorii", hbars(CATS.map((c) => ({ n: c, c: "#2F6FED", v: MAT.filter((m) => m.cat === c).reduce((a, m) => a + m.stock * m.price, 0) })), (v) => short(v) + " zł"))}</div>`;
  }
  if (t === "ruchy") {
    const rows = mv.filter((m) => (!ty || m.type === ty) && (!cat || m.cat === cat) && (!q || norm(m.item).includes(q)));
    const wk = [...new Set(mv.map((m) => weekKey(m.d)))].sort(), sum = (type, w) => mv.filter((m) => m.type === type && weekKey(m.d) === w).reduce((a, m) => a + m.qty * m.price, 0);
    const cols = [{ k: "d", h: "Data" }, { k: "type", h: "Typ", f: (m) => chip(m.type, m.type === "Wydanie" ? "b" : m.type === "Zwrot" ? "y" : m.type === "Dostawa" ? "g" : "") }, { k: "item", h: "Materiał" }, { k: "site", h: "Budowa", v: (m) => sName(m.site), f: (m) => esc(sName(m.site)) }, { k: "qty", h: "Ilość", r: 1, f: (m) => nf(m.qty) + " " + esc(m.u) }, { k: "val", h: "Wartość", r: 1, v: (m) => Math.round(m.qty * m.price), f: (m) => zl(m.qty * m.price) }, { k: "who", h: "Osoba" }, { k: "doc", h: "Dokument" }];
    return tabs + `<div class="grid g4">${kpi("Wydania", rows.filter((m) => m.type === "Wydanie").length, "")}${kpi("Zwroty", rows.filter((m) => m.type === "Zwrot").length, "")}${kpi("Dostawy", rows.filter((m) => m.type === "Dostawa").length, "")}${kpi("Wartość wydań", zl(rows.filter((m) => m.type === "Wydanie").reduce((a, m) => a + m.qty * m.price, 0)), "")}</div>` + ops + card("Wydania i zwroty tygodniowo (wartość)", bars(wk.map(dm), [{ n: "Wydania", c: "#2F6FED", v: wk.map((w) => sum("Wydanie", w)) }, { n: "Zwroty", c: "#C9D2E3", v: wk.map((w) => sum("Zwrot", w)) }])) + tbl("ruchy", cols, rows, { title: "Ruchy magazynowe", act: (m) => (e ? `<button class="btn sm d" data-delmove="${m.id}">Cofnij</button>` : "") });
  }
  if (t === "zap") {
    const rows = REQ.filter((r) => inS(r.site) && (!rs || r.st === rs) && (!q || norm(r.item + r.who).includes(q)));
    const cols = [{ k: "d", h: "Data" }, { k: "site", h: "Budowa", v: (r) => sName(r.site), f: (r) => esc(sName(r.site)) }, { k: "item", h: "Materiał" }, { k: "qty", h: "Ilość", r: 1 }, { k: "who", h: "Zgłosił" }, { k: "st", h: "Status", f: (r) => chip(r.st, r.st === "Nowe" ? "r" : r.st === "Zamówione" ? "y" : "g") }];
    const act = (r) => (e && r.st === "Nowe" ? `<button class="btn sm p" data-req="${r.id}|Zamówione">Zamów</button> ` : e && r.st === "Zamówione" ? `<button class="btn sm p" data-req="${r.id}|Dostarczone">Dostarczone</button> ` : "");
    return tabs + `<div class="grid g4">${kpi("Nowe", REQ.filter((r) => r.st === "Nowe").length, "", "warn")}${kpi("Zamówione", REQ.filter((r) => r.st === "Zamówione").length, "")}${kpi("Dostarczone", REQ.filter((r) => r.st === "Dostarczone").length, "")}${kpi("Zgłoszeń", REQ.length, "")}</div><div class="note">Zgłoszenia z aplikacji w telefonach (Zgłoś materiał) trafiają tutaj jako „Nowe”.</div>` + tbl("zap", cols, rows, { title: "Zapotrzebowanie z budów", act });
  }
  if (t === "zam") {
    const low = lowMat(), rows = ORDERS.filter((o) => !rs || o.st === rs);
    const cols = [{ k: "no", h: "Numer", f: (o) => `<b>${esc(o.no)}</b>` }, { k: "d", h: "Data" }, { k: "supplier", h: "Dostawca" }, { k: "lines", h: "Pozycje", v: (o) => o.lines.length, f: (o) => `<div style="white-space:normal;max-width:360px">${o.lines.map((l) => esc(l.n) + " × " + nf(l.qty) + " " + esc(l.u)).join(", ")}</div>` }, { k: "total", h: "Wartość", r: 1, f: (o) => zl(o.total) }, { k: "st", h: "Status", f: (o) => chip(o.st, o.st === "Dostarczone" ? "g" : o.st === "Anulowane" ? "" : "y") }];
    const act = (o) => (e && o.st === "Wysłane" ? `<button class="btn sm p" data-recv="${o.id}">Przyjmij dostawę</button> <button class="btn sm" data-ocancel="${o.id}">Anuluj</button> ` : "") + (e ? `<button class="btn sm d" data-odel="${o.id}">Usuń</button>` : "");
    const lowCols = [{ k: "n", h: "Materiał" }, { k: "stock", h: "Stan", r: 1 }, { k: "min", h: "Minimum", r: 1 }, { k: "qty", h: "Do zamówienia", r: 1, f: (m) => nf(m.qty) + " " + esc(m.u) }, { k: "sup", h: "Dostawca" }, { k: "val", h: "Wartość", r: 1, f: (m) => zl(m.val) }];
    const lr = low.map((m) => ({ ...m, qty: orderQty(m), sup: supOf(m), val: orderQty(m) * m.price }));
    return tabs + tools([e && B("Utwórz zamówienia z braków", "data-mkorders")]) + `<div class="card"><b>Automatycznie z braków:</b> ${low.length} pozycji poniżej minimum (ilość = 2 × minimum − stan). Przycisk wyżej tworzy osobne zamówienie dla każdego dostawcy. „Przyjmij dostawę” podnosi stany i dopisuje ruch PZ.</div>` + tbl("braki", lowCols, lr, { title: "Braki do zamówienia", foot: ["Razem", "", "", "", "", zl(lr.reduce((a, m) => a + m.val, 0))] }) + tbl("zamowienia", cols, rows, { title: "Zamówienia u dostawców", act });
  }
  const cols = [{ k: "n", h: "Dostawca", f: (s) => `<b>${esc(s.n)}</b>` }, { k: "cat", h: "Asortyment" }, { k: "nip", h: "NIP" }, { k: "mail", h: "E-mail" }, { k: "cnt", h: "Pozycji w magazynie", r: 1, v: (s) => MAT.filter((m) => supOf(m) === s.n).length, f: (s) => MAT.filter((m) => supOf(m) === s.n).length }];
  return tabs + tools([e && B("+ Dostawca", 'data-add="suppliers"')]) + tbl("dostawcy", cols, SUPPLIERS, { title: "Dostawcy", ent: "suppliers", can: e });
};

V.czas = () => {
  if (lvl() < 1) return noAccess();
  const t = tab("roz"), e = canE(), tabs = tabsHtml([["roz", "Rozliczenie"], ["wp", "Wpisy godzin"], ["ak", "Akceptacja tygodni"]], t);
  const g = fv("g") || "w", ty = fv("ty"), wk = fv("wk");
  if (t === "wp") {
    const rows = EF().filter((x) => (!wk || x.w === wk) && (!fv("st") || x.st === fv("st"))).sort((a, b) => (a.d < b.d ? 1 : -1)).map((x) => ({ ...x, cost: labCost(x), lock: weekLocked(x.w, x.d) }));
    const cols = [{ k: "d", h: "Data" }, { k: "w", h: "Pracownik", f: (x) => `<b>${esc(x.w)}</b>` }, { k: "site", h: "Budowa", v: (x) => sName(x.site), f: (x) => esc(sName(x.site)) }, { k: "st", h: "Status", f: (x) => chip(x.st, x.st === "Obecny" ? "g" : x.st === "L4" ? "r" : "y") }, { k: "h", h: "Godziny", r: 1 }, { k: "ot", h: "Nadgodz.", r: 1 }, { k: "deleg", h: "Deleg.", r: 1, f: (x) => (x.deleg ? "tak" : "—") }, { k: "cost", h: "Koszt", r: 1, f: (x) => zl(x.cost) }, { k: "lock", h: "Tydzień", f: (x) => (x.lock ? chip("zatwierdzony", "g") : chip("otwarty")) }];
    return tabs + tools([e && B("+ Dodaj wpis godzin", 'data-add="hours"')]) + tbl("wpisy", cols, rows, { title: "Wpisy godzin", ent: "hours", can: e, limit: 200 });
  }
  const eh = EF().filter((x) => x.st === "Obecny" && (!ty || (ty === "ot" ? x.ot > 0 : x.deleg)) && (!wk || x.w === wk));
  if (t === "ak") {
    const wks = [...new Set(E.map((x) => weekKey(x.d)))].sort().slice(-4), rows = [];
    WORKERS.forEach((w) => wks.forEach((k) => { const es = E.filter((x) => x.w === w.n && weekKey(x.d) === k && x.st === "Obecny"); if (es.length) rows.push({ id: w.n + "|" + k, w: w.n, wk: k, h: es.reduce((a, x) => a + x.h, 0), ot: es.reduce((a, x) => a + x.ot, 0), cost: es.reduce((a, x) => a + labCost(x), 0), ap: APPR[apprKey(w.n, k)] || "" }); }));
    const fl = rows.filter((r) => (!fv("as") || (fv("as") === "ok" ? r.ap : !r.ap)) && (!wk || r.w === wk)).sort((a, b) => (a.wk < b.wk ? 1 : -1));
    const cols = [{ k: "wk", h: "Tydzień od" }, { k: "w", h: "Pracownik", f: (r) => `<b>${esc(r.w)}</b>` }, { k: "h", h: "Godziny", r: 1 }, { k: "ot", h: "Nadgodz.", r: 1 }, { k: "cost", h: "Koszt", r: 1, f: (r) => zl(r.cost) }, { k: "ap", h: "Status", f: (r) => (r.ap ? chip("zatwierdził: " + r.ap, "g") : chip("do zatwierdzenia", "y")) }];
    const act = (r) => (canApprove() ? (r.ap ? `<button class="btn sm" data-appr="${r.id}|0">Cofnij</button>` : `<button class="btn sm p" data-appr="${r.id}|1">Zatwierdź</button>`) : "");
    return tabs + `<div class="grid g4">${kpi("Do zatwierdzenia", rows.filter((r) => !r.ap).length, "", "warn")}${kpi("Zatwierdzone", rows.filter((r) => r.ap).length, "")}</div><div class="note">Zatwierdzenie tygodnia blokuje edycję wpisów godzin (odblokować może kierownik lub właściciel). Zatwierdzać mogą: Właściciel i Kierownik.</div>` + (canApprove() ? tools([B("Zatwierdź wszystkie widoczne", 'data-apprall="1"')]) : "") + tbl("akceptacja", cols, fl, { title: "Akceptacja tygodni pracy", act });
  }
  const keyf = { w: (x) => x.w, s: (x) => sName(x.site), d: (x) => x.d, t: (x) => weekKey(x.d), b: (x) => BRIG[x.b] || x.b }[g], m = {};
  eh.forEach((x) => { const k = keyf(x), r = (m[k] = m[k] || { k, days: 0, h: 0, ot: 0, deleg: 0, cost: 0 }); r.days++; r.h += x.h; r.ot += x.ot; r.deleg += x.deleg; r.cost += labCost(x); });
  const rows = Object.values(m).map((r) => ({ ...r, avg: r.cost / (r.h + r.ot || 1) })), lbl = { w: "Pracownik", s: "Budowa", d: "Dzień", t: "Tydzień od", b: "Brygada" }[g];
  const cols = [{ k: "k", h: lbl, f: (r) => `<b>${esc(r.k)}</b>` }, { k: "days", h: "Dni", r: 1 }, { k: "h", h: "Godziny zwykłe", r: 1, f: (r) => nf(r.h) }, { k: "ot", h: "Nadgodziny", r: 1 }, { k: "deleg", h: "Delegacje", r: 1 }, { k: "cost", h: "Koszt robocizny", r: 1, f: (r) => zl(r.cost) }, { k: "avg", h: "Śr. koszt / h", r: 1, f: (r) => nf(r.avg, 2) + " zł" }];
  const tot = rows.reduce((a, r) => ({ days: a.days + r.days, h: a.h + r.h, ot: a.ot + r.ot, de: a.de + r.deleg, c: a.c + r.cost }), { days: 0, h: 0, ot: 0, de: 0, c: 0 });
  const wks = [...new Set(eh.map((x) => weekKey(x.d)))].sort();
  return tabs + `<div class="grid g4">${kpi("Godziny zwykłe", nf(tot.h), "")}${kpi("Nadgodziny", nf(tot.ot), sub2("udział", pc(tot.ot / ((tot.h + tot.ot) || 1) * 100)))}${kpi("Dni delegacji", tot.de, "")}${kpi("Koszt robocizny", zl(tot.c), sub2("śr. / h", nf(tot.c / ((tot.h + tot.ot) || 1), 2) + " zł"))}</div><div class="grid g2">${card("Godziny tygodniowo wg budów", bars(wks.map(dm), siteHours(wks).map((s) => ({ ...s, v: wks.map((w) => eh.filter((x) => sName(x.site) === s.n && weekKey(x.d) === w).reduce((a, x) => a + hrs(x), 0)) })), { stack: true, fmt: (v) => nf(v) }))}${card("Koszt robocizny tygodniowo", line(wks.map(dm), [{ n: "Koszt", c: "#2F6FED", v: wks.map((w) => eh.filter((x) => weekKey(x.d) === w).reduce((a, x) => a + labCost(x), 0)) }]))}</div>` + tbl("czas", cols, rows, { title: "Rozliczenie czasu pracy (grupowanie: " + lbl.toLowerCase() + ")", foot: ["Razem", nf(tot.days), nf(tot.h), nf(tot.ot), nf(tot.de), zl(tot.c), ""] }) + `<div class="note">Koszt = stawka × (godziny + 1,5 × nadgodziny) + 45 zł za dzień delegacji.</div>`;
};

V.finanse = () => {
  if (lvl() < 1) return noAccess();
  const t = tab("rent"), e = canE(), tabs = tabsHtml([["rent", "Rentowność"], ["rap", "Raport kosztów"], ["bud", "Budżety budów"], ["fak", "Faktury"]], t);
  const ss = sitesSel().filter((s) => s.status !== "Planowana" || t !== "rent"), ids = ss.map((s) => s.id), ms = monthsIn(), f = finOf(ids, ms);
  if (t === "rap") {
    const g = fv("g") || "s", gr = fv("gr") || "m";
    const act = ss.filter((s) => s.status !== "Planowana");
    const kv = act.reduce((a, s) => a + Number(s.value), 0), kb = act.reduce((a, s) => a + Number(s.budget), 0), kc = act.reduce((a, s) => a + FIN[s.id].certTotal, 0), kk = act.reduce((a, s) => a + FIN[s.id].costTotal, 0);
    const prog = (v, tot) => `<div class="sub">${sub2("Postęp", pc(tot ? v / tot * 100 : 0))}</div>${bar(tot ? v / tot * 100 : 0)}`;
    const cards = `<div class="grid g4">
      <div class="card kpi"><small>Wartość kontraktów</small><b>${zl(kv)}</b><div class="sub">${sub2("Wartość ofertowa", zl(kv * 0.92))}</div></div>
      <div class="card kpi"><small>Budżet kosztów</small><b>${zl(kb)}</b><div class="sub">${sub2("Plan kosztów", zl(kb * 0.97))}</div></div>
      <div class="card kpi"><small>Marża kontraktu</small><b>${zl(kv - kb)}</b><div class="sub">${sub2("Marża plan.", zl((kv - kb) * 0.9))}</div></div>
      <div class="card kpi"><small>Marża kontraktu %</small><b class="pos">${pc(kv ? (kv - kb) / kv * 100 : 0)}</b><div class="sub">${sub2("Marża plan.", pc(kv ? (kv - kb) / kv * 90 : 0))}</div></div>
      <div class="card kpi"><small>Certyfikowane</small><b>${zl(kc)}</b>${prog(kc, kv)}</div>
      <div class="card kpi"><small>Koszty rzeczywiste</small><b>${zl(kk)}</b>${prog(kk, kb)}</div>
      <div class="card kpi"><small>Marża</small><b>${zl(kc - kk)}</b>${prog(kc - kk, kv - kb)}</div>
      <div class="card kpi"><small>Marża %</small><b class="${mgCls(kc ? (kc - kk) / kc * 100 : 0)}">${pc(kc ? (kc - kk) / kc * 100 : 0)}</b></div></div>`;
    let cols;
    if (gr === "w") { const from = per(), wk = [...new Set(E.filter((x) => x.d >= from).map((x) => weekKey(x.d)))].sort(); cols = wk.map((k) => ({ k, l: dm(k), f: (x) => x.d >= k && x.d < iso(addD(D(k), 7)), mk: (x) => weekKey(x) === k })); }
    else cols = ms.map((m) => ({ k: m, l: mLabel(m), mk: (x) => x.slice(0, 7) === m }));
    const cost = (sid, kind, c) => E.filter((x) => x.site === sid && c.mk(x.d)).reduce((a, x) => a + (kind === "lab" ? labCost(x) : 0), 0) + (kind === "mat" ? MOVES.filter((m) => m.site === sid && m.type !== "Dostawa" && m.type !== "Inwentaryzacja" && c.mk(m.d)).reduce((a, m) => a + (m.type === "Wydanie" ? 1 : -1) * m.qty * m.price, 0) : 0);
    const val = (sid, kind, c) => { if (gr === "m") { const F = FIN[sid]; return kind === "cert" ? F.cert[c.k] : kind === "cost" ? F.lab[c.k] + F.mat[c.k] + F.oth[c.k] : F[kind][c.k]; } const l = cost(sid, "lab", c), m = cost(sid, "mat", c), o = (l + m) * 0.05, s = SITES.find((x) => x.id === sid); return kind === "lab" ? l : kind === "mat" ? m : kind === "oth" ? o : kind === "cost" ? l + m + o : s.mg > 0 ? (l + m + o) / (1 - s.mg) : 0; };
    const rowsH = []; const cell = (v, kind) => `<td class="r mono">${kind === "pct" ? (v === null ? "" : `<b class="${mgCls(v)}">${pc(v)}</b>`) : v ? zl(v) : ""}</td>`;
    const head = `<tr><th>${g === "s" ? "Budowa" : "Kategoria kosztów"}</th>${cols.map((c) => `<th class="r">${c.l}</th>`).join("")}<th class="r">RAZEM</th></tr>`;
    let body = "";
    if (g === "s") act.forEach((s) => {
      const open = S.exp[s.id] !== false, tot = (kind) => cols.reduce((a, c) => a + val(s.id, kind, c), 0), mgp = (c) => { const a = val(s.id, "cert", c), b = val(s.id, "cost", c); return a ? (a - b) / a * 100 : null; };
      const tc = tot("cert"), tk = tot("cost");
      body += `<tr class="grp" data-exp="${s.id}"><td>${open ? "▾" : "▸"} ${chip(s.n)}</td>${cols.map(() => "<td></td>").join("")}<td class="r">${tc ? `<b class="${mgCls((tc - tk) / tc * 100)}">${pc((tc - tk) / tc * 100)}</b>` : ""}</td></tr>`;
      if (open) { body += `<tr><td class="sub">Przychód certyfikowany</td>${cols.map((c) => cell(val(s.id, "cert", c))).join("")}${cell(tc)}</tr><tr><td class="sub">Koszty</td>${cols.map((c) => cell(val(s.id, "cost", c))).join("")}${cell(tk)}</tr><tr><td class="sub">Marża %</td>${cols.map((c) => cell(mgp(c), "pct")).join("")}${cell(tc ? (tc - tk) / tc * 100 : null, "pct")}</tr>`; }
    });
    else [["lab", "Robocizna"], ["mat", "Materiały"], ["oth", "Inne koszty"]].forEach(([k, n]) => {
      const open = S.exp["c" + k] !== false, tot = cols.map((c) => act.reduce((a, s) => a + val(s.id, k, c), 0));
      body += `<tr class="grp" data-exp="c${k}"><td>${open ? "▾" : "▸"} ${chip(n)}</td>${tot.map((v) => cell(v)).join("")}${cell(tot.reduce((a, b) => a + b, 0))}</tr>`;
      if (open) act.forEach((s) => { const r = cols.map((c) => val(s.id, k, c)); body += `<tr><td class="sub">${esc(s.n)}</td>${r.map((v) => cell(v)).join("")}${cell(r.reduce((a, b) => a + b, 0))}</tr>`; });
    });
    return tabs + cards + card("Raport kosztów", `<div class="note" style="margin-bottom:8px">Kliknij wiersz grupy, aby zwinąć lub rozwinąć. Tygodniowo przychód jest szacowany z kosztów i marży budowy.</div><div class="scroll"><table><thead>${head}</thead><tbody>${body}</tbody></table></div>`, `<button class="btn sm" data-rapcsv="1">Eksport CSV</button>`);
  }
  if (t === "rent") {
    const rows = ss.map((s) => ({ n: s.n, ...finOf([s.id], ms) }));
    const mat = ss.map((s) => ({ n: s.n, ...Object.fromEntries(MONTHS.map((m) => [m, finOf([s.id], [m]).mgp])) }));
    const cols = [{ k: "n", h: "Budowa", f: (r) => `<b>${esc(r.n)}</b>` }, { k: "cert", h: "Przychód (cert.)", r: 1, f: (r) => zl(r.cert) }, { k: "lab", h: "Robocizna", r: 1, f: (r) => zl(r.lab) }, { k: "mat", h: "Materiały", r: 1, f: (r) => zl(r.mat) }, { k: "oth", h: "Inne", r: 1, f: (r) => zl(r.oth) }, { k: "cost", h: "Koszty razem", r: 1, f: (r) => zl(r.cost) }, { k: "mg", h: "Marża", r: 1, f: (r) => zl(r.mg) }, { k: "mgp", h: "Marża %", r: 1, f: (r) => `<b class="${mgCls(r.mgp)}">${pc(r.mgp)}</b>` }];
    const mcols = [{ k: "n", h: "Budowa" }].concat(MONTHS.map((m) => ({ k: m, h: mLabel(m), r: 1, f: (r) => `<b class="${mgCls(r[m])}">${pc(r[m])}</b>`, v: (r) => Math.round(r[m] * 10) / 10 })));
    return tabs + `<div class="grid g4">${kpi("Przychód certyfikowany", zl(f.cert), sub2(perLabel[S.per], ""))}${kpi("Koszty", zl(f.cost), sub2("Robocizna", zl(f.lab)))}${kpi("Marża", zl(f.mg), sub2("Materiały", zl(f.mat)), mgCls(f.mgp))}${kpi("Marża %", pc(f.mgp), sub2("Cel", "≥ 15%"), mgCls(f.mgp))}</div><div class="grid g2">${card("Przychód vs koszty miesięcznie", bars(ms.map(mLabel), [{ n: "Przychód", c: "#2F6FED", v: ms.map((m) => finOf(ids, [m]).cert) }, { n: "Koszty", c: "#8A94A8", v: ms.map((m) => finOf(ids, [m]).cost) }]))}${card("Struktura kosztów", donut([{ n: "Robocizna", c: "#2F6FED", v: Math.round(f.lab / 1000) }, { n: "Materiały", c: "#14213D", v: Math.round(f.mat / 1000) }, { n: "Inne", c: "#C9D2E3", v: Math.round(f.oth / 1000) }]) + '<div class="note">wartości w tys. zł</div>')}</div>` + tbl("rent", cols, rows, { title: "Rentowność budów", foot: ["Razem", zl(f.cert), zl(f.lab), zl(f.mat), zl(f.oth), zl(f.cost), zl(f.mg), `<b class="${mgCls(f.mgp)}">${pc(f.mgp)}</b>`] }) + tbl("rentm", mcols, mat, { title: "Marża % w miesiącach" });
  }
  if (t === "bud") {
    const rows = ss.map((s) => { const F = FIN[s.id], used = F.costTotal / Math.max(1, s.budget) * 100; return { id: s.id, n: s.n, budget: Number(s.budget), cost: F.costTotal, used, prog: Number(s.prog), fc: s.prog ? F.costTotal / (s.prog / 100) : 0, dev: s.prog ? F.costTotal / (s.prog / 100) - s.budget : 0 }; });
    const cols = [{ k: "n", h: "Budowa", f: (r) => `<b>${esc(r.n)}</b>` }, { k: "budget", h: "Budżet", r: 1, f: (r) => zl(r.budget) }, { k: "cost", h: "Koszty do tej pory", r: 1, f: (r) => zl(r.cost) }, { k: "used", h: "% budżetu", v: (r) => r.used, f: (r) => `<div style="display:flex;gap:8px;align-items:center">${bar(r.used, r.used > r.prog + 5 ? "#DC2626" : "")}<b>${pc(r.used, 0)}</b></div>` }, { k: "prog", h: "Postęp", r: 1, f: (r) => r.prog + "%" }, { k: "fc", h: "Prognoza kosztów", r: 1, f: (r) => zl(r.fc) }, { k: "dev", h: "Odchylenie", r: 1, f: (r) => `<b class="${r.dev > 0 ? "neg" : "pos"}">${r.dev > 0 ? "+" : ""}${zl(r.dev)}</b>` }];
    const act = (r) => (e ? `<button class="btn sm" data-ed="sites|${r.id}">Zmień budżet</button>` : "");
    return tabs + `<div class="grid g4">${kpi("Budżet łącznie", zl(rows.reduce((a, r) => a + r.budget, 0)), "")}${kpi("Koszty do tej pory", zl(rows.reduce((a, r) => a + r.cost, 0)), "")}${kpi("Budowy powyżej budżetu (prognoza)", rows.filter((r) => r.dev > 0).length, "", rows.some((r) => r.dev > 0) ? "neg" : "pos")}${kpi("Prognozowane odchylenie", zl(rows.reduce((a, r) => a + r.dev, 0)), "")}</div>` + card("Wykorzystanie budżetu a postęp", bars(rows.map((r) => r.n.split(" ")[0]), [{ n: "% budżetu", c: "#8A94A8", v: rows.map((r) => r.used) }, { n: "% postępu", c: "#2F6FED", v: rows.map((r) => r.prog) }], { fmt: (v) => nf(v, 0) + "%" })) + tbl("bud", cols, rows, { title: "Budżety i prognoza", act });
  }
  const ty = fv("ity"), st = fv("ist"), q = norm(fv("q"));
  const rows = INV.filter((i) => inS(i.site) && (!ty || i.type === ty) && (!st || i.st === st) && (!q || norm(i.no + i.who).includes(q)));
  const cols = [{ k: "no", h: "Numer", f: (i) => `<b>${esc(i.no)}</b>` }, { k: "who", h: "Kontrahent" }, { k: "site", h: "Budowa", v: (i) => sName(i.site), f: (i) => esc(sName(i.site)) }, { k: "type", h: "Typ", f: (i) => chip(i.type, i.type === "Przychód" ? "b" : "") }, { k: "cat", h: "Kategoria" }, { k: "net", h: "Netto", r: 1, f: (i) => zl(i.net) }, { k: "vat", h: "VAT", r: 1, f: (i) => i.vat + "%" }, { k: "amt", h: "Brutto", r: 1, f: (i) => zl(i.amt) }, { k: "due", h: "Termin" }, { k: "st", h: "Status", f: (i) => chip(i.st, i.st === "Opłacona" ? "g" : i.st === "Po terminie" ? "r" : "y") }, { k: "fileName", h: "Plik", f: (i) => (i.fileId ? `<a href="#" data-file="${i.fileId}|${esc(i.fileName)}">${esc(i.fileName)}</a>` : "") }];
  const sm = (s) => rows.filter((i) => i.st === s).reduce((a, i) => a + i.amt, 0);
  const act = (i) => (e && i.st !== "Opłacona" ? `<button class="btn sm p" data-pay="${i.id}">Opłacona</button> ` : "");
  return tabs + `<div class="grid g4">${kpi("Opłacone", zl(sm("Opłacona")), "")}${kpi("Oczekujące", zl(sm("Oczekuje")), "", "warn")}${kpi("Po terminie", zl(sm("Po terminie")), "", sm("Po terminie") ? "neg" : "")}${kpi("Faktur", rows.length, "")}</div>` + tools([e && B("+ Wpisz fakturę", 'data-add="inv"'), B("Eksport dla księgowości (CSV)", "data-acc", "")]) + tbl("fak", cols, rows, { title: "Faktury", ent: "inv", can: e, act });
};

V.zadania = () => {
  if (lvl() < 1) return noAccess();
  const t = tab("zad"), e = canE(), tabs = tabsHtml([["zad", "Zadania i usterki"], ["odb", "Odbiory etapów"]], t);
  const ty = fv("ty"), st = fv("st"), pr = fv("pr"), q = norm(fv("q"));
  if (t === "odb") {
    const rs = fv("rs"), rows = PROT.filter((p) => inS(p.site) && (!rs || p.res === rs));
    const cols = [{ k: "d", h: "Data" }, { k: "site", h: "Budowa", v: (r) => sName(r.site), f: (r) => esc(sName(r.site)) }, { k: "what", h: "Zakres odbioru" }, { k: "by", h: "Odbierający" }, { k: "res", h: "Wynik", f: (r) => chip(r.res, r.res === "Przyjęty" ? "g" : r.res === "Oczekuje" ? "" : "y") }];
    return tabs + `<div class="grid g4">${kpi("Przyjęte", rows.filter((r) => r.res === "Przyjęty").length, "")}${kpi("Z uwagami", rows.filter((r) => r.res === "Z uwagami").length, "", "warn")}${kpi("Oczekujące", rows.filter((r) => r.res === "Oczekuje").length, "")}${kpi("Razem", rows.length, "")}</div>` + tools([e && B("+ Protokół odbioru", 'data-add="prot"')]) + tbl("odb", cols, rows, { title: "Protokoły odbioru", ent: "prot", can: e });
  }
  const rows = TASKS.filter((x) => inS(x.site) && (!ty || x.type === ty) && (!st || x.st === st) && (!pr || x.prio === pr) && (!q || norm(x.title + x.who).includes(q)));
  const cols = [{ k: "type", h: "Typ", f: (x) => chip(x.type, x.type === "Usterka" ? "r" : x.type === "Odbiór" ? "g" : "b") }, { k: "title", h: "Zadanie", f: (x) => `<b>${esc(x.title)}</b>` }, { k: "site", h: "Budowa", v: (x) => sName(x.site), f: (x) => esc(sName(x.site)) }, { k: "who", h: "Odpowiedzialny" }, { k: "prio", h: "Priorytet", v: (x) => ({ Wysoki: 3, "Średni": 2, Niski: 1 }[x.prio]), f: (x) => chip(x.prio, x.prio === "Wysoki" ? "r" : x.prio === "Średni" ? "y" : "") }, { k: "due", h: "Termin", f: (x) => (overdue(x) ? `<b class="neg">${x.due}</b>` : x.due) }, { k: "st", h: "Status", f: (x) => chip(x.st, x.st === "Zamknięte" ? "g" : x.st === "W toku" ? "b" : "y") }];
  const cl = rows.filter((x) => x.st === "Zamknięte").length;
  const act = (x) => (e && x.st !== "Zamknięte" ? `<button class="btn sm p" data-close="${x.id}">Zamknij</button> ` : "");
  return tabs + `<div class="grid g4">${kpi("Otwarte usterki", rows.filter((x) => x.type === "Usterka" && x.st !== "Zamknięte").length, "", "warn")}${kpi("Po terminie", rows.filter(overdue).length, "", rows.some(overdue) ? "neg" : "pos")}${kpi("Zamknięte", pc(rows.length ? cl / rows.length * 100 : 0, 0), sub2(cl, "z " + rows.length))}${kpi("Odbiory oczekujące", PROT.filter((p) => p.res === "Oczekuje").length, "")}</div>` + tools([e && B("+ Nowe zadanie / usterka", 'data-add="tasks"')]) + `<div class="grid g2">${card("Zadania wg statusu", donut(["Otwarte", "W toku", "Zamknięte"].map((s, i) => ({ n: s, c: ["#DC2626", "#2F6FED", "#C9D2E3"][i], v: rows.filter((x) => x.st === s).length }))))}${card("Otwarte zadania wg budów", hbars(SITES.filter((s) => s.status !== "Planowana" && inS(s.id)).map((s) => ({ n: s.n, c: "#2F6FED", v: rows.filter((x) => x.site === s.id && x.st !== "Zamknięte").length }))))}</div>` + tbl("zad", cols, rows, { title: "Zadania, checklisty i usterki", ent: "tasks", can: e, act });
};

V.dok = () => {
  if (lvl() < 1) return noAccess();
  const e = canE(), ty = fv("ty"), q = norm(fv("q")), rows = DOCS.filter((d) => inS(d.site) && (!ty || d.type === ty) && (!q || norm(d.name + d.who).includes(q)));
  const types = ["Zdjęcie", "Schemat", "Dokumentacja", "Protokół pomiarowy", "Umowa", "Faktura"];
  const cols = [{ k: "name", h: "Nazwa", f: (d) => `<b>${esc(d.name)}</b>` }, { k: "type", h: "Typ", f: (d) => chip(d.type) }, { k: "site", h: "Budowa", v: (d) => sName(d.site), f: (d) => esc(sName(d.site)) }, { k: "who", h: "Autor" }, { k: "d", h: "Data" }, { k: "ext", h: "Format" }, { k: "kb", h: "Rozmiar", r: 1, f: (d) => (d.kb > 1000 ? nf(d.kb / 1024, 1) + " MB" : d.kb + " KB") }, { k: "fileId", h: "Plik", f: (d) => (d.fileId ? `<a href="#" data-file="${d.fileId}|${esc(d.fileName || d.name)}">pobierz</a>` : "") }];
  return `<div class="grid g4">${types.slice(0, 4).map((t) => kpi(t === "Zdjęcie" ? "Zdjęcia" : t === "Schemat" ? "Schematy" : t === "Dokumentacja" ? "Dokumentacja techniczna" : "Protokoły pomiarowe", rows.filter((d) => d.type === t).length, "")).join("")}</div>` + tools([e && B("+ Dodaj dokument", 'data-add="docs"')]) + `<div class="grid g2">${card("Dokumenty wg typu", hbars(types.map((t) => ({ n: t, c: "#2F6FED", v: rows.filter((d) => d.type === t).length }))))}${card("Dokumenty wg budów", hbars(SITES.filter((s) => s.status !== "Planowana").map((s) => ({ n: s.n, c: "#2F6FED", v: rows.filter((d) => d.site === s.id).length }))))}</div>` + tbl("dok", cols, rows, { title: "Repozytorium dokumentów", ent: "docs", can: e }) + `<div class="note">Pliki wgrane tutaj zapisują się w tej przeglądarce. Zdjęcia i plany z telefonów dojdą po podłączeniu wspólnej bazy.</div>`;
};

V.sprzet = () => {
  if (lvl() < 1) return noAccess();
  const e = canE(), ty = fv("ty"), st = fv("st"), q = norm(fv("q")), rows = EQUIP.filter((x) => (!ty || x.type === ty) && (!st || x.st === st) && (!q || norm(x.n + x.nr + x.where).includes(q)));
  const cols = [{ k: "n", h: "Nazwa", f: (x) => `<b>${esc(x.n)}</b>` }, { k: "type", h: "Rodzaj" }, { k: "nr", h: "Numer" }, { k: "where", h: "Gdzie jest" }, { k: "st", h: "Stan", f: (x) => chip(x.st, x.st === "Sprawny" ? "g" : x.st === "Usterka" ? "r" : "y") }, { k: "rev", h: "Przegląd / legalizacja", f: (x) => (x.rev ? expChip(x.rev) : "—") }];
  return `<div class="grid g4">${kpi("Pozycji", EQUIP.length, "")}${kpi("Pojazdy", EQUIP.filter((x) => x.type === "Pojazd").length, "")}${kpi("Usterki", EQUIP.filter((x) => x.st === "Usterka").length, "", "warn")}${kpi("Przeglądy w 14 dni", EQUIP.filter((x) => x.rev && days(x.rev) < 14).length, "", "warn")}</div>` + tools([e && B("+ Dodaj sprzęt / pojazd", 'data-add="equip"')]) + tbl("sprzet", cols, rows, { title: "Sprzęt, narzędzia i flota", ent: "equip", can: e });
};

V.raporty = () => {
  if (lvl() < 1) return noAccess();
  const t = tab("post"), tabs = tabsHtml([["post", "Postęp i opóźnienia"], ["wyd", "Wydajność brygad"], ["bud", "Przekroczenia budżetów"], ["log", "Dziennik zmian"]], t);
  const ss = sitesSel().filter((s) => s.status !== "Planowana");
  if (t === "wyd") {
    const eh = EF().filter((x) => x.st === "Obecny"), rows = Object.entries(BRIG).map(([b, n]) => { const es = eh.filter((x) => x.b === b), h = es.reduce((a, x) => a + x.h + x.ot, 0), ot = es.reduce((a, x) => a + x.ot, 0), c = es.reduce((a, x) => a + labCost(x), 0), all = E.filter((x) => x.b === b && x.d >= per() && inS(x.site)); return { b: n, ppl: WORKERS.filter((w) => w.b === b).length, h, ot, otp: h ? ot / h * 100 : 0, cost: c, att: all.length ? es.length / all.length * 100 : 0 }; });
    const cols = [{ k: "b", h: "Brygada", f: (r) => `<b>${esc(r.b)}</b>` }, { k: "ppl", h: "Osób", r: 1 }, { k: "h", h: "Godziny", r: 1, f: (r) => nf(r.h) }, { k: "ot", h: "Nadgodziny", r: 1 }, { k: "otp", h: "% nadgodzin", r: 1, f: (r) => pc(r.otp) }, { k: "att", h: "Frekwencja", r: 1, f: (r) => pc(r.att, 0) }, { k: "cost", h: "Koszt", r: 1, f: (r) => zl(r.cost) }];
    return tabs + card("Godziny wg brygad", hbars(rows.map((r) => ({ n: r.b.split(" – ")[0], c: "#2F6FED", v: r.h })), (v) => nf(v) + " h")) + tbl("brygady", cols, rows, { title: "Wydajność brygad" });
  }
  if (t === "bud") {
    const rows = ss.map((s) => { const F = FIN[s.id], fc = s.prog ? F.costTotal / (s.prog / 100) : 0; return { n: s.n, budget: Number(s.budget), cost: F.costTotal, fc, dev: fc - s.budget, devp: s.budget ? (fc - s.budget) / s.budget * 100 : 0 }; });
    const cols = [{ k: "n", h: "Budowa", f: (r) => `<b>${esc(r.n)}</b>` }, { k: "budget", h: "Budżet", r: 1, f: (r) => zl(r.budget) }, { k: "cost", h: "Koszty", r: 1, f: (r) => zl(r.cost) }, { k: "fc", h: "Prognoza końcowa", r: 1, f: (r) => zl(r.fc) }, { k: "dev", h: "Odchylenie", r: 1, f: (r) => `<b class="${r.dev > 0 ? "neg" : "pos"}">${r.dev > 0 ? "+" : ""}${zl(r.dev)}</b>` }, { k: "devp", h: "%", r: 1, f: (r) => pc(r.devp) }, { k: "fl", h: "Ocena", v: (r) => r.devp, f: (r) => chip(r.devp > 5 ? "Przekroczenie" : r.devp > 0 ? "Uwaga" : "W normie", r.devp > 5 ? "r" : r.devp > 0 ? "y" : "g") }];
    return tabs + tbl("przekr", cols, rows, { title: "Przekroczenia budżetów (prognoza z postępu)" });
  }
  if (t === "log") {
    if (lvl() < 2 && S.role !== "Księgowa") return tabs + noAccess();
    const q = norm(fv("q")), rows = AUDIT.filter((a) => !q || norm(a.txt + a.who).includes(q));
    return tabs + tbl("audyt", [{ k: "ts", h: "Czas" }, { k: "who", h: "Rola" }, { k: "txt", h: "Zmiana" }], rows, { title: "Dziennik zmian (kto, co, kiedy)" });
  }
  const rows = ss.map((s) => ({ id: s.id, n: s.n, prog: Number(s.prog), pl: plan(s), gap: Number(s.prog) - plan(s), end: s.end, dl: dayDiff(s.end, TODAY), op: TASKS.filter((x) => x.site === s.id && x.st !== "Zamknięte").length }));
  const cols = [{ k: "n", h: "Budowa", f: (r) => `<b>${esc(r.n)}</b>` }, { k: "prog", h: "Postęp", r: 1, f: (r) => r.prog + "%" }, { k: "pl", h: "Plan", r: 1, f: (r) => nf(r.pl, 0) + "%" }, { k: "gap", h: "Różnica", r: 1, f: (r) => `<b class="${r.gap < -8 ? "neg" : r.gap < 0 ? "warn" : "pos"}">${r.gap > 0 ? "+" : ""}${nf(r.gap, 0)} p.p.</b>` }, { k: "end", h: "Termin" }, { k: "dl", h: "Dni do końca", r: 1 }, { k: "op", h: "Otwarte zadania", r: 1 }, { k: "fl", h: "Ocena", v: (r) => r.gap, f: (r) => chip(r.gap < -8 ? "Opóźnienie" : r.gap < 0 ? "Uwaga" : "Zgodnie z planem", r.gap < -8 ? "r" : r.gap < 0 ? "y" : "g") }];
  return tabs + `<div class="grid g4">${kpi("W opóźnieniu", rows.filter((r) => r.gap < -8).length, "", "neg")}${kpi("Zgodnie z planem", rows.filter((r) => r.gap >= 0).length, "", "pos")}${kpi("Średni postęp", pc(rows.reduce((a, r) => a + r.prog, 0) / (rows.length || 1), 0), "")}</div>` + card("Postęp rzeczywisty a planowany", bars(rows.map((r) => r.n.split(" ")[0]), [{ n: "Plan", c: "#C9D2E3", v: rows.map((r) => r.pl) }, { n: "Rzeczywisty", c: "#2F6FED", v: rows.map((r) => r.prog) }], { fmt: (v) => nf(v, 0) + "%" })) + tbl("postep", cols, rows, { title: "Postęp budów" });
};

V.admin = () => {
  if (lvl() < 2) return noAccess();
  const t = tab("rol"), tabs = tabsHtml([["rol", "Role i uprawnienia"], ["dane", "Dane: kopia i import"], ["tel", "Dane z telefonów"]], t);
  if (t === "dane") return tabs + card("Kopia zapasowa", `<p class="note">Cała baza biura (zlecenia, ludzie, magazyn, faktury, godziny…) zapisana w tej przeglądarce. Zrób kopię przed czyszczeniem danych przeglądarki.</p><div class="tools"><button class="btn p" data-bk="out">Pobierz kopię (JSON)</button><label class="btn">Wczytaj kopię<input type="file" accept=".json" data-bk="in" hidden></label></div>`) +
    card("Import z Excela / CSV", `<p class="note">Plik CSV (separator ; lub ,) z nagłówkami w pierwszym wierszu. Pracownicy: <b>imię i nazwisko; rola; brygada; stawka</b>. Materiały: <b>nazwa; kategoria; jednostka; stan; minimum; cena</b>.</p><div class="tools"><label class="btn">Import pracowników<input type="file" accept=".csv,.txt" data-imp="workers" hidden></label><label class="btn">Import materiałów<input type="file" accept=".csv,.txt" data-imp="mat" hidden></label></div>`) +
    card("Przywracanie danych przykładowych", `<p class="note">Usuwa wszystko, co wpisano w wersji komputerowej, i wraca do danych przykładowych.</p><button class="btn d" data-reset>Zresetuj dane biura</button>`);
  if (t === "tel") {
    let F = []; try { F = JSON.parse(localStorage.getItem("iqForms") || "[]"); } catch {}
    const rows = F.map((r) => ({ id: r.id, ts: r.ts, who: r.who || "—", kind: r.kind, title: r.title || "", site: r.site || "", done: DD.MERGED.includes(r.id) }));
    return tabs + `<div class="card">Zgłoszenia z aplikacji telefonicznej zapisane <b>w tej samej przeglądarce</b> trafiają tu automatycznie przy każdym otwarciu. Telefony pracowników mają osobną pamięć – żeby trafiały do biura z innych urządzeń, potrzebna jest wspólna baza (kolejny etap).</div><div class="tools"><button class="btn p" data-sync>Pobierz teraz zgłoszenia z telefonu</button></div>` + tbl("tel", [{ k: "ts", h: "Czas" }, { k: "who", h: "Kto" }, { k: "kind", h: "Rodzaj" }, { k: "title", h: "Treść" }, { k: "site", h: "Budowa" }, { k: "done", h: "W biurze", v: (r) => (r.done ? 1 : 0), f: (r) => chip(r.done ? "przeniesione" : "nie dotyczy", r.done ? "g" : "") }], rows, { title: "Zgłoszenia z telefonów" });
  }
  const cols = MODS.map((m) => ({ id: m[0], n: m[1] }));
  const rows = ROLES.map((r) => `<tr><td><b>${r}</b></td>${cols.map((c) => { const l = r === "Właściciel" ? 2 : ACL[r][c.id] ?? 0; return `<td style="text-align:center">${l === 2 ? chip("edycja", "g") : l === 1 ? chip("podgląd", "y") : chip("brak")}</td>`; }).join("")}</tr>`).join("");
  return tabs + card("Kto co widzi", `<div class="note" style="margin-bottom:8px">Rolę przełączasz w górnym pasku – dzięki temu możesz sprawdzić, jak program wygląda dla kierownika, księgowej i magazyniera. Na razie to podgląd widoków; prawdziwe konta z hasłami dojdą wraz ze wspólną bazą.</div><div class="scroll"><table><thead><tr><th>Rola</th>${cols.map((c) => `<th style="text-align:center">${esc(c.n)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`);
};

/* ---------- filtry ---------- */
const SEL = (k, l, o) => ({ k, l, o });
function fdefs() {
  const m = S.mod, t = tab(""), br = Object.entries(BRIG).map(([k, v]) => [k, v]);
  const Q = { k: "q", l: "Szukaj", t: "text" };
  const stt = (k, l, arr) => SEL(k, l, arr.map((x) => [x, x]));
  if (m === "zlecenia") return t === "dz" || t === "ao" ? [Q] : [Q, stt("st", "Status", ["Planowana", "W toku", "Odbiory", "Wstrzymana", "Zakończona"]), stt("et", "Etap", STAGES)];
  if (m === "pracownicy") return t === "urlop" ? [stt("ls", "Status", ["Czeka", "Zatwierdzony", "Odrzucony"])] : [Q, SEL("b", "Brygada", br), ...(t === "" || t === "lista" ? [stt("cp", "Kompetencje", ["SEP", "Światłowody", "Spawanie światłowodów", "Pomiary", "Teletechnika", "Praca na wysokości"])] : [])];
  if (m === "materialy") return t === "dost" ? [] : [Q, stt("cat", "Kategoria", CATS), ...(t === "ruchy" ? [stt("ty", "Typ", ["Wydanie", "Zwrot", "Dostawa", "Inwentaryzacja"])] : t === "zap" ? [stt("rs", "Status", ["Nowe", "Zamówione", "Dostarczone"])] : t === "zam" ? [stt("rs", "Status", ["Wysłane", "Dostarczone", "Anulowane"])] : [stt("stan", "Stan", ["low", "ok"]).o && SEL("stan", "Stan", [["low", "Poniżej minimum"], ["ok", "OK"]])])];
  if (m === "czas") return [SEL("wk", "Pracownik", WORKERS.map((w) => [w.n, w.n])), ...(t === "" || t === "roz" ? [SEL("g", "Grupuj wg", [["w", "Pracownika"], ["s", "Budowy"], ["d", "Dnia"], ["t", "Tygodnia"], ["b", "Brygady"]]), SEL("ty", "Pokaż", [["ot", "Tylko nadgodziny"], ["de", "Tylko delegacje"]])] : t === "wp" ? [stt("st", "Status", ["Obecny", "Urlop", "L4", "Nieobecny"])] : [SEL("as", "Akceptacja", [["ok", "Zatwierdzone"], ["no", "Do zatwierdzenia"]])])];
  if (m === "finanse") return t === "rap" ? [SEL("g", "Grupuj wg", [["s", "Budowy"], ["c", "Kategorii kosztów"]]), SEL("gr", "Okres", [["m", "Miesięcznie"], ["w", "Tygodniowo"]])] : t === "fak" ? [Q, stt("ity", "Typ", ["Koszt", "Przychód"]), stt("ist", "Status", ["Opłacona", "Oczekuje", "Po terminie"])] : [];
  if (m === "zadania") return t === "odb" ? [stt("rs", "Wynik", ["Przyjęty", "Z uwagami", "Oczekuje"])] : [Q, stt("ty", "Typ", ["Checklista", "Usterka", "Odbiór"]), stt("st", "Status", ["Otwarte", "W toku", "Zamknięte"]), stt("pr", "Priorytet", ["Wysoki", "Średni", "Niski"])];
  if (m === "dok") return [Q, stt("ty", "Typ", ["Zdjęcie", "Schemat", "Dokumentacja", "Protokół pomiarowy", "Umowa", "Faktura"])];
  if (m === "sprzet") return [Q, stt("ty", "Rodzaj", ["Pojazd", "Narzędzie", "Pomiarowe"]), stt("st", "Stan", ["Sprawny", "Usterka", "Serwis"])];
  if (m === "raporty") return t === "log" ? [Q] : [];
  return [];
}
function flt() {
  const d = fdefs(), cur = S.f[S.mod] || {};
  $("#flt").innerHTML = d.map((f) => `<label>${f.l}${f.t === "text" ? `<input data-f="${f.k}" value="${esc(cur[f.k] || "")}" placeholder="wpisz…">` : `<select data-f="${f.k}"><option value="">Wszystko</option>${f.o.map(([v, l]) => `<option value="${esc(v)}" ${cur[f.k] === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`}</label>`).join("") + (Object.values(cur).some(Boolean) ? `<button class="btn sm" data-fclear>Wyczyść filtry</button>` : "");
}

/* ---------- ramka ---------- */
function side() {
  $("#side").innerHTML = `<div class="brand"><i></i><span>Integrate Quality</span></div>` + MODS.filter((m) => lvl(m[0]) >= 1).map((m, i) => `${i === 1 ? '<div class="sep">MODUŁY</div>' : ""}<a class="nav ${S.mod === m[0] ? "on" : ""}" data-mod="${m[0]}"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${m[2]}"/></svg><span class="t">${m[1]}</span></a>`).join("") + `<div class="foot"><a href="index.html" style="color:#2F6FED;font-weight:700;text-decoration:none">📱 Wersja mobilna</a><br>Dane przykładowe · zapis w tej przeglądarce</div>`;
}
function top() {
  const al = alerts().length;
  $("#top").innerHTML = `<h1>${TITLE[S.mod]}</h1><button class="btn" data-search>🔍 Szukaj</button>
  <select data-g="site"><option value="all">Wszystkie budowy</option>${SITES.map((s) => `<option value="${s.id}" ${S.site === s.id ? "selected" : ""}>${esc(s.n)}</option>`).join("")}</select>
  <select data-g="per">${Object.entries(perLabel).map(([k, v]) => `<option value="${k}" ${S.per === k ? "selected" : ""}>${v}</option>`).join("")}</select>
  <select data-g="role" title="Rola użytkownika">${ROLES.map((r) => `<option ${S.role === r ? "selected" : ""}>${r}</option>`).join("")}</select>
  <button class="btn" data-mod="dash" title="Alerty">🔔 ${al}</button><a class="btn p" href="index.html" title="Wersja mobilna">📱</a>`;
}
function view() {
  if (lvl() < 1) { const f = MODS.find((m) => lvl(m[0]) >= 1); S.mod = f ? f[0] : "dash"; }
  side(); top(); flt();
  let h; try { h = V[S.mod](); } catch (e) { console.error(e); h = `<div class="card"><b>Błąd widoku.</b><div class="note">${esc(e.message)}</div></div>`; }
  const sc = $("#view") && $("#view").scrollTop; $("#view").innerHTML = h; save();
}
const all = () => view();
UI.onChange = () => view();

/* ---------- import CSV ---------- */
function parseCsv(txt) {
  const sep = (txt.split("\n")[0].match(/;/g) || []).length >= (txt.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
  return txt.replace(/^\ufeff/, "").split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split(sep).map((x) => x.trim().replace(/^"|"$/g, "")));
}
function importCsv(kind, txt) {
  const rows = parseCsv(txt).slice(1); let n = 0;
  rows.forEach((r) => {
    if (!r[0]) return;
    if (kind === "workers") { if (WORKERS.some((w) => w.n === r[0])) return; const b = Object.keys(BRIG).find((k) => norm(BRIG[k]).includes(norm(r[2] || ""))) || Object.keys(BRIG)[0]; WORKERS.push({ n: r[0], role: r[1] || "Elektryk", b, rate: Number(String(r[3] || "").replace(",", ".")) || 40, comp: [], site: "" }); n++; }
    else { if (MAT.some((m) => m.n === r[0])) return; MAT.push({ id: Math.max(0, ...MAT.map((m) => Number(m.id) || 0)) + 1, n: r[0], cat: CATS.includes(r[1]) ? r[1] : CATS[0], u: r[2] || "szt.", stock: Number(String(r[3] || 0).replace(",", ".")) || 0, min: Number(String(r[4] || 0).replace(",", ".")) || 0, price: Number(String(r[5] || 0).replace(",", ".")) || 0, loc: "", supplier: "" }); n++; }
  });
  after("Import CSV (" + kind + "): " + n + " pozycji"); toast("Zaimportowano: " + n);
}
function searchModal() {
  htmlModal("Szukaj w całym programie", `<input id="gq" placeholder="np. kabel, Kamil, FV/2026/118, usterka…" style="width:100%;padding:10px;font-size:15px"><div id="gres" style="margin-top:10px;max-height:50vh;overflow:auto" class="note">Wpisz co najmniej 2 znaki.</div>`);
  setTimeout(() => { const i = document.getElementById("gq"); i && i.focus(); }, 30);
}
function doSearch(v) {
  const q = norm(v), out = $("#gres"); if (!out) return; if (q.length < 2) { out.innerHTML = "Wpisz co najmniej 2 znaki."; return; }
  const G = [["zlecenia", "Zlecenia", SITES, (s) => s.n + " " + (s.addr || "") + " " + (s.client || ""), (s) => s.n],
    ["pracownicy", "Pracownicy", WORKERS, (w) => w.n + " " + w.role, (w) => w.n + " – " + w.role],
    ["materialy", "Materiały", MAT, (m) => m.n + " " + m.cat, (m) => m.n + " (" + nf(m.stock) + " " + m.u + ")"],
    ["finanse", "Faktury", INV, (i) => i.no + " " + i.who, (i) => i.no + " – " + i.who + " – " + zl(i.amt)],
    ["zadania", "Zadania", TASKS, (t) => t.title + " " + t.who, (t) => t.title],
    ["dok", "Dokumenty", DOCS, (d) => d.name + " " + d.who, (d) => d.name],
    ["sprzet", "Sprzęt", EQUIP, (e) => e.n + " " + e.nr, (e) => e.n]];
  let h = ""; G.forEach(([mod, lab, arr, key, show]) => { if (lvl(mod) < 1) return; const hit = arr.filter((x) => norm(key(x)).includes(q)).slice(0, 6); if (hit.length) h += `<div style="margin:8px 0 3px;font-weight:800">${lab}</div>` + hit.map((x) => `<div><a href="#" data-gomod="${mod}" data-gq="${esc(v)}">${esc(show(x))}</a></div>`).join(""); });
  out.innerHTML = h || "Brak wyników.";
}

/* ---------- zdarzenia ---------- */
let wired = false, dragId = null;
function setF(k, v) { (S.f[S.mod] = S.f[S.mod] || {})[k] = v; }
function boot() {
  if (!wired) { wired = true; wire(); wirePlan(); }
  mergeForms(); recompute(); view();
}
function wire() {
  document.addEventListener("click", async (e) => {
    if (await modalClick(e)) return;
    const t = e.target, c = (s) => t.closest(s);
    let x;
    if ((x = c("[data-gomod]"))) { S.mod = x.dataset.gomod; S.f[S.mod] = { q: x.dataset.gq }; closeModal(); e.preventDefault(); return view(); }
    if ((x = c("[data-mod]"))) { S.mod = x.dataset.mod; return view(); }
    if ((x = c("[data-tab]"))) { S.tab[S.mod] = x.dataset.tab; S.f[S.mod] = {}; return view(); }
    if ((x = c("[data-sort]"))) { const [id, k] = x.dataset.sort.split("|"), o = UI.sort[id]; UI.sort[id] = { k, d: o && o.k === k ? -o.d : 1 }; return view(); }
    if ((x = c("[data-csv]"))) return csv(x.dataset.csv);
    if ((x = c("[data-fold]"))) { const k = x.dataset.fold; UI.fold[k] = !UI.fold[k]; saveFold(); const el = x.closest(".card"); if (el) el.classList.toggle("folded", !!UI.fold[k]); return; }
    if ((x = c("[data-add]"))) { if (x.dataset.add && ENT[x.dataset.add]) saveForm(x.dataset.add, null); return; }
    if ((x = c("[data-ed]"))) { const [en, id] = x.dataset.ed.split("|"); return editRec(en, id); }
    if ((x = c("[data-del]"))) { const [en, id] = x.dataset.del.split("|"); return delRec(en, id); }
    if ((x = c("[data-row]"))) { S.sel = S.sel === x.dataset.row ? null : x.dataset.row; return view(); }
    if ((x = c("[data-exp]"))) { const k = x.dataset.exp; S.exp[k] = S.exp[k] === false; return view(); }
    if (c("[data-fclear]")) { S.f[S.mod] = {}; return view(); }
    if (c("[data-search]")) return searchModal();
    /* widzety */
    if (c("[data-wlib]")) return wlib();
    if (c("[data-wreset]")) { LAY = DEFLAY.map((id) => ({ id })); saveLay(); return view(); }
    if ((x = c("[data-wadd]"))) { LAY.push({ id: x.dataset.wadd }); saveLay(); closeModal(); return view(); }
    if ((x = c("[data-wrm]"))) { const id = x.closest("[data-wid]").dataset.wid; LAY = LAY.filter((w) => w.id !== id); saveLay(); return view(); }
    if ((x = c("[data-wfold]"))) { const id = x.closest("[data-wid]").dataset.wid, w = LAY.find((y) => y.id === id); w.fold = !w.fold; saveLay(); return view(); }
    if ((x = c("[data-wsize]"))) { const id = x.closest("[data-wid]").dataset.wid, w = LAY.find((y) => y.id === id), cyc = W[id].s === 1 ? [1, 2] : [2, 3, 4], i = cyc.indexOf(spanOf(w)); w.span = cyc[(i + 1) % cyc.length]; saveLay(); return view(); }
    /* magazyn */
    if ((x = c("[data-op]"))) return stockOp(x.dataset.op);
    if ((x = c("[data-delmove]"))) return delMove(x.dataset.delmove);
    if (c("[data-mkorders]")) return makeOrders();
    if ((x = c("[data-recv]"))) return receiveOrder(x.dataset.recv);
    if ((x = c("[data-ocancel]"))) { const o = ORDERS.find((y) => y.id === x.dataset.ocancel); if (o) { o.st = "Anulowane"; after("Anulowano zamówienie " + o.no); } return; }
    if ((x = c("[data-odel]"))) { const id = x.dataset.odel; return confirmBox("Usunąć zamówienie?", () => { const i = ORDERS.findIndex((y) => y.id === id); if (i >= 0) { ORDERS.splice(i, 1); after("Usunięto zamówienie"); } }); }
    if ((x = c("[data-req]"))) { const [id, st] = x.dataset.req.split("|"), r = REQ.find((y) => String(y.id) === id); if (r) { r.st = st; after("Zapotrzebowanie „" + r.item + "”: " + st); } return; }
    /* ludzie, czas, finanse, zadania */
    if ((x = c("[data-leave]"))) { const [id, st] = x.dataset.leave.split("|"); return setLeave(id, st); }
    if ((x = c("[data-appr]"))) { const pp = x.dataset.appr.split("|"), on = pp.pop(), id = pp.join("|"); if (on === "1") APPR[id] = S.role; else delete APPR[id]; return after((on === "1" ? "Zatwierdzono tydzień: " : "Cofnięto zatwierdzenie: ") + id.replace("|", " / ")); }
    if (c("[data-apprall]")) { const w = [...document.querySelectorAll("[data-appr$='|1']")]; w.forEach((b) => { APPR[b.dataset.appr.split("|").slice(0, 2).join("|")] = S.role; }); return after("Zatwierdzono tygodnie: " + w.length); }
    if ((x = c("[data-pay]"))) { const i = INV.find((y) => String(y.id) === x.dataset.pay); if (i) { i.st = "Opłacona"; after("Faktura " + i.no + " opłacona"); } return; }
    if ((x = c("[data-close]"))) { const i = TASKS.find((y) => String(y.id) === x.dataset.close); if (i) { i.st = "Zamknięte"; after("Zamknięto zadanie: " + i.title); } return; }
    if (c("[data-acc]")) { const rows = INV.filter((i) => inS(i.site)); download("eksport-ksiegowosc.csv", "\ufeff" + ["Numer;Kontrahent;Budowa;Typ;Kategoria;Netto;VAT %;Brutto;Termin;Status"].concat(rows.map((i) => [i.no, i.who, sName(i.site), i.type, i.cat || "", String(i.net ?? "").replace(".", ","), i.vat ?? "", String(i.amt).replace(".", ","), i.due, i.st].join(";"))).join("\r\n"), "text/csv;charset=utf-8"); return toast("Wyeksportowano " + rows.length + " faktur"); }
    if (c("[data-rapcsv]")) { const tb = document.querySelector("#view table"); if (!tb) return; download("raport-kosztow.csv", "\ufeff" + [...tb.rows].map((r) => [...r.cells].map((d) => '"' + d.innerText.replace(/"/g, '""') + '"').join(";")).join("\r\n"), "text/csv;charset=utf-8"); return; }
    if ((x = c("[data-file]"))) { e.preventDefault(); const [id, name] = x.dataset.file.split("|"); const f = await getFile(id); if (f) download(name, f, f.type || "application/octet-stream"); else toast("Pliku nie ma w tej przeglądarce."); return; }
    /* admin */
    if (c("[data-sync]")) { const n = mergeForms(); recompute(); persist(); toast("Przeniesiono zgłoszeń: " + n); return view(); }
    if (c("[data-reset]")) return confirmBox("Usunąć wszystkie dane biura i wrócić do przykładowych?", () => resetDB(), "Resetuj");
    if (c("[data-bk='out']")) { const o = localStorage.getItem("iqDeskDB") || (persist() && localStorage.getItem("iqDeskDB")); return download("iq-kopia-" + TODAY + ".json", o, "application/json"); }
  });
  document.addEventListener("change", async (e) => {
    const t = e.target;
    if (t.dataset.g) { S[t.dataset.g] = t.value; if (t.dataset.g === "role") { localStorage.setItem("iqDeskRole", t.value); } return view(); }
    if (t.dataset.f !== undefined && t.tagName === "SELECT") { setF(t.dataset.f, t.value); return view(); }
    if (t.dataset.plan) { PLAN[t.dataset.plan] = t.value; return after(); }
    if (t.dataset.bk === "in" && t.files[0]) { try { const o = JSON.parse(await t.files[0].text()); localStorage.setItem("iqDeskDB", JSON.stringify(o)); location.reload(); } catch { toast("Nieprawidłowy plik kopii."); } return; }
    if (t.dataset.imp && t.files[0]) { importCsv(t.dataset.imp, await t.files[0].text()); t.value = ""; }
  });
  let tm; document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "gq") return doSearch(t.value);
    if (t.dataset.f !== undefined && t.tagName === "INPUT") { setF(t.dataset.f, t.value); clearTimeout(tm); tm = setTimeout(() => { const p = t.selectionStart; view(); const n = document.querySelector(`#flt [data-f="${t.dataset.f}"]`); if (n) { n.focus(); n.setSelectionRange(p, p); } }, 250); }
  });
  /* przeciaganie widzetow */
  document.addEventListener("mousedown", (e) => { const g = e.target.closest(".grip"); if (g) g.closest(".wg").draggable = true; });
  document.addEventListener("mouseup", () => document.querySelectorAll(".wg[draggable]").forEach((w) => w.removeAttribute("draggable")));
  document.addEventListener("dragstart", (e) => { const w = e.target.closest && e.target.closest(".wg"); if (!w) return; dragId = w.dataset.wid; e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", dragId); } catch {} w.style.opacity = ".4"; });
  document.addEventListener("dragover", (e) => { if (dragId && e.target.closest && e.target.closest(".wg")) e.preventDefault(); });
  document.addEventListener("drop", (e) => { const w = e.target.closest && e.target.closest(".wg"); if (!w || !dragId) return; e.preventDefault(); const to = w.dataset.wid; if (to !== dragId) { const a = LAY.findIndex((x) => x.id === dragId), [m] = LAY.splice(a, 1), b = LAY.findIndex((x) => x.id === to); LAY.splice(b < 0 ? LAY.length : b, 0, m); saveLay(); } dragId = null; view(); });
  document.addEventListener("dragend", () => { dragId = null; document.querySelectorAll(".wg").forEach((w) => { w.style.opacity = ""; w.removeAttribute("draggable"); }); });
}

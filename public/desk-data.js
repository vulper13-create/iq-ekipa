// Dane przykladowe (fikcyjne) dla wersji komputerowej. Generowane deterministycznie.
let seed = 20261221;
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
export const iso = (d) => d.toISOString().slice(0, 10);
export const D = (s) => new Date(s + "T00:00:00Z");
export const addD = (d, n) => new Date(d.getTime() + n * 864e5);
export const TODAY = "2026-12-21";

export const SITES = [
  { id: "W", n: "Hala Wilanów", addr: "ul. Przyczółkowa 15, Warszawa", client: "Wilanów Logistics Sp. z o.o.", stage: "Instalacje wewnętrzne", status: "W toku", start: "2026-06-01", end: "2027-02-28", value: 1850000, budget: 1480000, prog: 62, mg: .24, scope: "Instalacje elektryczne SN/nn, rozdzielnice, oświetlenie hali, instalacje teletechniczne." },
  { id: "U", n: "Światłowód Ursynów", addr: "ul. Kłobucka 8, Warszawa", client: "Operator Telekom Ursynów", stage: "Kanalizacja i kable", status: "W toku", start: "2026-08-15", end: "2027-01-31", value: 940000, budget: 760000, prog: 48, mg: .06, scope: "Kanalizacja teletechniczna, układanie kabli światłowodowych 24J, mufy, pomiary reflektometryczne." },
  { id: "M", n: "Biurowiec Mokotów", addr: "ul. Domaniewska 30, Warszawa", client: "Mokotów Office Park", stage: "Okablowanie strukturalne", status: "W toku", start: "2026-09-01", end: "2027-03-31", value: 1300000, budget: 1040000, prog: 35, mg: .19, scope: "Okablowanie strukturalne kat. 6A, szafy RACK, zasilanie gwarantowane, pomiary." },
  { id: "S", n: "Szkoła", addr: "ul. Szkolna 4, Otwock", client: "Gmina Otwock", stage: "Odbiory", status: "Odbiory", start: "2026-04-01", end: "2026-12-31", value: 420000, budget: 340000, prog: 92, mg: .28, scope: "Modernizacja instalacji elektrycznej, oświetlenie LED, ochrona przeciwpożarowa." },
  { id: "R", n: "RĘKA", addr: "ul. Przemysłowa 7, Pruszków", client: "RĘKA Sp. z o.o.", stage: "Planowanie", status: "Planowana", start: "2027-01-10", end: "2027-06-30", value: 610000, budget: 495000, prog: 5, mg: 0, scope: "Zasilanie i oświetlenie hali produkcyjnej, światłowód między budynkami." }
];
export const STAGES = ["Projekt", "Roboty przygotowawcze", "Instalacje", "Pomiary i testy", "Odbiór końcowy"];
export const STAGE_IDX = { "Planowanie": 0, "Kanalizacja i kable": 1, "Okablowanie strukturalne": 2, "Instalacje wewnętrzne": 2, "Odbiory": 3 };

const COMP = ["SEP do 1 kV", "Spawanie światłowodów", "Montaż rozdzielnic", "Pomiary", "Prace na wysokości", "Kat. C", "Koparka"];
const CREW = [
  ["Marek N.", "kierownik", "A"], ["Piotr W.", "elektryk", "A"], ["Mateusz P.", "elektryk", "A"], ["Kamil K.", "elektryk", "A"], ["Karol C.", "elektryk", "A"], ["Kacper N.", "elektryk", "A"],
  ["Jakub D.", "monter światłowodów", "B"], ["Jarosław L.", "monter światłowodów", "B"], ["Andrzej M.", "spawacz światłowodów", "B"], ["Patryk K.", "kierowca", "B"], ["Krzysztof A.", "pomocnik", "B"],
  ["Michał M.", "teletechnik", "C"], ["Sebastian T.", "pomocnik", "C"], ["Maciej W.", "elektryk SEP", "C"], ["Gurami J.", "monter", "C"], ["Stanisław K.", "monter", "C"],
  ["Piotr R.", "monter", "D"], ["Rafał R.", "monter", "D"], ["Jakub O.", "monter", "D"], ["Bartosz A.", "monter", "D"], ["Rusłan", "monter", "D"]
];
export const BRIG = { A: "Brygada A – elektryka", B: "Brygada B – światłowody", C: "Brygada C – teletechnika", D: "Brygada D – obiekty" };
const PRIMARY = { A: "W", B: "U", C: "M", D: "S" };
export const WORKERS = CREW.map(([n, role, b], i) => ({
  n, role, b, site: PRIMARY[b], rate: ri(52, 88), comp: COMP.filter((_, j) => (i + j) % 3 === 0 || (role.includes("elektryk") && j === 0) || (role.includes("światł") && j === 1)).slice(0, 3)
}));
WORKERS[0].rate = 95;

// ---- czas pracy / obecnosc ----
export const E = [];
{
  const days = [];
  for (let d = D("2026-10-01"); iso(d) <= TODAY; d = addD(d, 1)) { const w = d.getUTCDay(); if (w !== 0 && w !== 6) days.push(iso(d)); }
  for (const w of WORKERS) {
    let off = 0, offSt = "";
    for (const d of days) {
      let st = "Obecny";
      if (off > 0) { st = offSt; off--; }
      else { const r = rnd(); if (r < .02) { st = "Urlop"; off = ri(1, 4); offSt = "Urlop"; } else if (r < .035) { st = "L4"; off = ri(1, 3); offSt = "L4"; } else if (r < .045) st = "Nieobecny"; }
      let site = w.site, h = 0, ot = 0, deleg = 0;
      if (st === "Obecny") {
        h = 8; if (rnd() < .22) ot = ri(1, 3);
        if (rnd() < .12) site = pick(["W", "U", "M"]);
        if (site === "S") deleg = rnd() < .5 ? 1 : 0;
      }
      E.push({ d, w: w.n, b: w.b, site, st, h, ot, deleg, rate: w.rate });
    }
  }
}

// ---- materialy ----
export const CATS = ["Kable", "Światłowody", "Osprzęt", "Rozdzielnice", "Teletechnika", "Drobne"];
const CAT = [
  ["Kabel YDY 3x2,5", "Kable", "m", 4.2, 800, 400], ["Kabel YDY 5x16", "Kable", "m", 21.5, 300, 150], ["Kabel YKY 4x25", "Kable", "m", 29, 250, 120], ["Przewód H07V-K 2,5", "Kable", "m", 2.1, 1200, 500],
  ["Kabel światłowodowy 24J", "Światłowody", "m", 6.8, 4000, 2000], ["Kabel światłowodowy 48J", "Światłowody", "m", 11.2, 1500, 1000], ["Mufa światłowodowa", "Światłowody", "szt.", 185, 14, 10], ["Patchcord SC/APC 2 m", "Światłowody", "szt.", 14, 60, 40], ["Adapter SC/APC", "Światłowody", "szt.", 6, 120, 60],
  ["Rura HDPE 40 mm", "Osprzęt", "m", 5.3, 1800, 800], ["Peszel 20 mm", "Osprzęt", "m", 1.1, 900, 400], ["Korytko kablowe 100", "Osprzęt", "m", 18, 150, 80], ["Uchwyty kablowe", "Osprzęt", "szt.", .6, 2500, 1000], ["Puszka podtynkowa", "Osprzęt", "szt.", 1.9, 400, 200],
  ["Rozdzielnica 48 mod.", "Rozdzielnice", "szt.", 640, 6, 4], ["Wyłącznik B16", "Rozdzielnice", "szt.", 17, 90, 60], ["Wyłącznik RCD 40A", "Rozdzielnice", "szt.", 78, 24, 16], ["Rozłącznik 63A", "Rozdzielnice", "szt.", 54, 20, 12],
  ["Kabel UTP kat. 6A", "Teletechnika", "m", 3.4, 3000, 1500], ["Gniazdo RJ45 kat. 6A", "Teletechnika", "szt.", 15, 160, 100], ["Patch panel 24p", "Teletechnika", "szt.", 140, 10, 6], ["Szafa RACK 42U", "Teletechnika", "szt.", 1450, 3, 2],
  ["Opaski kablowe 300", "Drobne", "op.", 9, 80, 40], ["Taśma izolacyjna", "Drobne", "szt.", 4.5, 120, 60], ["Kołki rozporowe 8", "Drobne", "op.", 7, 90, 40], ["Wkręty 4x40", "Drobne", "op.", 8, 70, 30], ["Złączki WAGO", "Drobne", "op.", 38, 30, 18], ["Tuleje kablowe", "Drobne", "op.", 22, 28, 15], ["Bednarka FeZn", "Osprzęt", "m", 5.8, 600, 300], ["Oprawa LED 40 W", "Osprzęt", "szt.", 68, 140, 80]
];
export const MAT = CAT.map(([n, cat, u, price, max, min], i) => {
  let stock = Math.round(min * (0.7 + rnd() * 1.8));
  if (i === 6 || i === 15 || i === 21) stock = Math.round(min * 0.55); // swiadomie niski stan
  if (i === 9) stock = Math.round(min * 0.9);
  return { id: i + 1, n, cat, u, price, min, stock, loc: pick(["Garaż", "Blaszak", "Biuro", "Regał 1", "Regał 2"]) };
});
export const MOVES = [];
{
  const days = [];
  for (let d = D("2026-10-01"); iso(d) <= TODAY; d = addD(d, 1)) { const w = d.getUTCDay(); if (w !== 0 && w !== 6) days.push(iso(d)); }
  const siteW = { W: 5, U: 4, M: 3, S: 2 };
  const sl = Object.entries(siteW).flatMap(([k, v]) => Array(v).fill(k));
  for (let i = 0; i < 360; i++) {
    const m = pick(MAT), site = pick(sl), d = pick(days), r = rnd();
    const type = r < .72 ? "Wydanie" : r < .86 ? "Zwrot" : "Dostawa";
    const base = Math.max(1, Math.round(m.min * (m.price > 100 ? .1 : .12) * (0.4 + rnd() * 1.3)));
    MOVES.push({ d, id: m.id, item: m.n, cat: m.cat, u: m.u, price: m.price, site: type === "Dostawa" ? "—" : site, type, qty: base, who: pick(WORKERS).n });
  }
  MOVES.sort((a, b) => (a.d < b.d ? 1 : -1));
}
export const REQ = [
  ["2026-12-21", "W", "Rozdzielnica 48 mod.", 3, "Piotr W.", "Nowe"], ["2026-12-20", "U", "Mufa światłowodowa", 6, "Łukasz W.", "Nowe"], ["2026-12-19", "M", "Gniazdo RJ45 kat. 6A", 80, "Marcin M.", "Zamówione"],
  ["2026-12-18", "W", "Wyłącznik B16", 40, "Adam Z.", "Zamówione"], ["2026-12-17", "S", "Oprawa LED 40 W", 24, "Krzysztof S.", "Dostarczone"], ["2026-12-15", "U", "Rura HDPE 40 mm", 400, "Dariusz P.", "Dostarczone"],
  ["2026-12-14", "M", "Szafa RACK 42U", 1, "Michał D.", "Zamówione"], ["2026-12-10", "W", "Kabel YDY 5x16", 200, "Tomasz K.", "Dostarczone"]
].map(([d, site, item, qty, who, st]) => ({ d, site, item, qty, who, st }));

// ---- finanse (z godzin i ruchow magazynowych) ----
export const MONTHS = ["2026-10", "2026-11", "2026-12"];
const ML = { "2026-10": "paź 2026", "2026-11": "lis 2026", "2026-12": "gru 2026" };
export const mLabel = (m) => ML[m] || m;
export const labCost = (e) => e.rate * (e.h + 1.5 * e.ot) + (e.deleg ? 45 : 0);
export const FIN = {};
SITES.forEach((s) => { FIN[s.id] = { lab: {}, mat: {}, oth: {}, cert: {} }; MONTHS.forEach((m) => { FIN[s.id].lab[m] = 0; FIN[s.id].mat[m] = 0; FIN[s.id].oth[m] = 0; FIN[s.id].cert[m] = 0; }); });
E.forEach((e) => { FIN[e.site].lab[e.d.slice(0, 7)] += labCost(e); });
MOVES.forEach((m) => { if (m.type === "Dostawa" || m.site === "—") return; FIN[m.site].mat[m.d.slice(0, 7)] += (m.type === "Wydanie" ? 1 : -1) * m.qty * m.price; });
SITES.forEach((s) => {
  const f = FIN[s.id]; let odCost = 0;
  MONTHS.forEach((m) => { f.oth[m] = Math.round((f.lab[m] + f.mat[m]) * .05); odCost += f.lab[m] + f.mat[m] + f.oth[m]; });
  const certOD = s.mg > 0 ? odCost / (1 - s.mg) : 0;
  MONTHS.forEach((m) => { f.cert[m] = s.mg > 0 ? Math.round((f.lab[m] + f.mat[m] + f.oth[m]) / (1 - s.mg) * (0.93 + rnd() * 0.14)) : 0; });
  const certTotal = s.value * s.prog / 100; const certOD2 = MONTHS.reduce((a, m) => a + f.cert[m], 0);
  f.certPrior = Math.max(0, certTotal - certOD2);
  f.costPrior = f.certPrior * (1 - (s.mg > 0 ? s.mg + .02 : .2));
  f.odCost = odCost; f.certOD = MONTHS.reduce((a, m) => a + f.cert[m], 0);
  f.costTotal = f.costPrior + odCost; f.certTotal = f.certPrior + certOD2;
});
export const INV = [
  ["FV/2026/118", "Elektrohurt Warszawa", "W", "Koszt", 48200, "2026-12-30", "Oczekuje"], ["FV/2026/117", "Telkom Hurt", "U", "Koszt", 36750, "2026-12-12", "Po terminie"], ["FV/2026/116", "Kablex", "M", "Koszt", 21400, "2026-12-28", "Oczekuje"],
  ["FV/2026/115", "Gmina Otwock", "S", "Przychód", 96000, "2026-12-18", "Opłacona"], ["FV/2026/114", "Elektrohurt Warszawa", "W", "Koszt", 52300, "2026-12-05", "Opłacona"], ["FV/2026/113", "Wilanów Logistics", "W", "Przychód", 210000, "2026-12-22", "Oczekuje"],
  ["FV/2026/112", "Kablex", "U", "Koszt", 18900, "2026-12-08", "Po terminie"], ["FV/2026/111", "Mokotów Office Park", "M", "Przychód", 140000, "2026-12-15", "Opłacona"], ["FV/2026/110", "Rental Sprzęt", "W", "Koszt", 7600, "2026-12-01", "Opłacona"],
  ["FV/2026/109", "Operator Telekom", "U", "Przychód", 88000, "2026-12-10", "Po terminie"], ["FV/2026/108", "Telkom Hurt", "M", "Koszt", 29100, "2026-11-30", "Opłacona"], ["FV/2026/107", "Elektrohurt Warszawa", "S", "Koszt", 14800, "2026-11-25", "Opłacona"],
  ["FV/2026/106", "Wilanów Logistics", "W", "Przychód", 180000, "2026-11-20", "Opłacona"], ["FV/2026/105", "Kablex", "W", "Koszt", 33500, "2026-11-18", "Opłacona"]
].map(([no, who, site, type, amt, due, st]) => ({ no, who, site, type, amt, due, st }));

// ---- zadania i odbiory ----
export const TASKS = [];
{
  const T = {
    Usterka: ["Brak ciągłości w obwodzie 12", "Uszkodzona mufa M-4", "Zła polaryzacja gniazda", "Nieszczelny przepust ppoż.", "Luźna listwa PE w rozdzielnicy", "Przetarty kabel przy korytku", "Błędny opis szafy RACK", "Zbyt duży tłumik na odcinku U-3"],
    Checklista: ["Kontrola rozdzielnicy RG-1", "Pomiary izolacji – piętro 2", "Opisy kabli – szafa 1", "Przegląd BHP stanowiska", "Test ciągłości włókien", "Kontrola zabezpieczeń"],
    "Odbiór": ["Odbiór etapu: instalacje piętro 1", "Odbiór pomiarów światłowodu", "Odbiór rozdzielnic", "Odbiór oświetlenia ewakuacyjnego"]
  };
  let id = 1;
  for (const [type, arr] of Object.entries(T)) for (const t of arr) for (let k = 0; k < (type === "Usterka" ? 2 : 1); k++) {
    const site = pick(["W", "W", "U", "M", "S"]), r = rnd(), st = r < .4 ? "Zamknięte" : r < .7 ? "W toku" : "Otwarte";
    const due = iso(addD(D(TODAY), ri(-9, 16)));
    TASKS.push({ id: id++, type, title: t, site, who: pick(WORKERS).n, prio: pick(["Niski", "Średni", "Średni", "Wysoki"]), st, due });
  }
}
export const PROT = [
  ["2026-12-18", "S", "Instalacja elektryczna – parter", "Przyjęty", "Gmina Otwock"], ["2026-12-16", "S", "Oświetlenie ewakuacyjne", "Z uwagami", "Gmina Otwock"], ["2026-12-12", "W", "Rozdzielnice RG-1 / RG-2", "Przyjęty", "Wilanów Logistics"],
  ["2026-12-10", "U", "Kanalizacja – odcinek U-1", "Przyjęty", "Operator Telekom"], ["2026-12-22", "S", "Odbiór końcowy", "Oczekuje", "Gmina Otwock"], ["2026-12-29", "M", "Okablowanie – piętro 3", "Oczekuje", "Mokotów Office Park"],
  ["2026-11-27", "W", "Instalacje hala – sektor A", "Przyjęty", "Wilanów Logistics"], ["2026-11-20", "U", "Pomiary reflektometryczne U-2", "Z uwagami", "Operator Telekom"]
].map(([d, site, what, res, by]) => ({ d, site, what, res, by }));

// ---- dokumentacja ----
export const DOCS = [];
{
  const N = {
    "Zdjęcie": ["Rozdzielnica RG-1 po montażu", "Trasa kablowa – korytarz", "Mufa M-4 przed zamknięciem", "Stan szafy RACK", "Wykop – odcinek U-2", "Oświetlenie hali – sektor B"],
    Schemat: ["Schemat jednokreskowy RG-1", "Schemat rozdzielnicy RG-2", "Plan tras kablowych – piętro 1", "Schemat szaf RACK"],
    Dokumentacja: ["Projekt wykonawczy – branża elektryczna", "Specyfikacja techniczna światłowodu", "Karta materiałowa YDY", "Instrukcja BHP robót"],
    "Protokół pomiarowy": ["Pomiary izolacji – piętro 2", "Pomiary reflektometryczne U-2", "Pomiary skuteczności ochrony", "Certyfikacja okablowania kat. 6A"]
  };
  for (const [type, arr] of Object.entries(N)) arr.forEach((n) => { for (let k = 0; k < 2; k++) {
    const ext = type === "Zdjęcie" ? "JPG" : "PDF";
    DOCS.push({ name: n + (k ? " (2)" : ""), type, site: pick(["W", "W", "U", "M", "S"]), who: pick(WORKERS).n, d: iso(addD(D(TODAY), -ri(0, 60))), ext, kb: ext === "JPG" ? ri(800, 3400) : ri(120, 2600) });
  } });
  DOCS.sort((a, b) => (a.d < b.d ? 1 : -1));
}

// ---- dane wpisane w aplikacji mobilnej (ta sama przegladarka / telefon) ----
try {
  const F = JSON.parse(localStorage.getItem("iqForms") || "[]");
  const sid = (txt) => { const m = SITES.find((s) => String(txt || "").includes(s.n)); return m ? m.id : "W"; };
  const fv = (r, re) => ((r.fields || []).find((f) => re.test(f[0])) || [0, ""])[1];
  F.slice().reverse().forEach((r) => {
    const d = (r.ts || TODAY).slice(0, 10), site = sid(r.site);
    if (r.kind === "ZglosMaterial") REQ.unshift({ d, site, item: fv(r, /Materia/) || "Zgłoszenie z budowy", qty: fv(r, /Ilo/) || "—", who: r.who || "—", st: "Nowe" });
    else if (r.kind === "NoweZadanie") TASKS.unshift({ id: 1000 + TASKS.length, type: "Checklista", title: fv(r, /Zadanie/) || "Nowe zadanie", site, who: r.who || "—", prio: "Średni", st: "Otwarte", due: d });
    else if (r.kind === "ZglosInne") TASKS.unshift({ id: 2000 + TASKS.length, type: "Usterka", title: fv(r, /Opisz|problem/) || "Zgłoszenie", site, who: r.who || "—", prio: "Średni", st: "Otwarte", due: d });
    else if (r.kind === "WczytajPlan") DOCS.unshift({ name: fv(r, /Nazwa planu/) || (r.files && r.files[0] && r.files[0].name) || "Plan", type: "Schemat", site, who: r.who || "—", d, ext: "PDF", kb: r.files && r.files[0] ? Math.round(r.files[0].size / 1024) : 0 });
  });
} catch (e) {}

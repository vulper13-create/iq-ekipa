// Kierownik idzie: rodzaje kierownikow i lista poziomow. Tu najlatwiej zmienic trudnosc.
/* n: nazwa, d: opis na karcie, r: zasieg wzroku, h: pol kata pola widzenia, v: predkosc, c: kolor pola, b/l/k: kolory stroju, nogawek i kasku */
export const TYP = {
  kier: { n: "Kierownik", d: "Zwykły obchód i zwykły wzrok.", r: 13, h: 0.5, v: 4.6, c: "#F2A900", b: "#2F4C82", l: "#2B3448", k: "#FFFFFF" },
  insp: { n: "Inspektor z lornetką", d: "Widzi bardzo daleko, ale wąsko.", r: 30, h: 0.12, v: 3.6, c: "#7A4DE8", b: "#C6E03A", l: "#3A4256", k: "#E5343A" },
  dyr: { n: "Dyrektor", d: "Widzi dookoła siebie, ale blisko.", r: 7.5, h: Math.PI, v: 3.9, c: "#D9327A", b: "#5A6270", l: "#3A4150", k: "#D9327A" },
  bryg: { n: "Brygadzista", d: "Biega, więc jest wszędzie.", r: 10, h: 0.55, v: 8, c: "#F06A1E", b: "#7A3B9A", l: "#33294A", k: "#9B59D0" },
  pies: { n: "Ochroniarz z psem", d: "Pies węszy i co chwilę idzie prosto do Ciebie.", r: 9, h: 0.6, v: 4.8, c: "#2A8F55", b: "#262B36", l: "#262B36", k: "#3F4858" },
  dron: { n: "Dron szefa", d: "Lata nad ścianami i patrzy w dół.", r: 5.2, h: Math.PI, v: 6.4, c: "#1C86D8", fly: 1 },
  kam: { n: "Kamera", d: "Nie zabiera życia, ale woła kierowników.", r: 17, h: 0.3, v: 0, c: "#0E8F9C" }
};
/* p: plac, s: stan surowy ze scianami, m: magazyn z regalami; w: kto chodzi; kam: ile kamer */
export const LVL = [
  { p: "p", n: "Plac budowy", w: ["kier"] },
  { p: "p", n: "Większy plac", w: ["kier", "kier"] },
  { p: "p", n: "Kontrola", w: ["kier", "insp"] },
  { p: "s", n: "Stan surowy", w: ["kier", "dyr"] },
  { p: "s", n: "Monitoring", w: ["kier", "insp"], kam: 2 },
  { p: "m", n: "Magazyn", w: ["bryg", "kier"], kam: 1 },
  { p: "m", n: "Inwentaryzacja", w: ["dyr", "insp", "kier"], kam: 2 },
  { p: "p", n: "Nocna ochrona", w: ["pies", "kier", "insp", "kier"], kam: 1 },
  { p: "s", n: "Dron nad budową", w: ["dron", "kier", "bryg"], kam: 2 },
  { p: "m", n: "Wielka kontrola", w: ["dyr", "pies", "dron", "insp"], kam: 3 }
];
export const level = (n) => { if (n <= LVL.length) return { ...LVL[n - 1], sp: 1 }; const k = n - LVL.length, b = LVL[3 + ((k - 1) % 7)], all = ["kier", "bryg", "insp", "dyr", "pies"]; return { ...b, n: b.n + " " + (2 + Math.floor((k - 1) / 7)), w: b.w.concat(Array.from({ length: Math.min(4, 1 + Math.floor(k / 3)) }, (_, i) => all[(k + i) % 5])), sp: 1 + Math.min(0.5, k * 0.04) }; };
/* ile sekund trzeba obejrzec, zeby przejsc dalej */
export const goal = (n) => Math.min(60, 15 + n * 5);
export const START = [1, 4, 7, 10];

// An Intern (dawniej Kierownik idzie): kto szuka, kim sie gra i lista poziomow. Tu najlatwiej zmienic trudnosc.
/* n: nazwa, d: opis na karcie, r: zasieg wzroku, h: pol kata pola widzenia, v: predkosc, c: kolor pola, b/l/k: kolory stroju, nogawek i kasku */
export const TYP = {
  kier: { n: "Pracownik", s: "", d: "Chodzi po budowie i zwyczajnie patrzy.", r: 13, h: 0.5, v: 4.6, c: "#FFC400", b: "#5F84B8", l: "#3A4A66", k: "#2F7FE0" },
  insp: { n: "Ktoś z biura", s: "Biuro: ", d: "Ma lornetkę. Widzi bardzo daleko, ale wąsko.", r: 30, h: 0.12, v: 3.6, c: "#8B4DFF", b: "#C6E03A", l: "#3A4256", k: "#E5343A" },
  dyr: { n: "Prezes", s: "Prezes ", d: "Widzi dookoła siebie, ale blisko.", r: 7.5, h: Math.PI, v: 3.9, c: "#D9327A", b: "#5A6270", l: "#3A4150", k: "#D9327A" },
  bryg: { n: "Kierownik", s: "Kierownik ", d: "Biega, więc jest wszędzie.", r: 10, h: 0.55, v: 8, c: "#F06A1E", b: "#2F4C82", l: "#2B3448", k: "#FFFFFF" },
  pies: { n: "Ochrona", s: "Ochrona: ", d: "Pies węszy i co chwilę idzie prosto do Ciebie.", r: 9, h: 0.6, v: 4.8, c: "#0B6B3A", b: "#262B36", l: "#262B36", k: "#3F4858" },
  dron: { n: "Dron szefa", d: "Lata nad ścianami i patrzy w dół.", r: 5.2, h: Math.PI, v: 6.4, c: "#1C86D8", fly: 1 },
  kam: { n: "Kamera", d: "Nie zabiera życia, ale woła ludzi.", r: 17, h: 0.3, v: 0, c: "#00C2D6" }
};
/* p: rodzaj budowy (w wykopy, b blok w stanie surowym, o biuro, s sklep, f fabryka); w: kto chodzi; kam: ile kamer */
export const LVL = [
  { p: "w", n: "Wykopy pod kanalizację", w: ["kier"] },
  { p: "b", n: "Blok w stanie surowym", w: ["kier", "kier"] },
  { p: "o", n: "Remont biura", w: ["kier", "insp"] },
  { p: "s", n: "Remont hali sklepowej", w: ["kier", "dyr"] },
  { p: "f", n: "Remont fabryki", w: ["kier", "insp"], kam: 2 },
  { p: "w", n: "Wykopy przy drodze", w: ["bryg", "kier"], kam: 1 },
  { p: "b", n: "Drugie piętro bloku", w: ["dyr", "insp", "kier"], kam: 2 },
  { p: "o", n: "Biuro zarządu", w: ["pies", "kier", "insp"], kam: 1 },
  { p: "s", n: "Sklep przed otwarciem", w: ["dron", "kier", "bryg"], kam: 2 },
  { p: "f", n: "Wielka kontrola fabryki", w: ["dyr", "pies", "dron", "insp"], kam: 3 }
];
export const level = (n) => { if (n <= LVL.length) return { ...LVL[n - 1], sp: 1 }; const k = n - LVL.length, b = LVL[5 + ((k - 1) % 5)], all = ["kier", "bryg", "insp", "dyr", "pies"]; return { ...b, n: b.n + " " + (2 + Math.floor((k - 1) / 5)), w: b.w.concat(Array.from({ length: Math.min(4, 1 + Math.floor(k / 3)) }, (_, i) => all[(k + i) % 5])), sp: 1 + Math.min(0.5, k * 0.04) }; };
/* ile sekund trzeba obejrzec, zeby przejsc dalej */
export const goal = (n) => Math.min(60, 15 + n * 5);
export const START = [1, 4, 7, 10];
/* postacie do wyboru; paski sa tylko na karcie, gra ich nie uzywa (y, x: wzrost i szerokosc rysunku) */
export const KTO = [
  { n: "Krzysztof A.", d: "Wyższy, mniej pracowity", st: [["Pracowitość", 3], ["Wzrost", 9]], b: "#FF8A1F", l: "#3F5F8F", k: "#FFC928", y: 2.05, x: 1.7 },
  { n: "Rusłan", d: "Niższy, bardzo pracowity", st: [["Pracowitość", 9], ["Wzrost", 4]], b: "#2FA35B", l: "#39445A", k: "#FF7A2B", y: 1.5, x: 1.75 }
];

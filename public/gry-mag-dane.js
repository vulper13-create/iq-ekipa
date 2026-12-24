// Magazynier: plac firmy, materialy, odpady i ulepszenia. Tu najlatwiej zmienic uklad placu i ceny. Jednostka to mniej wiecej metr.
export const PW = 46, PH = 27;
/* material: nazwa, ile miejsca zajmuje, gdzie lezy: p to plac, b to blaszak */
export const MAT = {
  szp: ["Szpula z kablem", 5, "p"], kor: ["Koryto kablowe", 2, "p"], hdpe: ["Rura HDPE", 3, "p"], mufa: ["Mufa", 1, "p"], rura: ["Rura osłonowa", 2, "p"], stud: ["Studzienka", 6, "p"], yky: ["Kabel YKY", 4, "p"], szaf: ["Szafka kablowa", 4, "p"],
  patch: ["Patchcordy", 1, "b"], osl: ["Osłonki spawów", 1, "b"], pig: ["Pigtaile", 1, "b"], spl: ["Splittery", 1, "b"], prz: ["Przełącznica", 2, "b"], tas: ["Taśma izolacyjna", 1, "b"], opa: ["Opaski", 1, "b"], wkr: ["Wkręty", 1, "b"], wie: ["Wiertarka", 2, "b"], gni: ["Gniazda", 1, "b"], rek: ["Rękawice", 1, "b"], kask: ["Kaski", 1, "b"]
};
/* odpady po robocie i kosz, do ktorego ida */
export const SMI = { scin: ["Ścinki kabla", "kab"], miedz: ["Stary przewód", "kab"], folia: ["Folia", "pla"], butel: ["Butelki", "kau"], kart: ["Karton", "pap"], papier: ["Stare plany", "pap"], blach: ["Blacha", "met"], srub: ["Krzywe śruby", "met"], worek: ["Worek śmieci", "zmi"], fast: ["Resztki po obiedzie", "zmi"], gruz: ["Gruz", "kon"], deska: ["Połamana paleta", "kon"], opona: ["Stara opona", "kon"], krz: ["Zepsute krzesło", "kon"] };
export const KOSZ = { kab: ["Kable", "#C2571A"], pla: ["Plastik", "#E3B400"], pap: ["Papier", "#2A6FD0"], met: ["Metal", "#7A8798"], zmi: ["Zmieszane", "#3B4654"], kau: ["Kaucja", "#2FA3C7"], kon: ["Kontener", "#2F7D4F"] };
/* Plac: x w prawo, z w dol ekranu. Blaszak jest w prawym gornym rogu, komputer na lewo od niego, auta parkuja u gory (4 miejsca),
   wyjazd jest po prawej, kontener stoi po lewej na srodku, kosze w prawym dolnym rogu, polki z towarami z zewnatrz na dole (2 rzedy po 4).
   ax, az to punkt, w ktorym staje czlowiek. */
export const BLA = { x: 39.5, z: 4.8, w: 11, d: 7, ax: 39.5, az: 9.2 }, BIU = { x: 5.5, z: 24.6, w: 9, d: 3.6, ax: 3, az: 22.2 }, COMP = { x: 31.2, z: 4.2, w: 2.8, d: 1.7, ax: 31.2, az: 6.7 }, ODK = { x: 27.8, z: 10.4, w: 1.3, d: 1.3, ax: 27.8, az: 11.9 };
/* stosy rozrzucone po placu jak w prawdziwym balaganie: ax/az = miejsce, z ktorego sie je obsluguje */
const POLK = ["szp", "kor", "hdpe", "rura", "mufa", "stud", "yky", "szaf"], UST = { szp: [11, 17.4], kor: [20.4, 16.2], hdpe: [29.4, 18.4], rura: [18.2, 22], mufa: [25.6, 23.6], stud: [31, 25.2], yky: [13.2, 25.4], szaf: [33.6, 15.2] };
export const STO = Object.fromEntries(POLK.map((k) => { const [x, z] = UST[k], dol = z > 23; return [k, { x, z, w: 5.6, d: 2.4, ax: x, az: dol ? z - 1.9 : z + 1.9 }]; }));
/* bałagan: skrzynie, palety, beczki, rury. Nic tu nie jest do wzięcia, tylko blokuje i tworzy labirynt */
export const BAL = [{ x: 15.2, z: 19.6, w: 1.7, d: 1.7, h: 1.2, c: "#C99355" }, { x: 23.4, z: 20, w: 2.4, d: 1.2, h: 0.5, c: "#A9783E" }, { x: 27.6, z: 15.4, w: 1.4, d: 1.4, h: 1.6, c: "#3F6FA8" }, { x: 21.6, z: 26, w: 2.8, d: 1.1, h: 0.9, c: "#D9A566" }, { x: 8.2, z: 20.4, w: 1.2, d: 2.4, h: 1.0, c: "#B5651D" }, { x: 34.2, z: 19.8, w: 1.6, d: 1.6, h: 1.3, c: "#2F8F5B" }, { x: 29.8, z: 22.2, w: 1.2, d: 2.6, h: 0.6, c: "#A9783E" }, { x: 7, z: 16.4, w: 2.2, d: 1.3, h: 1.4, c: "#D9A566" }, { x: 16.4, z: 15.6, w: 1.2, d: 1.2, h: 1.0, c: "#C0392B" }, { x: 24, z: 17.6, w: 1.5, d: 1.5, h: 1.8, c: "#C99355" }];
/* kosze w prawym dolnym rogu, kontener (kon) stoi po lewej na srodku */
export const KOS = Object.keys(KOSZ).map((k, i) => (k === "kon" ? { k, x: 2.4, z: 13.5, w: 2.6, d: 6, ax: 5.2, az: 13.5 } : { k, x: 36.8 + (i % 3) * 2.9, z: i < 3 ? 21 : 25.2, w: 2.4, d: 2, ax: 36.8 + (i % 3) * 2.9, az: i < 3 ? 19 : 23.1 }));
/* 4 miejsca parkingowe u gory: auto stoi dziobem do gory, tyl (drzwi) jest od strony placu. Z to z tylu auta */
export const MIE = [0, 1, 2, 3].map((i) => ({ x: 5.5 + i * 4.6, z: 4.6, zt: 8, ax: 5.5 + i * 4.6 })), BRA = { x: 52, z: 13.9 }, PAS = 12.3; /* PAS: z pasa, po ktorym auta jada do bramy */
export const KUR = { x: 40.2, z: 15.2 }; /* tu staje kurier, tyl jego auta jest po prawej */
/* ceny jednego towaru w zamowieniu na komputerze i ile miesci polka */
export const CEN = { szp: 38, kor: 14, hdpe: 22, rura: 9, mufa: 7, stud: 30, yky: 26, szaf: 28, patch: 4, osl: 2, pig: 3, spl: 6, prz: 11, tas: 2, opa: 2, wkr: 2, wie: 18, gni: 3, rek: 3, kask: 5 };
export const MAXP = 10, MAXB = 15, STAN = (k) => (MAT[k][2] === "p" ? 6 : 8);
/* postacie: predkosc, promien widzenia w metrach (99 to widzi wszystko), dodatkowe miejsca w rekach */
export const HER = [
  { n: "Michał M.", v: 0.84, fov: 99, cap: 0, o: ["Chodzi wolniej, ale widzi cały plac.", "Ma lupę: zagląda do blaszaka bez wchodzenia."] },
  { n: "Mateusz P.", v: 1, fov: 8.5, cap: 0, o: ["Chodzi normalnie, widzi najmniej.", "Gdy ekipa się wścieka na wolną dostawę, rzuca materiałami po placu."] },
  { n: "Jarosław L.", v: 1, fov: 12.5, cap: 3, o: ["Widzi trochę więcej niż Mateusz, nosi więcej.", "Czasem rzeczy znikają: „załatwione z roboty”."] },
  { n: "Karol C.", v: 1, fov: 16, cap: 0, o: ["Ma wtyki w biurze: przy komputerze widzi braki.", "Ma moc kierownika. Ekipa czasem zbiera dla niego kaucję."] }
];
/* ekipa firmy: imiona, ktore latamy po placu i widac na autach */
export const EKI = ["Mateusz P.", "Kamil K.", "Karol C.", "Kacper N.", "Jakub D.", "Jarosław L.", "Andrzej M.", "Patryk K.", "Krzysztof A.", "Michał M.", "Sebastian T.", "Maciej W.", "Gurami J.", "Stanisław K.", "Piotr R.", "Piotr W.", "Rafał R.", "Jakub O.", "Bartosz A.", "Rusłan"];
/* boostery za pieniadze: nazwa, cena, sekundy */
export const BOO = { mon: ["Monster", 25, 90, "Większe pole widzenia"], dzik: ["WK Dzik", 25, 90, "Szybsza postać"] };
/* ulepszenia: nazwa, cena, wartosc */
export const NOS = [["Gołe ręce", 0, 2, 1], ["Torba", 60, 4, 1], ["Wiadro", 180, 6, 0.98], ["Taczka", 480, 10, 0.94], ["Paleciak", 1500, 15, 0.98], ["Wózek widłowy", 6000, 24, 1.35]];
export const NAW = [["Żwir", 0, 1], ["Kostka", 900, 1.2], ["Beton", 3600, 1.42]], BUT = [["Stare adidasy", 0, 1], ["Buty robocze", 150, 1.12], ["Buty z membraną", 1100, 1.26]];
/* po ilu zadaniach dochodzi drugie i trzecie auto */
export const AUTA = [0, 3, 9, 16];
/* auta firmy: nazwa, kolor, wielkosc zlecenia (0 male, 1 srednie, 2 duze), dlugosc, wysokosc, szerokosc, ksztalt */
export const FLO = [["Dacia Dokker", "#F4F6F9", 0, 4.5, 2.05, 1.95, "dok"], ["Dacia Dokker", "#F4F6F9", 0, 4.5, 2.05, 1.95, "dok"], ["Ford Connect", "#FBFCFE", 0, 4.8, 2.05, 1.98, "con"], ["BMW X3", "#FBFCFE", 0, 4.8, 1.78, 2, "suv"], ["Transit Custom", "#20365F", 1, 5.4, 2.25, 2.12, "cus"], ["Transit Custom", "#B3BAC4", 1, 5.4, 2.25, 2.12, "cus"], ["Fiat Ducato", "#6E4C36", 2, 6.5, 2.9, 2.24, "duc"], ["Ford Transit", "#FBFCFE", 2, 6.5, 2.8, 2.24, "tra"], ["Kurier", "#F2C21B", 2, 6, 2.7, 2.2, "duc"]];
export const WIE = ["Małe zlecenie", "Średnie zlecenie", "Duże zlecenie"], OD = [0, 4, 9], TYL = 3.25; /* od ilu zadan dochodza srednie i duze; TYL: tyl auta wzgledem srodka miejsca */
export const PRZ = ["pal", "sto", "kal", "zas"];

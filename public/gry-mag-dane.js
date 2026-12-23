// Magazynier: plac firmy, materialy, odpady i ulepszenia. Tu najlatwiej zmienic uklad placu i ceny. Jednostka to mniej wiecej metr.
export const PW = 46, PH = 27;
/* material: nazwa, ile miejsca zajmuje, gdzie lezy: p to plac, b to blaszak */
export const MAT = {
  szp: ["Szpula z kablem", 5, "p"], kor: ["Koryto kablowe", 2, "p"], hdpe: ["Rura HDPE", 3, "p"], mufa: ["Mufa", 1, "p"], rura: ["Rura osłonowa", 2, "p"], stud: ["Studzienka", 6, "p"],
  patch: ["Patchcordy", 1, "b"], osl: ["Osłonki spawów", 1, "b"], pig: ["Pigtaile", 1, "b"], spl: ["Splittery", 1, "b"], prz: ["Przełącznica", 2, "b"], tas: ["Taśma izolacyjna", 1, "b"], opa: ["Opaski", 1, "b"], wkr: ["Wkręty", 1, "b"], wie: ["Wiertarka", 2, "b"], gni: ["Gniazda", 1, "b"], rek: ["Rękawice", 1, "b"], kask: ["Kaski", 1, "b"]
};
/* odpady po robocie i kosz, do ktorego ida */
export const SMI = { scin: ["Ścinki kabla", "kab"], miedz: ["Stary przewód", "kab"], folia: ["Folia", "pla"], butel: ["Butelki", "pla"], kart: ["Karton", "pap"], papier: ["Stare plany", "pap"], blach: ["Blacha", "met"], srub: ["Krzywe śruby", "met"], worek: ["Worek śmieci", "zmi"], fast: ["Resztki po obiedzie", "zmi"] };
export const KOSZ = { kab: ["Kable", "#C2571A"], pla: ["Plastik", "#E3B400"], pap: ["Papier", "#2A6FD0"], met: ["Metal", "#7A8798"], zmi: ["Zmieszane", "#3B4654"] };
/* miejsca na placu: x, z srodek, w, d rozmiar, ax, az punkt, w ktorym staje czlowiek */
export const BLA = { x: 8.5, z: 4.8, w: 11, d: 7, ax: 8.5, az: 9.2 }, BIU = { x: 40.5, z: 24.4, w: 9, d: 3.6, ax: 38, az: 21.8 };
export const STO = { szp: { x: 19.6, z: 2.6, w: 7, d: 3.4, ax: 19.6, az: 5.2 }, kor: { x: 27.2, z: 2.2, w: 6, d: 2.6, ax: 27.2, az: 4.4 }, hdpe: { x: 34.4, z: 2.6, w: 6, d: 3.4, ax: 34.4, az: 5.2 }, rura: { x: 42, z: 2.4, w: 5.6, d: 3, ax: 42, az: 4.8 }, mufa: { x: 1.9, z: 13, w: 2.4, d: 3, ax: 4, az: 13 }, stud: { x: 2, z: 17.6, w: 2.8, d: 3.4, ax: 4.3, az: 17.6 } };
export const KOS = Object.keys(KOSZ).map((k, i) => ({ k, x: 3 + i * 3.1, z: 25, w: 2.4, d: 2, ax: 3 + i * 3.1, az: 23 }));
export const RES = { x: 20.4, z: 25.1, w: 4.6, d: 1.8, ax: 20.4, az: 23.2 };
export const MIE = [0, 1, 2].map((i) => ({ x: 30.4, z: 9.4 + i * 4.5, w: 6.6, d: 2.8, ax: 26.2, az: 9.4 + i * 4.5 })), BRA = { x: 52, z: 13.9 };
/* ulepszenia: nazwa, cena, wartosc */
export const NOS = [["Gołe ręce", 0, 2, 1], ["Torba", 60, 4, 1], ["Wiadro", 180, 6, 0.98], ["Taczka", 480, 10, 0.94], ["Paleciak", 1500, 15, 0.98], ["Wózek widłowy", 6000, 24, 1.35]];
export const NAW = [["Żwir", 0, 1], ["Kostka", 900, 1.2], ["Beton", 3600, 1.42]], BUT = [["Stare adidasy", 0, 1], ["Buty robocze", 150, 1.12], ["Buty z membraną", 1100, 1.26]];
/* po ilu zadaniach dochodzi drugie i trzecie auto */
export const AUTA = [0, 3, 12], KOLOR = ["#FBFCFE", "#2F6FC0", "#F2B21B"];
export const PRZ = ["pal", "sto", "kal", "zas"];

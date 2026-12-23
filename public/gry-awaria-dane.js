// Awaria w miescie: liczby i nazwy w jednym miejscu, zeby latwo bylo zmienic ceny i czasy.
export const HERO = [
  { id: "zenek", n: "Zenek", d: "Spawa o 15% szybciej", skin: "#F2B98A", hair: "#6B4423", beard: 1, s: 0.15 },
  { id: "iskra", n: "Iskra", d: "Porusza się o 15% szybciej", skin: "#F6C9A0", hair: "#C2410C", long: 1, r: 0.15 },
  { id: "mlody", n: "Młody", d: "Głodnieje o 30% wolniej", skin: "#D99A6C", hair: "#1C1924", g: 0.3 },
  { id: "wiesiek", n: "Pan Wiesiek", d: "Męczy się o 30% wolniej", skin: "#F2B98A", hair: "#C9CCD2", stache: 1, z: 0.3 }
];
/* material: nazwa, dopelniacz, sekundy wydania z magazynu, cena, od ktorego poziomu */
export const MAT = { patch: ["Patchcord", "patchcordu", 2, 4, 1], osl: ["Osłonki", "osłonek", 2, 3, 1], pig: ["Pigtail", "pigtaila", 3, 6, 1], kab: ["Kabel", "kabla", 7, 18, 1], mufa: ["Mufa", "mufy", 10, 26, 1], spl: ["Splitter", "splittera", 5, 14, 2], prz: ["Przełącznica", "przełącznicy", 14, 45, 4] };
/* awaria: nazwa, potrzebny material, stawka, od poziomu, sekundy spawania, ikona */
export const JOB = [["Klient nie ma internetu", { patch: 1 }, 40, 1, 6, "wifi"], ["Mysz przegryzła kabel", { osl: 2, pig: 1 }, 64, 1, 9, "mouse"], ["Słaby sygnał w bloku", { patch: 2, pig: 1 }, 70, 1, 9, "sig"], ["Zerwany kabel na słupie", { kab: 1, osl: 2 }, 96, 1, 12, "pole"], ["Zalana studzienka", { mufa: 1, osl: 3 }, 135, 1, 14, "drop"], ["Nowy blok bez internetu", { spl: 1, patch: 3, pig: 2 }, 165, 2, 14, "home"], ["Koparka przecięła kabel", { kab: 2, mufa: 1, osl: 4 }, 245, 2, 18, "dig"], ["Szpital bez łączności", { spl: 1, kab: 1, pig: 3, patch: 2 }, 270, 3, 18, "plus"], ["Awaria centrali", { prz: 1, spl: 2, pig: 4 }, 430, 4, 24, "serv"], ["Cały kwartał bez internetu", { prz: 1, kab: 3, mufa: 2, osl: 6 }, 660, 5, 30, "city"]];
/* pojazdy: nazwa, cena, predkosc, koszt za trase, koszt za sekunde */
export const CAR = [["Na piechotę", 0, 44, 0, 0], ["Hulajnoga", 150, 76, 0, 0], ["Autobus", 500, 140, 4, 0], ["Samochód", 2400, 140, 0, 1], ["Helikopter", 14000, 260, 0, 5]];
/* s: spawanie, r: ruch, g: wolniejszy glod */
export const SLOT = { head: "Głowa", eyes: "Oczy", body: "Tułów", hands: "Dłonie", legs: "Nogi", feet: "Buty" };
export const CLO = {
  head: [["Czapka z daszkiem", 45, { r: 0.04 }], ["Czapka z pomponem", 160, { g: 0.08 }], ["Uszanka", 600, { g: 0.12, s: 0.06 }], ["Kask z lampą", 2400, { s: 0.2 }]],
  eyes: [["Zwykłe okulary", 40, { s: 0.06 }], ["Modne okulary", 220, { s: 0.12 }], ["Lustrzanki", 900, { s: 0.2 }], ["Złote okulary", 4000, { s: 0.32 }]],
  body: [["Kamizelka", 60, { r: 0.05 }], ["Polar", 280, { s: 0.1, g: 0.08 }], ["Puchówka", 1100, { s: 0.15, g: 0.15 }], ["Garnitur", 5000, { s: 0.35 }]],
  hands: [["Wełniane rękawiczki", 30, { s: 0.05 }], ["Rękawice robocze", 180, { s: 0.1 }], ["Grzane rękawice", 1000, { s: 0.2 }]],
  legs: [["Spodnie robocze", 50, { r: 0.05 }], ["Spodnie ocieplane", 260, { g: 0.1, r: 0.05 }], ["Spodnie narciarskie", 1200, { g: 0.15, r: 0.12 }]],
  feet: [["Trapery", 55, { r: 0.08 }], ["Śniegowce", 320, { r: 0.15 }], ["Buty z kolcami", 1500, { r: 0.25 }]]
};
/* stale wyposazenie: na czym siedzi, na czym spawa */
export const GSL = { seat: "Siedzenie", table: "Stół", tent: "Namiot" };
export const GEAR = { seat: [["Wiadro", 40, 0.15], ["Krzesło", 260, 0.35]], table: [["Karton", 25, 0.1], ["Stolik turystyczny", 320, 0.35]], tent: [["Namiot z ogrzewaniem", 6000, 0.8]] };
/* ile zlecen naraz uniesie */
export const BAG = [["Siatka", 0, 1], ["Plecak", 140, 2], ["Torba monterska", 700, 3], ["Wózek", 2800, 5]];
export const WARE = [["Jeden magazynier", 0, 1], ["Dwóch magazynierów", 400, 1.6], ["Taśmociąg", 3000, 2.6]];
/* jedzenie: nazwa, cena, sytosc, przyspieszenie ruchu, sekundy, sen */
export const FOOD = { hot: ["Hot dog", 8, 28, 0.2, 30, 0], pan: ["Panini", 13, 40, 0.3, 40, 0], piz: ["Pizza", 20, 70, 0.4, 60, 0], ene: ["Energetyk", 11, 0, 0.15, 25, 16] };
/* dzielnice w kolejnosci odblokowania: nazwa, kolumna, wiersz, cena, ile napraw */
export const DIS = [["Białołęka", 2, 0, 0, 0], ["Praga-Północ", 2, 1, 300, 5], ["Śródmieście", 1, 1, 900, 12], ["Żoliborz", 1, 0, 2200, 20], ["Bielany", 0, 0, 5000, 30], ["Wola", 0, 1, 10000, 42], ["Ochota", 0, 2, 15000, 55], ["Mokotów", 1, 2, 22000, 70], ["Praga-Południe", 2, 2, 32000, 90]];
export const PN = { dom: "Dom", hurt: "Hurtownia", baza: "Baza", zab: "Żabka" };
/* cena odblokowania punktu w kolejnych dzielnicach */
export const ODB = { hurt: (d) => (d ? 150 + 170 * d * d : 0), zab: (d, n) => (!d && !n ? 0 : 60 + 70 * d * d + 40 * n) };
export const TUT = [["Wybierz zgłoszenie i jedź do klienta", 10], ["Zadzwoń do hurtowni po materiał", 10], ["Odbierz materiał w hurtowni", 10], ["Wróć do klienta i napraw awarię", 15], ["Zjedz coś w Żabce", 15], ["Kup w bazie ubranie albo transport", 20], ["Wyśpij się w domu", 25], ["Kup drugą dzielnicę w zakładce Rozwój", 60]];

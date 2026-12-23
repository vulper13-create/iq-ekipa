// Awaria w miescie: liczby i nazwy w jednym miejscu, zeby latwo bylo zmienic ceny i czasy.
export const HERO = [
  { id: "zenek", n: "Kacper N", gw: 3, g: -0.1, z: -0.2, skin: "#F4BFA0", hair: "#E6C478", tyl: 1, top: "#DCD0B8", tee: "#D9D3EC", s: 0.15 },
  { id: "iskra", n: "Iskra", d: "Porusza się o 15% szybciej", skin: "#F6C9A0", hair: "#C2410C", long: 1, r: 0.15 },
  { id: "mlody", n: "Młody", d: "Głodnieje o 30% wolniej", skin: "#D99A6C", hair: "#1C1924", g: 0.3 },
  { id: "wiesiek", n: "Pan Wiesiek", d: "Męczy się o 30% wolniej", skin: "#F2B98A", hair: "#C9CCD2", stache: 1, z: 0.3 }
];
/* cechy bohatera do pokazania: ikona, nazwa, wartosc, co to daje */
export const CECHY = (h) => { const p = (v) => (v > 0 ? "+" : "−") + Math.round(Math.abs(v) * 100) + "%", g = h.g || 0, z = h.z || 0; return [["czas", "Spawanie", h.s ? p(h.s) : "zwykłe", h.s < 0 ? "wolniej naprawia awarie" : "szybciej naprawia awarie", h.s < 0], ["food", "Głód", g ? p(-g) : "zwykły", g < 0 ? "szybciej robi się głodny" : "wolniej robi się głodny", g < 0], ["bed", "Zmęczenie", z ? p(-z) : "zwykłe", z < 0 ? "szybciej się męczy" : "wolniej się męczy", z < 0]]; }; /* ostatnie: czy to wada */
/* postac tylko do pokazania na wyborze, nie da sie nia grac */
export const LYSY = { id: "lysy", n: "Łysy", d: "Niedostępny", gw: 4, skin: "#EDB594", hair: "#5A3B26", lysy: 1, top: "#55643C", nogi: "#CDBB92", buty: "#3A3128" };
/* material: nazwa, dopelniacz, sekundy wydania z magazynu, cena, od ktorego poziomu */
export const MAT = { patch: ["Patchcord", "patchcordu", 2, 4, 1], osl: ["Osłonki", "osłonek", 2, 3, 1], pig: ["Pigtail", "pigtaila", 3, 6, 1], kab: ["Kabel", "kabla", 7, 18, 1], mufa: ["Mufa", "mufy", 10, 26, 1], spl: ["Splitter", "splittera", 5, 14, 2], prz: ["Przełącznica", "przełącznicy", 14, 45, 4] };
/* awaria: nazwa, potrzebny material, stawka, od poziomu, sekundy spawania, ikona */
export const JOB = [["Klient nie ma internetu", { patch: 1 }, 40, 1, 6, "wifi"], ["Mysz przegryzła kabel", { osl: 2, pig: 1 }, 64, 1, 9, "mouse"], ["Słaby sygnał w bloku", { patch: 2, pig: 1 }, 70, 1, 9, "sig"], ["Zerwany kabel na słupie", { kab: 1, osl: 2 }, 96, 1, 12, "pole"], ["Zalana studzienka", { mufa: 1, osl: 3 }, 135, 1, 14, "drop"], ["Nowy blok bez internetu", { spl: 1, patch: 3, pig: 2 }, 165, 2, 14, "home"], ["Koparka przecięła kabel", { kab: 2, mufa: 1, osl: 4 }, 245, 2, 18, "dig"], ["Szpital bez łączności", { spl: 1, kab: 1, pig: 3, patch: 2 }, 270, 3, 18, "plus"], ["Awaria centrali", { prz: 1, spl: 2, pig: 4 }, 430, 4, 24, "serv"], ["Cały kwartał bez internetu", { prz: 1, kab: 3, mufa: 2, osl: 6 }, 660, 5, 30, "city"]];
/* pojazdy: nazwa, cena, predkosc, koszt za trase, koszt za sekunde, po ilu naprawach mozna kupic */
export const CAR = [["Na piechotę", 0, 52, 0, 0, 0], ["KuKirin", 280, 96, 0, 0, 0], ["Autobus", 900, 150, 4, 0, 0], ["Audi", 9000, 165, 0, 1, 0], ["Helikopter", 120000, 270, 0, 5, 0]];
/* s: spawanie, r: ruch, g: wolniejszy glod */
export const SLOT = { head: "Głowa", eyes: "Oczy", body: "Tułów", hands: "Dłonie", legs: "Nogi", feet: "Buty" };
export const CLO = {
  head: [["Czapka z daszkiem", 45, { r: 0.04 }], ["Czapka z pomponem", 160, { g: 0.08 }], ["Uszanka", 600, { g: 0.12, s: 0.06 }], ["Kask z lampą", 9600, { s: 0.2 }]],
  eyes: [["Zwykłe okulary", 40, { s: 0.06 }], ["Modne okulary", 220, { s: 0.12 }], ["Lustrzanki", 3600, { s: 0.2 }], ["Złote okulary", 16000, { s: 0.32 }]],
  body: [["Kamizelka", 60, { r: 0.05 }], ["Polar", 280, { s: 0.1, g: 0.08 }], ["Puchówka", 4400, { s: 0.15, g: 0.15 }], ["Garnitur", 20000, { s: 0.35 }]],
  hands: [["Wełniane rękawiczki", 30, { s: 0.05 }], ["Rękawice robocze", 180, { s: 0.1 }], ["Grzane rękawice", 4000, { s: 0.2 }]],
  legs: [["Spodnie robocze", 50, { r: 0.05 }], ["Spodnie ocieplane", 260, { g: 0.1, r: 0.05 }], ["Spodnie narciarskie", 4800, { g: 0.15, r: 0.12 }]],
  feet: [["Trapery", 55, { r: 0.08 }], ["Śniegowce", 320, { r: 0.15 }], ["Buty z kolcami", 6000, { r: 0.25 }]]
};
/* stale wyposazenie: na czym siedzi, na czym spawa */
export const GSL = { seat: "Siedzenie", table: "Stół", tent: "Namiot" };
export const GEAR = { seat: [["Wiadro", 40, 0.15], ["Krzesło", 260, 0.35]], table: [["Karton", 25, 0.1], ["Stolik turystyczny", 320, 0.35]], tent: [["Namiot z grzałką", 30000, 0.8]] };
/* telefon: ile zlecen naraz przyjmie */
export const TEL = [["Nokia 3310", 0, 2], ["Telefon z Androidem", 250, 3], ["iPhone 14", 2500, 4], ["iPhone 17", 18000, 6], ["iPhone 17+ Pro", 75000, 8]];
/* torba: kafelki po cztery w rzedzie, w kafelku do pieciu sztuk; kazdy kupiony pojazd dodaje rzad */
export const KOL = 4, STOS = 5;
export const WARE = [["Jeden magazynier", 0, 1], ["Dwóch magazynierów", 600, 1.6], ["Taśmociąg", 14000, 2.6]];
/* jedzenie: nazwa, cena, sytosc, przyspieszenie ruchu, sekundy, sen */
export const FOOD = { hot: ["Hot dog", 8, 28, 0.2, 30, 0], pan: ["Panini", 13, 40, 0.3, 40, 0], piz: ["Pizza", 20, 70, 0.4, 60, 0], ene: ["Energetyk", 11, 0, 0.15, 25, 16], dzik: ["WK Dzik", 45, 0, 0.2, 40, 55] };
/* dzielnice w kolejnosci odblokowania: nazwa, srodek x i y, cena, ile napraw, gestosc ulic 0..2, mnoznik zaplaty, kolor */
export const DIS =[["Wawer", 1298, 1082, 0, 0, 0, 1, "#8FCBA2"], ["Praga-Południe", 922, 822, 300, 5, 1, 1.1, "#F3E08F"], ["Śródmieście", 674, 866, 1200, 30, 2, 1.6, "#DADB6A"], ["Rembertów", 1170, 678, 3500, 70, 1, 1, "#F0B3BC"], ["Praga-Północ", 738, 666, 8000, 135, 2, 1.15, "#ABDCF3"], ["Mokotów", 778, 1146, 16000, 215, 2, 1.45, "#F3C48C"], ["Targówek", 850, 578, 28000, 325, 1, 1.1, "#F3C598"], ["Wola", 466, 898, 45000, 455, 2, 1.5, "#DDC6BB"], ["Wesoła", 1458, 866, 68000, 610, 1, 1, "#DBC3DD"], ["Żoliborz", 546, 682, 95000, 790, 2, 1.45, "#C8C7BB"], ["Ochota", 542, 1010, 125000, 995, 2, 1.45, "#AAB4CC"], ["Białołęka", 610, 298, 160000, 1230, 0, 1.05, "#C3D26A"], ["Bielany", 330, 510, 195000, 1485, 2, 1.3, "#F6EC88"], ["Bemowo", 234, 794, 230000, 1775, 2, 1.3, "#BAC5E6"], ["Wilanów", 1034, 1362, 265000, 2090, 0, 1.25, "#F0B0BA"], ["Włochy", 458, 1210, 300000, 2430, 2, 1.3, "#EFB7D6"], ["Ursynów", 730, 1482, 340000, 2800, 1, 1.35, "#B0D3DD"], ["Ursus", 186, 1122, 380000, 3200, 2, 1.3, "#E3CFC4"]];
/* granice dzielnic z mapy Warszawy, w tej samej kolejnosci: x, y, x, y... */
export const GRAN = [[1114,814,1106,846,1018,930,1018,946,982,978,982,994,1002,1014,1018,1122,1034,1150,1114,1222,1234,1406,1294,1414,1342,1390,1454,1374,1506,1342,1526,1350,1570,1398,1618,1394,1634,1378,1634,1326,1618,1302,1654,1258,1654,1202,1642,1182,1646,1130,1586,1082,1442,1074,1434,1066,1438,1018,1398,918,1398,874,1310,826,1282,794,1238,810,1206,806,1158,826],
  [1106,810,1054,738,1030,750,866,750,842,742,794,770,770,826,750,846,750,866,834,958,922,958,978,978,1014,946,1014,930,1102,846],
  [550,730,546,746,602,842,618,910,638,942,646,1010,690,998,726,1030,750,1030,790,1010,794,990,830,966,830,954,746,866,750,834,702,786,662,718],
  [1254,542,1166,542,1146,558,1022,590,1022,642,1010,654,1018,694,1046,718,1110,810,1158,822,1206,802,1238,806,1282,790,1330,742,1330,702,1318,694,1318,626,1278,590,1270,554],
  [654,502,602,530,602,558,638,626,674,742,750,830,762,830,790,770,874,722,878,710,730,642,678,578,666,510],
  [998,1014,946,970,854,958,802,986,790,1014,738,1038,702,1006,582,1030,570,1046,558,1122,578,1142,586,1262,666,1286,730,1286,766,1274,802,1242,826,1258,854,1254,866,1226,922,1174,958,1182,978,1174,994,1134,1014,1114],
  [666,498,682,578,730,638,890,714,858,742,1030,746,1042,738,1042,718,1014,694,1006,666,1018,642,1018,570,1006,534,950,462,938,402,902,418,830,422],
  [554,762,534,770,402,766,338,838,326,898,334,966,290,1006,290,1018,318,1038,386,1026,410,1002,446,998,486,966,614,910,606,866],
  [1578,654,1338,702,1334,742,1290,786,1290,802,1310,822,1402,874,1402,918,1442,1018,1438,1066,1450,1074,1526,1070,1566,1082,1622,1002,1622,974,1586,902,1590,830,1546,818,1538,802,1582,786],
  [590,546,482,634,458,670,418,686,414,762,534,766,542,734,566,718,654,710,634,626],
  [626,922,578,930,486,970,446,1002,402,1010,390,1022,398,1054,426,1082,554,1118,570,1038,582,1026,642,1014],
  [894,46,878,34,830,34,746,74,678,70,654,94,626,58,578,58,506,82,478,42,378,46,330,94,294,102,282,122,282,182,310,258,314,306,358,378,434,454,582,542,598,542,606,522,830,418,918,410,930,398,926,350,950,330,942,226,930,214,934,154,926,126,906,106],
  [198,326,162,374,130,390,122,454,122,614,130,622,190,602,222,626,358,670,430,682,458,666,470,642,574,550,574,538,506,506,434,458,354,378,318,314],
  [414,686,222,630,198,610,138,626,94,746,94,802,190,838,178,874,130,878,110,894,122,1030,170,1034,242,1010,258,1014,290,1002,330,966,322,898,334,838,402,762,418,718],
  [1006,1126,974,1182,922,1178,870,1226,854,1258,826,1262,826,1286,894,1402,906,1454,942,1490,1010,1614,1054,1642,1130,1546,1166,1534,1174,1506,1230,1442,1230,1398,1110,1222,1046,1170,1018,1126],
  [186,1030,202,1054,310,1130,294,1214,302,1282,366,1350,422,1374,458,1418,530,1454,590,1430,578,1182,566,1130,426,1086,394,1054,386,1030,326,1046,274,1010],
  [586,1266,594,1430,538,1458,534,1550,562,1586,562,1670,574,1694,702,1698,802,1662,842,1670,890,1714,966,1714,1042,1666,1042,1646,1006,1614,938,1490,902,1454,890,1402,826,1294,814,1250,790,1250,766,1278,730,1290,666,1290],
  [58,1046,50,1110,70,1130,70,1186,102,1186,118,1218,290,1214,298,1206,306,1130,186,1042,106,1030]];
/* ile awarii czeka w kazdej dzielnicy; po naprawieniu wszystkich gra jest ukonczona. W otwartych dzielnicach zawsze starcza na nastepna */
export const ILE = 3400, PULA = DIS.map((_, i) => (i === DIS.length - 1 ? ILE : DIS[i + 1][4] + 10) - (i ? DIS[i][4] + 10 : 0));
export const PN = { dom: "Dom", hurt: "Hurtownia", baza: "Baza", zab: "Żabka" };
/* cena odblokowania punktu w kolejnych dzielnicach */
/* generalni wykonawcy: od nich sa zlecenia, relacja od 0 do 100 */
export const GW = [["Loadme", "#7A3FC4"], ["HAWE", "#0F7F8C"], ["Orange", "#D9620A"], ["TP", "#2B5FC0"]], REL = { start: 50, zrob: 6, szyb: 3, spoz: -12, oddaj: -8 }, PKT = { zrob: 10, szyb: 5, spoz: -15, oddaj: -8 };
export const ODB = { hurt: (d) => (d ? 150 + 170 * d * d : 0), zab: (d, n) => (!d && !n ? 0 : 60 + 70 * d * d + 40 * n) };
export const TUT = [["Przyjmij zlecenie w telefonie", 10], ["Zamów materiał", 10], ["Odbierz materiał w hurtowni", 10], ["Napraw awarię u klienta", 15], ["Zjedz coś w Żabce", 15], ["Kup w bazie ubranie albo sprzęt", 20], ["Pojedź długą drogą do domu się wyspać", 25], ["Kup drugą dzielnicę w zakładce Rozwój", 60]];

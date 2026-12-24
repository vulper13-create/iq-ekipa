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
export const MAT = { patch: ["Patchcord", "patchcordu", 5, 5, 1], osl: ["Osłonki", "osłonek", 4, 4, 1], pig: ["Pigtail", "pigtaila", 6, 7, 1], kab: ["Kabel", "kabla", 18, 22, 1], mufa: ["Mufa", "mufy", 21, 30, 1], spl: ["Splitter", "splittera", 14, 20, 2], prz: ["Przełącznica", "przełącznicy", 29, 70, 4], sfp: ["Wkładka SFP", "wkładki SFP", 14, 85, 6], zas: ["Zasilacz UPS", "zasilacza UPS", 29, 140, 8], ant: ["Antena", "anteny", 33, 190, 10], swi: ["Switch", "switcha", 27, 240, 13],
  opa: ["Opaski", "opasek", 4, 3, 1], wty: ["Złączka SC", "złączki SC", 5, 8, 2], rur: ["Rura osłonowa", "rury osłonowej", 16, 14, 3], uch: ["Uchwyt na słup", "uchwytu na słup", 14, 18, 3], gni: ["Gniazdo optyczne", "gniazda optycznego", 12, 24, 4], onu: ["Modem ONU", "modemu ONU", 15, 60, 5], rou: ["Router", "routera", 15, 75, 5], mik: ["Mikrorurka", "mikrorurki", 18, 32, 6], ada: ["Adapter SC", "adaptera SC", 6, 26, 7], lis: ["Listwa zasilająca", "listwy zasilającej", 15, 55, 8], sza: ["Szafa 19 cali", "szafy 19 cali", 41, 210, 9], mdk: ["Mediakonwerter", "mediakonwertera", 19, 120, 9], uzi: ["Uziemienie", "uziemienia", 19, 65, 11], stu: ["Pokrywa studni", "pokrywy studni", 36, 130, 11], wzm: ["Wzmacniacz", "wzmacniacza", 26, 220, 12], aku: ["Akumulator", "akumulatora", 33, 230, 14], kam: ["Kamera", "kamery", 18, 180, 15], olt: ["Karta OLT", "karty OLT", 38, 380, 16], cwd: ["Filtr CWDM", "filtra CWDM", 23, 310, 17] };
/* materialow jest 30: o polowe wiecej, niz ma kafelkow najwieksza torba (5 rzedow po 4), wiec wszystkiego wozic sie nie da.
   Co sprzedaje hurtownia w dzielnicy d (kolejnosc jak w DIS): podstawe ma kazda, reszta wchodzi od swojego poziomu i wraca w co trzeciej, czwartej albo piatej */
export const SKL = Array.from({ length: 18 }, (_, d) => Object.keys(MAT).filter((k, i) => { const o = d - (MAT[k][4] - 1); return i < 3 || (o >= 0 && (o % 3 === 0 || (o + i) % 4 === 0 || (MAT[k][4] < 5 && (o + i) % 5 === 0))); }));
/* awaria: nazwa, potrzebny material, stawka, od poziomu, sekundy spawania, ikona . Ilosci sa ulozone pod kafelek torby (5 sztuk): drobnica idzie po 5 i 10, sprzet po 1 i 2 */
export const JOB = [["Klient nie ma internetu", { patch: 1 }, 40, 1, 6, "wifi"], ["Mysz przegryzła kabel", { osl: 3, pig: 1 }, 66, 1, 9, "mouse"], ["Słaby sygnał w bloku", { patch: 2, pig: 2 }, 74, 1, 9, "sig"], ["Zerwany kabel na słupie", { kab: 1, osl: 4, opa: 2 }, 112, 1, 12, "pole"], ["Zalana studzienka", { mufa: 1, osl: 5 }, 150, 1, 14, "drop"], ["Nowy blok bez internetu", { spl: 1, patch: 5, pig: 3 }, 190, 2, 18, "home"], ["Koparka przecięła kabel", { kab: 2, mufa: 1, osl: 5, opa: 5 }, 275, 2, 22, "dig"], ["Szpital bez łączności", { spl: 1, kab: 2, pig: 5, patch: 5 }, 320, 3, 22, "plus"], ["Awaria centrali", { prz: 1, spl: 2, pig: 10, osl: 10 }, 530, 4, 58, "serv"], ["Cały kwartał bez internetu", { prz: 1, kab: 5, mufa: 2, osl: 10 }, 770, 5, 74, "city"], ["Biurowiec bez sieci", { sfp: 2, patch: 10, spl: 2 }, 780, 6, 63, "home"], ["Szafa bez zasilania", { zas: 1, lis: 1, pig: 5, osl: 5 }, 880, 8, 63, "serv"], ["Przewrócony maszt", { ant: 1, kab: 3, uch: 4, osl: 5 }, 1120, 10, 74, "pole"], ["Pad serwerowni", { swi: 1, sfp: 5, patch: 10, lis: 1 }, 1900, 13, 82, "serv"], ["Nowy abonent na osiedlu", { wty: 2, patch: 2, opa: 3 }, 112, 2, 10, "home"], ["Kabel wisi nad ulicą", { uch: 3, opa: 5, kab: 2 }, 255, 3, 18, "pole"], ["Podłączenie mieszkania", { gni: 2, pig: 2, wty: 3, patch: 2 }, 240, 4, 25, "home"], ["Klient wymienia sprzęt", { onu: 1, rou: 1, gni: 1, patch: 3 }, 410, 5, 29, "wifi"], ["Zator w kanalizacji", { mik: 5, rur: 3, kab: 2, opa: 5 }, 590, 6, 44, "dig"], ["Przepięcie w bloku", { ada: 5, lis: 1, patch: 5 }, 630, 8, 40, "sig"], ["Nowa szafa dostępowa", { sza: 1, prz: 2, lis: 1, pig: 10, patch: 10 }, 1200, 9, 69, "serv"], ["Firma bez łącza", { mdk: 2, sfp: 2, patch: 4 }, 940, 9, 44, "home"], ["Piorun trafił w słup", { uzi: 2, uch: 3, kab: 3, osl: 5 }, 1000, 11, 58, "pole"], ["Zapadnięta studnia", { stu: 1, mufa: 2, rur: 5 }, 1050, 11, 58, "drop"], ["Słaby sygnał w dzielnicy", { wzm: 1, spl: 3, ada: 5, wty: 5 }, 1300, 12, 54, "sig"], ["Zanik prądu w węźle", { aku: 2, zas: 1, lis: 2, opa: 5 }, 1750, 14, 63, "serv"], ["Monitoring osiedla", { kam: 5, swi: 1, uch: 5, patch: 10 }, 2350, 15, 63, "home"], ["Awaria szkieletu sieci", { olt: 1, prz: 1, sfp: 5, patch: 10 }, 2500, 16, 88, "city"], ["Magistrala międzymiastowa", { cwd: 2, wzm: 1, mufa: 3, kab: 10 }, 2950, 17, 93, "city"]];
/* pojazdy: nazwa, cena, predkosc, koszt za trase, koszt za sekunde, po ilu naprawach mozna kupic */
export const CAR = [["Na piechotę", 0, 52, 0, 0, 0], ["KuKirin", 380, 96, 0, 0, 0], ["Autobus", 1900, 150, 6, 0, 0], ["Audi", 42000, 165, 0, 2, 0], ["Helikopter", 950000, 270, 0, 14, 0],
  ["Hulajnoga", 120, 66, 0, 0, 0], ["Rower miejski", 260, 78, 0, 0, 0], ["Rower górski", 560, 90, 0, 0, 0], ["Rower elektryczny", 1400, 112, 0, 0, 0], ["Skuter", 2600, 128, 0, 0.4, 0], ["Motocykl", 7500, 152, 0, 0.9, 0], ["Dacia Sandero", 12000, 122, 0, 1, 0], ["Ford Focus", 24000, 142, 0, 1.5, 0], ["BMW serii 5", 90000, 178, 0, 3, 0]];
/* meta pojazdu (kolejnosc jak w CAR): slow = nie wjedzie na szybkie drogi, jam = stoi w korkach, rz = ile rzedow w torbie dodaje, sh = gdzie sie go kupuje, op = podpis przy cenie */
export const VM = [{ slow: 1, rz: 1 }, { slow: 1, rz: 1, sh: "emob", op: "za darmo" }, { rz: 1, jam: 1, sh: "dw", op: "bilet 4 zł" }, { rz: 1, jam: 1, sh: "audi", op: "2 zł na sekundę" }, { rz: 1, sh: "lot", op: "14 zł na sekundę" }, { slow: 1, rz: 0, sh: "rower" }, { slow: 1, rz: 0, sh: "rower" }, { slow: 1, rz: 1, sh: "rower" }, { slow: 1, rz: 1, sh: "emob" }, { slow: 1, rz: 1, sh: "skut", op: "0,4 zł na sekundę" }, { rz: 1, sh: "skut", op: "0,9 zł na sekundę" }, { rz: 1, jam: 1, sh: "dacia", op: "1 zł na sekundę" }, { rz: 2, jam: 1, sh: "ford", op: "1,5 zł na sekundę" }, { rz: 1, jam: 1, sh: "bmw", op: "3 zł na sekundę" }];
/* s: spawanie, r: ruch, g: wolniejszy glod */
export const SLOT = { head: "Głowa", eyes: "Oczy", body: "Tułów", hands: "Dłonie", legs: "Nogi", feet: "Buty" };
export const CLO = {
  head: [["Czapka z daszkiem", 70, { r: 0.04 }], ["Czapka z pomponem", 320, { g: 0.08 }], ["Uszanka", 2600, { g: 0.12, s: 0.06 }], ["Kask z lampą", 64000, { s: 0.2 }]],
  eyes: [["Zwykłe okulary", 65, { s: 0.06 }], ["Modne okulary", 680, { s: 0.12 }], ["Lustrzanki", 19000, { s: 0.2 }], ["Złote okulary", 150000, { s: 0.32 }]],
  body: [["Kamizelka", 85, { r: 0.05 }], ["Polar", 750, { s: 0.1, g: 0.08 }], ["Puchówka", 24000, { s: 0.15, g: 0.15 }], ["Garnitur", 210000, { s: 0.35 }]],
  hands: [["Wełniane rękawiczki", 50, { s: 0.05 }], ["Rękawice robocze", 520, { s: 0.1 }], ["Grzane rękawice", 28000, { s: 0.2 }]],
  legs: [["Spodnie robocze", 80, { r: 0.05 }], ["Spodnie ocieplane", 620, { g: 0.1, r: 0.05 }], ["Spodnie narciarskie", 26000, { g: 0.15, r: 0.12 }]],
  feet: [["Trapery", 90, { r: 0.08 }], ["Śniegowce", 900, { r: 0.15 }], ["Buty z kolcami", 36000, { r: 0.25 }]]
};
/* stale wyposazenie: na czym siedzi, na czym spawa */
export const GSL = { seat: "Siedzenie", table: "Stół", tent: "Namiot" };
export const GEAR = { seat: [["Wiadro", 60, 0.15], ["Krzesło", 950, 0.35]], table: [["Karton", 40, 0.1], ["Stolik turystyczny", 1600, 0.35]], tent: [["Namiot z grzałką", 320000, 0.8]] };
/* telefon: ile zlecen naraz przyjmie */
export const TEL = [["Nokia 3310", 0, 2], ["Telefon z Androidem", 700, 3], ["iPhone 14", 12000, 4], ["iPhone 17", 90000, 6], ["iPhone 17+ Pro", 460000, 8]];
/* torba: kafelki po cztery w rzedzie, w kafelku do pieciu sztuk; kazdy kupiony pojazd dodaje rzad */
export const KOL = 4, STOS = 5;
export const WARE = [["Jeden magazynier", 0, 1], ["Dwóch magazynierów", 5200, 1.4], ["Taśmociąg", 175000, 2]];
/* jedzenie: nazwa, cena, sytosc, przyspieszenie ruchu, sekundy, sen */
export const FOOD = { hot: ["Hot dog", 14, 20, 0.14, 25, 0], pan: ["Panini", 24, 29, 0.2, 32, 0], piz: ["Pizza", 40, 50, 0.28, 45, 0], ene: ["Energetyk", 22, 0, 0.1, 20, 10], dzik: ["WK Dzik", 85, 0, 0.15, 32, 35] };
/* dzielnice w kolejnosci odblokowania: nazwa, srodek x i y, cena, ile napraw, gestosc ulic 0..2, mnoznik zaplaty, kolor */
export const DIS =[["Wawer", 1298, 1082, 0, 0, 0, 1, "#8FCBA2"], ["Praga-Południe", 922, 822, 350, 5, 1, 1.1, "#F3E08F"], ["Śródmieście", 674, 866, 1600, 30, 2, 1.6, "#DADB6A"], ["Rembertów", 1170, 678, 4200, 70, 1, 1, "#F0B3BC"], ["Praga-Północ", 738, 666, 9500, 135, 2, 1.15, "#ABDCF3"], ["Mokotów", 778, 1146, 18000, 215, 2, 1.45, "#F3C48C"], ["Targówek", 850, 578, 32000, 325, 1, 1.1, "#F3C598"], ["Wola", 466, 898, 54000, 455, 2, 1.5, "#DDC6BB"], ["Wesoła", 1458, 866, 82000, 610, 1, 1, "#DBC3DD"], ["Żoliborz", 546, 682, 115000, 790, 2, 1.45, "#C8C7BB"], ["Ochota", 542, 1010, 155000, 995, 2, 1.45, "#AAB4CC"], ["Białołęka", 610, 298, 200000, 1230, 0, 1.05, "#C3D26A"], ["Bielany", 330, 510, 250000, 1485, 2, 1.3, "#F6EC88"], ["Bemowo", 234, 794, 310000, 1775, 2, 1.3, "#BAC5E6"], ["Wilanów", 1034, 1362, 370000, 2090, 0, 1.25, "#F0B0BA"], ["Włochy", 458, 1210, 440000, 2430, 2, 1.3, "#EFB7D6"], ["Ursynów", 730, 1482, 520000, 2800, 1, 1.35, "#B0D3DD"], ["Ursus", 186, 1122, 600000, 3200, 2, 1.3, "#E3CFC4"]];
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
/* sklepy rozsiane po miescie: dzielnica (kolejnosc jak w DIS), nazwa, kolory budynku. Lepsze rzeczy sa w dalszych dzielnicach */
export const SK = { rower: { d: 0, n: "Rowery u Kuby", c: ["#FBE3DD", "#E5584B"] }, odz: { d: 0, n: "Odzież robocza", c: ["#DDF0E4", "#15935B"] }, emob: { d: 1, n: "E-Mobilność", c: ["#E8DDF7", "#7C3AED"] }, dw: { d: 1, n: "Dworzec autobusowy", c: ["#DDE8F7", "#2F6FED"] }, skut: { d: 2, n: "Moto-Skuter", c: ["#FBE8D2", "#F2994A"] }, dacia: { d: 2, n: "Salon Dacia", c: ["#E4E8EF", "#7A8AA3"] }, elek: { d: 2, n: "Elektronika", c: ["#D9EEF2", "#0E7490"] }, ford: { d: 3, n: "Salon Ford", c: ["#D9E6FA", "#2F6FED"] }, outd: { d: 3, n: "Outdoor Pro", c: ["#D6ECEF", "#0E7490"] }, audi: { d: 5, n: "Salon Audi", c: ["#E3E6EC", "#3B4252"] }, bmw: { d: 7, n: "Salon BMW", c: ["#D4DDF0", "#1E3A8A"] }, butik: { d: 9, n: "Butik Premium", c: ["#F3DDEA", "#A21CAF"] }, lot: { d: 15, n: "Lotnisko Okęcie", c: ["#DCEBF6", "#0369A1"] } };
export const SKR = Object.keys(SK);
export const PN = { dom: "Dom", hurt: "Hurtownia", baza: "Baza", zab: "Żabka", ...Object.fromEntries(SKR.map((k) => [k, SK[k].n])) };
/* co sprzedaje sklep: pojazdy z VM, ubrania po poziomie sztuki (n), sprzet, telefony */
export const CLN = { odz: [1, 2], outd: [3], butik: [4] };
/* cena odblokowania punktu w kolejnych dzielnicach */
/* generalni wykonawcy: od nich sa zlecenia, relacja od 0 do 100 */
export const GW = [["Loadme", "#7A3FC4"], ["HAWE", "#0F7F8C"], ["Orange", "#D9620A"], ["TP", "#2B5FC0"]], /* przyjecie i pominiecie zlecenia tez troche kosztuje, wiec relacje trzeba podtrzymywac robota */ REL = { start: 50, zrob: 4, szyb: 2, spoz: -14, oddaj: -10, przyj: -1, pomin: -1 }, PKT = { zrob: 10, szyb: 5, spoz: -15, oddaj: -8, przyj: -1, pomin: -1 };
export const ODB = { ...Object.fromEntries(SKR.map((k) => [k, () => 0])), hurt: (d) => (d ? Math.round((DIS[d][3] * 0.22 + 120) / 10) * 10 : 0), zab: (d, n) => (!d && !n ? 0 : Math.round((DIS[d][3] * 0.06 + 90 + 50 * n) / 10) * 10) };
export const TUT = [["Przyjmij zlecenie w telefonie", 10], ["Zamów materiał", 10], ["Odbierz materiał w hurtowni", 10], ["Napraw awarię u klienta", 15], ["Zjedz coś w Żabce", 15], ["Kup w sklepie ubranie albo sprzęt", 20], ["Pojedź długą drogą do domu się wyspać", 25], ["Kup drugą dzielnicę w zakładce Rozwój", 60]];
/* trudnosc wybierana przy nowej grze. z: pieniadze na start, c: ceny, t: czas na zlecenie, k: kary, g: glod i zmeczenie, p: zlecenia z niedostepnym materialem, r: utrata relacji, w: zaplata */
export const TRUD = [
  { n: "Łatwy", z: 200, c: 0.8, t: 1.35, k: 0.5, g: 0.7, p: 0.02, r: 0.5, w: 1.1, o: ["200 zł na start", "ceny niższe o 20%", "o 35% więcej czasu", "kary o połowę mniejsze", "wolniej głodnieje i się męczy", "2% zleceń z pułapką"] },
  { n: "Normalny", z: 60, c: 1, t: 1, k: 1, g: 1, p: 0.05, r: 1, w: 1, o: ["60 zł na start", "zwykłe ceny", "zwykły czas", "zwykłe kary", "zwykły głód i zmęczenie", "5% zleceń z pułapką"] },
  { n: "Trudny", z: 30, c: 1.25, t: 0.8, k: 1.5, g: 1.3, p: 0.1, r: 2, w: 0.92, o: ["30 zł na start", "ceny wyższe o 25%", "o 20% mniej czasu", "kary większe o połowę", "szybciej głodnieje i się męczy", "10% zleceń z pułapką"] }
];
/* trudnosc zmienia wszystkie cenniki naraz, zawsze liczac od cen podstawowych */
const CENY = [...Object.values(MAT).map((q) => [q, 3]), ...CAR.map((q) => [q, 1]), ...Object.values(CLO).flat().map((q) => [q, 1]), ...Object.values(GEAR).flat().map((q) => [q, 1]), ...TEL.map((q) => [q, 1]), ...WARE.map((q) => [q, 1]), ...Object.values(FOOD).map((q) => [q, 1]), ...DIS.map((q) => [q, 3])].map(([q, i]) => [q, i, q[i]]);
export const cennik = (tr) => CENY.forEach(([q, i, b]) => { const v = b * TRUD[tr].c; q[i] = !b ? 0 : v < 100 ? Math.max(1, Math.round(v)) : v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 100) * 100; });
/* rodzaje drog: 0 lokalna, 1 zwykla, 2 szybkiego ruchu, 3 autostrada. OGR to znak, TEMPO to mnoznik predkosci pojazdu (kolejnosc jak w CAR).
   Prawdziwe roznice (30 do 120, czyli cztery razy) sa sciesniete do niecalych trzech, zeby uliczki nie nudzily, a autostrada wyraznie sie oplacala. 0 to zakaz wjazdu */
export const OGR = [30, 50, 80, 120], TEMPO = [[1, 1, 1, 0], [1, 1, 0.95, 0], [0.75, 1, 1.25, 1.5], [0.7, 1, 1.4, 1.95], [1, 1, 1, 1], [1, 1, 0.9, 0], [1, 1, 0.9, 0], [1, 1, 0.95, 0], [1, 1, 0.95, 0], [1, 1, 0.9, 0], [0.9, 1, 1.3, 1.8], [0.7, 1, 1.2, 1.5], [0.7, 1, 1.3, 1.7], [0.7, 1, 1.45, 2]];
/* Uber do domu i z powrotem: cena za start, za jednostke drogi i potega poziomu, wiec zawsze kosztuje mniej wiecej poltora zlecenia */
export const UBER = { start: 70, droga: 0.045, lv: 1.25, v: 3.4 };
/* wydawanie z magazynu: kazdy material laduje sie osobno i naraz z innymi. Pierwsza sztuka trwa tyle, ile w MAT, kazda nastepna KOLEJNA czesc tego */
export const KOLEJNA = 0.25;
/* kieszen: trzy miejsca, w kazdym do trzech sztuk tego samego. SWIEZ to czas przydatnosci w sekundach gry, po nim bohater wyrzuca jedzenie */
export const KIESZ = [3, 3], SWIEZ = { hot: 180, pan: 270, piz: 210, ene: 1200, dzik: 1200 };

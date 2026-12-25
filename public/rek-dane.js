// Rekruter: dane gry. Specjalizacje, ruchy, pracownicy, firmy, przedmioty, zadania.
/* specjalizacje: id, nazwa, kolor, skrot */
export const TYPY = [["ele", "Elektryka", "#F2B544", "Prąd"], ["sw", "Światłowód", "#3FB6C9", "Sieć"], ["zie", "Ziemia", "#B07A3F", "Ziemia"], ["wys", "Wysokość", "#8FB4E8", "Wysok."], ["hyd", "Hydraulika", "#3A7BD5", "Hydr."], ["spa", "Spawanie", "#E8603A", "Spaw."], ["bet", "Beton", "#8A8F9C", "Beton"], ["dre", "Ciesielka", "#5E9E4A", "Cieśla"], ["mon", "Montaż", "#7A6AD0", "Montaż"], ["biu", "Biuro i IT", "#B0B7C6", "Biuro"]];
export const TI = Object.fromEntries(TYPY.map((t, i) => [t[0], i]));
/* tabela skutecznosci: atakujacy -> [x2], [x0.5], [x0] */
const TAB = {
  ele: [["wys", "hyd", "sw"], ["ele", "dre"], ["zie"]], sw: [["biu", "mon", "ele"], ["sw", "bet", "zie"], []], zie: [["ele", "spa", "bet"], ["dre", "mon"], ["wys"]],
  wys: [["dre", "mon"], ["ele", "bet"], []], hyd: [["spa", "zie", "bet"], ["hyd", "dre"], []], spa: [["dre", "sw", "biu"], ["hyd", "bet", "spa", "zie"], []],
  bet: [["wys", "spa"], ["zie", "mon"], []], dre: [["zie", "hyd", "bet"], ["spa", "wys", "dre"], []], mon: [["bet", "biu"], ["wys", "mon", "spa"], []], biu: [[], ["bet", "mon"], []]
};
export const mnoz = (a, d) => (TAB[a][2].includes(d) ? 0 : TAB[a][0].includes(d) ? 2 : TAB[a][1].includes(d) ? 0.5 : 1);
export const mnozG = (a, G) => mnoz(a, G.t) * (G.t2 ? mnoz(a, G.t2) : 1);
export const typNaz = (G, kr) => [G.t, G.t2].filter(Boolean).map((t) => TYPY[TI[t]][kr ? 3 : 1]).join("/");
/* ruchy: nazwa, typ, moc, celnosc, PP, kategoria (f fizyczny, t techniczny, s wsparcie), efekty
   efekty: st=status, p=szansa %, stg=[[cecha,zmiana]], on=cel zmiany (self), conf, flinch, heal, drain, recoil, hits=[min,max], pri, crit */
export const STAT = { sen: "Śpi", zat: "Zatwierdzenie", nie: "Niestrawność", rak: "Rączka" };
export const STSK = { sen: "SEN", zat: "ZAT", nie: "NIE", rak: "RĄK", wym: "WYM" };
export const CECHY = { sil: "Siła", wyt: "Wytrzymałość", tec: "Technika", zim: "Zimna krew", szy: "Szybkość", cel: "Celność", uni: "Unik" };
export const RUCH = {
  /* prad */
  wkretak: ["Atak wkrętakiem", "ele", 35, 100, 30, "f"], iskra: ["Iskra", "ele", 40, 100, 25, "t", { st: "zat", p: 10 }], prad: ["Porażenie", "ele", 65, 90, 15, "t", { st: "zat", p: 30 }],
  przepiecie: ["Przepięcie", "ele", 0, 90, 20, "s", { st: "zat", p: 100 }], napiecie: ["Podkręć napięcie", "ele", 0, 100, 20, "s", { stg: [["tec", 2]], on: 1 }], zwarcie: ["Zwarcie", "ele", 80, 80, 8, "t", { recoil: 0.25 }], wyladowanie: ["Wyładowanie", "ele", 95, 85, 8, "t", { st: "zat", p: 20 }],
  /* siec */
  kabel: ["Bat z kabla", "sw", 40, 100, 25, "f"], laser: ["Błysk lasera", "sw", 50, 100, 20, "t", { stg: [["cel", -1]], p: 30 }], zgrzew: ["Zgrzew światłowodu", "sw", 60, 90, 15, "t", { conf: 10 }],
  zaklocenie: ["Zakłócenie sygnału", "sw", 0, 100, 15, "s", { stg: [["cel", -1]] }], pasmo: ["Pełne pasmo", "sw", 85, 90, 10, "t"], pomiar: ["Pomiar tłumienia", "sw", 0, 100, 20, "s", { stg: [["zim", 1], ["tec", 1]], on: 1 }], swiatlo: ["Oślepiający impuls", "sw", 0, 90, 10, "s", { conf: 100 }],
  /* ziemia */
  lopata: ["Zamach łopatą", "zie", 45, 95, 20, "f"], zasyp: ["Zasyp ziemią", "zie", 30, 100, 30, "f", { stg: [["cel", -1]], p: 40 }], kopanie: ["Kopanie rowu", "zie", 55, 95, 15, "f", { crit: 1 }],
  podkop: ["Podkop", "zie", 80, 100, 10, "f"], osuwisko: ["Osuwisko", "zie", 95, 90, 8, "f", { flinch: 30 }], odkrywka: ["Odkrywka", "zie", 0, 100, 15, "s", { stg: [["sil", 1], ["wyt", 1]], on: 1 }],
  /* wysokosc */
  dachowka: ["Rzut dachówką", "wys", 40, 100, 25, "f"], zjazd: ["Zjazd na linie", "wys", 40, 100, 20, "f", { pri: 1 }], skok: ["Skok z rusztowania", "wys", 55, 95, 15, "f"], wichura: ["Wichura na dachu", "wys", 70, 95, 10, "t", { flinch: 20 }],
  wspinaczka: ["Szybka wspinaczka", "wys", 0, 100, 20, "s", { stg: [["szy", 2]], on: 1 }], belka: ["Spadająca belka", "wys", 90, 85, 8, "f"], asekuracja: ["Asekuracja", "wys", 0, 100, 15, "s", { stg: [["uni", 1]], on: 1 }],
  /* hydraulika */
  chlust: ["Chlust wody", "hyd", 40, 100, 25, "t"], rura: ["Przebicie rury", "hyd", 65, 95, 15, "f"], zalanie: ["Zalanie wykopu", "hyd", 80, 90, 10, "t"], uszczelka: ["Uszczelka", "hyd", 0, 100, 20, "s", { stg: [["wyt", 2]], on: 1 }], odpowietrz: ["Odpowietrzanie", "hyd", 0, 100, 10, "s", { heal: 0.5 }], hydrant: ["Uderzenie hydrantem", "hyd", 90, 85, 8, "f", { flinch: 20 }],
  /* spawanie */
  iskraspaw: ["Iskra spawalnicza", "spa", 40, 100, 25, "t", { st: "rak", p: 10 }], gorspaw: ["Gorący spaw", "spa", 65, 95, 15, "t", { st: "rak", p: 30 }], palnik: ["Cięcie palnikiem", "spa", 80, 90, 10, "f", { crit: 1 }], maska: ["Maska spawalnicza", "spa", 0, 100, 20, "s", { stg: [["wyt", 1], ["zim", 1]], on: 1 }], uchwyt: ["Gorący uchwyt", "spa", 0, 85, 15, "s", { st: "rak", p: 100 }], luk: ["Łuk elektryczny", "spa", 95, 85, 8, "t", { st: "rak", p: 20 }],
  /* beton */
  cegla: ["Rzut cegłą", "bet", 45, 100, 25, "f"], beton: ["Beton w twarz", "bet", 70, 85, 10, "f", { stg: [["szy", -1]], p: 30 }], zastyg: ["Zastygnięcie", "bet", 0, 100, 15, "s", { stg: [["wyt", 2]], on: 1 }], pneum: ["Młot pneumatyczny", "bet", 60, 100, 15, "f", { flinch: 30 }], plyta: ["Płyta fundamentowa", "bet", 95, 85, 8, "f", { recoil: 0.25 }],
  /* ciesielka */
  deska: ["Cios deską", "dre", 40, 100, 25, "f"], pila: ["Piła tarczowa", "dre", 65, 95, 15, "f", { crit: 1 }], trociny: ["Trociny w oczy", "dre", 40, 100, 20, "t", { stg: [["cel", -1]], p: 30 }], szalunek: ["Szalunek", "dre", 0, 100, 20, "s", { stg: [["wyt", 1], ["zim", 1]], on: 1 }], brzoza: ["Sok brzozowy", "dre", 50, 100, 15, "t", { drain: 0.5 }], belkaszal: ["Ciężka belka", "dre", 85, 90, 10, "f"],
  /* montaz */
  wiertarka: ["Rzut wiertarką", "mon", 40, 100, 25, "f"], mlotek: ["Cios młotkiem", "mon", 55, 90, 15, "f"], tasma: ["Rzut taśmą miernicza", "mon", 25, 100, 35, "f"], drabina: ["Zrzut drabiny", "mon", 75, 85, 10, "f"], srub: ["Zaciśnięcie śrub", "mon", 0, 100, 20, "s", { stg: [["sil", 1], ["wyt", 1]], on: 1 }], klucz: ["Kluczem po palcach", "mon", 50, 100, 20, "f", { flinch: 20 }], ekspres: ["Montaż ekspresowy", "mon", 40, 100, 20, "f", { pri: 1 }],
  /* biuro */
  papier: ["Stos papierów", "biu", 35, 100, 30, "f"], mail: ["Ostry mail", "biu", 50, 95, 20, "t"], faktura: ["Faktura-bomba", "biu", 70, 85, 10, "t"], kawa: ["Kawa na ławę", "biu", 0, 100, 10, "s", { heal: 0.5 }], motywacja: ["Motywacja", "biu", 0, 100, 15, "s", { stg: [["sil", 1], ["tec", 1]], on: 1 }], pogadanka: ["Pogadanka BHP", "biu", 0, 100, 15, "s", { stg: [["wyt", 1], ["zim", 1]], on: 1 }],
  strajk: ["Strajk włoski", "biu", 40, 100, 20, "f"], papierologia: ["Papierologia", "biu", 0, 90, 15, "s", { st: "zat", p: 100 }], prezentacja: ["Usypiająca prezentacja", "biu", 0, 75, 15, "s", { st: "sen", p: 100 }], zupa: ["Zepsuta zupa", "biu", 0, 90, 15, "s", { st: "nie", p: 100 }], polecenie: ["Dziwne polecenie", "biu", 0, 100, 15, "s", { conf: 100 }], excel: ["Excel z makrem", "biu", 80, 95, 10, "t", { flinch: 15 }]
};
/* czego uczy sie pracownik danej specjalizacji: [poziom, ruch] */
export const UCZY = {
  ele: [[1, "wkretak"], [1, "tasma"], [5, "iskra"], [8, "napiecie"], [12, "prad"], [16, "przepiecie"], [22, "wyladowanie"], [28, "zwarcie"]],
  sw: [[1, "kabel"], [1, "zaklocenie"], [5, "laser"], [9, "pomiar"], [13, "zgrzew"], [18, "swiatlo"], [24, "pasmo"]],
  zie: [[1, "lopata"], [1, "zasyp"], [6, "kopanie"], [10, "odkrywka"], [15, "podkop"], [22, "osuwisko"]],
  wys: [[1, "dachowka"], [1, "zjazd"], [5, "wspinaczka"], [9, "skok"], [14, "asekuracja"], [19, "wichura"], [26, "belka"]],
  hyd: [[1, "chlust"], [1, "uszczelka"], [6, "rura"], [10, "odpowietrz"], [15, "zalanie"], [24, "hydrant"]],
  spa: [[1, "iskraspaw"], [1, "maska"], [6, "uchwyt"], [10, "gorspaw"], [16, "palnik"], [24, "luk"]],
  bet: [[1, "cegla"], [1, "zastyg"], [6, "pneum"], [11, "beton"], [18, "plyta"]],
  dre: [[1, "deska"], [1, "szalunek"], [6, "trociny"], [10, "brzoza"], [15, "pila"], [23, "belkaszal"]],
  mon: [[1, "wiertarka"], [1, "tasma"], [5, "srub"], [9, "klucz"], [13, "mlotek"], [17, "ekspres"], [22, "drabina"]],
  biu: [[1, "papier"], [1, "pogadanka"], [5, "papierologia"], [8, "mail"], [11, "kawa"], [14, "zupa"], [17, "prezentacja"], [21, "polecenie"], [25, "faktura"], [30, "excel"]]
};
/* ruchy do nauki: glowny typ w calosci, drugi typ co drugi wpis od poziomu 4 */
export const uczy = (G) => { const a = UCZY[G.t].map(([l, k]) => [l, k]); if (G.t2) UCZY[G.t2].forEach(([l, k], i) => { if (i % 2 === 1) a.push([Math.max(4, l + 2), k]); }); return a.sort((x, y) => x[0] - y[0]); };
export const AWANS = { ele: ["Elektryk", "Starszy elektryk", "Mistrz elektryk"], sw: ["Spawacz światłowodów", "Starszy spawacz", "Mistrz sieci"], zie: ["Kopacz", "Operator koparki", "Brygadzista ziemny"], wys: ["Pomocnik na wysokości", "Alpinista przemysłowy", "Mistrz wysokości"], hyd: ["Hydraulik", "Starszy hydraulik", "Mistrz instalacji"], spa: ["Spawacz", "Starszy spawacz", "Mistrz spawalnik"], bet: ["Betoniarz", "Starszy betoniarz", "Mistrz konstrukcji"], dre: ["Cieśla", "Starszy cieśla", "Mistrz ciesielski"], mon: ["Monter", "Starszy monter", "Kierownik montażu"], biu: ["Praktykant", "Specjalista", "Dyrektor"] };
export const POZ_AWANS = [16, 32];
const hh = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rnd = (s, i, a, b) => a + (hh(s + i) % (b - a + 1));
const SKIN = ["#F1C9A0", "#DDAE82", "#B88458"], HAIR = ["#2B2118", "#5E3B1E", "#C6A04A", "#8A8A8A", "#161616", "#9A4A2A"];
/* cechy bazowe: [kondycja, sila, wytrzymalosc, technika, zimna krew, szybkosc] */
export const SC = ["kon", "sil", "wyt", "tec", "zim", "szy"], SCN = { kon: "Kondycja", sil: "Siła", wyt: "Wytrzym.", tec: "Technika", zim: "Zimna krew", szy: "Szybkość" };
const BT = { ele: [0, -2, -2, 6, 2, 4], sw: [-2, -3, 0, 6, 4, 3], zie: [6, 6, 3, -5, 0, -6], wys: [-2, 2, -3, 0, 0, 8], hyd: [3, 0, 2, 3, 3, 0], spa: [0, 5, 0, 4, -3, 1], bet: [4, 3, 7, -5, 0, -6], dre: [2, 3, 3, 0, 3, -3], mon: [1, 3, 2, 0, 0, 1], biu: [2, -3, 0, 3, 5, 0] };
/* krzywe doswiadczenia: s szybka, m srednia, w wolna, z bardzo wolna */
export const xpDo = (l, g = "m") => { const n = l * l * l; return Math.floor(g === "s" ? 0.8 * n : g === "w" ? 1.2 * n - 15 * l * l + 100 * l - 140 : g === "z" ? 1.25 * n : n); };
/* wynik EV po pokonaniu: cecha wg specjalizacji */
const EVY = { ele: "tec", sw: "zim", zie: "kon", wys: "szy", hyd: "kon", spa: "sil", bet: "wyt", dre: "wyt", mon: "sil", biu: "zim" };
/* kazdy pracownik: id, imie, fach (opis), specjalizacja glowna, druga, szansa zatrudnienia, gdzie spotkac */
const mk = (id, n, fach, t, t2, rate, pula) => { const b = BT[t], c = t2 ? BT[t2] : b, w = t2 ? 0.65 : 1; return { id, n, fach, t, t2: t2 || null, rate, pula, sk: SKIN[hh(id) % 3], hr: HAIR[hh(id + "h") % 6], st: SC.map((_, i) => 44 + rnd(id, "b" + i, -6, 8) + Math.round(b[i] * w + c[i] * (1 - w))), bz: hh(id + "z") % 3 === 0, oc: hh(id + "o") % 5 === 0, kask: ["#FFC21E", "#F28A1E", "#F4F6FA", "#4AA3F0"][hh(id + "c") % 4], xg: ["s", "m", "m", "w", "z"][hh(id + "x") % 5], bx: rate ? 70 + hh(id + "e") % 80 : 55 + hh(id + "e") % 40, ev: EVY[t], ab: UPOOL[t] }; };
/* umiejetnosci: kazdy gatunek ma dwie mozliwe, pracownik dostaje jedna */
export const UM = {
  kask: ["Kask", "Nie dostaje trafień krytycznych."], uziemienie: ["Uziemienie", "Odporny na ruchy z prądem."], kawa: ["Kawa na stałe", "Co turę odzyskuje 1/16 kondycji."], strach: ["Strach przed kierownikiem", "Po wejściu obniża Siłę przeciwnika."],
  doswiadczony: ["Stary wyga", "Zdobywa o 20% więcej PD."], pedant: ["Pedant", "Ruchy trafiają częściej."], zwyz: ["Zwyżka", "Odporny na ruchy z ziemią."], twardziel: ["Twardziel", "Nie da się go uśpić."],
  zelazny: ["Żelazny żołądek", "Odporny na niestrawność."], bhp: ["Instruktor BHP", "Dostaje o 10% mniej obrażeń."], szybkie: ["Szybkie ręce", "Szybkość x1,25."], tytan: ["Silny jak koń", "Siła x1,2."], kombinator: ["Kombinator", "Technika x1,2."]
};
const UPOOL = { ele: ["uziemienie", "kombinator"], sw: ["pedant", "kombinator"], zie: ["tytan", "twardziel"], wys: ["zwyz", "szybkie"], hyd: ["zelazny", "kawa"], spa: ["tytan", "bhp"], bet: ["bhp", "twardziel"], dre: ["kawa", "zelazny"], mon: ["kask", "tytan"], biu: ["strach", "doswiadczony"] };
export const JEDZ = ["hotdog", "panini", "pizza", "kebab", "mcd", "kfc"];
export const KADRA = [
  mk("mateusz", "Mateusz P.", "Elektryk WN", "ele", "wys", 0.8, "droga"), mk("kamil", "Kamil K.", "Elektromonter", "ele", "mon", 0.7, "las"), mk("karolc", "Karol C.", "Automatyk", "biu", "ele", 0.6, "jask"), mk("kacper", "Kacper N.", "Monter światłowodów", "sw", null, 0.8, "droga"),
  mk("jakubd", "Jakub D.", "Spawacz światłowodów", "sw", "spa", 0.7, "las"), mk("jaroslaw", "Jarosław L.", "Technik sieci", "sw", "biu", 0.5, "jask"), mk("andrzej", "Andrzej M.", "Słupowy", "wys", "ele", 0.7, "droga"), mk("patryk", "Patryk K.", "Dekarz", "wys", "dre", 0.7, "las"),
  mk("krzysztof", "Krzysztof A.", "Operator koparki", "zie", null, 0.8, "droga"), mk("michal", "Michał M.", "Łopatowy", "zie", null, 0.7, "las"), mk("sebastian", "Sebastian T.", "Koparko-ładowarka", "zie", "mon", 0.6, "jask"), mk("maciej", "Maciej W.", "Hydraulik", "hyd", "zie", 0.7, "droga"),
  mk("gurami", "Gurami J.", "Spawacz", "spa", "mon", 0.6, "jask"), mk("stanislaw", "Stanisław K.", "Cieśla szalunkowy", "dre", "bet", 0.7, "las"), mk("piotrr", "Piotr R.", "Betoniarz", "bet", "zie", 0.8, "droga"), mk("piotrw", "Piotr W.", "Monter konstrukcji", "mon", "wys", 0.7, "las"),
  mk("rafal", "Rafał R.", "Informatyk", "biu", "sw", 0.7, "jask"), mk("jakubo", "Jakub O.", "Kosztorysant", "biu", null, 0.8, "droga"), mk("bartosz", "Bartosz A.", "Kierownik robót", "biu", "mon", 0.6, "las"), mk("ruslan", "Rusłan", "Operator żurawia", "mon", "wys", 0.5, "jask"), mk("karolk", "Karol K.", "Monter rusztowań", "wys", "mon", 0.6, "droga")
];
/* ludzie z innych firm: pracownicy rekruterow; nie da sie ich zatrudnic */
const OBCE = [["marian", "Marian L.", "Monter", "mon"], ["zenon", "Zenon K.", "Koparkowy", "zie"], ["mirek", "Mirek Z.", "Elektryk", "ele"], ["henryk", "Henryk W.", "Księgowy", "biu"], ["edward", "Edward P.", "Monter światłowodów", "sw"], ["stefan", "Stefan G.", "Łopatowy", "zie"], ["waldemar", "Waldemar T.", "Monter stali", "mon", "wys"], ["zbigniew", "Zbigniew R.", "Elektryk WN", "ele", "wys"], ["jozef", "Józef B.", "Kierownik", "biu"], ["roman", "Roman H.", "Spawacz światłowodów", "sw", "spa"], ["tadeusz", "Tadeusz M.", "Dekarz", "wys", "dre"], ["leszek", "Leszek C.", "Elektromonter", "ele", "mon"], ["bogdan", "Bogdan F.", "Hydraulik", "hyd"], ["janusz", "Janusz D.", "Informatyk", "biu", "sw"], ["ryszard", "Ryszard S.", "Technik sieci", "sw"], ["mariusz", "Mariusz O.", "Betoniarz", "bet"], ["czeslaw", "Czesław N.", "Elektryk", "ele"], ["artur", "Artur Ł.", "Operator koparki", "zie"], ["wieslaw", "Wiesław J.", "Słupowy", "wys", "ele"], ["grzegorz", "Grzegorz Z.", "Automatyk", "biu", "ele"],
  ["dariusz", "Dariusz K.", "Hydraulik", "hyd"], ["kazimierz", "Kazimierz P.", "Spawacz", "spa", "mon"], ["lech", "Lech M.", "Cieśla", "dre"], ["oskar", "Oskar B.", "Betoniarz", "bet"], ["wojtek", "Wojtek S.", "Dekarz", "wys", "dre"], ["emil", "Emil G.", "Hydraulik", "hyd", "zie"], ["konrad", "Konrad Y.", "Spawacz", "spa", "sw"], ["witold", "Witold H.", "Zbrojarz", "bet", "mon"]];
export const OBCY = OBCE.map(([id, n, f, t, t2]) => ({ ...mk(id, n, f, t, t2, 0, ""), obcy: 1 }));
export const GAT = Object.fromEntries(KADRA.concat(OBCY).map((g) => [g.id, g]));
/* charaktery: +10% do jednej cechy, -10% do drugiej (kolejnosc: sil wyt tec zim szy) */
export const NAT5 = ["sil", "wyt", "tec", "zim", "szy"];
export const NATN = [["Zwyczajny", "Harujący", "Siłacz", "Zadziora", "Powolny"], ["Ostrożny", "Solidny", "Pewny siebie", "Cierpliwy", "Stateczny"], ["Pomysłowy", "Kombinator", "Rzetelny", "Dziwak", "Dokładny"], ["Spokojny", "Flegmatyk", "Opanowany", "Zrównoważony", "Zamyślony"], ["Raźny", "Wyrywny", "Żwawy", "Nerwus", "Przeciętny"]];
export const natNaz = (n) => NATN[Math.floor(n / 5)][n % 5];
export const natOpis = (n) => { const u = Math.floor(n / 5), d = n % 5; return u === d ? "bez zmian" : `+${SCN[NAT5[u]].slice(0, 4)} -${SCN[NAT5[d]].slice(0, 4)}`; };
/* uzupelnia stare zapisy: IV, EV, charakter */
export const uzup = (m) => { const G = GAT[m.id]; if (!m.iv) { m.iv = SC.map((_, i) => hh(m.id + "iv" + i + (m.aw || 0)) % 32); m.ev = [0, 0, 0, 0, 0, 0]; m.nat = hh(m.id + "nat") % 25; } if (!m.ev) m.ev = [0, 0, 0, 0, 0, 0]; if (m.nat === undefined) m.nat = 0; if (!m.ab && G) m.ab = G.ab[hh(m.id + "ab") % 2]; if (m.item === undefined) m.item = null; if (G && m.xp < xpDo(m.lvl, G.xg)) m.xp = xpDo(m.lvl, G.xg); return m; };
/* statystyki na poziomie L: wzor z gier z serii (IV 0-31, EV do 252, charakter +-10%); awans podnosi baze o 12% */
export const staty = (m) => { const g = GAT[m.id], k = 1 + 0.12 * (m.aw || 0); uzup(m); const u = Math.floor(m.nat / 5), d = m.nat % 5, o = {};
  SC.forEach((c, i) => { const b = Math.round(g.st[i] * k), base = Math.floor(((2 * b + m.iv[i] + Math.floor(m.ev[i] / 4)) * m.lvl) / 100); if (i === 0) o[c] = base + m.lvl + 10; else o[c] = Math.floor((base + 5) * (u === d ? 1 : NAT5[u] === c ? 1.1 : NAT5[d] === c ? 0.9 : 1)); });
  return o; };
export const tytul = (m) => AWANS[GAT[m.id].t][m.aw || 0];
/* firmy z silowniami: nazwa, kolor, szef, typy druzyny, poziomy */
export const FIRMY = [
  { id: "loadme", n: "Loadme", c: "#7A3FC4", szef: "Wiktor L.", pop: "Loadme Group", t: ["biu", "sw", "hyd"], lv: 8, kasa: 1200, tekst: "W Loadme liczy się tabela, a nie ludzie. Zobaczymy, kto komu wystawi fakturę!" },
  { id: "gta", n: "GTA", c: "#2F9E5B", szef: "Zygmunt G.", pop: "GTA", t: ["zie", "bet", "mon"], lv: 12, kasa: 1800, tekst: "GTA stoi na solidnym fundamencie. Twoja ekipa pójdzie na dno razem z moimi rowami!" },
  { id: "hawe", n: "Hawe", c: "#0F7F8C", szef: "Halina W.", pop: "Hawe", t: ["sw", "ele", "wys"], lv: 16, kasa: 2400, tekst: "Hawe nie traci sygnału. Ty za chwilę stracisz pracowników!" },
  { id: "maxto", n: "MAXTO", c: "#E8833A", szef: "Maksymilian T.", pop: "MAXTO", t: ["mon", "wys", "spa"], lv: 20, kasa: 3200, tekst: "MAXTO montuje wszystko, także porażki. Zaczynajmy!" },
  { id: "itp", n: "IT Partners", c: "#2F6FED", szef: "Ireneusz T.", pop: "IT Partners", t: ["biu", "ele", "dre"], lv: 24, kasa: 4200, tekst: "IT Partners ma system na wszystko. Na Ciebie też!" },
  { id: "elektroteam", n: "Elektroteam", c: "#E5B520", szef: "Elżbieta T.", pop: "Elektroteam", t: ["ele", "sw", "spa", "hyd"], lv: 28, kasa: 6000, tekst: "Elektroteam, ostatnia przeszkoda. Zobaczmy, czy masz iskrę!" }
];
/* przedmioty: nazwa, cena, opis, efekt */
export const PRZ = {
  umowa: ["Umowa 25 zł/h", 200, "Podstawowa stawka. Do zatrudniania wolnych pracowników.", { ball: 1 }], premium: ["Umowa 30 zł/h", 600, "Lepsza stawka: łatwiej przekonać kandydata (x1,5).", { ball: 1.5 }],
  u35: ["Umowa 35 zł/h", 1100, "Dobra stawka z premią (x2).", { ball: 2 }], szybka: ["Umowa na start", 400, "Działa x4, ale tylko w pierwszej turze walki.", { ball: 1, first: 4 }], b2b: ["Kontrakt B2B 45 zł/h", 2400, "Najlepsza stawka (x3).", { ball: 3 }], udzialy: ["Udziały w firmie", 0, "Pracownik podpisze na pewno.", { ball: 255 }],
  premia: ["Premia", 250, "Obiecaj premię wolnemu pracownikowi w walce: chętniej podpisze umowę (x1,5 szansy). Raz na walkę.", { bait: 1.5 }],
  hotdog: ["Hot-dog z Żabki", 40, "Leczy 20 kondycji.", { heal: 20 }], panini: ["Panini z Żabki", 70, "Leczy 35 kondycji.", { heal: 35 }], pizza: ["Pizza z Żabki", 110, "Leczy 55 kondycji.", { heal: 55 }], kebab: ["Kebab", 160, "Leczy 80 kondycji.", { heal: 80 }], mcd: ["Zestaw z McDonald's", 240, "Leczy 120 kondycji.", { heal: 120 }], kfc: ["Bucket z KFC", 330, "Leczy 170 kondycji.", { heal: 170 }], urlop: ["Urlop", 800, "Pełna regeneracja kondycji.", { heal: 9999 }], l4: ["Zwolnienie L4", 600, "Przywraca nieprzytomnego pracownika.", { revive: 0.5 }],
  cola: ["Cola", 50, "Leczy 15 kondycji i budzi. Pij w walce lub poza nią.", { heal: 15, cure: ["sen"] }], dzik: ["Dzik", 80, "Energetyk: Szybkość +1 w walce.", { buff: [["szy", 1]] }], monster: ["Monster", 110, "Energetyk: Siła +1 i Szybkość +1 w walce.", { buff: [["sil", 1], ["szy", 1]] }],
  papieros: ["Papierosy", 30, "Przerwa na fajkę: leczy mdłości i budzi, ale kosztuje 6 kondycji.", { cure: ["wym", "sen"], dmg: 6 }], snus: ["Snus", 40, "Siła +1, ale Zimna krew -1 w walce. Kosztuje 4 kondycji.", { buff: [["sil", 1], ["zim", -1]], dmg: 4 }], jednorazowka: ["Jednorazówka", 60, "Technika +1 i Szybkość +1 w walce, ale kosztuje 5 kondycji.", { buff: [["tec", 1], ["szy", 1]], dmg: 5 }],
  tabletka: ["Tabletka na żołądek", 150, "Leczy niestrawność i mdłości.", { cure: ["nie", "wym"] }], podpis: ["Podpis kierownika", 250, "Leczy zatwierdzenie.", { cure: ["zat"] }], mocna: ["Mocna kawa", 200, "Budzi ze snu.", { cure: ["sen"] }], masc: ["Maść na rączkę", 200, "Leczy rączkę.", { cure: ["rak"] }], apteczka: ["Apteczka", 500, "Leczy każdy status.", { cure: ["sen", "zat", "nie", "rak", "wym"] }],
  kurs: ["Kurs uprawnień", 1800, "Awans pracownika o jeden szczebel (od poziomu 8 do pierwszego, od 20 do drugiego).", { evo: 1 }],
  termos: ["Termos", 700, "Trzymany: co turę leczy 1/16 kondycji.", { hold: 1 }], rekawice: ["Rękawice robocze", 900, "Trzymane: ruchy fizyczne +10%.", { hold: 1 }], okulary: ["Okulary ochronne", 900, "Trzymane: ruchy techniczne +10%.", { hold: 1 }], szczkask: ["Szczęśliwy kask", 1000, "Trzymany: większa szansa na krytyk.", { hold: 1 }],
  pas: ["Pas z narzędziami", 1200, "Trzymany: ruchy własnej specjalizacji +20%.", { hold: 1 }], baton: ["Baton energetyczny", 500, "Trzymany: raz leczy 30 kondycji, gdy zostanie poniżej połowy.", { hold: 1 }], karta: ["Karta premiowa", 1500, "Trzymana: pracownik zdobywa o 50% więcej PD.", { hold: 1 }],
  wiertarka_q: ["Zgubiona wiertarka", 0, "Wiertarka Heńka z magazynu.", { klucz: 1 }], kask_q: ["Kask Ireny", 0, "Kask z kanałów, Irena go szuka.", { klucz: 1 }]
};
export const SKLEP1 = ["umowa", "premia", "hotdog", "panini", "cola", "dzik", "tabletka", "podpis"], SKLEP2 = ["umowa", "premia", "premium", "u35", "szybka", "b2b", "pizza", "kebab", "mcd", "kfc", "monster", "dzik", "cola", "papieros", "snus", "jednorazowka", "urlop", "l4", "tabletka", "podpis", "mocna", "masc", "apteczka", "kurs", "termos", "rekawice", "okulary", "szczkask", "pas", "baton", "karta"];
export const ZADANIA = {
  start: ["Zatrudnij ich wszystkich", "Zatrudnij wszystkich 21 pracowników. Dawid G. czeka w biurze."],
  wiertarka: ["Zgubiona wiertarka", "Heniek z hurtowni zgubił wiertarkę gdzieś na Drodze 1."],
  kask: ["Kask dla Ireny", "Irena z lasu zgubiła kask w kanałach."],
  firmy: ["Pokonaj sześć firm", "Wygraj walkę z szefami: Loadme, GTA, Hawe, MAXTO, IT Partners i Elektroteam."]
};

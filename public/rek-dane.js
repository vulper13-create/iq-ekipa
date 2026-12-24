// Rekruter: dane gry. Typy, ataki, pracownicy, firmy, przedmioty, zadania.
export const TYPY = [["ele", "Elektryka", "#F2B544"], ["sw", "Światłowód", "#3FB6C9"], ["zie", "Ziemia", "#B07A3F"], ["mon", "Montaż", "#4A7FD8"], ["biu", "Biuro", "#B0B7C6"]];
export const TI = Object.fromEntries(TYPY.map((t, i) => [t[0], i]));
/* kazdy typ bije nastepny w kolejce: Elektryka > Swiatlowod > Ziemia > Montaz > Biuro > Elektryka */
export const mnoz = (a, d) => { const x = TI[a], y = TI[d]; if (y === (x + 1) % 5) return 2; if (x === (y + 1) % 5) return 0.5; return 1; };
/* ataki: nazwa, typ, moc, celnosc, PP, efekt */
export const RUCH = {
  wiertarka: ["Rzut wiertarką", "mon", 40, 100, 25], wkretak: ["Atak wkrętakiem", "ele", 35, 100, 30], lopata: ["Zamach łopatą", "zie", 45, 95, 20], mlotek: ["Cios młotkiem", "mon", 55, 90, 15],
  kabel: ["Bat z kabla", "sw", 40, 100, 25], zgrzew: ["Zgrzew światłowodu", "sw", 60, 90, 15], prad: ["Porażenie", "ele", 65, 90, 15], zasyp: ["Zasyp ziemią", "zie", 30, 100, 30],
  tasma: ["Rzut taśmą miernicza", "mon", 25, 100, 35], papier: ["Stos papierów", "biu", 35, 100, 30], mail: ["Ostry mail", "biu", 50, 95, 20], faktura: ["Faktura-bomba", "biu", 70, 85, 10],
  kawa: ["Kawa na ławę", "biu", 0, 100, 5, "lecz"], motywacja: ["Motywacja", "biu", 0, 100, 10, "atk"], pogadanka: ["Pogadanka BHP", "biu", 0, 100, 15, "def"],
  kopanie: ["Kopanie rowu", "zie", 55, 95, 15], zwarcie: ["Zwarcie", "ele", 80, 80, 8], laser: ["Błysk lasera", "sw", 50, 100, 20], beton: ["Beton w twarz", "zie", 70, 85, 10], drabina: ["Zrzut drabiny", "mon", 75, 85, 10], strajk: ["Strajk włoski", "biu", 40, 100, 20]
};
/* czego uczy sie pracownik danego typu na kolejnych poziomach */
export const UCZY = {
  ele: [[1, "wkretak"], [1, "tasma"], [7, "motywacja"], [12, "prad"], [20, "pogadanka"], [28, "zwarcie"]],
  sw: [[1, "kabel"], [1, "tasma"], [7, "motywacja"], [12, "laser"], [18, "zgrzew"], [26, "pogadanka"]],
  zie: [[1, "lopata"], [1, "zasyp"], [7, "motywacja"], [12, "kopanie"], [20, "beton"], [28, "mlotek"]],
  mon: [[1, "wiertarka"], [1, "tasma"], [7, "motywacja"], [12, "mlotek"], [20, "drabina"], [26, "wkretak"]],
  biu: [[1, "papier"], [1, "pogadanka"], [7, "mail"], [12, "kawa"], [18, "strajk"], [26, "faktura"]]
};
export const AWANS = { ele: ["Elektryk", "Starszy elektryk", "Mistrz elektryk"], sw: ["Spawacz światłowodów", "Starszy spawacz", "Mistrz sieci"], zie: ["Kopacz", "Operator koparki", "Brygadzista ziemny"], mon: ["Monter", "Starszy monter", "Kierownik montażu"], biu: ["Praktykant", "Specjalista", "Dyrektor"] };
export const POZ_AWANS = [16, 32];
const hh = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rnd = (s, i, a, b) => a + (hh(s + i) % (b - a + 1));
const SKIN = ["#F1C9A0", "#DDAE82", "#B88458"], HAIR = ["#2B2118", "#5E3B1E", "#C6A04A", "#8A8A8A", "#161616", "#9A4A2A"];
/* gatunek: cechy bazowe zaleza od nazwy, ale typ dorzuca swoje akcenty. Doswiadczenie = obrona, Kondycja = zdrowie */
const BASE = { ele: [0, 2, -3, 6], sw: [-2, 0, 4, 2], zie: [6, 4, 2, -6], mon: [3, 3, 0, 0], biu: [2, -3, 5, -2] };
const mk = (id, n, t, rate, pula) => { const b = BASE[t]; return { id, n, t, rate, pula, sk: SKIN[hh(id) % 3], hr: HAIR[hh(id + "h") % 6], st: [rnd(id, "k", 40, 52) + b[0], rnd(id, "p", 38, 50) + b[1], rnd(id, "d", 36, 48) + b[2], rnd(id, "s", 36, 50) + b[3]], bz: hh(id + "z") % 3 === 0, oc: hh(id + "o") % 5 === 0, kask: ["#FFC21E", "#F28A1E", "#F4F6FA", "#4AA3F0"][hh(id + "c") % 4] }; };
/* stat: [kondycja, pracowitosc, doswiadczenie, szybkosc] */
export const KADRA = [
  mk("mateusz", "Mateusz P.", "ele", 0.8, "droga"), mk("kamil", "Kamil K.", "ele", 0.7, "las"), mk("karolc", "Karol C.", "ele", 0.6, "jask"), mk("kacper", "Kacper N.", "ele", 0.8, "droga"),
  mk("jakubd", "Jakub D.", "sw", 0.7, "las"), mk("jaroslaw", "Jarosław L.", "sw", 0.5, "jask"), mk("andrzej", "Andrzej M.", "sw", 0.7, "droga"), mk("patryk", "Patryk K.", "sw", 0.7, "las"),
  mk("krzysztof", "Krzysztof A.", "zie", 0.8, "droga"), mk("michal", "Michał M.", "zie", 0.7, "las"), mk("sebastian", "Sebastian T.", "zie", 0.6, "jask"), mk("maciej", "Maciej W.", "zie", 0.7, "droga"),
  mk("gurami", "Gurami J.", "mon", 0.6, "jask"), mk("stanislaw", "Stanisław K.", "mon", 0.7, "las"), mk("piotrr", "Piotr R.", "mon", 0.8, "droga"), mk("piotrw", "Piotr W.", "mon", 0.7, "las"),
  mk("rafal", "Rafał R.", "biu", 0.7, "jask"), mk("jakubo", "Jakub O.", "biu", 0.8, "droga"), mk("bartosz", "Bartosz A.", "biu", 0.6, "las"), mk("ruslan", "Rusłan", "biu", 0.5, "jask")
];
/* ludzie z innych firm: pracownicy rekruterow; nie da sie ich zatrudnic */
const OBCE = [["marian", "Marian L.", "mon"], ["zenon", "Zenon K.", "zie"], ["mirek", "Mirek Z.", "ele"], ["henryk", "Henryk W.", "biu"], ["edward", "Edward P.", "sw"], ["stefan", "Stefan G.", "zie"], ["waldemar", "Waldemar T.", "mon"], ["zbigniew", "Zbigniew R.", "ele"], ["jozef", "Józef B.", "biu"], ["roman", "Roman H.", "sw"], ["tadeusz", "Tadeusz M.", "mon"], ["leszek", "Leszek C.", "ele"], ["bogdan", "Bogdan F.", "zie"], ["janusz", "Janusz D.", "biu"], ["ryszard", "Ryszard S.", "sw"], ["mariusz", "Mariusz O.", "mon"], ["czeslaw", "Czesław N.", "ele"], ["artur", "Artur Ł.", "zie"], ["wieslaw", "Wiesław J.", "sw"], ["grzegorz", "Grzegorz Z.", "biu"]];
export const OBCY = OBCE.map(([id, n, t]) => ({ ...mk(id, n, t, 0, ""), obcy: 1 }));
export const GAT = Object.fromEntries(KADRA.concat(OBCY).map((g) => [g.id, g]));
/* statystyki na poziomie L: wzor z klasycznych RPG, awans podnosi wszystko o 20% */
export const staty = (m) => { const g = GAT[m.id], k = 1 + 0.2 * (m.aw || 0), f = (b) => Math.floor(((b * 2 * m.lvl) / 100 + 5) * k); return { kon: Math.floor(((g.st[0] * 2 * m.lvl) / 100 + m.lvl + 10) * k), pra: f(g.st[1]), dos: f(g.st[2]), szy: f(g.st[3]) }; };
export const tytul = (m) => AWANS[GAT[m.id].t][m.aw || 0];
export const xpDo = (l) => l * l * l;
/* firmy z silowniami: nazwa, kolor, szef, typy druzyny, poziomy */
export const FIRMY = [
  { id: "loadme", n: "Loadme", c: "#7A3FC4", szef: "Wiktor L.", pop: "Loadme Group", t: ["biu", "sw"], lv: 8, kasa: 1200, tekst: "W Loadme liczy się tabela, a nie ludzie. Zobaczymy, kto komu wystawi fakturę!" },
  { id: "gta", n: "GTA", c: "#2F9E5B", szef: "Zygmunt G.", pop: "GTA", t: ["zie", "mon"], lv: 12, kasa: 1800, tekst: "GTA stoi na solidnym fundamencie. Twoja ekipa pójdzie na dno razem z moimi rowami!" },
  { id: "hawe", n: "Hawe", c: "#0F7F8C", szef: "Halina W.", pop: "Hawe", t: ["sw", "ele"], lv: 16, kasa: 2400, tekst: "Hawe nie traci sygnału. Ty za chwilę stracisz pracowników!" },
  { id: "maxto", n: "MAXTO", c: "#E8833A", szef: "Maksymilian T.", pop: "MAXTO", t: ["mon", "zie"], lv: 20, kasa: 3200, tekst: "MAXTO montuje wszystko, także porażki. Zaczynajmy!" },
  { id: "itp", n: "IT Partners", c: "#2F6FED", szef: "Ireneusz T.", pop: "IT Partners", t: ["biu", "ele"], lv: 24, kasa: 4200, tekst: "IT Partners ma system na wszystko. Na Ciebie też!" },
  { id: "elektroteam", n: "Elektroteam", c: "#E5B520", szef: "Elżbieta T.", pop: "Elektroteam", t: ["ele", "sw"], lv: 28, kasa: 6000, tekst: "Elektroteam, ostatnia przeszkoda. Zobaczmy, czy masz iskrę!" }
];
/* przedmioty: nazwa, cena, opis, efekt */
export const PRZ = {
  umowa: ["Umowa", 200, "Do zatrudniania wolnych pracowników.", { ball: 1 }], premium: ["Umowa Premium", 600, "Lepsza umowa: łatwiej przekonać kandydata.", { ball: 1.7 }],
  kawa: ["Kawa", 100, "Leczy 25 kondycji.", { heal: 25 }], obiad: ["Obiad", 300, "Leczy 70 kondycji.", { heal: 70 }], urlop: ["Urlop", 800, "Pełna regeneracja kondycji.", { heal: 9999 }], l4: ["Zwolnienie L4", 600, "Przywraca nieprzytomnego pracownika.", { revive: 0.5 }],
  wiertarka_q: ["Zgubiona wiertarka", 0, "Wiertarka Heńka z magazynu.", { klucz: 1 }], kask_q: ["Kask Ireny", 0, "Kask z kanałów, Irena go szuka.", { klucz: 1 }]
};
export const SKLEP1 = ["umowa", "kawa", "obiad"], SKLEP2 = ["umowa", "premium", "kawa", "obiad", "urlop", "l4"];
export const ZADANIA = {
  start: ["Zatrudnij ich wszystkich", "Zatrudnij wszystkich 20 pracowników. Tymoteusz D. czeka w biurze."],
  wiertarka: ["Zgubiona wiertarka", "Heniek z hurtowni zgubił wiertarkę gdzieś na Drodze 1."],
  kask: ["Kask dla Ireny", "Irena z lasu zgubiła kask w kanałach."],
  firmy: ["Pokonaj sześć firm", "Wygraj walkę z szefami: Loadme, GTA, Hawe, MAXTO, IT Partners i Elektroteam."]
};

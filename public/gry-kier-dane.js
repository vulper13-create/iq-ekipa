// An Intern: kto szuka, bossowie, filmiki i poziomy. Tu najlatwiej zmienic trudnosc.
/* wyk: ile sekund musi patrzec, zeby zlapac, r: zasieg wzroku, h: pol kata pola widzenia, v: predkosc, f: jak czesto idzie w strone gracza, c: kolor pola, b/l/k: stroj, nogawki, kask */
export const TYP = {
  rob: { wyk: 2.2, n: "Robotnik", d: "Chodzi po budowie i zwyczajnie patrzy.", r: 9, h: 0.5, v: 3.4, f: 0.2, c: "#F2A900", b: "#5B7FB5", l: "#33415C", k: "#5B9BD8" },
  mob: { wyk: 1.8, n: "Biuro, szybki", d: "Szybko się przemieszcza.", r: 8.5, h: 0.5, v: 6.4, f: 0.3, c: "#F0601E", b: "#2F4C82", l: "#2B3448", k: "#FFFFFF" },
  oko: { wyk: 2, n: "Biuro, sokole oko", d: "Widzi szerzej i dalej niż inni.", r: 14.5, h: 0.62, v: 3.4, f: 0.3, c: "#8B4DFF", b: "#2F4C82", l: "#2B3448", k: "#FFFFFF" },
  mat: { wyk: 1.4, n: "Biuro, najgroźniejszy", d: "Szybki, widzi daleko i często idzie prosto do Ciebie.", r: 13, h: 0.6, v: 5.2, f: 0.65, c: "#D9262B", b: "#26324A", l: "#1E2636", k: "#FFFFFF" },
  tym: { wyk: 1.7, n: "Boss", d: "Kto jest blisko niego, widzi dalej i chodzi szybciej.", r: 10, h: 0.55, v: 3.6, f: 0.45, c: "#D9327A", b: "#3A2440", l: "#241A2B", k: "#F7BE3B", aura: 13 },
  daw: { wyk: 1.7, n: "Boss", d: "Steruje dronem, a kamery obok niego widzą dalej i śledzą.", r: 9, h: 0.5, v: 3.6, f: 0.35, c: "#0E8F9C", b: "#1F4E5C", l: "#17323B", k: "#F7BE3B", aura: 16 },
  dron: { wyk: 1.8, n: "Dron Dawida", d: "Lata nad ścianami.", r: 4.6, h: Math.PI, v: 5.4, f: 0.6, c: "#1C86D8", fly: 1 },
  kam: { n: "Kamera", d: "Stoi i kręci się w kółko. Nie zabiera życia, ale woła ludzi.", r: 11, h: 0.32, v: 0, f: 0, c: "#00A9BD" }
};
export const BIURO = { mat: ["Mateusz P."], oko: ["Jakub D.", "Andrzej M."], mob: ["Karol C.", "Kamil K."], tym: ["Tymoteusz D."], daw: ["Dawid G."] };
/* poziom to jedna zmiana: 5 minut. w: kto i w ktorej sekundzie wchodzi; boss wchodzi na ostatnia minute */
export const ZMIANA = 300, BOSS = 235;
const BUD = [["w", "Wykopy"], ["b", "Blok w stanie surowym"], ["o", "Remont biura"], ["s", "Remont hali sklepowej"], ["f", "Remont fabryki"]];
export const level = (n) => {
  const q = BUD[(n - 1) % 5], w = [["rob", 0], ["rob", 0], ["rob", 25], ["mob", 60], ["rob", 95], ["oko", 130], ["mob", n > 1 ? 160 : 999], ["oko", n > 1 ? 185 : 999], ["mat", n > 1 ? 205 : 270]]; for (let i = 1; i < Math.min(5, n); i++) w.push(["rob", i * 45]);
  return { p: q[0], n: q[1] + (n > 5 ? " " + (1 + Math.floor((n - 1) / 5)) : ""), w: w.filter((e) => e[1] < 900).sort((a, b) => a[1] - b[1]), boss: Math.random() < 0.5 ? "tym" : "daw", kam: n === 1 ? 0 : Math.min(7, 2 + Math.floor(n / 2) + (n % 2 ? 0 : 1)), sp: 1 + Math.min(0.35, (n - 1) * 0.05) };
};
/* ile filmikow trzeba obejrzec do konca */
export const goal = (n) => Math.min(18, 8 + n);
/* dlugosc filmiku w sekundach: raz krotki, raz dlugi */
export const dlug = () => { const q = Math.random(); return Math.round(q < 0.4 ? 6 + Math.random() * 5 : q < 0.8 ? 11 + Math.random() * 7 : 19 + Math.random() * 11); };
/* postacie do wyboru: ten sam wzrost i te same mozliwosci; paski losuja sie przy kazdym wejsciu i nic nie zmieniaja w grze */
export const KTO = [
  { n: "Krzysztof A.", b: "#FF8A1F", l: "#3F5F8F", k: "#FFC928" },
  { n: "Rusłan", b: "#2FA35B", l: "#39445A", k: "#2F7FE0" }
];
export const CECHY = ["Refleks", "Szczęście", "Bateria", "Zasięg", "Skradanie", "Kawa we krwi", "Cierpliwość", "Podzielność uwagi"];
/* cechy postaci sa tylko dla zabawy i losuja sie przy kazdym wyborze postaci */
export const CECHY2 = ["Refleks", "Szczęście", "Bateria", "Zasięg", "Skradanie", "Kawa we krwi", "Cierpliwość", "Podzielność uwagi", "Znajomość TikToka", "Wymówki na zawołanie", "Odporność na szefa", "Drzemka na stojąco", "Udawanie pracy", "Wzrok sokoła", "Kciuk do scrollowania", "Ucho do plotek", "Poważna mina", "Nos do darmowej kawy", "Zasięg w piwnicy", "Wymyślanie powodów"];

/* komentarze, ktore ludzie czasem rzucaja w trakcie zmiany */
export const GADKI = {
  rob: ["Ale dziś zimno", "Kto zjadł moją kanapkę?", "Znowu ten sam kabel…", "Do przerwy jeszcze daleko", "Gdzie jest ten stażysta?", "Ktoś widział moją poziomicę?", "Ja tu tylko przechodzę"],
  mob: ["Biegnę, nie mam czasu!", "Spotkanie za minutę!", "Kto ma ładowarkę?", "Zaraz wracam, zaraz…"],
  oko: ["Coś mi się tu nie podoba", "Widzę wszystko", "Czy to nie telefon?", "Ktoś tu za cicho siedzi"],
  mat: ["Dziś nikt się nie wymiga", "Mam Cię na oku", "Raport sam się nie napisze", "Słyszałem coś…"],
  tym: ["Do roboty, nie do telefonu!", "Kto tu się obija?", "Premia nie spadnie z nieba", "Ruszamy, ruszamy!"],
  daw: ["Dron już leci", "Mam to na nagraniu", "Kamery widzą wszystko", "Zobaczymy, kto pracuje"]
};
export const GADKI_JA = ["Hi hi", "Ha ha", "Jeszcze jeden…", "Ten kot jest genialny", "Nic nie robię, naprawdę", "Jeszcze minutka", "Kto to wymyślił?", "To jest lepsze niż praca"];

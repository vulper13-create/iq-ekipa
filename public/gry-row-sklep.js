// Swiatlowod na wsi: sklepy, transport, ubrania, poziomy i dzielnice. Same dane, bez rysowania.
export const MAXLV = 15, XPZL = 0.1;
export const need = (l) => Math.round(80 * 1.35 ** (l - 1));
/* dzielnice: pasy mapy od dolu (start) do gory */
export const DIST = [{ n: "Dzielnica startowa", y0: 30, y1: 99, lv: 1 }, { n: "Dzielnica środkowa", y0: 14, y1: 29, lv: 4 }, { n: "Dzielnica północna", y0: 0, y1: 13, lv: 8 }];
export const distOf = (y) => DIST.findIndex((d) => y >= d.y0 && y <= d.y1);
/* transport: v = pola na sekunde, w = mnoznik pracy (ile sprzetu zabierzesz) */
export const TR = {
  noga: { n: "Pieszo", v: 0.8, w: 1, k: "foot", col: "#8A94A6" },
  hul: { n: "Hulajnoga", v: 1.4, w: 1, k: "bike", col: "#E5584B", p: 120, lv: 1, sh: "rowery" },
  rower: { n: "Rower miejski", v: 2, w: 1.02, k: "bike", col: "#2F6FED", p: 260, lv: 1, sh: "rowery" },
  rgor: { n: "Rower górski", v: 2.6, w: 1.04, k: "bike", col: "#12805A", p: 480, lv: 2, sh: "rowery" },
  ehul: { n: "Hulajnoga elektryczna", v: 3.3, w: 1, k: "bike", col: "#7C3AED", p: 750, lv: 3, sh: "emob" },
  erow: { n: "Rower elektryczny", v: 4, w: 1.04, k: "bike", col: "#0E7490", p: 1250, lv: 4, sh: "emob" },
  skut: { n: "Skuter", v: 4.9, w: 1.05, k: "moto", col: "#F2994A", p: 2000, lv: 5, sh: "skuter" },
  moto: { n: "Motocykl", v: 6.3, w: 1.05, k: "moto", col: "#C62F3A", p: 3600, lv: 6, sh: "skuter" },
  dacia: { n: "Dacia Dokker", v: 5.3, w: 1.1, k: "car", col: "#9AA6BD", p: 4200, lv: 7, sh: "dacia" },
  ford: { n: "Ford Transit Connect", v: 7.2, w: 1.18, k: "car", col: "#2F6FED", p: 8500, lv: 9, sh: "ford" },
  audi: { n: "Audi A6 Avant", v: 9.5, w: 1.26, k: "car", col: "#3B4252", p: 17000, lv: 11, sh: "audi" },
  bmw: { n: "BMW serii 5 Touring", v: 11.5, w: 1.35, k: "car", col: "#1E3A8A", p: 27000, lv: 13, sh: "bmw" },
};
/* ubrania: w = praca ogolnie, p = pola i lasy, b = przewierty */
export const OU = {
  zwykle: { n: "Zwykłe ubranie", w: 1 },
  kurtka: { n: "Kurtka robocza", w: 1.08, p: 180, lv: 1, sh: "odziez" },
  kombi: { n: "Kombinezon odblaskowy", w: 1.15, p: 420, lv: 2, sh: "odziez" },
  kalosze: { n: "Kalosze i ogrodniczki", w: 1.04, pl: 1.35, p: 380, lv: 2, sh: "odziez", d: "Szybciej na polach i w lesie" },
  przew: { n: "Strój przewiertowy", w: 1.1, b: 1.5, p: 1600, lv: 5, sh: "outdoor", d: "Szybciej przy przewiertach" },
  zima: { n: "Kombinezon zimowy PRO", w: 1.3, p: 3200, lv: 8, sh: "outdoor" },
};
export const KRETI = { n: "Kret do przewiertów", p: 1800, lv: 3, sh: "hurt" };
export const SHOPS = {
  baza: { n: "Baza", ic: "B", col: "#14213D", base: 1 },
  rowery: { n: "Rowery u Kuby", ic: "R", col: "#E5584B", d: "Hulajnogi i rowery" },
  emob: { n: "E-Mobilność", ic: "E", col: "#7C3AED", d: "Elektryczne hulajnogi i rowery" },
  skuter: { n: "Moto-Skuter", ic: "S", col: "#F2994A", d: "Skutery i motocykle" },
  dacia: { n: "Salon Dacia", ic: "D", col: "#9AA6BD", d: "Tanie, proste auta" },
  ford: { n: "Salon Ford", ic: "F", col: "#2F6FED", d: "Solidne auta dostawcze" },
  audi: { n: "Salon Audi", ic: "A", col: "#3B4252", d: "Szybkie auta premium" },
  bmw: { n: "Salon BMW", ic: "B", col: "#1E3A8A", d: "Najlepsze auta" },
  odziez: { n: "Odzież robocza", ic: "O", col: "#15935B", d: "Ubrania do pracy" },
  outdoor: { n: "Outdoor Pro", ic: "U", col: "#0E7490", d: "Stroje specjalistyczne" },
  hurt: { n: "Hurtownia", ic: "H", col: "#A86F3A", d: "Sprzęt budowlany" },
  magazyn: { n: "Magazyn", ic: "M", col: "#6B4A1E", d: "Tu leży kabel, rury i piasek", mag: 1 },
};
export const ORDER = ["baza", "rowery", "emob", "skuter", "dacia", "ford", "audi", "bmw", "odziez", "outdoor", "hurt", "magazyn"];
export const itemsOf = (sh) => [...Object.entries(TR).filter(([, v]) => v.sh === sh).map(([id, v]) => ({ ...v, id, k: "tr" })), ...Object.entries(OU).filter(([, v]) => v.sh === sh).map(([id, v]) => ({ ...v, id, k: "ou" })), ...(KRETI.sh === sh ? [{ ...KRETI, id: "kret", k: "kret" }] : [])];
/* co odblokowuje dany poziom (do okienka awansu) */
export const unlocks = (l) => { const o = []; Object.values(TR).forEach((v) => { if (v.lv === l && v.p) o.push(v.n); }); Object.values(OU).forEach((v) => { if (v.lv === l && v.p) o.push(v.n); }); if (KRETI.lv === l) o.push(KRETI.n); DIST.forEach((d) => { if (d.lv === l && l > 1) o.push(d.n); }); CREW.forEach(([lv], i) => { if (lv === l && i > 0) o.push(`Ekipa ${i + 1}`); }); return o; };
/* kolejne ekipy: poziom i cena */
export const CREW = [[1, 0], [2, 400], [4, 1100], [7, 2600], [10, 5200]];

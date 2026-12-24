// Rekruter: mapy swiata (znaki z LEG w rek-gfx.js), przedmioty, NPC, przejscia i pracownicy rekruterow.
import { FIRMY, OBCY } from "./rek-dane.js?v=189";
const mk = (w, h, c) => Array.from({ length: h }, () => Array(w).fill(c));
const Rc = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && g[j][i] !== undefined) g[j][i] = c; };
const Pc = (g, x, y, c) => { if (g[y] && g[y][x] !== undefined) g[y][x] = c; };
let sd = 5; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
const scat = (g, from, to, n) => { let t = 0; while (n > 0 && t++ < 4000) { const x = Math.floor(rn() * g[0].length), y = Math.floor(rn() * g.length); if (g[y][x] === from) { g[y][x] = to; n--; } } };
const SPR = { r: "b_h5", b: "b_h6", g: "b_h7", o: "b_h8", y: "b_hy", p: "b_hb" };
const dom = (g, x, y, w, roof, spr) => { Rc(g, x, y, w, 2, roof); for (let i = 0; i < w; i++) Pc(g, x + i, y + 2, i % 2 ? "n" : "m"); for (let i = 0; i < w; i++) Pc(g, x + i, y + 3, i === w >> 1 ? "D" : "m"); (g.deco = g.deco || []).push({ x, y, w, h: 4, s: spr || SPR[roof] }); return [x + (w >> 1), y + 3]; };
const room = (w, h, dx) => { const g = mk(w, h, "F"); Rc(g, 0, 0, w, 2, "X"); Rc(g, 0, 0, 1, h, "X"); Rc(g, w - 1, 0, 1, h, "X"); Rc(g, 0, h - 1, w, 1, "X"); [].concat(dx).forEach((x) => Pc(g, x, h - 1, "E")); return g; };
const rows = (g) => g.map((r) => r.join(""));
const frame = (g, gap) => { const w = g[0].length, h = g.length; Rc(g, 0, 0, w, 2, "T"); Rc(g, 0, h - 2, w, 2, "T"); Rc(g, 0, 0, 2, h, "T"); Rc(g, w - 2, 0, 2, h, "T"); (gap || []).forEach(([x, y]) => Pc(g, x, y, "_")); };
const hs = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
/* druzyny rekruterow: pracownicy innych firm */
const team = (typy, ...lv) => { const L = OBCY.filter((o) => typy.includes(o.t)).sort((a, b) => (hs(a.id + typy.join()) % 97) - (hs(b.id + typy.join()) % 97)); return lv.map((l, i) => [L[i % L.length].id, l]); };
export const TYPN = {}; 
const M = {};
/* ---- Biuro IQ ---- */
{ const g = room(12, 10, [5, 6]); [1, 2, 9, 10].forEach((x) => Pc(g, x, 1, "s")); Pc(g, 4, 1, "Q"); Pc(g, 7, 1, "Q"); Pc(g, 1, 3, "P"); Pc(g, 10, 3, "P"); Pc(g, 1, 7, "P"); Pc(g, 10, 7, "P"); Rc(g, 4, 3, 3, 2, "u"); Rc(g, 4, 6, 3, 1, "t"); Rc(g, 8, 4, 2, 1, "t");
  M.biuro = { n: "Biuro IQ", w: 12, h: 10, g: rows(g), npc: [
    { id: "tym", x: 5, y: 3, d: 0, look: "tym" }, { id: "dawid", x: 9, y: 5, d: 2, look: "kasjer", say: ["Dawid G.: Tymoteusz mówi, że tylko Ty możesz nas uratować. Zatrudnij wszystkich, a my zajmiemy się papierami!"] },
    { id: "t0", x: 4, y: 6, obj: "teczka", hid: "start" }, { id: "t1", x: 5, y: 6, obj: "teczka", hid: "start" }, { id: "t2", x: 6, y: 6, obj: "teczka", hid: "start" }],
    warp: { "5,9": { m: "wawer", x: 5, y: 7, d: 0, need: "start", msg: "Karol, wybierz najpierw jednego z trzech pracowników z teczek!" }, "6,9": { m: "wawer", x: 5, y: 7, d: 0, need: "start", msg: "Karol, wybierz najpierw jednego z trzech pracowników z teczek!" } } }; }
/* ---- Wawer (osada w lesie) ---- */
{ const g = mk(24, 20, "."); scat(g, ".", "f", 16); frame(g, [[11, 0], [12, 0], [11, 1], [12, 1]]); Rc(g, 11, 2, 2, 16, "_"); Rc(g, 4, 8, 16, 1, "_"); Rc(g, 5, 15, 8, 2, "_"); Rc(g, 12, 15, 8, 2, "_");
  const d1 = dom(g, 3, 3, 5, "b", "b_shop"), d2 = dom(g, 17, 3, 5, "r", "b_h5"), d3 = dom(g, 3, 11, 5, "g", "b_ware"), d4 = dom(g, 17, 11, 5, "o", "b_h8");
  Rc(g, d1[0], d1[1] + 1, 1, 2, "_"); Rc(g, d2[0], d2[1] + 1, 1, 2, "_"); Rc(g, d3[0], d3[1] + 1, 1, 2, "_"); Rc(g, d4[0], d4[1] + 1, 1, 2, "_");
  Rc(g, 8, 11, 2, 3, "~"); Pc(g, 10, 9, "S"); Pc(g, 13, 9, "l"); Pc(g, 9, 9, "l"); Pc(g, 15, 13, "k"); Pc(g, 7, 17, "h"); Pc(g, 8, 17, "h"); Pc(g, 16, 17, "h"); Pc(g, 21, 9, "h"); Pc(g, 2, 9, "h");
  M.wawer = { n: "Wawer", w: 24, h: 20, g: rows(g), deco: g.deco, npc: [
    { id: "dz", x: 14, y: 5, d: 3, look: "dziecko", say: ["Mama mówi, że Karol z biura jest najlepszy. A Ty to ten Karol!", "Za osadą jest las. Tam chodzą wolni fachowcy. Złap ich wszystkich... to znaczy zatrudnij!"] },
    { id: "turysta", x: 9, y: 15, d: 0, look: "turysta", say: ["Szukam firmy, która zrobi mi gniazdko i światłowód. Wszyscy zajęci!", "Jak ktoś jest dobry, to dostaje zlecenia. Sam wiesz."] }],
    sign: { "10,9": ["WAWER", "Osada w lesie. Siedziba firmy IQ."] },
    warp: { "5,6": { m: "biuro", x: 5, y: 8, d: 0 }, "19,6": { m: "dom", x: 3, y: 5, d: 0 }, "5,14": { m: "hurt", x: 4, y: 5, d: 0 }, "19,14": { m: "dom2", x: 3, y: 5, d: 0 }, "11,0": { m: "droga1", x: 6, y: 34, d: 3, need: "start", msg: "Najpierw porozmawiaj z Tymoteuszem w biurze!" }, "12,0": { m: "droga1", x: 7, y: 34, d: 3, need: "start", msg: "Najpierw porozmawiaj z Tymoteuszem w biurze!" } } }; }
/* ---- Dom Karola, hurtownia, dom sasiada ---- */
{ const g = room(8, 7, [3, 4]); Pc(g, 1, 2, "B"); Pc(g, 1, 3, "B"); Rc(g, 5, 3, 2, 1, "t"); Pc(g, 6, 2, "P"); Pc(g, 3, 2, "s"); M.dom = { n: "Dom Karola", w: 8, h: 7, g: rows(g), npc: [{ id: "mama", x: 3, y: 3, d: 0, look: "mama" }], warp: { "3,6": { m: "wawer", x: 19, y: 7, d: 0 }, "4,6": { m: "wawer", x: 19, y: 7, d: 0 } } }; }
{ const g = room(9, 7, [4]); Rc(g, 2, 3, 5, 1, "M"); Rc(g, 1, 1, 7, 1, "s"); Pc(g, 1, 4, "P"); Pc(g, 7, 5, "P"); M.hurt = { n: "Hurtownia", w: 9, h: 7, g: rows(g), npc: [{ id: "heniek", x: 4, y: 2, d: 0, look: "kasjer" }, { id: "kl1", x: 6, y: 5, d: 2, look: "stary", say: ["Najlepsza hurtownia w Wawerze. Umowy, kawa, obiady. Wszystko na raty!"] }], warp: { "4,6": { m: "wawer", x: 5, y: 15, d: 0 } } }; }
{ const g = room(8, 7, [3]); Pc(g, 1, 2, "s"); Pc(g, 6, 2, "P"); Rc(g, 5, 4, 2, 1, "t"); M.dom2 = { n: "Dom sąsiada", w: 8, h: 7, g: rows(g), npc: [{ id: "stary", x: 3, y: 3, d: 0, look: "stary" }], warp: { "3,6": { m: "wawer", x: 19, y: 15, d: 0 } } }; }
/* ---- Droga 1 ---- */
{ const g = mk(14, 36, "."); scat(g, ".", "f", 16); frame(g); Rc(g, 6, 0, 2, 36, "_"); Rc(g, 2, 26, 4, 5, ","); Rc(g, 8, 26, 4, 5, ","); Rc(g, 2, 14, 4, 6, ","); Rc(g, 8, 15, 4, 5, ","); Rc(g, 8, 4, 4, 5, ","); Rc(g, 2, 4, 4, 4, ","); Rc(g, 2, 21, 3, 1, "#"); Rc(g, 9, 22, 3, 1, "#"); Pc(g, 4, 10, "k"); Pc(g, 9, 9, "k"); Pc(g, 10, 12, "h"); Pc(g, 3, 23, "h"); Pc(g, 6, 33, "S"); Pc(g, 5, 33, "."); Pc(g, 8, 2, "S");
  M.droga1 = { n: "Droga 1", w: 14, h: 36, g: rows(g), enc: ["droga", 3, 6], npc: [
    { id: "d1a", x: 7, y: 24, d: 1, look: "firm1", tr: { team: [["marian", 4], ["mirek", 5]], pre: "Marian L.: Hej, Ty z IQ? Ja rekrutuję dla Budex! Zobaczymy, czyi ludzie są lepsi!", lose: "Moi ludzie padli...", post: "Marian L.: Dobra, dobra. Ale jeszcze Cię dogonię!", prize: 220 } },
    { id: "d1b", x: 6, y: 17, d: 2, look: "firm2", tr: { team: [["zenon", 5], ["zenon", 6]], pre: "Zenon K.: Stój! Te rowy są moje. Moi ludzie kopią szybciej!", lose: "Taki rów to miałem skończyć...", post: "Zenon K.: Kop tak dalej, Karol.", prize: 260 } },
    { id: "d1c", x: 7, y: 8, d: 1, look: "firm3", tr: { team: [["henryk", 6], ["edward", 6]], pre: "Henryk W.: Moja firma szuka ludzi na stałe. Ty też? To walczymy!", lose: "Ech. Sam podpisałbym Ci umowę...", post: "Henryk W.: Idź dalej. Za mną Las.", prize: 300 } },
    { id: "skrz", x: 11, y: 7, obj: "skrzynka" }, { id: "d1s", x: 5, y: 33, d: 0, look: "straz", say: ["Uważaj w wysokiej trawie. Tam chodzą wolni fachowcy.", "Trzeba ich zatrudnić Umową. Najpierw ich trochę osłab!"] }],
    sign: { "6,33": ["DROGA 1", "Na północy Las."], "8,2": ["DROGA 1", "Dalej Las. Uważaj na rekruterów."] },
    warp: { "6,35": { m: "wawer", x: 11, y: 1, d: 0 }, "7,35": { m: "wawer", x: 12, y: 1, d: 0 }, "6,0": { m: "las", x: 8, y: 22, d: 3 }, "7,0": { m: "las", x: 9, y: 22, d: 3 } } }; }
/* ---- Las ---- */
{ const g = mk(20, 24, "T"); Rc(g, 8, 20, 2, 4, "_"); Rc(g, 3, 14, 14, 6, "."); Rc(g, 3, 14, 6, 4, ","); Rc(g, 11, 16, 5, 3, ","); Rc(g, 8, 8, 2, 6, "_"); Rc(g, 2, 3, 14, 5, "."); Rc(g, 3, 3, 5, 4, ","); Rc(g, 10, 4, 5, 3, ","); Rc(g, 16, 2, 2, 6, "_"); Rc(g, 10, 7, 8, 1, "_"); Rc(g, 15, 1, 3, 2, "_"); Pc(g, 16, 1, "N"); Pc(g, 16, 0, "T"); scat(g, ".", "f", 6); scat(g, ".", "h", 5); Pc(g, 8, 22, "_"); Rc(g, 5, 11, 2, 2, "h"); Pc(g, 3, 19, "S"); Pc(g, 9, 12, "_");
  M.las = { n: "Las Skrzatów", w: 20, h: 24, g: rows(g), enc: ["las", 6, 10], npc: [
    { id: "irena", x: 15, y: 5, d: 2, look: "irena" },
    { id: "lsa", x: 12, y: 9, d: 3, look: "firm2", tr: { team: [["roman", 8], ["bogdan", 8], ["roman", 9]], pre: "Roman H.: Las jest nasz! Mamy tu przetarg na światłowód!", lose: "Przegrałem przetarg...", post: "Roman H.: Idź, tylko nie depcz mi kabli.", prize: 380 } },
    { id: "lsb", x: 6, y: 16, d: 0, look: "firm1", tr: { team: [["tadeusz", 8], ["leszek", 9]], pre: "Tadeusz M.: Zatrudniam wszystkich na tym lesie. Ciebie też zatrudnię... na dole listy!", lose: "Niemożliwe...", post: "Tadeusz M.: Dobra, zatrudniaj tych swoich.", prize: 360 } },
    { id: "lsc", x: 13, y: 17, d: 1, look: "firm3", tr: { team: [["janusz", 9]], pre: "Janusz D.: Papierologia to potęga! Pokażę Ci!", lose: "Brakło druków...", post: "Janusz D.: Następnym razem wezmę większy segregator.", prize: 330 } }],
    sign: { "3,19": ["LAS SKRZATÓW", "Wylot kanału na północnym wschodzie."] },
    warp: { "8,23": { m: "droga1", x: 6, y: 1, d: 3 }, "9,23": { m: "droga1", x: 7, y: 1, d: 3 }, "16,1": { m: "jask", x: 3, y: 16, d: 3 } } }; }
/* ---- Jaskinia ---- */
{ const g = mk(18, 18, "C"); Rc(g, 2, 14, 3, 4, "c"); Rc(g, 2, 8, 3, 7, "c"); Rc(g, 2, 8, 11, 3, "c"); Rc(g, 10, 4, 3, 7, "c"); Rc(g, 10, 2, 6, 3, "c"); Rc(g, 14, 2, 2, 1, "c"); Rc(g, 5, 11, 7, 3, "c"); Rc(g, 7, 13, 6, 3, "c"); Rc(g, 13, 11, 3, 5, "c"); Rc(g, 3, 8, 3, 2, "e"); Rc(g, 6, 11, 5, 2, "e"); Rc(g, 10, 5, 3, 3, "e"); Rc(g, 8, 13, 4, 2, "e"); Rc(g, 13, 12, 3, 3, "e"); Pc(g, 3, 17, "N"); Pc(g, 3, 16, "c"); Pc(g, 14, 1, "N"); Pc(g, 14, 2, "c"); Pc(g, 7, 9, "K"); Pc(g, 12, 3, "K"); Pc(g, 4, 12, "K"); Pc(g, 15, 15, "K"); Pc(g, 15, 11, "K"); Rc(g, 2, 7, 8, 1, "~"); Rc(g, 9, 4, 1, 3, "~"); Rc(g, 13, 8, 1, 3, "~");
  M.jask = { kanal: 1, n: "Kanały pod miastem", w: 18, h: 18, g: rows(g), enc: ["jask", 9, 13], npc: [
    { id: "kask", x: 15, y: 16, obj: "kask" },
    { id: "ja", x: 4, y: 10, d: 0, look: "firm2", tr: { team: [["stefan", 10], ["bogdan", 11]], pre: "Stefan G.: W kanałach nikt Ci nie pomoże. Tylko ja i moja łopata!", lose: "Zawaliło mi się...", post: "Stefan G.: Szukaj wyjścia na północy.", prize: 420 } },
    { id: "jb", x: 11, y: 8, d: 3, look: "firm1", tr: { team: [["ryszard", 11], ["wieslaw", 12]], pre: "Ryszard S.: Mam tu światłowód na 10 kilometrów. I cierpliwość!", lose: "Pękł mi kabel...", post: "Ryszard S.: Naprawię i wracam na trasę.", prize: 440 } }],
    warp: { "3,17": { m: "las", x: 16, y: 2, d: 0 }, "14,1": { m: "miasto", x: 2, y: 21, d: 3 } } }; }
/* ---- Srodmiescie z firmami ---- */
{ const g = mk(28, 26, "v"); Rc(g, 0, 0, 28, 3, "T"); Rc(g, 0, 0, 2, 26, "T"); Rc(g, 26, 0, 2, 26, "T"); Rc(g, 0, 24, 28, 2, "T"); Rc(g, 2, 3, 24, 1, "."); Rc(g, 2, 22, 24, 2, "."); scat(g, ".", "f", 10); const roofs = ["p", "g", "b", "o", "r", "y"], sp = ["b_post", "b_shop", "b_hall", "b_bank", "b_crown", "b_apt"], D = [], pos = [[3, 5], [11, 5], [19, 5], [3, 12], [11, 12], [19, 12]];
  pos.forEach(([x, y], i) => { Rc(g, x - 1, y - 1, 7, 1, "."); const d = dom(g, x, y, 5, roofs[i], sp[i]); D.push(d); Rc(g, d[0], d[1] + 1, 1, 2, "v"); }); const c = dom(g, 8, 18, 5, "b", "b_h6"), s = dom(g, 16, 18, 5, "y", "b_palm"); Pc(g, 14, 10, "S"); Pc(g, 14, 17, "l"); Pc(g, 6, 10, "l"); Pc(g, 22, 10, "l"); Pc(g, 2, 21, "v"); Pc(g, 2, 22, "N"); Pc(g, 13, 13, "z"); Pc(g, 14, 13, "z"); Pc(g, 13, 14, "z"); Pc(g, 14, 14, "z");
  const W = {}; D.forEach((d, i) => { W[d[0] + "," + d[1]] = { m: "firma" + i, x: 4, y: 11, d: 3, gym: i }; }); W[c[0] + "," + c[1]] = { m: "centrum", x: 4, y: 7, d: 0 }; W[s[0] + "," + s[1]] = { m: "galeria", x: 11, y: 16, d: 3 }; W["2,22"] = { m: "jask", x: 14, y: 2, d: 0 };
  M.miasto = { n: "Śródmieście", w: 28, h: 26, g: rows(g), enc: null, deco: g.deco, obj: [{ s: "fountain", x: 14, y: 14 }, { s: "cone", x: 8, y: 10 }, { s: "cone", x: 9, y: 10 }, { s: "barr", x: 18, y: 10 }, { s: "bench", x: 11, y: 10 }, { s: "bench", x: 17, y: 17 }, { s: "vend", x: 5, y: 10 }, { s: "mailbox", x: 22, y: 17 }, { s: "tlight", x: 7, y: 17 }, { s: "manh", x: 9, y: 11, f: 1 }, { s: "manh2", x: 19, y: 16, f: 1 }, { s: "round_a", x: 3, y: 10 }, { s: "round_b", x: 24, y: 10 }], npc: [
    { id: "mt1", x: 16, y: 10, d: 1, look: "turysta", say: ["Tu mieszczą się wielkie firmy. Każda ma swoją siedzibę i swojego szefa.", "Żeby wejść do kolejnej, trzeba pokonać poprzednią."] }, { id: "mt2", x: 20, y: 16, d: 2, look: "dziecko", say: ["Szef Loadme zaczyna. Potem GTA, Hawe, MAXTO, IT Partners i Elektroteam!"] }],
    sign: { "14,10": ["ŚRÓDMIEŚCIE", "Loadme, GTA, Hawe, MAXTO, IT Partners, Elektroteam."] }, warp: W, firmaD: D.map((d) => d.join(",")) }; }
{ const g = room(9, 8, [4]); Rc(g, 2, 3, 5, 1, "M"); Pc(g, 1, 3, "P"); Pc(g, 7, 3, "P"); Rc(g, 1, 1, 7, 1, "Q"); M.centrum = { n: "Centrum Kadr", w: 9, h: 8, g: rows(g), npc: [{ id: "pielegniarka", x: 4, y: 2, d: 0, look: "irena" }], warp: { "4,7": { m: "miasto", x: 10, y: 22, d: 0 } } }; }
/* ---- Galeria handlowa ---- */
{ const g = mk(24, 18, "W"); Rc(g, 0, 0, 24, 2, "Y"); Rc(g, 0, 0, 1, 18, "Y"); Rc(g, 23, 0, 1, 18, "Y"); Rc(g, 0, 17, 24, 1, "Y"); Pc(g, 11, 17, "E"); Pc(g, 12, 17, "E"); Rc(g, 11, 5, 2, 12, "R");
  const obj = [], blk = (s, x, y, w, h, o) => { Rc(g, x, y, w, h, "z"); obj.push({ s, px: (x + w / 2) * 16, py: (y + h) * 16, ...(o || {}) }); };
  const shops = [[1, 0], [5, 1], [9, 9], [13, 5], [17, 8], [20, 6]]; shops.forEach(([x, k]) => { blk("m_shop" + k, x, 2, 3, 3); }); Pc(g, 10, 4, "W");
  blk("fountain", 11, 8, 2, 2); blk("m_bench", 8, 9, 1, 1); blk("m_bench", 15, 9, 1, 1); blk("m_plant", 2, 12, 1, 1); blk("m_plant", 21, 12, 1, 1); blk("m_vend", 2, 6, 1, 1); blk("m_arc1", 3, 6, 1, 1); blk("m_arc2", 4, 6, 1, 1); blk("m_atm", 21, 6, 1, 1); blk("m_info", 11, 13, 2, 1); blk("m_play", 18, 13, 3, 2); blk("m_cart", 6, 14, 1, 1); blk("m_trash", 15, 15, 1, 1); blk("m_pill", 7, 6, 1, 1); blk("m_pill", 16, 6, 1, 1);
  M.galeria = { n: "Galeria handlowa", w: 24, h: 18, g: rows(g), mall: 1, obj, npc: [
    { id: "ginfo", x: 11, y: 12, d: 0, look: "kasjer", say: ["Witamy w Galerii! Sklep Premium jest pod zielonym daszkiem. Wewnątrz w tłumie chodzą sprzedawcy, którzy mają dość pracy. Uważaj, bo lubią się bić o zatrudnienie!"] },
    { id: "gt1", x: 5, y: 9, d: 2, look: "firm1", tr: { team: team(["biu"], 9, 10), pre: "Kierowniczka sklepu: W mojej galerii zatrudniam tylko najlepszych. Pokaż, co potrafisz!", lose: "Moja zmiana dobiegła końca...", post: "Kierowniczka: Idź, tylko nie wchodź w witryny.", prize: 300 } },
    { id: "gt2", x: 19, y: 10, d: 1, look: "firm2", tr: { team: team(["ele", "sw"], 10, 11), pre: "Technik klimatyzacji: Nie przejdziesz bez mojej zgody, ta galeria ma instalację do przeglądu!", lose: "Padł mi agregat...", post: "Technik: Kabel masz nowy, idź.", prize: 340 } },
    { id: "gt3", x: 12, y: 6, d: 0, look: "firm3", tr: { team: team(["zie", "mon"], 10, 11, 12), pre: "Kierownik zmiany: Stój! Przed wejściem do sklepów zrób sobie listę zakupów... i listę pracowników!", lose: "Wyprzedaż dobiegła końca...", post: "Kierownik: Zrób zakupy w Premium, warto.", prize: 400 } }],
    warp: { "10,4": { m: "sklep", x: 4, y: 6, d: 3 }, "11,17": { m: "miasto", x: 18, y: 22, d: 0 }, "12,17": { m: "miasto", x: 18, y: 22, d: 0 } } }; }
{ const g = room(9, 8, [4]); Rc(g, 2, 3, 5, 1, "M"); Rc(g, 1, 1, 7, 1, "s"); Pc(g, 1, 5, "P"); M.sklep = { n: "Sklep Premium", w: 9, h: 8, g: rows(g), npc: [{ id: "sklep2", x: 4, y: 2, d: 0, look: "kasjer" }], warp: { "4,7": { m: "galeria", x: 10, y: 5, d: 0 } } }; }
/* ---- siedziby firm: sala z dwoma pracownikami i szefem ---- */
FIRMY.forEach((f, i) => { const g = room(10, 12, [4, 5]); Rc(g, 4, 3, 2, 8, "u"); Rc(g, 1, 2, 8, 1, "s"); Pc(g, 1, 4, "I"); Pc(g, 8, 4, "I"); Pc(g, 1, 9, "P"); Pc(g, 8, 9, "P"); Pc(g, 8, 6, "t"); Pc(g, 1, 6, "t");
  const t = f.t, lv = f.lv, nb = i < 3 ? 3 : 4, tb = team(t, ...Array.from({ length: nb }, (_, k) => lv - (nb - 1 - k))), ta = team(t, lv - 4, lv - 3), tc = team(t, lv - 3, lv - 2), cn = ["Pracownik", "Brygadzista", "Kierownik"];
  const post = "Wyjdź na mój korytarz dumnie. Masz kontrakt z firmą " + f.n + ".";
  M["firma" + i] = { n: f.n, w: 10, h: 12, g: rows(g), firma: f.id, npc: [
    { id: "boss" + i, x: 4, y: 2, d: 0, look: "firm_" + f.id, tr: { team: tb, pre: f.szef + ": " + f.tekst, lose: "Moja firma... przegrała z Tobą.", post: "Szef: Gratulacje. Masz Kontrakt z firmą " + f.n + "!", prize: f.kasa, boss: f.id } },
    { id: "ga" + i, x: 2, y: 5, d: 2, look: "firm_" + f.id + "_a", tr: { team: ta, pre: "Pracownik " + f.n + ": Do szefa nie dojdziesz, póki ze mną nie wygrasz!", lose: "Auć. Szef będzie zły.", post: "Pracownik: Idź do szefa. Powodzenia!", prize: 160 + i * 60 } },
    { id: "gb" + i, x: 7, y: 8, d: 1, look: "firm_" + f.id + "_b", tr: { team: tc, pre: "Brygadzista " + f.n + ": Tędy nie przejdziesz!", lose: "Padłem przy robocie...", post: "Brygadzista: Dobra robota. Idź do szefa.", prize: 200 + i * 60 } }],
    warp: { "4,11": { m: "miasto", x: 0, y: 0, d: 0, firmaWyj: i }, "5,11": { m: "miasto", x: 0, y: 0, d: 0, firmaWyj: i } } }; });
/* ---- dekoracje na zewnatrz: krzaki, kamienie, kwiaty, kepy drzew; omijaja sciezki, wejscia, postacie i znaki ---- */
{ const HH = (x, y, s) => { let h = (Math.imul(x + 7, 0x9E3779B1) + Math.imul(y + 13, 0x85EBCA6B) + Math.imul(s + 5, 0xC2B2AE35)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const deko = (id, dens) => { const mp = M[id]; if (!mp) return; const g = mp.g.map((r) => r.split("")), w = mp.w, h = mp.h, prot = [];
    (mp.npc || []).forEach((n) => prot.push([n.x, n.y])); Object.keys(mp.warp || {}).concat(Object.keys(mp.sign || {})).forEach((k) => { const [a, b] = k.split(",").map(Number); prot.push([a, b]); }); (mp.obj || []).forEach((o) => prot.push([o.x, o.y]));
    const near = (x, y, rr, f) => { for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) { const q = g[y + j] && g[y + j][x + i]; if (q !== undefined && f(q)) return true; } return false; };
    const free = (x, y, rp) => g[y][x] === "." && !prot.some(([a, b]) => Math.abs(a - x) <= rp && Math.abs(b - y) <= rp) && !near(x, y, 1, (q) => q === "_" || "DmnvrbygpoeN".includes(q));
    /* kepy drzew */
    for (let k = 0; k < dens.t; k++) { const cx = 2 + ((HH(k, 1, 11) * (w - 4)) | 0), cy = 2 + ((HH(k, 2, 11) * (h - 4)) | 0); if (!free(cx, cy, 2) || near(cx, cy, 2, (q) => q === "_" || q === ",")) continue; g[cy][cx] = "T"; [[1, 0], [0, 1], [1, 1], [-1, 0]].forEach(([a, b], i) => { if (HH(cx + a, cy + b, 12 + i) < 0.5 && free(cx + a, cy + b, 2)) g[cy + b][cx + a] = "T"; }); }
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { if (!free(x, y, 1)) continue; const r = HH(x, y, 21); if (r < dens.h) g[y][x] = "h"; else if (r < dens.h + dens.k) g[y][x] = "k"; else if (r < dens.h + dens.k + dens.f) g[y][x] = "f"; }
    /* ozdoby z kolizja: lawki i skrzynki przy wejsciach, plotki, lampy przy sciezkach */
    mp.obj = mp.obj || []; const ok = (x, y) => g[y] && g[y][x] === "." && !prot.some(([a, b]) => Math.abs(a - x) <= 1 && Math.abs(b - y) <= 1);
    const put = (s, x, y) => { if (!ok(x, y)) return false; g[y][x] = "O"; mp.obj.push({ s, x, y }); return true; };
    (mp.deco || []).forEach((d, i) => { const dx = d.x + (d.w >> 1), dy = d.y + 4; put("mailbox", dx + 2 + (i % 2), dy); put("bench", dx - 2 - (i % 2), dy); put("round_" + "ab"[i % 2], d.x - 1, d.y + 3); put("round_" + "ba"[i % 2], d.x + d.w, d.y + 3); });
    for (let y = 3; y < h - 3; y += 4) for (let x = 2; x < w - 2; x++) { if (g[y][x] === "_" && g[y][x + 1] !== "_" && HH(x, y, 40) < 0.7) { if (!put("lamp", x + 2, y - 1)) 0; } }
    for (let k = 0; k < dens.p; k++) { const x = 2 + ((HH(k, 3, 33) * (w - 8)) | 0), y = 3 + ((HH(k, 4, 33) * (h - 6)) | 0); if ([0, 1, 2, 3].every((i) => ok(x + i, y) && !near(x + i, y, 1, (q) => q === "_" || q === "," || q === "T"))) for (let i = 0; i < 4; i++) g[y][x + i] = "#"; }
    mp.g = g.map((r) => r.join("")); };
  deko("wawer", { p: 3, t: 7, h: 0.035, k: 0.02, f: 0.06 }); deko("droga1", { p: 2, t: 5, h: 0.04, k: 0.025, f: 0.06 }); deko("las", { p: 1, t: 9, h: 0.04, k: 0.03, f: 0.05 }); }
export const MAPY = M;
export const START = { m: "biuro", x: 5, y: 8, d: 3 };

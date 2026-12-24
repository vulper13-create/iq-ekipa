// Rekruter: cala grafika rysowana kodem (pixel art w palecie Game Boy Color): kafelki 16x16, postacie, czcionka.
import { GAT } from "./rek-dane.js?v=159";
export const PAL = { ink: "#1B1F3B", dk: "#2B3350", bg: "#F4F1E0", bg2: "#DCD8BC", mid: "#7E8AA8", hi: "#FFFFFF", red: "#E5493A", grn: "#4FB04A", blu: "#3F7FE0", yel: "#F2C230" };
const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const R = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
/* ---- kafelki: nazwa, rysunek, czy blokuje ---- */
const spk = (g, c, n, seed, x0 = 0, y0 = 0, w = 16, h = 16) => { const r = rng(seed); for (let i = 0; i < n; i++) R(g, c, x0 + Math.floor(r() * w), y0 + Math.floor(r() * h), 1, 1); };
const roof = (c, d, l) => (g) => { R(g, c, 0, 0, 16, 16); for (let y = 0; y < 16; y += 4) { R(g, d, 0, y + 3, 16, 1); for (let x = (y / 4) % 2 ? 0 : 4; x < 16; x += 8) R(g, d, x, y, 1, 3); } R(g, l, 0, 0, 16, 1); };
const grass = (g) => { R(g, "#7BC24A", 0, 0, 16, 16); spk(g, "#5FA83A", 14, 11); spk(g, "#9AD565", 6, 7); };
export const TILES = [
  ["grass", grass, 0],
  ["tall", (g) => { R(g, "#4E9F3A", 0, 0, 16, 16); for (let x = 1; x < 16; x += 3) for (let y = 2; y < 16; y += 5) { R(g, "#2E7D32", x, y + 1, 1, 4); R(g, "#B6E87A", x + 1, y, 1, 3); R(g, "#2E7D32", x - 1, y + 2, 1, 2); } },  0],
  ["path", (g) => { R(g, "#E8D29A", 0, 0, 16, 16); spk(g, "#D3B97A", 12, 3); spk(g, "#F4E4B4", 6, 9); }, 0],
  ["water", (g) => { R(g, "#4A9BE8", 0, 0, 16, 16); for (let y = 2; y < 16; y += 5) { R(g, "#8CC8F5", 2, y, 4, 1); R(g, "#8CC8F5", 9, y + 2, 4, 1); } }, 1],
  ["tree", (g) => { grass(g); R(g, "#6B4423", 6, 11, 4, 5); R(g, "#2E7D32", 2, 1, 12, 11); R(g, "#2E7D32", 4, 0, 8, 1); R(g, "#46A046", 3, 2, 5, 3); R(g, "#1F5E24", 3, 9, 10, 2); R(g, "#7BD35F", 5, 3, 2, 1); }, 1],
  ["flower", (g) => { grass(g); [[3, 4, "#F26A8D"], [10, 3, "#FFE15A"], [6, 10, "#FFFFFF"], [12, 11, "#F26A8D"]].forEach(([x, y, c]) => { R(g, c, x, y, 2, 2); R(g, "#2E7D32", x, y + 2, 1, 2); }); }, 0],
  ["fence", (g) => { grass(g); R(g, "#8B5A2B", 0, 6, 16, 2); R(g, "#8B5A2B", 0, 11, 16, 2); [1, 8, 14].forEach((x) => R(g, "#A8713A", x, 3, 2, 12)); }, 1],
  ["sign", (g) => { grass(g); R(g, "#6B4423", 7, 8, 2, 7); R(g, "#C99A5E", 2, 2, 12, 8); R(g, "#8B5A2B", 2, 2, 12, 1); R(g, "#8B5A2B", 2, 9, 12, 1); R(g, "#6B4423", 4, 5, 8, 1); R(g, "#6B4423", 4, 7, 6, 1); }, 1],
  ["bush", (g) => { grass(g); R(g, "#2F8A3B", 1, 5, 14, 9); R(g, "#2F8A3B", 3, 3, 10, 2); R(g, "#57BE5E", 3, 5, 4, 3); R(g, "#1F5E24", 1, 12, 14, 2); }, 1],
  ["rock", (g) => { grass(g); R(g, "#8D95A8", 2, 5, 12, 9); R(g, "#8D95A8", 4, 3, 8, 2); R(g, "#B9C0D0", 4, 5, 4, 3); R(g, "#5C6478", 2, 12, 12, 2); }, 1],
  ["roofr", roof("#D9533C", "#A8392A", "#F28B74"), 1], ["roofb", roof("#3F7FE0", "#2A59A8", "#7FAEF2"), 1], ["roofy", roof("#E8B531", "#B48618", "#F7D56A"), 1], ["roofg", roof("#3FA655", "#287A3B", "#7ED08E"), 1], ["roofp", roof("#8A52C8", "#63379A", "#B98BE6"), 1], ["roofo", roof("#E8833A", "#B25E1F", "#F5AE72"), 1],
  ["wall", (g) => { R(g, "#F4E8C8", 0, 0, 16, 16); R(g, "#D8C8A0", 0, 14, 16, 2); spk(g, "#E6D8B2", 8, 5); }, 1],
  ["window", (g) => { R(g, "#F4E8C8", 0, 0, 16, 16); R(g, "#D8C8A0", 0, 14, 16, 2); R(g, "#6B4423", 3, 2, 10, 10); R(g, "#8FD0F0", 4, 3, 8, 8); R(g, "#6B4423", 7, 3, 2, 8); R(g, "#6B4423", 4, 6, 8, 1); R(g, "#D6F0FF", 5, 4, 2, 2); }, 1],
  ["door", (g) => { R(g, "#F4E8C8", 0, 0, 16, 16); R(g, "#6B4423", 2, 0, 12, 16); R(g, "#8B5A2B", 3, 1, 10, 14); R(g, "#6B4423", 3, 7, 10, 1); R(g, "#F2C230", 10, 9, 2, 2); }, 0],
  ["cwall", (g) => { R(g, "#5A4A6E", 0, 0, 16, 16); R(g, "#3E3350", 0, 12, 16, 4); spk(g, "#7B6A92", 10, 21); R(g, "#2B2338", 4, 6, 5, 1); R(g, "#2B2338", 9, 2, 1, 5); }, 1],
  ["cfloor", (g) => { R(g, "#C7B299", 0, 0, 16, 16); spk(g, "#AE997F", 12, 31); spk(g, "#DCCBB4", 5, 33); }, 0],
  ["cboulder", (g) => { R(g, "#C7B299", 0, 0, 16, 16); R(g, "#7A7490", 2, 3, 12, 11); R(g, "#7A7490", 4, 2, 8, 1); R(g, "#A9A4C0", 4, 4, 4, 3); R(g, "#4C4864", 2, 12, 12, 2); }, 1],
  ["wood", (g) => { R(g, "#DDA865", 0, 0, 16, 16); for (let y = 0; y < 16; y += 4) R(g, "#C48F4F", 0, y + 3, 16, 1); R(g, "#C48F4F", 5, 0, 1, 3); R(g, "#C48F4F", 11, 4, 1, 3); R(g, "#C48F4F", 3, 8, 1, 3); }, 0],
  ["iwall", (g) => { R(g, "#EAD9B2", 0, 0, 16, 16); R(g, "#B58B5A", 0, 12, 16, 4); R(g, "#CDBB92", 0, 11, 16, 1); spk(g, "#DCCAA0", 6, 41); }, 1],
  ["rug", (g) => { R(g, "#C8433A", 0, 0, 16, 16); R(g, "#F2B544", 1, 1, 14, 1); R(g, "#F2B544", 1, 14, 14, 1); R(g, "#F2B544", 1, 1, 1, 14); R(g, "#F2B544", 14, 1, 1, 14); R(g, "#E58A7E", 5, 5, 6, 6); }, 0],
  ["table", (g) => { R(g, "#DDA865", 0, 0, 16, 16); R(g, "#8B5A2B", 0, 3, 16, 9); R(g, "#B57A3F", 0, 3, 16, 2); R(g, "#5E3B1E", 0, 12, 16, 2); }, 1],
  ["shelf", (g) => { R(g, "#8B5A2B", 0, 0, 16, 16); R(g, "#5E3B1E", 0, 7, 16, 2); R(g, "#5E3B1E", 0, 15, 16, 1); ["#D9533C", "#3F7FE0", "#F2C230", "#3FA655", "#8A52C8", "#E8833A"].forEach((c, i) => { R(g, c, 1 + i * 2 + (i > 2 ? 1 : 0), i % 2 ? 2 : 1, 2, 6); R(g, c, 2 + i * 2, 10, 2, 5); }); }, 1],
  ["plant", (g) => { R(g, "#DDA865", 0, 0, 16, 16); R(g, "#B5651D", 4, 10, 8, 6); R(g, "#2F8A3B", 3, 2, 10, 9); R(g, "#57BE5E", 5, 3, 3, 4); R(g, "#1F5E24", 7, 8, 2, 3); }, 1],
  ["counter", (g) => { R(g, "#DDA865", 0, 0, 16, 16); R(g, "#F4F1E0", 0, 4, 16, 3); R(g, "#7E8AA8", 0, 7, 16, 7); R(g, "#5C6684", 0, 12, 16, 2); }, 1],
  ["pc", (g) => { R(g, "#DDA865", 0, 0, 16, 16); R(g, "#B9C0D0", 2, 2, 12, 9); R(g, "#2B3350", 3, 3, 10, 6); R(g, "#7ED08E", 4, 4, 8, 4); R(g, "#7E8AA8", 5, 11, 6, 2); R(g, "#7E8AA8", 3, 13, 10, 2); }, 1],
  ["mat", (g) => { R(g, "#DDA865", 0, 0, 16, 16); R(g, "#3F7FE0", 1, 3, 14, 11); R(g, "#8CB4F5", 1, 3, 14, 1); }, 0],
  ["gym", (g) => { R(g, "#E9E4D0", 0, 0, 16, 16); R(g, "#CFC8AA", 0, 0, 8, 8); R(g, "#CFC8AA", 8, 8, 8, 8); }, 0],
  ["pillar", (g) => { R(g, "#E9E4D0", 0, 0, 16, 16); R(g, "#7E8AA8", 4, 0, 8, 16); R(g, "#A9B3CC", 5, 0, 2, 16); R(g, "#5C6684", 4, 14, 8, 2); R(g, "#5C6684", 3, 0, 10, 2); }, 1],
  ["cenc", (g) => { R(g, "#B39C82", 0, 0, 16, 16); spk(g, "#8F7A62", 18, 51); spk(g, "#D3BFA6", 6, 53); [[3, 3], [10, 5], [5, 11], [12, 12]].forEach(([x, y]) => R(g, "#8F7A62", x, y, 2, 1)); }, 0],
  ["void", (g) => { R(g, "#14102A", 0, 0, 16, 16); }, 1],
  ["bed", (g) => { R(g, "#DDA865", 0, 0, 16, 16); R(g, "#F4F1E0", 1, 1, 14, 5); R(g, "#C8433A", 1, 6, 14, 9); R(g, "#E58A7E", 1, 6, 14, 1); }, 1],
  ["cmouth", (g) => { R(g, "#5A4A6E", 0, 0, 16, 16); R(g, "#14102A", 2, 3, 12, 13); R(g, "#2B2338", 3, 4, 10, 12); R(g, "#7B6A92", 0, 0, 16, 2); }, 0],
  ["sand", (g) => { R(g, "#EFDFA8", 0, 0, 16, 16); spk(g, "#D8C487", 10, 61); }, 0],
  ["lamp", (g) => { grass(g); R(g, "#4C566E", 7, 5, 2, 10); R(g, "#F7E27A", 5, 1, 6, 5); R(g, "#C9B44A", 5, 5, 6, 1); }, 1]
];
export const TX = Object.fromEntries(TILES.map((t, i) => [t[0], i + 1]));
export const BLOK = new Set(TILES.map((t, i) => (t[2] ? i + 1 : 0)).filter(Boolean));
export const LEG = { ".": "grass", ",": "tall", _: "path", "~": "water", T: "tree", f: "flower", "#": "fence", S: "sign", h: "bush", k: "rock", r: "roofr", b: "roofb", y: "roofy", g: "roofg", p: "roofp", o: "roofo", m: "wall", n: "window", D: "door", C: "cwall", c: "cfloor", K: "cboulder", F: "wood", X: "iwall", u: "rug", t: "table", s: "shelf", P: "plant", M: "counter", Q: "pc", E: "mat", G: "gym", I: "pillar", e: "cenc", V: "void", B: "bed", N: "cmouth", a: "sand", l: "lamp" };
export function tileset() { const cols = 8, rows = Math.ceil(TILES.length / cols), c = cv(cols * 16, rows * 16), g = c.getContext("2d"); TILES.forEach((t, i) => { g.save(); g.translate((i % cols) * 16, Math.floor(i / cols) * 16); t[1](g); g.restore(); }); return { c, cols }; }
/* ---- postacie ---- */
export const TYPE_LOOK = { ele: { shirt: "#2E3548", acc: "#F2C230", pants: "#3A3F55" }, sw: { shirt: "#2FA4B8", acc: "#BFEFF7", pants: "#35507A" }, zie: { shirt: "#B5651D", acc: "#FF9F1C", pants: "#5A4630" }, mon: { shirt: "#3D6FD0", acc: "#F2C230", pants: "#2F5BA8" }, biu: { shirt: "#F2F4F8", acc: "#C0392B", pants: "#3B3B4A" } };
export const specOf = (id, aw = 0) => { const g = GAT[id], L = TYPE_LOOK[g.t]; return { skin: g.sk, hair: g.hr, shirt: L.shirt, acc: L.acc, pants: L.pants, helmet: g.t === "zie" || g.t === "mon" || aw > 1 ? g.kask : null, vest: aw >= 1 ? "#C8F23A" : null, star: aw >= 2, beard: g.bz, glasses: g.oc, tie: g.t === "biu", t: g.t }; };
export const HERO = { skin: "#F1C9A0", hair: "#2B2118", shirt: "#E8B531", acc: "#2B3350", pants: "#3F5FA8", cap: "#2F4FA8", t: "hero" };
const npc = (o) => ({ skin: "#F1C9A0", hair: "#5E3B1E", shirt: "#8A52C8", acc: "#F4F1E0", pants: "#3B3B4A", t: "npc", ...o });
export const LOOK = { tym: npc({ hair: "#B8B8C0", shirt: "#27304A", acc: "#C0392B", pants: "#27304A", tie: true, glasses: true }), mama: npc({ hair: "#6B4423", shirt: "#E58AB0", pants: "#7E5CA8", skin: "#F1C9A0", fem: true }), sprz: npc({ hair: "#2B2118", shirt: "#3FA655", acc: "#F4F1E0", pants: "#3B3B4A", cap: "#3FA655" }), stary: npc({ hair: "#C8C8C8", shirt: "#B5651D", pants: "#5A4630", beard: true }), irena: npc({ hair: "#C6A04A", shirt: "#3FA6B8", pants: "#2F5BA8", skin: "#F1C9A0", fem: true }), kasjer: npc({ hair: "#161616", shirt: "#E8833A", acc: "#F4F1E0", pants: "#3B3B4A", cap: "#E8833A" }), straz: npc({ hair: "#2B2118", shirt: "#2F3A5A", pants: "#1E2742", cap: "#2F3A5A" }), dziecko: npc({ hair: "#9A4A2A", shirt: "#F26A8D", pants: "#3F7FE0", fem: true }), turysta: npc({ hair: "#C6A04A", shirt: "#F2C230", pants: "#7E5CA8", cap: "#E5493A" }) };
export const firmLook = (c, i = 0) => npc({ shirt: c, hair: ["#2B2118", "#5E3B1E", "#8A8A8A", "#161616"][i % 4], skin: ["#F1C9A0", "#DDAE82", "#B88458"][i % 3], pants: "#2B3350", acc: "#F4F1E0", tie: i % 2 === 0, t: "firm" });
/* 16x16: kierunek 0 dol, 1 lewo, 2 prawo, 3 gora; klatka 0 stoi, 1 i 2 chodzi */
function chodz(g, s, dir, f) {
  const sh = f ? 1 : 0, la = f === 1 ? -1 : f === 2 ? 1 : 0, back = dir === 3, side = dir === 1 || dir === 2, fl = dir === 1 ? 1 : -1;
  R(g, "rgba(30,40,60,.25)", 4, 14, 8, 2);
  /* nogi */ const lx = side ? [6, 8] : [5, 8]; R(g, s.pants, lx[0], 11 - (la < 0 ? 0 : 0), 3, 4 + (la < 0 ? -1 : 0)); R(g, s.pants, lx[1], 11, 3, 4 + (la > 0 ? -1 : 0)); R(g, "#2B2118", lx[0], 14 + (la < 0 ? -1 : 0), 3, 1); R(g, "#2B2118", lx[1], 14 + (la > 0 ? -1 : 0), 3, 1);
  /* tulow */ const bx = side ? 5 : 4, bw = side ? 6 : 8; R(g, s.shirt, bx, 7 + sh * 0, bw, 5); if (s.vest) R(g, s.vest, bx + 1, 7, bw - 2, 5); if (s.tie && !back && !side) R(g, s.acc, 7, 7, 2, 4); else if (s.acc && s.t !== "npc" && s.t !== "firm" && !back) R(g, s.acc, bx, 10, bw, 1);
  if (s.star && !back) R(g, "#F2C230", 9, 8, 2, 2);
  /* rece */ if (side) { R(g, s.shirt, dir === 1 ? 7 : 6, 8 + (f ? la : 0), 3, 3); R(g, s.skin, dir === 1 ? 7 : 7, 11 + (f ? la : 0), 2, 1); } else { R(g, s.shirt, 3, 8 + la, 1, 3); R(g, s.shirt, 12, 8 - la, 1, 3); R(g, s.skin, 3, 11 + la, 1, 1); R(g, s.skin, 12, 11 - la, 1, 1); }
  /* glowa */ const hx = side ? 5 : 4, hw = side ? 6 : 8; R(g, s.skin, hx + 1, 1, hw - 2, 6); R(g, s.skin, hx, 2, hw, 4);
  if (back) { R(g, s.hair, hx, 1, hw, 5); R(g, s.hair, hx + 1, 0, hw - 2, 1); } else { R(g, s.hair, hx + 1, 0, hw - 2, 2); R(g, s.hair, hx, 1, 1, 3); R(g, s.hair, hx + hw - 1, 1, 1, 3); if (s.fem) { R(g, s.hair, hx - 1, 2, 1, 5); R(g, s.hair, hx + hw, 2, 1, 5); } if (side) { R(g, s.hair, dir === 1 ? hx + hw - 3 : hx, 1, 3, 4); R(g, "#1B1F3B", dir === 1 ? hx + 1 : hx + hw - 2, 4, 1, 1); } else { R(g, "#1B1F3B", hx + 2, 4, 1, 1); R(g, "#1B1F3B", hx + hw - 3, 4, 1, 1); if (s.beard) R(g, s.hair, hx + 1, 5, hw - 2, 2); if (s.glasses) { R(g, "#1B1F3B", hx + 1, 3, hw - 2, 1); } } }
  if (s.cap) { R(g, s.cap, hx, 0, hw, 2); R(g, s.cap, hx + 1, -0, hw - 2, 1); if (!back) R(g, s.cap, side ? (dir === 1 ? hx - 1 : hx + hw - 1) : hx - 1, 2, side ? 2 : hw + 2, 1); }
  if (s.helmet) { R(g, s.helmet, hx - 0, 0, hw, 2); R(g, s.helmet, hx + 1, -1 + 1, hw - 2, 1); R(g, "rgba(30,40,60,.35)", hx - 1, 2, hw + 2, 1); R(g, s.helmet, hx - 1, 1, hw + 2, 1); }
}
export const SPR = {};
export function arkuszPostaci(scene, key, spec) { if (scene.textures.exists(key)) return key; const c = cv(48, 64), g = c.getContext("2d"); for (let d = 0; d < 4; d++) for (let f = 0; f < 3; f++) { g.save(); g.translate(f * 16, d * 16); g.beginPath(); g.rect(0, 0, 16, 16); g.clip(); chodz(g, spec, [0, 1, 2, 3][d], f); g.restore(); } const t = scene.textures.addCanvas(key, c); for (let i = 0; i < 12; i++) t.add(i, 0, (i % 3) * 16, Math.floor(i / 3) * 16, 16, 16); return key; }
/* 32x32: widok z przodu (przeciwnik) albo z tylu (gracz) */
function duza(g, s, tyl) {
  R(g, "rgba(30,40,60,.22)", 6, 29, 20, 3);
  R(g, s.pants, 11, 21, 4, 8); R(g, s.pants, 17, 21, 4, 8); R(g, "rgba(0,0,0,.18)", 15, 21, 2, 8); R(g, "#2B2118", 10, 28, 5, 2); R(g, "#2B2118", 17, 28, 5, 2);
  R(g, s.shirt, 9, 12, 14, 10); R(g, s.shirt, 6, 13, 3, 8); R(g, s.shirt, 23, 13, 3, 8); R(g, s.skin, 6, 20, 3, 3); R(g, s.skin, 23, 20, 3, 3); R(g, "rgba(255,255,255,.18)", 10, 13, 12, 2);
  if (s.vest) { R(g, s.vest, 10, 12, 12, 10); R(g, "#DDE3EA", 10, 16, 12, 1); R(g, "#DDE3EA", 10, 19, 12, 1); }
  if (!tyl) { if (s.tie) { R(g, s.acc, 15, 12, 2, 7); R(g, s.acc, 14, 12, 4, 2); } else if (s.t === "ele" || s.t === "sw" || s.t === "zie" || s.t === "mon") R(g, s.acc, 9, 18, 14, 1); }
  if (s.star && !tyl) { R(g, "#F2C230", 18, 14, 3, 3); R(g, "#F7E27A", 19, 15, 1, 1); }
  R(g, s.skin, 11, 4, 10, 9); R(g, s.skin, 10, 6, 1, 4); R(g, s.skin, 21, 6, 1, 4);
  if (tyl) { R(g, s.hair, 10, 3, 12, 9); R(g, s.hair, 11, 2, 10, 1); }
  else { R(g, s.hair, 11, 3, 10, 3); R(g, s.hair, 10, 4, 1, 5); R(g, s.hair, 21, 4, 1, 5); R(g, "#FFFFFF", 12, 7, 3, 3); R(g, "#FFFFFF", 17, 7, 3, 3); R(g, "#1B1F3B", 13, 8, 2, 2); R(g, "#1B1F3B", 18, 8, 2, 2); R(g, "#B5694A", 14, 11, 4, 1); if (s.beard) { R(g, s.hair, 11, 10, 10, 3); R(g, "#B5694A", 14, 11, 4, 1); } if (s.glasses) { R(g, "#1B1F3B", 11, 7, 10, 1); R(g, "#1B1F3B", 11, 10, 10, 1); } if (s.fem) { R(g, s.hair, 9, 5, 2, 10); R(g, s.hair, 21, 5, 2, 10); } }
  if (s.cap) { R(g, s.cap, 10, 2, 12, 4); R(g, s.cap, 9, 5, 14, 1); }
  if (s.helmet) { R(g, s.helmet, 10, 1, 12, 5); R(g, s.helmet, 9, 5, 14, 2); R(g, "rgba(255,255,255,.35)", 12, 2, 4, 1); R(g, "rgba(0,0,0,.2)", 9, 6, 14, 1); }
}
export function duzaPostac(scene, key, spec, tyl) { if (scene.textures.exists(key)) return key; const c = cv(32, 32); duza(c.getContext("2d"), spec, tyl); scene.textures.addCanvas(key, c); return key; }
/* ---- czcionka pikselowa: znaki z systemowej czcionki, progowane do czystych pikseli ---- */
export const CHARS = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyzńąćęłóśźżĄĆĘŁŃÓŚŹŻ▶▼♥★…";
export const CW = 6, CH = 10;
export const FONTY = { gb: "#1B1F3B", gbw: "#FFFFFF", gbr: "#D7352B", gbg: "#2E8B3D", gby: "#F2C230", gbm: "#7E8AA8" };
export function czcionka(scene) { if (scene.textures.exists("font_gb")) return; const per = 20, rows = Math.ceil(CHARS.length / per), c = cv(per * CW, rows * CH), g = c.getContext("2d", { willReadFrequently: true }); g.font = "bold 9px 'DejaVu Sans Mono','Roboto Mono',monospace"; g.textBaseline = "top"; g.fillStyle = "#fff"; [...CHARS].forEach((ch, i) => { const x = (i % per) * CW, y = Math.floor(i / per) * CH; if (ch === "▶") { R(g, "#fff", x + 1, y + 2, 1, 6); R(g, "#fff", x + 2, y + 3, 1, 4); R(g, "#fff", x + 3, y + 4, 1, 2); return; } if (ch === "▼") { R(g, "#fff", x + 1, y + 3, 5, 1); R(g, "#fff", x + 2, y + 4, 3, 1); R(g, "#fff", x + 3, y + 5, 1, 1); return; } g.fillText(ch, x, y, CW); }); const d = g.getImageData(0, 0, c.width, c.height), a = d.data, on = []; for (let i = 0; i < a.length; i += 4) on.push(a[i + 3] > 110); for (const [k, col] of Object.entries(FONTY)) { const o = cv(c.width, c.height), og = o.getContext("2d"), od = og.createImageData(c.width, c.height), r = parseInt(col.slice(1, 3), 16), gg = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16); on.forEach((v, j) => { if (v) { od.data[j * 4] = r; od.data[j * 4 + 1] = gg; od.data[j * 4 + 2] = b; od.data[j * 4 + 3] = 255; } }); og.putImageData(od, 0, 0); scene.textures.addCanvas("font_" + k, o); const data = Phaser.GameObjects.RetroFont.Parse(scene, { image: "font_" + k, width: CW, height: CH, chars: CHARS, charsPerRow: per, "spacing.x": 0, "spacing.y": 0, "offset.x": 0, "offset.y": 0, lineSpacing: 0 }); scene.cache.bitmapFont.add(k, data); } }

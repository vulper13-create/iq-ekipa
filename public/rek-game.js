// Rekruter: silnik gry na Phaser 3 (CANVAS, 240x160 jak GBA, pikselowy). Swiat, ruch po kratkach, dialogi, zapis.
import { KADRA, GAT, FIRMY, OBCY, PRZ, SKLEP1, SKLEP2, RUCH, uczy, staty, tytul, TYPY, TI, SC, xpDo, typNaz } from "./rek-dane.js?v=239";
import { LEG, TX, BLOK, tileset, mapaCanvas, WN, wnL, bezPL, czcionka, arkuszPostaci, duzaPostac, specOf, HERO, setArt, FH, artOn, artImg, LOOK, firmLook, PAL } from "./rek-gfx.js?v=239";
import { MAPY, START, FDOOR } from "./rek-maps.js?v=239";
import { bitwa } from "./rek-bitwa.js?v=239";
import { menu, dzwiekWl } from "./rek-menu.js?v=239";
export const IK = { img: null, names: [] };
export const VW = 240, VH = 160, SAVE = "iqRekruter";
const DIR = [[0, 1], [-1, 0], [1, 0], [0, -1]], OPP = [3, 2, 1, 0];
const cvs = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const rc = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const nowy = (id, lvl, aw = 0) => {
  const G = GAT[id], r = (n) => Math.floor(Math.random() * n), m = { id, lvl, aw, xp: xpDo(lvl, G.xg), hp: 1, mv: [], iv: SC.map(() => r(32)), ev: [0, 0, 0, 0, 0, 0], nat: r(25), st: null, ab: G.ab[r(2)], item: null }, ks = [];
  uczy(G).forEach(([l, k]) => { if (l <= lvl && !ks.includes(k)) ks.push(k); }); let L = ks.slice(-4); if (!L.some((k) => RUCH[k][2] > 0)) { const d = ks.find((k) => RUCH[k][2] > 0); if (d) L = [d, ...L.slice(1)]; }
  m.mv = L.map((k) => [k, RUCH[k][4]]); m.hp = staty(m).kon; return m;
};
export const maxhp = (m) => staty(m).kon;
export function uruchom(parent, hooks) {
  const sceneCls = class Main extends Phaser.Scene {
    constructor() { super("Main"); this.hooks = hooks; }
    create() {
      czcionka(this); const ts = tileset(0); this.tsObj = ts; this.tsAnim = [ts, tileset(1)]; this.textures.addCanvas("ts", ts.c);
      this.ikony(); this.q = []; this.held = {}; this.heldT = {}; this.uis = []; this.busy = false; this.S = null; this.ent = []; this.cam = this.cameras.main; this.cam.setBackgroundColor(PAL.dk); this.mode = "title"; this.tAcc = 0; this.mapSp = [];
      this.hud = this.add.container(0, 0).setDepth(1000).setScrollFactor(0); this.tytul();
    }
    ikony() {
      const mkI = (k, f) => { const c = cvs(16, 16), g = c.getContext("2d"); f(g); this.textures.addCanvas(k, c); };
      mkI("teczka", (g) => { rc(g, "rgba(30,40,60,.25)", 3, 13, 10, 2); rc(g, "#E8B531", 2, 4, 12, 9); rc(g, "#C48F1B", 2, 4, 5, 2); rc(g, "#F7D56A", 3, 7, 10, 1); rc(g, "#fff", 5, 9, 6, 1); rc(g, "#fff", 5, 11, 4, 1); });
      mkI("skrzynka", (g) => { rc(g, "rgba(30,40,60,.25)", 2, 13, 12, 2); rc(g, "#C8433A", 2, 5, 12, 8); rc(g, "#8F2C25", 2, 5, 12, 2); rc(g, "#F2C230", 7, 7, 2, 3); rc(g, "#E58A7E", 3, 8, 3, 1); });
      mkI("kask", (g) => { rc(g, "rgba(30,40,60,.25)", 3, 13, 10, 2); rc(g, "#FFC21E", 3, 6, 10, 6); rc(g, "#FFC21E", 5, 4, 6, 2); rc(g, "#C48F1B", 2, 11, 12, 2); rc(g, "#fff", 6, 5, 2, 1); });
      mkI("blysk", (g) => { rc(g, "#F2C230", 7, 1, 3, 4); rc(g, "#F2C230", 5, 5, 5, 2); rc(g, "#F2C230", 6, 7, 3, 5); });
      const t = cvs(16, 16), g = t.getContext("2d"); rc(g, "#1B1F3B", 5, 1, 6, 9); rc(g, "#1B1F3B", 5, 12, 6, 3); rc(g, "#E5493A", 6, 2, 4, 7); rc(g, "#E5493A", 6, 13, 4, 1); this.textures.addCanvas("bang", t);
    }
    /* ---------- tekst i okienka ---------- */
    tx(x, y, s, f = "gb", fixed = true, parent = null) { const t = this.add.bitmapText(x, y, f, bezPL(s)); const st = t.setText.bind(t); t.setText = (q) => st(bezPL(q)); if (fixed) t.setScrollFactor(0); (parent || this.hud).add(t); return t; }
    box(x, y, w, h, fill = PAL.bg, parent = null) { const g = this.add.graphics().setScrollFactor(0); g.fillStyle(0x303848, 1); g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2); g.fillStyle(0x5A4B9A, 1); g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle(0xFFFFFF, 1); g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle(0xD8D0F0, 1); g.fillRect(x + 3, y + 3, w - 6, 1); (parent || this.hud).add(g); return g; }
    dbox(parent) { const g = this.add.graphics().setScrollFactor(0); g.fillStyle(0x303848, 1); g.fillRoundedRect(2, 112, 236, 46, 5); g.fillStyle(0xD7352B, 1); g.fillRoundedRect(3, 113, 234, 44, 4); g.fillStyle(0xFFFFFF, 1); g.fillRoundedRect(5, 115, 230, 40, 3); g.fillStyle(0xC9D2E6, 1); g.fillRect(8, 152, 224, 1); parent.add(g); return g; }
    wait(ms) { return new Promise((r) => this.time.delayedCall(ms, r)); }
    pushUI(h) { this.uis.push(h); return h; }
    popUI(h) { const i = this.uis.indexOf(h); if (i >= 0) this.uis.splice(i, 1); }
    waitKey(ks = ["a", "b"]) { return new Promise((res) => { const h = { key: (k) => { if (ks.includes(k)) { this.popUI(h); res(k); } } }; this.pushUI(h); }); }
    wrap(t, n = 26) { const out = []; t.split("\n").forEach((par) => { let l = ""; par.split(" ").forEach((w) => { if (!l) l = w; else if ((l + " " + w).length <= n) l += " " + w; else { out.push(l); l = w; } }); out.push(l); }); return out; }
    safe(s) { return bezPL(s); }
    /* dialog na dole ekranu; bez klawisza gdy auto = czas w ms */
    async say(lines, auto = 0) {
      lines = [].concat(lines); const cont = this.add.container(0, 0).setDepth(1100).setScrollFactor(0); this.dbox(cont); const t = this.tx(12, 121, "", "gb", true, cont), ar = this.tx(224, 144, "▼", "gbr", true, cont).setVisible(false); this.dlg = cont;
      for (const raw of lines) { const L = this.wrap(this.safe(raw)); for (let p = 0; p < L.length; p += 3) { const s = L.slice(p, p + 3).join("\n"); let i = 0, full = false; const h = this.pushUI({ key: (k) => { if (k === "a" || k === "b") full = true; } }); while (i < s.length && !full) { i++; t.setText(s.slice(0, i)); await this.wait(18); } t.setText(s); this.popUI(h); if (auto) await this.wait(auto); else { ar.setVisible(true); await this.waitKey(); ar.setVisible(false); } } }
      cont.destroy(); this.dlg = null;
    }
    /* menu pionowe: zwraca indeks albo -1 */
    async menu(o) {
      const it = o.items.map((x) => [].concat(x)), n = it.length, vis = Math.min(n, o.vis || 8), ic = it.some((q) => q[2]), w = o.w || Math.max(56, Math.max(...it.map((q) => String(q[0]).length * 8 + (q[1] ? String(q[1]).length * 8 + 8 : 0))) + 28 + (ic ? 14 : 0)), x = o.x ?? 8, y = o.y ?? 8, h = vis * 12 + 10; let cur = o.cur || 0, off = 0;
      const cont = this.add.container(0, 0).setDepth(1200).setScrollFactor(0); this.box(x, y, w, h, PAL.bg, cont); const rows = [], cu = this.tx(x + 5, y + 5, "▶", "gbr", true, cont), up = this.tx(x + w - 11, y + 1, "▼", "gbm", true, cont), dn = this.tx(x + w - 11, y + h - 10, "▼", "gbm", true, cont);
      if (ic && IK.img && !this.textures.exists("ikony")) this.textures.addSpriteSheet("ikony", IK.img, { frameWidth: 12, frameHeight: 12 });
      for (let i = 0; i < vis; i++) { const im = ic && this.textures.exists("ikony") ? this.add.image(x + 15, y + 4 + i * 12, "ikony", 0).setOrigin(0, 0).setScrollFactor(0).setVisible(false) : null; if (im) cont.add(im); rows.push([this.tx(x + (ic ? 29 : 15), y + 5 + i * 12, "", "gb", true, cont), this.tx(x + w - 6, y + 5 + i * 12, "", "gbm", true, cont), im]); }
      const paint = () => { if (cur < off) off = cur; if (cur >= off + vis) off = cur - vis + 1; for (let i = 0; i < vis; i++) { const q = it[off + i]; rows[i][0].setText(this.safe(q[0])).setFont ? 0 : 0; rows[i][0].setText(this.safe(q[0])); rows[i][1].setText(q[1] ? this.safe(String(q[1])) : ""); rows[i][1].x = x + w - 6 - 8 * (q[1] ? String(q[1]).length : 0); if (rows[i][2]) { const fi = q[2] ? IK.names.indexOf(q[2]) : -1; rows[i][2].setVisible(fi >= 0); if (fi >= 0) rows[i][2].setFrame(fi); } } cu.y = y + 5 + (cur - off) * 12; up.setVisible(off > 0).setScale(1, -1).y = y + 10; dn.setVisible(off + vis < n); if (o.onMove) o.onMove(cur); }; paint();
      const r = await new Promise((res) => { const hd = { key: (k) => { if (k === "u") { cur = (cur + n - 1) % n; this.snd("klik"); paint(); } else if (k === "d") { cur = (cur + 1) % n; this.snd("klik"); paint(); } else if (k === "l1") { cur = Math.max(0, cur - vis); this.snd("klik"); paint(); } else if (k === "r1") { cur = Math.min(n - 1, cur + vis); this.snd("klik"); paint(); } else if (k === "a") { this.popUI(hd); res(cur); } else if (k === "b" && o.cancel !== false) { this.popUI(hd); res(-1); } } }; this.pushUI(hd); }); cont.destroy(); return r;
    }
    async tak() { return (await this.menu({ items: ["TAK", "NIE"], x: 176, y: 70, vis: 2 })) === 0; }
    /* ---------- tytul ---------- */
    async tytul() {
      this.mode = "title"; this.mapClear(); if (!this.splashed) { this.splashed = 1; const sp = this.add.container(0, 0).setDepth(950).setScrollFactor(0); this.hud.add(sp); const bg = this.add.graphics(); bg.fillStyle(0x2F6FED, 1); bg.fillRect(0, 0, VW, VH); bg.fillStyle(0xFFC93C, 1); bg.fillRect(0, 44, VW, 64); sp.add(bg); const L = [["ZATRUDNIJ", 50, "gb"], ["ICH", 70, "gbr"], ["WSZYSTKICH!", 90, "gb"]]; for (const [t, y, f] of L) { const q = this.tx(120, y, t, f, true, sp).setOrigin(0.5, 0).setScale(2); await this.wait(550); } this.tx(120, 128, "IQmon - kadry w terenie", "gbw", true, sp).setOrigin(0.5, 0); await Promise.race([this.waitKey(), this.wait(2200)]); this.uis.length = 0; sp.destroy(); } const c = this.add.container(0, 0).setDepth(900).setScrollFactor(0); this.hud.add(c); const g = this.add.graphics(); g.fillStyle(0xF4F1E0, 1); g.fillRect(0, 0, VW, VH); g.fillStyle(0xFFC93C, 1); g.fillRect(0, 26, VW, 50); g.fillStyle(0x2F6FED, 1); g.fillRect(0, 24, VW, 2); g.fillRect(0, 76, VW, 2); g.fillStyle(0x4FB04A, 1); g.fillRect(0, 122, VW, 38); g.fillStyle(0x3B8A36, 1); g.fillRect(0, 122, VW, 2); c.add(g);
      const a = this.tx(120, 32, "IQmon", "gb", true, c).setOrigin(0.5, 0).setScale(3); const b = this.tx(120, 60, "Zatrudnij ich wszystkich!", "gbr", true, c).setOrigin(0.5, 0), d = this.tx(120, 8, "IQ KADRY - EDYCJA ZOLTA", "gbm", true, c).setOrigin(0.5, 0);
      arkuszPostaci(this, "hero", HERO); const hs = this.add.image(36, 136, "hero", 0).setScale(2).setScrollFactor(0); c.add(hs); [["kask", 204]].forEach(([k, x]) => c.add(this.add.image(x, 136, k).setScale(2).setScrollFactor(0)));
      let sv = null; try { sv = JSON.parse(localStorage.getItem(SAVE)); } catch {} const items = (sv ? ["KONTYNUUJ", "NOWA GRA"] : ["NOWA GRA"]).concat(["JAK GRAC", "USTAWIENIA", "WYJDZ Z GRY"]); const info = sv ? this.tx(120, 82, `Zatrudnieni: ${Object.keys(sv.hired || {}).length}/21`, "gb", true, c).setOrigin(0.5, 0) : null;
      const i = await this.menu({ items, x: 76, y: 76, vis: items.length, cancel: false }); if (info) info.destroy(); c.destroy(); const no = sv ? 2 : 1;
      if (i === no) { await this.say(["Jesteś Tymoteuszem D. Razem z Dawidem G. budujesz wielką firmę IQ.", "Zatrudniaj fachowców i pokonaj szefów sześciu firm.", "Krzyżak: ruch. A: rozmowa i wybór. B: wstecz, a przytrzymany to bieg.", "START (+): menu główne. SELECT (−): zadania.", "W wysokiej trawie spotkasz wolnych fachowców. Osłab ich w walce i podsuń umowę!"], 0); return this.tytul(); }
      if (i === no + 1) { for (;;) { const j = await this.menu({ items: ["DZWIEK: " + (dzwiekWl() ? "TAK" : "NIE"), "WROC"], x: 76, y: 76, vis: 2 }); if (j === 0) { const v = !dzwiekWl(); dzwiekWl(v); try { localStorage.setItem("iqRekDzw", v ? "1" : "0"); } catch {} } else break; } return this.tytul(); }
      if (i === no + 2) { try { hooks.exit && hooks.exit(); } catch {} return this.tytul(); }
      if (sv && i === 0) { this.S = sv; { const it = sv.items || {}; if (it.kawa) { it.hotdog = (it.hotdog || 0) + it.kawa; delete it.kawa; } if (it.obiad) { it.pizza = (it.pizza || 0) + it.obiad; delete it.obiad; } } this.S.party.forEach((m) => { m.mv = m.mv || []; }); return this.wejdz(sv.map, sv.x, sv.y, sv.d, true); }
      if (sv) { this.dlg0 = 1; await this.say(["Skasować zapis i zacząć od nowa?"], 0); if (!(await this.tak())) return this.tytul(); }
      this.nowaGra();
    }
    async nowaGra() {
      const pick = KADRA.map((k) => k.id).sort(() => Math.random() - 0.5).slice(0, 3);
      this.S = { map: START.m, x: START.x, y: START.y, d: START.d, party: [], res: [], items: { umowa: 0 }, money: 0, flags: {}, hired: {}, seen: {}, badges: [], t: 0, start3: pick };
      await this.wejdz(START.m, START.x, START.y, START.d, true); await this.wait(300); await this.intro();
    }
    /* ---------- swiat ---------- */
    mapClear() { if (this.dec) { this.dec.forEach((d) => d.destroy()); this.dec = null; } if (this.animEv) { this.animEv.remove(); this.animEv = null; } if (this.layer) { this.layer.destroy(); this.layer = null; } this.ent.forEach((e) => e.sp.destroy()); this.ent = []; if (this.hero) { this.hero.sp.destroy(); this.hero = null; } }
    /* obiekty mapy z arkuszy: drzewa, krzaki, domy... jako osobne sprajty z glebia wg. Y */
    decor(M) {
      this.dec = []; if (!artOn()) return;
      const mk = (n, x, y, ox = 0.5, oy = 1, dep) => { const k = artImg(this, n, "a_" + n); if (!k) return null; const im = this.add.image(x, y, k).setOrigin(ox, oy).setDepth(dep === undefined ? y : dep); this.dec.push(im); return im; };
      const WI = !!WN && !M.firma && !M.mall && /[FX]/.test(M.g.join(""));
      for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { const c = M.g[y][x], hs = (x * 7 + y * 13 + x * y) % 5, cx = x * 16 + 8, by = y * 16 + 16;
        if (WI && "stPQI".includes(c)) continue;
        if (c === "T") mk(hs % 3 === 0 ? "pine" : "tree_big", cx, by);
        else if (c === "h") mk("bush", cx, by - 1); else if (c === "k") mk(hs % 2 ? "rock" : "rock2", cx, by - 1);
        else if (c === "f") mk("fl" + (hs % 4), cx, by - 4, 0.5, 1, y * 16);
        else if (c === "s" && M.g[y + 1] && M.g[y][x] === "s") mk(M.firma ? "o_shelf" : "i_shelf", cx, by, 0.5, 1, y * 16 + 9);
        else if (c === "t") mk(M.firma ? "o_table" : "i_table", cx, by, 0.5, 1, y * 16 + 9); else if (c === "P") mk(M.firma ? "o_plant" : "i_plant", cx, by, 0.5, 1, y * 16 + 9);
        else if (c === "Q") mk(M.firma ? "o_desk" : "i_pc", cx, by, 0.5, 1, y * 16 + 9); else if (c === "I") mk("o_cab", cx, by, 0.5, 1, y * 16 + 9);
        else if (c === "B") { if (M.g[y + 1] && M.g[y + 1][x] !== "B") mk("i_bed", cx, by); }
        else if (c === "M") { if (M.g[y][x - 1] !== "M") { let n = 0; while (M.g[y][x + n] === "M") n++; for (let i = 0; i < n; i += 2) { const im = mk("o_recep", (x + i) * 16, by, 0, 1); if (im) im.setCrop(0, 0, Math.min(32, (n - i) * 16), 32); } } }
        else if (c === "N") mk("culv", cx, by, 0.5, 1, y * 16); else if (c === "S") mk("sign", cx, by); else if (c === "l") mk("lamp", cx, by);
        else if (c === "#") { if (M.g[y][x - 1] !== "#") { let n = 0; while (M.g[y][x + n] === "#") n++; for (let i = 0; i < n; i += 4) { const im = mk("fence", (x + i) * 16, by, 0, 1); if (im) im.setCrop(0, 0, Math.min(66, (n - i) * 16), 20); } } } }
      (M.deco || []).forEach((d) => mk(d.s, (d.x + d.w / 2) * 16, (d.y + d.h) * 16, 0.5, 1, (d.y + d.h) * 16 - 1));
      (M.obj || []).forEach((o) => mk(o.s, o.px !== undefined ? o.px : o.x * 16 + 8, o.py !== undefined ? o.py : o.y * 16 + 16, 0.5, 1, o.f ? 1 : o.dep));
    }
    ch(x, y) { const m = this.M; return y < 0 || x < 0 || y >= m.h || x >= m.w ? "T" : m.g[y][x]; }
    async wejdz(id, x, y, d, silent) {
      if (!silent) { this.cam.fadeOut(110, 20, 16, 42); await this.wait(130); } this.mapClear(); this.mode = "swiat"; const M = MAPY[id]; this.M = M; this.S.map = id; { const all = M.g.join(""), ind = (all.match(/[FXcCGuIeN]/g) || []).length > all.length * 0.35; this.cam.setBackgroundColor(ind ? PAL.dk : "#4C9E48"); } const data = M.g.map((r) => [...r].map((c) => TX[LEG[c]] - 1));
      const mk = "map_" + id; if (M.bg && !this.textures.exists("bg_" + id)) await ((this.bgP = this.bgP || {})[id] = this.bgP[id] || new Promise((res) => { const im = new Image(); im.onload = () => { if (!this.textures.exists("bg_" + id)) this.textures.addImage("bg_" + id, im); res(); }; im.onerror = res; im.src = M.bg + "?v=239"; })); if (M.bg && this.textures.exists("bg_" + id)) { this.layer = this.add.image(0, 0, "bg_" + id).setOrigin(0).setDepth(0); } else { if (!this.textures.exists(mk)) { this.textures.addCanvas(mk, mapaCanvas(M, this.tsAnim[0], 0)); this.textures.addCanvas(mk + "_1", mapaCanvas(M, this.tsAnim[1], 1)); } this.layer = this.add.image(0, 0, mk).setOrigin(0).setDepth(0); this.decor(M); } if (/[~f,]/.test(M.g.join(""))) { let fr = 0; this.animEv = this.time.addEvent({ delay: 480, loop: true, callback: () => { fr ^= 1; if (this.layer) this.layer.setTexture(fr ? mk + "_1" : mk); } }); }
      (M.npc || []).forEach((n) => { if (this.hidden(n)) return; this.addEnt(n); });
      arkuszPostaci(this, "hero", HERO); const sp = this.add.sprite(x * 16, y * 16, "hero", d * 3).setOrigin(0, FH() === 24 ? 1 / 3 : 0).setDepth(y * 16 + 20); this.hero = { sp, x, y, d, alt: 0 }; this.pt = [x, y]; this.cam.setBounds(-9999, -9999, 20000, 20000); this.kam(); this.S.x = x; this.S.y = y; this.S.d = d;
      if (!silent) { this.cam.fadeIn(110, 20, 16, 42); await this.wait(120); } this.zapis(true); this.hooki();
    }
    hidden(n) { const f = this.S.flags; if (n.hid && f[n.hid]) return true; if (n.obj && f[n.id + "_got"]) return true; return false; }
    spec(k) {
      if (LOOK[k]) return LOOK[k]; let m; if (k.startsWith("w_") && GAT[k.slice(2)]) return specOf(k.slice(2));
      if ((m = /^firm(\d)$/.exec(k))) return firmLook(["#E5493A", "#2F9E5B", "#E8833A"][m[1] - 1], +m[1]);
      if ((m = /^firm_(\w+?)(_a|_b)?$/.exec(k))) { const F = FIRMY.find((f) => f.id === m[1]) || FIRMY[0]; return m[2] === "_a" ? firmLook(F.c, 1) : m[2] === "_b" ? firmLook(F.c, 3) : { ...firmLook(F.c, 0), glasses: true, star: false, hair: "#C8C8C8" }; } return LOOK.dziecko;
    }
    addEnt(n) {
      let sp; if (n.obj) sp = this.add.image(n.x * 16, n.y * 16, n.obj).setOrigin(0); else { const key = "sp_" + n.look; arkuszPostaci(this, key, this.spec(n.look)); sp = this.add.sprite(n.x * 16, n.y * 16, key, (n.d || 0) * 3).setOrigin(0, FH() === 24 ? 1 / 3 : 0); } sp.setDepth(n.y * 16 + 10); const e = { def: n, sp, x: n.x, y: n.y, d: n.d || 0, key: n.look ? "sp_" + n.look : null }; this.ent.push(e); return e;
    }
    entAt(x, y) { return this.ent.find((e) => e.x === x && e.y === y); }
    kam() { const h = this.hero, M = this.M, px = h.sp.x + 8, py = h.sp.y + 8; let sx = px - VW / 2 + (this.lk ? this.lk.x * 44 : 0), sy = py - VH / 2 + (this.lk ? this.lk.y * 30 : 0); sx = M.w * 16 <= VW ? -(VW - M.w * 16) / 2 : Math.max(0, Math.min(M.w * 16 - VW, sx)); sy = M.h * 16 <= VH ? -(VH - M.h * 16) / 2 : Math.max(0, Math.min(M.h * 16 - VH, sy)); this.cam.setScroll(Math.round(sx), Math.round(sy)); }
    blocked(x, y) { const c = this.ch(x, y); if (BLOK.has(TX[LEG[c]])) return true; if (x < 0 || y < 0 || x >= this.M.w || y >= this.M.h) return true; return !!this.entAt(x, y); }
    async krok(d, force) {
      const h = this.hero, [dx, dy] = DIR[d], nx = h.x + dx, ny = h.y + dy; h.d = d; if (!force && this.blocked(nx, ny)) { h.sp.setFrame(d * 3); return false; }
      h.alt ^= 1; h.sp.setFrame(d * 3 + 1 + h.alt); await new Promise((res) => this.tweens.add({ targets: h.sp, x: nx * 16, y: ny * 16, duration: 118, onUpdate: (tw) => { this.kam(); h.sp.setDepth(h.sp.y + 20); if (tw.progress > 0.55 && h.sp.frame.name !== d * 3) h.sp.setFrame(d * 3); }, onComplete: res })); h.x = nx; h.y = ny; this.lastStep = performance.now(); if (!this.held["udlr"[d]]) h.sp.setFrame(d * 3); h.sp.setDepth(ny * 16 + 20); this.kam(); this.S.x = nx; this.S.y = ny; this.S.d = d; return true;
    }
    async krokE(e, d) { const [dx, dy] = DIR[d]; e.d = d; if (e.key) e.sp.setFrame(d * 3 + 1 + (Math.random() < 0.5 ? 0 : 1)); await new Promise((res) => this.tweens.add({ targets: e.sp, x: (e.x + dx) * 16, y: (e.y + dy) * 16, duration: 135, onComplete: res })); e.x += dx; e.y += dy; if (e.key) e.sp.setFrame(d * 3); e.sp.setDepth(e.y * 16 + 10); }
    obrocE(e, d) { e.d = d; if (e.key) e.sp.setFrame(d * 3); }
    async idzWorld(d) {
      const h = this.hero; if (h.d !== d) { h.d = d; h.sp.setFrame(d * 3); if (performance.now() - (this.lastStep || 0) > 180) { await this.wait(60); if (!this.held["udlr"[d]]) return; } }
      const ok = await this.krok(d); if (ok) await this.przyszedl();
    }
    /* ruch swobodny: pozycja w pikselach, kolizja kwadratem stop, kafel liczony z pozycji stop */
    solid(tx, ty) { const M = this.M; if (tx < 0 || ty < 0 || tx >= M.w || ty >= M.h) return true; return BLOK.has(TX[LEG[M.g[ty][tx]]]); }
    zderz(sx, sy) {
      const x0 = sx + 3, x1 = sx + 12.9, y0 = sy + 9, y1 = sy + 15.9;
      for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) if (this.solid(Math.floor(x / 16), Math.floor(y / 16))) return true;
      for (const e of this.ent) { const ex = e.x * 16, ey = e.y * 16; if (x1 > ex + 1 && x0 < ex + 15 && y1 > ey + 3 && y0 < ey + 16) { if (this.zde && this.zde.has(e)) continue; return true; } }
      return false;
    }
    mover(dt) {
      const h = this.hero, A = this.axis; let ax = 0, ay = 0;
      if (A && (A.x || A.y)) { ax = A.x; ay = A.y; } else { ax = (this.held.r ? 1 : 0) - (this.held.l ? 1 : 0); ay = (this.held.d ? 1 : 0) - (this.held.u ? 1 : 0); }
      const L = Math.hypot(ax, ay);
      if (!L) { if (h.mv) { h.mv = false; h.sp.setFrame(h.d * 3); } return; }
      if (L > 1) { ax /= L; ay /= L; }
      const sp = 72 * Math.min(1, Math.max(0.45, L)) * dt / 1000; let x = h.sp.x, y = h.sp.y;
      this.zde = new Set(this.ent.filter((e) => this.zderzE(e, x, y)));
      const nx = x + ax * sp; if (!this.zderz(nx, y)) x = nx; const ny = y + ay * sp; if (!this.zderz(x, ny)) y = ny;
      this.zde = null; const moved = Math.abs(x - h.sp.x) + Math.abs(y - h.sp.y) > 0.01;
      const d = Math.abs(ax) > Math.abs(ay) * 1.1 ? (ax > 0 ? 2 : 1) : Math.abs(ay) > Math.abs(ax) * 1.1 ? (ay > 0 ? 0 : 3) : h.d; h.d = d;
      h.sp.x = x; h.sp.y = y; h.sp.setDepth(y + 20); this.kam();
      if (moved) { h.mv = true; h.an = (h.an || 0) + dt; h.sp.setFrame(d * 3 + 1 + (Math.floor(h.an / 150) % 2)); } else { h.mv = false; h.sp.setFrame(d * 3); }
      const tx = Math.floor((x + 8) / 16), ty = Math.floor((y + 13) / 16);
      if (tx !== h.x || ty !== h.y) { this.pt = [h.x, h.y]; h.x = tx; h.y = ty; this.S.x = tx; this.S.y = ty; this.S.d = d; this.busy = true; this.przyszedl().catch((e) => console.error(e)).then(() => { this.busy = false; }); }
    }
    zderzE(e, sx, sy) { const x0 = sx + 3, x1 = sx + 12.9, y0 = sy + 9, y1 = sy + 15.9, ex = e.x * 16, ey = e.y * 16; return x1 > ex + 1 && x0 < ex + 15 && y1 > ey + 3 && y0 < ey + 16; }
    async cofnij() { const h = this.hero, [x, y] = this.pt || [h.x, h.y]; await new Promise((res) => this.tweens.add({ targets: h.sp, x: x * 16, y: y * 16, duration: 120, onUpdate: () => this.kam(), onComplete: res })); h.x = x; h.y = y; this.S.x = x; this.S.y = y; h.mv = false; h.sp.setFrame(h.d * 3); }
    async przyszedl() {
      const h = this.hero, M = this.M, k = h.x + "," + h.y, w = M.warp && M.warp[k]; this.S.steps = (this.S.steps || 0) + 1;
      if (w) { if (w.need && !this.S.flags[w.need]) { await this.say(w.msg || "Nie teraz."); await this.cofnij(); return; } if (w.gym !== undefined && this.S.badges.length < w.gym) { await this.say([w.gmsg || "Drzwi zamknięte. Wisi kartka: „Wstęp tylko dla rekruterów z Kontraktem poprzedniej firmy”."]); await this.cofnij(); return; }
        let { m, x, y, d } = w; if (w.firmaWyj !== undefined) { const fd = FDOOR[w.firmaWyj]; m = fd.m; x = fd.x; y = fd.y + 1; d = 0; } this.busy = true; await this.wejdz(m, x, y, d); return; }
      if (await this.szukaTrenera()) return;
      const c = this.ch(h.x, h.y); if (M.enc && (c === "," || c === "e") && Math.random() < 0.11) { this.busy = true; await this.wait(100); await this.dziki(); }
    }
    /* pole widzenia rekruterow */
    async szukaTrenera() {
      const h = this.hero; for (const e of this.ent) { const t = e.def.tr; if (!t || this.S.flags["t_" + e.def.id]) continue; const [dx, dy] = DIR[e.d]; for (let i = 1; i <= 4; i++) { const x = e.x + dx * i, y = e.y + dy * i; if (x === h.x && y === h.y) { this.busy = true; await this.zaczepia(e); return true; } if (BLOK.has(TX[LEG[this.ch(x, y)]]) || this.entAt(x, y)) break; } }
      return false;
    }
    async zaczepia(e) { const b = this.add.image(e.sp.x, e.sp.y - 14, "bang").setOrigin(0).setDepth(9999); await this.wait(600); b.destroy(); const h = this.hero; while (Math.abs(e.x - h.x) + Math.abs(e.y - h.y) > 1) { const dx = h.x - e.x, dy = h.y - e.y, d = e.d; const mv = Math.abs(dx) > Math.abs(dy) || (dy === 0) ? (dx > 0 ? 2 : 1) : dy > 0 ? 0 : 3; if (this.entAt(e.x + DIR[mv][0], e.y + DIR[mv][1]) || (e.x + DIR[mv][0] === h.x && e.y + DIR[mv][1] === h.y)) break; await this.krokE(e, mv); } const f = e.x < h.x ? 2 : e.x > h.x ? 1 : e.y < h.y ? 0 : 3; this.obrocE(e, f); h.d = OPP[f]; h.sp.setFrame(h.d * 3); await this.wyzwanie(e); this.busy = false; }
    async wyzwanie(e) { const t = e.def.tr; await this.say(t.pre); const w = await this.walka({ trener: e.def, foe: t.team.map(([id, l]) => nowy(id, Math.max(3, l - (t.boss ? 1 : 2)))), nazwa: this.imie(e.def) }); if (w === "wygrana") { this.S.flags["t_" + e.def.id] = 1; this.zapis(true); } }
    imie(d) { const T = d.tr.boss ? FIRMY.find((f) => f.id === d.tr.boss).szef : (d.tr.pre.split(":")[0] || "Rekruter"); return T.replace(/^Pracownik /, "Pracownik "); }
    /* ---------- interakcje ---------- */
    async akcja() {
      const h = this.hero, [dx, dy] = DIR[h.d], M = this.M; let x = h.x + dx, y = h.y + dy, e = null;
      for (const r of [12, 20]) { const px = h.sp.x + 8 + dx * r, py = h.sp.y + 13 + dy * r, tx = Math.floor(px / 16), ty = Math.floor(py / 16); x = tx; y = ty; e = this.entAt(tx, ty); if (e || (M.sign && M.sign[tx + "," + ty]) || "M".includes(this.ch(tx, ty))) break; }
      if (!e && "M".includes(this.ch(x, y))) { e = this.entAt(x + dx, y + dy); }
      if (e) { this.busy = true; if (e.key && !e.def.obj) this.obrocE(e, OPP[h.d]); await this.rozmowa(e); if (e.key) this.obrocE(e, e.def.d || 0); this.busy = false; return; }
      const s = M.sign && M.sign[x + "," + y]; if (s) { this.busy = true; await this.say(s); this.busy = false; }
    }
    hiredN() { return Object.keys(this.S.hired).length; }
    async rozmowa(e) {
      const n = e.def, S = this.S, f = S.flags, id = n.id;
      if (n.tr) { if (!f["t_" + id]) return this.wyzwanie(e); return this.say(n.tr.post); }
      if (id === "kamil") return;
      if (n.obj) return this.przedmiot(e);
      if (id === "tym") return this.tymoteusz();
      if (id === "mama") { await this.say("Mama: Tymoteusz, wyglądasz na zmęczonego. Siadaj, zrobię Ci kawy!"); this.lecz(); await this.say(["Zjadłeś kanapkę i wypiłeś kawę. Cała ekipa wypoczęta!"]); return this.say("Mama: I pamiętaj. Zatrudniaj mądrze, synku."); }
      if (id === "pielegniarka") { await this.say("Witamy w Centrum Kadr. Zadbamy o Twoich pracowników!"); this.lecz(); return this.say(["Gotowe! Twoja ekipa jest wypoczęta i w pełnej formie.", "Zapraszamy ponownie!"]); }
      if (id === "heniek") return this.heniek();
      if (id === "sklep2") { await this.say("Sklep Premium. Mamy wszystko dla rekrutera!"); return this.sklep(SKLEP2); }
      if (id === "irena") return this.irena();
      if (id === "stary") return this.say(["Stary majster: Za moich czasów rekrutowało się przy piwku. Dziś umowy i tabelki.", `Zatrudniłeś już ${this.hiredN()} z 21 osób. Tak trzymaj!`, "Słaby pracownik nie podpisze umowy. Najpierw go trochę zmęcz, ale nie za mocno!"]);
      if (n.say) return this.say(n.say);
    }
    async przedmiot(e) {
      const id = e.def.id, S = this.S; const g = () => { S.flags[id + "_got"] = 1; e.sp.destroy(); this.ent = this.ent.filter((x) => x !== e); };
      if (id === "skrz") { if (S.flags.q1 === 1) { S.items.wiertarka_q = 1; g(); await this.say(["Skrzynka z narzędziami. W środku leży zgubiona wiertarka!", "Tymoteusz zabiera: Zgubiona wiertarka."]); } else await this.say(["Stara skrzynka z narzędziami. W środku same śrubki."]); }
      if (id === "kask") { S.items.kask_q = 1; g(); await this.say(["Na ziemi leży żółty kask z napisem „Irena”.", "Tymoteusz zabiera: Kask Ireny."]); }
    }
    async kamil() { /* rozmowa z Kamilem po intro (gdyby gracz do niego podszedl) */ }
    async intro() {
      this.busy = true; const S = this.S, h = this.hero, tym = this.ent.find((e) => e.def.id === "tym"); await this.say(["Dawid G.: Tymoteusz! Chodź no tu."], 0);
      for (const d of [1, 1, 3, 3, 3, 3, 3, 2]) await this.krok(d); h.sp.setFrame(6); this.obrocE(tym, 1);
      await this.say(["Dawid G.: Wspólniku! Wreszcie sami. Pora na plan.", "Dawid G.: Mamy małe biuro, trochę długów i wielkie ambicje. Razem zrobimy z IQ potężną firmę.", "Dawid G.: Ale firmę tworzą ludzie. Potrzebujemy świetnych fachowców, a ci kręcą się po okolicy.", "Dawid G.: Ty ruszasz w teren, a ja zajmę się papierami i kasą. Tylko od czego zacząć...", "Dawid G.: Ciii. Ktoś wchodzi."], 0);
      /* Kamil wchodzi drzwiami */
      const k = this.addEnt({ id: "kamil", x: 5, y: 9, d: 3, look: "w_kamil", hid: "start" }); k.sp.setAlpha(0); this.snd("drzwi"); await this.wait(250); k.sp.setAlpha(1);
      for (const d of [3, 3, 3, 3, 3]) await this.krokE(k, d);
      this.obrocE(k, 3); h.sp.setFrame(0); await this.wait(250);
      await this.say(["Kamil K.: Dzień dobry, szefowie! Słyszałem, że IQ szuka ludzi.", "Kamil K.: Elektromonter, osiem lat na budowach. Wiem, że kasy u Was mało, więc... w sumie mogę pracować za darmo.", "Dawid G.: Słyszysz, Tymoteusz? Za darmo! Takiej okazji się nie odrzuca.", "Tymoteusz D.: Zgoda. Witaj w IQ, Kamil."], 0);
      const id = "kamil", G = GAT[id]; S.flags.start = 1; S.items.umowa = 8; S.items.panini = (S.items.panini || 0) + 3; S.money = 1500; S.party = [nowy(id, 8)]; S.hired[id] = 1; S.seen[id] = 1;
      await this.say([`Tymoteusz zatrudnia: ${G.n}! Hurra!`, "Kamil K.: Dziękuję! Gdzie zaczynamy?", "Dawid G.: Weź 8 Umów, 3 Panini i 1500 zł na start. Zatrudniaj każdego fachowca, którego spotkasz w terenie.", "Tymoteusz dostaje: 8 x Umowa, 3 x Panini i 1500 zł.", "Dawid G.: Wolni fachowcy kręcą się po wysokiej trawie. Osłab ich w walce i podsuń umowę. A firmy-konkurenci mają szefów. Pokonaj ich!", "Dawid G.: Ja zostaję przy papierach. Zbudujmy wielką firmę, Tymoteusz!"], 0);
      k.sp.destroy(); this.ent = this.ent.filter((e) => e !== k); this.hooki(); this.zapis(true);
      this.busy = false;
    }
    async tymoteusz() {
      const S = this.S, f = S.flags, n = this.hiredN(); if (!f.start) return this.say("Dawid G.: Chwila, ktoś wchodzi...");
      if (S.badges.length >= 6 && !f.koniec) { f.koniec = 1; await this.say(["Dawid G.: Tymoteusz... Pokonałeś szefów wszystkich sześciu firm!", "Dawid G.: Loadme, GTA, Hawe, MAXTO, IT Partners i Elektroteam kłaniają się naszej firmie.", "Dawid G.: Firma IQ odnosi sukces, a to wszystko dzięki Tobie. Dziękuję!", n >= 21 ? "Dawid G.: I zatrudniłeś wszystkich dwudziestu jeden. Jesteś legendą rekrutacji!" : `Dawid G.: Jeszcze ${21 - n} osób czeka na umowę. Zatrudnij ich wszystkich!`]); return; }
      if (n >= 21 && !f.dyplom) { f.dyplom = 1; S.money += 3000; await this.say(["Dawid G.: Zatrudniłeś wszystkich dwudziestu jeden!", "Dawid G.: Dyplom Mistrza Rekrutacji należy do Ciebie. Oraz 3000 zł premii!"]); return; }
      if (f.koniec) return this.say([`Dawid G.: Firma kwitnie. Zatrudnieni: ${n}/21.`, n >= 21 ? "Nie ma już kogo zatrudniać. Brawo!" : "Zatrudnij ich wszystkich, zanim ktoś Cię uprzedzi!"]);
      if ((S.items.umowa || 0) < 3) { S.items.umowa = (S.items.umowa || 0) + 3; await this.say(["Dawid G.: Widzę, że kończą Ci się umowy. Weź trzy.", "Tymoteusz dostaje: 3 x Umowa."]); return; }
      await this.say([`Dawid G.: Zatrudnieni: ${n}/21. Pokonane firmy: ${S.badges.length}/6.`, "Dawid G.: Tak trzymaj. Idź drogą na północ."]);
    }
    async heniek() {
      const S = this.S, f = S.flags;
      if (!f.q1) { f.q1 = 1; await this.say(["Heniek: Tymoteusz! Dobrze, że jesteś. Zgubiłem wiertarkę gdzieś na Drodze 1.", "Heniek: Zostawiłem ją w skrzynce przy kamieniu. Przyniesiesz? Hojnie się odwdzięczę!"]); }
      else if (f.q1 === 1 && S.items.wiertarka_q) { f.q1 = 2; delete S.items.wiertarka_q; S.money += 600; S.items.umowa = (S.items.umowa || 0) + 5; await this.say(["Heniek: Moja wiertarka! Tymoteusz, jesteś wielki!", "Tymoteusz dostaje: 600 zł i 5 x Umowa."]); }
      else if (f.q1 === 1) await this.say(["Heniek: Wiertarka powinna leżeć w skrzynce na Drodze 1, na wschodzie."]);
      await this.say("Heniek: W czym mogę pomóc?", 1); return this.sklep(SKLEP1);
    }
    async irena() {
      const S = this.S, f = S.flags;
      if (!f.q2) { f.q2 = 1; return this.say(["Irena: Och, Tymoteusz! Zgubiłam żółty kask w kanałach. Boję się tam iść.", "Irena: Jak go znajdziesz, odwdzięczę się!", "Irena: Jaskinia jest na północnym wschodzie."]); }
      if (f.q2 === 1 && S.items.kask_q) { f.q2 = 2; delete S.items.kask_q; S.money += 800; S.items.premium = (S.items.premium || 0) + 2; return this.say(["Irena: Mój kask! Dziękuję, Tymoteusz!", "Tymoteusz dostaje: 800 zł i 2 x Umowa Premium."]); }
      if (f.q2 === 2) return this.say("Irena: Dzięki Tobie mogę znowu bezpiecznie pracować!");
      return this.say("Irena: Kask... zgubiłam go w kanałach. Błagam, znajdź go.");
    }
    lecz() { this.S.party.forEach((m) => { m.hp = maxhp(m); m.st = null; m.vol = {}; m.mv = m.mv.map(([k]) => [k, RUCH[k][4]]); }); }
    hooki() { try { hooks.score(this.hiredN()); hooks.head(`Zatrudnieni ${this.hiredN()}/21  Kontrakty ${this.S.badges.length}/6`); } catch {} }
    zapis(cicho) { if (!this.S || !this.S.flags) return; if (!this.S.flags.start && this.S.map === "biuro") return; try { localStorage.setItem(SAVE, JSON.stringify(this.S)); } catch {} }
    /* ---------- petla ---------- */
    update(t, dt) {
      { const T = this.axis2 || { x: 0, y: 0 }; this.lk = this.lk || { x: 0, y: 0 }; if (Math.abs(T.x - this.lk.x) + Math.abs(T.y - this.lk.y) > 0.002) { const f = Math.min(1, dt / 110); this.lk.x += (T.x - this.lk.x) * f; this.lk.y += (T.y - this.lk.y) * f; if (this.hero && this.mode === "swiat") this.kam(); } }
      if (this.mode === "title" && !this.S) { /* menu obsluguje sie samo */ }
      if (this.S && this.mode !== "title") this.tAcc += dt; if (this.tAcc > 1000) { this.S.t = (this.S.t || 0) + Math.floor(this.tAcc / 1000); this.tAcc %= 1000; }
      while (this.q.length) { let k = this.q.shift(); const top = this.uis[this.uis.length - 1]; if (top && this.mode === "bitwa") k = k === "plus" || k === "start" ? "a" : k === "minus" || k === "select" ? "b" : k; if (top) top.key(k); else if (this.mode === "swiat" && !this.busy && this.hero) this.klawisz(k); else if (this.mode === "swiat" && this.hero && this.hero.st && "axbyl1r1plusminusstartselectl3r3".includes(k)) this.pendK = k; }
      const now = t; for (const k of Object.keys(this.held)) { if (!this.held[k]) continue; if (this.uis.length) { if (now - (this.heldT[k] || 0) > (this.rep ? 90 : 320)) { this.heldT[k] = now; this.rep = true; const top = this.uis[this.uis.length - 1]; if (top && "udlr".includes(k)) top.key(k); } } }
      if (this.mode === "swiat" && !this.busy && !this.uis.length && this.hero) (this.S.ruch === "swobodny" ? this.mover(Math.min(dt, 50)) : this.klasyk(Math.min(dt, 50))); else if (this.hero && this.hero.mv) { this.hero.mv = false; this.hero.sp.setFrame(this.hero.d * 3); }
    }
    klawisz(k) {
      const h = this.hero; if (k === "a") this.akcja(); else if (k === "x" || k === "plus" || k === "start") this.skrot("menuGlowne"); else if (k === "y") this.skrot("szybki"); else if (k === "minus" || k === "select") this.skrot("zadania"); else if (k === "l1") this.skrot("kadry"); else if (k === "r1") this.skrot("torba"); else if (k === "l3") this.runT = !this.runT; else if (k === "r3") { this.axis2 = null; this.lk = { x: 0, y: 0 }; this.kam(); }
    }
    async skrot(n) { this.busy = true; try { await this[n](); } catch (e) { console.error(e); } this.busy = false; }
    /* ruch klasyczny jak w FireRed: krok po kafelku (16 klatek spacerem, 8 biegiem), najpierw obrot w miejscu, 4 kierunki, kroki na zmiane lewa i prawa noga */
    klasyk(dt) {
      const h = this.hero, A = this.axis, H = this.held, run = !!(H.b || H.zr || this.runT); let want = -1;
      if (A && Math.hypot(A.x, A.y) > 0.3) want = Math.abs(A.x) > Math.abs(A.y) ? (A.x > 0 ? 2 : 1) : A.y > 0 ? 0 : 3; else { let bt = -1; for (const [kk, d] of [["d", 0], ["l", 1], ["r", 2], ["u", 3]]) if (H[kk] && (this.heldT[kk] || 0) > bt) { bt = this.heldT[kk] || 0; want = d; } }
      if (h.st) {
        const s = h.st; s.t += dt; const ph = Math.min(1, s.t / s.dur); h.sp.x = Math.round(s.x0 + (s.x1 - s.x0) * ph); h.sp.y = Math.round(s.y0 + (s.y1 - s.y0) * ph); h.sp.setDepth(h.sp.y + 20); h.sp.setFrame(s.d * 3 + (ph < 0.5 ? 1 + s.alt : 0)); this.kam();
        if (ph >= 1) { h.st = null; h.lm = performance.now(); h.carry = Math.max(0, s.t - s.dur); this.pt = [h.x, h.y]; h.x = s.nx; h.y = s.ny; this.S.x = h.x; this.S.y = h.y; this.S.d = s.d; h.sp.setFrame(s.d * 3); h.sp.setDepth(h.y * 16 + 20); h.alt = s.alt; this.busy = true; this.przyszedl().catch((e) => console.error(e)).then(() => { this.busy = false; }); }
        return;
      }
      if (this.pendK) { const k = this.pendK; this.pendK = null; this.q.unshift(k); }
      if (want < 0) { h.tw = 0; h.bump = 0; h.sp.setFrame(h.d * 3); return; }
      if (want !== h.d) { const moving = performance.now() - (h.lm || 0) < 220; h.d = want; h.sp.setFrame(want * 3); h.bump = 0; this.S.d = want; h.tw = moving ? 0 : 55; if (h.tw > 0) return; }
      if (h.tw > 0) { h.tw -= dt; return; }
      const [dx, dy] = DIR[want], nx = h.x + dx, ny = h.y + dy;
      if (this.blocked(nx, ny)) { h.bump = (h.bump || 0) + dt; h.sp.setFrame(want * 3 + 1 + (Math.floor(h.bump / 140) % 2)); return; }
      h.bump = 0; h.alt ^= 1; h.st = { d: want, t: 0, dur: run ? 110 : 208, x0: h.x * 16, y0: h.y * 16, nx, ny, x1: nx * 16, y1: ny * 16, alt: h.alt }; if (h.carry) { h.st.t = Math.min(h.carry, 30); h.carry = 0; }
    }
    press(k) { this.q.push(k); if ("udlr".includes(k)) { this.rep = false; this.heldT[k] = performance.now(); } }
  };
  bitwa(sceneCls); menu(sceneCls);
  const mkGame = () => new Phaser.Game({ type: Phaser.CANVAS, parent, width: VW, height: VH, pixelArt: true, antialias: false, roundPixels: true, backgroundColor: "#2B3350", banner: false, audio: { noAudio: true }, scale: { mode: Phaser.Scale.NONE }, scene: [sceneCls], input: { keyboard: false, mouse: false, touch: false } });
  let game = null, dead = false;
  const ff = new FontFace("PS2P", "url(vendor/fonts/press-start-2p.woff2?v=239)"); const go = () => { if (!dead && !game) game = mkGame(); }; const ikL = fetch("rek-ikony.json?v=239").then((r) => r.json()).then((nm) => new Promise((res) => { const im = new Image(); im.onload = () => { IK.img = im; IK.names = nm; res(); }; im.onerror = res; im.src = "rek-ikony.png?v=239"; })).catch(() => {}); const artL = fetch("rek-art.json?v=239").then((r) => r.json()).then((fr) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { setArt(im, fr); res(); }; im.onerror = rej; im.src = "rek-art.png?v=239"; })).catch(() => {});
  ff.load().then((f) => { document.fonts.add(f); return document.fonts.load("8px PS2P"); }).then(() => Promise.all([artL, ikL, wnL])).then(go, go);
  const sc = () => (game ? game.scene.getScene("Main") : null); window.__rekSc = sc;
  return { get game() { return game; }, axis: (x, y) => { const s = sc(); if (s) s.axis = { x, y }; }, axis2: (x, y) => { const s = sc(); if (s) s.axis2 = { x, y }; }, save: () => { const s = sc(); if (s && s.zapis) s.zapis(true); }, press: (k) => { const s = sc(); if (s && s.q) s.press(k); }, hold: (k, v) => { const s = sc(); if (s && s.held) { s.held[k] = v; if (v) { s.rep = false; s.heldT[k] = performance.now(); } } }, pauza: (p) => { try { if (game) p ? game.loop.sleep() : game.loop.wake(); } catch {} }, reset: () => { try { localStorage.removeItem(SAVE); } catch {} const s = sc(); if (s && s.tytul) { s.S = null; s.uis.length = 0; s.busy = false; s.tytul(); } }, destroy: () => { dead = true; try { if (game) game.destroy(true); } catch {} }, scene: sc };
}

// Rekruter: silnik gry na Phaser 3 (CANVAS, 240x160 jak GBA, pikselowy). Swiat, ruch po kratkach, dialogi, zapis.
import { KADRA, GAT, FIRMY, OBCY, PRZ, RUCH, UCZY, staty, tytul, TYPY, TI } from "./rek-dane.js?v=171";
import { LEG, TX, BLOK, tileset, mapaCanvas, bezPL, czcionka, arkuszPostaci, duzaPostac, specOf, HERO, LOOK, firmLook, PAL } from "./rek-gfx.js?v=171";
import { MAPY, START } from "./rek-maps.js?v=171";
import { bitwa } from "./rek-bitwa.js?v=171";
import { menu } from "./rek-menu.js?v=171";
export const VW = 240, VH = 160, SAVE = "iqRekruter";
const DIR = [[0, 1], [-1, 0], [1, 0], [0, -1]], OPP = [3, 2, 1, 0];
const cvs = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const rc = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const nowy = (id, lvl, aw = 0) => { const m = { id, lvl, aw, xp: lvl * lvl * lvl, hp: 1, mv: [] }; const t = GAT[id].t, ks = []; UCZY[t].forEach(([l, k]) => { if (l <= lvl && !ks.includes(k)) ks.push(k); }); m.mv = ks.slice(-4).map((k) => [k, RUCH[k][4]]); m.hp = staty(m).kon; return m; };
export const maxhp = (m) => staty(m).kon;
export function uruchom(parent, hooks) {
  const sceneCls = class Main extends Phaser.Scene {
    constructor() { super("Main"); }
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
      const it = o.items.map((x) => [].concat(x)), n = it.length, vis = Math.min(n, o.vis || 8), w = o.w || Math.max(56, Math.max(...it.map((q) => String(q[0]).length * 8 + (q[1] ? String(q[1]).length * 8 + 8 : 0))) + 28), x = o.x ?? 8, y = o.y ?? 8, h = vis * 12 + 10; let cur = o.cur || 0, off = 0;
      const cont = this.add.container(0, 0).setDepth(1200).setScrollFactor(0); this.box(x, y, w, h, PAL.bg, cont); const rows = [], cu = this.tx(x + 5, y + 5, "▶", "gbr", true, cont), up = this.tx(x + w - 11, y + 1, "▼", "gbm", true, cont), dn = this.tx(x + w - 11, y + h - 10, "▼", "gbm", true, cont);
      for (let i = 0; i < vis; i++) rows.push([this.tx(x + 15, y + 5 + i * 12, "", "gb", true, cont), this.tx(x + w - 6, y + 5 + i * 12, "", "gbm", true, cont)]);
      const paint = () => { if (cur < off) off = cur; if (cur >= off + vis) off = cur - vis + 1; for (let i = 0; i < vis; i++) { const q = it[off + i]; rows[i][0].setText(this.safe(q[0])).setFont ? 0 : 0; rows[i][0].setText(this.safe(q[0])); rows[i][1].setText(q[1] ? this.safe(String(q[1])) : ""); rows[i][1].x = x + w - 6 - 8 * (q[1] ? String(q[1]).length : 0); } cu.y = y + 5 + (cur - off) * 12; up.setVisible(off > 0).setScale(1, -1).y = y + 10; dn.setVisible(off + vis < n); if (o.onMove) o.onMove(cur); }; paint();
      const r = await new Promise((res) => { const hd = { key: (k) => { if (k === "u") { cur = (cur + n - 1) % n; this.snd("klik"); paint(); } else if (k === "d") { cur = (cur + 1) % n; this.snd("klik"); paint(); } else if (k === "a") { this.popUI(hd); res(cur); } else if (k === "b" && o.cancel !== false) { this.popUI(hd); res(-1); } } }; this.pushUI(hd); }); cont.destroy(); return r;
    }
    async tak() { return (await this.menu({ items: ["TAK", "NIE"], x: 176, y: 70, vis: 2 })) === 0; }
    /* ---------- tytul ---------- */
    async tytul() {
      this.mode = "title"; this.mapClear(); if (!this.splashed) { this.splashed = 1; const sp = this.add.container(0, 0).setDepth(950).setScrollFactor(0); this.hud.add(sp); const bg = this.add.graphics(); bg.fillStyle(0x2F6FED, 1); bg.fillRect(0, 0, VW, VH); bg.fillStyle(0xFFC93C, 1); bg.fillRect(0, 44, VW, 64); sp.add(bg); const L = [["ZATRUDNIJ", 50, "gb"], ["ICH", 70, "gbr"], ["WSZYSTKICH!", 90, "gb"]]; for (const [t, y, f] of L) { const q = this.tx(120, y, t, f, true, sp).setOrigin(0.5, 0).setScale(2); await this.wait(550); } this.tx(120, 128, "IQmon - kadry w terenie", "gbw", true, sp).setOrigin(0.5, 0); await Promise.race([this.waitKey(), this.wait(2200)]); this.uis.length = 0; sp.destroy(); } const c = this.add.container(0, 0).setDepth(900).setScrollFactor(0); this.hud.add(c); const g = this.add.graphics(); g.fillStyle(0xF4F1E0, 1); g.fillRect(0, 0, VW, VH); g.fillStyle(0xFFC93C, 1); g.fillRect(0, 26, VW, 50); g.fillStyle(0x2F6FED, 1); g.fillRect(0, 24, VW, 2); g.fillRect(0, 76, VW, 2); g.fillStyle(0x4FB04A, 1); g.fillRect(0, 122, VW, 38); g.fillStyle(0x3B8A36, 1); g.fillRect(0, 122, VW, 2); c.add(g);
      const a = this.tx(120, 32, "IQmon", "gb", true, c).setOrigin(0.5, 0).setScale(3); const b = this.tx(120, 60, "Zatrudnij ich wszystkich!", "gbr", true, c).setOrigin(0.5, 0), d = this.tx(120, 8, "IQ KADRY - EDYCJA ZOLTA", "gbm", true, c).setOrigin(0.5, 0);
      arkuszPostaci(this, "hero", HERO); const hs = this.add.image(120, 134, "hero", 0).setScale(2).setScrollFactor(0); c.add(hs); [["teczka", 60], ["kask", 180]].forEach(([k, x]) => c.add(this.add.image(x, 136, k).setScale(2).setScrollFactor(0)));
      let sv = null; try { sv = JSON.parse(localStorage.getItem(SAVE)); } catch {} const items = sv ? ["KONTYNUUJ", "NOWA GRA"] : ["NOWA GRA"]; const info = sv ? this.tx(120, 82, `Zatrudnieni: ${Object.keys(sv.hired || {}).length}/20`, "gb", true, c).setOrigin(0.5, 0) : null;
      const i = await this.menu({ items, x: 80, y: 90, vis: items.length, cancel: false }); if (info) info.destroy(); c.destroy();
      if (sv && i === 0) { this.S = sv; this.S.party.forEach((m) => { m.mv = m.mv || []; }); return this.wejdz(sv.map, sv.x, sv.y, sv.d, true); }
      if (sv) { this.dlg0 = 1; await this.say(["Skasować zapis i zacząć od nowa?"], 0); if (!(await this.tak())) return this.tytul(); }
      this.nowaGra();
    }
    async nowaGra() {
      const pick = KADRA.map((k) => k.id).sort(() => Math.random() - 0.5).slice(0, 3);
      this.S = { map: START.m, x: START.x, y: START.y, d: START.d, party: [], res: [], items: { umowa: 0 }, money: 0, flags: {}, hired: {}, seen: {}, badges: [], t: 0, start3: pick };
      await this.wejdz(START.m, START.x, START.y, START.d, true); await this.wait(300); await this.intro();
    }
    /* ---------- swiat ---------- */
    mapClear() { if (this.animEv) { this.animEv.remove(); this.animEv = null; } if (this.layer) { this.layer.destroy(); this.layer = null; } this.ent.forEach((e) => e.sp.destroy()); this.ent = []; if (this.hero) { this.hero.sp.destroy(); this.hero = null; } }
    ch(x, y) { const m = this.M; return y < 0 || x < 0 || y >= m.h || x >= m.w ? "T" : m.g[y][x]; }
    async wejdz(id, x, y, d, silent) {
      if (!silent) { this.cam.fadeOut(110, 20, 16, 42); await this.wait(130); } this.mapClear(); this.mode = "swiat"; const M = MAPY[id]; this.M = M; this.S.map = id; { const all = M.g.join(""), ind = (all.match(/[FXcCGuIeN]/g) || []).length > all.length * 0.35; this.cam.setBackgroundColor(ind ? PAL.dk : "#4C9E48"); } const data = M.g.map((r) => [...r].map((c) => TX[LEG[c]] - 1));
      const mk = "map_" + id; if (!this.textures.exists(mk)) { this.textures.addCanvas(mk, mapaCanvas(M, this.tsAnim[0])); this.textures.addCanvas(mk + "_1", mapaCanvas(M, this.tsAnim[1])); } this.layer = this.add.image(0, 0, mk).setOrigin(0).setDepth(0); if (/[~f,]/.test(M.g.join(""))) { let fr = 0; this.animEv = this.time.addEvent({ delay: 480, loop: true, callback: () => { fr ^= 1; if (this.layer) this.layer.setTexture(fr ? mk + "_1" : mk); } }); }
      (M.npc || []).forEach((n) => { if (this.hidden(n)) return; this.addEnt(n); });
      arkuszPostaci(this, "hero", HERO); const sp = this.add.sprite(x * 16, y * 16, "hero", d * 3).setOrigin(0).setDepth(y * 16 + 20); this.hero = { sp, x, y, d, alt: 0 }; this.cam.setBounds(-9999, -9999, 20000, 20000); this.kam(); this.S.x = x; this.S.y = y; this.S.d = d;
      if (!silent) { this.cam.fadeIn(110, 20, 16, 42); await this.wait(120); } this.zapis(true); this.hooki();
    }
    hidden(n) { const f = this.S.flags; if (n.hid && f[n.hid]) return true; if (n.obj && f[n.id + "_got"]) return true; return false; }
    spec(k) {
      if (LOOK[k]) return LOOK[k]; let m;
      if ((m = /^firm(\d)$/.exec(k))) return firmLook(["#E5493A", "#2F9E5B", "#E8833A"][m[1] - 1], +m[1]);
      if ((m = /^firm_(\w+?)(_a|_b)?$/.exec(k))) { const F = FIRMY.find((f) => f.id === m[1]) || FIRMY[0]; return m[2] === "_a" ? firmLook(F.c, 1) : m[2] === "_b" ? firmLook(F.c, 3) : { ...firmLook(F.c, 0), glasses: true, star: false, hair: "#C8C8C8" }; } return LOOK.dziecko;
    }
    addEnt(n) {
      let sp; if (n.obj) sp = this.add.image(n.x * 16, n.y * 16, n.obj).setOrigin(0); else { const key = "sp_" + n.look; arkuszPostaci(this, key, this.spec(n.look)); sp = this.add.sprite(n.x * 16, n.y * 16, key, (n.d || 0) * 3).setOrigin(0); } sp.setDepth(n.y * 16 + 10); const e = { def: n, sp, x: n.x, y: n.y, d: n.d || 0, key: n.look ? "sp_" + n.look : null }; this.ent.push(e); return e;
    }
    entAt(x, y) { return this.ent.find((e) => e.x === x && e.y === y); }
    kam() { const h = this.hero, M = this.M, px = h.sp.x + 8, py = h.sp.y + 8; let sx = px - VW / 2, sy = py - VH / 2; sx = M.w * 16 <= VW ? -(VW - M.w * 16) / 2 : Math.max(0, Math.min(M.w * 16 - VW, sx)); sy = M.h * 16 <= VH ? -(VH - M.h * 16) / 2 : Math.max(0, Math.min(M.h * 16 - VH, sy)); this.cam.setScroll(Math.round(sx), Math.round(sy)); }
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
    async przyszedl() {
      const h = this.hero, M = this.M, k = h.x + "," + h.y, w = M.warp && M.warp[k]; this.S.steps = (this.S.steps || 0) + 1;
      if (w) { if (w.need && !this.S.flags[w.need]) { await this.say(w.msg || "Nie teraz."); await this.krok(OPP[h.d], true); return; } if (w.gym !== undefined && this.S.badges.length < w.gym) { await this.say(["Drzwi zamknięte. Wisi kartka: „Wstęp tylko dla rekruterów z Kontraktem poprzedniej firmy”."]); await this.krok(OPP[h.d], true); return; }
        let { m, x, y, d } = w; if (w.firmaWyj !== undefined) { const p = MAPY.miasto.firmaD[w.firmaWyj].split(",").map(Number); x = p[0]; y = p[1] + 1; d = 0; } this.busy = true; await this.wejdz(m, x, y, d); return; }
      if (await this.szukaTrenera()) return;
      const c = this.ch(h.x, h.y); if (M.enc && (c === "," || c === "e") && Math.random() < 0.13) { this.busy = true; await this.wait(100); await this.dziki(); }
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
      const h = this.hero, [dx, dy] = DIR[h.d]; let x = h.x + dx, y = h.y + dy, e = this.entAt(x, y); const M = this.M;
      if (!e && "M".includes(this.ch(x, y))) { e = this.entAt(x + dx, y + dy); }
      if (e) { this.busy = true; if (e.key && !e.def.obj) this.obrocE(e, OPP[h.d]); await this.rozmowa(e); if (e.key) this.obrocE(e, e.def.d || 0); this.busy = false; return; }
      const s = M.sign && M.sign[x + "," + y]; if (s) { this.busy = true; await this.say(s); this.busy = false; }
    }
    hiredN() { return Object.keys(this.S.hired).length; }
    async rozmowa(e) {
      const n = e.def, S = this.S, f = S.flags, id = n.id;
      if (n.tr) { if (!f["t_" + id]) return this.wyzwanie(e); return this.say(n.tr.post); }
      if (/^t[012]$/.test(id)) return this.teczka(+id[1]);
      if (n.obj) return this.przedmiot(e);
      if (id === "tym") return this.tymoteusz();
      if (id === "mama") { await this.say("Mama: Karol, wyglądasz na zmęczonego. Siadaj, zrobię Ci kawy!"); this.lecz(); await this.say(["Zjadłeś kanapkę i wypiłeś kawę. Cała ekipa wypoczęta!"]); return this.say("Mama: I pamiętaj. Zatrudniaj mądrze, synku."); }
      if (id === "pielegniarka") { await this.say("Witamy w Centrum Kadr. Zadbamy o Twoich pracowników!"); this.lecz(); return this.say(["Gotowe! Twoja ekipa jest wypoczęta i w pełnej formie.", "Zapraszamy ponownie!"]); }
      if (id === "heniek") return this.heniek();
      if (id === "sklep2") { await this.say("Sklep Premium. Mamy wszystko dla rekrutera!"); return this.sklep(["umowa", "premium", "kawa", "obiad", "urlop", "l4"]); }
      if (id === "irena") return this.irena();
      if (id === "stary") return this.say(["Stary majster: Za moich czasów rekrutowało się przy piwku. Dziś umowy i tabelki.", `Zatrudniłeś już ${this.hiredN()} z 20 osób. Tak trzymaj!`, "Słaby pracownik nie podpisze umowy. Najpierw go trochę zmęcz, ale nie za mocno!"]);
      if (n.say) return this.say(n.say);
    }
    async przedmiot(e) {
      const id = e.def.id, S = this.S; const g = () => { S.flags[id + "_got"] = 1; e.sp.destroy(); this.ent = this.ent.filter((x) => x !== e); };
      if (id === "skrz") { if (S.flags.q1 === 1) { S.items.wiertarka_q = 1; g(); await this.say(["Skrzynka z narzędziami. W środku leży zgubiona wiertarka!", "Karol zabiera: Zgubiona wiertarka."]); } else await this.say(["Stara skrzynka z narzędziami. W środku same śrubki."]); }
      if (id === "kask") { S.items.kask_q = 1; g(); await this.say(["Na ziemi leży żółty kask z napisem „Irena”.", "Karol zabiera: Kask Ireny."]); }
    }
    async teczka(i) {
      const S = this.S, id = S.start3[i], G = GAT[id]; await this.say([`Teczka personalna: ${G.n}. Fach: ${TYPY[TI[G.t]][1]}. Poziom 5.`]); await this.say("Zatrudnić tego pracownika?", 1); if (!(await this.tak())) return this.say("Dobrze, przemyśl to jeszcze.");
      S.flags.start = 1; S.items.umowa = 8; S.items.kawa = (S.items.kawa || 0) + 3; S.money = 1500; S.party = [nowy(id, 8)]; S.hired[id] = 1; S.seen[id] = 1; this.ent.filter((e) => /^t[012]$/.test(e.def.id)).forEach((e) => e.sp.destroy()); this.ent = this.ent.filter((e) => !/^t[012]$/.test(e.def.id)); this.hooki();
      await this.say([`Karol zatrudnia: ${G.n}! Hurra!`, `Tymoteusz D.: Świetny wybór! ${G.n} będzie z Tobą na dobre i na złe.`, "Tymoteusz D.: Weź jeszcze 5 Umów i 1000 zł na początek. Zatrudniaj każdego, kogo spotkasz w terenie.", "Karol dostaje: 5 x Umowa i 1000 zł.", "Tymoteusz D.: Wolni fachowcy kręcą się po wysokiej trawie. Osłab ich i podsuń umowę. Potem pokonaj szefów sześciu firm!", "Tymoteusz D.: Zatrudnij ich wszystkich, Karol. Firma na Ciebie liczy!"]); this.zapis(true);
    }
    async intro() {
      this.busy = true; const S = this.S, h = this.hero, tym = this.ent.find((e) => e.def.id === "tym"); await this.say(["Tymoteusz D.: Karol! Podejdź no tu."], 0);
      for (const d of [1, 1, 3, 3, 3, 3, 3, 2]) await this.krok(d); h.sp.setFrame(6); this.obrocE(tym, 1);
      await this.say(["Tymoteusz D.: Witaj w biurze firmy IQ. Zdaje się, że niewiele nam zostało.", "Tymoteusz D.: Karol, jesteś naszym najlepszym pracownikiem biura. W Tobie jest nadzieja.", "Tymoteusz D.: Jesteś naszą ostatnią szansą. Idź w świat i zatrudniaj dla nas nowych ludzi. Dzięki temu nasza firma odniesie sukces!", "Tymoteusz D.: W okolicy kręci się dwudziestu świetnych fachowców. Twoim zadaniem jest zatrudnić ich wszystkich!", "Tymoteusz D.: Na początek pomoże Ci jeden z trzech pracowników, których wybrałem. Leżą na stole.", "Tymoteusz D.: Podejdź do stołu i wybierz teczkę. Wybieraj dobrze!"]);
      this.busy = false;
    }
    async tymoteusz() {
      const S = this.S, f = S.flags, n = this.hiredN(); if (!f.start) return this.say("Tymoteusz D.: Wybierz jedną z teczek na stole, Karol!");
      if (S.badges.length >= 6 && !f.koniec) { f.koniec = 1; await this.say(["Tymoteusz D.: Karol... Pokonałeś szefów wszystkich sześciu firm!", "Tymoteusz D.: Loadme, GTA, Hawe, MAXTO, IT Partners i Elektroteam kłaniają się naszej firmie.", "Tymoteusz D.: Firma IQ odnosi sukces, a to wszystko dzięki Tobie. Dziękuję!", n >= 20 ? "Tymoteusz D.: I zatrudniłeś wszystkich dwudziestu. Jesteś legendą rekrutacji!" : `Tymoteusz D.: Jeszcze ${20 - n} osób czeka na umowę. Zatrudnij ich wszystkich!`]); return; }
      if (n >= 20 && !f.dyplom) { f.dyplom = 1; S.money += 3000; await this.say(["Tymoteusz D.: Zatrudniłeś wszystkich dwudziestu!", "Tymoteusz D.: Dyplom Mistrza Rekrutacji należy do Ciebie. Oraz 3000 zł premii!"]); return; }
      if (f.koniec) return this.say([`Tymoteusz D.: Firma kwitnie. Zatrudnieni: ${n}/20.`, n >= 20 ? "Nie ma już kogo zatrudniać. Brawo!" : "Zatrudnij ich wszystkich, zanim ktoś Cię uprzedzi!"]);
      if ((S.items.umowa || 0) < 3) { S.items.umowa = (S.items.umowa || 0) + 3; await this.say(["Tymoteusz D.: Widzę, że kończą Ci się umowy. Weź trzy.", "Karol dostaje: 3 x Umowa."]); return; }
      await this.say([`Tymoteusz D.: Zatrudnieni: ${n}/20. Pokonane firmy: ${S.badges.length}/6.`, "Tymoteusz D.: Tak trzymaj. Idź drogą na północ."]);
    }
    async heniek() {
      const S = this.S, f = S.flags;
      if (!f.q1) { f.q1 = 1; await this.say(["Heniek: Karol! Dobrze, że jesteś. Zgubiłem wiertarkę gdzieś na Drodze 1.", "Heniek: Zostawiłem ją w skrzynce przy kamieniu. Przyniesiesz? Hojnie się odwdzięczę!"]); }
      else if (f.q1 === 1 && S.items.wiertarka_q) { f.q1 = 2; delete S.items.wiertarka_q; S.money += 600; S.items.umowa = (S.items.umowa || 0) + 5; await this.say(["Heniek: Moja wiertarka! Karol, jesteś wielki!", "Karol dostaje: 600 zł i 5 x Umowa."]); }
      else if (f.q1 === 1) await this.say(["Heniek: Wiertarka powinna leżeć w skrzynce na Drodze 1, na wschodzie."]);
      await this.say("Heniek: W czym mogę pomóc?", 1); return this.sklep(["umowa", "kawa", "obiad"]);
    }
    async irena() {
      const S = this.S, f = S.flags;
      if (!f.q2) { f.q2 = 1; return this.say(["Irena: Och, Karol! Zgubiłam żółty kask w jaskini. Boję się tam iść.", "Irena: Jak go znajdziesz, odwdzięczę się!", "Irena: Jaskinia jest na północnym wschodzie."]); }
      if (f.q2 === 1 && S.items.kask_q) { f.q2 = 2; delete S.items.kask_q; S.money += 800; S.items.premium = (S.items.premium || 0) + 2; return this.say(["Irena: Mój kask! Dziękuję, Karol!", "Karol dostaje: 800 zł i 2 x Umowa Premium."]); }
      if (f.q2 === 2) return this.say("Irena: Dzięki Tobie mogę znowu bezpiecznie pracować!");
      return this.say("Irena: Kask... zgubiłam go w jaskini. Błagam, znajdź go.");
    }
    lecz() { this.S.party.forEach((m) => { m.hp = maxhp(m); m.mv = m.mv.map(([k]) => [k, RUCH[k][4]]); }); }
    hooki() { try { hooks.score(this.hiredN()); hooks.head(`Zatrudnieni ${this.hiredN()}/20  Kontrakty ${this.S.badges.length}/6`); } catch {} }
    zapis(cicho) { if (!this.S || !this.S.flags) return; if (!this.S.flags.start && this.S.map === "biuro") return; try { localStorage.setItem(SAVE, JSON.stringify(this.S)); } catch {} }
    /* ---------- petla ---------- */
    update(t, dt) {
      if (this.mode === "title" && !this.S) { /* menu obsluguje sie samo */ }
      if (this.S && this.mode !== "title") this.tAcc += dt; if (this.tAcc > 1000) { this.S.t = (this.S.t || 0) + Math.floor(this.tAcc / 1000); this.tAcc %= 1000; }
      while (this.q.length) { const k = this.q.shift(); const top = this.uis[this.uis.length - 1]; if (top) top.key(k); else if (this.mode === "swiat" && !this.busy && this.hero) { if (k === "a") this.akcja(); else if (k === "start") this.menuGlowne(); } }
      const now = t; for (const k of Object.keys(this.held)) { if (!this.held[k]) continue; if (this.uis.length) { if (now - (this.heldT[k] || 0) > (this.rep ? 90 : 320)) { this.heldT[k] = now; this.rep = true; const top = this.uis[this.uis.length - 1]; if (top && "udlr".includes(k)) top.key(k); } } }
      if (this.mode === "swiat" && !this.busy && !this.uis.length && this.hero) { const k = ["u", "d", "l", "r"].find((c) => this.held[c]); if (k) { this.busy = true; this.idzWorld({ d: 0, l: 1, r: 2, u: 3 }[k]).then(() => { this.busy = false; }).catch((e) => { console.error(e); this.busy = false; }); } }
    }
    press(k) { this.q.push(k); if ("udlr".includes(k)) { this.rep = false; this.heldT[k] = performance.now(); } }
  };
  bitwa(sceneCls); menu(sceneCls);
  const mkGame = () => new Phaser.Game({ type: Phaser.CANVAS, parent, width: VW, height: VH, pixelArt: true, antialias: false, roundPixels: true, backgroundColor: "#2B3350", banner: false, audio: { noAudio: true }, scale: { mode: Phaser.Scale.NONE }, scene: [sceneCls], input: { keyboard: false, mouse: false, touch: false } });
  let game = null, dead = false;
  const ff = new FontFace("PS2P", "url(vendor/fonts/press-start-2p.woff2?v=171)"); const go = () => { if (!dead && !game) game = mkGame(); }; ff.load().then((f) => { document.fonts.add(f); return document.fonts.load("8px PS2P"); }).then(go, go);
  const sc = () => (game ? game.scene.getScene("Main") : null); window.__rekSc = sc;
  return { get game() { return game; }, press: (k) => { const s = sc(); if (s && s.q) s.press(k); }, hold: (k, v) => { const s = sc(); if (s && s.held) { s.held[k] = v; if (v) { s.rep = false; s.heldT[k] = performance.now(); } } }, pauza: (p) => { try { if (game) p ? game.loop.sleep() : game.loop.wake(); } catch {} }, reset: () => { try { localStorage.removeItem(SAVE); } catch {} const s = sc(); if (s && s.tytul) { s.S = null; s.uis.length = 0; s.busy = false; s.tytul(); } }, destroy: () => { dead = true; try { if (game) game.destroy(true); } catch {} }, scene: sc };
}

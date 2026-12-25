// Rekruter: walka turowa, zatrudnianie (lapanie), doswiadczenie, awanse.
import { GAT, KADRA, OBCY, RUCH, uczy, PRZ, FIRMY, TYPY, TI, mnozG, mnoz, staty, tytul, xpDo, POZ_AWANS, SC, SCN, CECHY, STSK, STAT } from "./rek-dane.js?v=255";
import { UM } from "./rek-dane.js?v=255";
import { reset, eff, krytyk, trafia, obrazenia, uderzSiebie, mozeSt, ustaw, zmien, lapanie, rnd as rnd2 } from "./rek-mech.js?v=255";
import { duzaPostac, specOf, HERO, PAL, artImg, artOn } from "./rek-gfx.js?v=255";
import { nowy, maxhp, IK } from "./rek-game.js?v=255";
const SK = Object.fromEntries(TYPY.map((t) => [t[0], t[3]])), KT = { f: "Fizyczny", t: "Techniczny", s: "Wsparcie" };
const mult = (s) => (s >= 0 ? (2 + s) / 2 : 2 / (2 - s)), rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export function bitwa(C) {
  Object.assign(C.prototype, {
    por(id, aw, back) { const k = (back ? "b_" : "f_") + id + "_" + aw; return duzaPostac(this, k, specOf(id, aw), back); },
    nm(m, wild) { return (wild && !GAT[m.id].obcy ? "Wolny " : "") + GAT[m.id].n; },
    async dziki() {
      const S = this.S, e = this.M.enc; S.encN = (S.encN || 0) + 1; if (!S.encT) S.encT = rnd(5, 10);
      let g = null; if (S.encN >= S.encT) { S.encN = 0; S.encT = rnd(5, 10); let pool = KADRA.filter((k) => k.pula === e[0] && !S.hired[k.id]); if (!pool.length) pool = KADRA.filter((k) => !S.hired[k.id]); if (pool.length) g = pool[rnd(0, pool.length - 1)]; }
      if (!g) g = OBCY[rnd(0, OBCY.length - 1)]; const l = rnd(e[1], e[2]) + 2 * S.badges.length;
      S.seen[g.id] = 1; const r = await this.walka({ wild: true, foe: [nowy(g.id, l)] }); this.busy = false; return r;
    },
    async walka(o) {
      const S = this.S, wild = !!o.wild, scene = this; this.mode = "bitwa"; S.party.forEach((m) => reset(m)); let foeI = 0, foe = reset(o.foe[0]); let turn = 0; S.seen[foe.id] = 1; let me = S.party.find((m) => m.hp > 0), tries = 0;
      const B = this.add.container(0, 0).setDepth(1050).setScrollFactor(0), add = (x) => { B.add(x); return x; };
      const flash = async () => { const f = add(this.add.rectangle(120, 80, 240, 160, 0xffffff).setScrollFactor(0)); for (let i = 0; i < 3; i++) { f.setAlpha(1); await this.wait(70); f.setAlpha(0); await this.wait(70); } f.destroy(); };
      const BGM = { wawer: 3, droga1: 6, las: 7, jask: 5, miasto: 2 }, bgn = "bg" + (this.M.bg !== undefined ? this.M.bg : BGM[this.S.map] ?? 0), bgk = await new Promise((res) => { const key = "bgn_" + bgn; if (this.textures.exists(key)) return res(key); const im = new Image(); im.onload = () => { this.textures.addImage(key, im); res(key); }; im.onerror = () => res(null); im.src = `bgn/${bgn}.png?v=255`; });
      let bgI = null; if (bgk) { bgI = this.add.image(0, -40, bgk).setOrigin(0).setScrollFactor(0); add(bgI); }
      const bg = this.add.graphics().setScrollFactor(0), bgG = bg; if (bgk) bg.setVisible(false); bg.fillStyle(0xD6EDB8, 1); bg.fillRect(0, 0, 240, 160); bg.fillStyle(0xE6F5CE, 1); for (let y = 0; y < 112; y += 6) bg.fillRect(0, y, 240, 3); bg.fillStyle(0xA9D77C, 1); bg.fillRect(0, 70, 240, 42); bg.fillStyle(0xB8E08C, 1); for (let y = 72; y < 112; y += 6) bg.fillRect(0, y, 240, 2); bg.fillStyle(0x6DB04E, 1); bg.fillEllipse(172, 70, 112, 20); bg.fillStyle(0x9ED672, 1); bg.fillEllipse(172, 68, 104, 16); bg.fillStyle(0x6DB04E, 1); bg.fillEllipse(58, 108, 118, 22); bg.fillStyle(0x9ED672, 1); bg.fillEllipse(58, 106, 110, 18); add(bg);
      await flash();
      const bar = (g, x, y, w, r) => { g.clear(); g.fillStyle(0x303848, 1); g.fillRect(x - 1, y - 1, w + 2, 7); g.fillStyle(0xE8E8E8, 1); g.fillRect(x, y, w, 5); r = Math.max(0, Math.min(1, r)); const c = r > 0.5 ? 0x48D058 : r > 0.2 ? 0xF8C020 : 0xE84838, c2 = r > 0.5 ? 0x88F098 : r > 0.2 ? 0xFCE070 : 0xF89888; const ww = Math.round(w * r); g.fillStyle(c, 1); g.fillRect(x, y, ww, 5); g.fillStyle(c2, 1); g.fillRect(x, y, ww, 2); };
      const ibox = (x, y, w, h) => { const g = this.add.graphics().setScrollFactor(0); g.fillStyle(0x2B5A3A, 0.35); g.fillRoundedRect(x + 2, y + 3, w, h, 4); g.fillStyle(0x305040, 1); g.fillRoundedRect(x, y, w, h, 4); g.fillStyle(0xFFF9DC, 1); g.fillRoundedRect(x + 2, y + 2, w - 4, h - 4, 3); g.fillStyle(0xE8DFB0, 1); g.fillRect(x + 4, y + h - 5, w - 8, 1); add(g); };
      ibox(6, 10, 116, 36); ibox(122, 70, 112, 42); const eb = add(this.add.graphics().setScrollFactor(0)), mb2 = add(this.add.graphics().setScrollFactor(0)), xb = add(this.add.graphics().setScrollFactor(0));
      const eN = this.tx(14, 16, "", "gb", true, B), eL = this.tx(110, 16, "", "gb", true, B), eH = this.tx(14, 31, "HP", "gby", true, B), mN = this.tx(132, 76, "", "gb", true, B), mL = this.tx(220, 76, "", "gb", true, B), mH = this.tx(132, 90, "HP", "gby", true, B), mT = this.tx(150, 99, "", "gb", true, B), eG = this.tx(14, 3, "", "gby", true, B), mG = this.tx(132, 99, "", "gbr", true, B);
      const tag = (m) => (m.st ? STSK[m.st] : "") + (m.vol && m.vol.conf > 0 ? (m.st ? " " : "") + "WYM" : ""), tags = () => { eG.setText(foe.st || (foe.vol && foe.vol.conf > 0) ? tag(foe) : ""); mG.setText(me.st || (me.vol && me.vol.conf > 0) ? tag(me) : ""); };
      let eS = null, mS = null, eD = 1, mD = 1;
      const rEn = () => { eN.setText(this.safe(this.nm(foe).slice(0, 9))); const l = "Lv" + foe.lvl; eL.setText(l); eL.x = 114 - 8 * l.length; bar(eb, 38, 32, 74, eD); tags(); };
      const rMe = () => { tags(); const s = staty(me); mN.setText(this.safe(this.nm(me).slice(0, 9))); const l = "Lv" + me.lvl; mL.setText(l); mL.x = 230 - 8 * l.length; bar(mb2, 154, 91, 74, mD); const tx2 = `${Math.max(0, me.hp)}/${s.kon}`; mT.setText(tx2); mT.x = 230 - 8 * tx2.length; const xg = GAT[me.id].xg, a = me.xp - xpDo(me.lvl, xg), b = xpDo(me.lvl + 1, xg) - xpDo(me.lvl, xg); xb.clear(); xb.fillStyle(0x303848, 1); xb.fillRect(130, 108, 98, 3); xb.fillStyle(0x40B0F8, 1); xb.fillRect(131, 108, Math.round(96 * Math.max(0, Math.min(1, a / b))), 2); };
      const showFoe = () => { if (eS) eS.destroy(); eS = add(this.add.image(178, 41, this.por(foe.id, foe.aw, false)).setScale(0.85).setScrollFactor(0)); eD = foe.hp / maxhp(foe); rEn(); };
      const showMe = () => { if (mS) mS.destroy(); mS = add(this.add.image(62, 98, this.por(me.id, me.aw, true)).setScale(1.4).setScrollFactor(0)); B.sendToBack(mS); if (bgG) B.sendToBack(bgG); if (bgI) B.sendToBack(bgI); mD = me.hp / maxhp(me); rMe(); };
      const pan = (x, y, w, h, bgc, brd, brd2) => { const g = this.add.graphics().setScrollFactor(0); g.fillStyle(brd, 1); g.fillRect(x, y, w, h); g.fillStyle(brd2, 1); g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle(bgc, 1); g.fillRect(x + 4, y + 4, w - 8, h - 8); add(g); return g; };
      const dlg = pan(0, 112, 240, 48, 0x3F6E80, 0x2A4654, 0xF0F0F4), dt = this.tx(12, 122, "", "gbw", true, B);
      const msg = async (t, auto = 700) => { const s = this.wrap(this.safe(t), 26).slice(0, 3).join("\n"); let i = 0, full = false; const h = this.pushUI({ key: (k) => { if (k === "a" || k === "b") full = true; } }); while (i < s.length && !full) { i++; dt.setText(s.slice(0, i)); await this.wait(14); } dt.setText(s); this.popUI(h); if (auto) await this.wait(auto); else { const ar = this.tx(224, 146, "▼", "gbr", true, B); await this.waitKey(); ar.destroy(); } };
      const barTo = async (mine) => { const m = mine ? me : foe, to = Math.max(0, m.hp) / maxhp(m); let cur = mine ? mD : eD; const st = (to - cur) / 14; for (let i = 0; i < 14; i++) { cur += st; if (mine) { mD = cur; rMe(); } else { eD = cur; rEn(); } await this.wait(18); } if (mine) { mD = to; rMe(); } else { eD = to; rEn(); } };
      const blink = async (mine) => { const s = mine ? mS : eS; for (let i = 0; i < 4; i++) { s.setVisible(false); await this.wait(60); s.setVisible(true); await this.wait(60); } };
      const lunge = async (mine) => { const s = mine ? mS : eS, x0 = s.x, dx = mine ? 14 : -14; await new Promise((r) => this.tweens.add({ targets: s, x: x0 + dx, duration: 90, yoyo: true, onComplete: r })); s.x = x0; };
      const wybor = async () => {
        let cur = 0; const box = pan(124, 112, 116, 48, 0xFFFFFF, 0x5A4B9A, 0xD8D0F0), its = ["WALKA", "TORBA", "EKIPA", "UCIEC"], tt = its.map((s, i) => this.tx(146 + (i % 2) * 48, 124 + Math.floor(i / 2) * 16, s, "gb", true, B)), cu = this.tx(136, 124, "▶", "gbr", true, B); dt.setText(this.safe("Co robi\n" + GAT[me.id].n.split(" ")[0].slice(0, 12) + "?"));
        const paint = () => { cu.x = 136 + (cur % 2) * 48; cu.y = 124 + Math.floor(cur / 2) * 16; }; paint(); const map = [0, 2, 1, 3];
        const r = await new Promise((res) => { const h = { key: (k) => { if (k === "l" && cur % 2) cur--; else if (k === "r" && !(cur % 2)) cur++; else if (k === "u" && cur > 1) cur -= 2; else if (k === "d" && cur < 2) cur += 2; else if (k === "a") { this.popUI(h); res([0, 1, 2, 3][cur]); } paint(); } }; this.pushUI(h); }); box.destroy(); tt.forEach((t) => t.destroy()); cu.destroy(); return [0, 2, 1, 3][r];
      };
      const tIc = (t, x, y) => { if (!this.textures.exists("ikony") && IK.img) this.textures.addSpriteSheet("ikony", IK.img, { frameWidth: 12, frameHeight: 12 }); if (!this.textures.exists("ikony")) return null; const im = this.add.image(x, y, "ikony", Math.max(0, IK.names.indexOf("t_" + t))).setOrigin(0).setScrollFactor(0); B.add(im); return im; };
      const typPop = async (t) => { if (!t || this.typOpen) return; this.typOpen = true; const nm = (x) => TYPY[TI[x]][3], all = TYPY.map((q) => q[0]), L = (a) => (a.length ? a.map(nm).join(" ") : "-"), el = [], pg = pan(6, 4, 228, 106, 0xFFFFFF, 0x5A4B9A, 0xFFF9DC), tt = this.tx(24, 10, this.safe(TYPY[TI[t]][1].toUpperCase()), "gbr", true, B); el.push(pg, tt); const ic = tIc(t, 10, 9); if (ic) el.push(ic);
        const rows = [["DOBRY NA", all.filter((d) => mnoz(t, d) > 1)], ["SLABO NA", all.filter((d) => mnoz(t, d) === 0.5)], ["BRAK NA", all.filter((d) => mnoz(t, d) === 0)], ["OBRYWA x2 OD", all.filter((a) => mnoz(a, t) > 1)]]; let y = 24;
        for (const [lab, arr] of rows) { el.push(this.tx(12, y, lab + ":", "gby", true, B)); y += 9; for (const ln of this.wrap(this.safe(L(arr)), 27)) { el.push(this.tx(12, y, ln, "gb", true, B)); y += 9; } y += 1; }
        el.forEach((x) => B.bringToTop(x)); await new Promise((res) => { const h = { key: (k) => { if (k === "a" || k === "b" || k === "plus" || k === "minus") { this.popUI(h); res(); } } }; this.pushUI(h); }); el.forEach((x) => x.destroy()); this.typOpen = false; };
      const wybRuch = async () => {
        const L = me.mv; let cur = 0; const b1 = pan(0, 112, 160, 48, 0xFFFFFF, 0x5A4B9A, 0xD8D0F0), b2 = pan(160, 112, 80, 48, 0xFFFFFF, 0x5A4B9A, 0xD8D0F0), rows = L.map((m, i) => this.tx(30, 118 + i * 10, this.safe(RUCH[m[0]][0].slice(0, 14)), "gb", true, B)), mIc = L.map((m, i) => { const im = tIc(RUCH[m[0]][1], 17, 117 + i * 10); if (im) im.setInteractive({ useHandCursor: true }).on("pointerdown", () => typPop(RUCH[m[0]][1])); return im; }).filter(Boolean), cu = this.tx(8, 118, "▶", "gbr", true, B), i1 = this.tx(172, 117, "", "gb", true, B), i2 = this.tx(172, 126, "", "gbm", true, B), i3 = this.tx(172, 135, "", "gb", true, B), i4 = this.tx(172, 144, "", "gb", true, B), fG = GAT[foe.id], mG = GAT[me.id], tn = (G) => [G.t, G.t2].filter(Boolean).map((t) => SK[t]).join("/"), ico = (G, x, y, dx) => [G.t, G.t2].filter(Boolean).map((t, i) => { if (!this.textures.exists("ikony") && IK.img) this.textures.addSpriteSheet("ikony", IK.img, { frameWidth: 12, frameHeight: 12 }); if (!this.textures.exists("ikony")) return null; const im = this.add.image(x + i * dx, y, "ikony", Math.max(0, IK.names.indexOf("t_" + t))).setOrigin(0).setScrollFactor(0).setInteractive({ useHandCursor: true }); im.on("pointerdown", () => typPop(t)); B.add(im); return im; }).filter(Boolean), tE = [...ico(fG, 14, 47, 14), ...ico(mG, 108, 78, 0).map((im, i) => (im.y += i * 13, im))];
        const paint = () => { cu.y = 118 + cur * 10; const m = L[cur], R = RUCH[m[0]]; i1.setText(`PP${String(m[1]).padStart(2, " ")}/${R[4]}`); i2.setText(SK[R[1]].slice(0, 8) + " " + (R[5] === "f" ? "F" : R[5] === "t" ? "T" : "W")); i3.setText(R[2] ? "Moc " + R[2] : "Status"); if (R[2]) { const e = mnozG(R[1], fG); i4.setText(e === 0 ? "BRAK!" : e >= 4 ? "SUPER x4" : e > 1 ? "DOBRY x2" : e < 1 ? "SLABY" : "ZWYKLY"); i4.setFont(e > 1 ? "gby" : e < 1 ? "gbr" : "gbm"); } else i4.setText(""); }; paint();
        const r = await new Promise((res) => { const h = { key: (k) => { if (k === "u") cur = (cur + L.length - 1) % L.length; else if (k === "d") cur = (cur + 1) % L.length; else if (k === "l") { typPop(RUCH[L[cur][0]][1]); return; } else if (k === "r") { typPop(fG.t); return; } else if (k === "a") { this.popUI(h); res(cur); } else if (k === "b") { this.popUI(h); res(-1); } paint(); } }; this.pushUI(h); }); [b1, b2, i1, i2, i3, i4, cu, ...tE, ...rows, ...mIc].forEach((x) => x.destroy()); return r;
      };
      const wybTeam = async (forced) => { const its = S.party.map((m) => [`${GAT[m.id].n.slice(0, 12)} L${m.lvl}`, m.hp > 0 ? `${m.hp}/${maxhp(m)}` : "KO"]); return this.menu({ items: its, x: 20, y: 6, vis: Math.min(6, its.length), cancel: !forced }); };
      const nmA = (x) => this.nm(x, wild && x === foe);
      const ustSt = async (d, st) => { if (!mozeSt(d, st)) return false; ustaw(d, st); const n = nmA(d); await msg({ sen: `${n}\nzasypia!`, zat: `${n}\nczeka na zatwierdzenie!`, nie: `${n}\ndostaje niestrawności!`, rak: `${n}\nporanił sobie rączkę!` }[st], 700); (d === me ? rMe : rEn)(); return true; };
      const ustWym = async (d) => { if (d.vol.conf > 0) return false; d.vol.conf = rnd2(2, 5); await msg(`${nmA(d)}\nzbiera się na wymioty!`, 700); (d === me ? rMe : rEn)(); return true; };
      const zmCecha = async (m, c, n) => { const dl = zmien(m, c, n), nn = nmA(m); if (!dl) return msg(`${nn}\n${CECHY[c]} nie może już ${n > 0 ? "wzrosnąć" : "spaść"}!`, 600); await msg(`${nn}\n${CECHY[c]} ${n >= 2 ? "mocno wzrasta" : n > 0 ? "wzrasta" : n <= -2 ? "mocno maleje" : "maleje"}!`, 600); };
      const wejscie = async (m, o) => { if (m.ab === "strach" && o.hp > 0) { await msg(`${nmA(m)}\n(${UM.strach[0]})`, 500); await zmCecha(o, "sil", -1); } };
      const hpZmien = async (m, d) => { m.hp = Math.max(0, Math.min(maxhp(m), m.hp + d)); await barTo(m === me); };
      const ataka = async (a, d, mvI, mine) => {
        const mv = a.mv[mvI], k = mv[0], R = RUCH[k], fx = R[6] || {}, na = nmA(a); a.vol = a.vol || {}; d.vol = d.vol || {};
        if (a.vol.flinch) { await msg(`${na}\njest zagadany i traci kolejkę!`, 700); return; }
        if (a.st === "sen") { a.sl--; if (a.sl <= 0) { a.st = null; (a === me ? rMe : rEn)(); await msg(`${na}\nsię budzi!`, 600); } else { await msg(`${na}\nśpi...`, 700); return; } }
        if (a.st === "zat" && Math.random() < 0.25) { await msg(`${na}\nczeka na zatwierdzenie\ni nie może działać!`, 800); return; }
        if (a.vol.conf > 0) { a.vol.conf--; if (a.vol.conf === 0) { (a === me ? rMe : rEn)(); await msg(`${na}\nprzestaje mieć mdłości.`, 600); } else { await msg(`${na}\nma mdłości...`, 500); if (Math.random() < 0.33) { await msg("Od mdłości uderza się\nw głowę!", 600); await blink(mine); await hpZmien(a, -uderzSiebie(a)); return; } } }
        mv[1] = Math.max(0, mv[1] - 1); await msg(`${na}\nużywa: ${R[0]}!`, 350); await lunge(mine);
        const self = R[2] === 0 && (fx.on || fx.heal);
        if (!self && !trafia(a, d, R)) return msg("Pudło!", 600);
        if (R[2] === 0) {
          let ok = true; const dn = nmA(d);
          if (fx.heal) { if (a.hp >= maxhp(a)) { await msg("Ale kondycja jest już pełna!", 600); return; } await hpZmien(a, Math.floor(maxhp(a) * fx.heal)); await msg(`${na}\nodzyskuje siły!`, 600); }
          if (fx.stg) for (const [c, n] of fx.stg) await zmCecha(fx.on ? a : d, c, n);
          if (fx.st) ok = await ustSt(d, fx.st); if (fx.st && !ok) await msg(d.st ? `${dn}\nma już problem zdrowotny!` : `${dn}\nto nie rusza!`, 700);
          if (fx.conf) { ok = await ustWym(d); if (!ok) await msg("Nic się nie stało...", 600); }
          return;
        }
        const nh = fx.hits ? rnd2(fx.hits[0], fx.hits[1]) : 1; let tot = 0, ef = 1, crit = false;
        for (let h = 0; h < nh && d.hp > 0; h++) { crit = krytyk(fx, a.item === "szczkask" ? 1 : 0, d); const r = obrazenia(a, d, R, crit); ef = r.ef; if (!r.dm) break; tot += r.dm; this.snd("cios"); await blink(!mine); d.hp = Math.max(0, d.hp - r.dm); await barTo(!mine); }
        if (nh > 1) await msg(`Trafił ${nh} razy!`, 500);
        if (ef === 0) return msg((d.ab === "uziemienie" && R[1] === "ele") || (d.ab === "zwyz" && R[1] === "zie") ? `${nmA(d)}\n(${UM[d.ab][0]}) nie ma efektu!` : "To nie ma żadnego efektu...", 900);
        if (crit) await msg("Cios krytyczny!", 500); if (ef > 1) await msg("To bardzo skuteczne!", 600); else if (ef < 1) await msg("To mało skuteczne...", 600);
        if (fx.recoil && tot) { await hpZmien(a, -Math.max(1, Math.floor(tot * fx.recoil))); await msg(`${na}\ncierpi od odrzutu!`, 600); }
        if (fx.drain && tot) { await hpZmien(a, Math.max(1, Math.floor(tot * fx.drain))); await msg(`${na}\nodzyskuje siły!`, 600); }
        if (d.hp > 0) {
          const p = fx.p === undefined ? 100 : fx.p;
          if (fx.st && Math.random() * 100 < p) await ustSt(d, fx.st);
          if (fx.conf && Math.random() * 100 < fx.conf) await ustWym(d);
          if (fx.flinch && Math.random() * 100 < fx.flinch) d.vol.flinch = true;
          if (fx.stg && Math.random() * 100 < p) for (const [c, n] of fx.stg) await zmCecha(fx.on ? a : d, c, n);
        }
      };
      const koniecTury = async (m) => { if (m.hp <= 0) return; m.vol = m.vol || {}; if ((m.ab === "kawa" || m.item === "termos") && m.hp < maxhp(m)) { await hpZmien(m, Math.max(1, Math.floor(maxhp(m) / 16))); await msg(`${nmA(m)}\nodzyskuje trochę sił (${m.item === "termos" && m.ab !== "kawa" ? "Termos" : UM.kawa[0]}).`, 500); } if (m.item === "baton" && m.hp > 0 && m.hp <= maxhp(m) / 2) { m.item = null; await hpZmien(m, 30); await msg(`${nmA(m)}\nzjada Baton energetyczny!`, 600); } if (m.st === "nie") { await msg(`${nmA(m)}\ncierpi na niestrawność!`, 500); await blink(m === me); await hpZmien(m, -Math.max(1, Math.floor(maxhp(m) / 8))); } else if (m.st === "rak") { await msg(`${nmA(m)}\nboli rączka!`, 500); await blink(m === me); await hpZmien(m, -Math.max(1, Math.floor(maxhp(m) / 8))); } };
      const wrog = (f) => {
        const L = f.mv.map((m, i) => [m, i]).filter(([m]) => m[1] > 0); if (!L.length) return -1;
        const w = L.map(([m]) => { const R = RUCH[m[0]], fx = R[6] || {}; if (R[2]) { const ef = mnozG(R[1], GAT[me.id]); return Math.max(0.05, R[2] * ef * (GAT[f.id].t === R[1] || GAT[f.id].t2 === R[1] ? 1.3 : 1) * (R[3] / 100)); }
          if (fx.heal) return f.hp < maxhp(f) / 2 ? 45 : 0.5; if (fx.st) return me.st ? 0.5 : 24; if (fx.conf) return me.vol && me.vol.conf > 0 ? 0.5 : 16; if (fx.stg) return fx.on ? ((f.stg[fx.stg[0][0]] || 0) >= 2 ? 1 : 14) : ((me.stg[fx.stg[0][0]] || 0) <= -2 ? 1 : 12); return 5; });
        let t = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) { t -= w[i]; if (t <= 0) return L[i][1]; } return L[0][1];
      };
      const wrogRuch = async (i) => { if (foe.hp <= 0 || me.hp <= 0) return; if (i === undefined) i = wrog(foe); if (i < 0) return msg(`${this.nm(foe, wild)} nie ma już siły!`); await ataka(foe, me, i, false); };
      const dodajXp = async (n, G) => {
        me.xp += n; await msg(`${this.nm(me)} zdobywa\n${n} PD.`, 600); rMe(); const xg = GAT[me.id].xg;
        while (me.xp >= xpDo(me.lvl + 1, xg) && me.lvl < 60) {
          const before = staty(me); me.lvl++; const after = staty(me); me.hp += after.kon - before.kon; mD = me.hp / after.kon; rMe(); this.snd("awans"); await msg(`${this.nm(me)} awansuje na poziom ${me.lvl}!`, 800);
          const dd = (k) => "+" + (after[k] - before[k]); await msg(`Kond ${dd("kon")} Sil ${dd("sil")} Wyt ${dd("wyt")}\nTec ${dd("tec")} Zim ${dd("zim")} Szy ${dd("szy")}`, 1200);
          for (const [l, k] of uczy(GAT[me.id])) if (l === me.lvl && !me.mv.some((m) => m[0] === k)) { if (me.mv.length < 4) me.mv.push([k, RUCH[k][4]]); else { let w = 0; me.mv.forEach((m, i) => { if (RUCH[m[0]][2] < RUCH[me.mv[w][0]][2]) w = i; }); await msg(`${this.nm(me)} zapomina: ${RUCH[me.mv[w][0]][0]}!`, 700); me.mv[w] = [k, RUCH[k][4]]; } await msg(`${this.nm(me)} uczy się:\n${RUCH[k][0]}!`, 900); }
          if ((me.aw || 0) < 2 && me.lvl >= POZ_AWANS[me.aw || 0]) { const old = tytul(me), b2 = staty(me); me.aw = (me.aw || 0) + 1; const a2 = staty(me); me.hp += a2.kon - b2.kon; await msg(`Co?! ${GAT[me.id].n} (${old}) awansuje!`, 900); showMe(); await flash(); await msg(`Teraz to: ${tytul(me)}!`, 1000); }
        }
      };
      const intro = async () => {
      let trSp = null;
      if (wild) { showFoe(); showMe(); await msg(GAT[foe.id].obcy ? `${this.nm(foe, true)}\nzagradza Ci drogę!` : `${this.nm(foe, true)}\npojawia się!\nMożna go zatrudnić!`); await msg(`Naprzód, ${this.nm(me)}!`, 500); }
      else { trSp = add(this.add.image(178, 41, duzaPostac(this, "trn_" + (o.trener.look || "x"), this.spec(o.trener.look), false)).setScale(0.85).setScrollFactor(0)); mS = add(this.add.image(62, 98, duzaPostac(this, "hb", HERO, true)).setScale(1.4).setScrollFactor(0)); B.sendToBack(mS); if (bgG) B.sendToBack(bgG); if (bgI) B.sendToBack(bgI); eN.setText(""); mN.setText(""); await msg(`${o.nazwa}\nchce walczyć!`, 800); trSp.destroy(); await msg(`${o.nazwa} wysyła:\n${this.nm(foe)}!`, 500); showFoe(); await msg(`Naprzód, ${this.nm(me)}!`, 500); showMe(); }
      await wejscie(me, foe); await wejscie(foe, me); };
      await intro();
      let wynik = null;
      while (!wynik) {
        const a = await wybor(); let akcja = null;
        if (a === 0) { const i = await wybRuch(); if (i < 0) continue; if (me.mv[i][1] <= 0) { await msg("Brak punktów PP!", 600); continue; } akcja = { t: "ruch", i }; }
        else if (a === 1) { const i = await wybTeam(false); if (i < 0) continue; if (S.party[i] === me) { await msg("Ten pracownik już walczy!", 700); continue; } if (S.party[i].hp <= 0) { await msg("Ten pracownik jest nieprzytomny!", 700); continue; } akcja = { t: "zmiana", i }; }
        else if (a === 2) {
          const ks = Object.keys(PRZ).filter((k) => (S.items[k] || 0) > 0 && !PRZ[k][3].klucz && ((!PRZ[k][3].ball && !PRZ[k][3].bait) || wild)); if (!ks.length) { await msg("Torba jest pusta!", 700); continue; }
          const j = await this.menu({ items: ks.map((k) => [PRZ[k][0], "x" + S.items[k]]), x: 40, y: 6, vis: Math.min(6, ks.length) }); if (j < 0) continue; const k = ks[j]; if (PRZ[k][3].ball) akcja = { t: "umowa", k }; else if (PRZ[k][3].bait) { if (GAT[foe.id].obcy) { await msg("Ten pracownik ma już pracę w innej firmie!", 900); continue; } if (foe.bait) { await msg("Kandydat już dostał obietnicę premii.", 800); continue; } akcja = { t: "premia", k }; } else if (PRZ[k][3].buff) akcja = { t: "buff", k };
          else { const i = await wybTeam(false); if (i < 0) continue; const m = S.party[i], P = PRZ[k][3]; const nc = P.cure && ((m.st && P.cure.includes(m.st)) || (P.cure.includes("wym") && m.vol && m.vol.conf > 0)), nh = P.heal && m.hp > 0 && m.hp < maxhp(m); if (P.cure ? (m.hp <= 0 || !(nc || nh)) : P.revive ? m.hp > 0 : m.hp <= 0 || m.hp >= maxhp(m)) { await msg("To nic by nie dało.", 700); continue; } akcja = { t: "lek", k, i }; }
        } else { if (!wild) { await msg("Przed rekruterem nie ma ucieczki!", 800); continue; } akcja = { t: "ucieczka" }; }
        /* kolejnosc: wszystko poza atakiem jest pierwsze */
        let wrogMa = true; me.vol = me.vol || {}; foe.vol = foe.vol || {}; me.vol.flinch = false; foe.vol.flinch = false;
        if (akcja.t === "zmiana") { await msg(`Wracaj, ${this.nm(me)}!`, 400); me = reset(S.party[akcja.i]); showMe(); await msg(`Naprzód, ${this.nm(me)}!`, 500); await wejscie(me, foe); }
        else if (akcja.t === "buff") { const P = PRZ[akcja.k][3]; S.items[akcja.k]--; await msg(`${GAT[me.id].n.split(" ")[0]}: ${PRZ[akcja.k][0]}!`, 600); for (const [c, n] of P.buff) await zmCecha(me, c, n); if (P.dmg) { me.hp = Math.max(1, me.hp - P.dmg); await barTo(true); } }
        else if (akcja.t === "lek") { const m = S.party[akcja.i], P = PRZ[akcja.k][3], was = m.hp; S.items[akcja.k]--; if (P.cure) { if (P.cure.includes(m.st)) m.st = null; if (P.cure.includes("wym") && m.vol) m.vol.conf = 0; if (P.dmg) m.hp = Math.max(1, m.hp - P.dmg); if (P.heal) m.hp = Math.min(maxhp(m), m.hp + P.heal); if (m === me) { rMe(); await barTo(true); } await msg(`${GAT[m.id].n}\nczuje się lepiej!`, 800); } else { if (P.revive) m.hp = Math.floor(maxhp(m) * P.revive); else m.hp = Math.min(maxhp(m), m.hp + P.heal); await msg(`${GAT[m.id].n} odzyskuje siły!\n(+${m.hp - was} kondycji)`, 800); if (m === me) await barTo(true); } }
        else if (akcja.t === "premia") { S.items[akcja.k]--; await msg("Tymoteusz obiecuje premię!", 700); foe.bait = PRZ[akcja.k][3].bait; await msg(`${GAT[foe.id].n}\npatrzy przychylniej!\n(Szansa na podpis x${PRZ[akcja.k][3].bait})`, 1000); }
        else if (akcja.t === "umowa") {
          const k = akcja.k, ball = PRZ[k][3].ball, G = GAT[foe.id]; if (G.obcy) { await msg("Ten pracownik ma już pracę w innej firmie!", 1000); continue; } S.items[k]--; await msg(`Tymoteusz podsuwa:\n${PRZ[k][0]}!`, 600); eS.setVisible(false); const tc = add(this.add.image(172, 44, "teczka").setScale(3).setScrollFactor(0)); const C = Math.max(1, Math.round(G.rate * 190)), mul = ball * (foe.bait || 1) * (PRZ[k][3].first && turn < 1 ? PRZ[k][3].first : 1), n4 = lapanie(foe, maxhp(foe), C, mul), ok = n4 >= 4, sh = ok ? 3 : Math.min(2, n4);
          for (let i = 0; i < sh + (ok ? 0 : 0); i++) { for (const dx of [-3, 3, 0]) { tc.x = 172 + dx; await this.wait(110); } await msg(".".repeat(i + 1), 350); }
          if (ok) { tc.destroy(); const had = S.hired[foe.id]; S.hired[foe.id] = 1; foe.hp = Math.max(1, foe.hp); foe.st = null; foe.vol = {}; const full = S.party.length >= 6; if (!full) S.party.push(foe); else S.res.push(foe); this.hooki(); this.snd("hura"); await msg(`Zatrudniono:\n${GAT[foe.id].n}! Hurra!`, 1200); if (full) await msg("Drużyna pełna! Pracownik trafia do rezerwy.", 1200); if (!had && this.hiredN() === 20) await msg("ZATRUDNIŁEŚ ICH WSZYSTKICH!", 1500); wynik = "zatrudniony"; break; }
          tc.destroy(); eS.setVisible(true); await msg(["Ech! Nie podpisał umowy.", "Prawie podpisał!", "Nie tym razem!"][sh] || "Nie podpisał.", 800);
        } else if (akcja.t === "ucieczka") { tries++; const sa = eff(me, "szy"), sb = eff(foe, "szy"), p = Math.min(1, 0.5 + ((sa - sb) / (sa + sb)) * 0.4 + 0.1 * tries); if (Math.random() < p) { await msg("Uciekłeś bezpiecznie!", 700); wynik = "ucieczka"; break; } await msg("Nie udało się uciec!", 700); }
        else if (akcja.t === "ruch") {
          const fi = wrog(foe), pr = (m, i) => (i < 0 ? 0 : (RUCH[m.mv[i][0]][6] || {}).pri || 0), pa = pr(me, akcja.i), pb = pr(foe, fi), sa = eff(me, "szy"), sb = eff(foe, "szy"), ja = pa !== pb ? pa > pb : sa !== sb ? sa > sb : Math.random() < 0.5;
          if (ja) { await ataka(me, foe, akcja.i, true); if (foe.hp > 0) await wrogRuch(fi); } else { await wrogRuch(fi); if (me.hp > 0) await ataka(me, foe, akcja.i, true); } wrogMa = false;
        }
        if (akcja.t !== "ruch" && wynik == null) await wrogRuch();
        if (wynik == null) { await koniecTury(me); await koniecTury(foe); } turn++;
        /* po turze */
        if (foe.hp <= 0) {
          await msg(wild ? `${this.nm(foe, true)}\nnie daje rady!` : `${this.nm(foe)} nie daje rady!`, 800); await new Promise((r) => this.tweens.add({ targets: eS, y: eS.y + 30, alpha: 0, duration: 350, onComplete: r })); { const Gf = GAT[foe.id], xp = Math.max(1, Math.floor((Gf.bx * foe.lvl) / 7 * (wild ? 1 : 1.5) * (me.ab === "doswiadczony" ? 1.2 : 1) * (me.item === "karta" ? 1.5 : 1))), ei = SC.indexOf(Gf.ev), tot = (me.ev || []).reduce((x, y) => x + y, 0); if (ei >= 0 && me.ev && me.ev[ei] < 252 && tot < 510) me.ev[ei] += 1 + (foe.aw || 0); await dodajXp(xp); }
          foeI++; if (foeI >= o.foe.length) { wynik = "wygrana"; break; } foe = reset(o.foe[foeI]); S.seen[foe.id] = 1; await msg(`${o.nazwa} wysyła:\n${this.nm(foe)}!`, 600); showFoe(); await wejscie(foe, me);
        }
        if (me.hp <= 0) {
          await msg(`${this.nm(me)} jest\nnieprzytomny!`, 900); await new Promise((r) => this.tweens.add({ targets: mS, y: mS.y + 30, alpha: 0, duration: 350, onComplete: r }));
          if (!S.party.some((m) => m.hp > 0)) { wynik = "przegrana"; break; }
          let i = -1; while (i < 0 || S.party[i].hp <= 0) i = await wybTeam(true); me = reset(S.party[i]); showMe(); await msg(`Naprzód, ${this.nm(me)}!`, 500); await wejscie(me, foe);
        }
      }
      B.destroy(); this.mode = "swiat"; this.cam.setBackgroundColor(PAL.dk);
      if (wynik === "przegrana") { await this.say([wild ? "Tymoteusz nie ma już zdolnych do pracy pracowników!" : `${o.nazwa} wygrywa!`, `Tymoteusz traci połowę pieniędzy i pada ze zmęczenia...`]); S.money = Math.floor(S.money / 2); this.lecz(); await this.wejdz("dom", 3, 5, 0); return "przegrana"; }
      if (wynik === "wygrana" && !wild) { const t = o.trener.tr; await this.say([t.lose]); S.money += t.prize; await this.say([`Tymoteusz dostaje ${t.prize} zł za wygraną.`]); if (t.boss && !S.badges.includes(t.boss)) { S.badges.push(t.boss); const F = FIRMY.find((f) => f.id === t.boss); this.hooki(); await this.say([`Tymoteusz zdobywa Kontrakt z firmą ${F.n}!`, `Kontrakty: ${S.badges.length}/6.`, S.badges.length < 6 ? "Teraz możesz wejść do kolejnej firmy w Śródmieściu!" : "Wracaj do Tymoteusza w biurze, Tymoteusz!"]); } }
      this.zapis(true); return wynik;
    }
  });
}

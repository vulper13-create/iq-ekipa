// Rekruter: menu glowne, kadry, torba, katalog, karta, zadania, sklep, dzwieki (wlasne, generowane).
import { GAT, KADRA, RUCH, PRZ, FIRMY, TYPY, TI, ZADANIA, staty, tytul, xpDo } from "./rek-dane.js?v=159";
import { PAL } from "./rek-gfx.js?v=159";
import { maxhp } from "./rek-game.js?v=159";
let ac = null, wl = true;
export const dzwiekWl = (v) => { if (v !== undefined) wl = v; return wl; };
const NUT = { klik: [[880, 0.04]], ok: [[660, 0.05], [990, 0.07]], zle: [[200, 0.12]], krok: [[140, 0.025]], cios: [[220, 0.05], [120, 0.09]], awans: [[523, 0.1], [659, 0.1], [784, 0.1], [1046, 0.2]], hura: [[523, 0.1], [659, 0.1], [784, 0.1], [659, 0.08], [784, 0.08], [1046, 0.3]], wal: [[392, 0.12], [330, 0.12], [392, 0.12], [494, 0.2]] };
export function snd(n) { if (!wl) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); let t = ac.currentTime; (NUT[n] || []).forEach(([f, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = "square"; o.frequency.value = f; g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02); t += d; }); } catch {} }
export function menu(C) {
  Object.assign(C.prototype, {
    snd,
    async menuGlowne() {
      this.busy = true; let cur = 0; const S = this.S;
      for (;;) {
        const it = ["KADRY", "KATALOG", "TORBA", "KARTA", "ZADANIA", "ZAPISZ", "ZAMKNIJ"], i = await this.menu({ items: it, x: 96, y: 4, w: 60, vis: 7, cur }); if (i < 0 || i === 6) break; cur = i; snd("ok");
        if (i === 0) await this.kadry(); else if (i === 1) await this.katalog(); else if (i === 2) await this.torba(); else if (i === 3) await this.karta(); else if (i === 4) await this.zadania(); else if (i === 5) { this.zapis(); await this.say("Gra zapisana!", 600); }
      }
      this.busy = false;
    },
    lista(P) { return P.map((m) => [`${GAT[m.id].n.slice(0, 11)} ${m.lvl}`, m.hp > 0 ? `${m.hp}/${maxhp(m)}` : "KO"]); },
    async kadry() {
      const S = this.S; for (;;) {
        const it = this.lista(S.party); it.push([`REZERWA (${S.res.length})`]); const i = await this.menu({ items: it, x: 20, y: 4, w: 138, vis: Math.min(7, it.length) }); if (i < 0) return; if (i === S.party.length) { await this.rezerwa(); continue; }
        const j = await this.menu({ items: ["DANE", "NA POCZĄTEK", "DO REZERWY", "ANULUJ"], x: 90, y: 60, w: 68, vis: 4 }); if (j === 0) await this.dane(S.party[i]); else if (j === 1) { const m = S.party.splice(i, 1)[0]; S.party.unshift(m); } else if (j === 2) { if (S.party.length < 2) await this.say("Musisz mieć w drużynie co najmniej jednego pracownika!", 0); else S.res.push(S.party.splice(i, 1)[0]); }
      }
    },
    async rezerwa() {
      const S = this.S; for (;;) { if (!S.res.length) { await this.say("Rezerwa jest pusta.", 700); return; } const i = await this.menu({ items: this.lista(S.res), x: 20, y: 4, w: 138, vis: Math.min(7, S.res.length) }); if (i < 0) return; const j = await this.menu({ items: ["DANE", "DO ZESPOŁU", "ANULUJ"], x: 90, y: 60, w: 68, vis: 3 }); if (j === 0) await this.dane(S.res[i]); else if (j === 1) { if (S.party.length >= 6) await this.say("Drużyna jest pełna (6 osób)!", 0); else S.party.push(S.res.splice(i, 1)[0]); } }
    },
    async dane(m) {
      const G = GAT[m.id], s = staty(m), c = this.add.container(0, 0).setDepth(1300).setScrollFactor(0); this.box(0, 0, 160, 144, PAL.bg, c); c.add(this.add.image(34, 40, this.por(m.id, m.aw, false)).setScale(2).setScrollFactor(0));
      const T = (x, y, s2, f = "gb") => this.tx(x, y, this.safe(s2), f, true, c); T(70, 6, G.n); T(70, 17, tytul(m), "gbm"); T(70, 28, `Lv ${m.lvl}   ${TYPY[TI[G.t]][1]}`); T(70, 39, `Kond. ${m.hp}/${s.kon}`); T(70, 50, `PD ${m.xp - xpDo(m.lvl)}/${xpDo(m.lvl + 1) - xpDo(m.lvl)}`);
      T(6, 76, `Praca ${s.pra}  Dośw. ${s.dos}  Szyb. ${s.szy}`, "gb"); m.mv.forEach(([k, pp], i) => { T(6, 90 + i * 11, RUCH[k][0].slice(0, 20)); T(112, 90 + i * 11, `PP${pp}/${RUCH[k][4]}`, "gbm"); }); await this.waitKey(); c.destroy();
    },
    async katalog() {
      const S = this.S, it = KADRA.map((g, i) => [`${String(i + 1).padStart(2, "0")} ${S.hired[g.id] ? g.n : S.seen[g.id] ? g.n : "-----"}`, S.hired[g.id] ? "★" : S.seen[g.id] ? "·" : ""]); await this.say(`Zatrudnieni: ${this.hiredN()}/20.\n★ zatrudniony   · widziany`, 0);
      const i = await this.menu({ items: it, x: 16, y: 4, w: 142, vis: 9 }); if (i >= 0 && (S.hired[KADRA[i].id] || S.seen[KADRA[i].id])) { const g = KADRA[i]; await this.say([`${g.n}. Fach: ${TYPY[TI[g.t]][1]}.`, S.hired[g.id] ? "Zatrudniony w firmie IQ." : `Spotkasz go: ${{ droga: "na Drodze 1", las: "w Lesie Skrzatów", jask: "w Jaskini Kabla" }[g.pula]}.`], 0); }
    },
    async torba() {
      const S = this.S; for (;;) {
        const ks = Object.keys(PRZ).filter((k) => (S.items[k] || 0) > 0); if (!ks.length) { await this.say("Torba jest pusta.", 700); return; } const j = await this.menu({ items: ks.map((k) => [PRZ[k][0], "x" + S.items[k]]), x: 24, y: 4, w: 134, vis: Math.min(7, ks.length) }); if (j < 0) return; const k = ks[j], P = PRZ[k][3];
        if (P.heal || P.revive) { const i = await this.menu({ items: this.lista(S.party), x: 20, y: 4, w: 138, vis: Math.min(6, S.party.length) }); if (i < 0) continue; const m = S.party[i]; if (P.revive ? m.hp > 0 : m.hp <= 0 || m.hp >= maxhp(m)) { await this.say("To nic by nie dało.", 600); continue; } S.items[k]--; const was = m.hp; m.hp = P.revive ? Math.floor(maxhp(m) * P.revive) : Math.min(maxhp(m), m.hp + P.heal); snd("ok"); await this.say(`${GAT[m.id].n} odzyskuje siły! (+${m.hp - was})`, 700); }
        else await this.say(P.ball ? "Umowy używa się w walce z wolnym pracownikiem." : PRZ[k][2], 0);
      }
    },
    async karta() {
      const S = this.S, c = this.add.container(0, 0).setDepth(1300).setScrollFactor(0); this.box(0, 0, 160, 144, PAL.bg, c); const T = (x, y, s, f = "gb") => this.tx(x, y, this.safe(s), f, true, c), t = S.t || 0, h = Math.floor(t / 3600), mi = Math.floor((t % 3600) / 60);
      T(10, 8, "KARTA REKRUTERA", "gbr"); c.add(this.add.image(130, 28, "hero", 0).setScale(2).setScrollFactor(0)); T(10, 26, "Imię: KAROL K."); T(10, 38, "Firma: IQ"); T(10, 50, `Pieniądze: ${S.money} zł`); T(10, 62, `Zatrudnieni: ${this.hiredN()}/20`); T(10, 74, `Czas gry: ${h}:${String(mi).padStart(2, "0")}`); T(10, 92, "KONTRAKTY", "gbr");
      FIRMY.forEach((f, i) => { const x = 10 + (i % 3) * 50, y = 104 + Math.floor(i / 3) * 18, ok = S.badges.includes(f.id), g = this.add.graphics().setScrollFactor(0); g.fillStyle(0x1B1F3B, 1); g.fillRect(x, y, 10, 10); g.fillStyle(ok ? Phaser.Display.Color.HexStringToColor(f.c).color : 0xDCD8BC, 1); g.fillRect(x + 1, y + 1, 8, 8); c.add(g); T(x + 13, y + 1, ok ? f.n.slice(0, 6) : "?", ok ? "gb" : "gbm"); }); await this.waitKey(); c.destroy();
    },
    async zadania() {
      const S = this.S, f = S.flags, L = []; const Z = ZADANIA; L.push([Z.start[0], this.hiredN() + "/20"]); L.push([Z.wiertarka[0], f.q1 === 2 ? "✓" : f.q1 ? "w toku" : "nowe?"]); L.push([Z.kask[0], f.q2 === 2 ? "✓" : f.q2 ? "w toku" : "nowe?"]); L.push([Z.firmy[0], S.badges.length + "/6"]);
      for (;;) { const i = await this.menu({ items: L.map((x) => [x[0].slice(0, 18), x[1]]), x: 6, y: 20, w: 148, vis: 4 }); if (i < 0) return; const k = ["start", "wiertarka", "kask", "firmy"][i]; await this.say(Z[k][1], 0); }
    },
    async sklep(lista) {
      const S = this.S; for (;;) {
        const it = lista.map((k) => [PRZ[k][0].slice(0, 14), PRZ[k][1] + " zł"]); it.push(["WYJŚCIE"]); this.txM = this.tx(8, 2, `Masz: ${S.money} zł`, "gbr", true); const i = await this.menu({ items: it, x: 30, y: 12, w: 128, vis: it.length }); this.txM.destroy(); if (i < 0 || i === lista.length) { await this.say("Do zobaczenia! Zatrudnij ich wszystkich!", 700); return; }
        const k = lista[i], P = PRZ[k]; await this.say(`${P[0]}: ${P[2]} Cena: ${P[1]} zł.`, 0); let q = 1; const max = Math.floor(S.money / P[1]); if (max < 1) { snd("zle"); await this.say("Za mało pieniędzy!", 700); continue; }
        const ct = this.tx(70, 70, "", "gb", true), bx = this.box(60, 62, 70, 26); ct.setDepth(1500); const pt = () => ct.setText(`x${String(q).padStart(2, " ")}  ${q * P[1]} zł`); pt(); ct.x = 64; ct.y = 70; const ok = await new Promise((res) => { const h = { key: (kk) => { if (kk === "u") q = Math.min(max, q + 1); else if (kk === "d") q = Math.max(1, q - 1); else if (kk === "r") q = Math.min(max, q + 10); else if (kk === "l") q = Math.max(1, q - 10); else if (kk === "a") { this.popUI(h); res(true); } else if (kk === "b") { this.popUI(h); res(false); } pt(); } }; this.pushUI(h); }); ct.destroy(); bx.destroy();
        if (ok) { S.money -= q * P[1]; S.items[k] = (S.items[k] || 0) + q; snd("ok"); await this.say(`Kupiono: ${q} x ${P[0]}. Dziękujemy!`, 700); }
      }
    }
  });
}

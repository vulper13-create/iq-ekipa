// Rekruter: menu glowne, kadry, torba, katalog, karta, zadania, sklep, dzwieki (wlasne, generowane).
import { UM } from "./rek-dane.js?v=246";
import { GAT, KADRA, OBCY, RUCH, PRZ, JEDZ, FIRMY, TYPY, TI, ZADANIA, staty, tytul, xpDo, typNaz, SCN, natNaz, natOpis, STSK, STAT } from "./rek-dane.js?v=246";
import { PAL } from "./rek-gfx.js?v=246";
import { maxhp } from "./rek-game.js?v=246";
let ac = null, wl = true;
export const dzwiekWl = (v) => { if (v !== undefined) wl = v; return wl; };
const NUT = { drzwi: [[160, 0.07], [120, 0.1]], klik: [[880, 0.04]], ok: [[660, 0.05], [990, 0.07]], zle: [[200, 0.12]], krok: [[140, 0.025]], cios: [[220, 0.05], [120, 0.09]], awans: [[523, 0.1], [659, 0.1], [784, 0.1], [1046, 0.2]], hura: [[523, 0.1], [659, 0.1], [784, 0.1], [659, 0.08], [784, 0.08], [1046, 0.3]], wal: [[392, 0.12], [330, 0.12], [392, 0.12], [494, 0.2]] };
export function snd(n) { if (!wl) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); let t = ac.currentTime; (NUT[n] || []).forEach(([f, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = "square"; o.frequency.value = f; g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02); t += d; }); } catch {} }
export function menu(C) {
  Object.assign(C.prototype, {
    snd,
    async menuGlowne() {
      this.busy = true; let cur = 0; const S = this.S;
      for (;;) {
        const it = ["KADRY", "KATALOG", "TORBA", "KARTA", "ZADANIA", "RUCH: " + (S.ruch === "swobodny" ? "SWOBODNY" : "KLASYK"), "DZWIEK: " + (dzwiekWl() ? "TAK" : "NIE"), "SZYBKIE JEDZENIE", "ZAPISZ", "WYJDZ Z GRY", "ZAMKNIJ"], i = await this.menu({ items: it, x: 76, y: 6, vis: 11, cur }); if (i < 0 || i === 10) break; cur = i; snd("ok");
        if (i === 0) await this.kadry(); else if (i === 1) await this.katalog(); else if (i === 2) await this.torba(); else if (i === 3) await this.karta(); else if (i === 4) await this.zadania(); else if (i === 5) { S.ruch = S.ruch === "swobodny" ? "klasyk" : "swobodny"; await this.say(S.ruch === "swobodny" ? "Ruch swobodny: gałka, krok po pikselach." : "Ruch klasyczny jak w FireRed: krok po kafelku, B = bieg.", 900); } else if (i === 6) { const v = !dzwiekWl(); dzwiekWl(v); try { localStorage.setItem("iqRekDzw", v ? "1" : "0"); } catch {} } else if (i === 7) { this.busy = true; await this.szybki(); } else if (i === 8) { this.zapis(); await this.say("Gra zapisana!", 600); } else if (i === 9) { this.zapis(); this.busy = false; try { this.hooks.exit && this.hooks.exit(); } catch {} return; }
      }
      this.busy = false;
    },
    async szybki() {
      const S = this.S, F = JEDZ.filter((k) => (S.items[k] || 0) > 0); if (!F.length) return this.say("Nie masz nic do jedzenia.", 700);
      const m = S.party.filter((x) => x.hp > 0 && x.hp < maxhp(x)).sort((a, b) => a.hp / maxhp(a) - b.hp / maxhp(b))[0]; if (!m) return this.say("Nikt nie potrzebuje leczenia.", 700);
      const need = maxhp(m) - m.hp, k = F.find((q) => PRZ[q][3].heal >= need) || F[F.length - 1];
      const was = m.hp; S.items[k]--; m.hp = Math.min(maxhp(m), m.hp + PRZ[k][3].heal); snd("ok"); await this.say(`${GAT[m.id].n}: ${PRZ[k][0]}!\n(+${m.hp - was} kondycji)`, 800);
    },
    lista(P) { return P.map((m) => [`${GAT[m.id].n.slice(0, 10)} ${m.lvl}`, m.hp > 0 ? (m.st ? STSK[m.st] + " " : "") + `${m.hp}/${maxhp(m)}` : "KO", "t_" + GAT[m.id].t]); },
    async kadry() {
      const S = this.S; for (;;) {
        const it = this.lista(S.party); it.push([`REZERWA (${S.res.length})`]); const i = await this.menu({ items: it, x: 16, y: 6, vis: Math.min(8, it.length) }); if (i < 0) return; if (i === S.party.length) { await this.rezerwa(); continue; }
        const pm = S.party[i], j = await this.menu({ items: ["DANE", "NA POCZATEK", "DO REZERWY", ...(pm.item ? ["ODBIERZ PRZEDMIOT"] : []), "ANULUJ"], x: 80, y: 50, vis: pm.item ? 5 : 4 }); if (j === 3 && pm.item) { S.items[pm.item] = (S.items[pm.item] || 0) + 1; await this.say(`${GAT[pm.id].n} oddaje: ${PRZ[pm.item][0]}.`, 700); pm.item = null; continue; } if (j === 0) await this.dane(S.party[i]); else if (j === 1) { const m = S.party.splice(i, 1)[0]; S.party.unshift(m); } else if (j === 2) { if (S.party.length < 2) await this.say("Musisz mieć w drużynie co najmniej jednego pracownika!", 0); else S.res.push(S.party.splice(i, 1)[0]); }
      }
    },
    async rezerwa() {
      const S = this.S; for (;;) { if (!S.res.length) { await this.say("Rezerwa jest pusta.", 700); return; } const i = await this.menu({ items: this.lista(S.res), x: 16, y: 6, vis: Math.min(8, S.res.length) }); if (i < 0) return; const j = await this.menu({ items: ["DANE", "DO ZESPOLU", "ANULUJ"], x: 108, y: 60, vis: 3 }); if (j === 0) await this.dane(S.res[i]); else if (j === 1) { if (S.party.length >= 6) await this.say("Drużyna jest pełna (6 osób)!", 0); else S.party.push(S.res.splice(i, 1)[0]); } }
    },
    async dane(m) {
      const G = GAT[m.id], s = staty(m), c = this.add.container(0, 0).setDepth(1300).setScrollFactor(0); this.box(0, 0, 240, 160, "#fff", c); c.add(this.add.image(40, 44, this.por(m.id, m.aw, false)).setScale(0.8).setScrollFactor(0));
      const T = (x, y, s2, f = "gb") => this.tx(x, y, this.safe(s2), f, true, c); T(82, 6, G.n.slice(0, 15)); T(82, 17, G.fach.slice(0, 18), "gbm"); T(82, 28, `Lv${m.lvl} ${typNaz(G, 1)}`); T(82, 39, `Kond ${m.hp}/${s.kon}`); T(82, 50, `PD ${Math.max(0, m.xp - xpDo(m.lvl, G.xg))}/${xpDo(m.lvl + 1, G.xg) - xpDo(m.lvl, G.xg)}`);
      T(8, 76, `Sil ${s.sil} Wyt ${s.wyt} Tec ${s.tec}`); T(8, 86, `Zim ${s.zim} Szy ${s.szy}`); T(8, 66, `${natNaz(m.nat)} (${natOpis(m.nat)})`, "gbm"); if (m.st) T(150, 86, STAT[m.st], "gbr"); T(8, 96, `${UM[m.ab || "kask"][0].slice(0, 24)}${m.item ? " / " + PRZ[m.item][0].slice(0, 12) : ""}`, "gby");
      m.mv.forEach(([k, pp], i) => { T(8, 108 + i * 12, RUCH[k][0].slice(0, 19)); T(176, 108 + i * 12, `PP${pp}/${RUCH[k][4]}`, "gbm"); }); await this.waitKey(); c.destroy();
    },
    async katalog() {
      const S = this.S, nO = OBCY.filter((g) => S.seen[g.id]).length;
      for (let c = 0; ;) {
        c = await this.menu({ items: [[`PRACOWNICY IQ ${this.hiredN()}/${KADRA.length}`], [`KONKURENCJA ${nO}/${OBCY.length}`]], x: 40, y: 40, vis: 2, cur: c }); if (c < 0) return;
        const L = c === 0 ? KADRA : OBCY; let cur = 0;
        await this.say(c === 0 ? `Zatrudnieni: ${this.hiredN()}/${KADRA.length}.\n* zatrudniony   o widziany` : `Ludzie konkurencji: ${nO}/${OBCY.length}.\nNie da się ich zatrudnić.\nKażdy ma swój stały typ.`, 0);
        for (;;) {
          const it = L.map((g, i) => [`${String(i + 1).padStart(2, "0")} ${S.hired[g.id] || S.seen[g.id] ? g.n : "-----"}`, S.hired[g.id] ? "*" : S.seen[g.id] ? "o" : "", S.hired[g.id] || S.seen[g.id] ? "t_" + g.t : null]);
          const i = await this.menu({ items: it, x: 16, y: 4, vis: 11, cur }); if (i < 0) break; cur = i; const g = L[i];
          if (S.hired[g.id] || S.seen[g.id]) await this.say(c === 0 ? [`${g.n}. ${g.fach} (${typNaz(g)}).`, S.hired[g.id] ? "Zatrudniony w firmie IQ." : `Spotkasz go: ${{ droga: "na Drodze 1", las: "w Lesie Skrzatów", jask: "w Kanałach pod miastem" }[g.pula]}.`] : [`${g.n}. ${g.fach} (${typNaz(g)}).`, "Pracuje u konkurencji. Nie da się go zatrudnić."], 0);
        }
      }
    },
    async torba() {
      const S = this.S; for (;;) {
        const ks = Object.keys(PRZ).filter((k) => (S.items[k] || 0) > 0); if (!ks.length) { await this.say("Torba jest pusta.", 700); return; } const j = await this.menu({ items: ks.map((k) => [PRZ[k][0], "x" + S.items[k], k]), x: 16, y: 6, vis: Math.min(8, ks.length) }); if (j < 0) return; const k = ks[j], P = PRZ[k][3];
        if (P.hold) { const i = await this.menu({ items: this.lista(S.party), x: 16, y: 6, vis: Math.min(6, S.party.length) }); if (i < 0) continue; const mm = S.party[i]; const old = mm.item; if (old) S.items[old] = (S.items[old] || 0) + 1; mm.item = k; S.items[k]--; snd("ok"); await this.say(old ? `${GAT[mm.id].n} odkłada: ${PRZ[old][0]}\ni bierze: ${PRZ[k][0]}.` : `${GAT[mm.id].n} bierze:\n${PRZ[k][0]}.`, 800); }
        else if (P.evo) { const i = await this.menu({ items: this.lista(S.party), x: 16, y: 6, vis: Math.min(6, S.party.length) }); if (i < 0) continue; const mm = S.party[i], need = [8, 20][mm.aw || 0]; if ((mm.aw || 0) >= 2) { await this.say("Ten pracownik jest już na szczycie.", 700); continue; } if (mm.lvl < need) { await this.say(`Za wcześnie: potrzeba poziomu ${need}.`, 900); continue; } const old = tytul(mm), b2 = staty(mm); mm.aw = (mm.aw || 0) + 1; const a2 = staty(mm); mm.hp += a2.kon - b2.kon; S.items[k]--; snd("hura"); await this.say([`Co?! ${GAT[mm.id].n} (${old}) zdaje egzamin!`, `Teraz to: ${tytul(mm)}!`], 800); }
        else if (P.buff) await this.say("Tego używa się w walce.", 700);
        else if ((P.heal && !P.cure) || P.revive) { const i = await this.menu({ items: this.lista(S.party), x: 16, y: 6, vis: Math.min(6, S.party.length) }); if (i < 0) continue; const m = S.party[i]; if (P.revive ? m.hp > 0 : m.hp <= 0 || m.hp >= maxhp(m)) { await this.say("To nic by nie dało.", 600); continue; } S.items[k]--; const was = m.hp; m.hp = P.revive ? Math.floor(maxhp(m) * P.revive) : Math.min(maxhp(m), m.hp + P.heal); snd("ok"); await this.say(`${GAT[m.id].n} odzyskuje siły! (+${m.hp - was})`, 700); }
        else if (P.cure) { const i = await this.menu({ items: this.lista(S.party), x: 16, y: 6, vis: Math.min(6, S.party.length) }); if (i < 0) continue; const m = S.party[i]; const nc = (m.st && P.cure.includes(m.st)) || (P.cure.includes("wym") && m.vol && m.vol.conf > 0), nh = P.heal && m.hp > 0 && m.hp < maxhp(m); if (m.hp <= 0 || !(nc || nh)) { await this.say("To nic by nie dało.", 600); continue; } if (P.cure.includes(m.st)) m.st = null; if (P.cure.includes("wym") && m.vol) m.vol.conf = 0; if (P.dmg) m.hp = Math.max(1, m.hp - P.dmg); if (P.heal) m.hp = Math.min(maxhp(m), m.hp + P.heal); S.items[k]--; snd("ok"); await this.say(`${GAT[m.id].n} czuje się lepiej!`, 700); }
        else await this.say(P.bait ? "Premię obiecasz w walce z wolnym pracownikiem, przed podpisaniem umowy." : P.ball ? "Umowy używa się w walce z wolnym pracownikiem." : PRZ[k][2], 0);
      }
    },
    async karta() {
      const S = this.S, c = this.add.container(0, 0).setDepth(1300).setScrollFactor(0); this.box(0, 0, 240, 160, "#fff", c); const T = (x, y, s, f = "gb") => this.tx(x, y, this.safe(s), f, true, c), t = S.t || 0, h = Math.floor(t / 3600), mi = Math.floor((t % 3600) / 60);
      T(12, 10, "KARTA REKRUTERA", "gbr"); c.add(this.add.image(206, 36, "hero", 0).setScale(2).setScrollFactor(0)); T(12, 28, "Imie: KAROL K."); T(12, 40, "Firma: IQ"); T(12, 52, `Pieniadze: ${S.money} zl`); T(12, 64, `Zatrudnieni: ${this.hiredN()}/20`); T(12, 76, `Czas gry: ${h}:${String(mi).padStart(2, "0")}`); T(12, 98, "KONTRAKTY", "gbr");
      FIRMY.forEach((f, i) => { const x = 12 + (i % 3) * 76, y = 112 + Math.floor(i / 3) * 18, ok = S.badges.includes(f.id), g = this.add.graphics().setScrollFactor(0); g.fillStyle(0x303848, 1); g.fillRect(x, y, 12, 12); g.fillStyle(ok ? Phaser.Display.Color.HexStringToColor(f.c).color : 0xDCD8BC, 1); g.fillRect(x + 1, y + 1, 10, 10); c.add(g); T(x + 16, y + 2, ok ? f.n.slice(0, 6) : "?", ok ? "gb" : "gbm"); }); await this.waitKey(); c.destroy();
    },
    async zadania() {
      const S = this.S, f = S.flags, L = []; const Z = ZADANIA; L.push([Z.start[0], this.hiredN() + "/21"]); L.push([Z.wiertarka[0], f.q1 === 2 ? "✓" : f.q1 ? "w toku" : "nowe?"]); L.push([Z.kask[0], f.q2 === 2 ? "✓" : f.q2 ? "w toku" : "nowe?"]); L.push([Z.firmy[0], S.badges.length + "/6"]);
      for (;;) { const i = await this.menu({ items: L.map((x) => [x[0].slice(0, 22), x[1]]), x: 10, y: 24, vis: 4 }); if (i < 0) return; const k = ["start", "wiertarka", "kask", "firmy"][i]; await this.say(Z[k][1], 0); }
    },
    async sklep(lista) {
      const S = this.S; for (;;) {
        const it = lista.map((k) => [PRZ[k][0].slice(0, 14), PRZ[k][1] + " zł", k]); it.push(["WYJŚCIE"]); this.txM = this.tx(8, 3, `Masz: ${S.money} zl`, "gbr", true); const i = await this.menu({ items: it, x: 40, y: 14, vis: it.length }); this.txM.destroy(); if (i < 0 || i === lista.length) { await this.say("Do zobaczenia! Zatrudnij ich wszystkich!", 700); return; }
        const k = lista[i], P = PRZ[k]; await this.say(`${P[0]}: ${P[2]} Cena: ${P[1]} zł.`, 0); let q = 1; const max = Math.floor(S.money / P[1]); if (max < 1) { snd("zle"); await this.say("Za mało pieniędzy!", 700); continue; }
        const ct = this.tx(70, 70, "", "gb", true), bx = this.box(90, 72, 100, 30); ct.setDepth(1500); const pt = () => ct.setText(`x${String(q).padStart(2, " ")}  ${q * P[1]} zł`); pt(); ct.x = 98; ct.y = 82; const ok = await new Promise((res) => { const h = { key: (kk) => { if (kk === "u") q = Math.min(max, q + 1); else if (kk === "d") q = Math.max(1, q - 1); else if (kk === "r") q = Math.min(max, q + 10); else if (kk === "l") q = Math.max(1, q - 10); else if (kk === "a") { this.popUI(h); res(true); } else if (kk === "b") { this.popUI(h); res(false); } pt(); } }; this.pushUI(h); }); ct.destroy(); bx.destroy();
        if (ok) { S.money -= q * P[1]; S.items[k] = (S.items[k] || 0) + q; snd("ok"); await this.say(`Kupiono: ${q} x ${P[0]}. Dziękujemy!`, 700); }
      }
    }
  });
}

// Rekruter: czysta mechanika walki (bez grafiki): poziomy cech, obrazenia, celnosc, statusy, lapanie.
import { GAT, staty, mnozG } from "./rek-dane.js?v=197";
export const mkStg = () => ({ sil: 0, wyt: 0, tec: 0, zim: 0, szy: 0, cel: 0, uni: 0 });
export const stm = (s) => (s >= 0 ? (2 + s) / 2 : 2 / (2 - s)), acm = (s) => (s >= 0 ? (3 + s) / 3 : 3 / (3 - s));
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const reset = (m) => { m.stg = mkStg(); m.vol = {}; return m; };
/* cecha z uwzglednieniem poziomow w walce i statusow */
export const eff = (m, k) => { let v = staty(m)[k] * stm((m.stg && m.stg[k]) || 0) * abM(m, k); if (k === "szy" && m.st === "zat") v *= 0.5; return Math.max(1, v); };
export const abM = (m, k) => (m.ab === "tytan" && k === "sil" ? 1.2 : m.ab === "kombinator" && k === "tec" ? 1.2 : m.ab === "szybkie" && k === "szy" ? 1.25 : 1);
const KR = [1 / 16, 1 / 8, 1 / 4, 1 / 3, 1 / 2];
export const krytyk = (fx, bonus = 0, d = null) => !(d && d.ab === "kask") && Math.random() < KR[Math.min(4, ((fx && fx.crit) || 0) + bonus)];
export const trafia = (a, d, R) => { if (R[3] >= 101) return true; const st = Math.max(-6, Math.min(6, (a.stg.cel || 0) - (d.stg.uni || 0))); return Math.random() * 100 < R[3] * acm(st) * (a.ab === "pedant" ? 1.2 : 1); };
/* obrazenia: wzor jak w grach serii (poziom, moc, atak/obrona, STAB, skutecznosc, krytyk, losowosc 85-100%) */
export function obrazenia(a, d, R, crit, mod = {}) {
  const f = R[5] === "f", ka = f ? "sil" : "tec", kd = f ? "wyt" : "zim"; let sa = a.stg[ka] || 0, sd = d.stg[kd] || 0; if (crit) { sa = Math.max(0, sa); sd = Math.min(0, sd); }
  let A = staty(a)[ka] * stm(sa) * abM(a, ka), D = staty(d)[kd] * stm(sd); if (f && a.st === "rak") A *= 0.5; A *= (a.item === "rekawice" && f ? 1.1 : a.item === "okulary" && !f ? 1.1 : 1) * (mod.atk || 1); D *= mod.def || 1;
  const base = Math.floor(Math.floor((Math.floor((2 * a.lvl) / 5) + 2) * R[2] * A / Math.max(1, D)) / 50) + 2, ef = (d.ab === "uziemienie" && R[1] === "ele") || (d.ab === "zwyz" && R[1] === "zie") ? 0 : mnozG(R[1], GAT[d.id]), Ga = GAT[a.id], stab = Ga.t === R[1] || Ga.t2 === R[1] ? 1.5 : 1;
  let dm = Math.floor(base * stab * ef * (0.85 + Math.random() * 0.15) * (crit ? 2 : 1) * (a.item === "pas" && R[1] === Ga.t ? 1.2 : 1) * (d.ab === "bhp" ? 0.9 : 1) * (mod.dmg || 1)); if (ef > 0) dm = Math.max(1, dm); else dm = 0; return { dm, ef };
}
export const uderzSiebie = (m) => { const base = Math.floor(Math.floor((Math.floor((2 * m.lvl) / 5) + 2) * 40 * eff(m, "sil") / eff(m, "wyt")) / 50) + 2; return Math.max(1, Math.floor(base * (0.85 + Math.random() * 0.15))); };
/* statusy */
const IMM = { rak: ["spa"], nie: ["bet"] };
export const mozeSt = (d, st) => { if (d.st) return false; if ((st === "sen" && d.ab === "twardziel") || (st === "nie" && d.ab === "zelazny")) return false; const G = GAT[d.id], im = IMM[st] || []; return !(im.includes(G.t) || im.includes(G.t2)); };
export const ustaw = (d, st) => { d.st = st; if (st === "sen") d.sl = rnd(1, 4); };
/* zmiana poziomu cechy w walce: zwraca faktyczna zmiane */
export const zmien = (m, c, n) => { const o = m.stg[c] || 0, v = Math.max(-6, Math.min(6, o + n)); m.stg[c] = v; return v - o; };
/* lapanie: wzor z gier serii. C = wskaznik schwytania 1-255, ball = mnoznik, zwraca liczbe wstrzasow 0-4 (4 = zlapany) */
export const lapanie = (m, maxhp, C, ball) => {
  const bonus = m.st === "sen" ? 2 : m.st ? 1.5 : 1; let a = Math.floor(((3 * maxhp - 2 * m.hp) * C * ball * bonus) / (3 * maxhp)); if (a >= 255) return 4; a = Math.max(1, a);
  const b = Math.floor(1048560 / Math.sqrt(Math.sqrt(16711680 / a))); let n = 0; for (let i = 0; i < 4; i++) { if (rnd(0, 65535) < b) n++; else break; } return n;
};

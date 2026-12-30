// AI na planie: pytania o rzut (serwer worker/index.js) i narzedzia liczone dokladnie z linii PDF (plan-geo.js), a nie zgadywane przez AI.
import * as G from "./plan-geo.js?v=269";
import * as Y from "./symbols.js?v=269";
import * as AG from "./plan-agent.js?v=269";
const F = "'Plus Jakarta Sans',sans-serif", K0 = 0.39, Q = () => window.IQ, VIO = "#7C3AED";
const el = (t, css, x) => { const e = document.createElement(t); e.style.cssText = css; if (x != null) e.textContent = x; return e; };
const LU = (v, d = 1) => window.IQ.un.len(v, d), fx = (v, d = 1) => v.toFixed(d).replace(".", ","), f1 = (v) => v.toFixed(1), fold = (s) => String(s).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const src = (P) => P.map((p, i) => (i ? "L" : "M") + f1(p.x) + " " + f1(p.y)).join("");

/* linie i teksty strony PDF; dwie ostatnie strony w pamieci */
const cache = new Map(); let lib = null;
async function data(p) {
  if (!p || !p.px) return { S: [], T: [] }; if (cache.has(p.id)) return cache.get(p.id);
  const pr = (async () => {
    lib = lib || (await import("./vendor/pdfjs/pdf.min.js")); const P = await (await Q().prj.docOf(p.px.m)).getPage(p.px.n), v = P.getViewport({ scale: 1 }), k = Math.min(1000 / v.width, 560 / v.height), ox = (1000 - v.width * k) / 2, oy = (560 - v.height * k) / 2, t = v.transform, B = [t[0] * k, t[1] * k, t[2] * k, t[3] * k, t[4] * k + ox, t[5] * k + oy];
    const [ops, tc] = [await P.getOperatorList(), await P.getTextContent()], T = [];
    for (const i of tc.items) { if (!i.str || !i.str.trim()) continue; const a = i.transform, w = i.width / 2, l = Math.hypot(a[0], a[1]) || 1, x = a[4] + a[0] / l * w, y = a[5] + a[1] / l * w; const ax = B[0] * a[0] + B[2] * a[1], ay = B[1] * a[0] + B[3] * a[1]; T.push({ s: i.str.trim(), z: l * k, w: i.width * k, r: Math.abs(ay) > Math.abs(ax), x: B[0] * x + B[2] * y + B[4], y: B[1] * x + B[3] * y + B[5] }); }
    return { S: G.lines(ops, lib.OPS, B), T };
  })().catch((e) => { cache.delete(p.id); throw e; });
  cache.set(p.id, pr); while (cache.size > 2) cache.delete(cache.keys().next().value); return pr;
}
/* srodek widocznego kawalka planu */
const mid = (c) => { const W = c.FS ? 844 : 390, H = window.IQ.plan.vh(c.FS, c.th); return { x: (W / 2 - c.view.x) / c.view.s / K0, y: ((H / 2 - c.view.y) / c.view.s - 115) / K0 }; };
const gn = (n) => n + (n === 1 ? " gniazdo" : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? " gniazda" : " gniazd");
const NAME = { trasa: "Długość trasy", pokoj: "Powierzchnia pokoju", metraz: "Metraż", gniazda: "Gniazda przy ścianie", obszar: "Zaznaczony obszar", punkt: "Wskazane miejsce" };

function parse(q) {
  const f = fold(q); if (/\b(wskaz|pokaz|zaznacz|podswietl|oznacz|wyswietl|znajdz|gdzie)\b/.test(f) && !/obwod|panel|uklad|rozstaw|rozmie|przestaw|przesun|odleg|dlugosc|powierzch|symbol/.test(f) && (/gniazd/.test(f) || /\b[a-z]{2,5}\s*\/?\s*\d+\/\d/.test(f) || (/(^|\s)\d{1,3}[a-ln-uyz]([\s?.,!]|$)/.test(f) && !/(sal\w*|pokoj\w*|pomieszcz\w*)\s+(nr\s+)?\d/.test(f)))) return { mode: "wskaz" }; if (/\b(ile|jaka|jakie|gdzie|co|czy|dlaczego|ktor\w*)\b.*\?/.test(f) && !/(obwod|\bile\b.*(gniazd|kabl|symbol)|dlugosc|metr|powie?r?z?ch|metraz|\bm2\b|kwadrat)/.test(f) && !/m²/i.test(q)) return null;
  if (/gniazd/.test(f) && /(uklad|rozstaw|rozmie|przestaw|przesun|przenies|zmien|co najmniej|przynajmniej|odleg|oddal)/.test(f)) { const m = /(\d+(?:[.,]\d+)?)\s*(cm|m)\b/.exec(f), n = /(\d+)\s*(szt|gniazd|x)/.exec(f); return { mode: "gniazda", min: m ? parseFloat(m[1].replace(",", ".")) / (m[2] === "cm" ? 100 : 1) : 0.8, n: n ? +n[1] : 0 }; }
  { const m = /(?:obwod\w*|panel\w*)\s+(?:nr\s+|numer\s+)?([a-z]*[\w\/.\-]*\d[\w\/.\-]*)/.exec(f); if (m && !/\d\s*(szt|m)\b/.test(m[0])) return { mode: "obwod", k: m[1].replace(/[.\-\/]+$/, "") }; if (/obwod\w*/.test(f) && /(pokaz|jakie|ktore|lista|podziel|rozdziel|wyswietl)/.test(f)) return { mode: "obwody" }; if (/(policz|ile|zlicz).*(symbol|taki)/.test(f)) return { mode: "symbol" }; }
  if (/(ile|policz|zlicz|liczb)/.test(f) && /(gniazd|punkt\w* (lan|sieci)|portow|kabla|kabli)/.test(f) && /(tu|tutaj|tym|tej|pokoju|sali|obszar|zaznaczon)/.test(f) && !/\d/.test(f)) return { mode: "licz" };
  if (/(tras|kabl|przewod|kory)/.test(f) && /(dlugosc|oblicz|policz|zmierz|ile metrow)/.test(f)) return { mode: "trasa" };
  if (/(powie?r?z?ch|metraz|\bm2\b|m²|metrow kwadrat|kwadratow)/.test(f + (/m²/i.test(q) ? " m²" : ""))) return { mode: "pokoj" };
  return null;
}
/* krotkie polecenia ("pokaz obwod 20a") kod wykonuje od razu; pelne pytania, takze o konkretna sale, idzie rozumiec AI */
export const free = (q) => { const o = parse(q), f = fold(q); if (!o || o.mode === "gniazda") return false; if (o.mode !== "wskaz" && /(sal\w*|pokoj\w*|pomieszcz\w*)\s+(nr\s+)?\d/.test(f)) return true; return o.mode !== "trasa" && f.split(/\s+/).filter(Boolean).length > 7; };
/* ---- stan narzedzia: self._ai (nie trafia do zapisu planu) ---- */
const upd = (self) => { try { self.setState({ _r: Date.now() }); } catch {} };
async function start(self, o) {
  const c = self._aic, A = (self._ai = { min: 0.8, n: 0, side: 1, ...o, sheet: c.sheet, P: [], W: [], busy: true, msg: "", hand: o.mode === "pokoj" || !(c.PL.p && c.PL.p.px) }); if (A.min < 0.1 || A.min > 20) A.min = 0.8;
  self.setState({ tool: "ai", pend: null, sel: null });
  try { A.D = await data(c.PL.p); } catch (e) { console.warn("ai plan", e); A.D = { S: [], T: [] }; } if (self._ai !== A) return; A.busy = false; if (!A.D.S.length) A.hand = true;
  upd(self);
}
const stop = (self) => { self._ai = null; self.setState({ tool: "pan" }); };
/* numery sal znane z projektu: z tabeli gniazd i z wykazu pomieszczen */
const prjOf = (PL) => (PL.p && PL.p.px ? Q().prj.all().find((x) => x.id === PL.p.px.m) : null), pomLines = (m) => m.pages.flatMap((g, i) => (g.cats.includes("pom") ? (m.txt[i] || "").split(" \n ") : []));
const known = (m) => { const K = new Set(); if (m) { m.sockets.forEach((s) => { const q = /^\s*(\d{1,4}[a-z]?)(?=\s|$)/.exec(fold(s.room)); if (q) K.add(q[1]); }); pomLines(m).forEach((l) => { const q = /^\s*(\d{1,4}[a-z]?)\s+[a-z]/.exec(l); if (q) K.add(q[1]); }); } return K; };
/* Powierzchnia pokoju, w ktorym jest punkt (albo wszystkich opisanych w ramce). Kolejno: opis na rzucie, wykaz pomieszczen, odczyt AI z obrazu; pomiar ze scian sluzy do sprawdzenia. */
async function roomInfo(self, D, p, B, noAi) {
  const PL = self._aic.PL, mpu = PL.mpu, lim = mpu ? 6 / mpu : 60, m = prjOf(PL), K = known(m), w = mpu ? G.walls(D.S, p, mpu, D.T) : null, wm = w ? (w.x1 - w.x0) * (w.y1 - w.y0) * mpu * mpu : 0, box = wm > 1 && wm < 600 ? w : null;
  const lb = (q, R, st) => { const l = G.label(D.T, q, R, K, st); return { ...l, t: [l.no && "sala " + l.no, l.name].filter(Boolean).join(", ") }; };
  if (B) { const L = G.areas(D.T, lim).filter((q) => q.x >= B.x0 && q.x <= B.x1 && q.y >= B.y0 && q.y <= B.y1); if (L.length > 1) return { many: L.map((q) => ({ v: q.v, ...lb(q, lim * 0.45, true) })) }; }
  const out = { box, wm: box ? wm : 0, dim: box ? fx((box.x1 - box.x0) * mpu, 2) + " × " + LU((box.y1 - box.y0) * mpu, 2) : "", v: 0, from: "", no: "", name: "", at: p }, ins = (q) => box && q.x >= box.x0 && q.x <= box.x1 && q.y >= box.y0 && q.y <= box.y1;
  /* opis musi lezec w tym pokoju; gdy scian nie znam, biore najblizszy */
  const A = G.areas(D.T, lim).filter((q) => (box ? ins(q) : Math.hypot(q.x - p.x, q.y - p.y) <= lim)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  if (A) return Object.assign(out, lb(A, lim * 0.45, true), { v: A.v, from: "opis na rzucie", at: A });
  const T = box ? D.T.filter(ins) : D.T; Object.assign(out, G.label(T, p, box ? 1e4 : lim * 0.6, K, false));
  if (out.no && m) { const re = new RegExp("^\\s*" + fold(out.no) + "\\s"); for (const l of pomLines(m)) { const n = re.test(l) ? l.match(/\d{1,4}[.,]\d{1,2}/g) : null; if (n && n.length === 1) { out.v = num(n[0]); out.from = "wykaz pomieszczeń w projekcie"; return out; } } }
  if (!noAi) try { const j = await see(self, box, p); if (j && num(j.m2) >= 0.5) { out.v = num(j.m2); out.from = "napis na rysunku, odczytany przez AI"; out.ai = true; if (!out.no && /^[A-Z]?\d{1,4}[a-z]?$/i.test(String(j.nr || "").trim())) out.no = String(j.nr).trim(); if (typeof j.nazwa === "string" && j.nazwa.trim()) out.name = j.nazwa.trim().slice(0, 40); } } catch (e) { out.err = e.message; }
  return out;
}
const num = (t) => parseFloat(String(t == null ? "" : t).replace(",", ".")) || 0;
/* AI czyta tabelke opisu z ostrego wycinka jednego pokoju */
async function see(self, box, p) {
  const u = self._aic.PL.mpu, ok = box && box.sure, R = u ? 4.5 / u : 35, e = ok ? (box.x1 - box.x0) * 0.03 : 0, B = ok ? { x0: box.x0 - e, x1: box.x1 + e, y0: box.y0 - e, y1: box.y1 + e } : { x0: p.x - R, x1: p.x + R, y0: p.y - R, y1: p.y + R }, img = await crop(self, { B, p }, 1500); if (!img) return null;
  const t = (await call({ task: "pokoj", img })).t, q = /\{[\s\S]*\}/.exec(t); try { return q ? JSON.parse(q[0]) : null; } catch { return null; }
}
/* gniazda i kabel w pokoju: z tabeli projektu (po numerze sali), a gdy jej nie ma, z opisow na rzucie */
const pl = (n, a, b, c) => n + " " + (n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c), gnz = (n) => pl(n, "gniazdo", "gniazda", "gniazd"), prt = (n) => pl(n, "port", "porty", "portów");
async function count(self, p, B) {
  const D = await data(self._aic.PL.p), mpu = self._aic.PL.mpu, m = prjOf(self._aic.PL), out = [], r = B ? null : await roomInfo(self, D, p, null, true);
  let box = B || (r && r.box), nos = r && r.no ? [r.no] : []; if (B) { const K = known(m); nos = [...new Set(D.T.filter((t) => t.x >= B.x0 && t.x <= B.x1 && t.y >= B.y0 && t.y <= B.y1 && K.has(fold(t.s))).map((t) => t.s.trim()))]; if (!nos.length) { const q = await roomInfo(self, D, p, null, true); if (q.no) nos = [q.no]; } }
  for (const no of m ? nos : []) { const L = m.sockets.filter((s) => (fold(s.room) + " ").startsWith(fold(no) + " ")); if (!L.length) continue; const w = L.filter((s) => s.use === "AP").length, all = Math.round(L.reduce((a, s) => a + (+s.len || 0), 0)); out.push(no + ": " + [L.length > w && gnz(L.length - w), w && w + " Wi-Fi", all && all + " m kabla"].filter(Boolean).join(", ")); }
  if (out.length) return out.join("\n"); if (!box) { const R = mpu ? 4 / mpu : 35; box = { x0: p.x - R, x1: p.x + R, y0: p.y - R, y1: p.y + R }; }
  const I0 = G.inside(D.T, box), P0 = I0.T.filter((s) => /\/\d+-\d+$/.test(s.replace(/\s+/g, ""))); return P0.length ? gnz(P0.length) + ", " + prt(G.ports(P0)) : "";
}
/* symbole i obwody: ramki symboli licze raz na strone */
const kolor = (D, mpu) => D.B || (D.B = (() => { const all = G.boxes(D.S, mpu); return all.filter((q) => !G.gray(q.c) || D.S.some((s) => !G.gray(s[4]) && Math.min(s[0], s[2]) >= q.x0 && Math.max(s[0], s[2]) <= q.x1 && Math.min(s[1], s[3]) >= q.y0 && Math.max(s[1], s[3]) <= q.y1)); })());
const MP = (self) => self._aic.PL.mpu || 0.1;
async function symbols(self, p, view) {
  const D = await data(self._aic.PL.p), mpu = MP(self); if (!D.S.length) throw new Error("To nie jest PDF z CAD."); const Y = G.symbol(D.S, kolor(D, mpu), p, mpu, 14 / (view * K0)); if (!Y) throw new Error("To nie jest symbol.");
  const L = G.same(D.S, Y, mpu), w = G.walls(D.S, p, mpu, D.T), n = w ? L.filter((q) => q.x >= w.x0 && q.x <= w.x1 && q.y >= w.y0 && q.y <= w.y1).length : 0;
  return { t: (n ? n + " w pokoju, " : "") + L.length + " na rzucie", marks: L, btns: ["obwody"] };
}
/* lista obwodow w pokoju, a gdy pokoju nie rozpoznam, na calym rzucie */
async function circuitList(self, p, B) {
  const D = await data(self._aic.PL.p), C0 = G.circuits(D.T), C = C0.length ? C0 : G.shorts(D.T); if (!C.length) throw new Error("Brak opisów obwodów.");
  const w = B || G.walls(D.S, p, MP(self), D.T), e = 1 / MP(self), IN = w ? C.map((c) => ({ ...c, L: c.L.filter((t) => t.x >= w.x0 - (B ? 0 : e) && t.x <= w.x1 + (B ? 0 : e) && t.y >= w.y0 && t.y <= w.y1) })).filter((c) => c.L.length) : [], L = IN.length ? IN : C;
  return { t: IN.length ? "Obwody:" : "Obwody, cały rzut:", list: L.slice(0, 40).map((c) => ({ t: (c.kind === "panel" ? "panel " : "") + c.k + " · " + c.L.length, k: c.k, kind: c.kind })) };
}
/* ramki wokol opisow i ich symboli */
function marksOf(D, mpu, L) {
  const B = kolor(D, mpu), used = [], M = L.map((t) => { const o = G.owner(B, t, 1.6 / mpu), a = (t.w || 0.5 / mpu) / 2, h = 0.16 / mpu, l = t.r ? { x0: t.x - h, x1: t.x + h, y0: t.y - a, y1: t.y + a } : { x0: t.x - a, x1: t.x + a, y0: t.y - h, y1: t.y + h }; if (o && !used.includes(o)) used.push(o); return o ? { x0: Math.min(l.x0, o.x0), x1: Math.max(l.x1, o.x1), y0: Math.min(l.y0, o.y0), y1: Math.max(l.y1, o.y1) } : l; });
  return { M, used };
}
/* tylko jeden obwod: reszta planu przygasa, widok obejmuje wszystkie jego gniazda */
async function circuit(self, k, kind) {
  const X = window.IQ.xl, site = self._aic.PL.site, more = X ? X.say(site, k) : ""; let R; try { R = await circuit0(self, k, kind); } catch (e) { if (!more) throw e; return { t: k + ": brak na tym rzucie\n" + more, btns: ["lista"] }; }
  return more && !(R.list && R.list.length) ? { ...R, t: R.t + "\n" + more } : R;
}
async function circuit0(self, k, kind) {
  const c = self._aic, D = await data(c.PL.p), mpu = MP(self), n = fold(k).replace(/\s+/g, ""), C = G.circuits(D.T).filter((q) => !kind || q.kind === kind), x = C.find((q) => fold(q.k) === n) || (() => { const z = C.filter((q) => fold(q.k).endsWith("/" + n)); return z.length === 1 ? z[0] : z.length > 1 ? { many: z } : null; })();
  if (!x) { const L = G.short(D.T, k.replace(/\s+/g, "")); if (L.length) return { t: k + ": " + pl(L.length, "miejsce", "miejsca", "miejsc"), marks: L.map((t) => G.beside(D.S, t)), fit: true, btns: ["obwody"] }; throw new Error("Brak opisu „" + k + "” na tym rzucie."); } if (x.many) return { t: "Który?", list: x.many.slice(0, 40).map((q) => ({ t: q.k + " · " + q.L.length, k: q.k, kind: q.kind })) };
  const { M, used } = marksOf(D, mpu, x.L);
  const po = x.kind === "panel" ? G.ports(x.L.map((t) => t.s)) : 0;
  return { t: x.k + ": " + (used.length ? gnz(used.length) : pl(x.L.length, "opis", "opisy", "opisów")) + (po ? ", " + prt(po) : ""), marks: M, fit: true, btns: ["obwody"] };
}
/* "Wskaz na planie gniazda ...": zaznaczam je na rzucie. Numer portu lezy w opisie zakresu (GPD/1/1 w GPD/1/1-2), a sam panel obejmuje wszystkie jego gniazda. */
const key = (t) => fold(t.s).replace(/\s+/g, ""), inPort = (k, n) => { const g = /^(.*\/)(\d+)$/.exec(n), x = /^(.*\/)(\d+)-(\d+)$/.exec(k); return !!g && !!x && x[1] === g[1] && +g[2] >= +x[2] && +g[2] <= +x[3]; };
const codes = (D, q) => { const P = [...new Set(D.T.map((t) => (/^([a-z][a-z0-9_]*)\/.*\d/.exec(key(t)) || [])[1]).filter(Boolean))]; return P.length ? [...new Set([...fold(q).matchAll(new RegExp("(?:^|[^a-z0-9])(" + P.join("|") + ")[\\s/]*(\\d[\\w/.\\-]*)", "g"))].map((m) => m[1] + "/" + m[2].replace(/[.\-\/]+$/, "")))] : []; };
const byCode = (D, n) => { const L = D.T.filter((t) => key(t) === n || inPort(key(t), n)); return L.length ? L : D.T.filter((t) => key(t).startsWith(n + "/") && !/[a-z]/.test(key(t).slice(n.length))); };
async function point(self, q, x) {
  const c = self._aic, D = await data(c.PL.p), mpu = MP(self), f = fold(q), N = codes(D, q), sh = N.length ? null : /(?:^|\s)(\d{1,3}[a-z])(?=[\s?.,!]|$)/.exec(f.replace(/(sal\w*|pokoj\w*|pomieszcz\w*)\s+(nr\s+)?\d+[a-z]?/g, "")); if (sh && G.short(D.T, sh[1]).length) return circuit(self, sh[1]); const rm = /(?:\bsal\w*|pokoj\w*|pomieszcz\w*)\s+(?:nr\s+)?(\d+[a-z]?)\b/.exec(f); let L = N.length ? [...new Set(N.flatMap((n) => byCode(D, n)))] : D.T.filter((t) => /\/\d+-\d+$/.test(key(t))), w = null;
  if (rm) { const T = D.T.filter((t) => key(t) === rm[1]); for (const t of T) { w = G.walls(D.S, t, mpu, D.T); if (w) break; } if (!T.length) throw new Error("Brak sali " + rm[1] + "."); if (!w) { const R = 4 / mpu, t = T[0]; w = { x0: t.x - R, x1: t.x + R, y0: t.y - R, y1: t.y + R }; } }
  else if (x.B || /\b(tu|tutaj|tym|tej)\b.*(pokoj|sal|pomieszcz|obszar|miejsc)|\btu(taj)?\b/.test(f)) w = x.B || G.walls(D.S, x.p, mpu, D.T);
  /* opis bywa za sciana, wiec o pokoju decyduje polozenie symbolu */
  if (w) { const B = kolor(D, mpu); L = L.filter((t) => { const o = G.owner(B, t, 1.6 / mpu), X = o ? (o.x0 + o.x1) / 2 : t.x, Y = o ? (o.y0 + o.y1) / 2 : t.y; return X >= w.x0 && X <= w.x1 && Y >= w.y0 && Y <= w.y1; }); } if (!L.length) { if (N.length === 1 && !w) return seek(self, N[0]); throw new Error("Brak gniazd."); }
  const { M, used } = marksOf(D, mpu, L), pn = N.length === 1 && /^(.*)\/\d+$/.exec(N[0]), C = pn && !w && L.some((t) => inPort(key(t), N[0])) ? G.circuits(D.T).find((z) => z.kind === "panel" && fold(z.k) === pn[1]) : null;
  return { t: (N.length === 1 ? N[0].toUpperCase() + ": " : "") + gnz(used.length || L.length), marks: M, fit: true, list: C && C.L.length > L.length ? [{ t: "panel " + C.k + " · " + C.L.length, k: C.k, kind: "panel" }] : undefined };
}
/* oznaczenie w zaznaczonym miejscu: ksztalt licze z linii PDF; numery obwodow biore z opisow obok */
async function symHere(self, x) {
  const c = self._aic, D = await data(c.PL.p), L = Y.find(D.S, x.B, x.p); if (!L.length) return null; const r = Math.max(...L.map((s) => s.r)), T = D.T.filter((t) => G.shorts([t]).length && L.some((s) => Math.hypot(Math.max(0, Math.abs(t.x - s.x) - (t.w || 0) / 2), t.y - s.y) < r * 5)), n = [...new Set(G.shorts(T).map((q) => q.k))].slice(0, 6);
  return { L, sch: Y.main(L), t: (n.length ? n.join(", ") + ": " : "") + Y.say(L), marks: L.map((s) => ({ x0: s.x - s.r * 2.6, x1: s.x + s.r * 2.6, y0: s.y - s.r * 2.3, y1: s.y + s.r * 2.3 })) };
}
const WIRE = /(zaku[cwtj]|zakuw|zaciska|zarob|kolejnosc|polacz|podlacz|podepn|podpi[ae]c|schemat)/, WHAT = /^\s*(co to|co jest|jaki to|jakie to|co oznacza|rozpoznaj)/;
/* szukanie napisu na rzucie, a gdy go tu nie ma, na innych stronach projektu */
async function seek(self, q) {
  const PL = self._aic.PL, D = await data(PL.p), n = fold(q).replace(/^(sala|sale|pokoj|gniazdo|gniazda|znajdz)\s+/, "").replace(/\s+/g, ""), T = D.T.map((t) => ({ ...t, k: fold(t.s).replace(/\s+/g, "") })), num0 = /^\d+$/.test(n);
  let L = T.filter((t) => t.k === n); if (!L.length && !num0) L = T.filter((t) => t.k.includes(n));
  if (!L.length) { const g = /^(.*?)(\d+)$/.exec(n); if (g && !num0) L = T.filter((t) => { const x = /^(.*?)(\d+)-(\d+)$/.exec(t.k); return x && x[1] === g[1] && +g[2] >= +x[2] && +g[2] <= +x[3]; }); } /* GPD/3/15 lezy w opisie GPD/3/15-16 */
  const U = []; L.forEach((t) => { if (!U.some((o) => Math.hypot(o.x - t.x, o.y - t.y) < (PL.mpu ? 1.5 / PL.mpu : 10))) U.push(t); });
  if (U.length) return { t: pl(U.length, "miejsce", "miejsca", "miejsc") + ":", hits: U.slice(0, 12).map((t) => ({ s: t.s, x: t.x, y: t.y })) };
  const m = prjOf(PL), R = m ? Q().prj.search(m, q) : null, P = R ? R.pg.filter((g) => g.p !== PL.p.px.n).slice(0, 5) : []; return "Brak na tym rzucie" + (P.length ? ". Strony: " + P.map((g) => g.p).join(", ") : "");
}
const fly = (self, t) => { const c = self._aic, W = c.FS ? 844 : 390, H = window.IQ.plan.vh(c.FS, c.th), s = Math.max(c.view.s, c.PL.mpu ? Math.min(8, Math.max(3, c.PL.mpu * 60)) : 5); self._ai = { mode: "punkt", sheet: c.sheet, P: [], W: [], D: { S: [], T: [] }, p: { x: t.x, y: t.y }, near: [{ s: t.s, d: 0 }], busy: false, msg: "", ans: { t: t.s } }; data(c.PL.p).then((D) => { if (self._ai && self._ai.p.x === t.x) self._ai.D = D; }, () => {}); self._live = null; self.setState({ tool: "ai", sel: null, pend: null, view: { s, x: W / 2 - t.x * K0 * s, y: H * 0.42 - (115 + t.y * K0) * s } }); };
const show = (self, A, M) => { const c = self._aic, W = c.FS ? 844 : 390, H = window.IQ.plan.vh(c.FS, c.th), x0 = Math.min(...M.map((m) => m.x0)), x1 = Math.max(...M.map((m) => m.x1)), y0 = Math.min(...M.map((m) => m.y0)), y1 = Math.max(...M.map((m) => m.y1)), s = Math.max(0.8, Math.min(8, (W - 70) / ((x1 - x0) * K0), (H - 230) / ((y1 - y0) * K0))), X = (x0 + x1) / 2; A.o = A.o || (A.B ? { x: (A.B.x0 + A.B.x1) / 2, y: (A.B.y0 + A.B.y1) / 2 } : A.p); A.B = null; A.p = { x: X, y: y1 }; self._live = null; self.setState({ tool: "ai", view: { s, x: (W - 40) / 2 - X * K0 * s, y: 60 + (H - 230) / 2 - (115 + (y0 + y1) / 2 * K0) * s } }); };
/* zdanie z odpowiedzia */
function roomSay(r) {
  const n = (v) => fx(v, 2).replace(/,?0+$/, "") + " m²", d = r.v && r.wm ? Math.abs(r.wm / r.v - 1) : 0, who = r.no ? r.no + ": " : "";
  if (r.many) return r.many.map((q) => (q.no ? q.no + ": " : "") + n(q.v)).join("\n") + "\nRazem: " + n(r.many.reduce((a, q) => a + q.v, 0));
  if (r.v) return who + n(r.v) + (d >= 0.15 ? " (pomiar: " + fx(r.wm) + ")" : r.ai && !r.wm ? " (odczyt AI)" : "");
  return r.wm ? who + "ok. " + n(Math.round(r.wm * 10) / 10) + " (pomiar)" : r.err || "Nie odczytałem powierzchni.";
}
/* metraz kilku pokoi: kazde dotkniecie dolicza pokoj, ponowne go odejmuje */
const m2t = (v) => fx(v, 2).replace(/,?0+$/, "") + " m²", rv = (r) => r.v || Math.round(r.wm * 10) / 10, rn = (r) => r.no || r.name || "";
async function rooms(self, A, p) {
  if (A.wait) return; const L = A.rooms = A.rooms || [], hit = (r, q) => (r.box ? q.x >= r.box.x0 && q.x <= r.box.x1 && q.y >= r.box.y0 && q.y <= r.box.y1 : Math.hypot(q.x - r.p.x, q.y - r.p.y) * (MP(self) || 0.05) < 1.2), i = L.findIndex((r) => hit(r, p)); A.msg = "";
  if (i >= 0) { L.splice(i, 1); return upd(self); } A.wait = p; upd(self); let r = null; try { r = await roomInfo(self, A.D, p, null); } catch (e) { console.warn("metraz", e); } if (self._ai !== A) return; A.wait = null;
  if (!r || (!r.v && !r.wm)) A.msg = (r && r.err) || "Nie odczytałem tego pokoju. Dotknij bliżej środka albo obrysuj go ręcznie."; else if (r.no && L.some((q) => q.no === r.no)) A.msg = "Sala " + r.no + " jest już policzona."; else { if (r.ai && r.wm && Math.abs(r.wm / r.v - 1) > 0.35) r.v = 0; /* AI zle odczytalo napis: wygrywa pomiar ze scian */ L.push({ ...r, p }); } upd(self);
}
const near = (A, p, n) => A.D.T.filter((t) => /[A-Za-z]/.test(t.s)).map((t) => ({ s: t.s, d: Math.hypot(t.x - p.x, t.y - p.y) })).sort((a, b) => a.d - b.d).slice(0, n);
/* pinezka: dotkniecie to punkt, przeciagniecie jednym palcem to ramka; dwa palce przesuwaja i powiekszaja plan */
const box = (self) => { const A = self._ai; return !!A && !A.busy && !A.ans && (A.mode === "obszar" || (A.mode === "punkt" && !A.act)); };
const rect = (P) => { const a = P[0], b = P[P.length - 1], cl = (v, m) => Math.max(0, Math.min(m, v)); return { x0: cl(Math.min(a.x, b.x), 1000), x1: cl(Math.max(a.x, b.x), 1000), y0: cl(Math.min(a.y, b.y), 560), y1: cl(Math.max(a.y, b.y), 560) }; };
const MARK = "#E88A00", MARK_BG = "rgba(255,201,60,.28)";
const rr = (B, r) => { r = Math.min(r, (B.x1 - B.x0) / 2, (B.y1 - B.y0) / 2); const a = `a${r} ${r} 0 0 1 `, n = (v) => v.toFixed(2); return `M${n(B.x0 + r)} ${n(B.y0)}H${n(B.x1 - r)}${a}${r} ${r}V${n(B.y1 - r)}${a}${-r} ${r}H${n(B.x0 + r)}${a}${-r} ${-r}V${n(B.y0 + r)}${a}${r} ${-r}Z`; };
const rd = (B) => `M${f1(B.x0)} ${f1(B.y0)}H${f1(B.x1)}V${f1(B.y1)}H${f1(B.x0)}Z`;
const pin1 = (self, p) => { const A = self._ai; A.mode = "punkt"; A.B = null; A.msg = ""; A.p = p; A.near = near(A, p, 3); upd(self); };
function framed(self, P, s) { const A = self._ai, B = rect(P); if ((B.x1 - B.x0) * s * K0 < 14 || (B.y1 - B.y0) * s * K0 < 14) return pin1(self, P[0]); A.mode = "obszar"; A.p = null; A.B = B; A.msg = ""; A.I = G.inside(A.D.T, B); upd(self); }
/* zaznaczenie, ktorego dotyczy pytanie */
const mark = (self) => { const A = self._ai, c = self._aic; if (!A || !c || c.tool !== "ai" || A.sheet !== c.sheet) return null; return A.mode === "obszar" && A.B ? { A, t: "Zaznaczony obszar" } : A.mode === "punkt" && A.p ? { A, t: "Wskazane miejsce" } : null; };
/* wycinek rysunku dla AI: z PDF ostro, ze zwyklego planu z obrazka na ekranie */
async function crop(self, A, px = 1100) {
  const c = self._aic, p = c.PL.p; if (!p) return ""; const R = c.PL.mpu ? Math.min(40, 3 / c.PL.mpu) : 25, q = A.B || { x0: A.p.x - R, x1: A.p.x + R, y0: A.p.y - R, y1: A.p.y + R }, w = q.x1 - q.x0, h = q.y1 - q.y0, z = px / Math.max(w, h), cv = document.createElement("canvas"); cv.width = Math.max(56, Math.round(w * z)); cv.height = Math.max(56, Math.round(h * z)); const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height);
  if (p.px) { const P = await (await Q().prj.docOf(p.px.m)).getPage(p.px.n), v = P.getViewport({ scale: 1 }), k = Math.min(1000 / v.width, 560 / v.height), ox = (1000 - v.width * k) / 2, oy = (560 - v.height * k) / 2; await P.render({ canvasContext: g, viewport: P.getViewport({ scale: k * z }), transform: [1, 0, 0, 1, (ox - q.x0) * z, (oy - q.y0) * z], background: "#fff" }).promise; }
  else { const im = document.querySelector("#iqOwn img"); if (!im || !im.naturalWidth) return ""; const k = Math.min(1000 / im.naturalWidth, 560 / im.naturalHeight); g.drawImage(im, ((1000 - im.naturalWidth * k) / 2 - q.x0) * z, ((560 - im.naturalHeight * k) / 2 - q.y0) * z, im.naturalWidth * k * z, im.naturalHeight * k * z); }
  if (A.p) { g.strokeStyle = "#FF0033"; g.lineWidth = 6; g.beginPath(); g.arc((A.p.x - q.x0) * z, (A.p.y - q.y0) * z, 40, 0, 7); g.stroke(); }
  const u = cv.toDataURL("image/jpeg", 0.85); cv.width = cv.height = 0; return u;
}
function tap(self, p, s) {
  const A = self._ai, c = self._aic; if (!A || A.busy || A.ans) return; const tol = 16 / (s * K0), mpu = c.PL.mpu; A.msg = "";
  if (A.mode === "obszar") return pin1(self, p);
  if (A.mode === "punkt") { A.p = p; A.near = near(A, p, 3); const act = A.act; A.act = ""; upd(self); if (act) menu(self, act); return; }
  if (A.mode === "trasa") {
    if (!mpu) { A.msg = "Ten plan nie ma miary. Ustaw ją: Miara → Kalibruj."; return upd(self); }
    if (A.hand) { A.P.push(G.snap(A.D.S, p, tol / 2)); A.r = null; return upd(self); }
    if (A.g && !A.b) { const r = G.between(A.g, A.a, p, tol); if (r) { A.b = p; A.r = r; return upd(self); } }
    const h = G.hit(A.D.S, p, tol); if (!h) { A.msg = "Nie trafiłeś w linię. Powiększ plan i dotknij dokładnie trasy."; return upd(self); }
    if (A.g && !A.b) A.msg = "Ten punkt nie łączy się z poprzednią linią. Pokazuję nową."; else A.b = null;
    A.g = G.net(A.D.S, h, 0.04 / mpu, 0.6 / mpu); A.t = G.total(A.g, 5 / mpu); A.a = p; A.b = null; A.r = null; return upd(self);
  }
  if (A.mode === "metraz") return rooms(self, A, p);
  if (A.mode === "pokoj") { A.P.push(G.snap(A.D.S, p, tol)); return upd(self); }
  if (!mpu) { A.msg = "Ten plan nie ma miary. Ustaw ją: Miara → Kalibruj."; return upd(self); }
  const q = G.snap(A.D.S.filter((x) => G.gray(x[4])), p, tol); if (!A.pend) A.pend = q; else { if (Math.hypot(q.x - A.pend.x, q.y - A.pend.y) * mpu > 0.2) { A.W.push([A.pend, q]); if (!A.n) guess(self, A); } A.pend = null; } upd(self);
}
/* ile gniazd ma ta sala wedlug tabeli w projekcie */
function guess(self, A) { A.n = 6; const PL = self._aic.PL, w = A.W[0], m = prjOf(PL), r = G.room(A.D.T, { x: (w[0].x + w[1].x) / 2, y: (w[0].y + w[1].y) / 2 }, 5 / PL.mpu, known(m)); if (!m || !r.no) return; const k = m.sockets.filter((s) => String(s.room) === r.no && !/^AP/.test(s.use || "")).length; if (k) { A.n = Math.min(60, k); A.msg = "Według tabeli w projekcie sala " + r.no + " ma " + k + " szt. Sprawdź liczbę."; } }
const place = (A, mpu) => G.sockets(A.W, A.n, A.min, mpu, A.side);
const sq = (o, mpu) => { const a = 0.13 / mpu, h = 0.22 / mpu, p = (u, n) => f1(o.x + o.ux * u + o.nx * n) + " " + f1(o.y + o.uy * u + o.ny * n); return "M" + p(-a, 0) + "L" + p(a, 0) + "L" + p(a, h) + "L" + p(-a, h) + "Z"; };
/* zapis na planie: rysunek i dymek, jak przy recznym rysowaniu (dziala Cofnij) */
function keepIt(self, d, note, at) {
  const c = self._aic, st = { ...(c.strokes || {}) }, id = c.notes.reduce((a, m) => Math.max(a, m.id), 0) + 1; st[c.sheet] = (st[c.sheet] || []).concat([{ c: 4, d }]);
  self._ai = null; self.setState({ strokes: st, notes: c.notes.concat([{ id, sh: c.sheet, x: at.x, y: at.y, text: note }]), openNote: id, hist: c.hist.concat([{ k: "s", sh: c.sheet }, { k: "n", id }]), tool: "pan" }); Q().toast("Zapisano na planie. Możesz to cofnąć.");
}
const listOf = (self) => window.IQ.xl.open(self._aic.PL.site, (r) => { if (self._ai) self._ai = null; menu(self, "obwod", { k: r.k.replace(/^\s*obw\w*\.?\s*/i, "").replace(/^nr\.?\s*/i, ""), kind: "" }); });
/* praca i odpowiedz AI w stalym okienku na dole planu; na planie zostaje tylko zaznaczenie */
function answer(self, c, A, o) {
  const N = A.ans, B = A.B, s = c.view.s, u = B ? { x: (B.x0 + B.x1) / 2, y: (B.y0 + B.y1) / 2 } : A.p; o.aiOn = false; o.aiB = VIO; o.anOn = true; o.anRun = !!N.run; o.anSay = !N.run; o.aiPts = B ? [] : [{ left: A.p.x * K0, top: 115 + A.p.y * K0 }]; o.aiD = B ? rd(B) : N.box ? rd(N.box) : "";
  if (N.marks) {
    /* odstep ramki od oznaczen: 10 px, a przy gesto stojacych gniazdach tyle, zeby ramki na siebie nie nachodzily */
    const px = 1 / (s * K0), gap = (a, b) => Math.max(b.x0 - a.x1, a.x0 - b.x1, b.y0 - a.y1, a.y0 - b.y1), L = N.marks;
    const Z = L.map((k, i) => { let g = 10 * px; if (L.length < 200) L.forEach((q, n) => { if (n !== i) { const d = gap(k, q); if (d < 2 * g) g = Math.max(3 * px, d / 2 - px); } }); return { x0: k.x0 - g, x1: k.x1 + g, y0: k.y0 - g, y1: k.y1 + g }; });
    o.aiD = Z.map((q) => rr(q, 5 * px)).join(""); o.aiPts = [];
  }
  if (o.aiD) { o.aiC = MARK; o.aiF = MARK_BG; }
  if (N.run) return o; o.anMax = N.t.length > 120 ? 190 : 104; o.anTx = N.t; o.anBg = N.err ? "#9B1C26" : "#14213D";
  o.anHits = N.list ? N.list.map((t) => ({ t: t.t, a: (t.sala ? "Karta sali " : "Pokaż tylko: ") + t.k, go: () => menu(self, t.sala ? "sala" : "obwod", t) })) : (N.hits || []).map((t) => ({ t: t.s, a: "Pokaż na planie: " + t.s, go: () => fly(self, t) })); o.anHasH = o.anHits.length > 0;
  o.anAsk = () => menu(self); o.anSv = !N.err && !N.hits && !N.list; o.anSave = () => { const id = c.notes.reduce((a, k) => Math.max(a, k.id), 0) + 1; self._ai = null; self.setState({ notes: c.notes.concat([{ id, sh: c.sheet, x: u.x, y: u.y, text: N.t.slice(0, 700) }]), openNote: id, hist: c.hist.concat([{ k: "n", id }]), tool: "pan" }); };
  (N.btns || []).forEach((k) => o.anHits.push(k === "sale" ? { t: "Inna sala", a: "Pokaż listę sal", go: () => menu(self, "sale") } : k === "schemat" ? { t: "Schemat", a: "Pokaż schemat połączenia", go: () => Y.open(N.sch, N.t.split("\n")[0]) } : k === "lista" ? { t: "Lista", a: "Otwórz listę obwodów", go: () => listOf(self) } : k === "obwody" ? { t: "Obwody", a: "Pokaż obwody", go: () => menu(self, "obwody") } : { t: "Wskaż symbol", a: "Policz takie same symbole", go: () => start(self, { mode: "punkt", act: "symbol" }) })); if (N.act === "sala" && N.err) o.anHits.push({ t: "Lista sal", a: "Pokaż listę sal", go: () => menu(self, "sale") }); if (N.act === "pokoj" && !/m²$/.test(N.t)) o.anHits.push({ t: "Po rogach", a: "Zmierz po rogach", go: () => start(self, { mode: "pokoj" }) }); o.anHasH = o.anHits.length > 0; return o;
}
/* dane dla ekranu */
function ui(self, c) {
  c.th = !!(self.state && self.state.thide); self._aic = c; const on = self._ai && (c.tool === "ai" || self._ai.ans) && self._ai.sheet === c.sheet, A = on ? self._ai : null, mpu = c.PL.mpu, o = { aiZt: A ? "0" : "1", /* nowe wejscie w AI: bez poprzedniej odpowiedzi i jej miejsca */ aiGo: () => { if (self._ai && self._ai.ans && !self._ai.ans.run) stop(self); menu(self); }, aiB: on ? VIO : "linear-gradient(135deg,#7C3AED,#2F6FED)", aiOn: !!A, aiD: "", aiD2: "", aiW: String(4 / (c.view.s * K0)), aiPts: [], aiT: "", aiS: "", aiM: "", aiHasM: false, aiBt: [], aiX: () => stop(self), aiH: "", aiCnt: [], anOn: false, anRun: false, anSay: false, anMax: 0, anTx: "", anBg: "#fff", anSv: false, anAsk: null, anSave: null, anHits: [], anHasH: false, anClose: () => stop(self), aiC: VIO, aiF: "none" };
  if (A && A.ans) return answer(self, c, A, o);
  if (!A) return o; o.aiH = "✨ " + NAME[A.mode]; const pts = (P) => P.map((p) => ({ left: p.x * K0, top: 115 + p.y * K0 })), b = (t, go, main) => ({ t, go, bg: main ? "#FFC93C" : "#E3E8F2" });
  const reset = () => { Object.assign(A, { P: [], W: [], g: null, t: null, r: null, b: null, pend: null, msg: "" }); upd(self); }, hand = b(A.hand ? "Z linii planu" : "Punkt po punkcie", () => { A.hand = !A.hand; reset(); }), canV = A.D && A.D.S.length;
  if (A.busy) { o.aiT = "Czytam linie z planu…"; return o; }
  if (A.mode === "trasa") {
    if (A.hand) { const d = mpu ? G.along(A.P) * mpu : 0; o.aiD = src(A.P); o.aiPts = pts(A.P); o.aiT = A.P.length < 2 ? "Dotykaj kolejnych punktów trasy." : LU(d); o.aiS = A.P.length < 2 ? "" : "Z zapasem 10%: " + fx(d * 1.1) + " m. Bez zejść w pionie."; if (A.P.length) o.aiBt.push(b("Cofnij punkt", () => { A.P.pop(); upd(self); })); if (d) o.aiBt.push(b("Zapisz na planie", () => keepIt(self, src(A.P), "Trasa: " + fx(d) + " m (z zapasem 10%: " + fx(d * 1.1) + " m)", A.P[A.P.length - 1]), true)); }
    else if (!A.g) o.aiT = "Dotknij linii trasy, którą mam zmierzyć.";
    else if (!A.r) { const d = A.t.d * mpu, D = A.t.E.map((e) => { const p = A.g.N[e.a], q = A.g.N[e.b]; return "M" + f1(p.x) + " " + f1(p.y) + "L" + f1(q.x) + " " + f1(q.y); }).join(""); o.aiD = D; o.aiPts = pts([A.a]); o.aiT = "Cała linia z odgałęzieniami: " + LU(d); o.aiS = "Dotknij drugiego miejsca na tej linii, a policzę odcinek między punktami."; o.aiBt.push(b("Zapisz na planie", () => keepIt(self, D, "Trasa z odgałęzieniami: " + LU(d), A.a), true)); }
    else { const d = A.r.d * mpu; o.aiD = src(A.r.p); o.aiPts = pts([A.r.p[0], A.r.p[A.r.p.length - 1]]); o.aiT = "Między punktami: " + LU(d); o.aiS = "Z zapasem 10%: " + fx(d * 1.1) + " m. Bez zejść w pionie."; o.aiBt.push(b("Zapisz na planie", () => keepIt(self, src(A.r.p), "Trasa: " + fx(d) + " m (z zapasem 10%: " + fx(d * 1.1) + " m)", A.r.p[A.r.p.length - 1]), true)); }
    if (A.g || A.P.length) o.aiBt.push(b("Od nowa", reset)); if (canV) o.aiBt.push(hand);
  } else if (A.mode === "pokoj") {
    const v = A.P.length > 2 && mpu ? G.area(A.P) * mpu * mpu : 0, D = src(A.P) + (A.P.length > 2 ? "Z" : ""); o.aiD = D; o.aiPts = pts(A.P); o.aiT = !mpu ? "Ten plan nie ma miary. Ustaw ją: Miara → Kalibruj." : v ? fx(v, 2) + " m²" : "Dotykaj po kolei rogów pokoju."; o.aiS = v ? "Obwód: " + LU(G.along(A.P.concat([A.P[0]])) * mpu) : ""; if (A.P.length) o.aiBt.push(b("Cofnij róg", () => { A.P.pop(); upd(self); })); if (v) o.aiBt.push(b("Zapisz na planie", () => keepIt(self, D, "Powierzchnia: " + fx(v, 2) + " m²", { x: A.P.reduce((a, p) => a + p.x, 0) / A.P.length, y: A.P.reduce((a, p) => a + p.y, 0) / A.P.length }), true));
  } else if (A.mode === "metraz") {
    const R = A.rooms || [], S = R.reduce((a, r) => a + rv(r), 0), z = R[R.length - 1], ap = R.some((r) => !r.v), one = (r) => (rn(r) ? rn(r) + ": " : "") + (r.v ? "" : "ok. ") + m2t(rv(r));
    o.aiD = R.map((r) => (r.box ? rd(r.box) : "")).join(""); o.aiC = MARK; o.aiF = MARK_BG; o.aiPts = pts(R.filter((r) => !r.box).map((r) => r.p).concat(A.wait ? [A.wait] : []));
    o.aiT = A.wait ? "Liczę metraż…" : !z ? "Dotknij pokoju" : R.length < 2 ? one(z) : "Ten pokój: " + (z.v ? "" : "ok. ") + m2t(rv(z)); o.aiS = !z ? "Kolejne dotknięcia doliczą następne pokoje." : R.length < 2 ? "Dotknij następnego pokoju, a doliczę go." : "Razem " + R.length + (R.length < 5 ? " pokoje: " : " pokoi: ") + (ap ? "ok. " : "") + m2t(S) + "\n" + R.map(one).join(" + ");
    if (z) o.aiBt.push(b("Odejmij ostatni", () => { R.pop(); A.msg = ""; upd(self); }), b("Zapisz na planie", () => keepIt(self, o.aiD, R.length < 2 ? "Powierzchnia: " + one(z) : R.map(one).join(" + ") + ". Razem: " + (ap ? "ok. " : "") + m2t(S), z.p), true)); else o.aiBt.push(b("Obrysuj ręcznie", () => start(self, { mode: "pokoj" })));
  } else if (A.mode === "obszar") {
    if (!A.B) { o.aiT = "Przeciągnij palcem po planie, żeby zaznaczyć obszar."; o.aiS = "Dwoma palcami przesuniesz i powiększysz plan."; }
    else { const B = A.B, I = A.I; o.aiD = rd(B); o.aiC = MARK; o.aiF = MARK_BG; o.aiT = "Miejsce zaznaczone. O co chcesz zapytać?"; o.aiS = I.G.length ? "Oznaczenia w ramce: " + I.G.slice(0, 3).map((q) => q[0].replace(/#/g, "…") + " (" + q[1] + ")").join(", ") : I.T.length ? "Napisów w ramce: " + I.T.length : "Brak napisów w ramce."; o.aiBt.push(b("Zapytaj o ten obszar", () => menu(self), true), b("Zaznacz od nowa", () => { A.B = null; A.p = null; A.mode = "punkt"; upd(self); })); }
  } else if (A.mode === "punkt") {
    if (!A.p) { o.aiT = A.act === "licz" ? "Dotknij pokoju lub gniazda" : A.act === "symbol" ? "Dotknij symbolu" : A.act === "pokoj" || A.act === "sala" || A.act === "obwody" ? "Dotknij pokoju" : A.act === "co" ? "Dotknij symbolu lub opisu, wytłumaczę go" : "Dotknij punktu albo przeciągnij palcem po obszarze"; if (!A.act) o.aiS = "Dwoma palcami przesuniesz i powiększysz plan."; }
    else { o.aiPts = pts([A.p]); o.aiT = A.near[0] && A.near[0].d < (mpu ? 4 / mpu : 40) ? "Miejsce wskazane, najbliżej: " + A.near[0].s : "Miejsce wskazane. O co chcesz zapytać?"; o.aiS = "Inne miejsce: dotknij jeszcze raz albo przeciągnij palcem."; o.aiBt.push(b("Zapytaj o to miejsce", () => menu(self), true)); }
  } else {
    const R = A.W.length ? place(A, mpu) : null; o.aiPts = pts(A.W.flat().concat(A.pend ? [A.pend] : [])); o.aiD = A.W.map(src).join("");
    if (!R) { o.aiT = A.pend ? "Teraz dotknij końca tej ściany." : "Dotknij początku ściany, przy której mają być gniazda."; o.aiS = "Wybierz odcinek bez drzwi i okien. Plan przesuniesz palcem."; }
    else {
      const D = R.out.map((q) => sq(q, mpu)).join(""), k = R.out.length; o.aiD2 = D; o.aiT = gn(k) + (R.gap ? " co " + LU(Math.floor(R.gap * 100) / 100, 2) : ""); o.aiS = k < A.n ? "Przy odstępie " + Math.round(A.min * 100) + " cm zmieści się tylko " + R.max + ". Dotknij kolejnej ściany (początek i koniec)." : A.pend ? "Teraz dotknij końca kolejnej ściany." : "Kolejną ścianę dodasz, dotykając jej początku i końca.";
      const st = (t, v, dn, up) => ({ t, v, dn: () => { dn(); A.msg = ""; upd(self); }, up: () => { up(); A.msg = ""; upd(self); }, ad: "Mniej: " + t, au: "Więcej: " + t }); o.aiCnt = [st("sztuk", String(A.n), () => { A.n = Math.max(1, A.n - 1); }, () => { A.n = Math.min(60, A.n + 1); }), st("min. odstęp", Math.round(A.min * 100) + " cm", () => { A.min = Math.max(0.1, Math.round(A.min * 10 - 1) / 10); }, () => { A.min = Math.min(20, Math.round(A.min * 10 + 1) / 10); })];
      o.aiBt.push(b("Zapisz na planie", () => keepIt(self, D, "Propozycja: " + gn(k) + (R.gap ? " co " + LU(Math.floor(R.gap * 100) / 100, 2) : "") + " (min. " + Math.round(A.min * 100) + " cm). Do zatwierdzenia przez projektanta.", R.out[0]), true), b("Druga strona ściany", () => { A.side = -A.side; upd(self); }), b("Od nowa", reset));
    }
  }
  o.aiM = A.msg; o.aiHasM = !!A.msg; return o;
}

/* ---- pytania ---- */
const talk = new Map();
const ERR = { obraz: "AI nie przyjęło obrazu.", limit: "Limit AI na dziś wyczerpany.", login: "Zaloguj się ponownie." };
async function call(o) {
  let r; try { r = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await Q().token()) }, body: JSON.stringify(o) }); } catch { throw new Error("Brak internetu."); }
  const j = await r.json().catch(() => ({})); if (!r.ok || !j.t) throw new Error(ERR[j.err] || "AI nie odpowiada (" + r.status + ")."); return j;
}
async function context(self) {
  const c = self._aic, p = c.PL.p, out = { rzut: c.label, budowa: c.PL.site, skala_i_miara: c.PL.mpu ? (c.PL.r && c.PL.r.cal) || "ustawiona" : "brak" }; if (!p || !p.px) return out;
  const D = await data(p), m = mid(c), m0 = Q().prj.all().find((x) => x.id === p.px.m); let n = 0; const T = []; for (const t of D.T.slice().sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))) { if ((n += t.s.length + 3) > 2000) break; T.push(t.s); }
  const lim = c.PL.mpu ? 6 / c.PL.mpu : 60, r = G.room(D.T, m, lim, known(m0)); out.pokoj_na_srodku_ekranu = [r.no, r.name, r.v ? r.v + " m²" : ""].filter(Boolean).join(", "); out.napisy_na_rzucie_od_srodka_ekranu = T.join(" | "); out._m = m0; out._no = r.no; return out;
}
async function ask(self, q, K, log) {
  const X0 = await context(self), Z = {}, c0 = self._aic; let img = "", W0 = [];
  if (K) { const A = K.A, mpu = c0.PL.mpu; if (A.B) { Z.pytanie_dotyczy = "obszaru zaznaczonego ramką"; Z.napisy_w_obszarze = A.I.T.slice(0, 250).join(" | ").slice(0, 4000); if (A.I.G.length) Z.policzone_oznaczenia_w_obszarze = Object.fromEntries(A.I.G.slice(0, 12)); W0 = A.I.T; } else { const N = near(A, A.p, 12); Z.pytanie_dotyczy = "miejsca wskazanego na rzucie (na obrazie czerwone kółko)"; Z.napisy_najblizej_miejsca = N.map((t) => t.s + (mpu ? " (" + fx(t.d * mpu) + " m)" : "")); W0 = N.slice(0, 4).map((t) => t.s); } try { img = await crop(self, A); } catch (e) { console.warn("wycinek", e); } delete X0.napisy_na_rzucie_od_srodka_ekranu; delete X0.pokoj_na_srodku_ekranu; const p0 = A.B ? { x: (A.B.x0 + A.B.x1) / 2, y: (A.B.y0 + A.B.y1) / 2 } : A.p, l0 = G.room(A.D.T, p0, mpu ? 6 / mpu : 60, known(X0._m)); X0._no = l0.no; if (l0.v) Z.pokoj_w_tym_miejscu = [l0.no, l0.name, l0.v + " m²"].filter(Boolean).join(", "); }
  const xl = window.IQ.xl && window.IQ.xl.ctx(c0.PL.site, q); if (xl) Z.lista_obwodow_z_excela = xl;
  if (K && c0.PL.p && c0.PL.p.px) { const s = await symHere(self, { B: K.A.B, p: K.A.p }).catch(() => null); if (s) Z.rozpoznane_symbole = s.t; }
  const X = { ...Z, ...X0 }, m = X._m, no = X._no; delete X._m; delete X._no;
  if (m) {
    const W = words(q), rooms = [...new Set([no].concat(W.filter((w) => /^\d{1,4}[a-z]?$/.test(w))))].filter(Boolean);
    const so = m.sockets.filter((s) => rooms.includes(fold(s.room)) || W.includes(fold(s.id)) || W0.some((t) => fold(t) === fold(s.id))).slice(0, 40).map((s) => [s.id, "sala " + s.room, s.pd, s.use, s.len + " m"].join(", ")); if (so.length) X.gniazda_z_tabeli = so; else X.gniazd_w_projekcie = m.sockets.length;
    const L = pages(self, m, W, 1500); if (L.length) X.fragmenty_projektu = L;
  }
  const j = await AG.run({ q, ctx: X, img, log: log || [], call, tool: (o) => useTool(self, o, K) });
  if (!j.marks && !K && c0.PL.p && c0.PL.p.px) { const D = await data(c0.PL.p), L = [...new Set(codes(D, j.t).flatMap((n) => D.T.filter((t) => key(t) === n || inPort(key(t), n))))]; if (L.length && L.length < 80) return { t: j.t, marks: marksOf(D, MP(self), L).M, fit: true }; }
  const t = j.t + (img && !j.seen ? " (bez obrazu)" : ""); return j.marks ? { t, marks: j.marks, fit: true } : t;
}
const words = (q) => [...new Set(fold(q).split(/[^a-z0-9_./-]+/).filter((w) => w.length > 3 || /\d/.test(w)))];
/* linie z innych stron projektu, w ktorych sa slowa z pytania */
function pages(self, m, W, max) {
  const L = []; m.pages.forEach((g, i) => { if (g.hid || g.p === self._aic.PL.p.px.n) return; (m.txt[i] || "").split(" \n ").forEach((l) => { const k = W.filter((w) => l.includes(w.length > 5 ? w.slice(0, -2) : w)).length; if (k) L.push([k, "str. " + g.p + ": " + l.slice(0, 220)]); }); }); L.sort((a, b) => b[0] - a[0]); let n = 0; return L.map((l) => l[1]).filter((l) => (n += l.length) < max);
}
/* ---- narzedzia, ktore wybiera AI; liczy je kod, nie model ---- */
const roomNo = (t) => (/\d+[a-z]?/.exec(fold(t)) || [""])[0];
function roomBox(D, no, mpu) { const T = D.T.filter((t) => key(t) === no); if (!T.length) throw new Error("Brak sali " + no + " na tym rzucie."); for (const t of T) { const w = G.walls(D.S, t, mpu, D.T); if (w) return { t, w, sure: true }; } const R = 4 / mpu, t = T[0]; return { t, w: { x0: t.x - R, x1: t.x + R, y0: t.y - R, y1: t.y + R }, sure: false }; }
/* opisy gniazd i obwodow, ktorych symbol lezy w ramce; opis bywa za sciana */
const within = (D, mpu, L, w) => { const B = kolor(D, mpu); return L.filter((t) => { const o = G.owner(B, t, 1.6 / mpu), X = o ? (o.x0 + o.x1) / 2 : t.x, Y = o ? (o.y0 + o.y1) / 2 : t.y; return X >= w.x0 && X <= w.x1 && Y >= w.y0 && Y <= w.y1; }); };
const tab = (L) => { const w = L.filter((s) => s.use === "AP").length, all = Math.round(L.reduce((a, s) => a + (+s.len || 0), 0)); return [gnz(L.length - w), w && w + " Wi-Fi", all && all + " m kabla"].filter(Boolean).join(", "); };
async function useTool(self, o, K) {
  const c = self._aic, PL = c.PL, m = prjOf(PL), mpu = MP(self), D = await data(PL.p), no = roomNo(o.sala), sel = K && K.A, spot = sel ? { B: sel.B, p: sel.B ? { x: (sel.B.x0 + sel.B.x1) / 2, y: (sel.B.y0 + sel.B.y1) / 2 } : sel.o || sel.p } : null;
  if (o.tool === "lista_z_excela") { const L = window.IQ.xl && window.IQ.xl.ctx(PL.site, o.tekst || o.nr); return { t: L ? L.slice(0, 25).join("\n") : "Nie wczytano listy obwodów z Excela." }; }
  if (o.tool === "projekt") { const L = m ? pages(self, m, words(o.tekst), 1700) : []; return { t: L.join("\n") || "Nic takiego w projekcie." }; }
  if (!D.T.length && !D.S.length) throw new Error("ten plan to obraz, nie PDF z CAD, więc kod nic z niego nie policzy");
  if (o.tool === "policz_gniazda") {
    const LB = D.T.filter((t) => /\/\d+-\d+$/.test(key(t)));
    if (!no && spot) { const t = await count(self, spot.p, spot.B); return { t: t || "Brak opisanych gniazd w tym miejscu." }; }
    if (!no) return { t: [m && m.sockets.length && "Tabela, cały projekt: " + tab(m.sockets), "Ten rzut: " + (LB.length ? gnz(marksOf(D, mpu, LB).used.length || LB.length) + " sieciowych z opisem portów, " + prt(G.ports(LB.map((t) => t.s))) : "brak gniazd z opisem portów")].filter(Boolean).join("\n") };
    const out = [], so = m ? m.sockets.filter((s) => (fold(s.room) + " ").startsWith(no + " ")) : []; if (so.length) out.push("Tabela projektu, sala " + no + ": " + tab(so)); let R = null; try { R = roomBox(D, no, mpu); } catch (e) { if (!so.length) throw e; } let M = [];
    if (R) { const L = within(D, mpu, LB, R.w), q = marksOf(D, mpu, L); M = q.M; const rough = R.sure ? "" : " (granice sali niepewne)"; if (L.length) out.push("Rzut, sala " + no + rough + ": " + gnz(q.used.length || L.length) + ", " + prt(G.ports(L.map((t) => t.s)))); const C0 = G.circuits(D.T).filter((x) => x.kind !== "panel"), C = (C0.length ? C0 : G.shorts(D.T)).map((x) => [x.k, within(D, mpu, x.L, R.w).length]).filter((x) => x[1]); if (C.length) out.push("Opisy obwodów w sali" + rough + ": " + C.slice(0, 30).map((x) => x[0] + " ×" + x[1]).join(", ")); }
    return { t: out.join("\n") || "Brak opisanych gniazd w sali " + no + ".", marks: M };
  }
  if (o.tool === "pokaz_obwod") { const k = (o.nr || o.tekst).replace(/^\s*(obw\S*|panel\w*)\s+/i, "").replace(/^nr\.?\s*/i, ""); if (!k) throw new Error("brak numeru obwodu"); const r = await circuit(self, k, ""); return { t: r.t + (r.list ? "\n" + r.list.map((x) => x.t).join(", ") : ""), marks: r.marks }; }
  if (o.tool === "lista_obwodow") { const r = no ? await circuitList(self, null, roomBox(D, no, mpu).w) : spot ? await circuitList(self, spot.p, spot.B) : await circuitList(self, null, { x0: -1e4, x1: 1e4, y0: -1e4, y1: 1e4 }); return { t: (no && /ca/.test(r.t) ? "W sali " + no + " nie ma opisów obwodów. " : "") + r.t + " (nazwa · ile opisów) " + r.list.map((x) => x.t).join(", ") }; }
  if (o.tool === "metraz") {
    const N = [...new Set((fold(o.sala).match(/\d+[a-z]?/g) || []))].slice(0, 8); if (!N.length) { if (!spot) throw new Error("brak numeru sali"); return { t: roomSay(await roomInfo(self, D, spot.p, spot.B)) }; }
    const out = []; let sum = 0; for (const n of N) { try { const r = await roomInfo(self, D, roomBox(D, n, mpu).t, null), v = r.v || r.wm; sum += v || 0; out.push("Sala " + n + ": " + (v ? (r.v ? "" : "ok. ") + m2t(rv(r)) + " (" + (r.from || "pomiar ze ścian") + ")" : "nie odczytano")); } catch (e) { out.push(e.message); } } if (N.length > 1) out.push("Razem: " + m2t(sum)); return { t: out.join("\n") };
  }
  if (o.tool === "znajdz") { const q = o.tekst || o.sala || o.nr; if (!q) throw new Error("brak tekstu"); const r = await seek(self, q), H = r.hits || []; return { t: typeof r === "string" ? r : r.t + " " + H.map((h) => h.s).join(", "), marks: H.map((h) => ({ x0: h.x - 0.8 / mpu, x1: h.x + 0.8 / mpu, y0: h.y - 0.4 / mpu, y1: h.y + 0.4 / mpu })) }; }
  if (o.tool === "lista_sal") {
    const S = known(m), at = no ? roomBox(D, no, mpu).t : spot ? spot.p : null, seen = new Set(), L = D.T.filter((t) => S.has(key(t)) && !seen.has(key(t)) && seen.add(key(t))).map((t) => ({ no: t.s.trim(), d: at ? Math.hypot(t.x - at.x, t.y - at.y) * mpu : 0, name: G.label(D.T, t, 3 / mpu, S, true).name })).filter((x) => fold(x.no) !== no); if (at) L.sort((a, b) => a.d - b.d);
    return { t: L.length ? (at ? "Od najbliższej: " : "") + L.slice(0, at ? 8 : 60).map((x) => x.no + (x.name ? " " + x.name : "") + (at && PL.mpu ? " (" + fx(x.d) + " m)" : "")).join(", ") : "Nie rozpoznałem numerów sal." };
  }
  if (o.tool === "policz_symbol") { if (!spot || spot.B) throw new Error("trzeba najpierw dotknąć jednego symbolu na planie (Punkt)"); const r = await symbols(self, spot.p, c.view.s); return { t: "Taki sam symbol: " + r.t, marks: r.marks }; }
  throw new Error("Nie ma takiego narzędzia.");
}
/* karta sali: wszystko, co da sie policzyc o pokoju, bez AI */
async function card(self, no, x) {
  const D = await data(self._aic.PL.p), mpu = MP(self); if (!D.T.length && !D.S.length) throw new Error("Ten plan to obraz. Liczenie działa na PDF z CAD.");
  let r, w; if (no) { const b = roomBox(D, no, mpu); r = await roomInfo(self, D, b.t, null, true); w = b.w; r.no = r.no || no; } else { r = await roomInfo(self, D, x.p, null, true); no = fold(r.no || ""); w = r.box; if (!no && !w) throw new Error("Nie rozpoznałem pokoju. Dotknij bliżej środka."); }
  let g = ""; try { g = no ? (await useTool(self, { tool: "policz_gniazda", sala: no }, null)).t : await count(self, x.p, w); } catch {}
  return { t: [[r.no ? "Sala " + r.no : "Pokój", r.name].filter(Boolean).join(", "), r.v || r.wm ? "Metraż: " + roomSay({ ...r, no: "" }) : "Metraż: nieopisany", g || "Brak opisanych gniazd."].join("\n").replaceAll(", sala " + no, ""), marks: w ? [w] : undefined, fit: !!w, btns: ["obwody", "sale"] };
}
async function roomList(self, x) {
  const D = await data(self._aic.PL.p), S = known(prjOf(self._aic.PL)), seen = new Set(), L = D.T.filter((t) => S.has(key(t)) && !seen.has(key(t)) && seen.add(key(t))).map((t) => t.s.trim()).sort((a, b) => a.localeCompare(b, "pl", { numeric: true }));
  if (!L.length) throw new Error("Nie rozpoznałem numerów sal. Dotknij pokoju przyciskiem „Sala”."); return { t: "Sale na rzucie: " + L.length, list: L.slice(0, 80).map((n) => ({ t: n, k: n, sala: fold(n) })) };
}
function menu(self, act, arg) {
  const c = self._aic; if (!act && self._ai && self._ai.auto && self._ai.ans && !self._ai.ans.run) stop(self); /* pytanie bez wskazania: nastepne tez jest o caly plan */ if (self._ai && self._ai.ans && !self._ai.ans.run) { self._ai.ans = null; self.setState({ tool: "ai" }); } if (c.PL.none) return Q().toast("Najpierw wczytaj plan."); const key = c.PL.p ? c.PL.p.id : "demo" + c.sheet, log = talk.get(key) || []; talk.set(key, log);
  const K = mark(self), S = Q().L.sheet("Zapytaj o plan", c.label, null); S.x.textContent = "Zamknij"; const G3 = el("div", "display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;flex:0 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain"), run = (o) => { S.close(true); start(self, o); }, pill = (k, t, d, n, go, on) => { const b = el("button", `min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:1.5px solid ${on ? VIO : "#DDD3FB"};background:${on ? VIO : "#F6F2FF"};color:${on ? "#fff" : "#14213D"};border-radius:14px;min-height:56px;padding:0 2px;font:700 11.5px/1.2 ${F};cursor:pointer`); b.setAttribute("aria-label", t); b.title = t; b.innerHTML = `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="${on ? "#fff" : VIO}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d.replace(/(\.\d)00(?!\d)/g, "$1").replace(/currentColor/g, on ? "#fff" : VIO)}</svg>`; b.append(el("span", "", n)); b.addEventListener("click", go); G3.append(b); };
  const XL = window.IQ.xl.get(c.PL.site), head = (t) => G3.append(el("div", `grid-column:1/-1;font:800 12px/1.2 ${F};color:#4A5568;padding:3px 2px 0`, t)), P = (d) => `<path d="${d}"/>`;
  head(K ? "Wskazane miejsce" : "Dotknij pokoju lub symbolu");
  pill("sala", "Karta sali: metraż, gniazda, porty, kabel i obwody", P("M4 21V4h11v17M4 21h16M15 8h5v13M11 12.500h.01"), "Sala", () => tool("sala"));
  pill("licz", "Ile gniazd i kabla jest w pokoju", '<circle cx="12" cy="12" r="9"/>' + P("M9 12h.01M15 12h.01M12 7v1.500"), "Gniazda", () => tool("licz"));
  pill("obwody", "Jakie obwody są w pokoju", P("M13 2L5 13.500h6L10 22l9-12h-6.500z"), "Obwody", () => tool("obwody"));
  pill("pokoj", "Powierzchnia pokoju", '<path d="M3 9V3h6M21 15v6h-6"/><text x="12" y="16" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-size="10" font-weight="800" fill="currentColor" stroke="none">m²</text>', "Metraż", () => tool("pokoj"));
  pill("symbol", "Policz takie same symbole", '<rect x="3" y="3" width="7" height="7" rx="1.500"/><rect x="14" y="3" width="7" height="7" rx="1.500"/><rect x="3" y="14" width="7" height="7" rx="1.500"/>' + P("M14 17.500l2.500 2.500L21 15"), "Symbole", () => tool("symbol"));
  pill("co", "Oznaczenia: co znaczy ten symbol lub skrót", '<circle cx="12" cy="12" r="9"/><path d="M9.300 9.500a2.700 2.700 0 1 1 4 2.400c-.9.500-1.300 1-1.300 1.900M12 16.800h.01"/>', "Co to?", () => tool("co"));
  pill("trasa", "Długość trasy kabla", '<circle cx="5" cy="19" r="2.500"/><circle cx="19" cy="5" r="2.500"/>' + P("M7.500 19H15a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h7.500"), "Kabel", () => tool("trasa"));
  pill("punkt", "Wskaż punkt albo obszar", P("M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z"), "Obszar", () => run({ mode: "punkt" }), !!K);
  head("Cały rzut");
  pill("caly", "Ile gniazd jest na całym rzucie i w projekcie", P("M18 5H6l7 7-7 7h12"), "Suma", () => tool("caly"));
  pill("wobw", "Wszystkie obwody na rzucie", P("M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11"), "Lista obw.", () => tool("wobw"));
  pill("sale", "Lista sal na rzucie", '<rect x="3" y="4" width="18" height="16" rx="2"/>' + P("M12 4v16M3 12h9M12 14h9"), "Lista sal", () => tool("sale"));
  pill("znajdz", "Znajdź salę, gniazdo lub napis na planie", '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>', "Szukaj", () => tool("znajdz"));
  head("Pomoc przy robocie");
  pill("rozm", "Rozmieść gniazda przy ścianie", P("M3 20h18M12 4v8M8 8h8") + '<rect x="4" y="15" width="4" height="5"/><rect x="16" y="15" width="4" height="5"/>', "Rozmieść", () => run({ mode: "gniazda" }));
  pill("schem", "Schematy połączeń: łączniki, gniazdo 230 V", P("M3 12h5l8-5M16 12h5") + '<circle cx="8" cy="12" r="1.500"/><circle cx="16" cy="12" r="1.500"/>', "Schematy", () => { S.close(true); Y.open("schod", ""); });
  pill("rj", "Kolejność żył RJ45, układ A i B", '<rect x="4" y="4" width="16" height="16" rx="2"/>' + P("M8 4v6M12 4v6M16 4v6M9 20v-4h6v4"), "RJ45", () => { S.close(true); Y.open("rj45b", ""); });
  pill("xl", XL ? "Lista obwodów z Excela" : "Wczytaj listę obwodów z Excela", '<rect x="4" y="3" width="16" height="18" rx="2.500"/><path d="M4 9h16M4 15h16M10 9v12"/>', "Excel", () => { S.close(true); listOf(self); });
  const chip = K ? el("div", `display:flex;align-items:center;gap:8px;background:#F0ECFF;border:2px solid ${VIO};border-radius:14px;padding:6px 6px 6px 12px;font:800 13px ${F};color:#14213D;flex:none`) : null; let KK = K; if (chip) { const x = el("button", `border:0;border-radius:10px;width:36px;height:34px;background:#fff;color:#14213D;font:800 14px ${F};cursor:pointer`, "✕"); x.setAttribute("aria-label", "Usuń zaznaczenie"); chip.append(el("span", "flex:1", "Pytasz o: " + K.t), x); x.addEventListener("click", () => { KK = null; chip.remove(); stop(self); idle(); }); }
  const PH = "Własne pytanie do AI", L = el("div", "display:flex;flex-direction:column;gap:5px;flex:0 1 auto;min-height:0;max-height:34vh;overflow-y:auto;overscroll-behavior:contain"), I = el("textarea", `flex:1;min-width:0;box-sizing:border-box;height:44px;resize:none;border:1px solid #C9D2E3;border-radius:22px;padding:10px 15px;font:600 16px/1.35 ${F};color:#14213D;background:#fff`), go = el("button", `flex:none;border:0;border-radius:99px;min-height:44px;padding:0 16px;font:800 13px ${F};background:#14213D;color:#fff;cursor:pointer`, "Zapytaj"), R = el("div", "display:flex;gap:8px;flex:none"); I.placeholder = K ? "Np. co to jest?" : PH; I.maxLength = 500; I.setAttribute("aria-label", "Pytanie do AI o plan"); R.append(I, go); L.setAttribute("aria-live", "polite");
  const draw = () => { L.replaceChildren(...log.map((m) => el("div", `flex:none;border-radius:18px;padding:6px 13px;font:600 13px/1.4 ${F};white-space:pre-wrap;overflow-wrap:anywhere;max-width:86%;${m.me ? "background:#D9FDD3;color:#14213D;align-self:flex-end" : "align-self:flex-start;background:" + (m.err ? "#FBE4E6;color:#9B1C26" : "#F0ECFF;color:#14213D")}`, m.t)).flatMap((e, i) => { const h = log[i].hits; if (!h) return [e]; const w = el("div", "display:flex;flex-wrap:wrap;gap:6px;flex:none"); h.forEach((t) => { const b = el("button", `border:2px solid ${VIO};background:#fff;color:#14213D;border-radius:12px;min-height:42px;padding:0 12px;font:800 13px ${F};cursor:pointer`, t.s); b.setAttribute("aria-label", "Pokaż na planie: " + t.s); b.addEventListener("click", () => { S.close(true); fly(self, t); }); w.append(b); }); return [e, w]; })); L.scrollTop = L.scrollHeight; };
  /* menu otwiera sie czyste; wczesniejsze pytania sa pod ikona historii */
  L.style.display = "none"; if (log.length) { const h = el("button", "flex:none;border:0;border-radius:99px;width:40px;height:40px;padding:0;margin-left:auto;margin-right:8px;display:grid;place-items:center;cursor:pointer;background:#E3E8F2;color:#14213D"); h.setAttribute("aria-label", "Historia pytań"); h.title = "Historia pytań"; h.setAttribute("aria-expanded", "false"); h.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.500 12a8.500 8.500 0 1 0 2.600-6.100L3.500 8.500M3.500 4v4.500H8M12 7.500V12l3 2"/></svg>'; h.addEventListener("click", () => { const on = L.style.display === "none"; L.style.display = on ? "flex" : "none"; h.setAttribute("aria-expanded", String(on)); h.style.background = on ? VIO : "#E3E8F2"; h.style.color = on ? "#fff" : "#14213D"; if (on) L.scrollTop = L.scrollHeight; }); S.x.before(h); }
  let find = false; const idle = () => { find = false; go.textContent = "Zapytaj"; I.placeholder = KK ? "Np. co to jest?" : PH; };
  /* menu znika, praca i odpowiedz sa na planie; rozmowa zostaje w menu */
  const say = async (q, act, fn) => {
    const a = { t: "…" }; log.push({ me: true, t: q }, a); if (log.length > 20) log.splice(0, log.length - 20); const N = { run: true, act }, A = KK ? KK.A : { mode: "punkt", sheet: c.sheet, P: [], W: [], D: { S: [], T: [] }, p: mid(c), near: [], busy: false, msg: "", auto: true };
    A.ans = N; self._ai = A; S.close(true); self._live = null; self.setState({ tool: "ai", pend: null, sel: null }); let R;
    try { if (!KK && c.PL.p) { try { A.D = await data(c.PL.p); A.near = near(A, A.p, 3); } catch (e) { console.warn("plan", e); } } const x = await fn(); R = typeof x === "string" ? { t: x } : x; } catch (e) { console.warn("ai plan", e); R = { t: e.message || "Nie udało się.", err: true }; }
    Object.assign(a, { t: R.t, err: R.err, hits: R.hits }); if (self._ai !== A || A.ans !== N) return; if (R.hits && R.hits.length === 1) return fly(self, R.hits[0]); A.ans = { ...R, act }; if (R.fit && R.marks.length) return show(self, A, R.marks); upd(self);
  };
  /* miejsce, ktorego dotyczy pytanie: wskazane albo srodek ekranu */
  const spot = () => { const M = KK && KK.A, B = M && M.B; return { B, p: B ? { x: (B.x0 + B.x1) / 2, y: (B.y0 + B.y1) / 2 } : M ? M.o || M.p : mid(c) }; };
  const DO = {
    pokoj: (q) => say(q || "Jaka jest powierzchnia tego pokoju?", "pokoj", async () => { const x = spot(), v = await roomInfo(self, await data(c.PL.p), x.p, x.B); return { t: roomSay(v), box: v.box, err: !v.many && !v.v && !v.wm }; }),
    licz: (q) => { const x = spot(); say(q || "Ile jest tu gniazd i kabla?", "licz", async () => { /* dotkniety symbol: licze takie same; puste miejsce: caly pokoj */ if (!x.B && !q && c.PL.p.px) { const D = await data(c.PL.p), b = kolor(D, MP(self)).some((z) => x.p.x >= z.x0 && x.p.x <= z.x1 && x.p.y >= z.y0 && x.p.y <= z.y1); if (b) return symbols(self, x.p, c.view.s); } const t = await count(self, x.p, x.B); return { t: t || "Brak gniazd.", btns: t ? ["obwody"] : ["symbol"] }; }); },
    sala: (q, o) => { const x = spot(), n = o && o.sala; say(q || (n ? "Karta sali " + n : "Karta pokoju"), "sala", () => card(self, n, x)); },
    sale: () => { const x = spot(); say("Lista sal", "sale", () => roomList(self, x)); },
    caly: () => say("Ile gniazd jest na całym rzucie?", "caly", async () => ({ ...(await useTool(self, { tool: "policz_gniazda", sala: "" }, null)), marks: undefined, btns: ["obwody", "sale"] })),
    wobw: () => say("Wszystkie obwody", "wobw", () => circuitList(self, null, { x0: -1e4, x1: 1e4, y0: -1e4, y1: 1e4 })),
    symbol: () => { const x = spot(); say("Policz takie symbole", "symbol", () => symbols(self, x.p, c.view.s)); },
    obwody: () => { const x = spot(); say("Pokaż obwody", "obwody", () => circuitList(self, x.p, x.B)); },
    wskaz: (q) => { const x = spot(); say(q, "wskaz", () => point(self, q, x)); },
    obwod: (q, o) => say(q || "Pokaż " + (o.kind === "panel" ? "panel " : "obwód ") + o.k, "obwod", () => circuit(self, o.k, o.kind)),
    co: (q) => { const x = spot(); say(q || "Co znaczy to oznaczenie?", "co", async () => {
      const f = fold(q || ""), wire = WIRE.test(f), s = KK && c.PL.p && c.PL.p.px ? await symHere(self, x) : null, k = (s && s.sch) || (wire && Y.word(f)) || "";
      if (s) { if (wire && k) setTimeout(() => Y.open(k, s.t), 250); return { t: s.t, marks: s.marks, sch: k, btns: k ? ["schemat"] : undefined }; }
      if (wire && k) { setTimeout(() => Y.open(k, ""), 250); return { t: "Schemat: " + Y.label(k), sch: k, btns: ["schemat"] }; }
      const r = await ask(self, q || "Wytłumacz to oznaczenie z rysunku: czym jest symbol i co znaczą kolejne części napisu (np. GPD/2/21-22: szafa GPD, panel 2, porty 21-22; AP WLAN: punkt Wi-Fi). Napis podaj dokładnie jak na rysunku.", KK), t0 = typeof r === "string" ? r : r.t, w = Y.word(fold(t0)), t = /^rj/.test(w) ? t0.replace(/\s*(Przed pracą |Najpierw )?[Ss]prawdź brak napięcia\.?/g, "").trim() || t0 : t0; return { ...(typeof r === "string" ? {} : r), t, sch: w, btns: w ? ["schemat"] : undefined };
    }); },
    znajdz: () => { find = true; go.textContent = "Szukaj"; I.value = ""; I.placeholder = "Co znaleźć? Np. 225 albo GPD/3/15"; I.focus(); }
  };
  /* ikona: z zaznaczeniem odpowiada od razu, bez niego najpierw prosi o dotkniecie planu */
  const tool = (k) => { if (k !== "znajdz") idle(); if (k === "trasa") return run({ mode: k }); if (k === "znajdz") return DO.znajdz(); if (!c.PL.p) return k === "pokoj" ? run({ mode: k }) : Q().toast("To działa na wczytanych planach."); if (["caly", "wobw", "sale"].includes(k)) return DO[k](); if (KK) return DO[k](); if (k === "pokoj") return run({ mode: "metraz" }); run({ mode: "punkt", act: k }); };
  const send = () => {
    const q = I.value.trim(); if (!q) { I.focus(); return; }
    if (find) { idle(); return say("Znajdź: " + q, "znajdz", () => seek(self, q)); }
    { const f = fold(q); if ((KK && (WIRE.test(f) || WHAT.test(f)) && !/obwod|powierzch|metr/.test(f)) || (WIRE.test(f) && Y.word(f))) return DO.co(q); }
    { const n = /^\s*(?:sal\w*|pokoj\w*)?\s*(\d{1,4}[a-z]?)\s*\??\s*$/.exec(fold(q)); if (n && c.PL.p && c.PL.p.px && known(prjOf(c.PL)).has(n[1])) return DO.sala(q, { sala: n[1] }); } /* sam numer sali: karta, bez AI */
    const o = free(q) ? null : parse(q); if (o && c.PL.p && DO[o.mode]) return DO[o.mode](q, o); if (o && o.mode !== "licz") return run(o);
    say(q, "", () => ask(self, q, KK, log.slice(0, -2)));
  };
  go.addEventListener("click", send); I.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
  S.b.style.overflowY = "hidden"; S.b.append(G3, L, ...(chip ? [chip] : []), R, el("div", `font:600 11px/1.35 ${F};color:#4A5568;flex:none`, "Przyciski liczy telefon. Limit AI zużywa własne pytanie oraz „Co to?” i „Metraż”, gdy rysunku nie da się odczytać. AI może się mylić, przed pracą sprawdź brak napięcia. Dla AI pytanie, tekst projektu i wycinek planu trafiają do Cloudflare.")); draw(); if (act && DO[act]) DO[act]("", arg);
}
window.IQ.geo = G;
window.IQ.pai = { data, ui, tap, parse, box, framed, _t: { ask, useTool, free, card, roomList, menu }, rd: (P) => rd(rect(P)) };

// AI na planie: pytania o rzut (serwer worker/index.js) i narzedzia liczone dokladnie z linii PDF (plan-geo.js), a nie zgadywane przez AI.
import * as G from "./plan-geo.js?v=95";
const F = "'Plus Jakarta Sans',sans-serif", K0 = 0.39, Q = () => window.IQ, VIO = "#7C3AED";
const el = (t, css, x) => { const e = document.createElement(t); e.style.cssText = css; if (x != null) e.textContent = x; return e; };
const fx = (v, d = 1) => v.toFixed(d).replace(".", ","), f1 = (v) => v.toFixed(1), fold = (s) => String(s).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const src = (P) => P.map((p, i) => (i ? "L" : "M") + f1(p.x) + " " + f1(p.y)).join("");

/* linie i teksty strony PDF; dwie ostatnie strony w pamieci */
const cache = new Map(); let lib = null;
async function data(p) {
  if (!p || !p.px) return { S: [], T: [] }; if (cache.has(p.id)) return cache.get(p.id);
  const pr = (async () => {
    lib = lib || (await import("./vendor/pdfjs/pdf.min.js")); const P = await (await Q().prj.docOf(p.px.m)).getPage(p.px.n), v = P.getViewport({ scale: 1 }), k = Math.min(1000 / v.width, 560 / v.height), ox = (1000 - v.width * k) / 2, oy = (560 - v.height * k) / 2, t = v.transform, B = [t[0] * k, t[1] * k, t[2] * k, t[3] * k, t[4] * k + ox, t[5] * k + oy];
    const [ops, tc] = [await P.getOperatorList(), await P.getTextContent()], T = [];
    for (const i of tc.items) { if (!i.str || !i.str.trim()) continue; const a = i.transform, w = i.width / 2, l = Math.hypot(a[0], a[1]) || 1, x = a[4] + a[0] / l * w, y = a[5] + a[1] / l * w; T.push({ s: i.str.trim(), x: B[0] * x + B[2] * y + B[4], y: B[1] * x + B[3] * y + B[5] }); }
    return { S: G.lines(ops, lib.OPS, B), T };
  })().catch((e) => { cache.delete(p.id); throw e; });
  cache.set(p.id, pr); while (cache.size > 2) cache.delete(cache.keys().next().value); return pr;
}
/* srodek widocznego kawalka planu */
const mid = (c) => { const W = c.FS ? 844 : 390, H = c.FS ? 390 : 434; return { x: (W / 2 - c.view.x) / c.view.s / K0, y: ((H / 2 - c.view.y) / c.view.s - 115) / K0 }; };
const gn = (n) => n + (n === 1 ? " gniazdo" : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? " gniazda" : " gniazd");
const NAME = { trasa: "Długość trasy", pokoj: "Powierzchnia pokoju", gniazda: "Gniazda przy ścianie", obszar: "Zaznaczony obszar", punkt: "Wskazane miejsce" };

function parse(q) {
  const f = fold(q); if (/\b(ile|jaka|jakie|gdzie|co|czy|dlaczego|ktor\w*)\b.*\?/.test(f) && !/(dlugosc|metr|powierzchn|metraz)/.test(f)) return null;
  if (/gniazd/.test(f) && /(uklad|rozstaw|rozmie|przestaw|przesun|przenies|zmien|co najmniej|przynajmniej|odleg|oddal)/.test(f)) { const m = /(\d+(?:[.,]\d+)?)\s*(cm|m)\b/.exec(f), n = /(\d+)\s*(szt|gniazd|x)/.exec(f); return { mode: "gniazda", min: m ? parseFloat(m[1].replace(",", ".")) / (m[2] === "cm" ? 100 : 1) : 0.8, n: n ? +n[1] : 0 }; }
  if (/(tras|kabl|przewod|kory)/.test(f) && /(dlugosc|oblicz|policz|zmierz|ile metrow)/.test(f)) return { mode: "trasa" };
  if (/(powierzchn|metraz|ile ma m2|m²)/.test(f)) return { mode: "pokoj" };
  return null;
}
/* ---- stan narzedzia: self._ai (nie trafia do zapisu planu) ---- */
const upd = (self) => { try { self.setState({ _r: Date.now() }); } catch {} };
async function start(self, o) {
  const c = self._aic, A = (self._ai = { min: 0.8, n: 0, side: 1, ...o, sheet: c.sheet, P: [], W: [], busy: true, msg: "", hand: !(c.PL.p && c.PL.p.px) }); if (A.min < 0.1 || A.min > 20) A.min = 0.8;
  self.setState({ tool: "ai", pend: null, sel: null });
  try { A.D = await data(c.PL.p); } catch (e) { console.warn("ai plan", e); A.D = { S: [], T: [] }; } if (self._ai !== A) return; A.busy = false; if (!A.D.S.length) A.hand = true;
  if (A.mode === "pokoj" && !A.hand) look(self, A, mid(self._aic)); upd(self);
}
const stop = (self) => { self._ai = null; self.setState({ tool: "pan" }); };
/* pokoj z opisu na rzucie, a gdy go brak, z wykazu pomieszczen w projekcie */
function look(self, A, p) {
  const PL = self._aic.PL, lim = PL.mpu ? 6 / PL.mpu : 60, r = G.room(A.D.T, p, lim); let v = r.v, from = "z opisu na rzucie";
  if (!v && r.no && PL.p && PL.p.px) { const m = Q().prj.all().find((x) => x.id === PL.p.px.m), re = new RegExp("(?:^|\\n)\\s*" + r.no + "\\s[^\\n]*?(\\d{1,4}[.,]\\d{1,2})(?![^\\n]*\\d[.,]\\d)"); if (m) m.pages.forEach((g, i) => { if (!v && g.cats.includes("pom")) { const q = re.exec((m.txt[i] || "").replace(/ \n /g, "\n")); if (q) { v = parseFloat(q[1].replace(",", ".")); from = "z wykazu pomieszczeń"; } } }); }
  A.room = v ? { v, from, no: r.no, name: r.name, at: r.at } : null; A.none = !v; A.no = r.no;
}
const near = (A, p, n) => A.D.T.map((t) => ({ s: t.s, d: Math.hypot(t.x - p.x, t.y - p.y) })).sort((a, b) => a.d - b.d).slice(0, n);
/* rysowanie ramki jednym palcem; dwa palce dalej powiekszaja */
const box = (self) => { const A = self._ai; return !!A && A.mode === "obszar" && !A.B && !A.busy; };
const rect = (P) => { const a = P[0], b = P[P.length - 1], cl = (v, m) => Math.max(0, Math.min(m, v)); return { x0: cl(Math.min(a.x, b.x), 1000), x1: cl(Math.max(a.x, b.x), 1000), y0: cl(Math.min(a.y, b.y), 560), y1: cl(Math.max(a.y, b.y), 560) }; };
const rd = (B) => `M${f1(B.x0)} ${f1(B.y0)}H${f1(B.x1)}V${f1(B.y1)}H${f1(B.x0)}Z`;
function framed(self, P, s) { const A = self._ai, B = rect(P); if ((B.x1 - B.x0) * s * K0 < 14 || (B.y1 - B.y0) * s * K0 < 14) { A.msg = "Ramka jest za mała. Przeciągnij palcem od rogu do rogu."; return upd(self); } A.B = B; A.msg = ""; A.I = G.inside(A.D.T, B); upd(self); }
const size = (B, mpu) => (mpu ? fx((B.x1 - B.x0) * mpu) + " × " + fx((B.y1 - B.y0) * mpu) + " m" : "bez miary");
/* zaznaczenie, ktorego dotyczy pytanie */
const mark = (self) => { const A = self._ai, c = self._aic; if (!A || !c || c.tool !== "ai" || A.sheet !== c.sheet) return null; return A.mode === "obszar" && A.B ? { A, t: "Obszar " + size(A.B, c.PL.mpu) } : A.mode === "punkt" && A.p ? { A, t: "Wskazane miejsce" } : null; };
/* wycinek rysunku dla AI: z PDF ostro, ze zwyklego planu z obrazka na ekranie */
async function crop(self, A) {
  const c = self._aic, p = c.PL.p; if (!p) return ""; const R = c.PL.mpu ? Math.min(40, 3 / c.PL.mpu) : 25, q = A.B || { x0: A.p.x - R, x1: A.p.x + R, y0: A.p.y - R, y1: A.p.y + R }, w = q.x1 - q.x0, h = q.y1 - q.y0, z = 1100 / Math.max(w, h), cv = document.createElement("canvas"); cv.width = Math.max(56, Math.round(w * z)); cv.height = Math.max(56, Math.round(h * z)); const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height);
  if (p.px) { const P = await (await Q().prj.docOf(p.px.m)).getPage(p.px.n), v = P.getViewport({ scale: 1 }), k = Math.min(1000 / v.width, 560 / v.height), ox = (1000 - v.width * k) / 2, oy = (560 - v.height * k) / 2; await P.render({ canvasContext: g, viewport: P.getViewport({ scale: k * z }), transform: [1, 0, 0, 1, (ox - q.x0) * z, (oy - q.y0) * z], background: "#fff" }).promise; }
  else { const im = document.querySelector("#iqOwn img"); if (!im || !im.naturalWidth) return ""; const k = Math.min(1000 / im.naturalWidth, 560 / im.naturalHeight); g.drawImage(im, ((1000 - im.naturalWidth * k) / 2 - q.x0) * z, ((560 - im.naturalHeight * k) / 2 - q.y0) * z, im.naturalWidth * k * z, im.naturalHeight * k * z); }
  if (!A.B) { g.strokeStyle = "#FF0033"; g.lineWidth = 6; g.beginPath(); g.arc(cv.width / 2, cv.height / 2, 46, 0, 7); g.stroke(); }
  const u = cv.toDataURL("image/jpeg", 0.85); cv.width = cv.height = 0; return u;
}
function tap(self, p, s) {
  const A = self._ai, c = self._aic; if (!A || A.busy) return; const tol = 16 / (s * K0), mpu = c.PL.mpu; A.msg = "";
  if (A.mode === "obszar") { if (!A.B) A.msg = "Przeciągnij palcem, żeby narysować ramkę."; return upd(self); }
  if (A.mode === "punkt") { A.p = p; A.near = near(A, p, 3); return upd(self); }
  if (A.mode === "trasa") {
    if (!mpu) { A.msg = "Ten plan nie ma miary. Ustaw ją: Miara → Kalibruj."; return upd(self); }
    if (A.hand) { A.P.push(G.snap(A.D.S, p, tol / 2)); A.r = null; return upd(self); }
    if (A.g && !A.b) { const r = G.between(A.g, A.a, p, tol); if (r) { A.b = p; A.r = r; return upd(self); } }
    const h = G.hit(A.D.S, p, tol); if (!h) { A.msg = "Nie trafiłeś w linię. Powiększ plan i dotknij dokładnie trasy."; return upd(self); }
    if (A.g && !A.b) A.msg = "Ten punkt nie łączy się z poprzednią linią. Pokazuję nową."; else A.b = null;
    A.g = G.net(A.D.S, h, 0.04 / mpu, 0.6 / mpu); A.t = G.total(A.g, 5 / mpu); A.a = p; A.b = null; A.r = null; return upd(self);
  }
  if (A.mode === "pokoj") { if (A.hand) A.P.push(G.snap(A.D.S, p, tol)); else look(self, A, p); return upd(self); }
  if (!mpu) { A.msg = "Ten plan nie ma miary. Ustaw ją: Miara → Kalibruj."; return upd(self); }
  const q = G.snap(A.D.S.filter((x) => G.gray(x[4])), p, tol); if (!A.pend) A.pend = q; else { if (Math.hypot(q.x - A.pend.x, q.y - A.pend.y) * mpu > 0.2) { A.W.push([A.pend, q]); if (!A.n) guess(self, A); } A.pend = null; } upd(self);
}
/* ile gniazd ma ta sala wedlug tabeli w projekcie */
function guess(self, A) { A.n = 6; const PL = self._aic.PL, w = A.W[0], r = G.room(A.D.T, { x: (w[0].x + w[1].x) / 2, y: (w[0].y + w[1].y) / 2 }, 5 / PL.mpu), m = PL.p && PL.p.px && Q().prj.all().find((x) => x.id === PL.p.px.m); if (!m || !r.no) return; const k = m.sockets.filter((s) => String(s.room) === r.no && !/^AP/.test(s.use || "")).length; if (k) { A.n = Math.min(60, k); A.msg = "Według tabeli w projekcie sala " + r.no + " ma " + k + " szt. Sprawdź liczbę."; } }
const place = (A, mpu) => G.sockets(A.W, A.n, A.min, mpu, A.side);
const sq = (o, mpu) => { const a = 0.13 / mpu, h = 0.22 / mpu, p = (u, n) => f1(o.x + o.ux * u + o.nx * n) + " " + f1(o.y + o.uy * u + o.ny * n); return "M" + p(-a, 0) + "L" + p(a, 0) + "L" + p(a, h) + "L" + p(-a, h) + "Z"; };
/* zapis na planie: rysunek i dymek, jak przy recznym rysowaniu (dziala Cofnij) */
function keepIt(self, d, note, at) {
  const c = self._aic, st = { ...(c.strokes || {}) }, id = c.notes.reduce((a, m) => Math.max(a, m.id), 0) + 1; st[c.sheet] = (st[c.sheet] || []).concat([{ c: 4, d }]);
  self._ai = null; self.setState({ strokes: st, notes: c.notes.concat([{ id, sh: c.sheet, x: at.x, y: at.y, text: note }]), openNote: id, hist: c.hist.concat([{ k: "s", sh: c.sheet }, { k: "n", id }]), tool: "pan" }); Q().toast("Zapisano na planie. Możesz to cofnąć.");
}
/* dane dla ekranu */
function ui(self, c) {
  self._aic = c; const on = c.tool === "ai" && self._ai && self._ai.sheet === c.sheet, A = on ? self._ai : null, mpu = c.PL.mpu, o = { aiGo: () => menu(self), aiB: on ? VIO : "linear-gradient(135deg,#7C3AED,#2F6FED)", aiOn: !!A, aiD: "", aiD2: "", aiW: String(4 / (c.view.s * K0)), aiPts: [], aiT: "", aiS: "", aiM: "", aiHasM: false, aiBt: [], aiX: () => stop(self), aiH: "", aiCnt: [], aiSnd: "" };
  if (!A) return o; o.aiH = "✨ " + NAME[A.mode]; const pts = (P) => P.map((p) => ({ left: p.x * K0, top: 115 + p.y * K0 })), b = (t, go, main) => ({ t, go, bg: main ? "#FFC93C" : "#E3E8F2" });
  const reset = () => { Object.assign(A, { P: [], W: [], g: null, t: null, r: null, b: null, pend: null, room: null, none: false, msg: "" }); upd(self); }, hand = b(A.hand ? "Z linii planu" : A.mode === "pokoj" ? "Zmierz po rogach" : "Punkt po punkcie", () => { A.hand = !A.hand; reset(); }), canV = A.D && A.D.S.length;
  if (A.busy) { o.aiT = "Czytam linie z planu…"; return o; }
  if (A.mode === "trasa") {
    if (A.hand) { const d = mpu ? G.along(A.P) * mpu : 0; o.aiD = src(A.P); o.aiPts = pts(A.P); o.aiT = A.P.length < 2 ? "Dotykaj kolejnych punktów trasy." : fx(d) + " m"; o.aiS = A.P.length < 2 ? "" : "Z zapasem 10%: " + fx(d * 1.1) + " m. Bez zejść w pionie."; if (A.P.length) o.aiBt.push(b("Cofnij punkt", () => { A.P.pop(); upd(self); })); if (d) o.aiBt.push(b("Zapisz na planie", () => keepIt(self, src(A.P), "Trasa: " + fx(d) + " m (z zapasem 10%: " + fx(d * 1.1) + " m)", A.P[A.P.length - 1]), true)); }
    else if (!A.g) o.aiT = "Dotknij linii trasy, którą mam zmierzyć.";
    else if (!A.r) { const d = A.t.d * mpu, D = A.t.E.map((e) => { const p = A.g.N[e.a], q = A.g.N[e.b]; return "M" + f1(p.x) + " " + f1(p.y) + "L" + f1(q.x) + " " + f1(q.y); }).join(""); o.aiD = D; o.aiPts = pts([A.a]); o.aiT = "Cała linia z odgałęzieniami: " + fx(d) + " m"; o.aiS = "Dotknij drugiego miejsca na tej linii, a policzę odcinek między punktami."; o.aiBt.push(b("Zapisz na planie", () => keepIt(self, D, "Trasa z odgałęzieniami: " + fx(d) + " m", A.a), true)); }
    else { const d = A.r.d * mpu; o.aiD = src(A.r.p); o.aiPts = pts([A.r.p[0], A.r.p[A.r.p.length - 1]]); o.aiT = "Między punktami: " + fx(d) + " m"; o.aiS = "Z zapasem 10%: " + fx(d * 1.1) + " m. Bez zejść w pionie."; o.aiBt.push(b("Zapisz na planie", () => keepIt(self, src(A.r.p), "Trasa: " + fx(d) + " m (z zapasem 10%: " + fx(d * 1.1) + " m)", A.r.p[A.r.p.length - 1]), true)); }
    if (A.g || A.P.length) o.aiBt.push(b("Od nowa", reset)); if (canV) o.aiBt.push(hand);
  } else if (A.mode === "pokoj") {
    if (A.hand) { const v = A.P.length > 2 && mpu ? G.area(A.P) * mpu * mpu : 0, D = src(A.P) + (A.P.length > 2 ? "Z" : ""); o.aiD = D; o.aiPts = pts(A.P); o.aiT = !mpu ? "Ten plan nie ma miary. Ustaw ją: Miara → Kalibruj." : v ? fx(v, 2) + " m²" : "Dotykaj po kolei rogów pokoju."; o.aiS = v ? "Obwód: " + fx(G.along(A.P.concat([A.P[0]])) * mpu) + " m" : ""; if (A.P.length) o.aiBt.push(b("Cofnij róg", () => { A.P.pop(); upd(self); })); if (v) o.aiBt.push(b("Zapisz na planie", () => keepIt(self, D, "Powierzchnia: " + fx(v, 2) + " m²", { x: A.P.reduce((a, p) => a + p.x, 0) / A.P.length, y: A.P.reduce((a, p) => a + p.y, 0) / A.P.length }), true)); }
    else if (A.room) { const r = A.room; o.aiT = [r.no && "Sala " + r.no, fx(r.v, 2).replace(/0$/, "") + " m²"].filter(Boolean).join(": "); o.aiS = [r.name, r.from].filter(Boolean).join(" · ") + ". Inny pokój: dotknij jego środka."; if (r.at) o.aiPts = pts([r.at]); }
    else { o.aiT = A.no ? "Sala " + A.no + ": nie znalazłem powierzchni." : "Nie widzę tu opisu z powierzchnią."; o.aiS = "Dotknij środka pokoju albo zmierz go po rogach."; }
    if (canV) o.aiBt.push(hand);
  } else if (A.mode === "obszar") {
    if (!A.B) { o.aiT = "Przeciągnij palcem po planie, żeby zaznaczyć obszar."; o.aiS = "Dwoma palcami przesuniesz i powiększysz plan."; }
    else { const B = A.B, I = A.I; o.aiD = rd(B); o.aiT = size(B, mpu) + (mpu ? " · " + fx((B.x1 - B.x0) * (B.y1 - B.y0) * mpu * mpu) + " m²" : ""); o.aiS = I.G.length ? "Oznaczenia w ramce: " + I.G.slice(0, 3).map((q) => q[0].replace(/#/g, "…") + " (" + q[1] + ")").join(", ") : I.T.length ? "Napisów w ramce: " + I.T.length : "Brak napisów w ramce."; o.aiBt.push(b("Zapytaj o ten obszar", () => menu(self), true), b("Zaznacz od nowa", () => { A.B = null; upd(self); })); }
  } else if (A.mode === "punkt") {
    if (!A.p) { o.aiT = "Dotknij miejsca, o które chcesz zapytać."; o.aiS = "Powiększ plan, żeby trafić dokładnie."; }
    else { o.aiPts = pts([A.p]); o.aiT = A.near[0] ? "Najbliżej: " + A.near[0].s : "Miejsce wskazane"; o.aiS = "Inne miejsce: dotknij planu jeszcze raz."; o.aiBt.push(b("Zapytaj o to miejsce", () => menu(self), true)); }
  } else {
    const R = A.W.length ? place(A, mpu) : null; o.aiPts = pts(A.W.flat().concat(A.pend ? [A.pend] : [])); o.aiD = A.W.map(src).join("");
    if (!R) { o.aiT = A.pend ? "Teraz dotknij końca tej ściany." : "Dotknij początku ściany, przy której mają być gniazda."; o.aiS = "Wybierz odcinek bez drzwi i okien. Plan przesuniesz palcem."; }
    else {
      const D = R.out.map((q) => sq(q, mpu)).join(""), k = R.out.length; o.aiD2 = D; o.aiT = gn(k) + (R.gap ? " co " + fx(Math.floor(R.gap * 100) / 100, 2) + " m" : ""); o.aiS = k < A.n ? "Przy odstępie " + Math.round(A.min * 100) + " cm zmieści się tylko " + R.max + ". Dotknij kolejnej ściany (początek i koniec)." : A.pend ? "Teraz dotknij końca kolejnej ściany." : "Kolejną ścianę dodasz, dotykając jej początku i końca.";
      const st = (t, v, dn, up) => ({ t, v, dn: () => { dn(); A.msg = ""; upd(self); }, up: () => { up(); A.msg = ""; upd(self); }, ad: "Mniej: " + t, au: "Więcej: " + t }); o.aiCnt = [st("sztuk", String(A.n), () => { A.n = Math.max(1, A.n - 1); }, () => { A.n = Math.min(60, A.n + 1); }), st("min. odstęp", Math.round(A.min * 100) + " cm", () => { A.min = Math.max(0.1, Math.round(A.min * 10 - 1) / 10); }, () => { A.min = Math.min(20, Math.round(A.min * 10 + 1) / 10); })];
      o.aiBt.push(b("Zapisz na planie", () => keepIt(self, D, "Propozycja: " + gn(k) + (R.gap ? " co " + fx(Math.floor(R.gap * 100) / 100, 2) + " m" : "") + " (min. " + Math.round(A.min * 100) + " cm). Do zatwierdzenia przez projektanta.", R.out[0]), true), b("Druga strona ściany", () => { A.side = -A.side; upd(self); }), b("Od nowa", reset));
    }
  }
  o.aiM = A.msg; o.aiHasM = !!A.msg; return o;
}

/* ---- pytania ---- */
const talk = new Map();
const ERR = { limit: "Dzienny limit AI się skończył. Narzędzia pomiaru działają dalej.", login: "Zaloguj się ponownie, żeby używać AI." };
async function context(self) {
  const c = self._aic, p = c.PL.p, out = { rzut: c.label, budowa: c.PL.site, skala_i_miara: c.PL.mpu ? (c.PL.r && c.PL.r.cal) || "ustawiona" : "brak" }; if (!p || !p.px) return out;
  const D = await data(p), m = mid(c), m0 = Q().prj.all().find((x) => x.id === p.px.m); let n = 0; const T = []; for (const t of D.T.slice().sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))) { if ((n += t.s.length + 3) > 3500) break; T.push(t.s); }
  const lim = c.PL.mpu ? 6 / c.PL.mpu : 60, r = G.room(D.T, m, lim); out.pokoj_na_srodku_ekranu = [r.no, r.name, r.v ? r.v + " m²" : ""].filter(Boolean).join(", "); out.napisy_na_rzucie_od_srodka_ekranu = T.join(" | "); out._m = m0; out._no = r.no; return out;
}
async function ask(self, q, K) {
  const X0 = await context(self), Z = {}, c0 = self._aic; let img = "", W0 = [];
  if (K) { const A = K.A, mpu = c0.PL.mpu; if (A.B) { Z.pytanie_dotyczy = "obszaru zaznaczonego ramką"; Z.wymiary_obszaru = size(A.B, mpu); Z.napisy_w_obszarze = A.I.T.slice(0, 250).join(" | ").slice(0, 4000); if (A.I.G.length) Z.policzone_oznaczenia_w_obszarze = Object.fromEntries(A.I.G.slice(0, 12)); W0 = A.I.T; } else { const N = near(A, A.p, 12); Z.pytanie_dotyczy = "miejsca wskazanego na rzucie (na obrazie czerwone kółko)"; Z.napisy_najblizej_miejsca = N.map((t) => t.s + (mpu ? " (" + fx(t.d * mpu) + " m)" : "")); W0 = N.slice(0, 4).map((t) => t.s); } try { img = await crop(self, A); } catch (e) { console.warn("wycinek", e); } delete X0.napisy_na_rzucie_od_srodka_ekranu; delete X0.pokoj_na_srodku_ekranu; X0._no = (W0.find((t) => /^\d{1,4}[a-zA-Z]?$/.test(t)) || ""); }
  const X = { ...Z, ...X0 }, m = X._m, no = X._no; delete X._m; delete X._no;
  if (m) {
    const W = [...new Set(fold(q).split(/[^a-z0-9_./-]+/).filter((w) => w.length > 3 || /\d/.test(w)))], rooms = [...new Set([no].concat(W.filter((w) => /^\d{1,4}[a-z]?$/.test(w))))].filter(Boolean);
    const so = m.sockets.filter((s) => rooms.includes(fold(s.room)) || W.includes(fold(s.id)) || W0.some((t) => fold(t) === fold(s.id))).slice(0, 40).map((s) => [s.id, "sala " + s.room, s.pd, s.use, s.len + " m"].join(", ")); if (so.length) X.gniazda_z_tabeli = so; else X.gniazd_w_projekcie = m.sockets.length;
    const L = []; m.pages.forEach((g, i) => { if (g.hid || g.p === self._aic.PL.p.px.n) return; (m.txt[i] || "").split(" \n ").forEach((l) => { const k = W.filter((w) => l.includes(w.length > 5 ? w.slice(0, -2) : w)).length; if (k) L.push([k, "str. " + g.p + ": " + l.slice(0, 220)]); }); }); L.sort((a, b) => b[0] - a[0]); let n = 0; X.fragmenty_projektu = L.map((l) => l[1]).filter((l) => (n += l.length) < 3500);
  }
  let r; try { r = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await Q().token()) }, body: JSON.stringify({ q, ctx: X, img: img || undefined }) }); } catch { throw new Error("Brak internetu. Spróbuj ponownie."); }
  const j = await r.json().catch(() => ({})); if (!r.ok || !j.t) throw new Error(ERR[j.err] || "AI teraz nie odpowiada. Spróbuj za chwilę."); return j.t + (K && !j.img ? "\n\n(Tym razem AI widziało tylko napisy, bez obrazu.)" : "");
}
function menu(self) {
  const c = self._aic; if (c.PL.none) return Q().toast("Najpierw wczytaj plan."); const key = c.PL.p ? c.PL.p.id : "demo" + c.sheet, log = talk.get(key) || []; talk.set(key, log);
  const K = mark(self), S = Q().L.sheet("AI do planu", c.label, null); S.x.textContent = "Zamknij"; const G3 = el("div", "display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;flex:none"), run = (o) => { S.close(true); start(self, o); };
  [["trasa", "M4 19l5-8 5 4 6-11M4 19h.01M20 4h.01", "Oblicz długość trasy"], ["pokoj", "M4 4h16v16H4zM4 9h3M4 14h3M9 20v-3M14 20v-3", "Powierzchnia pokoju"], ["gniazda", "M3 20h18M5 20v-7h4v7M15 20v-7h4v7M9 8h6M9 8l2-2M9 8l2 2M15 8l-2-2M15 8l-2 2", "Rozstaw gniazda"]].forEach(([k, d, t]) => { const b = el("button", `border:2px solid #DDD3FB;background:#F6F2FF;color:#14213D;border-radius:16px;min-height:88px;padding:8px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font:800 12.5px/1.2 ${F};text-align:center;cursor:pointer`); b.innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="${VIO}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`; b.append(el("span", "", t)); b.addEventListener("click", () => run({ mode: k })); G3.append(b); });
  const Z = el("div", "display:grid;grid-template-columns:1fr 1fr;gap:8px;flex:none"); [["obszar", "M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4M9 9h6v6H9z", "Zaznacz obszar"], ["punkt", "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", "Wskaż punkt"]].forEach(([k, d, t]) => { const b = el("button", `border:0;border-radius:14px;min-height:48px;background:${K && K.A.mode === k ? VIO : "#E3E8F2"};color:${K && K.A.mode === k ? "#fff" : "#14213D"};display:flex;align-items:center;justify-content:center;gap:8px;font:800 13px ${F};cursor:pointer`); b.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`; b.append(el("span", "", t)); b.addEventListener("click", () => run({ mode: k })); Z.append(b); });
  const chip = K ? el("div", `display:flex;align-items:center;gap:8px;background:#F0ECFF;border:2px solid ${VIO};border-radius:14px;padding:6px 6px 6px 12px;font:800 13px ${F};color:#14213D;flex:none`) : null; let KK = K; if (chip) { const x = el("button", `border:0;border-radius:10px;width:36px;height:34px;background:#fff;color:#14213D;font:800 14px ${F};cursor:pointer`, "✕"); x.setAttribute("aria-label", "Usuń zaznaczenie"); chip.append(el("span", "flex:1", "Pytasz o: " + K.t), x); x.addEventListener("click", () => { KK = null; chip.remove(); stop(self); I.placeholder = PH; }); }
  const PH = "Np. ile gniazd jest w sali 225? Albo: oblicz długość trasy", L = el("div", "display:flex;flex-direction:column;gap:8px"), I = el("textarea", `flex:1;min-width:0;box-sizing:border-box;height:62px;resize:none;border:1px solid #C9D2E3;border-radius:14px;padding:9px 12px;font:600 16px/1.3 ${F};color:#14213D;background:#fff`), go = el("button", `flex:none;border:0;border-radius:14px;min-height:62px;padding:0 16px;font:800 14px ${F};background:#14213D;color:#fff;cursor:pointer`, "Zapytaj"), R = el("div", "display:flex;gap:8px;flex:none"); I.placeholder = K ? "Np. co to jest? Jakie gniazda są tutaj?" : PH; I.maxLength = 500; I.setAttribute("aria-label", "Pytanie do AI o plan"); R.append(I, go); L.setAttribute("aria-live", "polite");
  const draw = () => { L.replaceChildren(...log.map((m) => el("div", `border-radius:14px;padding:9px 12px;font:600 14px/1.45 ${F};white-space:pre-wrap;overflow-wrap:anywhere;color:#14213D;${m.me ? "background:#D9FDD3;align-self:flex-end;max-width:85%" : "background:#F0ECFF;border-left:4px solid " + (m.err ? "#C62F3A" : VIO)}`, m.t))); const l = L.lastElementChild; if (l) l.scrollIntoView({ block: "nearest" }); };
  let busy = false; const send = async () => {
    const q = I.value.trim(); if (!q || busy) { I.focus(); return; } const o = parse(q);
    if (o && o.mode === "pokoj" && KK && KK.A.B && c.PL.mpu) { const B = KK.A.B, u = c.PL.mpu; I.value = ""; log.push({ me: true, t: q }, { t: "Zaznaczony obszar: " + size(B, u) + ", razem " + fx((B.x1 - B.x0) * (B.y1 - B.y0) * u * u, 2) + " m². To powierzchnia samej ramki. Pokój o innym kształcie zmierz narzędziem „Powierzchnia pokoju”." }); return draw(); }
    if (o) return run(o);
    busy = true; go.style.opacity = ".5"; I.value = ""; const a = { t: "Czytam plan i projekt…" }; log.push({ me: true, t: q }, a); draw(); try { a.t = await ask(self, q, KK); } catch (e) { a.t = e.message; a.err = true; } if (log.length > 20) log.splice(0, log.length - 20); busy = false; go.style.opacity = "1"; if (S.b.isConnected) draw();
  };
  go.addEventListener("click", send); I.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
  S.b.append(G3, Z, L, ...(chip ? [chip] : []), R, el("div", `font:600 12px/1.4 ${F};color:#4A5568;flex:none`, "Długości i odstępy liczę dokładnie z linii planu. Na pytania odpowiada AI na podstawie tekstów z projektu i może się mylić. Pytanie, fragment tekstu projektu i wycinek zaznaczonego miejsca trafiają do Cloudflare.")); draw();
}
window.IQ.pai = { ui, tap, parse, box, framed, rd: (P) => rd(rect(P)) };

/* Prawdziwe dane ekranow, ktore wczesniej byly makieta. Listy: localStorage "iqDb". Zgloszenia do ludzi ida czatem, a ekrany (Tablica, Zadania, Wnioski, Kierownik) czytaja je z odebranych wiadomosci po stalym poczatku i numerze. */
const MON = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"], Q = () => window.IQ;
const lj = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "") || d; } catch { return d; } };
const iso = (d = new Date()) => d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
const plus = (n) => iso(new Date(Date.now() + n * 864e5));
const dt = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ""); return m ? +m[3] + " " + MON[+m[2] - 1] + (m[1] === iso().slice(0, 4) ? "" : " " + m[1]) : ""; };
const hm = (d = new Date()) => ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
const me = () => localStorage.getItem("iqName") || "", nr = () => Date.now().toString(36).slice(-5).toUpperCase() + Math.floor(Math.random() * 36).toString(36).toUpperCase();
const redraw = () => { try { Q().redraw(); } catch {} }, toast = (t) => Q().toast(t), uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
const M = (n, q, u, b, l, h) => ({ id: "s" + n, n, q, u, b, l, min: "", d: "", p: "", h: [h] });
const SEED = {
  mat: [M("Kabel YDY 5x16", 120, "m", "Hala Wilanów", "Blaszak", "Garaż → Blaszak · Mateusz P. · 21 gru"), M("Rura HDPE 40 mm", 6, "rolek", "Światłowód Ursynów", "Garaż", "Przyjęto · Jarosław L. · 15 gru"), M("Mufy światłowodowe", 12, "szt.", "Światłowód Ursynów", "Regał 1", "Przyjęto · Piotr W. · 14 gru"), M("Puszki natynkowe", 80, "szt.", "Biurowiec Mokotów", "Regał 2", "Regał 1 → Regał 2 · Kamil K. · 12 gru"), M("Taśma izolacyjna", 30, "szt.", "Ogólne", "Biuro", "Przyjęto · Rafał R. · 10 gru"), M("Peszel 20 mm", 200, "m", "Szkoła", "Blaszak", "Garaż → Blaszak · Mateusz P. · 9 gru"), M("Kabel UTP kat. 6", 300, "m", "Biurowiec Mokotów", "Regał 2", "Przyjęto · Michał M. · 8 gru")],
  tool: [["Spawarka światłowodowa", "Światłowód", "Wypożyczony", "Biurowiec Mokotów", "Piotr W."], ["Reflektometr OTDR", "Pomiary", "W magazynie", "Magazyn", "Nikt"], ["Lokalizator kabli", "Pomiary", "Wypożyczony", "Hala Wilanów", "Mateusz P."], ["Miernik instalacji elektrycznych", "Pomiary", "W serwisie", "Magazyn", "Nikt"]].map((x, i) => ({ id: "s" + i, n: x[0], c: x[1], s: x[2], b: x[3], w: x[4], i: "", pr: "" })),
  car: [["Transit", "Jarosław L.", "84210", "Sprawny", "Auto"], ["Ducato", "Mateusz P.", "121540", "Sprawny", "AutoRenault"], ["Granatowy", "Parking", "98030", "Usterka", "AutoIveco"], ["Dokker 2", "Jakub D.", "56780", "Sprawny", "AutoDacia"], ["Srebrny", "Parking", "", "Sprawny", "AutoSrebrny"], ["Opel", "Parking", "", "Sprawny", "AutoOpel"], ["Connect", "Parking", "", "Sprawny", "AutoConnect"]].map((x, i) => ({ id: "s" + i, m: x[0], r: "", k: x[1], km: x[2], s: x[3], page: x[4], pr: "", oc: "" })),
  doc: [], task: [], leave: [], ann: [], hist: [], person: []
};
const all = () => lj("iqDb", {}), list = (k) => all()[k] || SEED[k].map((x) => ({ ...x }));
const save = (k, L) => { const A = all(); A[k] = L; try { localStorage.setItem("iqDb", JSON.stringify(A)); return true; } catch { toast("Brak miejsca w pamięci telefonu. Nie zapisano."); return false; } };
const get = (k, id) => list(k).find((x) => x.id === id);
const put = (k, r) => { const L = list(k), i = L.findIndex((x) => x.id === r.id); if (i >= 0) { L[i] = { ...L[i], ...r }; r = L[i]; } else { r = { id: uid(), ...r }; if (!r.id) r.id = uid(); L.unshift(r); } return save(k, L) ? r : null; };
const del = (k, id) => save(k, list(k).filter((x) => x.id !== id));
const cur = (k, id) => { const K = "iqCur:" + k; if (id !== undefined) { try { sessionStorage.setItem(K, id); } catch {} return; } const v = sessionStorage.getItem(K); return get(k, v) || null; };
const go = (h) => { location.hash = h + ".dc.html"; }, openE = (k, id, h) => () => { cur(k, id); go(h); };

/* ---------- wysylanie do ludzi ---------- */
const on = () => Q().chat.status() === "online";
const site = () => Q().st().site, group = (s) => (Q().people().g.includes(s) ? "G:" + s : "");
const boss = () => { const T = Q().L.targets("Kierownik budowy", site()).filter((t) => t !== me()); return T.length ? T : me() === "Kierownik" ? [] : ["Kierownik"]; };
const post = (T, text, img) => { T = [...new Set(T)].filter((t) => t && t !== me()); T.forEach((t) => Q().chat.send(t, { text: text.slice(0, 1000), img })); return T; };
const names = (T) => T.map((t) => (t.startsWith("G:") ? "czat " + t.slice(2) : t)).join(", ");
const sentT = (T) => (!T.length ? "Zapisano, ale nie ma do kogo wysłać." : on() ? "Wysłano: " + names(T).replace(/\.$/, "") + "." : "Brak połączenia z czatem. Wiadomość może nie dojść, zadzwoń.");
/* wszystkie wiadomosci z telefonu: [klucz, wiadomosc] */
const msgs = () => { const C = lj("iqChat", {}), R = []; for (const k in C) (C[k] || []).forEach((m) => { if (m && m.text) R.push([k, m]); }); return R; };
const when = (ts) => { if (!ts) return ""; const d = new Date(ts), i = iso(d); return (i === iso() ? "dziś" : i === plus(-1) ? "wczoraj" : dt(i)) + ", " + hm(d); };

/* ---------- magazyn ---------- */
const PLACES = () => [...new Set(["Garaż", "Blaszak", "Biuro", "Regał 1", "Regał 2"].concat(list("mat").map((x) => x.l).filter(Boolean)))];
const qn = (v) => { const n = parseFloat(String(v || "").replace(",", ".")); return isFinite(n) ? n : 0; }, qt = (v) => String(v).replace(".", ",");
const low = (x) => qn(x.min) > 0 && qn(x.q) < qn(x.min);
const chips = (A, now, set) => A.map((a) => { const [k, n] = Array.isArray(a) ? a : [a, a], s = Array.isArray(now) ? now.includes(k) : now === k; return { label: n, on: String(s), bg: s ? "#14213D" : "#fff", fg: s ? "#fff" : "#14213D", go: () => set(k) }; });
function magazyn() {
  const Z = Q().zakupy().filter((x) => x.st === "mag"), L = list("mat"), lo = L.filter(low);
  return { hasZ: Z.length > 0, nZ: Z.length, zl: Z, hasLow: lo.length > 0, lowT: lo.length + (lo.length === 1 ? " materiał poniżej minimum" : " materiały poniżej minimum"), lowS: lo.map((x) => x.n).join(", "), places: JSON.stringify([["Miejsce", "Miejsce"]].concat(PLACES().map((p) => [p, p]))),
    rows: L.map((x) => ({ n: x.n + " · " + qt(x.q) + " " + x.u, b: x.b || "Ogólne", l: x.l || "bez miejsca", h: (x.h || [])[0] || "", pc: low(x) ? "#C62F3A" : "#2F6FED", ed: openE("mat", x.id, "EdytujMaterial"), mv: openE("mat", x.id, "PrzelozTowar") })) };
}
const stamp = (t) => t + " · " + (me() || "Ja") + " · " + dt(iso());
function przyjmij(self) {
  const s = self.state, L = list("mat"), o = { err: s.err || "", hasErr: !!s.err, n: s.n || "", q: s.q || "", b: s.b || "Ogólne", op: s.op || "" }, set = (k) => (v) => self.setState({ [k]: v, err: "" });
  o.sN = (e) => { s.n = e.target.value; }; o.sQ = (e) => { s.q = e.target.value; }; o.sO = (e) => { s.op = e.target.value; }; o.sB = (e) => set("b")(e.target.value); o.bN = () => self.setState({ err: "" });
  const hit = L.filter((x) => s.n && x.n.toLowerCase().includes(s.n.toLowerCase())).slice(0, 5); o.hits = hit.map((x) => ({ label: x.n, bg: "#EAF1FF", fg: "#14213D", go: () => self.setState({ n: x.n, u: x.u, l: s.l || x.l, b: x.b || "Ogólne", err: "" }) })); o.hasHits = hit.length > 0 && !hit.some((x) => x.n.toLowerCase() === (s.n || "").trim().toLowerCase());
  o.us = Q().L.pen("jedn", chips(Q().L.names("jedn"), s.u || Q().L.first("jedn", "szt."), set("u"))); const P = PLACES(), l = s.l || P[0]; o.ls = chips(P.concat([["*", "Inne"]]), l, set("l")); o.isO = l === "*";
  o.save = () => { const n = (s.n || "").trim().replace(/\s+/g, " "), q = qn(s.q), pl = l === "*" ? (s.op || "").trim() : l; if (!n) return set("err")("Wpisz nazwę towaru."); if (q <= 0) return set("err")("Wpisz ilość większą od zera."); if (!pl) return set("err")("Wpisz, gdzie leży towar.");
    const x = L.find((y) => y.n.toLowerCase() === n.toLowerCase() && y.l === pl && (y.b || "Ogólne") === o.b), h = stamp("Przyjęto " + qt(q)); if (put("mat", x ? { id: x.id, q: Math.round((qn(x.q) + q) * 100) / 100, h: [h].concat(x.h || []).slice(0, 12) } : { n, q, u: s.u || Q().L.first("jedn", "szt."), b: o.b, l: pl, min: "", d: "", p: "", h: [h] })) { toast(x ? "Dopisano do stanu: " + n : "Przyjęto: " + n); go("Magazyn"); } };
  return o;
}
function przeloz(self) {
  const s = self.state, x = cur("mat") || list("mat")[0], o = { none: !x, has: !!x }; if (!x) return o; const P = PLACES().filter((p) => p !== x.l), l = s.l || "", set = (k) => (v) => self.setState({ [k]: v, err: "" });
  Object.assign(o, { n: x.n, st: qt(x.q) + " " + x.u + " · " + (x.b || "Ogólne"), now: x.l || "bez miejsca", q: s.q === undefined ? qt(x.q) : s.q, op: s.op || "", err: s.err || "", hasErr: !!s.err, isO: l === "*", ls: chips(P.concat([["*", "Inne"]]), l, set("l")), h: (x.h || []).map((t) => ({ t })), sQ: (e) => { s.q = e.target.value; }, sO: (e) => { s.op = e.target.value; } });
  o.save = () => { const to = l === "*" ? (s.op || "").trim() : l, q = qn(o.q), a = qn(x.q); if (!to) return set("err")("Wybierz nowe miejsce."); if (q <= 0 || q > a) return set("err")("Ilość musi być od 1 do " + qt(a) + "."); const h = stamp((x.l || "?") + " → " + to), L = list("mat"), y = L.find((z) => z.id !== x.id && z.n === x.n && z.l === to && (z.b || "") === (x.b || "") && z.u === x.u), i = L.findIndex((z) => z.id === x.id), r2 = (v) => Math.round(v * 100) / 100;
    if (y) { y.q = r2(qn(y.q) + q); y.h = [h].concat(y.h || []); } else if (q < a) L.splice(i + 1, 0, { ...x, id: uid(), q, l: to, h: [h] }); if (q >= a) { if (y) L.splice(i, 1); else L[i] = { ...x, l: to, h: [h].concat(x.h || []).slice(0, 12) }; } else L[i] = { ...x, q: r2(a - q), h: [stamp("Wydano " + qt(q) + " → " + to)].concat(x.h || []).slice(0, 12) };
    if (save("mat", L)) { toast("Przełożono: " + x.n + " → " + to); go("Magazyn"); } };
  return o;
}

/* ---------- narzedzia, flota ---------- */
const PC = { Wypożyczony: "po", "Na budowie": "po", "W serwisie": "pr", Usterka: "pr" }, AV = ["blue", "purple", "green", "red"], ini = (n) => String(n).split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
const sprzet = () => ({ rows: list("tool").map((x, i) => ({ n: x.n, i: ini(x.n), c: "av " + AV[i % 4], s: [x.b, x.w && x.w !== "Nikt" ? "ma " + x.w : "", x.i, x.pr ? "przegląd do " + (dt(x.pr) || x.pr) : ""].filter(Boolean).join(" · "), st: x.s, p: "pill " + (PC[x.s] || "pg"), go: openE("tool", x.id, "EdytujSprzet") })) });
const flota = () => ({ rows: list("car").map((x, i) => { const d = x.pr ? Math.round((Date.parse(x.pr) - Date.now()) / 864e5) : 999, soon = d <= 30; return { n: x.m + (x.r ? " · " + x.r : ""), i: ini(x.m), c: "av " + AV[i % 4], s: (x.k || "Parking") + " · " + (x.km ? String(x.km).replace(/\B(?=(\d{3})+$)/g, " ") + " km" : "przebieg do uzupełnienia"), st: x.s !== "Sprawny" ? x.s : d < 0 ? "Po przeglądzie" : soon ? "Przegląd " + d + " dni" : "Sprawny", p: "pill " + (x.s !== "Sprawny" || d < 0 ? "pr" : soon ? "po" : "pg"), go: () => { cur("car", x.id); go(x.page || "EdytujPojazd"); } }; }) });
function wydaj(self) {
  const s = self.state, L = list("tool"), x = L.find((t) => t.id === s.sel), o = { tools: L.map((t) => ({ n: t.n, s: t.s + (t.w && t.w !== "Nikt" ? " · " + t.w : ""), bg: s.sel === t.id ? "#FFF8DC" : "#fff", go: () => self.setState({ sel: t.id, msg: "" }) })), hasX: !!x, msg: s.msg || "", hasMsg: !!s.msg, xN: x ? x.n : "", xS: x ? x.s + (x.w && x.w !== "Nikt" ? " · " + x.w : "") : "" };
  const out = x && x.w && x.w !== "Nikt"; o.canAct = !!x && x.s !== "W serwisie"; o.actTxt = out ? "Zwróć do magazynu" : "Wypożycz na mnie (" + (me() || "Ja") + ")";
  o.act = () => { if (!o.canAct) return; put("tool", out ? { id: x.id, w: "Nikt", s: "W magazynie", b: "Magazyn" } : { id: x.id, w: me() || "Ja", s: "Wypożyczony", b: site() }); self.setState({ msg: x.n + (out ? ": zwrócono do magazynu" : ": wypożyczono na " + (me() || "Ja") + ", " + site()) }); }; return o;
}

/* ---------- dokumenty ---------- */
function dokumenty() { return { rows: list("doc").map((x) => ({ n: x.n, ex: (x.fn || "").split(".").pop().slice(0, 4).toUpperCase() || "—", bg: /\.(jpe?g|png|webp|heic)$/i.test(x.fn || "") ? "#2F6FED" : "#C62F3A", s: x.b + " · " + dt(x.d), w: x.by + " · " + x.t + (x.w && x.w !== "Cała ekipa" ? " · " + x.w : ""), kind: /\.(jpe?g|png|webp|heic)$/i.test(x.fn || "") ? "jpg" : "pdf", open: () => { if (!x.file) return toast("Ten wpis nie ma pliku."); Q().files.open(x.file, x.fn); }, del: () => { if (confirm("Usunąć dokument „" + x.n + "” z telefonu?")) { del("doc", x.id); if (x.file) Q().files.del(x.file); redraw(); } } })) }; }
async function addDoc(v, f) { let file = ""; if (f) { file = "d" + uid(); try { await Q().files.put(file, f); } catch { return { err: "Nie udało się zapisać pliku. Może brakować miejsca." }; } } if (!put("doc", { n: v.n.trim(), t: v.t, b: v.b, w: v.w, d: iso(), by: me() || "Ja", file, fn: f ? f.name : "" })) return { err: "Nie zapisano." };
  let m = "Zapisano w telefonie."; if (v.no) { const G = v.b === "Cała firma" ? "G:Cała firma" : group(v.b); if (v.w !== "Cała ekipa") m += " Dokument nie jest dla całej ekipy, więc nic nie poszło na czat."; else m += " " + (G ? sentT(post([G], "📄 Nowy dokument: " + v.n.trim() + " · " + v.t + (f && /^image/.test(f.type) ? "" : "\nPlik jest na telefonie: " + (me() || "")))) : "Ta budowa nie ma czatu, więc nikt nie dostał wiadomości."); } return { m }; }

/* ---------- nieobecnosci ---------- */
const span = (a, b) => (a === b || !b ? dt(a) : dt(a) + " – " + dt(b)), ndays = (a, b) => { let n = 0; for (let d = new Date(a + "T12:00"); iso(d) <= b; d.setDate(d.getDate() + 1)) if (d.getDay() % 6) n++; return n; };
function urlop(self) {
  const s = self.state, o = { a: s.a || plus(1), b: s.b || s.a || plus(1), nt: s.nt || "", err: s.err || "", hasErr: !!s.err }; o.sA = (e) => self.setState({ a: e.target.value, b: s.b && s.b >= e.target.value ? s.b : e.target.value, err: "" }); o.sB = (e) => self.setState({ b: e.target.value, err: "" }); o.sN = (e) => { s.nt = e.target.value; };
  const n = o.b >= o.a ? ndays(o.a, o.b) : 0; o.days = o.b < o.a ? "Popraw daty" : n + (n === 1 ? " dzień roboczy" : n > 1 && n < 5 ? " dni robocze" : " dni roboczych"); const B = boss(); o.who = "Wniosek dostanie: " + (names(B) || "nikt") + ". Odpowiedź przyjdzie na czat i do „Moje wnioski”.";
  o.save = () => { if (o.b < o.a) return self.setState({ err: "„Do” jest wcześniej niż „Od”." }); const id = "W" + nr(), T = post(B, "📋 Wniosek urlopowy nr " + id + "\n" + span(o.a, o.b) + " (" + o.days + ")" + ((s.nt || "").trim() ? "\nUwagi: " + s.nt.trim() : "")); put("leave", { id, k: "urlop", a: o.a, b: o.b, nt: (s.nt || "").trim(), ts: Date.now(), to: T }); self.state = {}; toast(sentT(T)); go("Wnioski"); }; return o;
}
function spoznienie(self) {
  const s = self.state, no = !!s.no, H = ["7:30", "8:00", "8:30", "9:00", "10:00"], h = s.h || "8:00", st = site(), T = Q().L.targets("Kierownik i ekipa z budowy", st).filter((t) => t !== me()), o = { late: !no, nt: s.nt || "", sN: (e) => { s.nt = e.target.value; }, bN: () => redraw(), c1: no ? "sg" : "sg on", c2: no ? "sg on" : "sg", g1: (e) => { e.preventDefault(); self.setState({ no: 0 }); }, g2: (e) => { e.preventDefault(); self.setState({ no: 1 }); }, hs: chips(H, h, (v) => self.setState({ h: v })) };
  o.txt = (me() || "Ja") + (no ? " nie będzie dziś w pracy" : " spóźni się, będzie około " + h); o.sub = st + " · dostaną: " + (names(T) || "nikt"); o.save = () => { const nt = (s.nt || "").trim(), X = post(T, (no ? "🚫 Nieobecność dziś" : "⏰ Spóźnienie") + "\n" + o.txt + (nt ? "\nPowód: " + nt : "")); put("leave", { id: "S" + nr(), k: no ? "brak" : "sp", a: iso(), b: iso(), nt: (no ? "" : "będę około " + h) + (nt ? (no ? "" : " · ") + nt : ""), ts: Date.now(), to: X }); self.state = {}; toast(sentT(X)); go("Tablica"); }; return o;
}
function l4(self) {
  const s = self.state, w = !!s.w, st = site(), B = boss(), G = group(st), o = { ill: !w, acc: w, c1: w ? "sg" : "sg on", c2: w ? "sg on" : "sg", g1: (e) => { e.preventDefault(); self.setState({ w: 0, err: "" }); }, g2: (e) => { e.preventDefault(); self.setState({ w: 1, err: "" }); }, a: s.a || iso(), b: s.b || "", sA: (e) => self.setState({ a: e.target.value }), sB: (e) => self.setState({ b: e.target.value }), nt: s.nt || "", sN: (e) => { s.nt = e.target.value; }, err: s.err || "", hasErr: !!s.err, lab: w ? "Co się stało, komu i gdzie?" : "Uwagi (opcjonalnie)", ph: w ? "Np. Upadek z drabiny, hala A, boli ręka" : "Np. zwolnienie wyślę jutro" };
  o.who = w ? "Od razu dostanie: " + (names(B) || "nikt") + "." : "Szczegóły dostanie: " + (names(B) || "nikt") + ". " + (G ? "Na czacie budowy będzie tylko to, że Cię nie będzie, bez powodu." : "");
  o.btn = w ? "Zgłoś wypadek" : "Wyślij informację"; o.save = () => { const nt = (s.nt || "").trim(); if (w && !nt) return self.setState({ err: "Napisz krótko, co się stało." }); if (!w && o.b && o.b < o.a) return self.setState({ err: "Powrót jest wcześniej niż początek." });
    let T; if (w) T = post(B, "🚨 WYPADEK na budowie " + st + "\n" + nt + "\nZgłosił: " + me() + ", " + hm()); else { T = post(B, "🤒 L4 od " + dt(o.a) + (o.b ? ", powrót " + dt(o.b) : ", powrót nieznany") + (nt ? "\nUwagi: " + nt : "")); if (G) T = T.concat(post([G], "🚫 " + me() + " nie będzie w pracy od " + dt(o.a) + (o.b ? " do " + dt(o.b) : "") + ".")); }
    put("leave", { id: "L" + nr(), k: w ? "wyp" : "l4", a: w ? iso() : o.a, b: o.b, nt, ts: Date.now(), to: T }); self.state = {}; const t = sentT(T); toast(w ? t + (on() ? " Zadzwoń też do kierownika." : "") : t); go("Wnioski"); }; return o;
}
const LK = { urlop: "Urlop", sp: "Spóźnienie", brak: "Nieobecność", l4: "L4", wyp: "Wypadek" };
function reply(id) { let r = null; msgs().forEach(([k, m]) => { if (!m.me && m.text.includes("nr " + id)) { const x = /^✅ Urlop zatwierdzony/.test(m.text) ? "ok" : /^↩️ Urlop, inny termin/.test(m.text) ? "alt" : ""; if (x && (!r || m.ts > r.ts)) r = { x, ts: m.ts, by: m.who || k, t: m.text.split("\n").slice(1).join(" ") }; } }); return r; }
const wnioski = () => { const L = list("leave"); return { none: !L.length, rows: L.map((x) => { const r = x.k === "urlop" ? reply(x.id) : null, st = x.k !== "urlop" ? (x.to && x.to.length ? "Wysłano" : "Zapisano") : !r ? "Czeka" : r.x === "ok" ? "Zatwierdzony" : "Inny termin"; return { t: LK[x.k] + " · " + span(x.a, x.b), s: x.nt || "", w: x.to && x.to.length ? "Do: " + names(x.to) + " · " + when(x.ts) : when(x.ts), r: r ? r.by + ": " + (r.x === "ok" ? "zatwierdzono" : r.t || "inny termin") + " · " + when(r.ts) : "", st, p: "pill " + (st === "Zatwierdzony" || st === "Wysłano" ? "pg" : "po"), col: st === "Zatwierdzony" ? "#12805A" : x.k === "wyp" ? "#C62F3A" : "#C2410C", del: () => { if (confirm("Usunąć wpis z listy? Wysłana wiadomość zostanie na czacie.")) { del("leave", x.id); redraw(); } } }; }) }; };
/* wnioski innych osob, ktore przyszly na ten telefon */
function kierownik(self) {
  const s = self.state, D = lj("iqLeaveDone", {}), R = [], I = []; msgs().forEach(([k, m]) => { if (m.me || k.startsWith("G:")) return; const a = /^📋 Wniosek urlopowy nr (\w+)\n([^\n]+)(?:\n([\s\S]*))?/.exec(m.text); if (a) R.push({ id: a[1], who: k, d: a[2], nt: a[3] || "", ts: m.ts }); else if (/^(🚨|🤒|⏰|🚫)/.test(m.text)) I.push({ who: k, t: m.text, ts: m.ts }); });
  const act = (x, k, t) => () => { let alt = ""; if (k === "alt") { alt = prompt("Napisz, jaki termin pasuje:", "") || ""; if (!alt.trim()) return; } post([x.who], (k === "ok" ? "✅ Urlop zatwierdzony nr " + x.id + "\n" + x.d : "↩️ Urlop, inny termin nr " + x.id + "\n" + alt.trim())); D[x.id] = k; try { localStorage.setItem("iqLeaveDone", JSON.stringify(D)); } catch {} toast(sentT([x.who])); redraw(); };
  R.sort((a, b) => b.ts - a.ts); I.sort((a, b) => b.ts - a.ts); const W = R.filter((x) => !D[x.id]);
  return { title: W.length ? "Wnioski do decyzji: " + W.length : "Brak wniosków do decyzji", rows: R.slice(0, 30).map((x) => ({ i: ini(x.who), n: x.who, d: x.d, nt: x.nt, w: when(x.ts), wait: !D[x.id], done: !!D[x.id], dt: D[x.id] === "ok" ? "✓ Zatwierdzono" : "↩ Zaproponowano inny termin", ok: act(x, "ok"), alt: act(x, "alt") })), none: !R.length, info: I.slice(0, 12).map((x) => ({ t: x.t, w: x.who + " · " + when(x.ts), col: /^🚨/.test(x.t) ? "#C62F3A" : "#C2410C" })), hasI: I.length > 0 };
}

/* ---------- zadania ---------- */
function noweZadanie(self) {
  const s = self.state, P = Q().people().p, W = s.w || [], o = { t: s.t || "", sT: (e) => { s.t = e.target.value; }, b: s.b || site(), sB: (e) => self.setState({ b: e.target.value }), a: s.a || iso(), sA: (e) => self.setState({ a: e.target.value }), h: s.h || "07:00", sH: (e) => { s.h = e.target.value; }, d: s.d || "", sD: (e) => self.setState({ d: e.target.value }), nt: s.nt || "", sN: (e) => { s.nt = e.target.value; }, err: s.err || "", hasErr: !!s.err };
  o.ps = chips(P.map((n) => [n, n === me() ? "Ja" : n]), W, (n) => self.setState({ w: W.includes(n) ? W.filter((x) => x !== n) : W.concat([n]), err: "" }));
  o.save = () => { const t = (s.t || "").trim(); if (!t) return self.setState({ err: "Wpisz, co jest do zrobienia." }); if (!W.length) return self.setState({ err: "Wybierz, kto to zrobi." }); if (o.d && o.d < o.a) return self.setState({ err: "Termin jest przed startem." }); const id = "Z" + nr(), nt = (s.nt || "").trim(), T = post(W, "🛠 Nowe zadanie nr " + id + "\n" + t + "\n" + o.b + " · " + dt(o.a) + ", " + o.h + (o.d ? " · termin " + dt(o.d) : "") + (nt ? "\nPotrzebne: " + nt : "")); put("task", { id, t, b: o.b, a: o.a, h: o.h, d: o.d, w: W, nt, by: me(), ts: Date.now() }); self.state = {}; toast(T.length ? sentT(T) : "Zadanie zapisane."); go("Zadania"); }; return o;
}
function tasks() {
  const X = lj("iqTaskDone", {}), L = list("task").map((x) => ({ ...x, mine: true })), got = new Set(L.map((x) => x.id));
  msgs().forEach(([k, m]) => { const a = /^🛠 Nowe zadanie nr (\w+)\n([^\n]+)\n([^\n]+)(?:\n([\s\S]*))?/.exec(m.text); if (a && !m.me && !k.startsWith("G:") && !got.has(a[1])) { got.add(a[1]); L.push({ id: a[1], t: a[2], line: a[3], nt: (a[4] || "").replace(/^Potrzebne: /, ""), by: k, w: [me()], ts: m.ts }); } const d = /^✅ Zrobione: zadanie nr (\w+)/.exec(m.text); if (d && !m.me) { const z = L.find((y) => y.id === d[1]); if (z) (z.ok = z.ok || []).push(k); } });
  return L.filter((x) => !(X[x.id] === "x")).sort((a, b) => b.ts - a.ts).map((x) => ({ ...x, line: x.line || x.b + " · " + dt(x.a) + ", " + x.h + (x.d ? " · termin " + dt(x.d) : ""), forMe: x.w.includes(me()), done: !!X[x.id] || (!x.w.includes(me()) && (x.ok || []).length >= x.w.length) }));
}
const setTask = (id, v) => { const X = lj("iqTaskDone", {}); if (v) X[id] = v; else delete X[id]; localStorage.setItem("iqTaskDone", JSON.stringify(X)); };
function zadania() {
  const L = tasks(), A = L.filter((x) => x.forMe), n = A.filter((x) => x.done).length;
  const row = (x) => ({ t: x.t, s: x.line, nt: x.nt || "", w: x.forMe ? (x.by && x.by !== me() ? "Od: " + x.by : "Moje") : "Robi: " + x.w.join(", ") + ((x.ok || []).length ? " · zrobione: " + x.ok.join(", ") : ""), ck: x.done ? "✓" : "", bg: x.done ? "#12805A" : "#fff", bd: x.done ? "#12805A" : "#C9D2E3", dec: x.done ? "line-through" : "none", tog: () => { if (!x.forMe) return toast("To zadanie robi: " + x.w.join(", ")); setTask(x.id, x.done ? "" : String(Date.now())); if (!x.done && x.by && x.by !== me()) { post([x.by], "✅ Zrobione: zadanie nr " + x.id + "\n" + x.t); toast("Zrobione. " + sentT([x.by])); } redraw(); }, del: () => { if (confirm("Usunąć zadanie z listy?")) { if (x.mine) del("task", x.id); setTask(x.id, "x"); redraw(); } } });
  return { rows: A.map(row), oth: L.filter((x) => !x.forMe).map(row), hasO: L.some((x) => !x.forMe), none: !A.length, prog: A.length ? n + " z " + A.length + " zadań" : "Brak zadań", pct: A.length ? Math.round(n * 100 / A.length) : 0 };
}

/* ---------- ogloszenia ---------- */
const IK = { Zwykłe: "📣", Ważne: "📣❗", Pilne: "📣🔴" };
function ogloszenie(v) { const G = v.d === "Cała firma" ? "G:Cała firma" : group(v.d); if (!G) return { err: "Ta budowa nie ma czatu. Wybierz „Cała firma”." }; const id = "O" + nr(); const T = post([G], IK[v.i] + " Ogłoszenie nr " + id + (v.pin ? " 📌" : "") + (v.ok ? " · potwierdź" : "") + "\n" + v.n.trim() + ((v.tx || "").trim() ? "\n" + v.tx.trim() : "")); return { m: sentT(T) + " Jest też na Tablicy." }; }
function anns() { const R = []; msgs().forEach(([k, m]) => { const a = /^📣(❗|🔴)? Ogłoszenie nr (\w+)( 📌)?( · potwierdź)?\n([^\n]+)(?:\n([\s\S]*))?/.exec(m.text); if (a && k.startsWith("G:") && !R.some((x) => x.id === a[2])) R.push({ id: a[2], lv: a[1] || "", pin: !!a[3], ok: !!a[4], t: a[5], tx: a[6] || "", g: k.slice(2), by: m.me ? me() : m.who, mine: !!m.me, ts: m.ts }); }); return R.sort((a, b) => b.pin - a.pin || b.ts - a.ts); }
const acks = (id) => { const S = new Set(); msgs().forEach(([k, m]) => { if (!m.me && !k.startsWith("G:") && m.text.startsWith("👍 Przeczytałem ogłoszenie nr " + id)) S.add(k); }); return [...S]; };
function tablica() {
  const X = lj("iqAnn", {}), A = anns().filter((x) => X[x.id] !== "x" && (x.pin || Date.now() - x.ts < 14 * 864e5)).slice(0, 20), set = (id, v) => { const Y = lj("iqAnn", {}); Y[id] = v; localStorage.setItem("iqAnn", JSON.stringify(Y)); redraw(); };
  return { rin: remIn(), oglE: !A.length, ogl: A.map((x) => { const n = x.mine && x.ok ? acks(x.id) : [], d = X[x.id] === "1"; return { t: x.t, tx: x.tx, hasTx: !!x.tx, w: (x.pin ? "📌 " : "") + x.g + " · " + x.by + " · " + when(x.ts), lv: x.lv === "🔴" ? "Pilne" : x.lv ? "Ważne" : "Ogłoszenie", col: x.lv === "🔴" ? "#C62F3A" : x.lv ? "#C2410C" : "#2F6FED", need: x.ok && !x.mine, bt: d ? "Potwierdzone ✓" : "Przeczytałem", bb: d ? "#E7F6EF" : "#FFC93C", bf: d ? "#0B5F43" : "#14213D", ack: (e) => { e.stopPropagation(); if (d) return; post([x.by], "👍 Przeczytałem ogłoszenie nr " + x.id + "\n" + x.t); set(x.id, "1"); }, own: x.mine && x.ok, rd: n.length ? "Przeczytali: " + n.join(", ") : "Nikt jeszcze nie potwierdził", del: (e) => { e.stopPropagation(); if (confirm("Schować to ogłoszenie na swojej Tablicy?")) set(x.id, "x"); } }; }) };
}

/* ---------- przypomnienia: ida czatem; zaplanowane wychodza, gdy aplikacja jest otwarta ---------- */
const remKey = (to) => { const n = to.replace(/\(.*\)/, "").trim(); if (/^(Tylko ja|Dla siebie)$/.test(n)) return ""; if (/^(grupa )?Cała (ekipa|firma)$/.test(n)) return "G:Cała firma"; if (n.startsWith("G:")) return Q().chat.keyOf(n.slice(2)) || n; const g = /^grupa (.+)$/.exec(n); return g ? Q().chat.keyOf(g[1]) || "" : n; };
const dueOf = (w) => { const d = new Date(), t = String(w).toLowerCase(); if (/teraz/.test(t)) return 0; if (/jutro/.test(t)) { d.setDate(d.getDate() + 1); d.setHours(6, 30, 0, 0); return +d; } const h = /(\d{1,2}):(\d\d)\s*$/.exec(t); if (h) d.setHours(+h[1], +h[2], 0, 0); const m = /^(\d{1,2}) ([a-ząćęłńóśźż]{3})/.exec(t), k = m ? MON.indexOf(m[2]) : -1; if (k >= 0) { d.setMonth(k, +m[1]); if (+d < Date.now() - 864e5) d.setFullYear(d.getFullYear() + 1); } return +d; };
const fire = (x) => { const k = remKey(x.to); if (k && k !== me()) Q().chat.send(k, { text: "🔔 Przypomnienie\n" + x.text }); x.sent = Date.now(); };
function remind(to, text, w) { const x = { id: uid(), to, text, when: /teraz/i.test(w) ? when(Date.now()) : w, due: dueOf(w) }; if (x.due <= Date.now()) fire(x); try { localStorage.setItem("iqRem", JSON.stringify([x].concat(lj("iqRem", []).filter((r) => r.id)).slice(0, 40))); } catch {} return x.sent ? "wysłane" : "zaplanowane"; }
setInterval(() => { if (!on()) return; const R = lj("iqRem", []); let ch = 0; R.forEach((x) => { if (x.id && !x.sent && x.due <= Date.now()) { fire(x); ch = 1; } }); if (ch) { localStorage.setItem("iqRem", JSON.stringify(R)); toast("Wysłano zaplanowane przypomnienie."); } }, 30000);
function remIn() { const X = lj("iqRemDone", {}); return msgs().filter(([k, m]) => !m.me && m.text.startsWith("🔔 Przypomnienie\n") && !X[m.rid || m.ts] && Date.now() - m.ts < 14 * 864e5).sort((a, b) => b[1].ts - a[1].ts).slice(0, 10).map(([k, m]) => ({ t: m.text.split("\n").slice(1).join("\n"), w: (m.who || k) + " · " + when(m.ts), ok: () => { const Y = lj("iqRemDone", {}); Y[m.rid || m.ts] = 1; localStorage.setItem("iqRemDone", JSON.stringify(Y)); redraw(); } })); }

/* ---------- dziennik budowy ---------- */
const addHist = (h) => put("hist", { b: site(), d: iso(), t: hm(), who: me() || "Ja", ty: "dziennik", extra: "", ...h });
const hist = (b) => list("hist").filter((x) => x.b === b);
const photos = (b) => lj("iqSitePhotos", []).filter((p) => p.site === b && p.img).sort((a, c) => c.ts - a.ts);
async function addPhoto(f, b) { if (!f) return; const img = await Q().files.small(f), P = lj("iqSitePhotos", []); P.push({ site: b, img, text: "", by: me(), ts: Date.now() }); try { localStorage.setItem("iqSitePhotos", JSON.stringify(P.slice(-60))); toast("Zdjęcie zapisane w telefonie."); } catch { toast("Brak miejsca w pamięci telefonu. Zdjęcia nie zapisano."); } redraw(); }
function zmiana(lines, imgs) { const st = site(), txt = lines.slice(1).join("\n"); addHist({ b: st, title: "Przekazanie zmiany", text: lines.slice(1).join(". "), extra: "Przekazanie zmiany" }); const G = group(st), T = G ? [G] : boss(); post(T, "🔄 Przekazanie zmiany · " + st + "\n" + txt, imgs[0]); imgs.slice(1, 4).forEach((p) => T.forEach((t) => Q().chat.send(t, { text: "", img: p }))); return "Zapisano w dzienniku. " + sentT(T); }

/* ---------- protokol jako PDF: strona A4 narysowana na plotnie i osadzona jako obraz ---------- */
async function pdfOf(p) {
  const W = 1240, H = 1754, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); let y = 120; const F = "'Plus Jakarta Sans',Arial,sans-serif";
  const t = (s, sz, w, col, x = 90) => { g.font = w + " " + sz + "px " + F; g.fillStyle = col || "#14213D"; let l = ""; for (const k of String(s).split(/\s+/)) { if (g.measureText(l + k).width > W - 90 - x) { g.fillText(l, x, y); y += sz * 1.4; l = ""; } l += k + " "; } g.fillText(l, x, y); y += sz * 1.4; };
  t("Protokół odbioru", 52, 800); t("Nr " + p.no + " · " + p.date, 28, 600, "#4A5568"); y += 30; g.fillStyle = "#FFC93C"; g.fillRect(90, y - 20, 160, 8); y += 40;
  [["Budowa", p.site], ["Rodzaj", p.type], ["Zakres", p.scope], ["Wynik", p.res], ["Uwagi", p.nt || "brak"]].forEach(([a, b]) => { t(a, 24, 700, "#4A5568"); t(b, 32, 700); y += 18; }); y += 20;
  const sig = (d, x, n, r) => { g.strokeStyle = "#9AA6BD"; g.lineWidth = 2; g.strokeRect(x, y, 500, 176); g.save(); g.translate(x, y); g.scale(500 / 342, 176 / 120); g.strokeStyle = "#14213D"; g.lineWidth = 2.4; g.lineCap = g.lineJoin = "round"; g.stroke(new Path2D(d)); g.restore(); g.fillStyle = "#14213D"; g.font = "700 26px " + F; g.fillText(n, x, y + 214); g.fillStyle = "#4A5568"; g.font = "600 22px " + F; g.fillText(r, x, y + 246); };
  sig(p.pa, 90, p.a, "Wykonawca"); sig(p.pb, 650, p.b, "Odbierający"); y += 300;
  let x = 90; for (const u of p.img.slice(0, 3)) { const im = await new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; }); if (!im) continue; const k = Math.min(340 / im.width, 340 / im.height); g.drawImage(im, x, y, im.width * k, im.height * k); x += 360; }
  const jpg = Uint8Array.from(atob(c.toDataURL("image/jpeg", 0.88).split(",")[1]), (q) => q.charCodeAt(0)), E = new TextEncoder(), P = [], off = []; let n = 0; const add = (b) => { b = typeof b === "string" ? E.encode(b) : b; P.push(b); n += b.length; }, obj = (s) => { off.push(n); add(off.length + " 0 obj\n" + s); };
  add("%PDF-1.4\n"); obj("<</Type/Catalog/Pages 2 0 R>>\nendobj\n"); obj("<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n"); obj("<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>\nendobj\n"); const cs = "q 595 0 0 842 0 0 cm /I Do Q"; obj("<</Length " + cs.length + ">>stream\n" + cs + "\nendstream\nendobj\n"); obj("<</Type/XObject/Subtype/Image/Width " + W + "/Height " + H + "/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length " + jpg.length + ">>stream\n"); add(jpg); add("\nendstream\nendobj\n");
  const xr = n; add("xref\n0 6\n0000000000 65535 f \n" + off.map((v) => ("000000000" + v).slice(-10) + " 00000 n \n").join("") + "trailer<</Size 6/Root 1 0 R>>\nstartxref\n" + xr + "\n%%EOF"); return new Blob(P, { type: "application/pdf" });
}
async function protokol(p) { const f = new File([await pdfOf(p)], "Protokol_" + p.no.replace(/\W+/g, "_") + ".pdf", { type: "application/pdf" }), id = "d" + uid(); await Q().files.put(id, f); put("doc", { n: "Protokół " + p.no + " · " + p.type, t: "Protokół", b: p.site, w: "Cała ekipa", d: iso(), by: me() || "Ja", file: id, fn: f.name }); addHist({ b: p.site, ty: "protokol", title: "Protokół odbioru: " + p.type, text: p.scope + ". Wynik: " + p.res.toLowerCase() + (p.nt ? ". Uwagi: " + p.nt : "") + ". Podpisali: " + p.a + ", " + p.b + ".", extra: "Protokół nr " + p.no }); return { id, fn: f.name }; }
const protNo = () => { const d = iso(); return "PO/" + d.slice(0, 4) + "/" + d.slice(5, 7) + "/" + ("0" + (list("hist").filter((h) => h.ty === "protokol" && h.d.slice(0, 7) === d.slice(0, 7)).length + 1)).slice(-2); };

/* ---------- ekipa ---------- */
const osoba = (n) => list("person").find((x) => x.id === n) || { id: n };
const curP = () => sessionStorage.getItem("iqCur:person") || me() || "Piotr W.";
function profilOsoby() {
  const n = curP(), p = osoba(n), c = Q().crew().find((x) => x[1] === n) || [ini(n), n, "", "blue"], tel = String(p.t || "").replace(/[^\d+]/g, ""), T = tasks().filter((t) => !t.done && t.w.includes(n));
  return { n, i: c[0], sub: [c[2], p.b].filter(Boolean).join(" · ") || "Ekipa", tel: p.t || "Brak numeru", has: tel.length > 5, no: tel.length <= 5, call: "tel:" + tel, sms: "sms:" + tel, chat: Q().chat.hrefOf(n), canChat: n !== me(), sep: p.sep || "nie wpisano", bad: p.bad ? "do " + dt(p.bad) : "nie wpisano", tk: T.map((t) => ({ t: t.t, s: t.line })), hasT: T.length > 0 };
}
const KF = [["ko", "Kontakt awaryjny (osoba)"], ["kt", "Telefon awaryjny"], ["bl", "Bluza / kurtka"], ["ks", "Koszulka"], ["sp", "Spodnie"], ["bu", "Buty"], ["re", "Rękawice"], ["od", "Zatrudniony od"], ["nt", "Notatka"]];
function karta(self) { const n = curP(), p = osoba(n), s = self.state; if (s._n !== n) { s._n = n; s.k = { ...(p.k || {}) }; } return { n, i: ini(n), sub: (Q().crew().find((x) => x[1] === n) || [])[2] || "", f: KF.map(([k, l]) => ({ l, v: s.k[k] || "", set: (e) => { s.k[k] = e.target.value; } })), save: () => { if (put("person", { id: n, k: s.k })) toast("Karta zapisana w telefonie."); } }; }

/* ---------- powiadomienia: ostatnie wiadomosci, ktore przyszly na telefon ---------- */
function powiadom(self) {
  const f = self.state.f || "all", R = JSON.parse(localStorage.getItem("iqNtRead") || "0"), K = [["🚨", "Wypadek", "#C62F3A", "Kierownik"], ["📋", "Wniosek", "#6D4AE8", "Kierownik"], ["✅ U", "Urlop", "#12805A", "Wnioski"], ["↩️", "Urlop", "#C2410C", "Wnioski"], ["🛠", "Zadanie", "#0F766E", "Zadania"], ["✅ Z", "Zadanie", "#0F766E", "Zadania"], ["📣", "Ogłoszenie", "#2F6FED", "Tablica"], ["👍", "Ogłoszenie", "#2F6FED", "Tablica"]];
  const L = msgs().filter(([, m]) => !m.me).map(([k, m]) => { const t = K.find((x) => m.text.startsWith(x[0])); return { k, m, c: t ? t[1] : "Czat", col: t ? t[2] : "#475569", h: t ? t[3] + ".dc.html" : Q().chat.hrefOf(k) }; }).sort((a, b) => b.m.ts - a.m.ts).slice(0, 80), C = [...new Set(L.map((x) => x.c))], V = L.filter((x) => f === "all" || x.c === f).slice(0, 40), u = L.filter((x) => x.m.ts > R).length;
  return { chips: chips([["all", "Wszystkie"]].concat(C.map((c) => [c, c])), f, (v) => self.setState({ f: v })), unread: u ? "Nowe: " + u : "Wszystko przeczytane", all: () => { localStorage.setItem("iqNtRead", String(Date.now())); redraw(); }, none: !V.length, rows: V.map((x) => ({ cat: x.c, col: x.col, time: when(x.m.ts), t: (x.k.startsWith("G:") ? x.m.who + " · " + (Q().chat.nameOf(x.k)) : x.k), s: x.m.text.slice(0, 180), h: x.h, bg: x.m.ts > R ? "#fff" : "#F7F9FC" })) };
}
/* moja nieobecnosc danego dnia: urlop zatwierdzony, czekajacy wniosek albo L4 */
const wolne = (d) => { const x = list("leave").find((q) => (q.k === "urlop" || q.k === "l4") && q.a <= d && d <= (q.b || q.a)); if (!x) return ""; if (x.k === "l4") return "L4"; const r = reply(x.id); return !r ? "czeka" : r.x === "ok" ? "urlop" : ""; };
window.IQ.db = { wolne, remind, list, get, put, del, cur, openE, magazyn, przyjmij, przeloz, sprzet, flota, wydaj, dokumenty, addDoc, urlop, spoznienie, l4, wnioski, kierownik, noweZadanie, zadania, tasks, ogloszenie, tablica, addHist, hist, photos, addPhoto, zmiana, protokol, protNo, osoba, profilOsoby, karta, powiadom, today: iso, dt, curP, setP: (n) => { try { sessionStorage.setItem("iqCur:person", n); } catch {} } };

// Mini-runtime dla ekranow *.dc.html (szablony <x-dc> + klasa Component).
const FRAME_W = 390, FRAME_H = 844;
const cache = {};
const seenHead = new Set();

class DCLogic {
  constructor() { this.state = {}; this.props = {}; }
  setState(p) { Object.assign(this.state, p); this.__render && this.__render(); }
}

const get = (o, p) => {
  p = p.trim();
  if (p === "true") return true;
  if (p === "false") return false;
  return p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
};
const holes = (s, sc) => s.replace(/\{\{([^}]+)\}\}/g, (m, p) => { const v = get(sc, p); return v == null ? "" : v; });

function walk(n, sc, parent) {
  if (n.nodeType === 3) { parent.appendChild(document.createTextNode(holes(n.textContent, sc))); return; }
  if (n.nodeType !== 1) return;
  const t = n.tagName.toLowerCase();
  if (t === "sc-if") {
    if (get(sc, n.getAttribute("value").replace(/[{}]/g, ""))) for (const c of n.childNodes) walk(c, sc, parent);
    return;
  }
  if (t === "sc-for") {
    const list = get(sc, n.getAttribute("list").replace(/[{}]/g, "")) || [];
    const as = n.getAttribute("as");
    for (const it of list) {
      const s2 = Object.assign(Object.create(sc), { [as]: it });
      for (const c of n.childNodes) walk(c, s2, parent);
    }
    return;
  }
  const e = document.createElementNS(n.namespaceURI, n.localName);
  for (const a of n.attributes) {
    let v = a.value;
    if (/^on[a-z]/.test(a.name) && v.indexOf("{{") >= 0) {
      const f = get(sc, v.replace(/[{}]/g, ""));
      if (typeof f === "function") e.addEventListener(a.name.slice(2).toLowerCase(), f);
      continue;
    }
    if (v.indexOf("{{") >= 0) {
      const whole = v.trim().match(/^\{\{([^}]+)\}\}$/);
      if (whole) { const r = get(sc, whole[1]); v = r == null ? "" : String(r); }
      else v = holes(v, sc);
    }
    try { e.setAttribute(a.name, v); } catch {}
  }
  for (const c of n.childNodes) walk(c, sc, e);
  if (t === "select" && e.hasAttribute("data-value")) e.value = e.getAttribute("data-value");
  parent.appendChild(e);
}

async function load(name) {
  if (cache[name]) return cache[name];
  const res = await fetch("screens/" + name);
  if (!res.ok) throw new Error("brak ekranu " + name);
  const doc = new DOMParser().parseFromString(await res.text(), "text/html");
  const dc = doc.querySelector("x-dc");
  const helmet = dc.querySelector("helmet");
  const head = [];
  if (helmet) { head.push(...helmet.children); helmet.remove(); }
  const js = doc.querySelector("script[data-dc-script]").textContent;
  const Component = new Function("DCLogic", js + "\n;return Component;")(DCLogic);
  return (cache[name] = { tpl: dc.innerHTML, head, Component });
}

let root, frame, current = null, token = 0;

function fit() {
  const s = Math.min(window.innerWidth / FRAME_W, window.innerHeight / FRAME_H, 1.5);
  frame.style.transform = `scale(${s})`;
}

export function mount() {
  root = document.getElementById("proto");
  root.innerHTML = `<div id="frame"></div>`;
  frame = document.getElementById("frame");
  fit();
  window.addEventListener("resize", fit);
  root.addEventListener("click", (ev) => {
    const a = ev.target.closest && ev.target.closest("a[href]");
    if (!a) return;
    const h = a.getAttribute("href");
    if (/^[A-Za-z0-9_]+\.dc\.html(\?.*)?$/.test(h)) { ev.preventDefault(); location.hash = "#" + h.split("?")[0]; }
  });
}

export async function show(name) {
  const my = ++token;
  let pg;
  try { pg = await load(name); }
  catch (e) { frame.innerHTML = `<div style="padding:30px;font-family:sans-serif">Nie znaleziono ekranu.<br><a href="#Main.dc.html">Wróć do początku</a></div>`; return; }
  if (my !== token) return;
  for (const h of pg.head) {
    const key = h.outerHTML;
    if (!seenHead.has(key)) { seenHead.add(key); document.head.appendChild(h.cloneNode(true)); }
  }
  const inst = new pg.Component();
  const tmp = document.createElement("div");
  tmp.innerHTML = pg.tpl;
  const render = () => {
    const ae = document.activeElement;
    let idx = -1, ss = 0, se = 0;
    if (ae && frame.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) {
      idx = [...frame.querySelectorAll("input,textarea,select")].indexOf(ae);
      try { ss = ae.selectionStart; se = ae.selectionEnd; } catch {}
    }
    const top = frame.firstElementChild;
    const scrolls = top ? [...top.querySelectorAll("*")].filter((x) => x.scrollTop > 0).map((x) => [x.className, x.scrollTop]) : [];
    const frag = document.createDocumentFragment();
    const vals = inst.renderVals();
    for (const c of tmp.childNodes) walk(c, vals, frag);
    frame.replaceChildren(frag);
    for (const [cls, st] of scrolls) { const el = cls && frame.querySelector("." + String(cls).trim().split(/\s+/).join(".")); if (el) el.scrollTop = st; }
    if (idx >= 0) {
      const el = frame.querySelectorAll("input,textarea,select")[idx];
      if (el) { el.focus(); try { el.setSelectionRange(ss, se); } catch {} }
    }
  };
  inst.__render = render;
  current = inst;
  render();
}

/* ---------- Wspolny magazyn danych (localStorage) dla ekranow ---------- */
const TODAY = "2026-12-21"; // "dzis" w prototypie
const SITES_INFO = [
  { n: "Hala Wilanów", t: "elektryka", a: "ul. Przyczółkowa 15, Warszawa", task: "Układanie tras kablowych", c: "#2F6FED" },
  { n: "Światłowód Ursynów", t: "światłowód", a: "ul. Kajakowa 7, Warszawa", task: "Spawanie włókien", c: "#12805A" },
  { n: "Biurowiec Mokotów", t: "elektryka", a: "ul. Służewiecka 22, Warszawa", task: "Pomiary i odbiór", c: "#C2410C" },
  { n: "Szkoła", t: "elektryka", a: "ul. Szkolna 3, Warszawa", task: "Trasy kablowe w korytarzach", c: "#7C3AED" },
  { n: "RĘKA", t: "światłowód", a: "lokalizacja do uzupełnienia", task: "Wdmuchiwanie kabla", c: "#0E7490" }
];
const W = "Hala Wilanów", U = "Światłowód Ursynów", M = "Biurowiec Mokotów";
const hm = (h, m = 0) => h * 60 + m;
const SEED = {
  1: [[U, hm(8)]], 2: [[W, hm(8, 30)]], 3: [[W, hm(4, 30)], [M, hm(8)]], 4: [[W, hm(8, 30)]],
  7: [[U, hm(8)]], 8: [[W, hm(8, 30)]], 9: [[U, hm(8)]], 10: [[W, hm(8, 30)]], 11: [[U, hm(8)]],
  12: [[M, hm(6)]], 14: [[U, hm(8)]], 15: [[M, hm(6)], [W, hm(2)]], 16: [[W, hm(8, 30)]],
  17: [[W, hm(7, 45)]], 18: [[W, hm(8, 10)]], 21: [[W, hm(4, 12)]]
};
const SKEY = "iqD2";
const pad = (n) => String(n).padStart(2, "0");
const dkey = (d) => `2026-12-${pad(d)}`;
function seed() {
  const days = {};
  let id = 1;
  for (const [d, list] of Object.entries(SEED)) {
    let t = hm(7);
    days[dkey(d)] = list.map(([s, m]) => { const e = { id: id++, s, f: t, t: t + m }; t += m; return e; });
  }
  return { site: W, days, nid: id, me: { name: "Piotr Wiśniewski", role: "Elektryk", rate: 40 }, exp: null, crew: null };
}
let _st = null;
function st() {
  if (_st) return _st;
  try { _st = JSON.parse(localStorage.getItem(SKEY)); } catch { _st = null; }
  if (!_st || !_st.days) _st = seed();
  return _st;
}
function save() { try { localStorage.setItem(SKEY, JSON.stringify(_st)); } catch {} }
const parseT = (s) => {
  const m = String(s).trim().replace(".", ":").match(/^(\d{1,2})(?::(\d{2}))?$/);
  if (!m) return null;
  const h = +m[1], mi = +(m[2] || 0);
  if (h > 24 || mi > 59) return null;
  return h * 60 + mi;
};
const fmt = (min) => `${Math.floor(min / 60)}:${pad(min % 60)}`;
const fmtT = (min) => `${Math.floor(min / 60)}:${pad(min % 60)}`;
const dow = (d) => (new Date(2026, 11, d).getDay() + 6) % 7; // 0 = pn
const dayMin = (d) => (st().days[dkey(d)] || []).reduce((a, e) => a + (e.t - e.f), 0);
const dayPay = (d) => {
  const m = dayMin(d);
  if (!m) return 0;
  const rate = st().me.rate;
  return Math.round((m / 60) * rate * (dow(d) === 5 ? 1.5 : 1)) + (m > 720 ? 45 : 0);
};
window.IQ = {
  TODAY, SITES: SITES_INFO, st, save, parseT, fmt, fmtT, dow, dayMin, dayPay, dkey, pad,
  siteInfo: (n) => SITES_INFO.find((s) => s.n === n) || SITES_INFO[0],
  setSite(n) { st().site = n; save(); },
  add(d, site, f, t) { const s = st(); const k = dkey(d); (s.days[k] = s.days[k] || []).push({ id: s.nid++, s: site, f, t }); save(); },
  del(d, id) { const s = st(); const k = dkey(d); s.days[k] = (s.days[k] || []).filter((e) => e.id !== id); save(); },
  sel(v) { try { if (v === undefined) return +localStorage.getItem("iqSel") || 21; localStorage.setItem("iqSel", String(v)); } catch { return 21; } },
  addDate(v) { try { if (v === undefined) return +localStorage.getItem("iqAddD") || 21; localStorage.setItem("iqAddD", String(v)); } catch { return 21; } },
  monthMin() { let a = 0; for (let d = 1; d <= 31; d++) a += dayMin(d); return a; },
  weekMin() { let a = 0; for (let d = 15; d <= 21; d++) a += dayMin(d); return a; },
  bySite() { const r = {}; for (const [k, l] of Object.entries(st().days)) for (const e of l) r[e.s] = (r[e.s] || 0) + (e.t - e.f); return r; },
  expList() {
    const s = st();
    if (!s.exp) s.exp = [
      { t: "Taśma, opaski, złączki", s: "Hala Wilanów · moje pieniądze", a: 186.5, st: "Czeka na kierownika", k: "po", open: true, mine: true },
      { t: "Paliwo, Ford Transit", s: "Dojazd · karta firmowa", a: 240, st: "Zatwierdzone", k: "pg", open: false, mine: false },
      { t: "Wiertła do betonu", s: "Ursynów · moje pieniądze", a: 25.5, st: "Czeka na biuro", k: "po", open: true, mine: true },
      { t: "Obiad na delegacji", s: "Mokotów · moje pieniądze", a: 32, st: "Zwrócone", k: "pg", open: false, mine: false }];
    return s.exp;
  },
  setExp(l) { st().exp = l; save(); },
  crew() {
    const s = st();
    if (!s.crew) s.crew = [["MN","Marek N.","kierownik","blue"],["PW","Piotr W.","elektryk","blue"],["AZ","Adam Z.","elektryk","blue"],["TK","Tomasz K.","elektryk","blue"],["PK","Paweł K.","elektryk","blue"],["ŁW","Łukasz W.","elektryk","blue"],["JW","Jan W.","światłowody","green"],["MD","Michał D.","światłowody","green"],["KS","Krzysztof S.","spawacz","green"],["RJ","Rafał J.","kierowca","green"],["KL","Karol L.","pomocnik","green"],["MM","Marcin M.","elektryk","orange"],["GK","Grzegorz K.","pomocnik","orange"],["DP","Dariusz P.","elektryk SEP","orange"],["BG","Bartosz G.","monter","orange"]];
    return s.crew;
  },
  addPerson(name, role) { const c = this.crew(); const ini = this.initials(name); c.push([ini, name, (role || "pracownik").toLowerCase(), ["blue", "green", "orange"][c.length % 3]]); save(); },
  go(p) { location.hash = "#" + p; },
  initials(n) { return String(n).split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase(); },
  firstName(n) { return String(n).split(/\s+/)[0]; }
};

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
    if (/^[A-Za-z0-9_]+\.dc\.html(\?.*)?$/.test(h)) { ev.preventDefault(); try { sessionStorage.setItem("iqFrom", location.hash.replace("#", "")); } catch (e) {} location.hash = "#" + h.split("?")[0]; }
  });
}

/* ---------- Zwijanie sekcji (karty) na ekranach Budowa* ---------- */
function collapsible(frame, name) {
  if (!/^Budowa/.test(name)) return;
  if (!document.getElementById("iqf-css")) { const s = document.createElement("style"); s.id = "iqf-css"; s.textContent = ".iqf{display:none!important}"; document.head.appendChild(s); }
  let C = {}; try { C = JSON.parse(localStorage.getItem("iqCol") || "{}"); } catch {}
  const ARR = (up) => '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (up ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6") + '"/></svg>';
  frame.querySelectorAll(".body > .card").forEach((card) => {
    let title = card.querySelector(":scope > .t");
    let photo = false;
    if (!title) {
      const img = card.querySelector(':scope > [role="img"]');
      if (!img) return;
      photo = true;
      title = document.createElement("div");
      title.className = "t"; title.textContent = "Zdjęcie wejścia";
      card.insertBefore(title, card.firstChild);
    }
    const key = name + ":" + title.textContent.trim();
    const paint = (fold, btn) => {
      [...card.children].forEach((c) => { if (c !== title && c !== btn) c.classList.toggle("iqf", fold); });
      title.style.cssText = "display:flex;align-items:center;min-height:32px;box-sizing:border-box;font-size:15px;font-weight:800;line-height:1.2;margin:0 0 " + (fold ? 0 : 6) + "px;padding:" + (photo ? "8px 44px 0 12px" : "0 40px 0 0");
      if (photo) title.style.marginBottom = fold ? "0" : "0";
      if (photo) { title.style.paddingBottom = "8px"; title.style.minHeight = "48px"; }
    };
    card.style.position = "relative"; card.style.flex = "none";
    card.style.padding = photo ? "0" : "8px 12px";
    const b = document.createElement("button");
    const setB = (f) => { b.innerHTML = ARR(!f); b.setAttribute("aria-label", (f ? "Rozwiń: " : "Zwiń: ") + title.textContent.trim()); };
    b.style.cssText = "position:absolute;right:10px;top:" + (photo ? 10 : 11) + "px;width:28px;height:28px;border:0;border-radius:50%;background:#E3E8F2;display:grid;place-items:center;padding:0;cursor:pointer";
    paint(!!C[key], b); setB(!!C[key]);
    b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      let c2 = {}; try { c2 = JSON.parse(localStorage.getItem("iqCol") || "{}"); } catch {}
      if (c2[key]) delete c2[key]; else c2[key] = 1;
      try { localStorage.setItem("iqCol", JSON.stringify(c2)); } catch {}
      paint(!!c2[key], b); setB(!!c2[key]);
    });
    card.appendChild(b);
  });
}


/* ---------- Wyszukiwarki i filtry list (ekrany z data-fi) ---------- */
const nrm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");
function flt(frame) {
  const items = [...frame.querySelectorAll("[data-fi]")];
  if (!items.length) return;
  const q = frame.querySelector('input[type="search"]');
  const sels = [...frame.querySelectorAll("select")].filter((s) => s.options.length > 1);
  const empty = document.createElement("div");
  empty.className = "card"; empty.setAttribute("data-fe", "1");
  empty.style.cssText = "padding:14px;text-align:center;color:#4A5568;font-weight:700;font-size:14px;display:none";
  empty.textContent = "Brak wyników. Zmień wyszukiwanie lub filtry.";
  items[items.length - 1].after(empty);
  const dayNum = (t) => { const m = /(\d{1,2}) (sty|lut|mar|kwi|maj|cze|lip|sie|wrz|paź|lis|gru)/i.exec(t); if (!m) return null; const mo = ["sty","lut","mar","kwi","maj","cze","lip","sie","wrz","paź","lis","gru"].indexOf(m[2].toLowerCase()); return Math.round((new Date(2026, 11, 20) - new Date(mo === 11 ? 2026 : 2026, mo, +m[1])) / 864e5); };
  const apply = () => {
    const term = nrm(q ? q.value : "").trim();
    let shown = 0;
    items.forEach((it) => {
      const txt = nrm(it.textContent);
      let ok = !term || txt.includes(term);
      sels.forEach((s) => {
        if (!ok || s.selectedIndex <= 0) return;
        const lab = s.getAttribute("aria-label"), v = s.value;
        if (lab === "Typ") { const w = nrm(v) === "pdf" ? "pdf" : "jpg"; ok = txt.includes(w); }
        else if (lab === "Data") { const d = dayNum(it.textContent); if (/tydzie/i.test(v)) ok = d !== null && d <= 7; else if (/miesi/i.test(v)) ok = d !== null && d <= 31; }
        else if (lab === "Wysłał") { ok = txt.includes(nrm(v).replace(/\./g, "")); }
        else ok = txt.includes(nrm(v));
      });
      it.style.display = ok ? "" : "none";
      if (ok) shown++;
    });
    empty.style.display = shown ? "none" : "block";
  };
  if (q) q.addEventListener("input", apply);
  sels.forEach((s) => s.addEventListener("change", apply));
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
    collapsible(frame, name);
    flt(frame);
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
const SITE_PAL=["#DCE6FB","#D6EEF5","#FFE3D1","#D9F0DF","#F9DCE6","#E8F2C8","#EBDCCB","#CFD8E8","#BFD7FF","#A8E0D6","#FFD0A8","#BFE8B0","#FFC2D4","#D8E88A","#D9B99B","#B8C4D9","#C9E4F7","#9FD6C4","#FFBFA3","#F0C7F0"];
const SITE_DEF={"Hala Wilanów":"#DCE6FB","Światłowód Ursynów":"#D6EEF5","Biurowiec Mokotów":"#FFE3D1","Szkoła":"#D9F0DF","RĘKA":"#F9DCE6"};
const siteCols=()=>{let c={};try{c=JSON.parse(localStorage.getItem("iqSiteCol")||"{}");}catch(e){}
 let L=[];try{L=JSON.parse(localStorage.getItem("wSites")||"[]");}catch(e){}
 const o=Object.assign({},SITE_DEF);L.forEach((x,i)=>{if(x.n&&!o[x.n])o[x.n]=x.col||SITE_PAL[(5+i)%SITE_PAL.length];});return Object.assign(o,c);};
const setSiteCol=(n,col)=>{let c={};try{c=JSON.parse(localStorage.getItem("iqSiteCol")||"{}");}catch(e){}c[n]=col;try{localStorage.setItem("iqSiteCol",JSON.stringify(c));}catch(e){}};
const STK=[{"id":"sklep","name":"Co kupić?","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<rect x=\"18\" y=\"40\" width=\"84\" height=\"52\" rx=\"4\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<path d=\"M12 40 L20 22 H100 L108 40 Z\" fill=\"#2FA84F\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<path d=\"M12 40 q8 10 16 0 q8 10 16 0 q8 10 16 0 q8 10 16 0 q8 10 16 0 q8 10 16 0\" fill=\"#2FA84F\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<rect x=\"26\" y=\"56\" width=\"26\" height=\"36\" rx=\"3\" fill=\"#BFE0F5\" stroke=\"#14213D\" stroke-width=\"2.5\"/>\n<rect x=\"58\" y=\"56\" width=\"36\" height=\"36\" rx=\"3\" fill=\"#FFE9A8\" stroke=\"#14213D\" stroke-width=\"2.5\"/>\n<ellipse cx=\"76\" cy=\"70\" rx=\"14\" ry=\"11\" fill=\"#4CC25F\" stroke=\"#14213D\" stroke-width=\"2.5\"/>\n<circle cx=\"69\" cy=\"62\" r=\"5\" fill=\"#4CC25F\" stroke=\"#14213D\" stroke-width=\"2.5\"/><circle cx=\"83\" cy=\"62\" r=\"5\" fill=\"#4CC25F\" stroke=\"#14213D\" stroke-width=\"2.5\"/>\n<circle cx=\"69\" cy=\"62\" r=\"2\" fill=\"#14213D\"/><circle cx=\"83\" cy=\"62\" r=\"2\" fill=\"#14213D\"/><path d=\"M70 74 q6 4 12 0\" fill=\"none\" stroke=\"#14213D\" stroke-width=\"2\" stroke-linecap=\"round\"/>\n<circle cx=\"96\" cy=\"16\" r=\"13\" fill=\"#FFC93C\" stroke=\"#14213D\" stroke-width=\"3\"/><text x=\"96\" y=\"23\" text-anchor=\"middle\" font-family=\"Arial\" font-weight=\"900\" font-size=\"20\" fill=\"#14213D\">?</text>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"13\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Co kupić?</text></svg>"},{"id":"kebab","name":"Kebab!","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<line x1=\"60\" y1=\"6\" x2=\"60\" y2=\"96\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<path d=\"M36 28 Q60 20 84 28 L74 86 Q60 92 46 86 Z\" fill=\"#B5703A\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<path d=\"M39 40 q21 8 42 0 M41 52 q19 8 38 0 M43 64 q17 8 34 0 M45 76 q15 7 30 0\" fill=\"none\" stroke=\"#7A4421\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<path d=\"M44 34 q16 -4 32 0\" fill=\"none\" stroke=\"#E0A06A\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<ellipse cx=\"60\" cy=\"25\" rx=\"24\" ry=\"7\" fill=\"#D98F52\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<path d=\"M92 36 q6 -10 0 -18 q10 6 6 18 Z\" fill=\"#FF8A3D\" stroke=\"#14213D\" stroke-width=\"2\"/>\n<path d=\"M26 60 q-6 -10 0 -18 q-10 6 -6 18 Z\" fill=\"#FF8A3D\" stroke=\"#14213D\" stroke-width=\"2\"/>\n<circle cx=\"52\" cy=\"56\" r=\"4\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"1.5\"/><circle cx=\"68\" cy=\"56\" r=\"4\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"1.5\"/><circle cx=\"53\" cy=\"57\" r=\"2\" fill=\"#14213D\"/><circle cx=\"69\" cy=\"57\" r=\"2\" fill=\"#14213D\"/><path d=\"M52 70 q8 6 16 0\" fill=\"none\" stroke=\"#14213D\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"13\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Kebab!</text></svg>"},{"id":"dzik","name":"Dzik!","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<path d=\"M18 74 Q16 40 40 32 Q60 26 80 32 Q104 40 102 74 Q100 92 60 94 Q20 92 18 74 Z\" fill=\"#8B5A33\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<path d=\"M24 38 L18 20 L36 30 Z M96 38 L102 20 L84 30 Z\" fill=\"#8B5A33\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<ellipse cx=\"60\" cy=\"74\" rx=\"24\" ry=\"17\" fill=\"#D9A77A\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<ellipse cx=\"52\" cy=\"72\" rx=\"3.5\" ry=\"5\" fill=\"#14213D\"/><ellipse cx=\"68\" cy=\"72\" rx=\"3.5\" ry=\"5\" fill=\"#14213D\"/>\n<path d=\"M38 82 q-6 8 -2 14 q6 -4 8 -12 Z M82 82 q6 8 2 14 q-6 -4 -8 -12 Z\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/>\n<circle cx=\"44\" cy=\"54\" r=\"4.5\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"1.5\"/><circle cx=\"76\" cy=\"54\" r=\"4.5\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"1.5\"/><circle cx=\"45\" cy=\"55\" r=\"2.2\" fill=\"#14213D\"/><circle cx=\"77\" cy=\"55\" r=\"2.2\" fill=\"#14213D\"/>\n<path d=\"M36 46 L52 50 M84 46 L68 50\" stroke=\"#14213D\" stroke-width=\"3.5\" stroke-linecap=\"round\"/>\n<path d=\"M30 36 Q60 4 90 36 Z\" fill=\"#FFC93C\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/><rect x=\"26\" y=\"34\" width=\"68\" height=\"7\" rx=\"3\" fill=\"#FFC93C\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"13\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Dzik!</text></svg>"},{"id":"energetyk","name":"Energetyk","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<rect x=\"38\" y=\"14\" width=\"44\" height=\"82\" rx=\"8\" fill=\"#1F8A4C\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<rect x=\"38\" y=\"14\" width=\"44\" height=\"12\" rx=\"6\" fill=\"#C9D2E3\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<rect x=\"38\" y=\"84\" width=\"44\" height=\"12\" rx=\"6\" fill=\"#C9D2E3\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<path d=\"M66 32 L50 58 H60 L54 82 L74 50 H63 Z\" fill=\"#FFC93C\" stroke=\"#14213D\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/>\n<path d=\"M20 30 l8 6 M16 50 h10 M20 70 l8 -6 M100 30 l-8 6 M104 50 h-10 M100 70 l-8 -6\" stroke=\"#FF8A3D\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"13\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Energetyk</text></svg>"},{"id":"hotdog","name":"Hot dog","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<rect x=\"10\" y=\"44\" width=\"100\" height=\"40\" rx=\"20\" fill=\"#E8B56E\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<rect x=\"6\" y=\"48\" width=\"108\" height=\"22\" rx=\"11\" fill=\"#D9382F\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<path d=\"M14 58 q8 -10 16 0 t16 0 t16 0 t16 0 t16 0\" fill=\"none\" stroke=\"#FFC93C\" stroke-width=\"5\" stroke-linecap=\"round\"/>\n<rect x=\"10\" y=\"62\" width=\"100\" height=\"26\" rx=\"13\" fill=\"#E8B56E\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<circle cx=\"46\" cy=\"70\" r=\"3.5\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"1.5\"/><circle cx=\"74\" cy=\"70\" r=\"3.5\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"1.5\"/><circle cx=\"47\" cy=\"71\" r=\"1.8\" fill=\"#14213D\"/><circle cx=\"75\" cy=\"71\" r=\"1.8\" fill=\"#14213D\"/><path d=\"M54 78 q6 4 12 0\" fill=\"none\" stroke=\"#14213D\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"13\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Hot dog</text></svg>"},{"id":"panini","name":"Panini","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<path d=\"M14 54 L60 28 L106 54 L100 80 L60 98 L20 80 Z\" fill=\"#D9A25A\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<path d=\"M14 54 L60 78 L106 54\" fill=\"none\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<path d=\"M20 80 L60 98 L100 80 L106 54 L60 78 L14 54 Z\" fill=\"#E8B56E\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<path d=\"M30 62 l10 18 M46 70 l10 20 M62 76 l10 -18 M78 68 l10 -16\" stroke=\"#7A4421\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n<path d=\"M22 66 q6 14 2 22 M96 66 q-4 10 0 20\" stroke=\"#FFC93C\" stroke-width=\"6\" stroke-linecap=\"round\" fill=\"none\"/>\n<path d=\"M52 18 q-6 -8 0 -14 M66 20 q-6 -8 0 -14\" fill=\"none\" stroke=\"#9AA5BC\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"13\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Panini</text></svg>"},{"id":"snus","name":"Przerwa na snusa","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<ellipse cx=\"60\" cy=\"74\" rx=\"40\" ry=\"14\" fill=\"#2A4D8F\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<path d=\"M20 44 v30 a40 14 0 0 0 80 0 v-30\" fill=\"#3B66B8\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<ellipse cx=\"60\" cy=\"44\" rx=\"40\" ry=\"14\" fill=\"#E3E8F2\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<ellipse cx=\"44\" cy=\"44\" rx=\"9\" ry=\"4\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"2\"/><ellipse cx=\"66\" cy=\"42\" rx=\"9\" ry=\"4\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"2\"/><ellipse cx=\"82\" cy=\"46\" rx=\"8\" ry=\"3.5\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"2\"/>\n<path d=\"M40 22 q20 -14 40 0\" fill=\"none\" stroke=\"#FF8A3D\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n<text x=\"60\" y=\"74\" text-anchor=\"middle\" font-family=\"Arial\" font-weight=\"900\" font-size=\"13\" fill=\"#fff\">SNUS</text>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Przerwa na snusa</text></svg>"},{"id":"drut","name":"Ciągnę drut","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<circle cx=\"24\" cy=\"60\" r=\"20\" fill=\"#C9D2E3\" stroke=\"#14213D\" stroke-width=\"3\"/><circle cx=\"24\" cy=\"60\" r=\"12\" fill=\"#FF8A3D\" stroke=\"#14213D\" stroke-width=\"2.5\"/><circle cx=\"24\" cy=\"60\" r=\"4\" fill=\"#14213D\"/>\n<path d=\"M44 60 Q70 40 88 58\" fill=\"none\" stroke=\"#FF8A3D\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n<circle cx=\"86\" cy=\"36\" r=\"10\" fill=\"#F2C9A0\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<path d=\"M75 33 Q86 18 97 33 Z\" fill=\"#FFC93C\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<circle cx=\"83\" cy=\"38\" r=\"1.6\" fill=\"#14213D\"/><circle cx=\"90\" cy=\"38\" r=\"1.6\" fill=\"#14213D\"/><path d=\"M82 42 q4 3 8 0\" fill=\"none\" stroke=\"#14213D\" stroke-width=\"1.6\"/>\n<path d=\"M86 46 L84 74 L74 94 M84 74 L98 94\" fill=\"none\" stroke=\"#14213D\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<path d=\"M86 52 L68 62 M86 52 L98 62\" fill=\"none\" stroke=\"#2F6FED\" stroke-width=\"5\" stroke-linecap=\"round\"/>\n<path d=\"M86 48 L84 74\" stroke=\"#2F6FED\" stroke-width=\"7\" stroke-linecap=\"round\"/>\n<path d=\"M104 70 l8 0 M106 80 l8 -4\" stroke=\"#9AA5BC\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"13\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Ciągnę drut</text></svg>"},{"id":"koparka","name":"Kopiemy!","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<rect x=\"8\" y=\"76\" width=\"56\" height=\"12\" rx=\"6\" fill=\"#4A5568\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<rect x=\"14\" y=\"52\" width=\"40\" height=\"26\" rx=\"4\" fill=\"#FFC93C\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<rect x=\"38\" y=\"56\" width=\"12\" height=\"14\" fill=\"#BFE0F5\" stroke=\"#14213D\" stroke-width=\"2.5\"/>\n<path d=\"M52 56 L82 30 L96 42\" fill=\"none\" stroke=\"#14213D\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<path d=\"M52 56 L82 30 L96 42\" fill=\"none\" stroke=\"#FFC93C\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<path d=\"M90 40 L112 46 L106 70 Q92 74 84 60 Z\" fill=\"#9AA5BC\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<path d=\"M88 66 l-4 8 M96 68 l-2 8 M104 66 l0 8\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<path d=\"M70 94 q12 -14 28 -6 q14 -2 18 6 Z\" fill=\"#8B5A33\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"13\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Kopiemy!</text></svg>"},{"id":"swiatlowod","name":"Światło w tunelu","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<path d=\"M10 84 Q40 84 60 62 T110 32\" fill=\"none\" stroke=\"#14213D\" stroke-width=\"16\" stroke-linecap=\"round\"/>\n<path d=\"M10 84 Q40 84 60 62 T110 32\" fill=\"none\" stroke=\"#E3E8F2\" stroke-width=\"10\" stroke-linecap=\"round\"/>\n<path d=\"M104 24 l14 -8 M106 32 l12 0 M104 40 l14 8 M100 18 l8 -14\" stroke=\"#FF5A5F\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<path d=\"M106 28 l10 -12 M108 36 l10 6\" stroke=\"#2F6FED\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<circle cx=\"116\" cy=\"32\" r=\"3\" fill=\"#FFC93C\"/><circle cx=\"116\" cy=\"16\" r=\"3\" fill=\"#FFC93C\"/><circle cx=\"118\" cy=\"46\" r=\"3\" fill=\"#FFC93C\"/>\n<path d=\"M30 80 l6 -12 M50 70 l6 -14 M70 54 l10 -10\" stroke=\"#FFC93C\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"11\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Światło w tunelu</text></svg>"},{"id":"jaja","name":"Z jajami!","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<ellipse cx=\"38\" cy=\"62\" rx=\"24\" ry=\"30\" fill=\"#FFF4DC\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<ellipse cx=\"82\" cy=\"62\" rx=\"24\" ry=\"30\" fill=\"#FFF4DC\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<path d=\"M16 50 Q38 22 60 50 Z\" fill=\"#FFC93C\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M60 50 Q82 22 104 50 Z\" fill=\"#FFC93C\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<rect x=\"12\" y=\"48\" width=\"52\" height=\"6\" rx=\"3\" fill=\"#FFC93C\" stroke=\"#14213D\" stroke-width=\"2.5\"/><rect x=\"56\" y=\"48\" width=\"52\" height=\"6\" rx=\"3\" fill=\"#FFC93C\" stroke=\"#14213D\" stroke-width=\"2.5\"/>\n<rect x=\"22\" y=\"60\" width=\"32\" height=\"10\" rx=\"4\" fill=\"#14213D\"/><rect x=\"66\" y=\"60\" width=\"32\" height=\"10\" rx=\"4\" fill=\"#14213D\"/>\n<path d=\"M28 84 q10 8 20 0 M72 84 q10 8 20 0\" fill=\"none\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"13\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Z jajami!</text></svg>"},{"id":"zwarcie","name":"Bez napięcia?!","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\" width=\"120\" height=\"120\">\n<circle cx=\"60\" cy=\"56\" r=\"26\" fill=\"#F2C9A0\" stroke=\"#14213D\" stroke-width=\"3\"/>\n<path d=\"M36 40 l-8 -16 l12 8 l4 -18 l10 14 l8 -18 l8 16 l12 -10 l-2 18\" fill=\"#FFC93C\" stroke=\"#14213D\" stroke-width=\"3\" stroke-linejoin=\"round\"/>\n<circle cx=\"50\" cy=\"54\" r=\"6\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"2\"/><circle cx=\"70\" cy=\"54\" r=\"6\" fill=\"#fff\" stroke=\"#14213D\" stroke-width=\"2\"/><circle cx=\"50\" cy=\"54\" r=\"1.8\" fill=\"#14213D\"/><circle cx=\"70\" cy=\"54\" r=\"1.8\" fill=\"#14213D\"/>\n<ellipse cx=\"60\" cy=\"74\" rx=\"7\" ry=\"9\" fill=\"#14213D\"/>\n<path d=\"M14 78 l12 -10 l-4 14 l12 -6 M106 78 l-12 -10 l4 14 l-12 -6\" fill=\"none\" stroke=\"#2F6FED\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n<path d=\"M96 26 l10 -10 M24 22 l-10 -8\" stroke=\"#2F6FED\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n<text x=\"60\" y=\"113\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"900\" font-size=\"12\" fill=\"#14213D\" stroke=\"#fff\" stroke-width=\"4\" paint-order=\"stroke\" stroke-linejoin=\"round\">Bez napięcia?!</text></svg>"}];
const stSrc=(id)=>{const s=STK.find((x)=>x.id===id);return s?"data:image/svg+xml;utf8,"+encodeURIComponent(s.svg):"";};
window.IQ = {
  STK, stSrc,
  SITE_PAL, siteCols, setSiteCol, COL_L4: "#F7C9CC", COL_URLOP: "#E6DEFB",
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
  zakupy() {
    let S = {}; try { S = JSON.parse(localStorage.getItem("iqZakupy") || "{}"); } catch {}
    const L = [
      ["z1", "Kabel YDY 5x16 · 300 m", "Hala Wilanów", "Adam Z.", 12500, "Elektro-Max", "new", "dziś 7:20"],
      ["z2", "Mufa światłowodowa 24 włókna · 6 szt.", "Światłowód Ursynów", "Bartosz G.", 3840, "FiberTech Systems", "new", "dziś 6:55"],
      ["z3", "Koryto kablowe 200 mm · 40 m", "Biurowiec Mokotów", "Marcin M.", 2960, "Elektrohurt", "new", "wczoraj"],
      ["z4", "Wiertła SDS-plus, komplet", "Szkoła", "Krzysztof S.", 480, "Hilti Polska", "new", "wczoraj"],
      ["z5", "Rura HDPE 40 mm · 10 rolek", "RĘKA", "Jan W.", 6200, "Rury i Kanalizacje", "ok", "18 gru"],
      ["z6", "Taśma izolacyjna i opaski", "Hala Wilanów", "Tomasz K.", 215, "Elektro-Max", "mag", "17 gru"]];
    return L.map((x) => ({ id: x[0], name: x[1], site: x[2], who: x[3], amount: x[4], supplier: x[5], when: x[7], st: S[x[0]] || x[6] }));
  },
  setZ(id, st) { let S = {}; try { S = JSON.parse(localStorage.getItem("iqZakupy") || "{}"); } catch {} S[id] = st; try { localStorage.setItem("iqZakupy", JSON.stringify(S)); } catch {} },
  pins() {
    let p = null; try { p = JSON.parse(localStorage.getItem("iqPins") || "null"); } catch {}
    if (!p || !Array.isArray(p.g) || !Array.isArray(p.p)) p = { g: ["Czat.dc.html", "CzatBudowy.dc.html", "CzatGrupa.dc.html", "CzatBiuro.dc.html"], p: ["AI", "Marek N.", "Adam Z.", "Paweł K."], v: 2 };
    if (p.v !== 2) { p.v = 2; if (!p.p.includes("AI")) p.p.unshift("AI"); }
    return p;
  },
  savePins(p) { try { localStorage.setItem("iqPins", JSON.stringify(p)); } catch {} },
  chatUi(self, o, cur) {
    const IQ = this, MAX = 5, MAXG = 5;
    const G = [["Czat.dc.html", "Cała firma", 2, "#2F6FED", "#fff"], ["CzatBudowy.dc.html", "Hala Wilanów", 1, "#FFC93C", "#14213D"], ["CzatGrupa.dc.html", "Ekipa z Otwocka", 0, "#6D4AE8", "#fff"], ["CzatBiuro.dc.html", "Biuro", 0, "#12805A", "#fff"],
      ["CzatUrsynow.dc.html", "Światłowód Ursynów", 0, "#0E7490", "#fff"], ["CzatMokotow.dc.html", "Biurowiec Mokotów", 0, "#C2410C", "#fff"], ["CzatSzkola.dc.html", "Szkoła", 0, "#475569", "#fff"], ["CzatReka.dc.html", "RĘKA", 0, "#9D174D", "#fff"]];
    const PE = [["Asystent.dc.html", "ai", "AI", "AI", "asystent AI", 0], ["DmMarekN.dc.html", "blue", "MN", "Marek N.", "kierownik", 2], ["DmPiotrW.dc.html", "blue", "PW", "Piotr W.", "elektryk", 0], ["DmAdamZ.dc.html", "blue", "AZ", "Adam Z.", "elektryk", 0], ["DmTomaszK.dc.html", "blue", "TK", "Tomasz K.", "elektryk", 0], ["DmPawelK.dc.html", "blue", "PK", "Paweł K.", "elektryk", 0], ["DmLukaszW.dc.html", "blue", "ŁW", "Łukasz W.", "elektryk", 0], ["DmJanW.dc.html", "green", "JW", "Jan W.", "światłowody", 0], ["DmMichalD.dc.html", "green", "MD", "Michał D.", "światłowody", 0], ["DmKrzysztofS.dc.html", "green", "KS", "Krzysztof S.", "spawacz", 0], ["DmRafalJ.dc.html", "green", "RJ", "Rafał J.", "kierowca", 0], ["DmKarolL.dc.html", "green", "KL", "Karol L.", "pomocnik", 0], ["DmMarcinM.dc.html", "orange", "MM", "Marcin M.", "elektryk", 0], ["DmGrzegorzK.dc.html", "orange", "GK", "Grzegorz K.", "pomocnik", 0], ["DmDariuszP.dc.html", "orange", "DP", "Dariusz P.", "elektryk SEP", 0], ["DmBartoszG.dc.html", "orange", "BG", "Bartosz G.", "monter", 0], ["DmEwaN.dc.html", "purple", "EN", "Ewa N.", "biuro", 0]];
    const P = IQ.pins();
    const keepOpen = () => { const d = document.querySelector("details.dd"); if (d) d.setAttribute("open", ""); };
    const upd = (fn, reopen) => { fn(P); IQ.savePins(P); self.state.pinMsg = ""; self.state.ddMsg = ""; self.setState({ _p: Date.now() }); if (reopen) keepOpen(); };
    const gmap = (g) => { const on = P.g.includes(g[0]); return { href: g[0], name: g[1], cls: cur === g[0] ? "cur" : "", un: g[2], hasUn: g[2] > 0, on, fill: on ? "#FFC93C" : "none", stk: on ? "#FFC93C" : "rgba(255,255,255,.6)", lbl: (on ? "Odepnij: " : "Przypnij: ") + g[1],
      tog: () => { if (!on && P.g.length >= MAXG) { self.state.ddMsg = "Masz już " + MAXG + " przypięte czaty. Odepnij któryś, żeby przypiąć następny."; self.setState({ _p: Date.now() }); keepOpen(); return; } upd((p) => { p.g = on ? p.g.filter((x) => x !== g[0]) : p.g.concat(g[0]); }, true); } }; };
    o.pinG = P.g.map((f) => G.find((x) => x[0] === f)).filter(Boolean).map(gmap);
    o.otherG = G.filter((x) => !P.g.includes(x[0])).map(gmap);
    o.ddMsg = self.state.ddMsg || ""; o.hasDdMsg = !!o.ddMsg;
    // zakladki na krawedziach: przypiete czaty grupowe oprocz biezacego
    const pinned = P.g.map((f) => G.find((x) => x[0] === f)).filter(Boolean).filter((g) => g[0] !== cur);
    o.homeOn = pinned.some((g) => g[0] === "Czat.dc.html");
    const right = pinned.filter((g) => g[0] !== "Czat.dc.html");
    const n = right.length, GAP = 4, AV = 500, H = n ? Math.min(126, Math.floor((AV - (n - 1) * GAP) / n)) : 0, span = n * H + (n - 1) * GAP;
    o.edgesR = right.map((g, i) => ({ href: g[0], name: g[1], css: "height:" + H + "px;margin-top:" + Math.round(-span / 2 + i * (H + GAP)) + "px;background:" + g[3] + ";color:" + g[4] + ";font-size:11px" }));
    const pmap = (e) => { const on = P.p.includes(e[3]); const ai = e[1] === "ai"; return { href: e[0], cls: e[1], ini: e[2], name: ai ? "Asystent AI" : e[3], first: ai ? "AI" : e[3].split(" ")[0], role: e[4], un: e[5], hasUn: e[5] > 0, isAi: ai, notAi: !ai, on, pill: on ? "Przypięty" : "Przypnij", pbg: on ? "#FFC93C" : "#E3E8F2", lbl: (on ? "Odepnij: " : "Przypnij: ") + (ai ? "Asystent AI" : e[3]),
      tog: () => { if (!on && P.p.length >= MAX) { self.state.pinMsg = "Masz już " + MAX + " przypiętych kafli. Odepnij kogoś (także AI), żeby przypiąć następną."; self.setState({ _p: Date.now() }); return; } upd((p) => { p.p = on ? p.p.filter((x) => x !== e[3]) : p.p.concat(e[3]); }, false); } }; };
    const strip = P.p.map((nm) => PE.find((x) => x[3] === nm)).filter(Boolean);
    // ostatnie rozmowy (prywatne): zapamietujemy odwiedziny ekranow Dm*
    let R = []; try { R = JSON.parse(localStorage.getItem("iqRecent") || "null"); } catch {}
    if (!Array.isArray(R)) R = ["Marek N.", "Adam Z.", "Tomasz K.", "Łukasz W.", "Paweł K."];
    const me = PE.find((x) => x[0] === cur && x[1] !== "ai");
    if (me) { R = [me[3]].concat(R.filter((x) => x !== me[3])).slice(0, 12); try { localStorage.setItem("iqRecent", JSON.stringify(R)); } catch {} }
    const recent = R.map((nm) => PE.find((x) => x[3] === nm)).filter((x) => x && !P.p.includes(x[3]) && x[1] !== "ai").slice(0, Math.max(0, MAX - strip.length));
    const tag = (m, pinned) => Object.assign(m, { pinned, ring: pinned ? "#FFC93C" : "#C9D2E3", alabel: (pinned ? "Rozmowa przypięta: " : "Ostatnia rozmowa: ") + m.name });
    o.stripP = strip.map(pmap).map((m) => tag(m, true)).concat(recent.map(pmap).map((m) => tag(m, false)));
    o.stripEmpty = Array.from({ length: Math.max(0, MAX - strip.length - recent.length) }, () => ({}));
    o.allPeople = strip.map(pmap).concat(PE.filter((x) => !P.p.includes(x[3])).map(pmap));
    o.pinCount = strip.length; o.pinMax = MAX; o.pinMsg = self.state.pinMsg || ""; o.hasPinMsg = !!o.pinMsg;
  },
  go(p) { location.hash = "#" + p; },
  initials(n) { return String(n).split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase(); },
  firstName(n) { return String(n).split(/\s+/)[0]; }
};

// Mini-runtime dla ekranow *.dc.html (szablony <x-dc> + klasa Component).
// --- Trwale zdjecia: blob: -> zmniejszony data-URL zapisywany w localStorage ---
(function(){
  const map={};const origC=URL.createObjectURL.bind(URL);const origSet=Storage.prototype.setItem;
  const fix=v=>{if(typeof v!=="string"||v.indexOf("blob:")<0)return v;return v.replace(/blob:[^"'\s)]+/g,m=>map[m]||m);};
  Storage.prototype.setItem=function(k,v){let nv=fix(v);try{origSet.call(this,k,nv);}catch(e){if(nv!==v||/blob:/.test(v)){try{origSet.call(this,k,v.replace(/blob:[^"'\s)]+/g,""));}catch(_){}}}};
  const rewrite=(b,d)=>{try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);const v=localStorage.getItem(k);if(v&&v.indexOf(b)>=0)origSet.call(localStorage,k,v.split(b).join(d));}}catch(e){}};
  URL.createObjectURL=function(o){const u=origC(o);try{if(o&&/^image\//.test(o.type||"")){const im=new Image();im.onload=()=>{try{const M=900,r=Math.min(1,M/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext("2d").drawImage(im,0,0,c.width,c.height);const d=c.toDataURL("image/jpeg",0.7);map[u]=d;rewrite(u,d);}catch(e){}};im.src=u;}}catch(e){}return u;};
  document.addEventListener("change",e=>{const t=e.target;if(t&&t.type==="file"&&t.files&&t.files[0]){let n=document.getElementById("iqToast");if(!n){n=document.createElement("div");n.id="iqToast";n.style.cssText="position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#14213D;color:#fff;font:700 13px sans-serif;padding:10px 16px;border-radius:14px;z-index:99999;max-width:80%";document.body.appendChild(n);}n.textContent="Wybrano: "+t.files[0].name;n.style.display="block";clearTimeout(n._t);n._t=setTimeout(()=>n.style.display="none",2200);}},true);
})();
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

const isDesk = () => { try { return localStorage.getItem("iqView") === "desk"; } catch { return false; } };
const IC_PC = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8 21h8M12 16.5V21"/></svg>';
const IC_PH = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>';
function side() {
  let sd = document.getElementById("iqSide");
  if (!isDesk()) { if (sd) sd.remove(); return; }
  if (!sd) { sd = document.createElement("div"); sd.id = "iqSide"; root.prepend(sd); }
  const L = [["Dziś", "Main.dc.html"], ["Tablica", "Tablica.dc.html"], ["Budowa", "Budowa.dc.html"], ["Czat", "Czat.dc.html"], ["Więcej", "Wiecej.dc.html"]];
  sd.style.cssText = "position:fixed;left:0;top:0;bottom:0;width:220px;background:#14213D;color:#fff;display:flex;flex-direction:column;gap:6px;padding:18px 14px;box-sizing:border-box;font:800 15px 'Plus Jakarta Sans',sans-serif;z-index:50";
  sd.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px"><span style="font-size:18px">IQ Ekipa</span><button data-view="mob" aria-label="Wersja mobilna" title="Wersja mobilna" style="width:42px;height:42px;border-radius:12px;border:0;background:#FFC93C;color:#14213D;display:grid;place-items:center;cursor:pointer">' + IC_PH + '</button></div>' +
    L.map(([n, h]) => '<a href="' + h + '" style="color:#fff;text-decoration:none;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.08)">' + n + '</a>').join("") +
    '<div style="margin-top:auto;font:500 12px sans-serif;opacity:.7">Wersja komputerowa</div>';
}
function fit() {
  const d = isDesk(), w = window.innerWidth - (d ? 220 : 0);
  const s = Math.min(w / FRAME_W, window.innerHeight / FRAME_H, d ? 1.6 : 1.5);
  frame.style.transform = `scale(${s})`;
  root.style.paddingLeft = d ? "220px" : "";
  root.style.boxSizing = "border-box";
  if (d) root.style.background = "#E3E8F2"; else root.style.background = "";
  side();
}

export function mount() {
  root = document.getElementById("proto");
  root.innerHTML = `<div id="frame"></div>`;
  frame = document.getElementById("frame");
  fit();
  window.addEventListener("resize", fit);
  root.addEventListener("click", (ev) => {
    const vb = ev.target.closest && ev.target.closest("[data-view]");
    if (vb) { ev.preventDefault(); try { localStorage.setItem("iqView", vb.getAttribute("data-view") === "desk" ? "desk" : "mob"); } catch {} fit(); return; }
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
  if (/^(Czat|Dm|Zdjecia)/.test(name)) {
    const PK = ["added", "edits", "dels", "reacts"], key = "iqSt:" + name;
    try { Object.assign(inst.state, JSON.parse(localStorage.getItem(key) || "{}")); } catch {}
    const ss0 = inst.setState.bind(inst);
    inst.setState = (p) => { ss0(p); try { const o = {}; for (const k of PK) if (inst.state[k] !== undefined) o[k] = inst.state[k]; localStorage.setItem(key, JSON.stringify(o)); } catch {} };
  }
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
const STK=[{"id":"b02","name":"Kebab król","img":"b02.webp","cat":"j"},{"id":"b03","name":"Idziemy do sklepu?","img":"b03.webp","cat":"j"},{"id":"s13","name":"Pingwin energetyk","img":"s13.webp","cat":"j"},{"id":"s03","name":"Żaba myśli","img":"s03.webp","cat":"m"},{"id":"s05","name":"Żaba OK","img":"s05.webp","cat":"m"},{"id":"s07","name":"Kot gangster","img":"s07.webp","cat":"m"},{"id":"s08","name":"Gołąb cool","img":"s08.webp","cat":"m"},{"id":"s09","name":"Kapibara","img":"s09.webp","cat":"m"},{"id":"s10","name":"Gęś wrzeszczy","img":"s10.webp","cat":"m"},{"id":"s12","name":"Szkielet","img":"s12.webp","cat":"m"},{"id":"s18","name":"Troll","img":"s18.webp","cat":"m"},{"id":"s19","name":"Kot w szoku","img":"s19.webp","cat":"m"},{"id":"s21","name":"Krasnal dab","img":"s21.webp","cat":"m"},{"id":"s23","name":"Kot płacze","img":"s23.webp","cat":"m"},{"id":"p01","name":"Małpa na koparce","img":"p01.webp","cat":"p"},{"id":"p02","name":"Małpa z łopatą","img":"p02.webp","cat":"p"},{"id":"p03","name":"Dzik palacz","img":"p03.webp","cat":"p"},{"id":"p04","name":"Żaba kciuk","img":"p04.webp","cat":"p"},{"id":"p05","name":"Kret z młotem","img":"p05.webp","cat":"p"},{"id":"p06","name":"Żaba na taczce","img":"p06.webp","cat":"p"},{"id":"p07","name":"Szop z cegłą","img":"p07.webp","cat":"p"},{"id":"p08","name":"Kot z planem","img":"p08.webp","cat":"p"},{"id":"p09","name":"Gołąb z rulonem","img":"p09.webp","cat":"p"},{"id":"p10","name":"Jeż spawacz","img":"p10.webp","cat":"p"},{"id":"p11","name":"Małpa z betoniarką","img":"p11.webp","cat":"p"},{"id":"p12","name":"Kot śpi na cegłach","img":"p12.webp","cat":"p"},{"id":"p13","name":"Dzik z megafonem","img":"p13.webp","cat":"p"},{"id":"p14","name":"Żaba z projektem","img":"p14.webp","cat":"p"},{"id":"p15","name":"Pingwin z poziomicą","img":"p15.webp","cat":"p"},{"id":"p16","name":"Kret w dołku","img":"p16.webp","cat":"p"},{"id":"p17","name":"Pies z młotkiem","img":"p17.webp","cat":"p"},{"id":"p18","name":"Szkielet murarz","img":"p18.webp","cat":"p"},{"id":"p19","name":"Gęś z rurą","img":"p19.webp","cat":"p"},{"id":"p20","name":"Żaba zmęczona","img":"p20.webp","cat":"p"},{"id":"z01","name":"Betoniarka","img":"z01.webp","cat":"z"},{"id":"z02","name":"Murek z kielnią","img":"z02.webp","cat":"z"},{"id":"z03","name":"Taczka z ziemią","img":"z03.webp","cat":"z"},{"id":"z04","name":"Pachołek","img":"z04.webp","cat":"z"},{"id":"z05","name":"Barierka","img":"z05.webp","cat":"z"},{"id":"z06","name":"Znak roboty","img":"z06.webp","cat":"z"},{"id":"z07","name":"Żuraw","img":"z07.webp","cat":"z"},{"id":"z08","name":"Budowa","img":"z08.webp","cat":"z"},{"id":"z09","name":"Toaleta WC","img":"z09.webp","cat":"z"},{"id":"z10","name":"Miarka","img":"z10.webp","cat":"z"},{"id":"z11","name":"Poziomica","img":"z11.webp","cat":"z"},{"id":"z12","name":"Plan domu","img":"z12.webp","cat":"z"},{"id":"z13","name":"Kask w okularach","img":"z13.webp","cat":"z"},{"id":"z14","name":"Pustaki","img":"z14.webp","cat":"z"}];
const lsj = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "") || d; } catch (e) { return d; } };
const lss = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const stkAll = () => { const del = lsj("iqStkDel", []), cat = lsj("iqStkCat", {}), cu = lsj("iqStkCustom", []); return STK.filter((s) => del.indexOf(s.id) < 0).map((s) => Object.assign({}, s, { cat: cat[s.id] || s.cat })).concat(cu.map((s) => Object.assign({}, s, { cat: cat[s.id] || s.cat }))); };
const stSrc = (id) => { const s = STK.find((x) => x.id === id) || lsj("iqStkCustom", []).find((x) => x.id === id); return s ? (s.img ? "stickers/" + s.img : (s.src || ("data:image/svg+xml;utf8," + encodeURIComponent(s.svg || "")))) : ""; };
const stkDel = (id) => { const cu = lsj("iqStkCustom", []); if (cu.some((x) => x.id === id)) lss("iqStkCustom", cu.filter((x) => x.id !== id)); else { const d = lsj("iqStkDel", []); if (d.indexOf(id) < 0) d.push(id); lss("iqStkDel", d); } };
const stkSetCat = (id, c) => { const m = lsj("iqStkCat", {}); m[id] = c; lss("iqStkCat", m); };
const stkAdd = (name, cat, src) => { const cu = lsj("iqStkCustom", []); cu.push({ id: "u" + Date.now().toString(36), name, cat, src }); lss("iqStkCustom", cu); };
const stkRestore = () => lss("iqStkDel", []);
const stkDelCount = () => lsj("iqStkDel", []).length;
window.IQ = {
  STK, stSrc, stkAll, stkDel, stkSetCat, stkAdd, stkRestore, stkDelCount,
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

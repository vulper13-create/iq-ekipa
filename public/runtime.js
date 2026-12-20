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

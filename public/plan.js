/* Pojedyncze plany wczytane przez uzytkownika: obraz w IndexedDB "iqPlans", rewizje, miara, pinezki i rysunki. Ogladanie: ekran Projekt (Hala Wilanow) albo PlanMoj (pozostale budowy). */
const F = "'Plus Jakarta Sans',sans-serif", K0 = 0.39, TOP = 115, MON = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"], DEMO = "Hala Wilanów";
const idb = () => new Promise((res, rej) => { const r = indexedDB.open("iqPlans", 1); r.onupgradeneeded = () => { r.result.createObjectStore("m"); r.result.createObjectStore("f"); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = async (st, mode, fn) => { const d = await idb(); try { return await new Promise((res, rej) => { const t = d.transaction(st, mode), q = fn(t); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error || new Error("idb")); }); } finally { d.close(); } };
const toast = (t) => window.IQ.toast(t), redraw = () => { try { window.IQ.redraw(); } catch {} };
const iso = (d = new Date()) => d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
const num = (t) => { const v = parseFloat(String(t || "").replace(/\s/g, "").replace(",", ".")); return v > 0 ? v : 0; };
const m2 = (v) => v.toFixed(2).replace(".", ",") + " m";
const el = (tag, css, txt) => { const e = document.createElement(tag); e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
let list = null, busy = 0;
const load = async () => { if (list || busy) return; busy = 1; try { list = await tx("m", "readonly", (t) => t.objectStore("m").getAll()); } catch { list = []; } busy = 0; redraw(); };
const put = (p) => tx("m", "readwrite", (t) => t.objectStore("m").put(p, p.id)).catch(() => toast("Brak miejsca w telefonie. Zmian na planie nie zapisano."));
const lvl = (f) => { const t = f.toLowerCase(); return /piwnic|garaż|podziem|^-\d/.test(t) ? -1 : /parter/.test(t) ? 0 : /^iii\b|^3/.test(t) ? 3 : /^ii\b|^2/.test(t) ? 2 : /^iv\b|^4/.test(t) ? 4 : /^i\b|^1/.test(t) ? 1 : /dach/.test(t) ? 99 : 50; };
const forSite = (n) => { load(); return (list || []).filter((p) => p.site === n).sort((a, b) => lvl(a.floor) - lvl(b.floor) || a.ts - b.ts); };
const last = (p) => p.revs[p.revs.length - 1];
const units = (r) => Math.min(1000 / r.w, 560 / r.h); /* jednostki planu (1000 x 560) na piksel obrazu */

/* ---------- ogladanie ---------- */
const moj = () => /^#?PlanMoj/.test(location.hash);
const ctx = () => (moj() ? sessionStorage.getItem("iqPlanSite") || "" : DEMO);
const go = (site, id) => { try { sessionStorage.setItem("iqPlanSite", site); if (id) localStorage.setItem("iqPlanLast", JSON.stringify({ ...JSON.parse(localStorage.getItem("iqPlanLast") || "{}"), [site]: id })); } catch {} location.hash = site === DEMO ? "Projekt.dc.html" : "PlanMoj.dc.html"; };
let showCmp = "";
function join(C, self) {
  const site = ctx(), own = forSite(site), demo = site === DEMO, n0 = C.sheets.length, L = {};
  if (!demo) { C.pins = []; C.notes = []; C.changes = []; }
  if (demo && own.length) C.sheets.forEach((s) => { s.label = "Przykład · " + s.label; });
  own.forEach((p, i) => { L[p.floor] = (L[p.floor] || 0) + 1; const r = last(p), k = n0 + i, W = p.w || {}; C.sheets.push({ label: p.floor + (L[p.floor] > 1 ? " (" + L[p.floor] + ")" : ""), short: "P", sub: "Rev. " + r.id + " · " + r.d }); C.pins = C.pins.concat((W.pins || []).map((q) => ({ ...q, sh: k }))); C.notes = (C.notes || []).concat((W.notes || []).map((q) => ({ ...q, sh: k }))); });
  C.ns = 3; const nav = own.map((p, i) => n0 + i).concat(demo ? C.sheets.slice(0, n0).map((s, i) => i) : []);
  let st = nav[0] || 0; try { const id = JSON.parse(localStorage.getItem("iqPlanLast") || "{}")[site], i = own.findIndex((p) => p.id === id); if (i >= 0) st = n0 + i; } catch {}
  const s = self.state || (self.state = {}); let DM = {}; if (demo) try { DM = JSON.parse(localStorage.getItem("iqPlanDemo") || "{}"); } catch {}
  if (DM.pins) C.pins = DM.pins.concat(C.pins.filter((q) => q.sh >= n0)); if (DM.notes) C.notes = DM.notes.concat(C.notes.filter((q) => q.sh >= n0));
  if (list && !self._own) { self._own = 1; const a = { ...(DM.strokes || {}), ...(s.strokes || {}) }, b = { ...(DM.meas || {}), ...(s.meas || {}) }; own.forEach((p, i) => { a[n0 + i] = (p.w || {}).strokes || []; b[n0 + i] = (p.w || {}).meas || []; }); s.strokes = a; s.meas = b; self._ref = [s.pins, s.notes, a, b]; if (showCmp && own.some((p) => p.id === showCmp)) s.cmp = true; showCmp = ""; }
  const sheet = s.sheet == null ? st : s.sheet, p = own[sheet - n0] || null; self._sheet = sheet;
  const pick = (s.revPick || {})[sheet], r = p && (p.revs.find((x) => x.id === pick) || last(p)), ri = p ? p.revs.indexOf(r) : -1;
  const PL = { site, moj: moj(), own, demo, nav, n0, sheet, p, r, ri, mpu: p ? r.mpu || 0 : C.mpu, none: !nav.length,
    def(FS, d) { if (!p) return d; const u = units(r) * K0, w = r.w * u, h = r.h * u, VW = FS ? 844 : 390, VH = FS ? 390 : 434, k = Math.max(0.8, Math.min(8, Math.min((VW - 16) / w, (VH - (FS ? 20 : 70)) / h))); return { s: k, x: VW / 2 - 195 * k, y: (FS ? VH / 2 : VH / 2 + 22) - (TOP + 280 * K0) * k }; } };
  self._pl = PL; return PL;
}
/* zapis pinezek, dymkow, rysunkow i pomiarow przy planie */
const small = async (u) => { if (!/^blob:/.test(u)) return u; try { const b = await createImageBitmap(await (await fetch(u)).blob()), k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = b.width * k; c.height = b.height * k; c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.75); } catch { return ""; } };
let tm = 0; const dirty = new Set();
const flush = async () => { clearTimeout(tm); tm = 0; const D = [...dirty]; dirty.clear(); for (const p of D) { for (const q of (p.w && p.w.pins) || []) for (const k of ["photos", "mph"]) if ((q[k] || []).some((u) => /^blob:/.test(u))) q[k] = (await Promise.all(q[k].map(small))).filter(Boolean); await put(p); } };
function keep(self) {
  const PL = self._pl, s = self.state; if (!PL || !self._own || !(PL.own.length || PL.demo)) return; const R = [s.pins, s.notes, s.strokes, s.meas]; if (R.every((x, i) => x === self._ref[i])) return; self._ref = R;
  PL.own.forEach((p, i) => { const k = PL.n0 + i, W = p.w || {}; p.w = { pins: s.pins ? s.pins.filter((q) => q.sh === k).map((q) => ({ ...q })) : W.pins || [], notes: s.notes ? s.notes.filter((q) => q.sh === k) : W.notes || [], strokes: (s.strokes || {})[k] || [], meas: (s.meas || {})[k] || [] }; dirty.add(p); });
  if (PL.demo) { const f = (L) => L && L.filter((q) => q.sh < PL.n0), h = (O) => ({ 0: (O || {})[0] || [], 1: (O || {})[1] || [], 2: (O || {})[2] || [] }); let O = {}; try { O = JSON.parse(localStorage.getItem("iqPlanDemo") || "{}"); } catch {} try { localStorage.setItem("iqPlanDemo", JSON.stringify({ pins: f(s.pins) || O.pins, notes: f(s.notes) || O.notes, strokes: h(s.strokes), meas: h(s.meas) })); } catch {} }
  if (dirty.size) { clearTimeout(tm); tm = setTimeout(flush, 400); }
}
window.addEventListener("pagehide", () => { if (tm) flush(); });
/* obraz planu: jeden element na cale ogladanie, zeby nie dekodowac go przy kazdym odswiezeniu */
const IM = new Map();
const image = (key) => { if (IM.has(key)) return IM.get(key); const im = new Image(); im.alt = ""; IM.set(key, im); while (IM.size > 3) { const k = IM.keys().next().value; URL.revokeObjectURL(IM.get(k).src); IM.delete(k); } tx("f", "readonly", (t) => t.objectStore("f").get(key)).then((b) => { if (b) im.src = URL.createObjectURL(b); else im.dataset.bad = "1"; }).catch(() => {}); return im; };
function mount(frame, inst) {
  const PL = inst && inst._pl; if (!PL) return;
  const box = frame.querySelector("#iqOwn");
  if (box && PL.p) { const cmp = inst.state.cmp && PL.r.diff, im = image(PL.p.id + ":" + PL.r.k + (cmp ? ":d" : "")), u = units(PL.r) * K0, w = PL.r.w * u, h = PL.r.h * u; im.style.cssText = `position:absolute;left:${(390 - w) / 2}px;top:${(218.4 - h) / 2}px;width:${w}px;height:${h}px;max-width:none;box-shadow:0 0 0 .5px #9AA6BD;background:#fff`; box.replaceChildren(im); }
  if (!PL.moj) return;
  const x = window.IQ.S.all().find((s) => s.n === PL.site), h = frame.querySelector(".top h1"); if (h) h.textContent = PL.site; if (!x) return; if (window.IQ.S.curId() !== x.id) window.IQ.S.pick(x.id);
  const map = { "Budowa.dc.html": x.page, "Harmonogram.dc.html": "HarmonogramBudowy.dc.html", "Zdjecia.dc.html": "ZdjeciaBudowy.dc.html", "Historia.dc.html": "HistoriaBudowy.dc.html", "Projekt.dc.html": "PlanMoj.dc.html" };
  frame.querySelectorAll(".seg a, .top a[aria-label=Wróć]").forEach((a) => { const t = map[a.getAttribute("href")]; if (t) a.setAttribute("href", t); });
  frame.querySelectorAll(".dl2 a").forEach((a) => a.classList.toggle("cur", a.textContent === PL.site));
}
/* miara: ostatni zmierzony odcinek ma w rzeczywistosci tyle metrow */
function calib(self) {
  const PL = self._pl, M = ((self.state.meas || {})[PL.sheet] || []).slice(-1)[0]; if (!PL.p) return; if (!M) { toast("Najpierw zmierz odcinek, którego długość znasz."); return; }
  const len = Math.hypot(M.x2 - M.x1, M.y2 - M.y1); if (len < 1) return;
  const S = window.IQ.L.sheet("Kalibracja miary", "Ostatni zmierzony odcinek", null), i = field("np. 5,00", "Prawdziwa długość w metrach"), b = btn("Ustaw miarę", "#14213D", "#fff");
  if (PL.r.mpu) i.value = (len * PL.r.mpu).toFixed(2).replace(".", ","); const ok = () => { const v = num(i.value); if (!v) { i.focus(); return; } PL.r.mpu = v / len; PL.r.cal = "odcinek " + m2(v); put(PL.p); S.close(); toast("Miara ustawiona."); };
  b.addEventListener("click", ok); i.addEventListener("keydown", (e) => { if (e.key === "Enter") ok(); }); S.b.append(el("div", `font:600 13px/1.4 ${F};color:#4A5568`, "Ile metrów ma naprawdę ten odcinek? Pozostałe odległości na tym planie przeliczą się same."), i, b); setTimeout(() => i.focus(), 50);
}
const field = (ph, aria) => { const i = el("input", `box-sizing:border-box;width:100%;height:46px;border:1px solid #C9D2E3;border-radius:12px;padding:0 12px;font:700 16px ${F};color:#14213D;background:#fff`); i.placeholder = ph; i.inputMode = "decimal"; i.setAttribute("aria-label", aria); return i; };
const btn = (t, bg, fg) => el("button", `border:0;border-radius:12px;min-height:46px;padding:0 14px;font:800 14px ${F};background:${bg};color:${fg};cursor:pointer`, t);
const drop = async (id) => { const p = list.find((x) => x.id === id); if (!p) return; list = list.filter((x) => x !== p); dirty.delete(p); await tx(["m", "f"], "readwrite", (t) => { p.revs.forEach((r) => { t.objectStore("f").delete(id + ":" + r.k); t.objectStore("f").delete(id + ":" + r.k + ":d"); }); return t.objectStore("m").delete(id); }).catch(() => {}); };

/* ---------- wczytywanie ---------- */
const N = () => ({ site: "", title: "", floor: "", other: "", ver: null, scale: "1:100", rep: true, cmp: true, ntf: false, cal: null, page: 1 });
let W = N();
const LIM = 14e6; /* piksele: wiecej nie miesci plotno na iPhonie */
const release = () => { if (W.doc) try { W.doc.destroy(); } catch {} if (W.url) URL.revokeObjectURL(W.url); };
const toBlob = (c) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("obraz"))), "image/png"));
async function raster() {
  const job = (W.job = {}); W.busy = "Przygotowuję plan…"; W.err = ""; W.cal = null; redraw();
  try {
    let c = document.createElement("canvas"), pt = 0;
    if (W.doc) { const pg = await W.doc.getPage(W.page), v1 = pg.getViewport({ scale: 1 }), k = Math.min(4500 / Math.max(v1.width, v1.height), Math.sqrt(LIM / (v1.width * v1.height))), vp = pg.getViewport({ scale: k }); c.width = Math.round(vp.width); c.height = Math.round(vp.height); await pg.render({ canvasContext: c.getContext("2d"), viewport: vp, background: "#fff" }).promise; pt = v1.width / c.width; pg.cleanup(); }
    else { const b = await createImageBitmap(W.file), k = Math.min(1, 4500 / Math.max(b.width, b.height), Math.sqrt(LIM / (b.width * b.height))); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); b.close(); }
    if (W.job !== job) return; const blob = await toBlob(c); if (W.job !== job) return; if (W.url) URL.revokeObjectURL(W.url); Object.assign(W, { blob, url: URL.createObjectURL(blob), w: c.width, h: c.height, pt, busy: "" }); c.width = c.height = 0;
  } catch (e) { if (W.job !== job) return; W.busy = ""; W.err = "Nie udało się otworzyć tego pliku."; W.blob = null; }
  redraw();
}
async function choose(f) {
  if (!f) return; const site = W.site, keepF = { floor: W.floor, other: W.other, scale: W.scale, title: W.tt ? W.title : "", tt: W.tt, ver: W.ver }; release(); W = Object.assign(N(), { site }, keepF);
  if (/\.(dwg|dxf)$/i.test(f.name)) { W.err = "Pliku DWG telefon nie otworzy. Zapisz rysunek w programie jako PDF i wczytaj PDF."; return redraw(); }
  if (f.size > 50e6) { W.err = "Plik ma ponad 50 MB. Wczytaj mniejszy albo skorzystaj z „Cały projekt z jednego pliku”."; return redraw(); }
  W.file = f; if (!W.tt) W.title = f.name.replace(/\.[^.]+$/, "").replace(/_+/g, " ").slice(0, 60); W.busy = "Otwieram plik…"; redraw();
  const me = W; if (/\.pdf$/i.test(f.name) || f.type === "application/pdf") try { const d = await window.IQ.prj.pdf(await f.arrayBuffer()); if (W !== me) { d.destroy(); return; } W.doc = d; W.n = d.numPages; } catch { if (W !== me) return; W.busy = ""; W.err = "Nie udało się otworzyć tego PDF."; W.file = null; return redraw(); }
  raster();
}
const scaleN = () => { const m = /1\s*[:\/]\s*(\d+(?:[.,]\d+)?)/.exec(W.scale || ""); return m ? num(m[1]) : 0; };
const byScale = () => (W.pt && scaleN() ? (0.0254 / 72) * W.pt * scaleN() : 0); /* metry na piksel */
const perPx = () => (W.cal ? W.cal.m / W.cal.px : byScale());
const floorNow = () => (W.floor === "*" ? W.other.trim().replace(/\s+/g, " ") : W.floor);
const prev = () => forSite(W.site).find((p) => p.floor.toLowerCase() === floorNow().toLowerCase());
const clean = (v) => String(v || "").trim().replace(/^rev(izja|\.)?\s*/i, "").slice(0, 12);
const nextVer = () => { const p = prev(), id = p && W.rep ? last(p).id : ""; return "Rev. " + (/^[A-Y]$/i.test(id) ? String.fromCharCode(id.toUpperCase().charCodeAt(0) + 1) : /^\d+$/.test(id) ? +id + 1 : id ? id + "+1" : "A"); };

/* porownanie dwoch rewizji: czerwone = zniknelo, zielone = doszlo, szare = bez zmian */
async function diff(a, b) {
  const A = await createImageBitmap(a), B = await createImageBitmap(b), k = Math.min(1, 2400 / Math.max(B.width, B.height)), w = Math.round(B.width * k), h = Math.round(B.height * k), c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true });
  const dark = (im) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (let i = 0, j = 0; j < m.length; i += 4, j++) m[j] = Math.min(d[i], d[i + 1], d[i + 2]) < 170 ? 1 : 0; return m; };
  const fat = (m) => { const R = 3, t = new Uint8Array(m.length), o = new Uint8Array(m.length); for (let y = 0; y < h; y++) for (let x = 0, z = -99; x < w + R; x++) { if (x < w && m[y * w + x]) z = x; if (x >= R && z >= x - 2 * R) t[y * w + x - R] = 1; } for (let x = 0; x < w; x++) for (let y = 0, z = -99; y < h + R; y++) { if (y < h && t[y * w + x]) z = y; if (y >= R && z >= y - 2 * R) o[(y - R) * w + x] = 1; } return o; };
  const ma = dark(A), mb = dark(B), fa = fat(ma), fb = fat(mb), im = g.createImageData(w, h), d = im.data; let ch = 0;
  for (let j = 0, i = 0; j < ma.length; j++, i += 4) { let r = 255, q = 255, s = 255; if (mb[j] && !fa[j]) { r = 18; q = 128; s = 90; ch++; } else if (ma[j] && !fb[j]) { r = 214; q = 40; s = 57; ch++; } else if (mb[j]) { r = 176; q = 184; s = 198; } d[i] = r; d[i + 1] = q; d[i + 2] = s; d[i + 3] = 255; }
  g.putImageData(im, 0, 0); return { blob: await toBlob(c), ch };
}
async function save() {
  if (W.busy) return; const fail = (t) => { W.err = t; redraw(); }, fl = floorNow(), v = clean(W.ver == null ? nextVer() : W.ver);
  if (!W.blob) return fail("Najpierw wybierz plik planu."); if (!fl) return fail(W.floor === "*" ? "Wpisz własną nazwę kondygnacji." : "Wybierz kondygnację."); if (!v) return fail("Wpisz wersję, np. Rev. A.");
  const old = prev(), rep = !!old && W.rep; if (rep && old.revs.some((r) => r.id.toLowerCase() === v.toLowerCase())) return fail("Wersja „Rev. " + v + "” tej kondygnacji już jest. Wpisz inną.");
  W.err = ""; W.busy = "Zapisuję…"; redraw(); const d = new Date(), px = perPx(), me = localStorage.getItem("iqName") || "Ty", u = units(W);
  const r = { k: Date.now().toString(36), id: v, d: d.getDate() + " " + MON[d.getMonth()], by: me, name: W.title.trim() || fl, w: W.w, h: W.h, mpu: px ? px / u : 0, cal: W.cal ? "odcinek " + m2(W.cal.m) : px ? "skala 1:" + scaleN() : "" };
  if (rep && !W.cal) { const q = last(old); if (/^odcinek/.test(q.cal) && Math.abs(q.w / q.h - W.w / W.h) < 0.005) { r.mpu = q.mpu; r.cal = q.cal; } } /* ten sam format arkusza: recznie ustawiona miara zostaje */
  try {
    if (tm) await flush(); let df = null, note = "";
    if (rep && W.cmp) { const q = last(old), same = Math.abs(q.w / q.h - W.w / W.h) < 0.02 * (W.w / W.h), b = same && (await tx("f", "readonly", (t) => t.objectStore("f").get(old.id + ":" + q.k))); if (b) { W.busy = "Szukam zmian…"; redraw(); df = await diff(b, W.blob); r.diff = 1; r.vs = q.id; r.same = !df.ch; } else note = " Nowy arkusz ma inny format, więc zmian nie da się pokazać."; }
    const p = rep ? { ...old, revs: old.revs.concat([r]) } : { id: "p" + Date.now().toString(36), site: W.site, floor: fl, ts: Date.now(), revs: [r], w: {} };
    await tx(["m", "f"], "readwrite", (t) => { t.objectStore("f").put(W.blob, p.id + ":" + r.k); if (df) t.objectStore("f").put(df.blob, p.id + ":" + r.k + ":d"); return t.objectStore("m").put(p, p.id); });
    list = list.filter((x) => x !== old || !rep).concat([p]); showCmp = df ? p.id : "";
    window.IQ.addRec({ kind: "WczytajPlan", title: "Wczytany plan", site: W.site, fields: [["Nazwa planu", r.name], ["Kondygnacja", fl], ["Wersja", "Rev. " + v]], photos: [], files: [] });
    let msg = "Plan zapisany w telefonie." + note; if (W.ntf && canNtf()) { window.IQ.chat.send("G:" + W.site, { text: "📐 " + (rep ? "Nowa wersja planu" : "Nowy plan") + ": " + r.name + " · " + fl + " · Rev. " + v }); msg += " Wiadomość poszła na czat."; }
    const site = W.site; release(); W = N(); toast(msg); go(site, p.id);
  } catch (e) { W.busy = ""; fail(/quota/i.test(e && e.name) ? "Brak miejsca w telefonie. Planu nie zapisano." : "Nie udało się zapisać planu."); }
}
const canNtf = () => window.IQ.people().g.includes(W.site);

/* zaznaczanie znanego wymiaru na podgladzie */
function mark() {
  if (!W.blob) { W.err = "Najpierw wybierz plik planu."; return redraw(); }
  const o = el("div", "position:fixed;inset:0;z-index:99960;background:#DDE3EE;display:flex;flex-direction:column;touch-action:none"); o.id = "iqCal"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Kalibracja miary");
  const top = el("div", `background:#14213D;color:#fff;padding:calc(12px + env(safe-area-inset-top)) 14px 12px;font:700 14px/1.35 ${F};display:flex;gap:10px;align-items:center`), msg = el("div", "flex:1"), x = btn("Anuluj", "#E3E8F2", "#14213D"); msg.setAttribute("role", "status"); top.append(msg, x);
  const box = el("div", "flex:1;position:relative;overflow:hidden;min-height:0;touch-action:none"), im = new Image(), sv = document.createElementNS("http://www.w3.org/2000/svg", "svg"); im.src = W.url; im.style.cssText = "position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;background:#fff"; im.draggable = false; sv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"; box.append(im, sv);
  const bot = el("div", "background:#fff;padding:10px 14px calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px"), r1 = el("div", "display:flex;gap:8px;align-items:center"), i = field("np. 5,00", "Prawdziwa długość w metrach"), un = el("span", `font:800 15px ${F};color:#14213D`, "m"), ok = btn("Gotowe", "#FFC93C", "#14213D"), again = btn("Od nowa", "#E3E8F2", "#14213D"), inf = el("div", `font:600 12.5px/1.35 ${F};color:#4A5568;min-height:17px`); i.style.flex = "1"; i.style.minWidth = "0"; i.style.width = "auto"; r1.append(i, un, again, ok); bot.append(r1, inf); o.append(top, box, bot); document.body.append(o);
  let v = null, P = W.cal ? W.cal.p.slice() : []; if (W.cal) i.value = W.cal.m.toFixed(2).replace(".", ",");
  const fit = () => { const b = box.getBoundingClientRect(), s = Math.min((b.width - 16) / W.w, (b.height - 16) / W.h); v = { s, x: (b.width - W.w * s) / 2, y: (b.height - W.h * s) / 2 }; };
  const len = () => Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y);
  const draw = () => {
    im.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.s})`; const q = P.map((p) => [v.x + p.x * v.s, v.y + p.y * v.s]);
    sv.innerHTML = (q[1] ? `<path d="M${q[0]}L${q[1]}" stroke="#12805A" stroke-width="3" stroke-dasharray="8 4"/>` : "") + q.map((c) => `<circle cx="${c[0]}" cy="${c[1]}" r="11" fill="none" stroke="#12805A" stroke-width="3"/><circle cx="${c[0]}" cy="${c[1]}" r="2.5" fill="#12805A"/>`).join("");
    msg.textContent = !P.length ? "Powiększ palcami i dotknij początku znanego wymiaru." : P.length < 2 ? "Teraz dotknij jego końca." : "Wpisz, ile metrów ma ten odcinek."; const c = byScale();
    inf.textContent = P[1] && c ? "Według skali " + W.scale + " ten odcinek ma " + m2(len() * c) + "." : ""; ok.style.opacity = P[1] && num(i.value) ? "1" : ".5";
  };
  const T = new Map(); let mv = false, st = null;
  const pt = (e) => { const b = box.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const start = () => { const a = [...T.values()]; st = a.length === 2 ? { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, v: { ...v } } : a.length ? { x: a[0].x, y: a[0].y, v: { ...v } } : null; };
  box.addEventListener("pointerdown", (e) => { i.blur(); try { box.setPointerCapture(e.pointerId); } catch {} T.set(e.pointerId, pt(e)); if (T.size === 1) mv = false; else mv = true; start(); });
  box.addEventListener("pointermove", (e) => { if (!T.has(e.pointerId)) return; T.set(e.pointerId, pt(e)); const a = [...T.values()]; if (a.length >= 2 && st.d) { const s = Math.max(0.02, Math.min(6, st.v.s * Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) / st.d)), cx = (a[0].x + a[1].x) / 2, cy = (a[0].y + a[1].y) / 2; v = { s, x: cx - (st.x - st.v.x) * s / st.v.s, y: cy - (st.y - st.v.y) * s / st.v.s }; } else { if (!mv && Math.hypot(a[0].x - st.x, a[0].y - st.y) < 7) return; mv = true; v = { s: v.s, x: st.v.x + a[0].x - st.x, y: st.v.y + a[0].y - st.y }; } draw(); });
  const up = (e) => { if (!T.has(e.pointerId)) return; const p = pt(e); T.delete(e.pointerId); if (!T.size && !mv && e.type === "pointerup") { const q = { x: (p.x - v.x) / v.s, y: (p.y - v.y) / v.s }; if (q.x >= 0 && q.y >= 0 && q.x <= W.w && q.y <= W.h) { if (P.length < 2) P.push(q); else P[Math.hypot(P[0].x - q.x, P[0].y - q.y) < Math.hypot(P[1].x - q.x, P[1].y - q.y) ? 0 : 1] = q; } } start(); draw(); };
  box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
  box.addEventListener("wheel", (e) => { e.preventDefault(); const p = pt(e), s = Math.max(0.02, Math.min(6, v.s * (e.deltaY < 0 ? 1.2 : 1 / 1.2))); v = { s, x: p.x - (p.x - v.x) * s / v.s, y: p.y - (p.y - v.y) * s / v.s }; draw(); }, { passive: false });
  const close = () => { o.remove(); window.removeEventListener("hashchange", close); }; window.addEventListener("hashchange", close); x.addEventListener("click", close);
  again.addEventListener("click", () => { P = []; draw(); }); i.addEventListener("input", draw);
  const fin = () => { const m = num(i.value); if (!P[1]) { inf.textContent = "Najpierw zaznacz dwa punkty."; return; } if (!m) { i.focus(); return; } if (len() < 2) { inf.textContent = "Punkty są za blisko siebie."; return; } W.cal = { p: P, px: len(), m }; W.err = ""; close(); redraw(); };
  ok.addEventListener("click", fin); i.addEventListener("keydown", (e) => { if (e.key === "Enter") fin(); }); fit(); draw();
}
/* dane ekranu Wczytaj plan */
function form() {
  load(); const L = window.IQ.L, S = window.IQ.S, o = {}; if (!W.site) W.site = (S.by(S.curId()) || {}).n || DEMO;
  const KF = L.names("kond"); if (!W.floor || (W.floor !== "*" && !KF.includes(W.floor))) W.floor = KF[0];
  const own = [...new Set(forSite(W.site).map((p) => p.floor))].filter((f) => !KF.includes(f)), p = prev(), fl = floorNow(), set = (k, v) => () => { W[k] = v; W.err = ""; redraw(); };
  o.site = W.site; o.sSite = (e) => { W.site = e.target.value; redraw(); }; o.file = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; choose(f); };
  o.has = !!W.blob; o.no = !W.blob; o.th = W.url ? "background:#fff url('" + W.url + "') center/contain no-repeat" : ""; o.fn = W.file ? W.file.name : ""; o.busy = !!W.busy; o.busyT = W.busy || ""; o.err = W.err || ""; o.hasErr = !!W.err;
  o.multi = !!W.doc && W.n > 1; o.pgT = "Strona " + W.page + " z " + (W.n || 1); const turn = (d) => () => { const q = W.page + d; if (q < 1 || q > W.n) return; W.page = q; raster(); }; o.pgP = turn(-1); o.pgN = turn(1);
  o.title = W.title; o.sTitle = (e) => { W.title = e.target.value; W.tt = 1; };
  const chip = (n, k, on) => ({ label: n, bg: on ? "#14213D" : "#fff", fg: on ? "#fff" : "#14213D", go: set("floor", k) });
  o.fl = L.pen("kond", KF.map((n) => chip(n, n, W.floor === n)).concat(own.map((n) => ({ ...chip(n, n, W.floor === "*" && W.other === n), go: () => { W.floor = "*"; W.other = n; redraw(); } }))).concat([chip("Inny", "*", W.floor === "*" && !own.includes(W.other))]));
  o.isO = W.floor === "*"; o.other = W.other; o.sOther = (e) => { W.other = e.target.value; }; o.bOther = () => redraw();
  o.ver = W.ver == null ? nextVer() : W.ver; o.sVer = (e) => { W.ver = e.target.value; }; o.scale = W.scale; o.sScale = (e) => { W.scale = e.target.value; }; o.bScale = () => redraw();
  const c = byScale(); o.calT = W.cal ? "Miara ustawiona: zaznaczony odcinek ma " + m2(W.cal.m) + "." : !W.blob ? "Najpierw wybierz plik." : c ? "Teraz miara idzie ze skali " + W.scale + ". Zaznacz znany wymiar, jeśli chcesz ją sprawdzić." : W.doc ? "Wpisz skalę albo zaznacz znany wymiar." : "Zdjęcie nie ma skali. Zaznacz znany wymiar, żeby miara działała.";
  o.calOk = W.cal ? "#0B5F43" : "#4A5568"; o.calB = W.cal ? "Popraw wymiar" : "Zaznacz wymiar na planie"; o.calGo = mark; o.calOp = W.blob ? "1" : ".5";
  const tg = (k, able, t, d, off) => ({ t, d: able ? d : off, on: String(able && W[k]), v: able && W[k] ? "TAK" : "NIE", bg: able && W[k] ? "#12805A" : "#E3E8F2", fg: able && W[k] ? "#fff" : "#14213D", op: able ? "1" : ".55", go: () => { if (!able) { toast(off); return; } W[k] = !W[k]; redraw(); } });
  const none = fl ? "Nie ma jeszcze planu: " + fl + "." : "Najpierw podaj nazwę kondygnacji.";
  o.tgs = [tg("rep", !!p, "Zastąp poprzednią wersję", W.rep ? "Pinezki i rysunki przejdą na nowy plan. Rev. " + (p ? last(p).id : "") + " zostanie w historii." : "Będzie osobnym arkuszem, bez pinezek.", none), tg("cmp", !!p && W.rep, "Pokaż zmiany między wersjami", "Zielone: doszło. Czerwone: zniknęło.", p ? "Działa razem z „Zastąp poprzednią wersję”." : none), tg("ntf", canNtf(), "Powiadom ekipę", "Wiadomość na czacie budowy. Sam plan zostaje na Twoim telefonie.", "Ta budowa nie ma jeszcze swojego czatu.")];
  o.save = save; o.saveOp = W.blob && !W.busy ? "1" : ".6"; return o;
}
window.IQ.plan = { join, keep, mount, calib, form, forSite, go, drop, today: iso, ago: (n) => iso(new Date(Date.now() - n * 864e5)),
  async rename(a, b) { if (!list) { await load(); } for (const p of list || []) if (p.site === a) { p.site = b; await put(p); } } };

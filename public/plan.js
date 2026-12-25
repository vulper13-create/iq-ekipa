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
const forSite = (n) => { load(); return (list || []).filter((p) => p.site === n && !p.px).sort((a, b) => lvl(a.floor) - lvl(b.floor) || (a.ord ?? a.ts) - (b.ord ?? b.ts)); };
const last = (p) => p.revs[p.revs.length - 1];
const units = (r) => Math.min(1000 / r.w, 560 / r.h); /* jednostki planu (1000 x 560) na piksel obrazu */

/* ---------- strony projektow PDF: ten sam zapis pinezek i miary co przy zwyklym planie ---------- */
const lastOf = (site) => { try { return JSON.parse(localStorage.getItem("iqPlanLast") || "{}")[site] || ""; } catch { return ""; } };
const setLast = (site, id) => { if (list && id) { const T = list.filter((x) => x.tmp && x.id !== id && x.site === site); if (T.length) { list = list.filter((x) => !T.includes(x)); tx(["m", "f"], "readwrite", (t) => { T.forEach((x) => { t.objectStore("m").delete(x.id); x.revs.forEach((r) => t.objectStore("f").delete(x.id + ":" + r.k)); }); return t.objectStore("m").count(); }).catch(() => {}); } } try { localStorage.setItem("iqPlanLast", JSON.stringify({ ...JSON.parse(localStorage.getItem("iqPlanLast") || "{}"), [site]: id })); } catch {} };
const LIM = 14e6; /* piksele: wiecej nie miesci plotno na iPhonie */
const kOf = (v) => Math.min(4500 / Math.max(v.width, v.height), Math.sqrt(LIM / (v.width * v.height)));
const proj = (id) => window.IQ.prj.all().find((m) => m.id === id);
/* skala z tabelki rysunkowej; tylko gdy na stronie jest jedna */
async function scaleOf(P) { try { const S = new Set(); (await P.getTextContent()).items.forEach((i) => { const q = /(?:^|[^\d])1\s*:\s*(10|20|25|50|75|100|125|150|200|250|500|1000)(?!\d)/.exec(i.str); if (q) S.add(+q[1]); }); return S.size === 1 ? [...S][0] : 0; } catch { return 0; } }
/* wpis strony projektu; powstaje przy pierwszym otwarciu */
async function rec(m, n) {
  if (m.own) return m.own[n - 1]; if (!list) await load(); const id = "x" + m.id + "-" + n; let p = list.find((x) => x.id === id); if (p) return p;
  const P = await (await window.IQ.prj.docOf(m.id)).getPage(n), v = P.getViewport({ scale: 1 }), k = kOf(v), g = m.pages[n - 1], w = Math.round(v.width * k), h = Math.round(v.height * k), sc = g.draw ? await scaleOf(P) : 0, d = new Date();
  p = list.find((x) => x.id === id); if (p) return p;
  p = { id, site: m.site, px: { m: m.id, n }, floor: g.title, ts: Date.now(), revs: [{ k: "r", id: g.no || "str. " + n, d: "strona " + n, by: m.name, name: g.title, w, h, mpu: sc ? (0.0254 / 72) * sc / Math.min(1000 / v.width, 560 / v.height) : 0, cal: sc ? "skala 1:" + sc + " z rysunku" : "" }], w: {} }; list.push(p); await put(p); return p;
}
async function pagePng(p) { const m = proj(p.px.m); if (!m) throw new Error("brak projektu"); const P = await (await window.IQ.prj.docOf(m.id)).getPage(p.px.n), v = P.getViewport({ scale: 1 }), c = document.createElement("canvas"); c.width = p.revs[0].w; c.height = p.revs[0].h; await P.render({ canvasContext: c.getContext("2d"), viewport: P.getViewport({ scale: c.width / v.width }), background: "#fff" }).promise; const b = await toBlob(c); c.width = c.height = 0;
  try { await tx("f", "readwrite", (t) => t.objectStore("f").put(b, p.id + ":r")); const old = list.filter((x) => x.px && x !== p && x.seen).sort((a, z) => z.seen - a.seen).slice(7); if (old.length) await tx("f", "readwrite", (t) => { old.forEach((x) => t.objectStore("f").delete(x.id + ":r")); return t.objectStore("f").count(); }); } catch {} return b; }
async function openPage(m, n) { try { const p = await rec(m, n); p.seen = Date.now(); if (p.px) put(p); setLast(p.site, p.id); return p; } catch (e) { console.warn("strona", e); toast("Nie udało się otworzyć strony."); return null; } }
/* plany z pliku jako "projekt", zeby wersja PRO umiala je pokazac i nakladac */
const lbl = (p) => p.nm || (p.floor + " · " + last(p).name);
function renameDlg(p, after) {
  const site = p.site, S = window.IQ.L.sheet("Edytuj plan", lbl(p), null), IN = `flex:none;box-sizing:border-box;width:100%;height:46px;border:1px solid #C9D2E3;border-radius:14px;padding:0 14px;font:600 16px ${F};color:#14213D;background:#fff`, lab = (t) => el("div", `font:800 13px ${F};color:#4A5568;margin-top:6px`, t);
  const I = el("input", IN), K = el("input", IN); I.value = lbl(p); I.setAttribute("aria-label", "Nazwa planu"); I.maxLength = 80; K.value = p.floor; K.setAttribute("aria-label", "Kategoria planu"); K.maxLength = 40; S.x.textContent = "Zamknij";
  const done = () => { S.close(true); try { window.IQ.plan.reset(); } catch {} if (after) after(lbl(p)); };
  const ok = btn("Zapisz nazwę i kategorię", "#FFC93C", "#14213D"), rs = btn("Przywróć nazwę z pliku", "#EEF1F7", "#14213D"), up = btn("▲ Wyżej na liście", "#EEF1F7", "#14213D"), dn = btn("▼ Niżej na liście", "#EEF1F7", "#14213D"), del = btn("Usuń ten plan", "#FBE4E6", "#9B1C26");
  [ok, rs, up, dn, del].forEach((b) => { b.style.flex = "none"; });
  const save = (v) => { p.nm = v; const k = K.value.trim(); if (k && k !== p.floor) { p.floor = k; p.ord = Date.now(); } put(p); toast("Zapisano."); done(); };
  ok.addEventListener("click", () => { const v = I.value.trim(); if (!v) return toast("Wpisz nazwę."); save(v === p.floor + " · " + last(p).name ? "" : v); }); rs.addEventListener("click", () => save(""));
  const step = (d) => { const L = forSite(site).filter((x) => x.floor === p.floor), i = L.indexOf(p), q = L[i + d]; if (!q) return toast(d < 0 ? "Już jest na górze." : "Już jest na dole."); const a = p.ord ?? p.ts, b = q.ord ?? q.ts; p.ord = b; q.ord = a; if (p.ord === q.ord) q.ord = p.ord + d * -1; put(p); put(q); toast("Zmieniono kolejność."); done(); };
  up.addEventListener("click", () => step(-1)); dn.addEventListener("click", () => step(1));
  let ask = 0; del.addEventListener("click", () => { if (!ask) { ask = 1; del.textContent = "Na pewno? Znikną pinezki, rysunki i miary"; return; } S.close(true); drop(p.id).then(() => { try { window.IQ.plan.reset(); } catch {} toast("Plan usunięty z telefonu."); if (after) after(null); }); });
  I.addEventListener("keydown", (e) => { if (e.key === "Enter") ok.click(); });
  const fl = [...new Set(forSite(site).map((x) => x.floor))], chips = el("div", "display:flex;flex-wrap:wrap;gap:6px"); fl.forEach((f) => { const c = btn(f, "#EEF1F7", "#14213D"); c.style.minHeight = "38px"; c.addEventListener("click", () => { K.value = f; }); chips.append(c); });
  if (p.tmp) { const sv = btn("Zapisz plan na stałe", "#12805A", "#fff"); sv.style.flex = "none"; sv.addEventListener("click", () => { delete p.tmp; p.revs[0].id = "z czatu"; put(p); toast("Plan zapisany."); done(); }); S.b.append(el("div", `font:700 13px/1.4 ${F};color:#9B1C26`, "Ten plan jest tymczasowy i zniknie po otwarciu innego planu."), sv); }
  S.b.append(lab("Nazwa"), I, lab("Kategoria (piętro lub część)"), K, chips, ok, rs, lab("Kolejność w kategorii"), up, dn, lab("Usuwanie"), del); setTimeout(() => { I.focus(); I.select(); }, 150);
}
const asProj = (site) => { const own = forSite(site); return own.length ? { id: "own:" + site, own, site, name: "Wczytane plany", n: own.length, pages: own.map((p, i) => ({ p: i + 1, title: lbl(p), no: "Rev. " + last(p).id, floor: p.floor, bld: "", cats: ["rzut"], draw: true })), th: {}, sockets: [], txt: own.map((p) => (p.floor + " " + last(p).name).toLowerCase()) } : null; };
const SRC = { async docOf(id) { if (!id.startsWith("own:")) return window.IQ.prj.docOf(id); const own = forSite(id.slice(4)); return { async getPage(n) { const p = own[n - 1], r = last(p), b = await tx("f", "readonly", (t) => t.objectStore("f").get(p.id + ":" + r.k)), im = await createImageBitmap(b), u = units(r), w = r.w * u, h = r.h * u;
  const vp = ({ scale = 1, rotation = 0 }) => { const f = rotation % 180, W = (f ? h : w) * scale, H = (f ? w : h) * scale; return { width: W, height: H, scale, rotation, convertToViewportPoint: (a, c) => [a * scale, c * scale] }; };
  return { rotate: 0, getViewport: vp, getTextContent: async () => ({ items: [] }), render({ canvasContext: g, viewport: v, transform: t }) { g.save(); if (t) g.transform(...t); const R = v.rotation; if (R) { g.translate(v.width / 2, v.height / 2); g.rotate(R * Math.PI / 180); g.drawImage(im, -w * v.scale / 2, -h * v.scale / 2, w * v.scale, h * v.scale); } else g.drawImage(im, 0, 0, w * v.scale, h * v.scale); g.restore(); return { promise: Promise.resolve(), cancel() {} }; } }; } }; } };

/* ---------- lista stron zamiast przewijania ---------- */
function pages(site, now, cb) {
  const S = window.IQ.L.sheet("Plany i strony projektu", site, null), I = el("input", `flex:none;box-sizing:border-box;width:100%;height:46px;border:1px solid #C9D2E3;border-radius:14px;padding:0 14px;font:600 16px ${F};color:#14213D;background:#fff`), box = el("div", "display:flex;flex-direction:column;gap:6px"), open = {}; I.placeholder = "Szukaj: 225, GPD, RZ_12…"; I.setAttribute("aria-label", "Szukaj strony"); S.b.append(I, box); S.x.textContent = "Zamknij";
  const row = (t, s, on, th, go) => { const b = el("button", `flex:none;border:2px solid ${on ? "#14213D" : "#E3E8F2"};border-radius:14px;background:${on ? "#F2F5FA" : "#fff"};color:#14213D;padding:7px 10px;min-height:52px;display:flex;align-items:center;gap:10px;text-align:left;font-family:${F};cursor:pointer`), i = el("span", `flex:none;width:66px;height:46px;border-radius:8px;border:1px solid #E3E8F2;background:#F8FAFD center/contain no-repeat;display:grid;place-items:center;font:800 12px ${F};color:#4A5568`, th && th.length > 9 ? "" : th), x = el("span", "flex:1;min-width:0"); if (th && th.length > 9) { i.style.backgroundImage = "url('" + th + "')"; i.style.backgroundColor = "#fff"; } x.append(el("span", "display:block;font-weight:800;font-size:13.5px;line-height:1.3", t), el("span", "display:block;font-weight:600;font-size:12px;color:#4A5568", s)); b.append(i, x); if (on) b.setAttribute("aria-current", "true"); b.addEventListener("click", () => { S.close(true); go(); }); return b; };
  const head = (t) => el("div", `font:800 13px ${F};color:#4A5568;margin-top:8px`, t), pr = (m, p) => row(p.title, [p.no, p.floor, "strona " + p.p].filter(Boolean).join(" · "), now === "x" + m.id + "-" + p.p, m.th[p.p] || String(p.p), () => cb({ m, n: p.p }));
  const draw = () => {
    const q = I.value.trim().toLowerCase(), own = forSite(site), P = window.IQ.prj.forSite(site), out = [];
    if (!q && now && !/^demo/.test(String(now))) { const d = btn("Usuń otwarty plan", "#FBE4E6", "#9B1C26"); d.style.flex = "none"; d.addEventListener("click", () => { S.close(true); leave(() => askDel(now)); }); out.push(d); }
    const O = own.filter((p) => !q || (p.floor + " " + last(p).name).toLowerCase().includes(q)); if (O.length) { out.push(head("Wczytane plany")); O.forEach((p) => { const r0 = row(p.nm || p.floor, (p.nm ? p.floor + " · " : "") + last(p).name + " · Rev. " + last(p).id + " · pinezek: " + ((p.w || {}).pins || []).length, now === p.id, "Plan", () => cb({ p })), pen = el("button", "flex:none;width:46px;border:2px solid #E3E8F2;border-radius:14px;background:#fff;color:#14213D;cursor:pointer;font-size:18px", "✎"), w = el("div", "display:flex;gap:6px;align-items:stretch"); r0.style.flex = "1"; r0.style.minWidth = "0"; pen.setAttribute("aria-label", "Zmień nazwę planu"); pen.addEventListener("click", () => { S.close(true); setTimeout(() => renameDlg(p, () => {}), 80); }); w.append(r0, pen); out.push(w); }); }
    P.forEach((m) => {
      if (q) { const r = window.IQ.prj.search(m, q); if (r && r.pg.length) { out.push(head(m.name + " · znaleziono stron: " + r.pg.length)); r.pg.slice(0, 40).forEach((p) => out.push(pr(m, p))); } return; }
      out.push(window.IQ.prj.card(m, draw, (f) => { S.close(true); leave(f); })); window.IQ.prj.groups(m).forEach((g, i) => { const k = m.id + g.k, has = g.p.some((p) => now === "x" + m.id + "-" + p.p), o = open[k] === undefined ? has || (i === 0 && !String(now).startsWith("x" + m.id)) : open[k], b = el("button", `flex:none;border:0;border-radius:14px;background:#EEF1F7;color:#14213D;min-height:46px;padding:0 12px;display:flex;align-items:center;gap:10px;text-align:left;font:800 14px ${F};cursor:pointer`); b.setAttribute("aria-expanded", String(o)); b.append(el("span", `flex:none;width:12px;height:12px;border-radius:50%;background:${g.c}`), el("span", "flex:1", g.n), el("span", "color:#4A5568;font-size:13px", g.p.length + (o ? " ▴" : " ▾"))); b.addEventListener("click", () => { open[k] = !o; draw(); }); out.push(b); if (o) g.p.forEach((p) => out.push(pr(m, p))); });
    });
    if (!out.length) out.push(el("div", `font:600 14px ${F};color:#4A5568;text-align:center;padding:16px`, q ? "Nic nie znaleziono." : "Nie ma jeszcze planów tej budowy."));
    if (!q) { const d = el("div", "display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"); [["+ Wczytaj plan", "WczytajPlan"], ["+ Cały projekt PDF", "Projekty"]].forEach(([t, h]) => { const b = btn(t, "#FFC93C", "#14213D"); b.addEventListener("click", () => { S.close(true); leave(() => { location.hash = h + ".dc.html"; }); }); d.append(b); }); out.push(d); }
    box.replaceChildren(...out);
  };
  I.addEventListener("input", draw); draw(); const c = box.querySelector("[aria-current]"); if (c) c.scrollIntoView({ block: "center" });
}
/* usuwanie otwartego planu: strona, caly projekt albo pojedynczy plan */
function askDel(id) {
  const p = (list || []).find((x) => x.id === id) || null, q = /^x(.+)-(\d+)$/.exec(String(id)), m = q ? proj(q[1]) : null; if (!p && !m) return toast("Nie widzę tego planu. Otwórz go z listy i spróbuj ponownie."); const L = m ? window.IQ.prj.live(m) : [], pg = m && m.pages[+q[2] - 1], S = window.IQ.L.sheet("Usuń plan", m ? (L.length > 1 && pg ? pg.title : m.name) : p.floor + " · " + last(p).name, null); S.x.textContent = "Anuluj";
  const add = (t, bg, fg, go) => { const b = btn(t, bg, fg); b.style.flex = "none"; b.addEventListener("click", () => { S.close(true); go(); }); S.b.append(b); };
  S.b.append(el("div", `font:600 13.5px/1.45 ${F};color:#4A5568`, L.length > 1 ? "Usuniętą stronę przywrócisz w edycji projektu. Usunięcia całego projektu, razem z pinezkami, rysunkami i miarami, nie da się cofnąć." : "Znikną też pinezki, rysunki i miary na tym planie. Tego nie da się cofnąć.")); if (!m) return add("Usuń ten plan", "#C62F3A", "#fff", () => window.IQ.plan.drop(p.id).then(() => { window.IQ.plan.reset(); toast("Plan usunięty z telefonu."); }));
  if (L.length > 1) add("Usuń tylko tę stronę", "#FBE4E6", "#9B1C26", () => window.IQ.prj.hide(m, +q[2])); add(L.length > 1 ? "Usuń cały projekt (stron: " + L.length + ")" : "Usuń ten plan", "#C62F3A", "#fff", () => window.IQ.prj.remove(m));
}
/* wyjscie z PRO, zanim zmieni sie ekran */
const leave = (f) => { const v = window.IQ.plan.view; if (v) { v.quit(); setTimeout(f, 60); } else f(); };
/* prosty widok: wybrana strona */
const fresh = (self) => { self._own = 0; self._live = null; self._ai = null; if (self.state.tool === "ai") self.state.tool = "pan"; Object.assign(self.state, { sheet: null, pins: undefined, notes: undefined, strokes: {}, meas: {}, revPick: {}, hist: [], showRev: false, delAsk: null, sel: null, view: null, cmp: false, pend: null, np: null }); };
async function jump(self, x) { if (tm) await flush(); if (x.demo !== undefined) { setLast(DEMO, "demo" + x.demo); fresh(self); return redraw(); } if (x.p) setLast(x.p.site, x.p.id); else { toast("Otwieram stronę…"); if (!(await openPage(x.m, x.n))) return; } fresh(self); redraw(); }
const idNow = (self) => { const L = self._pl; return L.p ? L.p.id : "demo" + L.sheet; };
const pick = (self) => pages(self._pl.site, idNow(self), (x) => jump(self, x));
async function pro(self) {
  const L = self._pl, site = L.site; if (tm) await flush(); if (!L.p) { const P = window.IQ.prj.forSite(site)[0], o = asProj(site); if (!P && !o) return toast("PRO działa na Twoich planach. Wczytaj plan albo cały projekt PDF."); if (L.demo) return toast("To rysunek pokazowy. Wybierz z listy swój plan, a potem PRO."); return; }
  const m = L.p.px ? proj(L.p.px.m) : asProj(site); if (!m) return toast("Projekt tej strony został usunięty z telefonu.");
  const n = L.p.px ? L.p.px.n : m.own.indexOf(L.p) + 1; window.IQ.prj.view({ m, n, q: "", done: () => { if (/^#?(Projekt|PlanMoj)\./.test(location.hash)) { fresh(self); redraw(); } } });
}
/* ---------- ogladanie ---------- */
const moj = () => /^#?PlanMoj/.test(location.hash);
const ctx = () => (moj() ? sessionStorage.getItem("iqPlanSite") || "" : DEMO);
const go = (site, id) => { try { sessionStorage.setItem("iqPlanSite", site); if (id) setLast(site, id); } catch {} location.hash = site === DEMO ? "Projekt.dc.html" : "PlanMoj.dc.html"; };
let showCmp = "", selfNow = null;
function join(C, self) {
  load();
  const site = ctx(), lid = lastOf(site), rdy = !!list && window.IQ.prj.ready(), xp = !rdy ? null : list.find((p) => p.px && p.id === lid && p.site === site && proj(p.px.m) && !proj(p.px.m).pages[p.px.n - 1].hid), own = !rdy ? [] : (xp ? [xp] : []).concat(forSite(site)), /* rysunki pokazowe tylko wtedy, gdy budowa nie ma jeszcze zadnego wlasnego planu */ demo = site === DEMO && !own.length && !(lid && !/^demo/.test(lid)) && !(rdy && window.IQ.prj.forSite(site).length), n0 = C.sheets.length, L = {};
  if (!demo) { C.pins = []; C.notes = []; C.changes = []; }
  if (demo && own.length) C.sheets.forEach((s) => { s.label = "Przykład · " + s.label; });
  own.forEach((p, i) => { L[p.floor] = (L[p.floor] || 0) + 1; const r = last(p), k = n0 + i, W = p.w || {}; C.sheets.push({ label: (p.px ? window.IQ.prj.short(proj(p.px.m).pages[p.px.n - 1]) : p.floor) + (L[p.floor] > 1 ? " (" + L[p.floor] + ")" : ""), short: "P", sub: p.px ? p.revs[0].id + " · " + r.d : "Rev. " + r.id + " · " + r.d }); C.pins = C.pins.concat((W.pins || []).map((q) => ({ ...q, sh: k }))); C.notes = (C.notes || []).concat((W.notes || []).map((q) => ({ ...q, sh: k }))); });
  C.ns = 3; const nav = own.map((p, i) => n0 + i).concat(demo ? C.sheets.slice(0, n0).map((s, i) => i) : []);
  let st = nav[0] || 0; try { const id = JSON.parse(localStorage.getItem("iqPlanLast") || "{}")[site], i = own.findIndex((p) => p.id === id); if (i >= 0) st = n0 + i; else if (demo && /^demo\d$/.test(id)) st = +id.slice(4); } catch {}
  const s = self.state || (self.state = {}); let DM = {}; if (demo) try { DM = JSON.parse(localStorage.getItem("iqPlanDemo") || "{}"); } catch {}
  if (DM.pins) C.pins = DM.pins.concat(C.pins.filter((q) => q.sh >= n0)); if (DM.notes) C.notes = DM.notes.concat(C.notes.filter((q) => q.sh >= n0));
  if (rdy && !self._own) { self._own = 1; const a = { ...(DM.strokes || {}), ...(s.strokes || {}) }, b = { ...(DM.meas || {}), ...(s.meas || {}) }; own.forEach((p, i) => { a[n0 + i] = (p.w || {}).strokes || []; b[n0 + i] = (p.w || {}).meas || []; }); s.ms = null; s.strokes = a; s.meas = b; self._hr = null; self._ref = [s.pins, s.notes, a, b]; if (showCmp && own.some((p) => p.id === showCmp)) s.cmp = true; showCmp = ""; }
  const sheet = s.sheet == null ? st : s.sheet, p = own[sheet - n0] || null; self._sheet = sheet;
  const pick = (s.revPick || {})[sheet], r = p && (p.revs.find((x) => x.id === pick) || last(p)), ri = p ? p.revs.indexOf(r) : -1;
  const PL = { site, moj: moj(), own, demo, nav, n0, sheet, p, r, ri, mpu: p ? r.mpu || 0 : C.mpu, none: !nav.length,
    def(FS, d) { if (!p) return d; const u = units(r) * K0, w = r.w * u, h = r.h * u, VW = FS ? 844 : 390, VH = vh(FS, s.thide), k = Math.max(0.8, Math.min(8, Math.min((VW - 16) / w, (VH - (FS ? 20 : 70)) / h))); return { s: k, x: VW / 2 - 195 * k, y: (FS ? VH / 2 : VH / 2 + 22) - (TOP + 280 * K0) * k }; } };
  PL.long = !!(p && p.px) || window.IQ.prj.forSite(site).length > 0 || nav.length > 4; self._pl = PL;
  selfNow = self; if (rdy && (!lid || /^demo/.test(lid)) && !own.length && !self._first) { const m = window.IQ.prj.forSite(site).find((x) => window.IQ.prj.live(x).length); if (m) { self._first = 1; const V = window.IQ.prj.live(m), g = V.find((x) => x.cats[0] === "rzut") || V.find((x) => x.draw) || V[0]; if (g) setTimeout(() => jump(self, { m, n: g.p })); } }
  return PL;
}
/* cofanie: po kazdej zmianie pinezek, dymkow, rysunkow albo miar zapamietuje stan sprzed niej */
function remember(self, eff) {
  const s = self.state, R = [s.pins, s.notes, s.strokes, s.meas]; if (!self._hr) self._hx = []; else if (!self._hu && R.some((x, i) => x !== self._hr[i])) { const now = Date.now(), typed = R[1] !== self._hr[1] && R[1] && self._he[1].length === R[1].length && [0, 2, 3].every((i) => R[i] === self._hr[i]) && now - (self._ht || 0) < 1200; if (!typed) { self._hx.push(self._he); if (self._hx.length > 60) self._hx.shift(); } self._ht = now; }
  self._hu = 0; self._hr = R; self._he = eff; return self._hx.length;
}
function undo(self) {
  const s = self.state, h = self._hx && self._hx.pop(); if (!h) return false; self._hu = 1; const [pins, notes, strokes, meas] = h, q = s.ms, L = q && (meas[q.sh] || [])[q.i], n = L ? window.IQ.mea.pts(L).length - 1 : 0;
  self.setState({ pins, notes, strokes, meas, hist: [], openNote: 0, np: null, pend: null, sel: pins.some((p) => p.n === s.sel) ? s.sel : null, ms: L ? { ...q, j: q.j == null ? null : Math.min(q.j, n) } : null }); return true;
}
/* czyszczenie: tylko otwarty plan, zawsze z mozliwoscia cofniecia */
function wipe(self, what) {
  const sh = self._pl ? self._pl.sheet : self.state.sheet || 0, s = self.state, e = self._he || [[], [], {}, {}], o = { hist: [], openNote: 0, ms: null, pend: null }; if (what === "every") { o.pins = e[0].filter((q) => q.sh !== sh); o.sel = null; what = "all"; } if (what === "n" || what === "all") o.notes = e[1].filter((q) => q.sh !== sh); if (what === "s" || what === "w" || what === "all") o.strokes = { ...e[2], [sh]: [] }; if (what === "m" || what === "w" || what === "all") o.meas = { ...e[3], [sh]: [] }; self.setState(o); toast("Wyczyszczone. Strzałka ↶ cofa.");
}
const counts = (self) => { const sh = self._pl ? self._pl.sheet : self.state.sheet || 0, e = self._he || [[], [], {}, {}]; return { p: e[0].filter((q) => q.sh === sh).length, n: e[1].filter((q) => q.sh === sh).length, s: (e[2][sh] || []).length, m: (e[3][sh] || []).length }; };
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
const image = (key, p) => { if (IM.has(key)) return IM.get(key); const im = new Image(); im.alt = ""; IM.set(key, im); while (IM.size > 3) { const k = IM.keys().next().value; URL.revokeObjectURL(IM.get(k).src); IM.delete(k); } tx("f", "readonly", (t) => t.objectStore("f").get(key)).then((b) => b || (p && p.px ? pagePng(p) : null)).then((b) => { if (b) im.src = URL.createObjectURL(b); }).catch((e) => { console.warn("obraz", e); toast("Nie udało się pokazać planu."); }); return im; };
/* skala z tabelki bywa nieprawdziwa (rysunek zmniejszony do A3), wiec raz sprawdzam ja wymiarami z rysunku; recznej kalibracji nie ruszam */
async function check(p) {
  const r = last(p); if (r.chk || /^odcinek/.test(r.cal || "")) return r.mpu; r.chk = 1; try { const D = await window.IQ.pai.data(p), q = window.IQ.geo.dimScale(D.S, D.T); if (!q || /^odcinek/.test(r.cal || "")) return r.mpu; const v = (await (await window.IQ.prj.docOf(p.px.m)).getPage(p.px.n)).getViewport({ scale: 1 }), N = Math.round((q * Math.min(1000 / v.width, 560 / v.height)) / (0.0254 / 72)); if (N < 12 || N > 700) return r.mpu;
    if (!r.mpu || Math.abs(q / r.mpu - 1) > 0.02) { const was = r.mpu; r.mpu = q; r.cal = "wymiary na rysunku, 1:" + N; toast(was ? "Poprawiłem miarę: wymiary na rysunku pokazują skalę 1:" + N + "." : "Miara ustawiona z wymiarów na rysunku."); redraw(); } await put(p); } catch (e) { r.chk = 0; console.warn("skala", e); } return r.mpu;
}
/* pinezka idzie czatem do wybranej osoby: opis, zdjecia i obraz planu z zaznaczonym miejscem */
async function tell(pin, kind, plan, who, pro) {
  const k = String(who).replace(/\(.*\)/, "").trim(), C = window.IQ.chat, S = window.IQ.S.by(window.IQ.S.curId()) || {}; try {
    C.send(k, { text: ["📍 " + kind + " · " + (S.n || "") + " · " + plan, pin.title, pin.note].filter(Boolean).join("\n") }); toast("Wysłano do: " + k);
    for (const u of (pin.photos || []).slice(0, 4)) { const b = /^data:/.test(u) ? u : await window.IQ.files.small(await (await fetch(u)).blob(), 900); if (b) C.send(k, { text: "", img: b }); }
    if (!pro) { await new Promise((r) => setTimeout(r, 350)); const f = await shot(true); if (f) C.send(k, { text: "", img: await window.IQ.files.small(f, 1200) }); }
  } catch (e) { console.warn("pinezka", e); toast("Pinezka jest na planie, ale nie wszystko się wysłało."); }
}
/* zdjecie tego, co widac na planie: rysunek, bazgroly, miary, dymki i pinezki, bez przyciskow */
/* fast: mniejszy obraz do szybkiej wiadomosci. Kodowanie idzie w tle (toBlob), zeby ekran nie zamieral */
const b64 = (cv, t, q) => new Promise((ok) => cv.toBlob((b) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(""); if (b) r.readAsDataURL(b); else ok(""); }, t, q)), rest = () => new Promise((r) => setTimeout(r, 0));
async function shot(quiet, fast) {
  try {
    const vp = document.querySelector("#frame #vp"), w = vp && vp.querySelector("#wrap"); if (!w) return null; const W = vp.offsetWidth, H = vp.offsetHeight, Z = fast ? 2.5 : 3, c = w.cloneNode(true), A = [...w.querySelectorAll("img")], B = [...c.querySelectorAll("img")];
    for (let i = 0; i < A.length; i++) { const im = A[i]; if (!im.naturalWidth) { B[i].remove(); continue; } const cv = document.createElement("canvas"), k = Math.min(1, (fast ? 2400 : 4096) / Math.max(im.naturalWidth, im.naturalHeight)); cv.width = im.naturalWidth * k; cv.height = im.naturalHeight * k; cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); await rest(); B[i].src = await b64(cv, "image/png"); }
    { const q = [...w.querySelectorAll("canvas")]; c.querySelectorAll("canvas").forEach((e, i) => { const im = document.createElement("img"); im.style.cssText = e.style.cssText; im.src = q[i].toDataURL("image/png"); e.replaceWith(im); }); }
    c.querySelectorAll("[data-mh]").forEach((e) => { if (e.dataset.mh[0] === "m") e.remove(); }); const box = document.createElement("div"); box.setAttribute("xmlns", "http://www.w3.org/1999/xhtml"); box.style.cssText = `position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#fff;font-family:sans-serif`; box.append(c);
    const x = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * Z}" height="${H * Z}" viewBox="0 0 ${W} ${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">${new XMLSerializer().serializeToString(box)}</foreignObject></svg>`, im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(x); await im.decode(); await new Promise((r) => setTimeout(r, 60));
    const cv = document.createElement("canvas"); cv.width = W * Z; cv.height = H * Z; const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0); return await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.88));
  } catch (e) { console.warn("obraz planu", e); if (!quiet) toast("Nie udało się zrobić obrazu planu. Zrób zrzut ekranu i dodaj go aparatem."); return null; }
}
/* wysokosc okna planu: na nizszym telefonie maleje, zeby pasek narzedzi zawsze byl widoczny; schowany pasek oddaje miejsce planowi */
const vh = (fs, hid) => { if (fs) return 390; const f = document.getElementById("frame"), h = f ? parseFloat(f.style.getPropertyValue("--fh")) || 844 : 844; return Math.round(Math.max(240, Math.min(434, h - 402))) + (hid ? 88 : 0); };
function mount(frame, inst) {
  const ws = frame.querySelector('select[aria-label="Wyślij do"]'), np = inst && inst.state && inst.state.np; if (ws && np) { ws.replaceChildren(...["Tylko u mnie"].concat(window.IQ.crewOf()).map((n) => { const o = document.createElement("option"); o.value = o.textContent = n; return o; })); ws.value = np.who; }
  const PL = inst && inst._pl; if (!PL) return; if (PL.p && PL.p.px && !PL.r.chk) setTimeout(() => check(PL.p), 900);
  const box = frame.querySelector("#iqOwn");
  if (box && PL.p) { const cmp = inst.state.cmp && PL.r.diff, im = image(PL.p.id + ":" + PL.r.k + (cmp ? ":d" : ""), PL.p), u = units(PL.r) * K0, w = PL.r.w * u, h = PL.r.h * u; im.style.cssText = `position:absolute;left:0;top:0;width:${Math.ceil(w)}px;height:${Math.ceil(h)}px;transform-origin:0 0;transform:translate(${(390 - w) / 2}px,${(218.4 - h) / 2}px) scale(${w / Math.ceil(w)},${h / Math.ceil(h)});max-width:none;box-shadow:0 0 0 .5px #9AA6BD;background:#fff`; if (im.parentNode !== box) box.replaceChildren(im); crisp(box, inst, PL); [...box.children].forEach((c) => { if (c !== im && c !== (inst._tl || {}).c) c.remove(); }); }
  pager(frame, inst, PL); gear(frame, inst, PL); broom(frame, inst, PL);
  if (!PL.moj) return;
  const x = window.IQ.S.all().find((s) => s.n === PL.site), h = frame.querySelector(".top h1"); if (h) h.textContent = PL.site; if (!x) return; if (window.IQ.S.curId() !== x.id) window.IQ.S.pick(x.id);
  const map = { "Budowa.dc.html": x.page, "Harmonogram.dc.html": "HarmonogramBudowy.dc.html", "Zdjecia.dc.html": "ZdjeciaBudowy.dc.html", "Historia.dc.html": "HistoriaBudowy.dc.html", "Projekt.dc.html": "PlanMoj.dc.html" };
  frame.querySelectorAll(".seg a, .top a[aria-label=Wróć]").forEach((a) => { const t = map[a.getAttribute("href")]; if (t) a.setAttribute("href", t); });
  frame.querySelectorAll(".dl2 a").forEach((a) => a.classList.toggle("cur", a.textContent === PL.site));
}
/* kolko zebate w naglowku: jednostki, dokladnosc, krok naddatku i sprawy otwartego planu */
function gear(frame, self, L) {
  const cv = frame.querySelector(".top .cv"); if (!cv || frame.querySelector("#iqSet")) return; const b = el("button", "flex:none;display:grid;place-items:center;width:44px;height:44px;margin:-7px 0 -7px auto;padding:0;border:0;background:none;cursor:pointer"); b.id = "iqSet"; b.type = "button"; b.setAttribute("aria-label", "Ustawienia planu");
  b.innerHTML = '<span style="width:30px;height:30px;border-radius:50%;background:#15935B;display:grid;place-items:center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.8 1.17V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-2.9-1.08l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0-1.17-2.8H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.08-2.9l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 2.8-1.17V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 2.9 1.08l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0 1.17 2.8H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span>';
  b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); setup(self, L); }); cv.before(b);
}
/* szczotka: czyszczenie otwartego planu, zawsze do cofniecia */
const BRM = '<path d="M12 2v8"/><path d="M8.5 10h7v3h-7z"/><path d="M8.5 13C7.5 16 5.5 18 3 21.500h18c-2.500-3.500-4.500-5.500-5.500-8.500"/><path d="M8.300 21.500l1.200-4M12 21.500v-4M15.700 21.500l-1.200-4"/>'.replace(/(\.\d)00/g, "$1");
const VAC = '<path d="M21.5 2.5h-3L13 16"/><rect x="11.6" y="5.6" width="6" height="9.4" rx="2.600" transform="rotate(22 14.6 10.3)" fill="currentColor" stroke="none"/><path d="M2.5 21.300v-1.800c0-2 1.300-3.300 3.300-3.300h8.200l1.500 5.100z" fill="currentColor" stroke-width="1.500"/><path d="M4 11.500h2.500M3 7.500h4.500" stroke-width="1.800"/>'.replace(/(\.\d)00/g, "$1");
/* sprzatanie planu: miotla w rogu; po dotknieciu w jednym rzedzie: odkurzacz, miotla, anuluj, zatwierdz */
function sweeper(host, S) {
  const old = host.querySelector(":scope > [data-sweep]"); if (old) old.remove(); const w = el("div", `position:absolute;right:8px;bottom:${S.low || 8}px;z-index:6;width:38px;height:38px`); w.dataset.sweep = "1"; ["pointerdown", "pointerup", "click"].forEach((k) => w.addEventListener(k, (e) => e.stopPropagation()));
  const b = (l, css, svg, go) => { const x = el("button", `position:absolute;width:38px;height:38px;border-radius:12px;padding:0;display:grid;place-items:center;cursor:pointer;box-shadow:0 2px 6px rgba(20,33,61,.18);${css}`); x.type = "button"; x.setAttribute("aria-label", l); x.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg}</svg>`; x.addEventListener("click", go); w.append(x); return x; }, OKV = '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="3.2"/>', NOV = '<path d="M6 6l12 12M18 6L6 18" stroke-width="3.2"/>';
  /* S.open: "" zamkniete, "1" miotla (rysunki i miary), "all" odkurzacz (wszystko). Oba trzeba zatwierdzic ptaszkiem w tym samym rzedzie */
  const draw = (o) => { w.replaceChildren(); S.open = o; w.style.zIndex = o ? 27 : 6; if (!o) return void (b("Sprzątanie planu", "right:0;bottom:0;border:1px solid #C9D2E3;background:#fff;color:#14213D", BRM, () => draw("1")).dataset.broom = "1"); const calm = !w.animate || matchMedia("(prefers-reduced-motion: reduce)").matches, all = o === "all", at = (n, l, bg, svg, go) => { const x = b(l, `right:${n * 44}px;bottom:0;border:0;background:${bg};color:#fff`, svg, go); if (n && !calm) x.animate([{ transform: `translateX(${n * 40}px) scale(.5)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 160, easing: "ease-out" }); return x; };
    at(0, all ? "Zatwierdź: usuń wszystko z planu" : "Usuń rysunki i miary", "#15935B", OKV, () => { draw(""); S.go(all); }); at(1, "Anuluj sprzątanie", "#C62F3A", NOV, () => draw("")); const m = at(2, "Miotła: rysunki i miary", all ? "#fff" : "#14213D", BRM, () => draw("1")), v = at(3, "Odkurzacz: miary, rysunki, dymki i pinezki", all ? "#14213D" : "#fff", VAC, () => draw("all")); [[m, !all], [v, all]].forEach(([x, on]) => { x.setAttribute("aria-pressed", String(on)); if (!on) { x.style.color = "#14213D"; x.style.border = "1px solid #C9D2E3"; } }); }; draw(S.open || ""); host.append(w); return w;
}
function broom(frame, self, L) {
  const v = frame.querySelector("#vp"); if (!v || !L.p) return; const id = L.p.id, S = self._sw && self._sw.id === id ? self._sw : (self._sw = { id }); S.go = (all) => { const N = counts(self); if (N.s + N.m + (all ? N.n + N.p : 0)) wipe(self, all ? "every" : "w"); else toast(all ? "Plan jest już czysty." : "Nie ma tu rysunków ani miar."); }; const w = sweeper(v, S);
  /* panel pomiaru zaslania rog, wiec miotla staje nad nim */
  requestAnimationFrame(() => { const p = v.querySelector("[data-mt]"), q = p && p.closest("[data-ans]"); w.style.bottom = (q && q.offsetHeight ? q.offsetHeight + 16 : 8) + "px"; });
}
/* prostokat i chmurka rewizji od rogu do rogu; krzyzyk rosnie wokol pierwszego punktu, ktory zostaje jego srodkiem */
function shp(k, a, b) {
  if (k === "cross") { const r = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)), n = (v) => v.toFixed(1); return `M${n(a.x - r)} ${n(a.y - r)}L${n(a.x + r)} ${n(a.y + r)}M${n(a.x + r)} ${n(a.y - r)}L${n(a.x - r)} ${n(a.y + r)}`; }
  const f = (v) => v.toFixed(1), x = Math.min(a.x, b.x), y = Math.min(a.y, b.y), X = Math.max(a.x, b.x), Y = Math.max(a.y, b.y), P = [[x, y], [X, y], [X, Y], [x, Y], [x, y]]; if (k === "rect") return "M" + P.slice(0, 4).map((q) => f(q[0]) + " " + f(q[1])).join("L") + "Z";
  const s = Math.max(8, Math.min(26, (X - x + Y - y) / 9)); let d = `M${f(x)} ${f(y)}`; for (let i = 0; i < 4; i++) { const [u, v] = P[i], [p, q] = P[i + 1], l = Math.hypot(p - u, q - v), n = Math.max(1, Math.round(l / s)), r = (l / n) * 0.56; for (let j = 1; j <= n; j++) d += `A${f(r)} ${f(r)} 0 0 1 ${f(u + ((p - u) * j) / n)} ${f(v + ((q - v) * j) / n)}`; } return d;
}
/* przy duzym powiekszeniu dorysowuje z PDF ostry kawalek tego, co widac */
function crisp(box, self, L) {
  const v = self.state.view; if (!v || !L.p.px || v.s < 4 || self.state.cmp) { self._tl = null; return; } const fs = !!self.state.fs, VW = fs ? 844 : 390, VH = vh(fs, self.state.thide), k = [L.p.id, fs, VH, v.x.toFixed(1), v.y.toFixed(1), v.s.toFixed(3)].join("|"), o = self._tl; if (o && o.c && o.id === L.p.id) box.append(o.c); if (o && o.k === k) return; const T = (self._tl = { k, id: L.p.id, c: o && o.id === L.p.id ? o.c : null });
  setTimeout(async () => { if (self._tl !== T) return; try {
    const u = units(L.r) * K0, w = L.r.w * u, h = L.r.h * u, X = (390 - w) / 2, Y = (218.4 - h) / 2, x0 = Math.max(X, -v.x / v.s), y0 = Math.max(Y, -v.y / v.s - 115), x1 = Math.min(X + w, (VW - v.x) / v.s), y1 = Math.min(Y + h, (VH - v.y) / v.s - 115); if (x1 - x0 < 1 || y1 - y0 < 1) return; const P = await (await window.IQ.prj.docOf(L.p.px.m)).getPage(L.p.px.n), b = P.getViewport({ scale: 1 }), D = Math.min(3, (window.devicePixelRatio || 1) * Math.min(window.innerWidth, 844) / VW), z = v.s * D, c = document.createElement("canvas"); c.width = Math.round((x1 - x0) * z); c.height = Math.round((y1 - y0) * z); if (self._tl !== T) return;
    await P.render({ canvasContext: c.getContext("2d"), viewport: P.getViewport({ scale: (w * z) / b.width }), transform: [1, 0, 0, 1, (X - x0) * z, (Y - y0) * z], background: "#fff" }).promise; if (self._tl !== T) return; c.style.cssText = `position:absolute;left:0;top:0;width:${c.width}px;height:${c.height}px;transform-origin:0 0;transform:translate(${x0}px,${y0}px) scale(${(x1 - x0) / c.width},${(y1 - y0) / c.height})`; if (T.c) T.c.remove(); T.c = c; const q = document.querySelector("#frame #iqOwn"); if (q) q.append(c);
  } catch (e) { console.warn("ostry plan", e); } }, 180);
}
function setup(self, L) {
  const S = window.IQ.L.sheet("Ustawienia planu", "Zapisane w tym telefonie", null), box = el("div", "display:flex;flex-direction:column;gap:8px"), U = window.IQ.un;
  const pick = (t, k, A) => { const g = el("div", "display:flex;gap:8px"); g.setAttribute("role", "group"); g.setAttribute("aria-label", t); A.forEach(([v, n]) => { const on = U.v[k] === v, x = el("button", `flex:1;min-height:44px;border:2px solid ${on ? "#14213D" : "#C9D2E3"};border-radius:99px;background:${on ? "#14213D" : "#fff"};color:${on ? "#fff" : "#14213D"};font:800 14px ${F};padding:0 6px;cursor:pointer`, n); x.setAttribute("aria-pressed", on); x.addEventListener("click", () => { U.set({ [k]: v }); draw(); redraw(); }); g.append(x); }); box.append(el("div", `font:800 13px ${F};color:#4A5568;margin-top:4px`, t), g); };
  const draw = () => { box.replaceChildren(); const cm = (v) => U.len(v).replace(/,?0+ m$/, " m");
    pick("Jednostki długości", "u", [["m", "metry"], ["cm", "cm"], ["mm", "mm"]]); if (U.v.u === "m") pick("Dokładność", "d", [[1, "5,8 m"], [2, "5,80 m"], [3, "5,800 m"]]); pick("Krok naddatku (przyciski − i +)", "s", [0.1, 0.25, 0.5, 1].map((v) => [v, U.v.u === "m" ? String(v).replace(".", ",") + " m" : cm(v)])); };
  draw(); S.b.append(box); const N = counts(self), W = [["n", "Dymki", N.n], ["s", "Rysunki", N.s], ["m", "Miary", N.m]].filter((q) => q[2]); if (W.length > 1) W.push(["all", "Wszystko", N.n + N.s + N.m]);
  S.b.append(el("div", `font:800 13px ${F};color:#4A5568;margin-top:4px`, "Wyczyść z tego planu")); if (!W.length) S.b.append(el("div", `font:600 13px ${F};color:#4A5568`, "Nie ma tu dymków, rysunków ani miar.")); else { const g = el("div", "display:grid;grid-template-columns:1fr 1fr;gap:8px;flex:none"); W.forEach(([k, t, n]) => { const x = btn(t + " (" + n + ")", "#FBE4E6", "#9B1C26"); x.addEventListener("click", () => { S.close(true); wipe(self, k); }); g.append(x); }); S.b.append(g); }
  if (!L.p) return; const add = (t, bg, fg, go) => { const x = btn(t, bg, fg); x.style.flex = "none"; x.addEventListener("click", () => { S.close(true); go(); }); S.b.append(x); };
  add("Usuń ten plan", "#FBE4E6", "#9B1C26", () => askDel(L.p.id));
}
/* waska, wysoka zielona strzalka przy krawedzi planu */
export const arrow = (d) => { const b = el("button", `position:absolute;${d < 0 ? "left" : "right"}:0;top:52%;width:38px;height:92px;transform:translateY(-50%);border:0;background:none;padding:0;display:grid;place-items:center;z-index:6;cursor:pointer`); b.type = "button"; b.innerHTML = `<svg width="20" height="56" viewBox="0 0 20 56" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${[["#fff", 9], ["#15935B", 5.5]].map(([c, w]) => `<path d="${d < 0 ? "M15 5L5 28l10 23" : "M5 5l10 23L5 51"}" stroke="${c}" stroke-width="${w}"/>`).join("")}</svg>`; return b; };
/* strony z jednego pliku: strzalki przy krawedziach planu */
function pager(frame, self, L) {
  const vp = frame.querySelector("#vp"), m = L.p && L.p.px && proj(L.p.px.m); if (!vp || !m || (self.state.tool || "pan") !== "pan" || frame.querySelector("[data-ans]")) return; const P = window.IQ.prj.live(m), i = P.findIndex((x) => x.p === L.p.px.n); if (P.length < 2 || i < 0) return;
  const stopE = (b) => { ["pointerdown", "touchstart", "mousedown"].forEach((e) => b.addEventListener(e, (v) => v.stopPropagation())); return b; }, ar = (d, l) => { const n = P[i + d]; if (!n) return; const b = stopE(arrow(d)); if (self.state.fs) b.style.top = "68%"; b.setAttribute("aria-label", l); b.addEventListener("click", (v) => { v.stopPropagation(); jump(self, { m, n: n.p }); }); vp.append(b); };
  const c = el("span", `position:absolute;left:50%;bottom:10px;transform:translateX(-50%);background:rgba(20,33,61,.85);color:#fff;border-radius:99px;padding:4px 12px;font:800 12px ${F};z-index:6;pointer-events:none`, i + 1 + " / " + P.length); c.dataset.pager = "1"; c.setAttribute("aria-live", "polite"); vp.append(c); ar(-1, "Poprzednia strona"); ar(1, "Następna strona");
}
/* miara: ostatni zmierzony odcinek ma w rzeczywistosci tyle metrow */
function calib(self) {
  const PL = self._pl, M = window.IQ.mea.forCal(self); if (!PL.p) return; if (!M) { toast("Najpierw zmierz odcinek, którego długość znasz."); return; }
  const len = M.len; if (len < 1) return;
  const S = window.IQ.L.sheet("Kalibracja miary", M.sel ? "Wybrany pomiar" : "Ostatni zmierzony odcinek", null), i = field("np. 5,00", "Prawdziwa długość w metrach"), b = btn("Ustaw miarę", "#14213D", "#fff");
  if (PL.r.mpu) i.value = (len * PL.r.mpu).toFixed(2).replace(".", ","); const ok = () => { const v = num(i.value); if (!v) { i.focus(); return; } PL.r.mpu = v / len; PL.r.cal = "odcinek " + m2(v); put(PL.p); S.close(); toast("Miara ustawiona."); };
  b.addEventListener("click", ok); i.addEventListener("keydown", (e) => { if (e.key === "Enter") ok(); }); S.b.append(el("div", `font:600 13px/1.4 ${F};color:#4A5568`, "Ile metrów ma naprawdę ten odcinek, bez naddatku? Pozostałe odległości na tym planie przeliczą się same."), i, b); setTimeout(() => i.focus(), 50);
}
const field = (ph, aria) => { const i = el("input", `box-sizing:border-box;width:100%;height:46px;border:1px solid #C9D2E3;border-radius:12px;padding:0 12px;font:700 16px ${F};color:#14213D;background:#fff`); i.placeholder = ph; i.inputMode = "decimal"; i.setAttribute("aria-label", aria); return i; };
const btn = (t, bg, fg) => el("button", `border:0;border-radius:12px;min-height:46px;padding:0 14px;font:800 14px ${F};background:${bg};color:${fg};cursor:pointer`, t);
const drop = async (id) => { const p = list.find((x) => x.id === id); if (!p) return; list = list.filter((x) => x !== p); dirty.delete(p); await tx(["m", "f"], "readwrite", (t) => { p.revs.forEach((r) => { t.objectStore("f").delete(id + ":" + r.k); t.objectStore("f").delete(id + ":" + r.k + ":d"); }); return t.objectStore("m").delete(id); }).catch(() => {}); };

/* ---------- wczytywanie ---------- */
const N = () => ({ site: "", title: "", floor: "", other: "", ver: null, scale: "1:100", rep: true, cmp: true, ntf: false, cal: null, page: 1 });
let W = N();
const release = () => { if (W.doc) try { W.doc.destroy(); } catch {} if (W.url) URL.revokeObjectURL(W.url); };
const toBlob = (c) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("obraz"))), "image/png"));
async function raster() {
  const job = (W.job = {}); W.busy = "Przygotowuję plan…"; W.err = ""; W.cal = null; redraw();
  try {
    let c = document.createElement("canvas"), pt = 0;
    if (W.doc) { const pg = await W.doc.getPage(W.page), v1 = pg.getViewport({ scale: 1 }), k = kOf(v1), vp = pg.getViewport({ scale: k }); c.width = Math.round(vp.width); c.height = Math.round(vp.height); await pg.render({ canvasContext: c.getContext("2d"), viewport: vp, background: "#fff" }).promise; pt = v1.width / c.width; pg.cleanup(); }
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
    let msg = "Plan zapisany w telefonie." + note; if (W.ntf && canNtf()) { window.IQ.chat.send("G:" + W.site, { text: "📐 " + (rep ? "Nowa wersja planu" : "Nowy plan") + ": " + r.name + " · " + fl + " · Rev. " + v, img: (await window.IQ.files.small(W.blob, 1200).catch(() => "")) || undefined }); msg += " Wiadomość poszła na czat."; }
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
  o.site = W.site; o.sSite = (e) => { W.site = e.target.value; redraw(); }; o.file = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f && window.IQ.xl.is(f)) return window.IQ.xl.read(f, W.site); choose(f); };
  o.has = !!W.blob; o.no = !W.blob; o.th = W.url ? "background:#fff url('" + W.url + "') center/contain no-repeat" : ""; o.fn = W.file ? W.file.name : ""; o.busy = !!W.busy; o.busyT = W.busy || ""; o.err = W.err || ""; o.hasErr = !!W.err;
  o.multi = !!W.doc && W.n > 1; o.pgT = "Strona " + W.page + " z " + (W.n || 1); const turn = (d) => () => { const q = W.page + d; if (q < 1 || q > W.n) return; W.page = q; raster(); }; o.pgP = turn(-1); o.pgN = turn(1);
  o.title = W.title; o.sTitle = (e) => { W.title = e.target.value; W.tt = 1; };
  const chip = (n, k, on) => ({ label: n, bg: on ? "#14213D" : "#fff", fg: on ? "#fff" : "#14213D", go: set("floor", k) });
  o.fl = L.pen("kond", KF.map((n) => chip(n, n, W.floor === n)).concat(own.map((n) => ({ ...chip(n, n, W.floor === "*" && W.other === n), go: () => { W.floor = "*"; W.other = n; redraw(); } }))).concat([chip("Inny", "*", W.floor === "*" && !own.includes(W.other))]));
  o.isO = W.floor === "*"; o.other = W.other; o.sOther = (e) => { W.other = e.target.value; }; o.bOther = () => redraw();
  o.ver = W.ver == null ? nextVer() : W.ver; o.sVer = (e) => { W.ver = e.target.value; }; o.scale = W.scale; o.sScale = (e) => { W.scale = e.target.value; }; o.bScale = () => redraw();
  { const X = window.IQ.xl.get(W.site); o.xlGo = () => window.IQ.xl.open(W.site); o.xlHas = !!X; o.xlT = X ? X.rows.length + " · " + X.file : ""; }
  const c = byScale(); o.calT = W.cal ? "Miara ustawiona: zaznaczony odcinek ma " + m2(W.cal.m) + "." : !W.blob ? "Najpierw wybierz plik." : c ? "Teraz miara idzie ze skali " + W.scale + ". Zaznacz znany wymiar, jeśli chcesz ją sprawdzić." : W.doc ? "Wpisz skalę albo zaznacz znany wymiar." : "Zdjęcie nie ma skali. Zaznacz znany wymiar, żeby miara działała.";
  o.calOk = W.cal ? "#0B5F43" : "#4A5568"; o.calB = W.cal ? "Popraw wymiar" : "Zaznacz wymiar na planie"; o.calGo = mark; o.calOp = W.blob ? "1" : ".5";
  const tg = (k, able, t, d, off) => ({ t, d: able ? d : off, on: String(able && W[k]), v: able && W[k] ? "TAK" : "NIE", bg: able && W[k] ? "#12805A" : "#E3E8F2", fg: able && W[k] ? "#fff" : "#14213D", op: able ? "1" : ".55", go: () => { if (!able) { toast(off); return; } W[k] = !W[k]; redraw(); } });
  const none = fl ? "Nie ma jeszcze planu: " + fl + "." : "Najpierw podaj nazwę kondygnacji.";
  o.tgs = [tg("rep", !!p, "Zastąp poprzednią wersję", W.rep ? "Pinezki i rysunki przejdą na nowy plan. Rev. " + (p ? last(p).id : "") + " zostanie w historii." : "Będzie osobnym arkuszem, bez pinezek.", none), tg("cmp", !!p && W.rep, "Pokaż zmiany między wersjami", "Zielone: doszło. Czerwone: zniknęło.", p ? "Działa razem z „Zastąp poprzednią wersję”." : none), tg("ntf", canNtf(), "Powiadom ekipę", "Wiadomość na czacie budowy. Sam plan zostaje na Twoim telefonie.", "Ta budowa nie ma jeszcze swojego czatu.")];
  o.save = save; o.saveOp = W.blob && !W.busy ? "1" : ".6"; return o;
}
/* plan do wyslania czatem: obraz bez rysunkow + pinezki, dymki, rysunki i miary (do otwarcia i edycji u odbiorcy) */
const jpg = async (blob, max, q) => { const b = await createImageBitmap(blob), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); const u = c.toDataURL("image/jpeg", q), o = { u, w: c.width, h: c.height }; c.width = c.height = 0; return o; };
async function snap(max = 1000, q = 0.62) {
  const self = selfNow, PL = self && self._pl, s = self && self.state; if (!PL || !PL.p || !s) return null;
  const p = PL.p, r = PL.r, sh = PL.sheet, W = p.w || {};
  const pins = (s.pins ? s.pins.filter((x) => x.sh === sh) : W.pins || []).map((x) => { const y = { ...x }; delete y.sh; delete y.photos; delete y.mph; return y; });
  const notes = (s.notes ? s.notes.filter((x) => x.sh === sh) : W.notes || []).map((x) => { const y = { ...x }; delete y.sh; return y; });
  const strokes = s.strokes && s.strokes[sh] !== undefined ? s.strokes[sh] : W.strokes || [], meas = s.meas && s.meas[sh] !== undefined ? s.meas[sh] : W.meas || [];
  let b = await tx("f", "readonly", (t) => t.objectStore("f").get(p.id + ":" + r.k)); if (!b && p.px) b = await pagePng(p); if (!b) return null;
  const im = await jpg(b, max, q);
  return { v: 1, site: PL.site, name: r.name || p.floor, floor: p.floor, by: localStorage.getItem("iqName") || "", rw: im.w, rh: im.h, mpu: r.mpu || 0, cal: r.cal || "", src: p.id, w: { pins, notes, strokes, meas }, base: im.u };
}
/* plan z czatu: zapisuje kopie w telefonie i otwiera ja w Planach, z mozliwoscia edycji i usuwania wszystkiego */
async function adopt(R) {
  if (tm) await flush(); if (!list) await load(); const id = "c" + R.key; let p = list.find((x) => x.id === id);
  if (!p) {
    if (!R.base) return toast("Ten plan nie ma obrazu. Poproś o ponowne wysłanie.");
    const b = await (await fetch(R.base)).blob(), d = new Date(), r = { k: "r", id: "tymczasowy", d: d.getDate() + " " + MON[d.getMonth()], by: R.by || "", name: R.name || "Plan z czatu", w: R.rw, h: R.rh, mpu: R.mpu || 0, cal: R.cal || "" };
    p = { id, tmp: 1, site: R.site, floor: "Plan z czatu", ts: Date.now(), revs: [r], w: { pins: R.w.pins || [], notes: R.w.notes || [], strokes: R.w.strokes || [], meas: R.w.meas || [] } };
    try { await tx(["m", "f"], "readwrite", (t) => { t.objectStore("f").put(b, id + ":r"); return t.objectStore("m").put(p, id); }); } catch (e) { return toast("Brak miejsca w telefonie. Planu nie otworzę."); }
    list.push(p);
  }
  if (p.tmp) toast("Plan tymczasowy: zniknie po otwarciu innego. Aby zachować: lista planów, ✎, Zapisz plan."); const h = R.site === DEMO ? "Projekt.dc.html" : "PlanMoj.dc.html"; if (selfNow && location.hash.replace(/^#/, "") === h) { go(R.site, id); window.IQ.plan.reset(); } else go(R.site, id);
}
window.IQ.plan = { renameDlg, snap, adopt, vh, shp, sweeper, arrow, tell, shot, check, SRC, asProj, rec, put, pages, pick, pro, openPage, setLast, lastOf, units, num, reset() { if (selfNow) { fresh(selfNow); selfNow._first = 0; } redraw(); },
  /* po edycji projektu: budowa i nazwy w zapisanych stronach, a ukryta strona przestaje byc "ostatnio otwarta" */
  async syncProj(m) { if (tm) await flush(); const D = (list || []).filter((p) => p.px && p.px.m === m.id); for (const p of D) { const g = m.pages[p.px.n - 1]; if (lastOf(p.site) === p.id && (g.hid || p.site !== m.site)) setLast(p.site, ""); p.site = m.site; p.floor = g.title; p.revs[0].name = g.title; p.revs[0].by = m.name; await put(p); } },
  askDel, remember, undo, wipe, async dropProj(id) { if (tm) await flush(); if (!list) await load(); try { const A = JSON.parse(localStorage.getItem("iqPlanLast") || "{}"); Object.keys(A).forEach((s) => { if (String(A[s]).startsWith("x" + id + "-")) setLast(s, ""); }); } catch {} const D = list.filter((p) => p.px && p.px.m === id); list = list.filter((p) => !D.includes(p)); await tx(["m", "f"], "readwrite", (t) => { D.forEach((p) => { t.objectStore("m").delete(p.id); t.objectStore("f").delete(p.id + ":r"); }); return t.objectStore("m").count(); }).catch(() => {}); }, join, keep, mount, calib, form, forSite, go, drop, today: iso, ago: (n) => iso(new Date(Date.now() - n * 864e5)),
  async rename(a, b) { window.IQ.xl.rename(a, b); if (!list) { await load(); } for (const p of list || []) if (p.site === a) { p.site = b; await put(p); } } };

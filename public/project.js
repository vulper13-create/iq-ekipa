// Projekty wykonawcze: wczytanie calego PDF, podzial na czesci (project-scan.js), wyszukiwarka i przegladarka rysunkow.
// Plik i wynik podzialu zostaja w telefonie (IndexedDB "iqProj"). Wspolny dostep wlaczy dopiero docelowy serwer (project-share.js).
import { scan, CATS, ROLES, fold, short } from "./project-scan.js?v=146";
import { openView } from "./project-view.js?v=146";
import { share } from "./project-share.js?v=146";
import { card, edit, live, catsOf, count } from "./project-edit.js?v=146";
const F = "'Plus Jakarta Sans',sans-serif", V = "./vendor/pdfjs/";
const idb = () => new Promise((res, rej) => { const r = indexedDB.open("iqProj", 1); r.onupgradeneeded = () => { r.result.createObjectStore("m"); r.result.createObjectStore("f"); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = async (st, mode, fn) => { const d = await idb(); try { return await new Promise((res, rej) => { const t = d.transaction(st, mode), q = fn(t); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error || new Error("idb")); }); } finally { d.close(); } };
const S = { list: null, busy: null, err: "", q: "", role: "wyk", cur: null, open: {} };
try { S.role = localStorage.getItem("iqPrjRole") || "wyk"; } catch {}
const draw = () => { if (/^(Projekt|PlanMoj|PlanyBudowy)/.test(location.hash.slice(1))) try { window.IQ.redraw(); } catch {} };
let lib = null; const pdfjs = () => (lib = lib || import(V + "pdf.min.js").then((m) => { m.GlobalWorkerOptions.workerSrc = new URL(V + "pdf.worker.min.js", import.meta.url).href; return m; }).catch((e) => { lib = null; throw e; }));
const openPdf = async (buf) => (await pdfjs()).getDocument({ data: new Uint8Array(buf), standardFontDataUrl: new URL(V + "standard_fonts/", import.meta.url).href, verbosity: 0 }).promise;
const docs = new Map(); /* najwyzej dwa otwarte pliki naraz: tyle potrzebuje nakladanie */
const keep = (id, d) => { docs.delete(id); docs.set(id, d); while (docs.size > 2) { const k = docs.keys().next().value; docs.get(k).destroy(); docs.delete(k); } return d; };
const docOf = async (id) => { if (docs.has(id)) return keep(id, docs.get(id)); let b = await tx("f", "readonly", (t) => t.objectStore("f").get(id)); if (!b && share.on()) { b = await share.file(id); await tx("f", "readwrite", (t) => t.objectStore("f").put(b, id)); } if (!b) throw new Error("brak pliku"); return keep(id, await openPdf(await b.arrayBuffer())); };

/* tekst strony -> wiersze od gory do dolu */
const toLines = (tc, vp) => {
  const R = []; for (const it of tc.items) { if (!it.str || !it.str.trim()) continue; const m = vp.transform, a = it.transform, x = m[0] * a[4] + m[2] * a[5] + m[4], y = m[1] * a[4] + m[3] * a[5] + m[5]; let r = R.find((q) => Math.abs(q.y - y) < 3); if (!r) R.push(r = { y, i: [] }); r.i.push([x, it.str, it.width]); }
  return R.sort((a, b) => a.y - b.y).map((r) => { r.i.sort((a, b) => a[0] - b[0]); let s = "", e = null; for (const [x, t, w] of r.i) { s += (e !== null && x - e > 1.2 ? " " : "") + t; e = x + w; } return s; });
};
const load = async () => { if (S.list) return; S.list = []; try { S.list = (await tx("m", "readonly", (t) => t.objectStore("m").getAll())).sort((a, b) => b.ts - a.ts); } catch { S.err = "Przeglądarka nie pozwala zapisywać plików w telefonie."; } S.ok = true; draw(); if (share.on()) try { const R = (await share.list()).filter((r) => r && r.id && Array.isArray(r.pages) && !S.list.some((p) => p.id === r.id)); if (R.length) { S.list = S.list.concat(R).sort((a, b) => b.ts - a.ts); draw(); } } catch (e) { console.warn("serwer projektow", e); } };
const save = (p) => tx("m", "readwrite", (t) => t.objectStore("m").put(p, p.id));

async function add(file, site) {
  if (S.busy) return; S.err = ""; if (window.IQ.xl && window.IQ.xl.is(file)) return window.IQ.xl.read(file, site); /* Excel: lista obwodow tej budowy */
  if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") { S.err = "To nie jest plik PDF ani Excel."; return draw(); }
  if (file.size > 80e6) { S.err = "Plik ma ponad 80 MB. Zmniejsz go i spróbuj ponownie."; return draw(); }
  const st = (t, v) => { S.busy = { t, v }; draw(); }; st("Otwieram plik…", 2);
  try {
    const buf = await file.arrayBuffer(), id = "p" + Date.now(), d = await openPdf(buf.slice(0)), P = [];
    for (let i = 1; i <= d.numPages; i++) { const p = await d.getPage(i), vp = p.getViewport({ scale: 1 }); P.push({ w: vp.width, h: vp.height, lines: toLines(await p.getTextContent(), vp) }); if (i % 4 === 0 || i === d.numPages) st("Czytam stronę " + i + " z " + d.numPages, 5 + 45 * i / d.numPages); }
    if (!P.some((p) => p.lines.length)) throw Object.assign(new Error("skan"), { msg: "Ten PDF to same skany bez tekstu, więc nie da się go podzielić automatycznie." });
    const r = scan(P), m = { id, ts: Date.now(), file: file.name, name: r.object || file.name.replace(/\.pdf$/i, ""), site, no: r.no, n: d.numPages, pages: r.pages, sockets: r.sockets, txt: P.map((p) => fold(p.lines.join(" \n "))), th: {} };
    await tx(["f", "m"], "readwrite", (t) => { t.objectStore("f").put(new Blob([buf], { type: "application/pdf" }), id); return t.objectStore("m").put(m, id); });
    keep(id, d); S.list.unshift(m); S.cur = id; S.q = "";
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
    const D = m.pages.filter((p) => p.draw);
    for (let i = 0; i < D.length; i++) { st("Przygotowuję miniatury " + (i + 1) + " z " + D.length, 50 + 50 * i / D.length); try { m.th[D[i].p] = await thumb(d, D[i].p); } catch (e) { console.warn("miniatura", D[i].p, e); } await new Promise((r) => setTimeout(r)); }
    await save(m); if (share.on()) { st("Wysyłam na serwer…", 98); try { await share.put(m, new Blob([buf], { type: "application/pdf" })); } catch { S.err = "Projekt jest w telefonie, ale nie udało się go wysłać na serwer."; } } S.busy = null; draw();
  } catch (e) { console.warn("projekt", e); S.busy = null; S.err = e.msg || (e.name === "PasswordException" ? "PDF jest zabezpieczony hasłem." : e.name === "QuotaExceededError" ? "Za mało miejsca w telefonie." : "Nie udało się wczytać pliku."); draw(); }
}
async function thumb(d, n) {
  const p = await d.getPage(n), v0 = p.getViewport({ scale: 1 }), vp = p.getViewport({ scale: 320 / v0.width }), c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  await p.render({ canvasContext: g, viewport: vp }).promise; p.cleanup(); return c.toDataURL("image/jpeg", 0.7);
}

/* ---- dane dla ekranu ---- */
const cur = () => (S.list || []).find((p) => p.id === S.cur) || null;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function search(m, q) {
  const f = fold(q); if (f.length < 1) return null; const re = new RegExp("(^|[^a-z0-9])" + esc(f) + (/\d$/.test(f) ? "(?![0-9a-z])" : ""));
  const so = m.sockets.filter((s) => re.test(fold(s.room)) || re.test(fold(s.id)) || fold(s.pd) === f), pg = m.pages.filter((p, i) => !p.hid && (re.test(m.txt[i]) || re.test(fold(p.title + " " + p.no)))).sort((a, b) => b.draw - a.draw || a.p - b.p);
  return { so, pg };
}
const item = (m, p, q) => ({ title: p.title, sub: [p.no, p.floor, p.bld && "budynek " + p.bld, "str. " + p.p].filter(Boolean).join(" · "), hasTh: !!m.th[p.p], noTh: !m.th[p.p], th: "background:#fff url('" + (m.th[p.p] || "") + "') center/contain no-repeat", num: String(p.p), go: () => { if (q) view({ m, n: p.p, q }); else window.IQ.plan.openPage(m, p.p).then((x) => x && window.IQ.plan.go(m.site, x.id)); } });
const view = (o) => { const P = window.IQ.plan; P.view = openView({ ...o, docOf: P.SRC.docOf, search, fold, esc, all: () => { const own = P.asProj(o.m.site); return (own ? [own] : []).concat(S.list || []); } }); };
const PURP = { PL: "gniazdo", PEL: "gniazdo + 230V", AP: "Wi-Fi" };
const rows = (so) => { const G = new Map(); so.forEach((s) => { const k = s.pd + "|" + (s.room || "?"); if (!G.has(k)) G.set(k, []); G.get(k).push(s); }); return [...G.values()].map((g) => ({ room: g[0].room ? (/^\d/.test(g[0].room) ? "Sala " + g[0].room : g[0].room) : "Brak numeru sali w projekcie", ids: g[0].pd + " · " + g.length + " szt.", list: g.map((s) => ({ id: s.id, u: PURP[s.use] || s.use, l: s.len + " m" })), len: "kabel ok. " + g.reduce((a, s) => a + s.len, 0) + " m" })); };
/* czesci dla wybranej roli, w kolejnosci roli; wlasne czesci widzi kazda rola */
const roleCats = (m) => { const C = catsOf(m), r = ROLES.find((x) => x.k === S.role) || ROLES[0]; return r.c.map((k) => C.find((c) => c.k === k)).filter(Boolean).concat(C.filter((c) => c.own)); };
const PL = () => window.IQ.plan;
function remove(m) {
  S.cur = S.cur === m.id ? null : S.cur; S.list = S.list.filter((p) => p !== m); if (docs.has(m.id)) { docs.get(m.id).destroy(); docs.delete(m.id); }
  PL().dropProj(m.id).then(() => PL().reset());
  tx(["f", "m"], "readwrite", (t) => { t.objectStore("f").delete(m.id); return t.objectStore("m").delete(m.id); }).then(() => window.IQ.toast("Projekt usunięty z telefonu."), () => window.IQ.toast("Nie udało się usunąć projektu z pamięci telefonu."));
}
const change = (m) => edit(m, (W) => {
  const old = JSON.parse(JSON.stringify({ name: m.name, site: m.site, pages: m.pages, ed: m.ed || {} })), o0 = m.orig; if (!m.orig) m.orig = old.pages; Object.assign(m, W);
  save(m).then(() => { PL().syncProj(m).then(() => PL().reset()); window.IQ.toast("Projekt zapisany."); }, () => { Object.assign(m, old); m.orig = o0; draw(); window.IQ.toast("Brak miejsca w telefonie. Zmian nie zapisano."); });
});
/* karta z pigulkami: ekran Projekty i lista planow budowy; before zamyka okno, w ktorym karta stoi */
const cardOf = (m, redo, before = (f) => f()) => card(m, { redo, open: () => before(() => { S.cur = m.id; S.q = ""; if (/^#?Projekty/.test(location.hash)) draw(); else location.hash = "Projekty.dc.html"; }), edit: () => before(() => change(m)), del: () => before(() => remove(m)) });
window.IQ.prj = {
  card: cardOf, mount(f) { f.querySelectorAll("[data-prj]").forEach((d) => { const m = (S.list || []).find((p) => p.id === d.dataset.prj); if (m) d.replaceChildren(cardOf(m, () => window.IQ.redraw())); }); },
  all: () => S.list || [], ready: () => { load(); return !!S.ok; }, docOf, search, short, view, live, groups: (m) => catsOf(m).map((c) => ({ k: c.k, n: c.n.replace(/^(Tabele|Opis): (.)/, (a, b, d) => d.toUpperCase()), c: c.c, p: live(m).filter((p) => p.cats.includes(c.k)) })).filter((g) => g.p.length),
  setFloor(m, n, f) { const p = m.pages[n - 1]; if (!p) return; if (!m.orig) m.orig = JSON.parse(JSON.stringify(m.pages)); p.floor = f; save(m).catch(() => window.IQ.toast("Nie udało się zapisać piętra.")); }, add, load, remove, hide(m, n) { const p = m.pages[n - 1]; if (!p) return; if (!m.orig) m.orig = JSON.parse(JSON.stringify(m.pages)); p.hid = 1; save(m).then(() => { PL().syncProj(m).then(() => PL().reset()); window.IQ.toast("Strona usunięta. Przywrócisz ją w edycji projektu."); }, () => { delete p.hid; window.IQ.toast("Nie udało się zapisać zmiany."); }); }, pdf: openPdf, async rename(a, b) { for (const p of (await tx("m", "readonly", (t) => t.objectStore("m").getAll())) || []) if (p.site === a) await tx("m", "readwrite", (t) => { t.objectStore("m").put({ ...p, site: b }, p.id); }); (S.list || []).forEach((p) => { if (p.site === a) p.site = b; }); }, forSite: (n) => { load(); return (S.list || []).filter((p) => p.site === n); }, open(id) { S.cur = id; S.q = ""; },
  ui() {
    load(); const m = cur(), o = { busy: !!S.busy, busyT: S.busy ? S.busy.t : "", busyV: S.busy ? Math.round(S.busy.v) : 0, err: S.err, hasErr: !!S.err, inList: !m, inP: !!m && !S.busy, back: () => { if (m) { S.cur = null; draw(); } else history.back(); } };
    o.ttl = m ? m.name : "Projekty"; o.sub = m ? [m.site, m.no && "nr " + m.no, count(m)].filter(Boolean).join(" · ") : "Cały projekt z jednego pliku PDF"; o.canAdd = !m && !S.busy;
    o.list = (S.list || []).map((p) => ({ id: p.id })); o.share = share.info(); o.none = !!S.list && !S.list.length && !S.busy;
    o.q = S.q; o.setQ = (e) => { S.q = e.target.value; draw(); }; o.clrQ = () => { S.q = ""; draw(); }; o.hasQ = !!S.q.trim(); o.noQ = !o.hasQ;
    o.roles = ROLES.map((r) => ({ label: r.n, cls: S.role === r.k ? "pl on" : "pl", on: String(S.role === r.k), go: () => { S.role = r.k; try { localStorage.setItem("iqPrjRole", r.k); } catch {} draw(); } }));
    o.edit = () => change(m); o.empty = !!m && !live(m).length; o.groups = []; o.res = []; o.so = []; o.resT = ""; if (!m) return o;
    if (o.hasQ) { const r = search(m, S.q.trim()); o.so = rows(r.so).slice(0, 60); o.res = r.pg.slice(0, 60).map((p) => item(m, p, S.q.trim())); o.resT = r.so.length || r.pg.length ? (r.so.length ? "Gniazda: " + r.so.length + " · " : "") + "strony: " + r.pg.length : "Nic nie znaleziono"; }
    else o.groups = roleCats(m).map((c) => ({ c, p: live(m).filter((p) => p.cats.includes(c.k)) })).filter((g) => g.p.length).map((g, i) => { const id = S.role + g.c.k, open = S.open[id] === undefined ? i === 0 : S.open[id]; return { n: g.c.n, col: g.c.c, cnt: String(g.p.length), open, ar: open ? "▴" : "▾", tog: () => { S.open[id] = !open; draw(); }, items: open ? g.p.map((p) => item(m, p, "")) : [], list: open && g.c.k === "gniazda" && m.sockets.length > 0, so: () => { S.all = !S.all; draw(); }, soT: S.all ? "Ukryj listę gniazd" : "Lista wszystkich gniazd (" + m.sockets.length + ")", rows: open && g.c.k === "gniazda" && S.all ? rows(m.sockets) : [] }; });
return o;
  }
};

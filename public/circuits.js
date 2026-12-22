// Lista obwodow z Excela (.xlsx) albo .csv: czytana w telefonie, osobna dla kazdej budowy. Opisy trafiaja do odpowiedzi AI na planie.
const F = "'Plus Jakarta Sans',sans-serif", KEY = "iqXl", toast = (t) => window.IQ.toast(t);
const el = (t, css, x) => { const e = document.createElement(t); e.style.cssText = css; if (x != null) e.textContent = x; return e; };
const fold = (s) => String(s).toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const all = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { return {}; } };
const put = (site, v) => { const A = all(); if (v) A[site] = v; else delete A[site]; try { localStorage.setItem(KEY, JSON.stringify(A)); return true; } catch { return false; } };
const bad = (m) => Object.assign(new Error(m), { msg: m });

/* ---- plik .xlsx to zip z XML ---- */
async function unzip(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf); let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw bad("To nie jest plik .xlsx.");
  const n = v.getUint16(e + 10, true), M = new Map(); let p = v.getUint32(e + 16, true);
  for (let i = 0; i < n && v.getUint32(p, true) === 0x02014b50; i++) { const nl = v.getUint16(p + 28, true); M.set(new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)).replace(/\\/g, "/"), { m: v.getUint16(p + 10, true), c: v.getUint32(p + 20, true), s: v.getUint32(p + 24, true), o: v.getUint32(p + 42, true) }); p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
  return async (name) => {
    const f = M.get(name); if (!f) return null; if (f.s > 40e6) throw bad("Arkusz jest za duży."); const a = f.o + 30 + v.getUint16(f.o + 26, true) + v.getUint16(f.o + 28, true), d = u.subarray(a, a + f.c); if (!f.m) return new TextDecoder().decode(d);
    if (typeof DecompressionStream === "undefined") throw bad("Ta przeglądarka jest za stara, żeby czytać Excela. Zapisz plik jako .csv.");
    return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
  };
}
const xml = (t) => new DOMParser().parseFromString(t, "application/xml"), tags = (n, t) => [...n.getElementsByTagNameNS("*", t)];
const colN = (r) => { let n = 0; for (const c of r) { const k = c.charCodeAt(0) - 64; if (k < 1 || k > 26) break; n = n * 26 + k; } return n - 1; };
const numT = (t) => (/^-?\d+(\.\d+)?(e[-+]?\d+)?$/i.test(t) ? String(+(+t).toFixed(6)).replace(".", ",") : t);
async function xlsx(buf) {
  const g = await unzip(buf), wb = await g("xl/workbook.xml"); if (!wb) throw bad("To nie jest arkusz Excela."); const rel = new Map(tags(xml((await g("xl/_rels/workbook.xml.rels")) || "<a/>"), "Relationship").map((r) => [r.getAttribute("Id"), r.getAttribute("Target")]));
  const st = await g("xl/sharedStrings.xml"), SS = st ? tags(xml(st), "si").map((s) => tags(s, "t").filter((t) => t.parentNode.localName !== "rPh").map((t) => t.textContent).join("")) : [], out = [];
  for (const s of tags(xml(wb), "sheet").slice(0, 30)) {
    const id = s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id") || s.getAttribute("r:id"), t = rel.get(id); if (!t) continue; const x = await g(t[0] === "/" ? t.slice(1) : "xl/" + t.replace(/^\.\//, "")); if (!x) continue; const R = [];
    for (const r of tags(xml(x), "row").slice(0, 5000)) { const L = []; let k = 0; for (const c of [...r.children]) { if (c.localName !== "c") continue; const a = c.getAttribute("r"); if (a) k = colN(a); const ty = c.getAttribute("t"), v = tags(c, "v")[0]; let q = ty === "inlineStr" ? tags(c, "t").map((z) => z.textContent).join("") : v ? v.textContent : ""; if (ty === "s") q = SS[+q] || ""; else if (!ty || ty === "n") q = numT(q); else if (ty === "e") q = ""; if (k < 60) L[k] = q.replace(/\s+/g, " ").trim(); k++; } R.push(Array.from(L, (z) => z || "")); }
    if (R.some((r) => r.some(Boolean))) out.push({ n: s.getAttribute("name") || "Arkusz", R });
  }
  return out;
}
function csv(buf) {
  let t; try { t = new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch { t = new TextDecoder("windows-1250").decode(buf); } t = t.replace(/^\ufeff/, ""); const h = t.split("\n").slice(0, 5).join("\n"), d = [";", "\t", ","].sort((a, b) => h.split(b).length - h.split(a).length)[0], R = []; let r = [], c = "", q = false;
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += x; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === d) { r.push(c.trim()); c = ""; } else if (x === "\n") { r.push(c.trim()); R.push(r); r = []; c = ""; } else if (x !== "\r") c += x; } if (c || r.length) { r.push(c.trim()); R.push(r); } return [{ n: "Lista", R: R.slice(0, 5000) }];
}
/* ---- gdzie jest numer obwodu, a gdzie opis ---- */
const CODE = /^(obw(od|ód)?\.?\s*)?(nr\s*)?[a-z]{0,6}[\d\/.\-_]*\d[a-z]{0,2}([.\/\-]?[a-z]{0,3}\d+[a-z]?)*$/i, isCode = (s) => s.length < 22 && CODE.test(s) && /\d/.test(s) && !/^\d+,\d+$/.test(s);
function guess(R) {
  const W = Math.max(...R.map((r) => r.length)), HEAD = /obw[oó]d|nr\b|numer|symbol|oznacz|lp\b|l\.p|opis|nazwa|odbior|pomieszcz|zabezp|przew|kabel|moc/i; let hd = -1, hs = 1; R.slice(0, 30).forEach((r, i) => { const n = r.filter((c) => c && c.length < 40 && HEAD.test(c)).length; if (n > hs) { hs = n; hd = i; } });
  const B = R.slice(hd + 1), H = hd >= 0 ? R[hd] : [], sc = [], tx = [];
  for (let c = 0; c < W; c++) { const V = B.map((r) => r[c] || "").filter(Boolean), h = H[c] || "", k = V.filter(isCode).length / Math.max(1, V.length); sc[c] = V.length ? k * Math.min(1, V.length / 3) + (/obw/i.test(h) ? 1.5 : /symbol|oznacz/i.test(h) ? 0.8 : /^\s*(nr|numer)/i.test(h) ? 0.5 : 0) + (V.some((q) => /\d[a-z]$/i.test(q)) ? 0.2 : 0) - (/lp|l\.p|moc|pr[aą]d|ilo|zabezp|przekr|d[lł]ug/i.test(h) ? 0.8 : 0) - c * 0.01 : -9; tx[c] = V.length ? V.reduce((a, q) => a + (/[a-ząćęłńóśźż]{3}/i.test(q) ? Math.min(40, q.length) : 0), 0) / B.length + (/opis|nazwa|odbior|przezn/i.test(h) ? 25 : 0) : -9; }
  const code = sc.indexOf(Math.max(...sc)); tx[code] = -99; const t = tx.indexOf(Math.max(...tx)); return { hd, code, tx: t === code ? -1 : t };
}
const clean = (s) => fold(s).replace(/^obw(od)?\.?\s*/, "").replace(/^nr\.?\s*/, "").replace(/\s+/g, "");
/* wiersze listy: { k: numer, t: opis, m: reszta }; pusty numer pod obwodem to dalszy ciag opisu, samotny napis to naglowek czesci */
function rows(sh, m) {
  const H = m.hd >= 0 ? sh.R[m.hd] : [], out = []; let sec = "";
  sh.R.slice(m.hd + 1).forEach((r) => { const full = r.filter(Boolean); if (!full.length) return; const k = r[m.code] || "", t = m.tx >= 0 ? r[m.tx] || "" : ""; if (full.length === 1 && t && m.tx > 0 && out.length) { const p = out[out.length - 1]; p.t = (p.t + ", " + t).slice(0, 300); return; } if (full.length === 1 && !(k && isCode(k))) { sec = full[0].slice(0, 80); return; }
    const more = r.map((c, i) => (c && i !== m.code && i !== m.tx && !/^(lp|l\.p)/i.test(H[i] || "") ? (H[i] ? H[i].slice(0, 24) + ": " : "") + c : "")).filter(Boolean).join(" · ").slice(0, 300); if (!k) { const p = out[out.length - 1]; if (p && t) p.t = (p.t + ", " + t).slice(0, 300); return; } out.push({ k: k.slice(0, 40), t: t.slice(0, 300), m: more, s: sec }); });
  return out;
}
const get = (site) => all()[site] || null;
/* numer z planu -> wiersze listy; "20a" bez wlasnego wiersza trafia do "20" */
function find(site, k) { const L = get(site); if (!L || !k) return []; const n = clean(k), by = (f) => L.rows.filter((r) => f(clean(r.k))); let q = by((c) => c === n); if (!q.length) q = by((c) => c.endsWith("/" + n) || n.endsWith("/" + c)); if (!q.length) { const d = /^(\d+)[a-z]$/.exec(n); if (d) q = by((c) => c === d[1]); } return q; }
/* w dymku tylko zabezpieczenie i przewod, bez nazw kolumn; reszta jest na liscie */
const brief = (m) => m.split(" · ").filter((x) => /^[^:]*(zabezp|bezpiecz|przew|kabel|kabl)[^:]*: /i.test(x)).map((x) => x.replace(/^[^:]*: /, "")).join(" · ");
const say = (site, k) => { const q = find(site, k); return q.slice(0, 3).map((r) => [(clean(r.k) !== clean(k) || q.length > 1) && (r.s && q.length > 1 ? r.s : r.k), r.t, brief(r.m)].filter(Boolean).join(" · ")).join("\n"); };
/* wiersze pasujace do pytania dla AI */
function ctx(site, q) { const L = get(site); if (!L) return null; const W = fold(q).split(/[^a-z0-9\/.]+/).filter((w) => w.length > 2 || /\d/.test(w)).map((w) => (w.length > 5 ? w.slice(0, -2) : w)), T = L.rows.map((r) => ({ r: [r.k, r.t, r.m, r.s].filter(Boolean).join(" | "), n: 0 })); T.forEach((x) => { const f = fold(x.r); x.n = W.filter((w) => f.includes(w)).length; }); let n = 0; return T.sort((a, b) => b.n - a.n).map((x) => x.r).filter((s) => (n += s.length + 3) < 3500); }

const BT = (t, bg, fg, go) => { const b = el("button", `border:0;border-radius:12px;min-height:44px;padding:0 14px;font:800 13px ${F};background:${bg};color:${fg};cursor:pointer`, t); b.addEventListener("click", go); return b; };
function choose(site, done) { const i = document.createElement("input"); i.type = "file"; i.accept = ".xlsx,.xlsm,.csv,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"; i.setAttribute("aria-label", "Wybierz listę obwodów"); i.style.display = "none"; document.body.append(i); i.addEventListener("change", () => { const f = i.files[0]; i.remove(); if (f) read(f, site, done); }); i.addEventListener("cancel", () => i.remove()); i.click(); }
async function read(f, site, done) {
  try {
    if (f.size > 15e6) throw bad("Plik ma ponad 15 MB."); const buf = await f.arrayBuffer(), h = new Uint8Array(buf.slice(0, 4)); if (h[0] === 0xd0 && h[1] === 0xcf) throw bad("To stary plik .xls albo plik z hasłem. W Excelu zapisz go jako .xlsx bez hasła."); const Sh = h[0] === 0x50 && h[1] === 0x4b ? await xlsx(buf) : csv(buf); if (!Sh.length || !Sh.some((s) => s.R.some((r) => r.some(Boolean)))) throw bad("Ten plik jest pusty."); setup(f.name, Sh, site, done);
  } catch (e) { console.warn("excel", e); toast(e.msg || "Nie udało się wczytać tego pliku."); }
}
/* sprawdzenie przed zapisem: arkusz i kolumny mozna zmienic */
function setup(file, Sh, site, done) {
  const S = window.IQ.L.sheet("Lista obwodów", file, null); S.x.textContent = "Anuluj"; const best = Sh.map((s) => rows(s, guess(s.R)).filter((r) => isCode(r.k)).length); let i = best.indexOf(Math.max(...best)), m = guess(Sh[i].R);
  const chips = (t, L, on, go) => { const w = el("div", "display:flex;flex-direction:column;gap:5px;flex:none"), r = el("div", "display:flex;gap:6px;overflow-x:auto;padding-bottom:2px"); L.forEach(([k, n]) => { const a = k === on, b = el("button", `flex:none;border:2px solid ${a ? "#14213D" : "#C9D2E3"};border-radius:99px;min-height:38px;padding:0 13px;font:700 13px ${F};background:${a ? "#14213D" : "#fff"};color:${a ? "#fff" : "#14213D"}`, n); b.setAttribute("aria-pressed", String(a)); b.addEventListener("click", () => { go(k); draw(); }); r.append(b); }); w.append(el("div", `font:700 13px ${F};color:#4A5568`, t), r); return w; };
  const draw = () => {
    const s = Sh[i], H = m.hd >= 0 ? s.R[m.hd] : [], W = Math.max(...s.R.map((r) => r.length)), C = []; for (let c = 0; c < W; c++) if (s.R.slice(m.hd + 1).some((r) => r[c])) C.push([c, H[c] || "Kolumna " + (c < 26 ? String.fromCharCode(65 + c) : c + 1)]);
    const R = rows(s, m), P = el("div", "display:flex;flex-direction:column;gap:6px;overflow-y:auto;min-height:90px;flex:1 1 auto"); R.slice(0, 30).forEach((r) => P.append(line(r))); if (!R.length) P.append(el("div", `font:700 14px ${F};color:#9B1C26`, "Nie widzę tu obwodów. Wybierz inną kolumnę albo arkusz."));
    const ok = BT(R.length ? "Zapisz listę (" + R.length + ")" : "Zapisz listę", "#FFC93C", "#14213D", () => { if (!R.length) return; if (!put(site, { file, ts: Date.now(), sheet: s.n, rows: R })) return toast("Brak miejsca w telefonie. Listy nie zapisano."); S.close(true); toast("Lista obwodów zapisana."); window.IQ.redraw(); if (done) done(); }); ok.style.minHeight = "50px"; ok.style.flex = "none"; ok.style.opacity = R.length ? "1" : ".5";
    S.b.replaceChildren(...[Sh.length > 1 && chips("Arkusz", Sh.map((q, k) => [k, q.n]), i, (k) => { i = k; m = guess(Sh[i].R); }), chips("Numer obwodu", C, m.code, (k) => { if (m.tx === k) m.tx = m.code; m.code = k; }), chips("Opis", C.filter((q) => q[0] !== m.code), m.tx, (k) => { m.tx = k; }), P, ok].filter(Boolean));
  };
  S.b.style.overflowY = "hidden"; draw();
}
function line(r, go) { const b = el(go ? "button" : "div", `display:flex;gap:10px;align-items:flex-start;text-align:left;width:100%;box-sizing:border-box;border:1px solid #DDE3EE;border-radius:12px;background:#fff;padding:9px 11px;flex:none;color:#14213D`), t = el("div", "flex:1;min-width:0"); b.append(el("b", `flex:none;min-width:44px;max-width:110px;overflow-wrap:anywhere;font:800 14px/1.3 ${F};color:#5B37D6`, r.k), t); t.append(el("div", `font:700 14px/1.3 ${F};overflow-wrap:anywhere`, r.t || "bez opisu")); if (r.m) t.append(el("div", `font:600 12px/1.35 ${F};color:#4A5568;overflow-wrap:anywhere`, r.m)); if (go) { b.setAttribute("aria-label", "Pokaż na planie obwód " + r.k); b.addEventListener("click", go); } return b; }
/* zapisana lista; onRow: dotkniecie wiersza pokazuje obwod na planie */
function open(site, onRow) {
  const L = get(site); if (!L) return choose(site, () => open(site, onRow)); const S = window.IQ.L.sheet("Lista obwodów", L.file, null), I = el("input", `box-sizing:border-box;width:100%;flex:none;height:46px;border:1px solid #C9D2E3;border-radius:12px;padding:0 12px;font:600 16px ${F};color:#14213D;background:#fff`), P = el("div", "display:flex;flex-direction:column;gap:6px;overflow-y:auto;overscroll-behavior:contain;flex:1 1 auto;min-height:120px"), B = el("div", "display:grid;grid-template-columns:1fr 1fr;gap:8px;flex:none"); S.x.textContent = "Zamknij"; I.type = "search"; I.placeholder = "Szukaj: 20a, kuchnia…"; I.setAttribute("aria-label", "Szukaj na liście obwodów");
  const draw = () => { const q = fold(I.value).trim(), R = L.rows.filter((r) => !q || fold([r.k, r.t, r.m, r.s].join(" ")).includes(q)); let sec = ""; P.replaceChildren(); R.slice(0, 300).forEach((r) => { if (r.s && r.s !== sec) { sec = r.s; P.append(el("div", `font:800 13px ${F};color:#4A5568;padding-top:4px;flex:none`, sec)); } P.append(line(r, onRow && (() => { S.close(true); onRow(r); }))); }); if (!R.length) P.append(el("div", `font:700 14px ${F};color:#4A5568`, "Nic nie znalazłem.")); };
  let ask = false; const del = BT("Usuń listę", "#FBE4E6", "#9B1C26", () => { if (!ask) { ask = true; del.textContent = "Na pewno usunąć?"; return; } put(site, null); S.close(true); toast("Lista usunięta."); window.IQ.redraw(); }); B.append(BT("Wczytaj inny plik", "#E3E8F2", "#14213D", () => { S.close(true); choose(site, () => open(site, onRow)); }), del); I.addEventListener("input", draw); S.b.style.overflowY = "hidden"; S.b.append(I, P, B); draw();
}
window.IQ = window.IQ || {}; window.IQ.xl = { is: (f) => /\.(xlsx|xlsm|xls|csv)$/i.test(f.name) || /spreadsheet|ms-excel|text\/csv/.test(f.type || ""), open, get, find, say, ctx, read, rename(a, b) { const v = get(a); if (v) { put(b, v); put(a, null); } }, _t: { xlsx, csv, guess, rows } };

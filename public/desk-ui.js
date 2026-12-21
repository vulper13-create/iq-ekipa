// Pomocnicze elementy interfejsu wersji komputerowej: tabele, wykresy, formularze modalne.
export const $ = (s) => document.querySelector(s);
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const nf = (n, d = 0) => Number(n || 0).toLocaleString("pl-PL", { minimumFractionDigits: d, maximumFractionDigits: d });
export const zl = (n) => nf(n) + " zł";
export const pc = (n, d = 1) => nf(n, d) + "%";
export const short = (v) => v >= 1e6 ? nf(v / 1e6, 1) + " mln" : v >= 1e3 ? nf(Math.round(v / 1e3)) + " tys." : nf(Math.round(v));
export const norm = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");
export const chip = (t, c = "") => `<span class="chip ${c}">${esc(t)}</span>`;
export const bar = (p, c) => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, p))}%;${c ? "background:" + c : ""}"></i></div>`;
export const UI = { fold: {}, sort: {}, onChange: () => {} };
try { UI.fold = JSON.parse(localStorage.getItem("iqDeskFold") || "{}"); } catch {}
export const saveFold = () => { try { localStorage.setItem("iqDeskFold", JSON.stringify(UI.fold)); } catch {} };

export const card = (t, body, extra = "", key = "") => { const k = key || t; return `<div class="card ${UI.fold[k] ? "folded" : ""}" data-cid="${esc(k)}"><h3><span class="ct" data-fold="${esc(k)}">${t}</span><span>${extra}</span></h3><div class="cb">${body}</div></div>`; };
export const kpi = (t, v, sub, cls = "") => `<div class="card kpi"><small>${t}</small><b class="${cls}">${v}</b>${sub ? `<div class="sub">${sub}</div>` : ""}</div>`;
export const sub2 = (a, b) => `<span>${a}</span><span>${b}</span>`;

/* ---------- tabele ---------- */
export const TB = {};
export function tbl(id, cols, rows, o = {}) {
  const so = UI.sort[id];
  if (so) { const c = cols.find((c) => c.k === so.k); if (c) rows = [...rows].sort((a, b) => { const x = c.v ? c.v(a) : a[c.k], y = c.v ? c.v(b) : b[c.k]; return (x > y ? 1 : x < y ? -1 : 0) * so.d; }); }
  TB[id] = { cols, rows };
  const arrow = (k) => (so && so.k === k ? (so.d > 0 ? " ▲" : " ▼") : "");
  const act = o.ent && o.can !== false;
  const h = `<tr>${cols.map((c) => `<th class="${c.r ? "r" : ""}" data-sort="${id}|${c.k}">${esc(c.h)}${arrow(c.k)}</th>`).join("")}${act || o.act ? "<th></th>" : ""}</tr>`;
  const lim = o.limit || 400, shown = rows.slice(0, lim);
  const b = shown.map((r) => `<tr class="${o.row ? "click" : ""} ${o.sel && o.sel(r) ? "sel" : ""}" ${o.row ? `data-row="${o.row(r)}"` : ""}>${cols.map((c) => `<td class="${c.r ? "r" : ""}">${c.f ? c.f(r) : esc(r[c.k])}</td>`).join("")}${act || o.act ? `<td class="r">${o.act ? o.act(r) : ""}${act ? `<button class="btn sm" data-ed="${o.ent}|${r.id}">Edytuj</button> <button class="btn sm d" data-del="${o.ent}|${r.id}">Usuń</button>` : ""}</td>` : ""}</tr>`).join("");
  const foot = o.foot ? `<tfoot><tr>${o.foot.map((x, i) => `<td class="${cols[i] && cols[i].r ? "r" : ""}">${x}</td>`).join("")}${act || o.act ? "<td></td>" : ""}</tr></tfoot>` : "";
  const empty = rows.length ? "" : `<div class="note" style="padding:14px">Brak wyników dla wybranych filtrów.</div>`;
  const more = rows.length > lim ? `<div class="note" style="padding:8px">Pokazano ${lim} z ${rows.length}. Zawęź filtry albo użyj eksportu CSV.</div>` : "";
  const extra = (o.add ? `<button class="btn sm p" data-add="${o.add}">+ ${esc(o.addLabel || "Dodaj")}</button> ` : "") + `<button class="btn sm" data-csv="${id}">Eksport CSV</button>`;
  return card(`${esc(o.title || "")} <span class="note">${rows.length} pozycji</span>`, `<div class="scroll"><table><thead>${h}</thead><tbody>${b}</tbody>${foot}</table>${empty}${more}</div>`, extra, "t:" + id);
}
export function csv(id) {
  const t = TB[id]; if (!t) return;
  const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  download(id + ".csv", "\ufeff" + [t.cols.map((c) => q(c.h)).join(";")].concat(t.rows.map((r) => t.cols.map((c) => q(c.v ? c.v(r) : r[c.k])).join(";"))).join("\r\n"), "text/csv;charset=utf-8");
}
export function download(name, text, type = "text/plain") { const a = document.createElement("a"); a.href = URL.createObjectURL(text instanceof Blob ? text : new Blob([text], { type })); a.download = name; a.click(); }

/* ---------- wykresy SVG (male) ---------- */
const nice = (m) => { if (m <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(m))); const f = m / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; };
function axes(W, H, L, T, B, max, labels, fmt) {
  let s = "";
  for (let i = 0; i <= 3; i++) { const y = T + (H - T - B) * (1 - i / 3); s += `<line x1="${L}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="#E3E8F2"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#8A94A8">${fmt(max * i / 3)}</text>`; }
  const step = Math.ceil(labels.length / 10);
  labels.forEach((l, i) => { if (i % step === 0) { const x = L + (W - L - 6) * (i + .5) / labels.length; s += `<text x="${x}" y="${H - 6}" text-anchor="middle" font-size="10" fill="#6B7690">${esc(l)}</text>`; } });
  return s;
}
export const legend = (series) => series.length > 1 ? `<div class="legend">${series.map((s) => `<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join("")}</div>` : "";
export function bars(labels, series, o = {}) {
  const W = 520, H = o.h || 140, L = 44, T = 8, B = 22, fmt = o.fmt || short;
  const tot = labels.map((_, i) => series.reduce((a, s) => a + (s.v[i] || 0), 0));
  const max = nice(o.stack ? Math.max(...tot, 1) : Math.max(...series.flatMap((s) => s.v), 1));
  let s = axes(W, H, L, T, B, max, labels, fmt);
  const bw = (W - L - 6) / Math.max(1, labels.length), ph = H - T - B;
  labels.forEach((l, i) => { let y0 = H - B; series.forEach((se, j) => { const v = se.v[i] || 0, h = v / max * ph, n = series.length;
    if (o.stack) { y0 -= h; s += `<rect x="${L + bw * i + bw * .18}" y="${y0}" width="${bw * .64}" height="${h}" fill="${se.c}"><title>${esc(l)} · ${esc(se.n)}: ${fmt(v)}</title></rect>`; }
    else { const w = bw * .74 / n; s += `<rect x="${L + bw * i + bw * .13 + w * j}" y="${H - B - h}" width="${Math.max(1, w - 1)}" height="${h}" rx="2" fill="${se.c}"><title>${esc(l)} · ${esc(se.n)}: ${fmt(v)}</title></rect>`; } }); });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%">${s}</svg>` + legend(series);
}
export function line(labels, series, o = {}) {
  const W = 520, H = o.h || 140, L = 44, T = 8, B = 22, fmt = o.fmt || short;
  const max = nice(Math.max(...series.flatMap((s) => s.v), 1));
  let s = axes(W, H, L, T, B, max, labels, fmt); const bw = (W - L - 6) / Math.max(1, labels.length);
  series.forEach((se) => { const pts = se.v.map((v, i) => [L + bw * (i + .5), H - B - v / max * (H - T - B)]); s += `<polyline fill="none" stroke="${se.c}" stroke-width="2.2" points="${pts.map((p) => p.join(",")).join(" ")}"/>` + pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${se.c}"><title>${esc(labels[i])} · ${esc(se.n)}: ${fmt(se.v[i])}</title></circle>`).join(""); });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%">${s}</svg>` + legend(series);
}
export function donut(items) {
  const tot = items.reduce((a, i) => a + i.v, 0) || 1; let acc = 0; const R = 40, C = 2 * Math.PI * R;
  const arcs = items.map((i) => { const len = i.v / tot * C; const e = `<circle r="${R}" cx="55" cy="55" fill="none" stroke="${i.c}" stroke-width="16" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-acc}" transform="rotate(-90 55 55)"><title>${esc(i.n)}: ${i.v}</title></circle>`; acc += len; return e; }).join("");
  return `<div style="display:flex;align-items:center;gap:14px"><svg viewBox="0 0 110 110" width="100" style="flex:none">${arcs}<text x="55" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="#14213D">${tot}</text></svg><div style="font-size:13px">${items.map((i) => `<div style="margin:3px 0"><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${i.c};margin-right:6px"></i>${esc(i.n)}: <b>${i.v}</b></div>`).join("")}</div></div>`;
}
export const hbars = (items, fmt = (v) => v) => { const m = Math.max(...items.map((i) => i.v), 1); return items.map((i) => `<div style="display:grid;grid-template-columns:120px 1fr 64px;gap:8px;align-items:center;margin:5px 0;font-size:13px"><span>${esc(i.n)}</span>${bar(i.v / m * 100, i.c)}<b style="text-align:right">${fmt(i.v)}</b></div>`).join(""); };

/* ---------- formularze modalne ---------- */
let MD = null;
export const toast = (t) => { let n = $("#toast"); if (!n) { n = document.createElement("div"); n.id = "toast"; n.style.cssText = "position:fixed;right:22px;bottom:22px;background:#14213D;color:#fff;font-weight:700;padding:10px 16px;border-radius:12px;z-index:99"; document.body.appendChild(n); } n.textContent = t; n.style.display = "block"; clearTimeout(n._t); n._t = setTimeout(() => (n.style.display = "none"), 2600); };
export function closeModal() { const m = $("#mdl"); if (m) m.remove(); MD = null; }
export function openForm({ title, fields, rec = {}, onSave, onDelete, okLabel = "Zapisz", note = "" }) {
  closeModal(); MD = { fields, onSave, onDelete, files: {} };
  const val = (f) => (rec[f.k] != null ? rec[f.k] : f.def != null ? f.def : "");
  const input = (f) => {
    const v = val(f), o = typeof f.o === "function" ? f.o() : f.o || [];
    if (f.t === "sel") return `<select data-mf="${f.k}">${f.opt0 ? `<option value="">${esc(f.opt0)}</option>` : ""}${o.map((x) => { const [a, b] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(a)}" ${String(a) === String(v) ? "selected" : ""}>${esc(b)}</option>`; }).join("")}</select>`;
    if (f.t === "multi") return `<div class="ms" data-mf="${f.k}">${o.map((x) => `<label><input type="checkbox" value="${esc(x)}" ${(v || []).includes(x) ? "checked" : ""}>${esc(x)}</label>`).join("")}</div>`;
    if (f.t === "area") return `<textarea data-mf="${f.k}">${esc(v)}</textarea>`;
    if (f.t === "file") return `<input type="file" data-mf="${f.k}">${rec.fileName ? `<span class="note">Obecny plik: ${esc(rec.fileName)}</span>` : ""}`;
    return `<input data-mf="${f.k}" type="${f.t === "num" ? "number" : f.t === "date" ? "date" : "text"}" ${f.t === "num" ? 'step="any"' : ""} value="${esc(v)}">`;
  };
  const div = document.createElement("div"); div.id = "mdl";
  div.innerHTML = `<div class="box"><h2>${esc(title)}</h2>${note ? `<div class="note" style="margin-bottom:10px">${note}</div>` : ""}<div class="fg">${fields.map((f) => `<label class="${f.w === 2 || f.t === "area" || f.t === "multi" ? "w2" : ""}">${esc(f.l)}${f.req ? " *" : ""}${input(f)}</label>`).join("")}</div><div class="err" id="merr"></div><div class="acts">${onDelete ? `<button class="btn d" data-mdel style="margin-right:auto">Usuń</button>` : ""}<button class="btn" data-mcancel>Anuluj</button><button class="btn p" data-mok>${esc(okLabel)}</button></div></div>`;
  document.body.appendChild(div);
  div.addEventListener("change", (e) => { if (e.target.type === "file") MD.files[e.target.dataset.mf] = e.target.files[0]; });
  const first = div.querySelector("input,select,textarea"); if (first) first.focus();
}
export function confirmBox(text, onYes, label = "Usuń") {
  closeModal(); const div = document.createElement("div"); div.id = "mdl";
  div.innerHTML = `<div class="box" style="width:min(440px,100%)"><h2>Potwierdź</h2><p>${esc(text)}</p><div class="acts"><button class="btn" data-mcancel>Anuluj</button><button class="btn p" data-myes>${esc(label)}</button></div></div>`;
  document.body.appendChild(div); MD = { yes: onYes };
}
export async function modalClick(e) {
  if (!MD) return false; const t = e.target;
  if (t.closest("[data-mcancel]") || t.id === "mdl") { closeModal(); return true; }
  if (t.closest("[data-myes]")) { const y = MD.yes; closeModal(); y && y(); return true; }
  if (t.closest("[data-mdel]")) { const d = MD.onDelete; closeModal(); d && d(); return true; }
  if (t.closest("[data-mok]")) {
    const v = {}, box = $("#mdl");
    for (const f of MD.fields) {
      const el = box.querySelector(`[data-mf="${f.k}"]`); if (!el) continue;
      if (f.t === "multi") v[f.k] = [...el.querySelectorAll("input:checked")].map((x) => x.value);
      else if (f.t === "file") v[f.k] = MD.files[f.k] || null;
      else v[f.k] = f.t === "num" ? (el.value === "" ? "" : Number(el.value)) : el.value.trim();
      if (f.req && (v[f.k] === "" || v[f.k] == null || (Array.isArray(v[f.k]) && !v[f.k].length))) { $("#merr").textContent = "Uzupełnij pole: " + f.l; return true; }
      if (f.t === "num" && v[f.k] !== "" && !isFinite(v[f.k])) { $("#merr").textContent = "Nieprawidłowa liczba: " + f.l; return true; }
    }
    const err = await MD.onSave(v); if (err) { $("#merr").textContent = err; return true; }
    closeModal(); return true;
  }
  return false;
}
export function htmlModal(title, html) {
  closeModal(); const div = document.createElement("div"); div.id = "mdl";
  div.innerHTML = `<div class="box"><h2>${esc(title)}</h2>${html}<div class="acts"><button class="btn" data-mcancel>Zamknij</button></div></div>`;
  document.body.appendChild(div); MD = { html: true };
}

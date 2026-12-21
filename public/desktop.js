import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";
import * as DD from "./desk-data.js";
const { SITES, WORKERS, BRIG, E, MAT, MOVES, REQ, FIN, MONTHS, INV, TASKS, PROT, DOCS, CATS, STAGES, STAGE_IDX, TODAY, iso, D, addD, mLabel, labCost } = DD;

const auth = getAuth(initializeApp(firebaseConfig));
onAuthStateChanged(auth, (u) => { if (!u) location.replace("index.html"); else boot(); });

/* ---------- pomocnicze ---------- */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = (n, d = 0) => Number(n).toLocaleString("pl-PL", { minimumFractionDigits: d, maximumFractionDigits: d });
const zl = (n) => nf(n) + " zł";
const pc = (n, d = 1) => nf(n, d) + "%";
const short = (v) => v >= 1e6 ? nf(v / 1e6, 1) + " mln" : v >= 1e3 ? nf(Math.round(v / 1e3)) + " tys." : nf(Math.round(v));
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");
const sName = (id) => (SITES.find((s) => s.id === id) || { n: id }).n;
const chip = (t, c = "") => `<span class="chip ${c}">${esc(t)}</span>`;
const dayDiff = (a, b) => Math.round((D(a) - D(b)) / 864e5);
const dm = (d) => d.slice(8, 10) + "." + d.slice(5, 7);
const PAL = ["#2F6FED", "#14213D", "#9DB8F5", "#8A94A8", "#C9D2E3"];
const SC = { W: "#2F6FED", U: "#14213D", M: "#9DB8F5", S: "#8A94A8", R: "#C9D2E3" };

/* ---------- stan ---------- */
const S = { mod: "dash", site: "all", per: "p30", f: {}, tab: {}, sort: {}, sel: null };
try { Object.assign(S, JSON.parse(sessionStorage.getItem("iqDesk") || "{}")); } catch {}
const save = () => { try { sessionStorage.setItem("iqDesk", JSON.stringify({ mod: S.mod, site: S.site, per: S.per, f: S.f, tab: S.tab })); } catch {} };
const fv = (k) => (S.f[S.mod] || {})[k] || "";
const per = () => ({ p7: iso(addD(D(TODAY), -6)), p30: iso(addD(D(TODAY), -29)), m: "2026-12-01", q: "2026-10-01" }[S.per]);
const perLabel = { p7: "Ostatnie 7 dni", p30: "Ostatnie 30 dni", m: "Bieżący miesiąc", q: "Od 1.10.2026" };
const inS = (s) => S.site === "all" || S.site === s;
const EF = () => E.filter((e) => e.d >= per() && inS(e.site));
const tab = (def) => S.tab[S.mod] || def;

/* ---------- tabele ---------- */
const TB = {};
function tbl(id, cols, rows, o = {}) {
  const so = S.sort[id];
  if (so) { const c = cols.find((c) => c.k === so.k); if (c) rows = [...rows].sort((a, b) => { const x = c.v ? c.v(a) : a[c.k], y = c.v ? c.v(b) : b[c.k]; return (x > y ? 1 : x < y ? -1 : 0) * so.d; }); }
  TB[id] = { cols, rows };
  const arrow = (k) => (so && so.k === k ? (so.d > 0 ? " ▲" : " ▼") : "");
  const h = `<tr>${cols.map((c) => `<th class="${c.r ? "r" : ""}" data-sort="${id}|${c.k}">${esc(c.h)}${arrow(c.k)}</th>`).join("")}</tr>`;
  const b = rows.map((r, i) => `<tr class="${o.row ? "click" : ""} ${o.sel && o.sel(r) ? "sel" : ""}" ${o.row ? `data-row="${o.row(r)}"` : ""}>${cols.map((c) => `<td class="${c.r ? "r" : ""}">${c.f ? c.f(r) : esc(r[c.k])}</td>`).join("")}</tr>`).join("");
  const foot = o.foot ? `<tfoot><tr>${o.foot.map((x, i) => `<td class="${cols[i] && cols[i].r ? "r" : ""}">${x}</td>`).join("")}</tr></tfoot>` : "";
  const empty = rows.length ? "" : `<div class="note" style="padding:14px">Brak wyników dla wybranych filtrów.</div>`;
  return `<div class="card"><h3><span>${esc(o.title || "")} <span class="note">${rows.length} pozycji</span></span><button class="btn" data-csv="${id}">Eksport CSV</button></h3><div class="scroll"><table><thead>${h}</thead><tbody>${b}</tbody>${foot}</table>${empty}</div></div>`;
}
function csv(id) {
  const t = TB[id]; if (!t) return;
  const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const out = [t.cols.map((c) => q(c.h)).join(";")].concat(t.rows.map((r) => t.cols.map((c) => q(c.v ? c.v(r) : r[c.k])).join(";"))).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + out], { type: "text/csv;charset=utf-8" })); a.download = id + "-" + TODAY + ".csv"; a.click();
}
const bar = (p, c) => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, p))}%;${c ? "background:" + c : ""}"></i></div>`;
const kpi = (t, v, sub, cls = "") => `<div class="card kpi"><small>${t}</small><b class="${cls}">${v}</b>${sub ? `<div class="sub">${sub}</div>` : ""}</div>`;
const sub2 = (a, b) => `<span>${a}</span><span>${b}</span>`;

/* ---------- wykresy SVG ---------- */
const nice = (m) => { if (m <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(m))); const f = m / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; };
function axes(W, H, L, T, B, max, labels, fmt) {
  let s = "";
  for (let i = 0; i <= 4; i++) { const y = T + (H - T - B) * (1 - i / 4); s += `<line x1="${L}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="#E3E8F2"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="#8A94A8">${fmt(max * i / 4)}</text>`; }
  const step = Math.ceil(labels.length / 12);
  labels.forEach((l, i) => { if (i % step === 0) { const x = L + (W - L - 6) * (i + .5) / labels.length; s += `<text x="${x}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#6B7690">${esc(l)}</text>`; } });
  return s;
}
function bars(labels, series, o = {}) {
  const W = 640, H = o.h || 230, L = 52, T = 10, B = 28, fmt = o.fmt || short;
  const tot = labels.map((_, i) => series.reduce((a, s) => a + (s.v[i] || 0), 0));
  const max = nice(o.stack ? Math.max(...tot, 1) : Math.max(...series.flatMap((s) => s.v), 1));
  let s = axes(W, H, L, T, B, max, labels, fmt);
  const bw = (W - L - 6) / labels.length, ph = H - T - B;
  labels.forEach((l, i) => {
    let y0 = H - B;
    series.forEach((se, j) => {
      const v = se.v[i] || 0, h = v / max * ph, n = series.length;
      if (o.stack) { y0 -= h; s += `<rect x="${L + bw * i + bw * .18}" y="${y0}" width="${bw * .64}" height="${h}" fill="${se.c}"><title>${esc(l)} · ${esc(se.n)}: ${fmt(v)}</title></rect>`; }
      else { const w = bw * .74 / n; s += `<rect x="${L + bw * i + bw * .13 + w * j}" y="${H - B - h}" width="${w - 1}" height="${h}" rx="2" fill="${se.c}"><title>${esc(l)} · ${esc(se.n)}: ${fmt(v)}</title></rect>`; }
    });
  });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%">${s}</svg>` + legend(series);
}
function line(labels, series, o = {}) {
  const W = 640, H = o.h || 230, L = 52, T = 10, B = 28, fmt = o.fmt || short;
  const max = nice(Math.max(...series.flatMap((s) => s.v), 1));
  let s = axes(W, H, L, T, B, max, labels, fmt);
  const bw = (W - L - 6) / labels.length;
  series.forEach((se) => {
    const pts = se.v.map((v, i) => [L + bw * (i + .5), H - B - v / max * (H - T - B)]);
    s += `<polyline fill="none" stroke="${se.c}" stroke-width="2.4" points="${pts.map((p) => p.join(",")).join(" ")}"/>` + pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${se.c}"><title>${esc(labels[i])} · ${esc(se.n)}: ${fmt(se.v[i])}</title></circle>`).join("");
  });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%">${s}</svg>` + legend(series);
}
const legend = (series) => series.length > 1 ? `<div class="legend">${series.map((s) => `<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join("")}</div>` : "";
function donut(items) {
  const tot = items.reduce((a, i) => a + i.v, 0) || 1; let acc = 0; const R = 46, C = 2 * Math.PI * R;
  const arcs = items.map((i) => { const len = i.v / tot * C; const e = `<circle r="${R}" cx="60" cy="60" fill="none" stroke="${i.c}" stroke-width="20" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-acc}" transform="rotate(-90 60 60)"><title>${esc(i.n)}: ${i.v}</title></circle>`; acc += len; return e; }).join("");
  return `<div style="display:flex;align-items:center;gap:18px"><svg viewBox="0 0 120 120" width="150">${arcs}<text x="60" y="65" text-anchor="middle" font-size="20" font-weight="800" fill="#14213D">${tot}</text></svg><div>${items.map((i) => `<div style="margin:4px 0"><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${i.c};margin-right:6px"></i>${esc(i.n)}: <b>${i.v}</b></div>`).join("")}</div></div>`;
}
const hbars = (items, fmt = (v) => v) => { const m = Math.max(...items.map((i) => i.v), 1); return items.map((i) => `<div style="display:grid;grid-template-columns:150px 1fr 70px;gap:10px;align-items:center;margin:7px 0"><span>${esc(i.n)}</span>${bar(i.v / m * 100, i.c)}<b style="text-align:right">${fmt(i.v)}</b></div>`).join(""); };
const card = (t, body, extra = "") => `<div class="card"><h3>${t}${extra}</h3>${body}</div>`;

/* ---------- logika biznesowa ---------- */
const plan = (s) => Math.max(0, Math.min(100, (dayDiff(TODAY, s.start) / dayDiff(s.end, s.start)) * 100));
const cumCostPct = (s) => FIN[s.id].costTotal / s.budget * 100;
const hrs = (e) => e.h + e.ot;
const lowMat = () => MAT.filter((m) => m.stock < m.min);
const orderQty = (m) => Math.max(0, Math.ceil(m.min * 2 - m.stock));
const overdue = (t) => t.st !== "Zamknięte" && t.due < TODAY;
function alerts() {
  const a = [];
  SITES.forEach((s) => { const g = plan(s) - s.prog; if (s.status !== "Planowana" && g >= 8) a.push({ l: "r", t: "Opóźnienie: " + s.n, d: `Postęp ${s.prog}% przy planie ${nf(plan(s), 0)}% (−${nf(g, 0)} p.p.).` });
    if (s.status !== "Planowana" && cumCostPct(s) > s.prog + 5) a.push({ l: "r", t: "Przekroczenie budżetu: " + s.n, d: `Koszty to ${pc(cumCostPct(s), 0)} budżetu przy postępie ${s.prog}%.` }); });
  const low = lowMat(); if (low.length) a.push({ l: "y", t: low.length + " materiały poniżej minimum", d: low.slice(0, 3).map((m) => m.n).join(", ") + (low.length > 3 ? "…" : "") + " – zobacz Zamówienie auto." });
  const od = TASKS.filter(overdue); if (od.length) a.push({ l: "y", t: od.length + " zadań po terminie", d: "Najstarsze: " + od.sort((x, y) => (x.due > y.due ? 1 : -1))[0].title + "." });
  const iv = INV.filter((i) => i.st === "Po terminie"); if (iv.length) a.push({ l: "r", t: iv.length + " faktury po terminie", d: "Łącznie " + zl(iv.reduce((x, i) => x + i.amt, 0)) + "." });
  return a;
}
const alertsHtml = (a) => a.length ? a.map((x) => `<div class="alert">${chip(x.l === "r" ? "Krytyczne" : "Uwaga", x.l)}<div><b>${esc(x.t)}</b><div class="note">${esc(x.d)}</div></div></div>`).join("") : `<div class="note">Brak alertów.</div>`;
const finOf = (ids, months) => { let r = { cert: 0, lab: 0, mat: 0, oth: 0 }; ids.forEach((id) => months.forEach((m) => { const f = FIN[id]; r.cert += f.cert[m]; r.lab += f.lab[m]; r.mat += f.mat[m]; r.oth += f.oth[m]; })); r.cost = r.lab + r.mat + r.oth; r.mg = r.cert - r.cost; r.mgp = r.cert ? r.mg / r.cert * 100 : 0; return r; };
const monthsIn = () => MONTHS.filter((m) => m >= per().slice(0, 7));
const sitesSel = () => SITES.filter((s) => inS(s.id));
const mgCls = (p) => (p < 10 ? "neg" : p < 15 ? "warn" : "pos");
const weekKey = (d) => { const x = D(d); const w = new Date(x.getTime() - ((x.getUTCDay() + 6) % 7) * 864e5); return iso(w); };

/* ---------- moduly ---------- */
const MODS = [
  ["dash", "Pulpit", "M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10"],
  ["zlecenia", "Zlecenia i budowy", "M4 20V8l8-5 8 5v12zM9 20v-6h6v6"],
  ["pracownicy", "Pracownicy i brygady", "M16 11a4 4 0 100-8 4 4 0 000 8zM3 21c0-4 3-6 7-6s7 2 7 6M20 21c0-3-1.5-5-4-5.5"],
  ["materialy", "Materiały i magazyn", "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"],
  ["czas", "Czas pracy i rozliczenia", "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2"],
  ["finanse", "Finanse i rentowność", "M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"],
  ["zadania", "Zadania i odbiory", "M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9"],
  ["dok", "Dokumentacja", "M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h6"],
  ["raporty", "Raporty i kontrola", "M3 3v18h18M7 14l4-4 3 3 5-6"]
];
const TITLE = Object.fromEntries(MODS.map((m) => [m[0], m[1]]));

const V = {};
V.dash = () => {
  const ss = sitesSel(), ids = ss.map((s) => s.id), f = finOf(ids, monthsIn());
  const act = ss.filter((s) => s.status !== "Planowana");
  const val = ss.reduce((a, s) => a + s.value, 0), bud = ss.reduce((a, s) => a + s.budget, 0);
  const cert = ss.reduce((a, s) => a + FIN[s.id].certTotal, 0), cost = ss.reduce((a, s) => a + FIN[s.id].costTotal, 0);
  const todayE = E.filter((e) => e.d === TODAY && inS(e.site)), present = todayE.filter((e) => e.st === "Obecny").length;
  const eh = EF(), hh = eh.reduce((a, e) => a + hrs(e), 0);
  const low = lowMat().length, open = TASKS.filter((t) => t.type === "Usterka" && t.st !== "Zamknięte" && inS(t.site)).length;
  const wk = [...new Set(E.filter((e) => inS(e.site)).map((e) => weekKey(e.d)))].sort();
  const wkSeries = SITES.filter((s) => s.id !== "R" && inS(s.id)).map((s) => ({ n: s.n, c: SC[s.id], v: wk.map((w) => E.filter((e) => e.site === s.id && weekKey(e.d) === w).reduce((a, e) => a + hrs(e), 0)) }));
  const mser = [{ n: "Przychód (certyfikowany)", c: "#2F6FED", v: MONTHS.map((m) => finOf(ids, [m]).cert) }, { n: "Koszty", c: "#8A94A8", v: MONTHS.map((m) => finOf(ids, [m]).cost) }];
  const ts = ["Otwarte", "W toku", "Zamknięte"].map((s, i) => ({ n: s, c: ["#DC2626", "#2F6FED", "#C9D2E3"][i], v: TASKS.filter((t) => t.st === s && inS(t.site)).length }));
  return `<div class="grid g4">
    ${kpi("Wartość kontraktów", zl(val), sub2("Aktywne budowy", act.length))}
    ${kpi("Budżet kosztów", zl(bud), sub2("Koszty do tej pory", zl(cost)))}
    ${kpi("Certyfikowane do tej pory", zl(cert), sub2("Postęp wartościowy", pc(cert / (val || 1) * 100, 1)))}
    ${kpi("Marża w okresie", pc(f.mgp), sub2(perLabel[S.per], zl(f.mg)), mgCls(f.mgp))}
    ${kpi("Obecni dziś", present + " / " + todayE.length, sub2("Nieobecni", todayE.length - present))}
    ${kpi("Godziny w okresie", nf(hh), sub2("w tym nadgodziny", nf(eh.reduce((a, e) => a + e.ot, 0))))}
    ${kpi("Materiały poniżej minimum", low, sub2("Pozycji w magazynie", MAT.length), low ? "warn" : "")}
    ${kpi("Otwarte usterki", open, sub2("Zadania po terminie", TASKS.filter((t) => overdue(t) && inS(t.site)).length), open ? "warn" : "")}
  </div>
  <div class="grid g3">${card("Godziny pracy tygodniowo wg budów", bars(wk.map(dm), wkSeries, { stack: true, fmt: (v) => nf(v) }))}${card("Alerty (automatyczne)", alertsHtml(alerts()))}</div>
  <div class="grid g3">${card("Przychód vs koszty miesięcznie", bars(MONTHS.map(mLabel), mser))}${card("Zadania wg statusu", donut(ts))}</div>`;
};

V.zlecenia = () => {
  const st = fv("st"), et = fv("et"), q = norm(fv("q"));
  const rows = sitesSel().filter((s) => (!st || s.status === st) && (!et || s.stage === et) && (!q || norm([s.n, s.addr, s.client, s.scope].join(" ")).includes(q)));
  const val = rows.reduce((a, s) => a + s.value, 0), pw = val ? rows.reduce((a, s) => a + s.prog * s.value, 0) / val : 0;
  const late = rows.filter((s) => s.status !== "Planowana" && plan(s) - s.prog >= 8).length;
  const t0 = D("2026-04-01"), t1 = D("2027-07-15"), span = (t1 - t0) / 864e5, W = 900, LW = 160, RH = 38;
  const X = (d) => LW + (D(d) - t0) / 864e5 / span * (W - LW - 10);
  let g = ""; for (let m = 0; m < 16; m++) { const d = iso(new Date(Date.UTC(2026, 3 + m, 1))); g += `<line x1="${X(d)}" x2="${X(d)}" y1="20" y2="${40 + rows.length * RH}" stroke="#EDF0F6"/><text x="${X(d) + 3}" y="14" font-size="10" fill="#8A94A8">${d.slice(5, 7)}.${d.slice(2, 4)}</text>`; }
  rows.forEach((s, i) => { const y = 30 + i * RH, x0 = X(s.start), x1 = X(s.end); g += `<text x="0" y="${y + 18}" font-size="12.5" font-weight="700" fill="#14213D">${esc(s.n)}</text><rect x="${x0}" y="${y + 4}" width="${x1 - x0}" height="22" rx="6" fill="#E3E8F2"/><rect x="${x0}" y="${y + 4}" width="${(x1 - x0) * s.prog / 100}" height="22" rx="6" fill="#2F6FED"><title>${esc(s.n)}: ${s.prog}%</title></rect><text x="${x0 + 8}" y="${y + 19}" font-size="11" font-weight="800" fill="#fff">${s.prog > 12 ? s.prog + "%" : ""}</text>`; });
  g += `<line x1="${X(TODAY)}" x2="${X(TODAY)}" y1="18" y2="${40 + rows.length * RH}" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="4 3"/><text x="${X(TODAY) + 4}" y="${34 + rows.length * RH}" font-size="11" fill="#DC2626" font-weight="800">dziś</text>`;
  const cols = [
    { k: "n", h: "Budowa", f: (s) => `<b>${esc(s.n)}</b>` }, { k: "addr", h: "Adres" }, { k: "client", h: "Zleceniodawca" }, { k: "stage", h: "Etap" },
    { k: "status", h: "Status", f: (s) => chip(s.status, s.status === "W toku" ? "b" : s.status === "Odbiory" ? "g" : "") },
    { k: "start", h: "Start" }, { k: "end", h: "Termin" }, { k: "dl", h: "Dni do końca", r: 1, v: (s) => dayDiff(s.end, TODAY), f: (s) => nf(dayDiff(s.end, TODAY)) },
    { k: "prog", h: "Postęp", v: (s) => s.prog, f: (s) => `<div style="display:flex;gap:8px;align-items:center">${bar(s.prog)}<b>${s.prog}%</b></div>` },
    { k: "pl", h: "Plan", r: 1, v: (s) => plan(s), f: (s) => { const g = plan(s) - s.prog; return `${nf(plan(s), 0)}% ` + (s.status !== "Planowana" && g >= 8 ? chip("−" + nf(g, 0) + " p.p.", "r") : ""); } },
    { k: "value", h: "Wartość", r: 1, f: (s) => zl(s.value) }
  ];
  let det = "";
  const s = SITES.find((x) => x.id === S.sel);
  if (s) { const idx = STAGE_IDX[s.stage] ?? 0, tk = TASKS.filter((t) => t.site === s.id);
    det = card("Szczegóły: " + esc(s.n), `<div class="grid g2"><div><p><b>Zakres prac</b><br>${esc(s.scope)}</p><p><b>Zleceniodawca</b><br>${esc(s.client)}<br><span class="note">${esc(s.addr)}</span></p><p class="note">Zadania: ${tk.length}, otwarte: ${tk.filter((t) => t.st !== "Zamknięte").length}</p></div><div><b>Etapy</b>${STAGES.map((n, i) => `<div style="display:flex;gap:10px;align-items:center;margin:8px 0">${chip(i < idx ? "Zrobione" : i === idx ? "W trakcie" : "Plan", i < idx ? "g" : i === idx ? "b" : "")} ${esc(n)}</div>`).join("")}</div></div>`);
  }
  return `<div class="grid g4">${kpi("Zlecenia", rows.length, sub2("Aktywne", rows.filter((s) => s.status !== "Planowana").length))}${kpi("Wartość zleceń", zl(val), "")}${kpi("Średni postęp (ważony)", pc(pw), "")}${kpi("W opóźnieniu", late, "", late ? "neg" : "pos")}</div>
  ${card("Harmonogram budów", `<svg viewBox="0 0 ${W} ${40 + rows.length * RH}" width="100%">${g}</svg>`)}
  ${tbl("zlecenia", cols, rows, { title: "Lista zleceń", row: (s) => s.id, sel: (s) => s.id === S.sel })}${det}`;
};

V.pracownicy = () => {
  const b = fv("b"), cp = fv("cp"), q = norm(fv("q")), eh = EF();
  const days = [...new Set(E.map((e) => e.d))].sort().slice(-14);
  const today = Object.fromEntries(E.filter((e) => e.d === TODAY).map((e) => [e.w, e]));
  const rows = WORKERS.filter((w) => (!b || w.b === b) && (!cp || w.comp.includes(cp)) && (!q || norm(w.n + w.role).includes(q)) && (S.site === "all" || (today[w.n] && today[w.n].site === S.site))).map((w) => {
    const es = eh.filter((e) => e.w === w.n), tdy = today[w.n] || {};
    return { ...w, today: tdy.st || "—", tsite: tdy.st === "Obecny" ? sName(tdy.site) : "—", h: es.reduce((a, e) => a + e.h, 0), ot: es.reduce((a, e) => a + e.ot, 0), att: es.length ? es.filter((e) => e.st === "Obecny").length / es.length * 100 : 0 };
  });
  const names = new Set(rows.map((r) => r.n));
  const cols = [{ k: "n", h: "Pracownik", f: (r) => `<b>${esc(r.n)}</b>` }, { k: "role", h: "Rola" }, { k: "b", h: "Brygada", f: (r) => esc(BRIG[r.b]) },
    { k: "tsite", h: "Budowa dziś" }, { k: "today", h: "Dziś", f: (r) => chip(r.today, r.today === "Obecny" ? "g" : r.today === "—" ? "" : "y") },
    { k: "comp", h: "Kompetencje", v: (r) => r.comp.join(", "), f: (r) => r.comp.map((c) => chip(c)).join(" ") }, { k: "h", h: "Godziny", r: 1 }, { k: "ot", h: "Nadgodz.", r: 1 },
    { k: "att", h: "Obecność", r: 1, v: (r) => Math.round(r.att), f: (r) => pc(r.att, 0) }, { k: "rate", h: "Stawka", r: 1, f: (r) => nf(r.rate) + " zł/h" }];
  const heat = `<table class="heat"><tr><td class="n"></td>${days.map((d) => `<td style="font-size:9px;color:#8A94A8">${dm(d)}</td>`).join("")}</tr>${WORKERS.filter((w) => names.has(w.n)).map((w) => `<tr><td class="n">${esc(w.n)}</td>${days.map((d) => { const e = E.find((x) => x.w === w.n && x.d === d); const st = e.st; const bg = st === "Obecny" ? (e.ot ? "#2F6FED" : "#9DB8F5") : st === "Urlop" ? "#E3E8F2" : st === "L4" ? "#F5B5B5" : "#DC2626"; return `<td style="background:${bg};color:${st === "Obecny" ? "#fff" : "#44506A"}" title="${esc(w.n)} ${d}: ${st}${e.ot ? " +" + e.ot + "h" : ""}">${st === "Obecny" ? (e.ot ? "+" + e.ot : "") : st === "Urlop" ? "U" : st === "L4" ? "L4" : "N"}</td>`; }).join("")}</tr>`).join("")}</table><div class="legend"><span><i style="background:#9DB8F5"></i>obecny</span><span><i style="background:#2F6FED"></i>nadgodziny</span><span><i style="background:#E3E8F2"></i>urlop</span><span><i style="background:#F5B5B5"></i>L4</span><span><i style="background:#DC2626"></i>nieobecny</span></div>`;
  const pres = days.map((d) => E.filter((e) => e.d === d && e.st === "Obecny" && names.has(e.w)).length), abs = days.map((d) => E.filter((e) => e.d === d && e.st !== "Obecny" && names.has(e.w)).length);
  const onSite = SITES.filter((s) => s.id !== "R").map((s) => ({ n: s.n, c: SC[s.id], v: rows.filter((r) => r.today === "Obecny" && today[r.n].site === s.id).length }));
  const pr = rows.filter((r) => r.today === "Obecny").length;
  return `<div class="grid g4">${kpi("Pracownicy", rows.length, "")}${kpi("Obecni dziś", pr, sub2("Nieobecni", rows.length - pr))}${kpi("Godziny w okresie", nf(rows.reduce((a, r) => a + r.h + r.ot, 0)), "")}${kpi("Nadgodziny", nf(rows.reduce((a, r) => a + r.ot, 0)), "")}</div>
  <div class="grid g2">${card("Obecność – ostatnie 14 dni roboczych", heat)}<div class="grid">${card("Obecni / nieobecni dziennie", bars(days.map(dm), [{ n: "Obecni", c: "#2F6FED", v: pres }, { n: "Nieobecni", c: "#C9D2E3", v: abs }], { stack: true, h: 170, fmt: (v) => nf(v) }))}${card("Obsada budów dziś", hbars(onSite))}</div></div>
  ${tbl("pracownicy", cols, rows, { title: "Lista pracowników" })}`;
};

V.materialy = () => {
  const t = tab("stany"), cat = fv("cat"), q = norm(fv("q")), sf = fv("stan"), ty = fv("ty"), rs = fv("rs");
  const tabs = tabsHtml([["stany", "Stany magazynowe"], ["ruchy", "Wydania i zwroty"], ["zap", "Zapotrzebowanie"], ["auto", "Zamówienie automatyczne"]], t);
  const mv = MOVES.filter((m) => m.d >= per() && (m.site === "—" || inS(m.site)));
  if (t === "stany") {
    const rows = MAT.filter((m) => (!cat || m.cat === cat) && (!q || norm(m.n).includes(q)) && (!sf || (sf === "low" ? m.stock < m.min : m.stock >= m.min))).map((m) => ({ ...m, val: m.stock * m.price, low: m.stock < m.min, sug: orderQty(m) }));
    const cols = [{ k: "n", h: "Materiał", f: (m) => `<b>${esc(m.n)}</b>` }, { k: "cat", h: "Kategoria" }, { k: "loc", h: "Lokalizacja" }, { k: "stock", h: "Stan", r: 1, f: (m) => nf(m.stock) + " " + m.u },
      { k: "min", h: "Minimum", r: 1, f: (m) => nf(m.min) }, { k: "cov", h: "Pokrycie", v: (m) => m.stock / m.min, f: (m) => bar(m.stock / (m.min * 2) * 100, m.low ? "#DC2626" : "") }, { k: "price", h: "Cena", r: 1, f: (m) => nf(m.price, 2) + " zł" },
      { k: "val", h: "Wartość", r: 1, f: (m) => zl(m.val) }, { k: "low", h: "Status", v: (m) => (m.low ? "Niski" : "OK"), f: (m) => chip(m.low ? "Poniżej minimum" : "OK", m.low ? "r" : "g") }, { k: "sug", h: "Sugerowane zamówienie", r: 1, f: (m) => (m.sug && m.low ? nf(m.sug) + " " + m.u : "—") }];
    const wy = mv.filter((m) => m.type === "Wydanie").reduce((a, m) => a + m.qty * m.price, 0);
    const byCat = CATS.map((c) => ({ n: c, c: "#2F6FED", v: Math.round(MAT.filter((m) => m.cat === c).reduce((a, m) => a + m.stock * m.price, 0)) }));
    return `<div class="grid g4">${kpi("Pozycji", MAT.length, "")}${kpi("Poniżej minimum", lowMat().length, "", lowMat().length ? "warn" : "pos")}${kpi("Wartość magazynu", zl(MAT.reduce((a, m) => a + m.stock * m.price, 0)), "")}${kpi("Wydania w okresie", zl(wy), sub2(perLabel[S.per], ""))}</div>
    <div class="grid g3">${tbl("stany", cols, rows, { title: "Stany" })}${card("Wartość zapasów wg kategorii", hbars(byCat, (v) => short(v) + " zł"))}</div>`;
  }
  if (t === "ruchy") {
    const rows = mv.filter((m) => (!ty || m.type === ty) && (!cat || m.cat === cat) && (!q || norm(m.item).includes(q)));
    const wk = [...new Set(mv.map((m) => weekKey(m.d)))].sort();
    const sum = (type, w) => mv.filter((m) => m.type === type && weekKey(m.d) === w).reduce((a, m) => a + m.qty * m.price, 0);
    const cols = [{ k: "d", h: "Data" }, { k: "type", h: "Typ", f: (m) => chip(m.type, m.type === "Wydanie" ? "b" : m.type === "Zwrot" ? "y" : "g") }, { k: "item", h: "Materiał" }, { k: "site", h: "Budowa", v: (m) => sName(m.site), f: (m) => esc(sName(m.site)) },
      { k: "qty", h: "Ilość", r: 1, f: (m) => nf(m.qty) + " " + m.u }, { k: "val", h: "Wartość", r: 1, v: (m) => Math.round(m.qty * m.price), f: (m) => zl(m.qty * m.price) }, { k: "who", h: "Osoba" }];
    return `<div class="grid g4">${kpi("Wydania", rows.filter((m) => m.type === "Wydanie").length, "")}${kpi("Zwroty", rows.filter((m) => m.type === "Zwrot").length, "")}${kpi("Dostawy", rows.filter((m) => m.type === "Dostawa").length, "")}${kpi("Wartość wydań", zl(rows.filter((m) => m.type === "Wydanie").reduce((a, m) => a + m.qty * m.price, 0)), "")}</div>
    ${card("Wydania i zwroty tygodniowo (wartość)", bars(wk.map(dm), [{ n: "Wydania", c: "#2F6FED", v: wk.map((w) => sum("Wydanie", w)) }, { n: "Zwroty", c: "#C9D2E3", v: wk.map((w) => sum("Zwrot", w)) }]))}${tbl("ruchy", cols, rows, { title: "Ruchy magazynowe" })}`;
  }
  if (t === "zap") {
    const rows = REQ.filter((r) => inS(r.site) && (!rs || r.st === rs) && (!q || norm(r.item + r.who).includes(q)));
    const cols = [{ k: "d", h: "Data" }, { k: "site", h: "Budowa", v: (r) => sName(r.site), f: (r) => esc(sName(r.site)) }, { k: "item", h: "Materiał" }, { k: "qty", h: "Ilość", r: 1 }, { k: "who", h: "Zgłosił" }, { k: "st", h: "Status", f: (r) => chip(r.st, r.st === "Nowe" ? "r" : r.st === "Zamówione" ? "y" : "g") }];
    return `<div class="grid g4">${kpi("Nowe", REQ.filter((r) => r.st === "Nowe").length, "", "warn")}${kpi("Zamówione", REQ.filter((r) => r.st === "Zamówione").length, "")}${kpi("Dostarczone", REQ.filter((r) => r.st === "Dostarczone").length, "")}${kpi("Zgłoszeń", REQ.length, "")}</div>${tbl("zap", cols, rows, { title: "Zapotrzebowanie z budów" })}`;
  }
  const rows = lowMat().map((m) => ({ ...m, qty: orderQty(m), val: orderQty(m) * m.price }));
  const cols = [{ k: "n", h: "Materiał", f: (m) => `<b>${esc(m.n)}</b>` }, { k: "cat", h: "Kategoria" }, { k: "stock", h: "Stan", r: 1 }, { k: "min", h: "Minimum", r: 1 }, { k: "qty", h: "Do zamówienia", r: 1, f: (m) => nf(m.qty) + " " + m.u }, { k: "price", h: "Cena", r: 1, f: (m) => nf(m.price, 2) + " zł" }, { k: "val", h: "Wartość", r: 1, f: (m) => zl(m.val) }];
  return `<div class="card"><b>Lista tworzona automatycznie:</b> wszystkie pozycje poniżej minimum, ilość = 2 × minimum − aktualny stan. Wyeksportuj do CSV i wyślij do hurtowni.</div>${tbl("auto", cols, rows, { title: "Do zamówienia", foot: ["Razem", "", "", "", "", "", zl(rows.reduce((a, m) => a + m.val, 0))] })}`;
};

V.czas = () => {
  const g = fv("g") || "w", ty = fv("ty"), wk = fv("wk"), eh = EF().filter((e) => e.st === "Obecny" && (!ty || (ty === "ot" ? e.ot > 0 : e.deleg)) && (!wk || e.w === wk));
  const keyf = { w: (e) => e.w, s: (e) => sName(e.site), d: (e) => e.d, t: (e) => weekKey(e.d), b: (e) => BRIG[e.b] }[g];
  const m = {}; eh.forEach((e) => { const k = keyf(e); const r = (m[k] = m[k] || { k, days: 0, h: 0, ot: 0, deleg: 0, cost: 0 }); r.days++; r.h += e.h; r.ot += e.ot; r.deleg += e.deleg; r.cost += labCost(e); });
  const rows = Object.values(m).map((r) => ({ ...r, avg: r.cost / (r.h + r.ot || 1) }));
  const lbl = { w: "Pracownik", s: "Budowa", d: "Dzień", t: "Tydzień od", b: "Brygada" }[g];
  const cols = [{ k: "k", h: lbl, f: (r) => `<b>${esc(r.k)}</b>` }, { k: "days", h: "Dni", r: 1 }, { k: "h", h: "Godziny zwykłe", r: 1, f: (r) => nf(r.h) }, { k: "ot", h: "Nadgodziny", r: 1 }, { k: "deleg", h: "Delegacje", r: 1 }, { k: "cost", h: "Koszt robocizny", r: 1, f: (r) => zl(r.cost) }, { k: "avg", h: "Śr. koszt / h", r: 1, f: (r) => nf(r.avg, 2) + " zł" }];
  const tot = rows.reduce((a, r) => ({ days: a.days + r.days, h: a.h + r.h, ot: a.ot + r.ot, de: a.de + r.deleg, c: a.c + r.cost }), { days: 0, h: 0, ot: 0, de: 0, c: 0 });
  const wks = [...new Set(eh.map((e) => weekKey(e.d)))].sort();
  const ser = SITES.filter((s) => s.id !== "R" && inS(s.id)).map((s) => ({ n: s.n, c: SC[s.id], v: wks.map((w) => eh.filter((e) => e.site === s.id && weekKey(e.d) === w).reduce((a, e) => a + hrs(e), 0)) }));
  const cw = wks.map((w) => eh.filter((e) => weekKey(e.d) === w).reduce((a, e) => a + labCost(e), 0));
  return `<div class="grid g4">${kpi("Godziny zwykłe", nf(tot.h), "")}${kpi("Nadgodziny", nf(tot.ot), sub2("udział", pc(tot.ot / ((tot.h + tot.ot) || 1) * 100)))}${kpi("Dni delegacji", tot.de, "")}${kpi("Koszt robocizny", zl(tot.c), sub2("śr. / h", nf(tot.c / ((tot.h + tot.ot) || 1), 2) + " zł"))}</div>
  <div class="grid g2">${card("Godziny tygodniowo wg budów", bars(wks.map(dm), ser, { stack: true, fmt: (v) => nf(v) }))}${card("Koszt robocizny tygodniowo", line(wks.map(dm), [{ n: "Koszt", c: "#2F6FED", v: cw }]))}</div>
  ${tbl("czas", cols, rows, { title: "Rozliczenie czasu pracy (grupowanie: " + lbl.toLowerCase() + ")", foot: ["Razem", nf(tot.days), nf(tot.h), nf(tot.ot), nf(tot.de), zl(tot.c), ""] })}<div class="note">Koszt = stawka × (godziny + 1,5 × nadgodziny) + 45 zł za dzień delegacji. Stawki są przykładowe.</div>`;
};

V.finanse = () => {
  const t = tab("rent"), tabs = tabsHtml([["rent", "Rentowność"], ["bud", "Budżety budów"], ["fak", "Faktury"]], t);
  const ss = sitesSel().filter((s) => s.status !== "Planowana" || t !== "rent"), ids = ss.map((s) => s.id), ms = monthsIn(), f = finOf(ids, ms);
  if (t === "rent") {
    const rows = ss.map((s) => { const x = finOf([s.id], ms); return { n: s.n, ...x }; });
    const mat = ss.map((s) => ({ n: s.n, ...Object.fromEntries(MONTHS.map((m) => [m, finOf([s.id], [m]).mgp])) }));
    const cols = [{ k: "n", h: "Budowa", f: (r) => `<b>${esc(r.n)}</b>` }, { k: "cert", h: "Przychód (cert.)", r: 1, f: (r) => zl(r.cert) }, { k: "lab", h: "Robocizna", r: 1, f: (r) => zl(r.lab) }, { k: "mat", h: "Materiały", r: 1, f: (r) => zl(r.mat) }, { k: "oth", h: "Inne", r: 1, f: (r) => zl(r.oth) },
      { k: "cost", h: "Koszty razem", r: 1, f: (r) => zl(r.cost) }, { k: "mg", h: "Marża", r: 1, f: (r) => zl(r.mg) }, { k: "mgp", h: "Marża %", r: 1, f: (r) => `<b class="${mgCls(r.mgp)}">${pc(r.mgp)}</b>` }];
    const mcols = [{ k: "n", h: "Budowa" }].concat(MONTHS.map((m) => ({ k: m, h: mLabel(m), r: 1, f: (r) => `<b class="${mgCls(r[m])}">${pc(r[m])}</b>`, v: (r) => Math.round(r[m] * 10) / 10 })));
    return `<div class="grid g4">${kpi("Przychód certyfikowany", zl(f.cert), sub2(perLabel[S.per], ""))}${kpi("Koszty", zl(f.cost), sub2("Robocizna", zl(f.lab)))}${kpi("Marża", zl(f.mg), sub2("Materiały", zl(f.mat)), mgCls(f.mgp))}${kpi("Marża %", pc(f.mgp), sub2("Cel", "≥ 15%"), mgCls(f.mgp))}</div>
    <div class="grid g2">${card("Przychód vs koszty miesięcznie", bars(ms.map(mLabel), [{ n: "Przychód", c: "#2F6FED", v: ms.map((m) => finOf(ids, [m]).cert) }, { n: "Koszty", c: "#8A94A8", v: ms.map((m) => finOf(ids, [m]).cost) }]))}${card("Struktura kosztów", donut([{ n: "Robocizna", c: "#2F6FED", v: Math.round(f.lab / 1000) }, { n: "Materiały", c: "#14213D", v: Math.round(f.mat / 1000) }, { n: "Inne", c: "#C9D2E3", v: Math.round(f.oth / 1000) }]) + '<div class="note">wartości w tys. zł</div>')}</div>
    ${tbl("rent", cols, rows, { title: "Rentowność budów", foot: ["Razem", zl(f.cert), zl(f.lab), zl(f.mat), zl(f.oth), zl(f.cost), zl(f.mg), `<b class="${mgCls(f.mgp)}">${pc(f.mgp)}</b>`] })}${tbl("rentm", mcols, mat, { title: "Marża % w miesiącach" })}`;
  }
  if (t === "bud") {
    const rows = ss.map((s) => { const F = FIN[s.id]; const used = F.costTotal / s.budget * 100; return { n: s.n, budget: s.budget, cost: F.costTotal, used, prog: s.prog, fc: s.prog ? F.costTotal / (s.prog / 100) : 0, dev: s.prog ? F.costTotal / (s.prog / 100) - s.budget : 0 }; });
    const cols = [{ k: "n", h: "Budowa", f: (r) => `<b>${esc(r.n)}</b>` }, { k: "budget", h: "Budżet", r: 1, f: (r) => zl(r.budget) }, { k: "cost", h: "Koszty do tej pory", r: 1, f: (r) => zl(r.cost) }, { k: "used", h: "% budżetu", v: (r) => r.used, f: (r) => `<div style="display:flex;gap:8px;align-items:center">${bar(r.used, r.used > r.prog + 5 ? "#DC2626" : "")}<b>${pc(r.used, 0)}</b></div>` }, { k: "prog", h: "Postęp", r: 1, f: (r) => r.prog + "%" },
      { k: "fc", h: "Prognoza kosztów", r: 1, f: (r) => zl(r.fc) }, { k: "dev", h: "Odchylenie", r: 1, f: (r) => `<b class="${r.dev > 0 ? "neg" : "pos"}">${r.dev > 0 ? "+" : ""}${zl(r.dev)}</b>` }];
    return `<div class="grid g4">${kpi("Budżet łącznie", zl(rows.reduce((a, r) => a + r.budget, 0)), "")}${kpi("Koszty do tej pory", zl(rows.reduce((a, r) => a + r.cost, 0)), "")}${kpi("Budowy powyżej budżetu (prognoza)", rows.filter((r) => r.dev > 0).length, "", rows.some((r) => r.dev > 0) ? "neg" : "pos")}${kpi("Prognozowane odchylenie", zl(rows.reduce((a, r) => a + r.dev, 0)), "")}</div>
    ${card("Wykorzystanie budżetu a postęp", bars(rows.map((r) => r.n), [{ n: "% budżetu wykorzystane", c: "#8A94A8", v: rows.map((r) => r.used) }, { n: "% postępu", c: "#2F6FED", v: rows.map((r) => r.prog) }], { fmt: (v) => nf(v, 0) + "%" }))}${tbl("bud", cols, rows, { title: "Budżety i prognoza (koszt = postęp)" })}`;
  }
  const ty = fv("ity"), st = fv("ist"), q = norm(fv("q"));
  const rows = INV.filter((i) => inS(i.site) && (!ty || i.type === ty) && (!st || i.st === st) && (!q || norm(i.no + i.who).includes(q)));
  const cols = [{ k: "no", h: "Numer", f: (i) => `<b>${esc(i.no)}</b>` }, { k: "who", h: "Kontrahent" }, { k: "site", h: "Budowa", v: (i) => sName(i.site), f: (i) => esc(sName(i.site)) }, { k: "type", h: "Typ", f: (i) => chip(i.type, i.type === "Przychód" ? "b" : "") }, { k: "amt", h: "Kwota", r: 1, f: (i) => zl(i.amt) }, { k: "due", h: "Termin" }, { k: "st", h: "Status", f: (i) => chip(i.st, i.st === "Opłacona" ? "g" : i.st === "Po terminie" ? "r" : "y") }];
  const sm = (s) => rows.filter((i) => i.st === s).reduce((a, i) => a + i.amt, 0);
  return `<div class="grid g4">${kpi("Opłacone", zl(sm("Opłacona")), "")}${kpi("Oczekujące", zl(sm("Oczekuje")), "", "warn")}${kpi("Po terminie", zl(sm("Po terminie")), "", sm("Po terminie") ? "neg" : "")}${kpi("Faktur", rows.length, "")}</div>${tbl("fak", cols, rows, { title: "Faktury" })}`;
};

V.zadania = () => {
  const t = tab("zad"), ty = fv("ty"), st = fv("st"), pr = fv("pr"), q = norm(fv("q"));
  const tabs = tabsHtml([["zad", "Zadania i usterki"], ["odb", "Odbiory etapów"]], t);
  if (t === "odb") {
    const rs = fv("rs"), rows = PROT.filter((p) => inS(p.site) && (!rs || p.res === rs));
    const cols = [{ k: "d", h: "Data" }, { k: "site", h: "Budowa", v: (r) => sName(r.site), f: (r) => esc(sName(r.site)) }, { k: "what", h: "Zakres odbioru" }, { k: "by", h: "Odbierający" }, { k: "res", h: "Wynik", f: (r) => chip(r.res, r.res === "Przyjęty" ? "g" : r.res === "Oczekuje" ? "" : "y") }];
    return `<div class="grid g4">${kpi("Przyjęte", rows.filter((r) => r.res === "Przyjęty").length, "")}${kpi("Z uwagami", rows.filter((r) => r.res === "Z uwagami").length, "", "warn")}${kpi("Oczekujące", rows.filter((r) => r.res === "Oczekuje").length, "")}${kpi("Razem", rows.length, "")}</div>${tbl("odb", cols, rows, { title: "Protokoły odbioru" })}`;
  }
  const rows = TASKS.filter((x) => inS(x.site) && (!ty || x.type === ty) && (!st || x.st === st) && (!pr || x.prio === pr) && (!q || norm(x.title + x.who).includes(q)));
  const cols = [{ k: "type", h: "Typ", f: (x) => chip(x.type, x.type === "Usterka" ? "r" : x.type === "Odbiór" ? "g" : "b") }, { k: "title", h: "Zadanie", f: (x) => `<b>${esc(x.title)}</b>` }, { k: "site", h: "Budowa", v: (x) => sName(x.site), f: (x) => esc(sName(x.site)) }, { k: "who", h: "Odpowiedzialny" },
    { k: "prio", h: "Priorytet", v: (x) => ({ Wysoki: 3, "Średni": 2, Niski: 1 }[x.prio]), f: (x) => chip(x.prio, x.prio === "Wysoki" ? "r" : x.prio === "Średni" ? "y" : "") }, { k: "due", h: "Termin", f: (x) => (overdue(x) ? `<b class="neg">${x.due}</b>` : x.due) }, { k: "st", h: "Status", f: (x) => chip(x.st, x.st === "Zamknięte" ? "g" : x.st === "W toku" ? "b" : "y") }];
  const cl = rows.filter((x) => x.st === "Zamknięte").length;
  const bySite = SITES.filter((s) => s.id !== "R" && inS(s.id)).map((s) => ({ n: s.n, c: "#2F6FED", v: rows.filter((x) => x.site === s.id && x.st !== "Zamknięte").length }));
  return `<div class="grid g4">${kpi("Otwarte usterki", rows.filter((x) => x.type === "Usterka" && x.st !== "Zamknięte").length, "", "warn")}${kpi("Po terminie", rows.filter(overdue).length, "", rows.some(overdue) ? "neg" : "pos")}${kpi("Zamknięte", pc(rows.length ? cl / rows.length * 100 : 0, 0), sub2(cl, "z " + rows.length))}${kpi("Odbiory oczekujące", PROT.filter((p) => p.res === "Oczekuje").length, "")}</div>
  <div class="grid g2">${card("Zadania wg statusu", donut(["Otwarte", "W toku", "Zamknięte"].map((s, i) => ({ n: s, c: ["#DC2626", "#2F6FED", "#C9D2E3"][i], v: rows.filter((x) => x.st === s).length }))))}${card("Otwarte zadania wg budów", hbars(bySite))}</div>${tbl("zad", cols, rows, { title: "Zadania, checklisty i usterki" })}`;
};

V.dok = () => {
  const ty = fv("ty"), q = norm(fv("q")), rows = DOCS.filter((d) => inS(d.site) && d.d >= (fv("all") ? "0" : "0") && (!ty || d.type === ty) && (!q || norm(d.name + d.who).includes(q)));
  const types = ["Zdjęcie", "Schemat", "Dokumentacja", "Protokół pomiarowy"];
  const cols = [{ k: "name", h: "Nazwa", f: (d) => `<b>${esc(d.name)}</b>` }, { k: "type", h: "Typ", f: (d) => chip(d.type) }, { k: "site", h: "Budowa", v: (d) => sName(d.site), f: (d) => esc(sName(d.site)) }, { k: "who", h: "Autor" }, { k: "d", h: "Data" }, { k: "ext", h: "Format" }, { k: "kb", h: "Rozmiar", r: 1, f: (d) => (d.kb > 1000 ? nf(d.kb / 1024, 1) + " MB" : d.kb + " KB") }];
  return `<div class="grid g4">${types.map((t) => kpi(t === "Zdjęcie" ? "Zdjęcia" : t === "Schemat" ? "Schematy" : t === "Dokumentacja" ? "Dokumentacja techniczna" : "Protokoły pomiarowe", rows.filter((d) => d.type === t).length, "")).join("")}</div>
  <div class="grid g2">${card("Dokumenty wg typu", hbars(types.map((t) => ({ n: t, c: "#2F6FED", v: rows.filter((d) => d.type === t).length }))))}${card("Dokumenty wg budów", hbars(SITES.filter((s) => s.id !== "R").map((s) => ({ n: s.n, c: SC[s.id], v: rows.filter((d) => d.site === s.id).length }))))}</div>
  ${tbl("dok", cols, rows, { title: "Repozytorium dokumentów" })}<div class="note">Pliki dodawane z telefonu (zdjęcia, plany) pojawią się tutaj po podłączeniu wspólnej bazy danych. Teraz widać dane przykładowe.</div>`;
};

V.raporty = () => {
  const t = tab("post"), tabs = tabsHtml([["post", "Postęp budów"], ["brig", "Wydajność brygad"], ["kon", "Kontrola: budżety i opóźnienia"]], t);
  const ss = sitesSel().filter((s) => s.status !== "Planowana");
  if (t === "post") {
    const rows = ss.map((s) => ({ n: s.n, plan: plan(s), prog: s.prog, gap: s.prog - plan(s), end: s.end, dl: dayDiff(s.end, TODAY) }));
    const cols = [{ k: "n", h: "Budowa", f: (r) => `<b>${esc(r.n)}</b>` }, { k: "plan", h: "Plan %", r: 1, f: (r) => nf(r.plan, 0) + "%" }, { k: "prog", h: "Wykonanie %", r: 1, f: (r) => r.prog + "%" }, { k: "gap", h: "Różnica", r: 1, f: (r) => `<b class="${r.gap < -8 ? "neg" : r.gap < 0 ? "warn" : "pos"}">${r.gap > 0 ? "+" : ""}${nf(r.gap, 0)} p.p.</b>` }, { k: "end", h: "Termin" }, { k: "dl", h: "Dni do końca", r: 1 }];
    return `${card("Plan a wykonanie", bars(rows.map((r) => r.n), [{ n: "Plan", c: "#C9D2E3", v: rows.map((r) => r.plan) }, { n: "Wykonanie", c: "#2F6FED", v: rows.map((r) => r.prog) }], { fmt: (v) => nf(v, 0) + "%" }))}${tbl("post", cols, rows, { title: "Postęp budów" })}`;
  }
  if (t === "brig") {
    const eh = EF(), rows = Object.keys(BRIG).map((b) => { const es = eh.filter((e) => e.b === b), pr = es.filter((e) => e.st === "Obecny"); return { n: BRIG[b], ppl: WORKERS.filter((w) => w.b === b).length, h: pr.reduce((a, e) => a + e.h, 0), ot: pr.reduce((a, e) => a + e.ot, 0), att: es.length ? pr.length / es.length * 100 : 0, cost: pr.reduce((a, e) => a + labCost(e), 0) }; });
    const cols = [{ k: "n", h: "Brygada", f: (r) => `<b>${esc(r.n)}</b>` }, { k: "ppl", h: "Osób", r: 1 }, { k: "h", h: "Godziny", r: 1, f: (r) => nf(r.h) }, { k: "ot", h: "Nadgodziny", r: 1 }, { k: "otp", h: "% nadgodzin", r: 1, v: (r) => r.ot / (r.h + r.ot || 1) * 100, f: (r) => pc(r.ot / (r.h + r.ot || 1) * 100) }, { k: "att", h: "Obecność", r: 1, f: (r) => pc(r.att) }, { k: "cost", h: "Koszt", r: 1, f: (r) => zl(r.cost) }, { k: "ch", h: "Koszt / h", r: 1, v: (r) => r.cost / (r.h + r.ot || 1), f: (r) => nf(r.cost / (r.h + r.ot || 1), 2) + " zł" }];
    return `<div class="grid g2">${card("Godziny wg brygad", bars(rows.map((r) => r.n.split(" – ")[0]), [{ n: "Zwykłe", c: "#2F6FED", v: rows.map((r) => r.h) }, { n: "Nadgodziny", c: "#9DB8F5", v: rows.map((r) => r.ot) }], { stack: true, fmt: (v) => nf(v) }))}${card("Obecność wg brygad", bars(rows.map((r) => r.n.split(" – ")[0]), [{ n: "Obecność %", c: "#14213D", v: rows.map((r) => r.att) }], { fmt: (v) => nf(v, 0) + "%" }))}</div>${tbl("brig", cols, rows, { title: "Wydajność brygad (" + perLabel[S.per].toLowerCase() + ")" })}`;
  }
  const over = ss.map((s) => ({ n: s.n, used: cumCostPct(s), prog: s.prog, dev: cumCostPct(s) - s.prog })).sort((a, b) => b.dev - a.dev);
  const late = TASKS.filter((x) => overdue(x) && inS(x.site));
  const c1 = [{ k: "n", h: "Budowa" }, { k: "used", h: "% budżetu", r: 1, f: (r) => pc(r.used, 0) }, { k: "prog", h: "Postęp", r: 1, f: (r) => r.prog + "%" }, { k: "dev", h: "Różnica", r: 1, f: (r) => `<b class="${r.dev > 5 ? "neg" : "pos"}">${r.dev > 0 ? "+" : ""}${nf(r.dev, 0)} p.p.</b>` }];
  const c2 = [{ k: "title", h: "Zadanie" }, { k: "site", h: "Budowa", v: (x) => sName(x.site), f: (x) => esc(sName(x.site)) }, { k: "who", h: "Odpowiedzialny" }, { k: "due", h: "Termin" }, { k: "days", h: "Dni po terminie", r: 1, v: (x) => dayDiff(TODAY, x.due), f: (x) => `<b class="neg">${dayDiff(TODAY, x.due)}</b>` }];
  return `${card("Alerty automatyczne", alertsHtml(alerts()), `<button class="btn" onclick="window.print()">Drukuj / PDF</button>`)}<div class="grid g2">${tbl("kon1", c1, over, { title: "Przekroczenia budżetu" })}${tbl("kon2", c2, late, { title: "Opóźnione zadania" })}</div>`;
};

/* ---------- szkielet ---------- */
function tabsHtml(list, cur) { return `<div class="tabs2">${list.map(([k, l]) => `<a data-tab="${k}" class="${k === cur ? "on" : ""}">${l}</a>`).join("")}</div>`; }
const opt = (arr, cur) => arr.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(l)}</option>`; }).join("");
const selF = (k, label, arr) => ({ k, label, html: `<select data-f="${k}">${opt([["", "Wszystkie"]].concat(arr), fv(k))}</select>` });
const srch = (ph = "Szukaj…") => ({ k: "q", label: "Szukaj", html: `<input type="search" data-f="q" placeholder="${ph}" value="${esc(fv("q"))}">` });
function fdefs() {
  const m = S.mod, t = tab({ materialy: "stany", finanse: "rent", zadania: "zad", raporty: "post" }[m]);
  if (m === "zlecenia") return [selF("st", "Status", ["W toku", "Odbiory", "Planowana"]), selF("et", "Etap", [...new Set(SITES.map((s) => s.stage))]), srch()];
  if (m === "pracownicy") return [selF("b", "Brygada", Object.entries(BRIG)), selF("cp", "Kompetencja", [...new Set(WORKERS.flatMap((w) => w.comp))]), srch("Imię, rola…")];
  if (m === "materialy") return t === "stany" ? [selF("cat", "Kategoria", CATS), selF("stan", "Stan", [["low", "Poniżej minimum"], ["ok", "OK"]]), srch()] : t === "ruchy" ? [selF("ty", "Typ ruchu", ["Wydanie", "Zwrot", "Dostawa"]), selF("cat", "Kategoria", CATS), srch()] : t === "zap" ? [selF("rs", "Status", ["Nowe", "Zamówione", "Dostarczone"]), srch()] : [];
  if (m === "czas") return [selF("g", "Grupuj wg", [["w", "Pracownik"], ["s", "Budowa"], ["b", "Brygada"], ["t", "Tydzień"], ["d", "Dzień"]]).html ? { k: "g", label: "Grupuj wg", html: `<select data-f="g">${opt([["w", "Pracownik"], ["s", "Budowa"], ["b", "Brygada"], ["t", "Tydzień"], ["d", "Dzień"]], fv("g") || "w")}</select>` } : 0, selF("ty", "Zakres", [["ot", "Tylko nadgodziny"], ["de", "Tylko delegacje"]]), selF("wk", "Pracownik", WORKERS.map((w) => w.n))];
  if (m === "finanse") return t === "fak" ? [selF("ity", "Typ", ["Koszt", "Przychód"]), selF("ist", "Status", ["Opłacona", "Oczekuje", "Po terminie"]), srch("Numer, kontrahent…")] : [];
  if (m === "zadania") return t === "odb" ? [selF("rs", "Wynik", ["Przyjęty", "Z uwagami", "Oczekuje"])] : [selF("ty", "Typ", ["Usterka", "Checklista", "Odbiór"]), selF("st", "Status", ["Otwarte", "W toku", "Zamknięte"]), selF("pr", "Priorytet", ["Wysoki", "Średni", "Niski"]), srch()];
  if (m === "dok") return [selF("ty", "Typ", ["Zdjęcie", "Schemat", "Dokumentacja", "Protokół pomiarowy"]), srch("Nazwa, autor…")];
  return [];
}
function side() {
  $("#side").innerHTML = `<div class="brand"><i></i><span>IQ Ekipa</span></div>` + MODS.map(([k, n, p], i) => `${i === 1 ? '<div class="sep">MODUŁY</div>' : ""}<a class="nav ${S.mod === k ? "on" : ""}" data-mod="${k}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg><span class="t">${n}</span></a>`).join("") + `<div class="foot">Dane przykładowe (fikcyjne). Stan na ${TODAY}.</div>`;
}
function top() {
  $("#top").innerHTML = `<h1>${TITLE[S.mod]}</h1>
   <select data-g="site" aria-label="Budowa">${opt([["all", "Wszystkie budowy"]].concat(SITES.map((s) => [s.id, s.n])), S.site)}</select>
   <select data-g="per" aria-label="Okres">${opt(Object.entries(perLabel), S.per)}</select>
   <a class="btn ibtn" href="index.html" title="Wersja mobilna" aria-label="Wersja mobilna"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg></a>`;
}
function flt() { const d = fdefs().filter(Boolean); $("#flt").innerHTML = d.map((x) => `<label>${x.label}${x.html}</label>`).join("") + (d.length ? `<button class="btn" data-reset>Wyczyść filtry</button>` : ""); }
function view() {
  const body = V[S.mod]();
  const t = { materialy: [["stany", "Stany magazynowe"], ["ruchy", "Wydania i zwroty"], ["zap", "Zapotrzebowanie"], ["auto", "Zamówienie automatyczne"]], finanse: [["rent", "Rentowność"], ["bud", "Budżety budów"], ["fak", "Faktury"]], zadania: [["zad", "Zadania i usterki"], ["odb", "Odbiory etapów"]], raporty: [["post", "Postęp budów"], ["brig", "Wydajność brygad"], ["kon", "Kontrola: budżety i opóźnienia"]] }[S.mod];
  $("#view").innerHTML = (t ? tabsHtml(t, tab(t[0][0])) : "") + body;
  save();
}
function all() { side(); top(); flt(); view(); }
function boot() {
  if (boot.done) return; boot.done = true; all();
  document.addEventListener("click", (e) => {
    const m = e.target.closest("[data-mod]"); if (m) { S.mod = m.dataset.mod; S.sel = null; return all(); }
    const tb = e.target.closest("[data-tab]"); if (tb) { S.tab[S.mod] = tb.dataset.tab; flt(); return view(); }
    const so = e.target.closest("[data-sort]"); if (so) { const [id, k] = so.dataset.sort.split("|"); const c = S.sort[id]; S.sort[id] = { k, d: c && c.k === k ? -c.d : 1 }; return view(); }
    const cs = e.target.closest("[data-csv]"); if (cs) return csv(cs.dataset.csv);
    if (e.target.closest("[data-reset]")) { S.f[S.mod] = {}; flt(); return view(); }
    const rw = e.target.closest("[data-row]"); if (rw && S.mod === "zlecenia") { S.sel = S.sel === rw.dataset.row ? null : rw.dataset.row; view(); }
  });
  const ch = (e) => { const t = e.target; if (t.dataset.g) { S[t.dataset.g] = t.value; save(); return all(); } if (t.dataset.f) { (S.f[S.mod] = S.f[S.mod] || {})[t.dataset.f] = t.value; view(); } };
  document.addEventListener("change", ch); document.addEventListener("input", (e) => { if (e.target.type === "search") ch(e); });
}

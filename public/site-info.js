/* Strona budowy: kafelki (osoby, braki, problemy), "Dla nowych osob" i "Wazne telefony". Zmienia je kierownik tej budowy albo tryb edycji. */
const F = "'Plus Jakarta Sans',sans-serif", lj = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "") || d; } catch { return d; } }, me = () => localStorage.getItem("iqName") || "";
const el = (t, css, x) => { const e = document.createElement(t); e.style.cssText = css; if (x != null) e.textContent = x; return e; };
const S = () => window.IQ.S, esc = (t) => String(t).toLowerCase();
/* tryb edycji = pelne uprawnienia; poza nim tylko kierownik wpisany przy budowie i konto Kierownik */
export const can = (x) => window.IQ.L.on() || me() === "Kierownik" || (!!x && !!x.m && x.m === me());
const store = (id) => lj("iqSiteInfo", {})[id] || {};
const put = (id, k, v) => { const A = lj("iqSiteInfo", {}); A[id] = { ...A[id], [k]: v }; try { localStorage.setItem("iqSiteInfo", JSON.stringify(A)); return true; } catch { window.IQ.toast("Brak miejsca w pamięci telefonu. Nie zapisano."); return false; } };
const HINT = { info: ["Wejście", "Parking", "Szatnia i WC", "Zbiórka", "Obowiązkowo", "Klucze i kody", "Godziny pracy", "Prąd i woda", "Zakazy", "Ochrona"], tel: ["Kierownik budowy", "Klient", "Ochrona", "Dostawca materiałów", "BHP", "Serwis"] };
/* info: [nazwa, opis]; tel: [osoba, rola, numer] */
function edit(id, k, start) {
  let R = start.map((r) => r.slice()); const T = k === "tel", s = window.IQ.L.sheet(T ? "Ważne telefony" : "Dla nowych osób", "Puste pozycje znikną po zapisaniu", save), list = el("div", "display:flex;flex-direction:column;gap:10px"), sug = el("div", "display:flex;flex-wrap:wrap;gap:6px");
  const IN = `box-sizing:border-box;width:100%;min-height:44px;border:1px solid #C9D2E3;border-radius:12px;padding:0 12px;font:600 16px ${F};color:#14213D;background:#fff`;
  function save() { const V = R.map((r) => r.map((x) => String(x || "").trim())).filter((r) => (T ? r[0] || r[2] : r[1])); put(id, k, V); }
  const fld = (r, i, ph, aria, type) => { const n = el("input", IN + (i === 0 && !T ? ";font-weight:800" : "")); n.value = r[i] || ""; n.placeholder = ph; n.maxLength = i === 1 && !T ? 200 : 60; if (type) n.type = type; n.setAttribute("aria-label", aria); n.addEventListener("input", () => { r[i] = n.value; }); return n; };
  const mv = (i, d) => { const j = i + d; if (j < 0 || j >= R.length) return; [R[i], R[j]] = [R[j], R[i]]; draw(); };
  const sb = (t, a, f, c) => { const b = el("button", `border:0;border-radius:10px;width:44px;min-height:40px;font:800 15px ${F};background:${c ? "#FDECEC" : "#E3E8F2"};color:${c || "#14213D"};cursor:pointer`, t); b.setAttribute("aria-label", a); b.addEventListener("click", f); return b; };
  function draw() {
    list.replaceChildren(...R.map((r, i) => { const c = el("div", "display:flex;flex-direction:column;gap:6px;border:1px solid #E3E8F2;border-radius:16px;padding:10px"), b = el("div", "display:flex;gap:6px;justify-content:flex-end"); if (T) c.append(fld(r, 0, "Imię i nazwisko lub firma", "Osoba " + (i + 1)), fld(r, 1, "Kim jest, np. Ochrona", "Rola " + (i + 1)), fld(r, 2, "Numer telefonu", "Numer " + (i + 1), "tel")); else c.append(fld(r, 0, "Nazwa, np. Parking", "Nazwa " + (i + 1)), fld(r, 1, "Informacja", "Informacja " + (i + 1)));
      b.append(sb("↑", "Wyżej", () => mv(i, -1)), sb("↓", "Niżej", () => mv(i, 1)), sb("✕", "Usuń pozycję " + (i + 1), () => { R.splice(i, 1); draw(); }, "#9B1C26")); c.append(b); return c; }));
    const add = (t) => { R.push(T ? ["", t, ""] : [t, ""]); draw(); const q = list.lastChild.querySelectorAll("input"); (T ? q[0] : q[t ? 1 : 0]).focus(); };
    sug.replaceChildren(...HINT[k].filter((h) => T || !R.some((r) => esc(r[0]) === esc(h))).concat([""]).map((h) => { const b = el("button", `border:2px dashed #C9D2E3;background:#fff;color:#14213D;border-radius:99px;min-height:40px;padding:0 12px;font:700 13px ${F};cursor:pointer`, h ? "+ " + h : "+ Własne"); b.addEventListener("click", () => add(h)); return b; }));
  }
  draw(); s.b.append(list, sug);
}
/* ---------- kafelki ---------- */
const people = (x) => { const d = Math.round((new Date(new Date().toDateString()) - new Date(2026, 11, 21)) / 864e5), ov = (lj("iqSt:Planowanie.dc.html", {}).ov) || {}, p = d + "|p|"; return Object.keys(ov).filter((k) => k.startsWith(p) && ov[k] === x.id).map((k) => k.slice(p.length)); };
const KIND = { b: ["ZglosMaterial", "Zgłoszenie materiału"], z: ["ZglosProblem", "Problem na budowie", "ZglosUsterka", "Usterka sprzętu lub auta"] };
/* wlasne zgloszenia z telefonu i te, ktore przyszly czatem */
function reports(x, k) {
  const D = lj("iqRepDone", {}), R = lj("iqForms", []).filter((r) => KIND[k].includes(r.kind) && String(r.site).includes(x.n)).map((r) => ({ id: "f" + r.id, a: ((r.fields || []).find((f) => !/Kto zobaczy|Kiedy|Co się dzieje/.test(f[0])) || [0, r.title])[1], b: [r.who, r.ts, ((r.fields || []).find((f) => /Kiedy/.test(f[0])) || [])[1]].filter(Boolean).join(" · ") })), C = lj("iqChat", {});
  for (const key in C) (C[key] || []).forEach((m) => { const q = /^📋 ([^·\n]+) · ([^\n]+)\n([^\n]+)/.exec(m.text || ""); if (q && !m.me && KIND[k].includes(q[1].trim()) && q[2].trim() === x.n && !R.some((r) => r.a === q[3])) R.push({ id: "c" + (m.rid || m.cid || m.ts), a: q[3], b: (m.who || key) + " · " + new Date(m.ts).toLocaleDateString("pl") }); });
  return R.filter((r) => !D[r.id]).map((r) => ({ ...r, done: () => { const E = lj("iqRepDone", {}); E[r.id] = 1; localStorage.setItem("iqRepDone", JSON.stringify(E)); window.IQ.redraw(); } }));
}
function view(x, self) {
  const s = self.state, P = people(x), B = reports(x, "b"), Z = reports(x, "z"), I = store(x.id), t = s.bpt || "", tg = (k) => () => self.setState({ bpt: t === k ? "" : k }), o = { np: P.length, nb: B.length, nz: Z.length, lp: P.length === 1 ? "osoba" : "osób", lb: B.length === 1 ? "brak" : "braki", lz: Z.length === 1 ? "problem" : "problemy", tp: tg("p"), tb: tg("b"), tz: tg("z"), bpOn: !!t }, ring = (k) => (t === k ? "0 0 0 3px #9AA6BD" : "none");
  o.rp = ring("p"); o.rb = ring("b"); o.rz = ring("z"); o.bpT = { p: "Na budowie dziś", b: "Braki", z: "Problemy" }[t] || ""; o.bpR = t === "p" ? P.map((n) => ({ a: n, b: "przydzielony w harmonogramie", w: false })) : (t === "b" ? B : t === "z" ? Z : []).map((r) => ({ a: r.a, b: r.b, w: true, d: r.done })); o.bpE = !!t && !o.bpR.length; o.bpX = t === "p" ? "Nikt nie jest dziś przydzielony w harmonogramie." : t === "b" ? "Nie ma zgłoszonych braków." : "Nie ma zgłoszonych problemów."; o.bpC = () => self.setState({ bpt: "" }); o.bpA = t === "p" ? "Planowanie.dc.html" : t === "b" ? "ZglosMaterial.dc.html" : "ZglosProblem.dc.html"; o.bpN = t === "p" ? "Harmonogram" : "Zgłoś"; o.bpG = () => { if (t !== "p") window.IQ.setSite(x.n); };
  const ok = can(x), inf = I.info || [], tel = I.tel || []; o.can = ok; o.inf = inf.map((r) => ({ a: r[0], b: r[1] })); o.infE = !inf.length; o.tel = tel.map((r) => ({ n: r[0] || r[1], r: r[0] ? r[1] : "", t: r[2], h: "tel:" + String(r[2]).replace(/[^\d+]/g, ""), has: !!r[2] })); o.telE = !tel.length; o.emp = ok ? "Jeszcze pusto. Dotknij „Edytuj” i dodaj." : "Kierownik jeszcze tego nie uzupełnił.";
  o.eInf = () => edit(x.id, "info", inf.length ? inf : [["Wejście", ""], ["Parking", ""], ["Zbiórka", ""], ["Obowiązkowo", ""]]); o.eTel = () => edit(x.id, "tel", tel.length ? tel : [[x.m || "", "Kierownik budowy", ""]]);
  let min = 0; const T = window.IQ.st(); Object.values(T.days || {}).forEach((L) => L.forEach((e) => { if (e.s === x.n) min += Math.max(0, e.t - e.f); })); o.hrs = window.IQ.fmt(min) + " h"; o.nf = String(lj("iqSitePhotos", []).filter((p) => p.site === x.n).length); o.npl = String(window.IQ.plan.forSite(x.n).length); return o;
}
/* piec wbudowanych budow: ta sama edycja, dane startowe z ekranu */
function patch(frame, x) {
  const I = store(x.id); [["info", "Dla nowych osób"], ["tel", "Ważne telefony"]].forEach(([k, t]) => {
    const h = [...frame.querySelectorAll(".body .card > .t")].find((e) => e.textContent.trim() === t); if (!h) return; const c = h.parentElement, rows = [...c.querySelectorAll(":scope > .row")];
    const R = I[k] || rows.map((r) => (k === "info" ? [r.children[0].textContent.trim(), r.children[1].textContent.trim()] : [r.querySelector(".t").textContent.trim(), r.querySelector(".s").textContent.trim(), (r.querySelector("a") || { textContent: "" }).textContent.trim()]));
    const css = "padding:8px 0;border-top:1px solid #E3E8F2";
    if (I[k]) { rows.forEach((r) => r.remove()); R.forEach((r) => { const w = el("div", css); w.className = "row"; if (k === "info") { w.style.alignItems = "flex-start"; const a = el("span", "width:96px;flex:none", r[0]), b = el("span", "font-size:14px;overflow-wrap:anywhere", r[1]); a.className = "s"; b.className = "t"; w.append(a, b); } else { const g = el("div", "min-width:0"), a = el("div", "font-size:14px", r[0] || r[1]), b = el("div", "", r[0] ? r[1] : ""); g.className = "grow"; a.className = "t"; b.className = "s"; g.append(a, b); w.append(g); if (r[2]) { const p = el("a", "text-decoration:none;flex:none;padding:10px 12px", r[2]); p.className = "pill pg"; p.href = "tel:" + r[2].replace(/[^\d+]/g, ""); w.append(p); } } c.append(w); }); }
    if (can(x)) { const b = el("button", `border:0;border-radius:12px;min-height:44px;width:100%;margin-top:6px;background:#FFF1C2;color:#14213D;font:800 13px ${F};cursor:pointer`, "✎ Edytuj"); b.setAttribute("aria-label", "Edytuj: " + t); b.addEventListener("click", () => edit(x.id, k, R)); c.append(b); }
  });
}
window.IQ.site = { can, view, patch };

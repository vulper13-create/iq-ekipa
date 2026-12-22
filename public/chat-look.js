/* Wyglad czatu: tlo i kolory dymkow. "Wszyscy": wpis w bazie (sites/look_*), "Tylko ja": pamiec telefonu. Wlasny wybor ma pierwszenstwo przed wspolnym. */
const F = "'Plus Jakarta Sans',sans-serif", Q = () => window.IQ, me = () => localStorage.getItem("iqName") || "";
const el = (t, css, x) => { const e = document.createElement(t); e.style.cssText = css; if (x != null) e.textContent = x; return e; };
const BG = [["", "Bez obrazka"], ["01", "Koty"], ["02", "Kosmos"], ["03", "Dinozaury"], ["04", "Liście"], ["05", "Kwiaty"], ["06", "Kokardy"], ["07", "Piłki"], ["08", "Gry"], ["09", "Las"], ["10", "Zachód w górach"], ["11", "Zachód nad morzem"], ["12", "Noc"]];
const DEF = { b: "", m: "#D9FDD3", o: "#FFFFFF" };
const CM = ["#D9FDD3", "#FFE9A8", "#CFE3FF", "#E4D7FF", "#FFD6E4", "#FFFFFF", "#2F6FED", "#12805A", "#14213D"], CO = ["#FFFFFF", "#F2F5FA", "#FFF6DC", "#E3F1FF", "#EAF7EE", "#FFE8F0", "#2A3142", "#14213D"];
const hex = (c) => /^#[0-9a-f]{6}$/i.test(c || "");
/* wpis z bazy pochodzi od innych telefonow: przepuszczamy tylko znane tla i poprawne kolory */
const clean = (x) => ({ b: BG.some((g) => g[0] === (x && x.b)) ? x.b : "", m: hex(x && x.m) ? x.m : DEF.m, o: hex(x && x.o) ? x.o : DEF.o, t: +(x && x.t) || 0 });
const all = () => { try { const A = JSON.parse(localStorage.getItem("iqLook") || "{}"); return { me: A.me || {}, all: A.all || {} }; } catch { return { me: {}, all: {} }; } };
const save = (A) => { try { localStorage.setItem("iqLook", JSON.stringify(A)); return true; } catch { return false; } };
const last = (o, k) => { const a = o[k], b = o["*"]; return !a ? b : !b ? a : a.t >= b.t ? a : b; };
const get = (k) => { const A = all(); return clean(last(A.me, k) || last(A.all, k) || DEF); };
const slug = (s) => String(s).replace(/ł/g, "l").replace(/Ł/g, "L").normalize("NFD").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "").toLowerCase();
const path = (k) => (k === "*" ? "look_all" : k.startsWith("G:") ? (Q().chat.gidOf(k) ? "look_" + Q().chat.gidOf(k) : "") : "look_dm_" + [slug(me()), slug(k)].sort().join("__"));
const sub = (k) => { const p = path(k); if (p) Q().chat.metaSub(p, (text, ts) => { try { const A = all(), n = { ...clean(JSON.parse(text)), t: ts }; if (JSON.stringify(A.all[k]) === JSON.stringify(n)) return; A.all[k] = n; save(A); paint(); } catch { /* zly wpis */ } }); };
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (c) => 0.2126 * lin(parseInt(c.slice(1, 3), 16)) + 0.7152 * lin(parseInt(c.slice(3, 5), 16)) + 0.0722 * lin(parseInt(c.slice(5, 7), 16));
const dark = (c) => 1.05 / (lum(c) + 0.05) > (lum(c) + 0.05) / (lum("#14213D") + 0.05);
const url = (b, small) => (b ? `url(chat-bg/${small ? "t" : "b"}${b}.webp)` : "none");
function dress(n, x) {
  const dm = dark(x.m), d2 = dark(x.o), V = { "--bm": x.m, "--fm": dm ? "#fff" : "#14213D", "--bo": x.o, "--fo": d2 ? "#fff" : "#14213D", "--qm": dm ? "rgba(255,255,255,.2)" : "rgba(20,33,61,.08)", "--qo": d2 ? "rgba(255,255,255,.18)" : "rgba(20,33,61,.07)", "--tm": dm ? "#FFE08A" : "#1D4ED8", "--to": d2 ? "#FFE08A" : "#1D4ED8", "--vm": dm ? "rgba(255,255,255,.3)" : "#12805A" };
  for (const k in V) n.style.setProperty(k, V[k]);
  n.classList.add("cb"); n.classList.toggle("d-o", d2);
}
function paint() {
  if (!/^(Czat|Dm)/.test(location.hash.slice(1))) return; const f = document.getElementById("frame"), r = f && f.querySelector(".body"); if (!r || !L.key) return;
  const x = get(L.key); dress(r, x); r.style.backgroundImage = url(x.b);
}
function open(key, canEdit = true) {
  const A = all(), D = { ...get(key) }, grp = key.startsWith("G:"), boss = Q().L.on() || me() === "Kierownik", may = canEdit || boss; let who = may ? "w" : "j", where = "t";
  const s = Q().L.sheet("Wygląd czatu", grp ? Q().chat.nameOf(key) : "Rozmowa: " + key, null); s.x.textContent = "Zapisz"; s.x.addEventListener("click", () => done());
  const head = (t) => el("div", `font:800 14px ${F};color:#14213D;margin:14px 0 8px`, t);
  /* podglad */
  const pv = el("div", "border-radius:16px;padding:10px 12px 14px;border:1px solid #C9D2E3;background-color:#F2F5FA;display:flex;flex-direction:column;gap:2px"), row = (c, i, n, t, h) => { const r = el("div", "display:flex;flex-direction:column;align-items:" + (c === "pr-m" ? "flex-end" : "flex-start") + ";--ac:#C2410C"); r.className = c + " f-m t-m"; r.dataset.i = i; const w = el("div", "max-width:86%"), b = el("button", `position:relative;border:0;border-radius:12px;padding:6px 10px;text-align:left;font:500 15px/1.35 ${F};background:var(--b${c === "pr-m" ? "m" : "o"});color:var(--f${c === "pr-m" ? "m" : "o"});display:flex;flex-direction:column`); b.tabIndex = -1; if (n) b.append(el("b", "font-size:13px;color:#C2410C", n)); const x = el("span", "", t), sp = el("i", "", h), tm = el("span", "", h); sp.className = "mts"; tm.className = "mt"; x.append(sp); b.append(x, tm); w.append(b); r.append(w); return r; };
  pv.append(row("pl-m", "KC", grp ? "Karol C." : "", "Światłowód już wciągnięty", "15:06"), row("pr-m", "", "", "Super, robimy pomiary", "15:07 ✓✓"));
  /* tla */
  const gr = el("div", "display:grid;grid-template-columns:repeat(5,1fr);gap:8px"), T = BG.map(([id, n]) => { const b = el("button", `border:0;border-radius:12px;padding:0;aspect-ratio:3/4;background:#F2F5FA ${url(id, true)} center/cover;cursor:pointer;font:800 11px ${F};color:#14213D`, id ? "" : "Bez obrazka"); b.setAttribute("aria-label", "Tło: " + n); b.addEventListener("click", () => { D.b = id; draw(); }); gr.append(b); return [id, b]; });
  /* kolory */
  const cols = (k, L0, name) => { const w = el("div", "display:flex;flex-wrap:wrap;gap:8px"), B = L0.map((c) => { const b = el("button", `width:44px;height:44px;border-radius:50%;border:1px solid #9AA9C6;background:${c};padding:0;cursor:pointer`); b.setAttribute("aria-label", name + ": " + c); b.addEventListener("click", () => { D[k] = c; draw(); }); w.append(b); return [c, b]; }); const l = el("label", `position:relative;height:44px;border-radius:99px;border:2px dashed #9AA9C6;padding:0 14px;display:flex;align-items:center;font:700 13px ${F};color:#14213D;cursor:pointer;box-sizing:border-box`, "Własny"), i = el("input", "position:absolute;inset:0;opacity:0;width:100%;height:100%"); i.type = "color"; i.setAttribute("aria-label", name + ": własny kolor"); i.addEventListener("input", () => { D[k] = i.value; draw(); }); l.append(i); w.append(l); return { w, dr() { let hit = 0; B.forEach(([c, b]) => { const on = c.toLowerCase() === D[k].toLowerCase(); hit |= on; mark(b, on); }); l.style.background = hit ? "#fff" : D[k]; l.style.color = !hit && dark(D[k]) ? "#fff" : "#14213D"; mark(l, !hit); i.value = D[k].toLowerCase(); } }; };
  const mark = (b, on) => { b.style.boxShadow = on ? "0 0 0 2px #fff,0 0 0 5px #2F6FED" : "none"; b.setAttribute("aria-pressed", String(!!on)); };
  const cm = cols("m", CM, "Moje dymki"), co = cols("o", CO, "Dymki innych");
  const seg = (O, g, st) => { const w = el("div", "display:flex;gap:6px"), B = O.map(([v, t]) => { const b = el("button", `flex:1;min-height:44px;border-radius:12px;border:2px solid #C9D2E3;font:800 14px ${F};cursor:pointer`, t); b.addEventListener("click", () => { st(v); draw(); }); w.append(b); return [v, b]; }); return { w, dr() { B.forEach(([v, b]) => { const on = g() === v; b.style.background = on ? "#14213D" : "#fff"; b.style.color = on ? "#fff" : "#14213D"; b.setAttribute("aria-pressed", String(on)); }); } }; };
  const sw = seg([["w", grp ? "Wszyscy" : "Oboje"], ["j", "Tylko ja"]], () => who, (v) => { if (v === "w" && !may) return Q().toast("Wygląd dla wszystkich zmienia administrator grupy."); who = v; if (who === "w" && !boss) where = "t"; });
  const sh = seg([["t", "Ten czat"], ["a", "Wszystkie czaty"]], () => where, (v) => { if (v === "a" && who === "w" && !boss) return Q().toast("Wszystkim we wszystkich czatach zmienia kierownik albo tryb edycji."); where = v; });
  const inf = el("div", `font:600 13px/1.45 ${F};color:#4A5568;margin-top:10px`), rs = el("button", `margin-top:12px;border:0;border-radius:12px;background:#E3E8F2;color:#14213D;min-height:44px;width:100%;font:800 14px ${F};cursor:pointer`, "Przywróć wygląd początkowy"); rs.addEventListener("click", () => { Object.assign(D, DEF); draw(); });
  function draw() { dress(pv, D); pv.style.backgroundImage = url(D.b); T.forEach(([id, b]) => mark(b, id === D.b)); cm.dr(); co.dr(); sw.dr(); sh.dr(); inf.textContent = (who === "w" ? (where === "a" ? "Zobaczą to wszyscy w każdym czacie." : grp ? "Zobaczą to wszyscy w tej grupie." : "Zobaczycie to oboje w tej rozmowie.") + " Każdy zobaczy swoje dymki w kolorze „Moje dymki”. Kto ustawił własny wygląd, zostaje przy swoim." : "Zmieni się tylko na Twoim telefonie."); if (who === "j" && last(A.me, key)) inf.append(back); }
  const back = el("button", `display:block;margin-top:8px;border:0;background:transparent;padding:10px 0;color:#1D4ED8;font:800 14px ${F};cursor:pointer`, "Usuń mój wygląd i wróć do wspólnego"); back.addEventListener("click", () => { const B = all(); delete B.me[key]; delete B.me["*"]; save(B); s.close(true); paint(); Q().toast("Masz znowu wspólny wygląd."); });
  function done() {
    const k = where === "a" ? "*" : key, v = { ...clean(D), t: Date.now() }, B = all();
    if (who === "j") { if (k === "*") B.me = {}; B.me[k] = v; if (save(B)) { paint(); Q().toast("Zapisano wygląd na Twoim telefonie."); } else Q().toast("Brak miejsca w pamięci telefonu. Nie zapisano."); return; }
    const p = path(k); if (!p || Q().chat.status() === "wyłączony") return Q().toast("Brak połączenia. Nie zmieniono wyglądu dla wszystkich.");
    const old = JSON.stringify(B); if (k === "*") B.me = {}; else { delete B.me[k]; delete B.me["*"]; } B.all[k] = v; save(B); paint();
    Q().chat.metaPost(p, JSON.stringify({ b: v.b, m: v.m, o: v.o })).then(() => Q().toast(grp || k === "*" ? "Zapisano wygląd dla wszystkich." : "Zapisano wygląd dla Was obojga.")).catch(() => { save(JSON.parse(old)); paint(); Q().toast("Nie udało się wysłać. Wygląd dla wszystkich bez zmian."); });
  }
  s.b.style.padding = "0 6px 6px"; s.b.append(pv, head("Tło"), gr, head("Moje dymki"), cm.w, head("Dymki innych"), co.w, head("Kto zobaczy"), sw.w, head("Gdzie"), sh.w, inf, rs); draw();
}
/* data nad pierwsza wiadomoscia dnia; wpis bez czasu nie zaczyna nowego dnia */
const dk = (t) => new Date(t).toDateString(), MON = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
const day = (m, before) => { if (!m.ts) return ""; let i = before.length - 1; while (i >= 0 && !before[i].ts) i--; if (i >= 0 && dk(before[i].ts) === dk(m.ts)) return ""; const d = new Date(m.ts), y = new Date(); if (dk(m.ts) === dk(y)) return "Dzisiaj"; y.setDate(y.getDate() - 1); return dk(m.ts) === dk(y) ? "Wczoraj" : d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear(); };
const first = (m, p) => !p || (!!m.ts && !!p.ts && dk(m.ts) !== dk(p.ts)) || !!p.me !== !!m.me || (p.who || "") !== (m.who || "");
const L = {
  key: "", open, get, first, day,
  ini: (w) => String(w || "").trim().split(/\s+/).slice(0, 2).map((x) => x[0] || "").join("").toUpperCase(),
  cls: (m, p) => (m.me ? "pr-m" : "pl-m") + (first(m, p) ? " f-m" : "") + (m.sticker || m.stickers ? " s-m" : "") + (m.text ? " t-m" : ""),
  mount(f, name) { if (!/^(Czat|Dm)/.test(name) || !L.key) return; paint(); sub("*"); sub(L.key); }
};
window.IQ.look = L;

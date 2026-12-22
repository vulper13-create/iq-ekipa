// Przegladarka stron projektu: szybkie przelaczanie czesci i stron, powiekszanie, nakladanie dwoch rysunkow.
import { CATS, short } from "./project-scan.js?v=90";
import { ap, inv, from2, autoFit, mask, hits } from "./project-fit.js?v=90";
const F = "'Plus Jakarta Sans',sans-serif";
const ic = (d) => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
const CSS = `#iqPv{position:fixed;inset:0;z-index:99950;background:#DDE3EE;display:flex;flex-direction:column;font-family:${F};user-select:none;-webkit-user-select:none}#iqPv [hidden]{display:none!important}
#iqPv .h{display:flex;align-items:center;gap:8px;background:#14213D;color:#fff;padding:calc(8px + env(safe-area-inset-top)) 10px 6px}#iqPv .h div{flex:1;min-width:0}#iqPv b{display:block;font-size:14px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#iqPv small{font-size:11.5px;opacity:.85}
#iqPv button{font-family:${F};cursor:pointer;border:0}#iqPv .i{flex:none;width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.16);color:#fff;display:grid;place-items:center;font-weight:800;font-size:20px}#iqPv .i:disabled{opacity:.35}#iqPv .i.on{background:#FFC93C;color:#14213D}
#iqPv .t{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;background:#14213D;padding:0 10px 8px;flex:none}#iqPv .t::-webkit-scrollbar{display:none}
#iqPv .t button{flex:none;min-height:36px;padding:0 12px;border-radius:99px;background:rgba(255,255,255,.14);color:#fff;font-weight:700;font-size:12.5px;white-space:nowrap}#iqPv .t .on{background:#FFC93C;color:#14213D}#iqPv .t.g{background:#fff;padding:8px 10px;box-shadow:0 1px 0 #C9D2E3}#iqPv .t.g button{background:#fff;color:#14213D;border:2px solid #C9D2E3;min-height:40px}#iqPv .t.g .on{background:#14213D;color:#fff}
#iqPv .s{flex:1;min-height:0;position:relative;overflow:hidden;touch-action:none}#iqPv .l{position:absolute;left:0;top:0;transform-origin:0 0}#iqPv canvas{position:absolute;left:0;top:0;transform-origin:0 0}#iqPv .b{mix-blend-mode:multiply}
#iqPv .f{display:flex;justify-content:space-between;gap:6px;background:#14213D;padding:8px 10px calc(8px + env(safe-area-inset-bottom))}
#iqPv .m{position:absolute;box-sizing:border-box;border:3px solid #E5484D;border-radius:8px;background:rgba(255,201,60,.35)}#iqPv .k{position:absolute;box-sizing:border-box;border-radius:8px;border:3px solid #F59E0B;background:rgba(255,201,60,.25)}#iqPv .k.on{border-color:#14213D;background:rgba(255,201,60,.55)}#iqPv .c{position:absolute;width:22px;height:22px;margin:-11px;border-radius:50%;box-sizing:border-box;border:3px solid;background:rgba(255,255,255,.6)}
#iqPv .w{position:absolute;left:50%;top:12px;transform:translateX(-50%);background:#14213D;color:#fff;border-radius:14px;padding:8px 14px;font-weight:700;font-size:12.5px;line-height:1.35;text-align:center;max-width:86%;box-sizing:border-box;pointer-events:none}
#iqPv .o{background:#fff;padding:9px 10px;display:flex;flex-direction:column;gap:8px;box-shadow:0 -1px 0 #C9D2E3;color:#14213D}#iqPv .o .n{display:flex;align-items:center;gap:7px;font-weight:700;font-size:12px;line-height:1.25}#iqPv .o .n i{flex:none;width:12px;height:12px;border-radius:50%}#iqPv .o .n span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#iqPv .o .r{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}#iqPv .o .r button{flex:none;min-height:40px;padding:0 12px;border-radius:12px;background:#E3E8F2;color:#14213D;font-weight:800;font-size:12.5px}#iqPv .o .r .on{background:#14213D;color:#fff}#iqPv input[type=range]{width:100%;height:28px;margin:0;accent-color:#D92D20}`;
const BLUE = "#1D4ED8", RED = "#D92D20";
const store = { get() { try { return JSON.parse(localStorage.getItem("iqOvl") || "{}"); } catch { return {}; } }, set(k, v) { const o = this.get(); o[k] = v; const K = Object.keys(o); while (K.length > 40) delete o[K.shift()]; try { localStorage.setItem("iqOvl", JSON.stringify(o)); } catch {} } };

export function openView({ m, n, q, docOf, search, fold, esc, all }) {
  const w = document.createElement("div"); w.id = "iqPv"; w.setAttribute("role", "dialog"); w.setAttribute("aria-label", "Strony projektu");
  w.innerHTML = `<style>${CSS}</style><div class="h"><button class="i" data-v="x" aria-label="Zamknij">${ic("M6 6l12 12M18 6L6 18")}</button><div><b></b><small></small></div><button class="i" data-v="o" aria-label="Nałóż drugi rysunek">${ic("M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5")}</button><button class="i" data-v="r" aria-label="Obróć">${ic("M20 11a8 8 0 1 0-2 6M20 4v7h-7")}</button></div>
<div class="t a" role="group" aria-label="Część projektu"></div><div class="t g" role="group" aria-label="Strona"></div>
<div class="s"><div class="l"><canvas></canvas><canvas></canvas><canvas class="b"></canvas><canvas class="b"></canvas></div><span class="w" role="status">Otwieram…</span></div>
<div class="o" hidden><div class="n"><i style="background:${BLUE}"></i><span></span><i style="background:${RED}"></i><span></span></div><input type="range" min="0" max="100" value="80" aria-label="Widoczność czerwonego rysunku"><div class="r"><button data-o="hit">Szukaj kolizji</button><button data-o="pts">Dopasuj 2 punkty</button><button data-o="mv">Przesuń</button><button data-o="pick">Inny rysunek</button><button data-o="off">Zdejmij</button></div><div class="r" data-k hidden><button data-o="kp" aria-label="Poprzednie miejsce">‹</button><button data-o="kn" aria-label="Następne miejsce">›</button><span style="flex:1;align-self:center;font-size:12.5px;font-weight:700;line-height:1.3"></span></div></div>
<div class="f"><button class="i" data-v="p" aria-label="Poprzednia strona">${ic("M15 5l-7 7 7 7")}</button><button class="i" data-v="-" aria-label="Pomniejsz">−</button><button class="i" data-v="0" aria-label="Cała strona">${ic("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5")}</button><button class="i" data-v="+" aria-label="Powiększ">+</button><button class="i" data-v="n" aria-label="Następna strona">${ic("M9 5l7 7-7 7")}</button></div>`;
  document.body.append(w); const $ = (s) => w.querySelector(s), st = $(".s"), la = $(".l"), [c0, c1, b0, b1] = w.querySelectorAll("canvas"), wt = $(".w"), dpr = Math.min(3, window.devicePixelRatio || 1);
  let pg = null, B = { w: 1, h: 1 }, z = 1, x = 0, y = 0, fit = 1, rot = 0, tok = 0, dt = 0, tasks = [], tm = 0, wm = 0, O = null, mode = "", pts = [], K = [], ki = -1;
  const W = () => st.clientWidth, H = () => st.clientHeight, say = (t, ms) => { clearTimeout(wm); wt.textContent = t; wt.style.display = t ? "block" : "none"; if (ms) wm = setTimeout(() => say(""), ms); };

  /* dwa paski: czesc projektu i strony tej czesci; pierwsza czesc to zawsze caly projekt albo wyniki szukania */
  const parts = [{ k: "*", n: "Cały projekt", p: m.pages }]; if (q) parts.unshift({ k: "?", n: "Szukane: " + q, p: search(m, q).pg }); CATS.forEach((c) => { const p = m.pages.filter((r) => r.cats.includes(c.k)); if (p.length) parts.push({ k: c.k, n: c.n.replace(/^(Tabele|Opis): (.)/, (a, b, d) => d.toUpperCase()), p }); });
  let part = q ? parts[0] : parts.find((r) => r.k === m.pages[n - 1].cats[0]) || parts[0];
  const mid = (box) => { const e = box.querySelector(".on"); if (e) box.scrollLeft = e.offsetLeft - (box.clientWidth - e.offsetWidth) / 2; };
  function bars() {
    const a = $(".a"), g = $(".g"); a.replaceChildren(...parts.map((r) => { const b = document.createElement("button"); b.textContent = r.n + " " + r.p.length; b.className = r === part ? "on" : ""; b.setAttribute("aria-pressed", String(r === part)); b.onclick = () => { part = r; const i = r.p.find((p) => p.p === n) || r.p[0]; if (i.p !== n) show(i.p); else bars(); }; return b; }));
    const cnt = {}; part.p.forEach((p) => { const s = short(p); cnt[s] = (cnt[s] || 0) + 1; });
    g.replaceChildren(...part.p.map((p) => { const b = document.createElement("button"), s = short(p); b.textContent = part.k === "*" && p.draw ? p.p + " · " + s : cnt[s] > 1 && p.draw ? s + " (" + p.p + ")" : s; b.className = p.p === n ? "on" : ""; b.setAttribute("aria-pressed", String(p.p === n)); b.setAttribute("aria-label", p.title + ", strona " + p.p); b.onclick = () => p.p !== n && show(p.p); return b; })); mid(a); mid(g);
    const i = part.p.findIndex((p) => p.p === n); $('[data-v="p"]').disabled = i <= 0; $('[data-v="n"]').disabled = i < 0 || i >= part.p.length - 1; $('[data-v="r"]').disabled = !!O; $('[data-v="o"]').disabled = !m.pages[n - 1].draw; $('[data-v="o"]').classList.toggle("on", !!O);
  }
  const place = () => { la.style.transform = `translate(${x}px,${y}px) scale(${z})`; };
  const clamp = () => { const pw = B.w * z, ph = B.h * z; x = pw <= W() ? (W() - pw) / 2 : Math.min(40, Math.max(W() - pw - 40, x)); y = ph <= H() ? (H() - ph) / 2 : Math.min(40, Math.max(H() - ph - 40, y)); };
  const settle = () => { clamp(); place(); clearTimeout(tm); tm = setTimeout(sharp, 160); };
  const zoomAt = (nz, cx, cy) => { nz = Math.max(fit, Math.min(nz, fit * 24)); x = cx - (cx - x) * nz / z; y = cy - (cy - y) * nz / z; z = nz; };
  const cancel = () => { tasks.forEach((t) => t.cancel()); tasks = []; };
  /* strona -> plotno; tr = dodatkowe przesuniecie i skala; kolor = jednobarwne linie do nakladania */
  async function paint(P, cw, ch, scale, r, tr, color) {
    const t = document.createElement("canvas"); t.width = Math.max(1, Math.ceil(cw)); t.height = Math.max(1, Math.ceil(ch)); const g = t.getContext("2d", { willReadFrequently: !!color }); g.fillStyle = "#fff"; g.fillRect(0, 0, t.width, t.height);
    const k = P.render({ canvasContext: g, viewport: P.getViewport({ scale, rotation: (P.rotate + r) % 360 }), transform: tr || undefined }); tasks.push(k); try { await k.promise; } finally { tasks = tasks.filter((j) => j !== k); }
    if (color && color !== "raw") { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "saturation"; g.fillStyle = "#808080"; g.fillRect(0, 0, t.width, t.height); g.globalCompositeOperation = "lighten"; g.fillStyle = color; g.fillRect(0, 0, t.width, t.height); }
    return t;
  }
  const put = (c, t, css) => { c.width = t.width; c.height = t.height; c.getContext("2d").drawImage(t, 0, 0); c.style.cssText = "display:block;" + css; };
  async function sharp() { /* tylko widoczny wycinek, w pelnej ostrosci */
    if (!pg || z * dpr <= c0.width / B.w * 1.05) { c1.style.display = b1.style.display = "none"; return; }
    const my = ++dt; cancel(); const X = Math.max(0, -x / z), Y = Math.max(0, -y / z), ww = Math.min(B.w - X, W() / z), hh = Math.min(B.h - Y, H() / z), s = z * dpr; if (ww <= 0 || hh <= 0) return; const css = `left:${X}px;top:${Y}px;width:${ww}px;height:${hh}px;`;
    try {
      const t = await paint(pg, ww * s, hh * s, s, rot, [1, 0, 0, 1, -X * s, -Y * s], O ? BLUE : ""); if (my !== dt) return; put(c1, t, css);
      if (O && mode !== "mv") { const M = O.M, u = await paint(O.pg, ww * s, hh * s, 1, 0, [M[0] * s, M[1] * s, -M[1] * s, M[0] * s, (M[2] - X) * s, (M[3] - Y) * s], RED); if (my !== dt || !O) return; put(b1, u, css + "opacity:" + O.op); b0.style.visibility = "hidden"; }
    } catch (e) { if (e.name !== "RenderingCancelledException") console.warn("ostrosc", e); }
  }
  const layB = () => { if (!O) return; const M = O.M; b1.style.display = "none"; b0.style.visibility = "visible"; b0.style.opacity = O.op; b0.style.transform = `matrix(${M[0]},${M[1]},${-M[1]},${M[0]},${M[2]},${M[3]})`; };
  async function drawA() { const s = Math.min(1800 / Math.max(B.w, B.h), 3), t = await paint(pg, B.w * s, B.h * s, s, rot, null, O ? BLUE : ""); put(c0, t, `width:${B.w}px;height:${B.h}px`); c1.style.display = "none"; }
  async function show(num, find) {
    const my = ++tok; dt++; cancel(); dropB(); n = num; const p = m.pages[n - 1]; $("b").textContent = p.title; $("small").textContent = [p.no, p.floor, "strona " + n + " z " + m.n].filter(Boolean).join(" · "); bars(); say("Otwieram…"); w.querySelectorAll(".m").forEach((e) => e.remove());
    try {
      const d = await docOf(m.id), P = await d.getPage(n); if (my !== tok || !w.isConnected) return; pg = P; const vp = P.getViewport({ scale: 1, rotation: (P.rotate + rot) % 360 }); B = { w: vp.width, h: vp.height }; fit = Math.min((W() - 12) / B.w, (H() - 12) / B.h); z = fit; clamp(); la.style.width = B.w + "px"; la.style.height = B.h + "px"; c0.style.display = c1.style.display = "none"; place();
      await drawA(); if (my !== tok) return; say("");
      if (find) { const f = fold(find), re = new RegExp("(^|[^a-z0-9])" + esc(f) + (/\d$/.test(f) ? "(?![0-9a-z])" : "")), hit = (await P.getTextContent()).items.filter((it) => re.test(fold(it.str))).slice(0, 40).map((it) => { /* napis bywa obrocony: cztery rogi wzdluz jego wlasnych osi */
          const t = it.transform, u = Math.hypot(t[0], t[1]) || 1, v = Math.hypot(t[2], t[3]) || 1, h = it.height || v, C = [[0, 0], [it.width, 0], [0, h], [it.width, h]].map(([a, b]) => vp.convertToViewportPoint(t[4] + a * t[0] / u + b * t[2] / v, t[5] + a * t[1] / u + b * t[3] / v)), X = C.map((c) => c[0]), Y = C.map((c) => c[1]);
          return { x: Math.min(...X), y: Math.min(...Y), w: Math.max(8, Math.max(...X) - Math.min(...X)), h: Math.max(8, Math.max(...Y) - Math.min(...Y)) }; });
        if (my !== tok) return; hit.forEach((r) => box("m", r, 7)); if (hit[0] && p.draw) goTo(hit[0], Math.max(fit * 1.5, Math.min(fit * 5, 2.2))); }
      settle();
    } catch (e) { if (my !== tok || e.name === "RenderingCancelledException") return; console.warn("strona", e); say("Nie udało się otworzyć strony."); }
  }
  const box = (cls, r, pad) => { const e = document.createElement("i"); e.className = cls; e.style.cssText = `left:${r.x - pad}px;top:${r.y - pad}px;width:${r.w + 2 * pad}px;height:${r.h + 2 * pad}px`; la.append(e); return e; };
  const goTo = (r, nz) => { z = nz; x = W() / 2 - (r.x + r.w / 2) * z; y = H() / 2 - (r.y + r.h / 2) * z; };

  /* ---- nakladanie ---- */
  const key = () => m.id + ":" + n + "|" + O.m.id + ":" + O.n;
  const noHits = () => { K = []; ki = -1; w.querySelectorAll(".k,.c").forEach((e) => e.remove()); $("[data-k]").hidden = true; };
  function dropB() { if (!O) return; O = null; mode = ""; pts = []; noHits(); b0.style.display = b1.style.display = "none"; $(".o").hidden = true; }
  const words = async (P) => { const vp = P.getViewport({ scale: 1 }); return (await P.getTextContent()).items.filter((i) => i.str.trim()).map((i) => { const [a, b] = vp.convertToViewportPoint(i.transform[4], i.transform[5]); return { s: i.str, x: a, y: b }; }); };
  function choose() {
    const me = m.pages[n - 1], S = window.IQ.L.sheet("Nałóż drugi rysunek", "Czerwony na niebieskim: " + short(me), null); let any = false;
    all().slice().sort((a, b) => (b === m) - (a === m)).forEach((pr) => {
      const D = pr.pages.filter((p) => p.draw && !(pr === m && p.p === n)).map((p) => ({ p, s: (p.floor && p.floor === me.floor ? 2 : 0) + (p.bld && p.bld === me.bld ? 2 : 0) + (p.cats[0] === "rzut" ? 1 : 0) })).sort((a, b) => b.s - a.s || a.p.p - b.p.p); if (!D.length) return; any = true;
      const h = document.createElement("div"); h.style.cssText = "font-size:13px;font-weight:800;color:#4A5568;margin-top:4px"; h.textContent = pr === m ? "Ten projekt" : pr.name; S.b.append(h);
      D.forEach(({ p, s }) => { const b = document.createElement("button"); b.style.cssText = `border:1px solid #C9D2E3;border-radius:14px;background:${s >= 4 ? "#EEF3FF" : "#fff"};color:#14213D;padding:8px;display:flex;align-items:center;gap:10px;text-align:left;font:700 13px/1.3 ${F};cursor:pointer`; const i = document.createElement("span"); i.style.cssText = "flex:none;width:74px;height:52px;border-radius:8px;background:#fff center/contain no-repeat;border:1px solid #E3E8F2"; if (pr.th[p.p]) i.style.backgroundImage = `url('${pr.th[p.p]}')`; const t = document.createElement("span"); t.textContent = p.title + (s >= 4 ? " · to samo piętro" : ""); b.append(i, t); b.onclick = () => { S.close(true); lay(pr, p.p); }; S.b.append(b); });
    });
    const t = document.createElement("div"); t.style.cssText = "font-size:12.5px;font-weight:600;color:#4A5568;line-height:1.4"; t.textContent = any ? "Aby porównać z inną branżą, np. wentylacją, wczytaj jej projekt w „Projekty”. Pojawi się na tej liście." : "Brak drugiego rysunku. Wczytaj kolejny projekt w „Projekty”."; S.b.append(t);
  }
  async function lay(pr, num) {
    const my = tok; dropB(); if (rot) { rot = 0; await show(n); } say("Nakładam…");
    try {
      const P = await (await docOf(pr.id)).getPage(num); if (!w.isConnected) return; const v = P.getViewport({ scale: 1 }); O = { m: pr, n: num, pg: P, w: v.width, h: v.height, M: [1, 0, 0, 0], op: $(".o input").value / 100 };
      const sv = store.get()[key()], A = await words(pg), T = await words(P), au = sv ? null : autoFit(A, T, Math.max(B.w, B.h)); let msg = "";
      if (sv) { O.M = sv; msg = "Ustawienie zapamiętane z poprzedniego razu."; } else if (au) { O.M = au.M; msg = "Dopasowano automatycznie po " + au.n + " wspólnych oznaczeniach."; }
      else if (Math.abs(O.w - B.w) < 3 && Math.abs(O.h - B.h) < 3) msg = "Ten sam format arkusza, nałożono 1:1. Sprawdź, czy ściany się pokrywają."; else { const s = Math.min(B.w / O.w, B.h / O.h); O.M = [s, 0, (B.w - O.w * s) / 2, (B.h - O.h * s) / 2]; msg = "Nie udało się dopasować automatycznie. Użyj „Dopasuj 2 punkty”."; }
      dt++; cancel(); await drawA(); const s = Math.min(1800 / Math.max(O.w, O.h), 3), t = await paint(P, O.w * s, O.h * s, s, 0, null, RED); if (!O || !w.isConnected) return; put(b0, t, `width:${O.w}px;height:${O.h}px`); layB();
      const N = w.querySelectorAll(".o .n span"); N[0].textContent = short(m.pages[n - 1]); N[1].textContent = (pr === m ? "" : pr.name + ": ") + short(pr.pages[num - 1]); $(".o").hidden = false; const k = z / fit; fit = Math.min((W() - 12) / B.w, (H() - 12) / B.h); z = fit * k; bars(); settle(); say(msg, 5000);
    } catch (e) { console.warn("nakladanie", e); dropB(); say("Nie udało się nałożyć rysunku.", 4000); if (my === tok) show(n); }
  }
  const keepM = () => { store.set(key(), O.M.map((v) => +v.toFixed(6))); noHits(); layB(); settle(); };
  const STEP = ["Punkt 1: dotknij narożnika na niebieskim rysunku", "Punkt 1: dotknij tego samego miejsca na czerwonym", "Punkt 2: dotknij innego, odległego narożnika na niebieskim", "Punkt 2: dotknij tego samego miejsca na czerwonym"];
  const step = () => { const r = pts.length % 2; b0.style.visibility = "visible"; b1.style.display = "none"; b0.style.opacity = r ? 1 : 0.08; c0.style.opacity = c1.style.opacity = r ? 0.12 : 1; say(STEP[pts.length]); };
  const endPts = () => { mode = ""; pts = []; c0.style.opacity = c1.style.opacity = 1; w.querySelectorAll(".c").forEach((e) => e.remove()); modeBtn(); };
  const modeBtn = () => { w.querySelector('[data-o="mv"]').classList.toggle("on", mode === "mv"); w.querySelector('[data-o="pts"]').classList.toggle("on", mode === "pts"); };
  function tapPt(px, py) {
    const a = [(px - x) / z, (py - y) / z], r = pts.length % 2, d = document.createElement("i"); d.className = "c"; d.style.cssText = `left:${a[0]}px;top:${a[1]}px;color:${r ? RED : BLUE};transform:scale(${1 / z})`; la.append(d); pts.push(r ? ap(inv(O.M), a[0], a[1]) : a);
    if (pts.length < 4) return step(); const M = from2(pts[1], pts[0], pts[3], pts[2]); endPts(); if (!M) { layB(); settle(); return say("Punkty są za blisko siebie. Spróbuj jeszcze raz.", 4000); } O.M = M; keepM(); say("Dopasowano. Sprawdź, czy ściany się pokrywają.", 4000);
  }
  async function find() {
    noHits(); say("Szukam miejsc, gdzie linie się krzyżują…"); dt++; cancel(); clearTimeout(tm); await new Promise((r) => setTimeout(r, 30));
    try {
      const s = Math.min(2000 / Math.max(B.w, B.h), 2), cw = Math.ceil(B.w * s), ch = Math.ceil(B.h * s), M = O.M, a = await paint(pg, cw, ch, s, 0, null, "raw"), b = await paint(O.pg, cw, ch, 1, 0, [M[0] * s, M[1] * s, -M[1] * s, M[0] * s, M[2] * s, M[3] * s], "raw"); if (!O) return;
      const px = (t) => mask(t.getContext("2d").getImageData(0, 0, cw, ch).data, cw, ch), ma = px(a), mb = px(b); let txt;
      if (ma.n < 300 || mb.n < 300) txt = "Jeden z rysunków nie ma kolorowych linii, więc nie odróżnię instalacji od ścian. Porównaj je wzrokowo.";
      else { K = hits(ma.m, mb.m, cw, ch).slice(0, 80).map((r) => ({ x: r.x / s, y: r.y / s, w: r.w / s, h: r.h / s })); K.forEach((r) => (r.e = box("k", r, 6 / s))); txt = K.length ? "" : "Nie widać miejsc, gdzie kolorowe linie się krzyżują."; }
      const R = $("[data-k]"); R.hidden = false; R.querySelectorAll("button").forEach((e) => (e.hidden = !K.length)); R.querySelector("span").textContent = txt; say(""); if (K.length) jump(0); else settle();
    } catch (e) { if (e.name !== "RenderingCancelledException") { console.warn("kolizje", e); say("Nie udało się porównać rysunków.", 4000); } }
  }
  const jump = (i) => { if (!K.length) return; ki = (i + K.length) % K.length; K.forEach((r, j) => r.e.classList.toggle("on", j === ki)); $("[data-k] span").textContent = "Miejsce " + (ki + 1) + " z " + K.length + (K.length === 80 ? "+" : "") + " do sprawdzenia. Rysunek nie mówi, na jakiej wysokości idą trasy."; goTo(K[ki], Math.max(fit * 4, Math.min(fit * 7, 2))); layB(); settle(); };

  /* ---- dotyk ---- */
  const T = new Map(); let bs = null, last = 0, mv = 0;
  const at = (e) => { const r = st.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const start = () => { const a = [...T.values()]; bs = a.length > 1 ? { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), z, cx: (a[0].x + a[1].x) / 2, cy: (a[0].y + a[1].y) / 2 } : a.length ? { ...a[0] } : null; };
  st.addEventListener("pointerdown", (e) => { try { st.setPointerCapture(e.pointerId); } catch {} T.set(e.pointerId, at(e)); if (T.size === 1) mv = 0; start(); });
  st.addEventListener("pointermove", (e) => {
    if (!T.has(e.pointerId) || !bs) return; T.set(e.pointerId, at(e)); const a = [...T.values()];
    if (a.length > 1 && bs.d) { const cx = (a[0].x + a[1].x) / 2, cy = (a[0].y + a[1].y) / 2; x += cx - bs.cx; y += cy - bs.cy; bs.cx = cx; bs.cy = cy; zoomAt(bs.z * Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) / bs.d, cx, cy); mv = 99; }
    else if (a.length === 1) { const dx = a[0].x - bs.x, dy = a[0].y - bs.y; mv += Math.abs(dx) + Math.abs(dy); if (mode === "mv" && O) { O.M = [O.M[0], O.M[1], O.M[2] + dx / z, O.M[3] + dy / z]; layB(); } else { x += dx; y += dy; } bs = { ...a[0] }; } place();
  });
  const end = (e) => { if (!T.delete(e.pointerId)) return; if (!T.size && mv < 8 && e.type === "pointerup") { const t = Date.now(), p = at(e); if (mode === "pts") { tapPt(p.x, p.y); start(); return; } if (t - last < 320) { zoomAt(z > fit * 1.6 ? fit : fit * 4, p.x, p.y); last = 0; } else last = t; } else if (!T.size && mode === "mv" && O && mv >= 8) keepM(); start(); settle(); };
  st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end); st.addEventListener("wheel", (e) => { e.preventDefault(); const p = at(e); zoomAt(z * (e.deltaY < 0 ? 1.2 : 1 / 1.2), p.x, p.y); settle(); }, { passive: false });
  let shut = false; const close = (h) => { if (shut) return; shut = true; tok++; dt++; cancel(); clearTimeout(tm); clearTimeout(wm); w.remove(); window.removeEventListener("popstate", pop); window.removeEventListener("resize", rs); if (!h && history.state && history.state.iqPv) history.back(); }, pop = () => close(true), rs = () => { if (pg) { const k = z / fit; fit = Math.min((W() - 12) / B.w, (H() - 12) / B.h); z = fit * k; settle(); } };
  $(".o input").addEventListener("input", (e) => { if (!O) return; O.op = e.target.value / 100; b0.style.opacity = b1.style.opacity = O.op; });
  w.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const a = b.dataset.v, o = b.dataset.o, i = part.p.findIndex((p) => p.p === n);
    if (a === "x") close(); else if (a === "p" && i > 0) show(part.p[i - 1].p); else if (a === "n" && i < part.p.length - 1) show(part.p[i + 1].p); else if (a === "r") { rot = (rot + 90) % 360; show(n); } else if (a === "0") { z = fit; settle(); } else if (a === "+" || a === "-") { zoomAt(z * (a === "+" ? 1.6 : 1 / 1.6), W() / 2, H() / 2); settle(); }
    else if (a === "o") { if (O) { dropB(); show(n); } else choose(); }
    if (!o || !O) return; if (mode === "pts" && o !== "pts") { endPts(); layB(); say(""); }
    if (o === "off") { dropB(); show(n); } else if (o === "pick") choose(); else if (o === "hit") { mode = ""; modeBtn(); find(); } else if (o === "kp") jump(ki - 1); else if (o === "kn") jump(ki + 1);
    else if (o === "mv") { mode = mode === "mv" ? "" : "mv"; modeBtn(); layB(); say(mode ? "Jednym palcem przesuwasz czerwony rysunek, dwoma cały widok." : "", 4000); if (!mode) settle(); }
    else if (o === "pts") { if (mode === "pts") { endPts(); layB(); say(""); settle(); } else { noHits(); mode = "pts"; pts = []; modeBtn(); dt++; cancel(); clearTimeout(tm); step(); } }
  });
  history.pushState({ iqPv: 1 }, ""); window.addEventListener("popstate", pop); window.addEventListener("resize", rs); show(n, q);
}

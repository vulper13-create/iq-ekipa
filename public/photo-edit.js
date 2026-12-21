// Edytor zdjec: po zrobieniu zdjecia do zgloszenia albo pinezki mozna je przyciac, obrocic i po nim rysowac.
const COLORS = ["#E5484D", "#FFC93C", "#2F6FED", "#FFFFFF", "#14213D"];
const F = "'Plus Jakarta Sans',sans-serif";
const svg = (d) => '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
const TOOLS = [
  ["pen", "Rysuj", '<path d="M3 17c3-8 6-9 7-6s-2 7 1 7 4-7 10-9"/>'],
  ["arrow", "Strzałka", '<path d="M5 19L19 5M10 5h9v9"/>'],
  ["oval", "Kółko", '<circle cx="12" cy="12" r="8"/>'],
  ["rect", "Kwadrat", '<rect x="4" y="5" width="16" height="14" rx="1"/>'],
  ["text", "Tekst", '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>'],
  ["crop", "Przytnij", '<path d="M7 2v15h15M2 7h15v15"/>']
];
const CSS = `#iqEd{position:fixed;left:0;right:0;top:0;height:100%;z-index:99990;background:#0B1220;color:#fff;display:flex;flex-direction:column;font:700 13px ${F};user-select:none;-webkit-user-select:none}
#iqEd *{box-sizing:border-box}#iqEd [hidden]{display:none!important}
#iqEd button{border:0;font:800 14px ${F};color:#fff;background:rgba(255,255,255,.12);border-radius:14px;min-height:46px;padding:0 14px;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;touch-action:manipulation}
#iqEd button:disabled{opacity:.35}
#iqEd .hd{display:flex;gap:8px;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 12px 8px}#iqEd .sp{flex:1}
#iqEd button.y{background:#FFC93C;color:#14213D}
#iqEd .st{flex:1;min-height:0;position:relative;overflow:hidden;touch-action:none}
#iqEd canvas{position:absolute;touch-action:none}
#iqEd .edb{display:flex;gap:8px;align-items:center;padding:8px 12px;min-height:62px}
#iqEd .edb input{flex:1;min-width:0;height:46px;border:0;border-radius:14px;padding:0 14px;font:700 16px ${F};color:#14213D;background:#fff;user-select:text;-webkit-user-select:text}
#iqEd .cl{width:36px;height:36px;min-height:36px;padding:0;border-radius:50%;border:3px solid rgba(255,255,255,.35)}#iqEd .cl.on{box-shadow:0 0 0 3px #0B1220,0 0 0 6px #fff}
#iqEd .tl{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:4px 10px calc(12px + env(safe-area-inset-bottom))}
#iqEd .tl button{flex-direction:column;gap:3px;min-height:56px;padding:0;font-size:11px}#iqEd .tl .on{background:#FFC93C;color:#14213D}`;

const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const loadImg = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onerror = rej; r.onload = () => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = r.result; }; r.readAsDataURL(file); });

function drawOp(x, o) {
  x.save(); x.strokeStyle = x.fillStyle = o.c; x.lineWidth = o.w; x.lineCap = x.lineJoin = "round";
  const [a, b] = [o.p[0], o.p[o.p.length - 1]];
  x.beginPath();
  if (o.t === "pen") {
    if (o.p.length < 3) { x.arc(a[0], a[1], o.w / 2, 0, 7); x.fill(); }
    else { x.moveTo(a[0], a[1]); for (let i = 1; i < o.p.length - 1; i++) { const q = o.p[i], n = o.p[i + 1]; x.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2); } x.lineTo(b[0], b[1]); x.stroke(); }
  } else if (o.t === "rect") x.strokeRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
  else if (o.t === "oval") { x.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, Math.PI * 2); x.stroke(); }
  else if (o.t === "arrow") {
    const g = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.min(o.w * 5, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.6);
    x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]);
    for (const s of [-1, 1]) { x.moveTo(b[0], b[1]); x.lineTo(b[0] - l * Math.cos(g + s * 0.5), b[1] - l * Math.sin(g + s * 0.5)); }
    x.stroke();
  } else if (o.t === "text") {
    x.font = "800 " + o.fs + "px " + F; x.textBaseline = "middle"; x.lineWidth = o.fs * 0.2;
    x.strokeStyle = o.c === "#14213D" ? "#FFFFFF" : "#14213D"; x.strokeText(o.s, a[0], a[1]); x.fillText(o.s, a[0], a[1]);
  }
  x.restore();
}
const shift = (o, dx, dy) => Object.assign({}, o, { p: o.p.map((q) => [q[0] + dx, q[1] + dy]) });

// Zwraca nowy plik, ten sam plik (bez zmian) albo null (odrzucone).
export async function editPhoto(file) {
  let im; try { im = await loadImg(file); } catch { return file; }
  const k = Math.min(1, 1600 / Math.max(im.width, im.height)), first = canvas(im.width * k, im.height * k);
  first.getContext("2d").drawImage(im, 0, 0, first.width, first.height);
  return new Promise((done) => {
    let S = { base: first, ops: [] }, hist = [], tool = "pen", col = COLORS[0], size = 1, live = null, crop = null, drag = null, txt = null, pid = null, V = { s: 1, x: 0, y: 0 }, ask = false, closed = false;
    const w = document.createElement("div"); w.id = "iqEd"; w.setAttribute("role", "dialog"); w.setAttribute("aria-label", "Edycja zdjęcia");
    w.innerHTML = "<style>" + CSS + "</style>" +
      '<div class="hd"><button data-e="x">Odrzuć</button><span class="sp"></span><button data-e="undo" aria-label="Cofnij">' + svg('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>') + '</button><button data-e="rot" aria-label="Obróć">' + svg('<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>') + '</button><button data-e="ok" class="y">Gotowe</button></div>' +
      '<div class="edb" data-b="text" hidden><input type="text" maxlength="60" placeholder="Wpisz tekst" aria-label="Tekst na zdjęciu" enterkeyhint="done"><button data-e="tok" class="y">Dodaj</button></div>' +
      '<div class="st"><canvas></canvas></div>' +
      '<div class="edb" data-b="col">' + COLORS.map((c, i) => '<button class="cl" data-c="' + c + '" aria-label="Kolor: ' + ["czerwony", "żółty", "niebieski", "biały", "granatowy"][i] + '" style="background:' + c + '"></button>').join("") + '<span class="sp"></span><button data-e="size"></button></div>' +
      '<div class="edb" data-b="crop" hidden><button data-e="cx" style="flex:1">Anuluj</button><button data-e="cok" class="y" style="flex:1">Przytnij</button></div>' +
      '<div class="edb" data-b="ask" hidden><span style="flex:1">Odrzucić zdjęcie razem ze zmianami?</span><button data-e="no">Nie</button><button data-e="yes" style="background:#E5484D">Odrzuć</button></div>' +
      '<div class="tl">' + TOOLS.map((t) => '<button data-t="' + t[0] + '">' + svg(t[2]) + t[1] + "</button>").join("") + "</div>";
    document.body.appendChild(w);
    const $ = (q) => w.querySelector(q), st = $(".st"), cv = $("canvas"), inp = $("input"), X = cv.getContext("2d");
    const unit = () => Math.max(S.base.width, S.base.height) / 100;
    const lw = () => unit() * [0.5, 0.9, 1.6][size], fs = () => unit() * [3.6, 5, 7.5][size];
    const push = (n) => { hist.push(S); S = n; };

    function paint() {
      const d = Math.min(3, window.devicePixelRatio || 1);
      X.setTransform(d, 0, 0, d, 0, 0); X.clearRect(0, 0, cv.width, cv.height);
      X.translate(V.x, V.y); X.scale(V.s, V.s);
      X.save(); X.beginPath(); X.rect(0, 0, S.base.width, S.base.height); X.clip();
      X.drawImage(S.base, 0, 0); S.ops.forEach((o) => drawOp(X, o)); if (live) drawOp(X, live); X.restore();
      if (crop) {
        const c = crop, u = 1 / V.s;
        X.fillStyle = "rgba(11,18,32,.65)"; X.beginPath(); X.rect(0, 0, S.base.width, S.base.height); X.rect(c.x, c.y, c.w, c.h); X.fill("evenodd");
        X.strokeStyle = "#fff"; X.lineWidth = 2 * u; X.strokeRect(c.x, c.y, c.w, c.h);
        X.fillStyle = "#FFC93C"; for (const hx of [0, 1]) for (const hy of [0, 1]) { X.beginPath(); X.arc(c.x + c.w * hx, c.y + c.h * hy, 11 * u, 0, 7); X.fill(); }
      }
    }
    function layout() {
      const vv = window.visualViewport; if (vv) { w.style.height = vv.height + "px"; w.style.top = vv.offsetTop + "px"; }
      const W = st.clientWidth, H = st.clientHeight, d = Math.min(3, window.devicePixelRatio || 1), m = 16;
      cv.width = W * d; cv.height = H * d; cv.style.cssText = "left:0;top:0;width:" + W + "px;height:" + H + "px";
      V.s = Math.max(0.01, Math.min((W - 2 * m) / S.base.width, (H - 2 * m) / S.base.height)); V.x = (W - S.base.width * V.s) / 2; V.y = (H - S.base.height * V.s) / 2;
      paint();
    }
    function ui() {
      w.querySelectorAll("[data-t]").forEach((b) => b.classList.toggle("on", b.dataset.t === tool));
      w.querySelectorAll("[data-c]").forEach((b) => b.classList.toggle("on", b.dataset.c === col));
      $('[data-e="size"]').textContent = ["Cienko", "Średnio", "Grubo"][size];
      $('[data-e="undo"]').disabled = !hist.length || !!crop; $('[data-e="rot"]').disabled = $('[data-e="ok"]').disabled = !!crop;
      $('[data-b="text"]').hidden = !txt; $('[data-b="ask"]').hidden = !ask;
      $('[data-b="crop"]').hidden = ask || !crop; $('[data-b="col"]').hidden = ask || !!crop;
      $('[data-e="tok"]').textContent = txt && txt.i >= 0 ? "Zmień" : "Dodaj";
      layout();
    }
    function commitText() {
      if (!txt) return; const t = txt, s = inp.value.trim(); txt = null; inp.blur();
      const ops = S.ops.slice();
      if (t.i >= 0) { if (s === ops[t.i].s) return; if (s) ops[t.i] = Object.assign({}, ops[t.i], { s }); else ops.splice(t.i, 1); }
      else { if (!s) return; let f = fs(); X.save(); X.font = "800 " + f + "px " + F; const mw = X.measureText(s).width, W = S.base.width; X.restore(); if (mw > W * 0.94) f *= (W * 0.94) / mw; const tw = Math.min(mw, W * 0.94); ops.push({ t: "text", s, c: col, fs: f, w: 1, p: [[Math.max(W * 0.02, Math.min(t.p[0], W * 0.98 - tw)), Math.max(f * 0.7, Math.min(t.p[1], S.base.height - f * 0.7))]] }); }
      push({ base: S.base, ops });
    }
    const flat = (b, ops) => { const c = canvas(b.width, b.height), x = c.getContext("2d"); x.drawImage(b, 0, 0); ops.forEach((o) => drawOp(x, o)); return c; };
    const at = (e) => { const r = st.getBoundingClientRect(); return [(e.clientX - r.left - V.x) / V.s, (e.clientY - r.top - V.y) / V.s]; };
    const hitText = (p) => { for (let i = S.ops.length - 1; i >= 0; i--) { const o = S.ops[i]; if (o.t !== "text") continue; X.save(); X.font = "800 " + o.fs + "px " + F; const tw = X.measureText(o.s).width; X.restore(); const pad = 10 / V.s; if (p[0] > o.p[0][0] - pad && p[0] < o.p[0][0] + tw + pad && Math.abs(p[1] - o.p[0][1]) < o.fs * 0.6 + pad) return i; } return -1; };

    st.addEventListener("pointerdown", (e) => {
      if (pid !== null || ask) return; e.preventDefault();
      if (txt) { commitText(); ui(); return; }
      pid = e.pointerId; try { st.setPointerCapture(pid); } catch {}
      const p = at(e);
      if (crop) {
        const r = 34 / V.s, c = crop, dl = Math.abs(p[0] - c.x), dr = Math.abs(p[0] - c.x - c.w), dt = Math.abs(p[1] - c.y), db = Math.abs(p[1] - c.y - c.h);
        const inX = p[0] > c.x - r && p[0] < c.x + c.w + r, inY = p[1] > c.y - r && p[1] < c.y + c.h + r;
        drag = { k: "crop", p, c: Object.assign({}, c), h: inY && Math.min(dl, dr) < r ? (dl <= dr ? -1 : 1) : 0, v: inX && Math.min(dt, db) < r ? (dt <= db ? -1 : 1) : 0 };
      } else if (tool === "text") { const i = hitText(p); drag = { k: "text", p, i, S, moved: false }; }
      else { drag = { k: "op" }; live = { t: tool, c: col, w: lw(), p: tool === "pen" ? [p] : [p, p] }; paint(); }
    });
    st.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pid || !drag) return; const p = at(e), dx = p[0] - (drag.p ? drag.p[0] : 0), dy = p[1] - (drag.p ? drag.p[1] : 0), W = S.base.width, H = S.base.height;
      if (drag.k === "op") {
        if (live.t === "pen") { const q = live.p[live.p.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) * V.s > 2) live.p.push(p); } else live.p[1] = p;
      } else if (drag.k === "crop") {
        const c = drag.c, mn = Math.min(W, H, 50 / V.s); let l = c.x, t = c.y, r = c.x + c.w, b = c.y + c.h;
        if (!drag.h && !drag.v) { const mx = Math.max(-l, Math.min(dx, W - r)), my = Math.max(-t, Math.min(dy, H - b)); l += mx; r += mx; t += my; b += my; }
        else { if (drag.h < 0) l = Math.max(0, Math.min(l + dx, r - mn)); if (drag.h > 0) r = Math.min(W, Math.max(r + dx, l + mn)); if (drag.v < 0) t = Math.max(0, Math.min(t + dy, b - mn)); if (drag.v > 0) b = Math.min(H, Math.max(b + dy, t + mn)); }
        crop = { x: l, y: t, w: r - l, h: b - t };
      } else if (drag.i >= 0 && (drag.moved || Math.hypot(dx, dy) * V.s > 6)) {
        drag.moved = true; const ops = drag.S.ops.slice(); ops[drag.i] = shift(ops[drag.i], dx, dy); S = { base: S.base, ops };
      }
      paint();
    });
    const up = (e) => {
      if (e.pointerId !== pid) return; pid = null; const d = drag; drag = null; if (!d) return;
      if (d.k === "op") {
        const o = live, a = o.p[0], b = o.p[o.p.length - 1]; live = null;
        if (e.type !== "pointercancel" && (o.t === "pen" || Math.hypot(b[0] - a[0], b[1] - a[1]) * V.s > 8)) push({ base: S.base, ops: S.ops.concat([o]) });
        ui();
      } else if (d.k === "text") {
        if (d.moved) { hist.push(d.S); ui(); }
        else if (e.type !== "pointercancel") { txt = { i: d.i, p: d.p }; inp.value = d.i >= 0 ? S.ops[d.i].s : ""; ui(); inp.focus(); }
      }
    };
    st.addEventListener("pointerup", up); st.addEventListener("pointercancel", up);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); commitText(); ui(); } });

    function close(result) {
      if (closed) return; closed = true;
      window.removeEventListener("popstate", onPop); window.removeEventListener("resize", layout); if (window.visualViewport) { window.visualViewport.removeEventListener("resize", layout); window.visualViewport.removeEventListener("scroll", layout); }
      w.remove(); if (history.state && history.state.iqEd) history.back();
      done(result);
    }
    const reject = () => { if (hist.length || txt) { txt = null; crop = null; if (tool === "crop") tool = "pen"; ask = true; ui(); } else close(null); };
    /* przycisk Wstecz w telefonie: wychodzi z edytora, a nie z ekranu pod spodem */
    const onPop = () => { if (history.state && history.state.iqEd) return; if (ask || !(hist.length || txt)) return close(null); history.pushState({ iqEd: 1 }, ""); reject(); };

    w.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; const a = b.dataset.e;
      if (ask && a !== "no" && a !== "yes") return;
      if (a !== "tok" && a !== "x" && txt && !b.dataset.c && a !== "size") commitText();
      if (b.dataset.c) col = b.dataset.c;
      else if (b.dataset.t) { tool = b.dataset.t; crop = tool === "crop" ? { x: S.base.width * 0.06, y: S.base.height * 0.06, w: S.base.width * 0.88, h: S.base.height * 0.88 } : null; }
      else if (a === "size") size = (size + 1) % 3;
      else if (a === "tok") commitText();
      else if (a === "undo") { if (hist.length) S = hist.pop(); }
      else if (a === "rot") { const f = flat(S.base, S.ops), c = canvas(f.height, f.width), x = c.getContext("2d"); x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(f, 0, 0); push({ base: c, ops: [] }); }
      else if (a === "cx") { crop = null; tool = "pen"; }
      else if (a === "cok") { const r = crop, c = canvas(r.w, r.h); c.getContext("2d").drawImage(S.base, -r.x, -r.y); push({ base: c, ops: S.ops.map((o) => shift(o, -r.x, -r.y)) }); crop = null; tool = "pen"; }
      else if (a === "x") return reject();
      else if (a === "no") ask = false;
      else if (a === "yes") return close(null);
      else if (a === "ok") {
        if (!hist.length) return close(file);
        b.disabled = true;
        flat(S.base, S.ops).toBlob((bl) => close(bl ? new File([bl], (file.name || "zdjecie").replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file), "image/jpeg", 0.9);
        return;
      }
      ui();
    });
    window.addEventListener("resize", layout); if (window.visualViewport) { window.visualViewport.addEventListener("resize", layout); window.visualViewport.addEventListener("scroll", layout); }
    history.pushState({ iqEd: 1 }, ""); window.addEventListener("popstate", onPop);
    ui();
  });
}

/* Zgloszenia (usterka, problem, material, pytanie, inne) i pinezki na planie */
const passed = new WeakSet();
const wants = (t) => /^(Zglos|Projekt)/.test(location.hash.slice(1)) && /^(Dodaj zdjęcie|Zdjęcie miernika)$/.test(t.getAttribute("aria-label") || "");
window.addEventListener("change", async (e) => {
  const t = e.target; if (!t || t.type !== "file" || !t.files || !t.files[0]) return;
  if (passed.has(e) || !wants(t) || !/^image\//.test(t.files[0].type)) return;
  e.stopImmediatePropagation();
  const file = t.files[0], label = t.getAttribute("aria-label"), all = () => [...document.querySelectorAll("#frame input[type=file]")].filter((i) => i.getAttribute("aria-label") === label), n = all().indexOf(t);
  const out = await editPhoto(file);
  /* ekran mogl sie w miedzyczasie odswiezyc: oddaj zdjecie do aktualnego pola */
  const i = t.isConnected ? t : all()[n] || t;
  if (!out) { t.value = ""; return; }
  try { const d = new DataTransfer(); d.items.add(out); i.files = d.files; } catch {}
  const ev = new Event("change", { bubbles: true }); passed.add(ev); i.dispatchEvent(ev);
}, true);

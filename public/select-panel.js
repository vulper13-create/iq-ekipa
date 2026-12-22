// Pola wyboru: zamiast systemowej listy bialy panel z pigulkami przy polu, taki sam jak filtry w Historii budowy.
// Otwiera sie pod polem, a gdy brakuje miejsca nad dolnym menu: nad polem.
const F = "'Plus Jakarta Sans',sans-serif";
const css = document.createElement("style");
css.textContent = `#proto select{pointer-events:none;text-overflow:ellipsis;-webkit-appearance:none!important;appearance:none!important;border:1px solid #C9D2E3!important;border-radius:12px!important;padding:0 20px 0 9px!important;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='7'%3E%3Cpath d='M0 0h8L4 7z' fill='%2314213D'/%3E%3C/svg%3E") no-repeat right 8px center!important}
#iqSel{position:fixed;inset:0;z-index:99980}
#iqSel .pn{position:absolute;box-sizing:border-box;background:#fff;border-radius:16px;box-shadow:0 8px 24px rgba(20,33,61,.3);padding:10px;display:flex;flex-wrap:wrap;gap:6px;overflow-y:auto;overscroll-behavior:contain}
#iqSel .gr{flex:0 0 100%;padding:4px 2px 0;font:800 12px ${F};color:#6B7690}
#iqSel button{border:2px solid #C9D2E3;background:#fff;color:#14213D;border-radius:99px;padding:6px 12px;min-height:38px;max-width:100%;font:700 13px/1.2 ${F};text-align:left;cursor:pointer}
#iqSel button[aria-selected=true]{background:#14213D;color:#fff}
#iqSel button:focus-visible{outline:2px solid #2F6FED;outline-offset:1px}
#iqSel button:disabled{opacity:.4}`;
document.head.appendChild(css);

let box = null;
const close = () => { if (box) { box.remove(); box = null; } };
const same = (s) => [...document.querySelectorAll("#proto select")].filter((x) => x.getAttribute("aria-label") === s.getAttribute("aria-label"));

/* uklada pigulki w jak najmniejszej liczbie rzedow; kolejnosc zmienia tylko wtedy, gdy to oszczedza rzad */
function pack(ls) {
  if (ls.querySelector(".gr")) return;
  const cs = getComputedStyle(ls), W = ls.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), G = 6, B = [...ls.children].map((b) => ({ b, w: b.getBoundingClientRect().width / (ls.getBoundingClientRect().width / ls.offsetWidth || 1) + 0.5 }));
  const fill = (L) => { const R = []; L.forEach((x) => { const r = R.find((q) => q.w + G + x.w <= W); if (r) { r.w += G + x.w; r.i.push(x); } else R.push({ w: x.w, i: [x] }); }); return R; };
  let now = 1, w = 0; B.forEach((x) => { if (w && w + G + x.w > W) { now++; w = x.w; } else w += (w ? G : 0) + x.w; });
  const R = fill([...B].sort((a, b) => b.w - a.w)); if (R.length >= now) return;
  const at = (x) => B.indexOf(x); R.forEach((r) => r.i.sort((a, b) => at(a) - at(b))); R.sort((a, b) => at(a.i[0]) - at(b.i[0]));
  R.forEach((r) => r.i.forEach((x) => ls.appendChild(x.b)));
}

function open(sel, kb) {
  close(); if (sel.disabled || !sel.options.length) return;
  const nth = same(sel).indexOf(sel), r = sel.getBoundingClientRect(), vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
  box = document.createElement("div"); box.id = "iqSel";
  const ls = document.createElement("div"); ls.className = "pn"; ls.setAttribute("role", "listbox"); ls.setAttribute("aria-label", sel.getAttribute("aria-label") || "Wybierz");
  let grp = null;
  [...sel.options].forEach((o, i) => {
    if (o.hidden) return;
    const g = o.parentElement.tagName === "OPTGROUP" ? o.parentElement : null;
    if (g && g !== grp) { const h = document.createElement("div"); h.className = "gr"; h.textContent = g.label; ls.appendChild(h); } grp = g;
    const b = document.createElement("button"), t = document.createElement("span"); b.type = "button"; b.setAttribute("role", "option"); b.setAttribute("aria-selected", String(i === sel.selectedIndex)); b.disabled = o.disabled; t.textContent = o.textContent; b.appendChild(t);
    b.addEventListener("click", () => {
      close(); const s = sel.isConnected ? sel : same(sel)[nth]; /* ekran mogl sie odswiezyc */
      if (!s || s.selectedIndex === i) return;
      s.selectedIndex = i; s.dispatchEvent(new Event("input", { bubbles: true })); s.dispatchEvent(new Event("change", { bubbles: true }));
    });
    ls.appendChild(b);
  });
  const L = window.IQ && window.IQ.L;
  if (sel.dataset.pills && L && L.on()) { const b = document.createElement("button"); b.type = "button"; b.textContent = "✎ Edytuj"; b.style.background = "#FFC93C"; b.addEventListener("click", () => { close(); L.edit(sel.dataset.pills); }); ls.prepend(b); }
  box.appendChild(ls); document.body.appendChild(box);
  /* ta sama skala i te same marginesy (16 px) co ekran aplikacji */
  const fr = document.getElementById("frame"), f = fr.getBoundingClientRect(), k = f.width / (fr.offsetWidth || 390) || 1, tabs = fr.querySelector(".tabs"), tr = tabs && tabs.getBoundingClientRect();
  ls.style.width = fr.offsetWidth - 32 + "px"; ls.style.left = f.left + 16 * k + "px"; ls.style.transform = "scale(" + k + ")";
  pack(ls);
  const floor = tr && tr.height && tr.top > r.bottom ? tr.top : vh, below = floor - r.bottom - 8, above = r.top - f.top - 8, need = ls.offsetHeight * k, down = need <= below || below >= above;
  ls.style.maxHeight = Math.max(100, (down ? below : above) / k) + "px"; ls.style.transformOrigin = down ? "0 0" : "0 100%";
  if (down) ls.style.top = r.bottom + 1 + "px"; else ls.style.bottom = window.innerHeight - r.top + 1 + "px";
  const on = ls.querySelector("[aria-selected=true]"); if (on) { ls.scrollTop = on.offsetTop - ls.clientHeight / 2; if (kb) on.focus({ preventScroll: true }); }
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
}

/* select ma wylaczone dotkniecia, wiec klikniecie trafia w jego rodzica: szukamy pola pod palcem */
document.addEventListener("click", (e) => {
  const t = e.target; if (box || !t.closest || !t.closest("#proto") || (!e.clientX && !e.clientY)) return;
  const s = [...t.querySelectorAll("select")].find((x) => { const r = x.getBoundingClientRect(); return r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
  if (!s) return; e.preventDefault(); e.stopPropagation();
  const a = document.activeElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) { a.blur(); setTimeout(() => open(s), 260); } else open(s);
}, true);
document.addEventListener("keydown", (e) => {
  if (box) { if (e.key === "Escape") { e.preventDefault(); close(); } else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const L = [...box.querySelectorAll("button:not(:disabled)")], n = L[L.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1)]; if (n) n.focus(); } return; }
  if (e.target.tagName === "SELECT" && e.target.closest("#proto") && [" ", "Enter", "ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); open(e.target, true); }
}, true);
["hashchange", "popstate", "resize"].forEach((n) => window.addEventListener(n, close));

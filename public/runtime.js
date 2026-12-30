import { S } from "./sites.js?v=268";
// Mini-runtime dla ekranow *.dc.html (szablony <x-dc> + klasa Component).
// --- Trwale zdjecia: blob: -> zmniejszony data-URL zapisywany w localStorage ---
(function(){
  const map={};const origC=URL.createObjectURL.bind(URL);const origSet=Storage.prototype.setItem;
  const fix=v=>{if(typeof v!=="string"||v.indexOf("blob:")<0)return v;return v.replace(/blob:[^"'\s)]+/g,m=>map[m]||m);};
  Storage.prototype.setItem=function(k,v){let nv=fix(v);try{origSet.call(this,k,nv);}catch(e){if(nv!==v||/blob:/.test(v)){try{origSet.call(this,k,v.replace(/blob:[^"'\s)]+/g,""));}catch(_){}}}};
  const rewrite=(b,d)=>{try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);const v=localStorage.getItem(k);if(v&&v.indexOf(b)>=0)origSet.call(localStorage,k,v.split(b).join(d));}}catch(e){}};
  URL.createObjectURL=function(o){const u=origC(o);try{if(o&&/^image\//.test(o.type||"")){const im=new Image();im.onload=()=>{try{const M=900,r=Math.min(1,M/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext("2d").drawImage(im,0,0,c.width,c.height);const d=c.toDataURL("image/jpeg",0.7);map[u]=d;rewrite(u,d);}catch(e){}};im.src=u;}}catch(e){}return u;};
  document.addEventListener("change",e=>{const t=e.target;if(t&&t.type==="file"&&t.files&&t.files[0]){let n=document.getElementById("iqToast");if(!n){n=document.createElement("div");n.id="iqToast";n.style.cssText="position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#14213D;color:#fff;font:700 13px sans-serif;padding:10px 16px;border-radius:14px;z-index:99999;max-width:80%";document.body.appendChild(n);}n.textContent="Wybrano: "+t.files[0].name;n.style.display="block";clearTimeout(n._t);n._t=setTimeout(()=>n.style.display="none",2200);}},true);
})();

/* ---------- Formularze, zapisy, GPS, kalendarz ---------- */
const FORMS = { ZglosMaterial: "Zgłoszenie materiału", ZglosInne: "Inne zgłoszenie", ZglosUsterka: "Usterka sprzętu lub auta", ZglosProblem: "Problem na budowie", ZglosPytanie: "Pytanie do projektu" };
const SHOW = { Wnioski: ["Nieobecnosc", "NieobecnoscDzis", "L4Wypadki"], Tablica: ["ZglosInne", "ZglosUsterka", "ZglosProblem", "ZglosPytanie", "ZglosMaterial", "NieobecnoscDzis", "L4Wypadki", "Meldunek"], Magazyn: ["PrzyjmijTowar", "PrzelozTowar"], Materialy: ["ZglosMaterial"], Zadania: ["NoweZadanie"], Dokumenty: ["WczytajPlan", "DodajDokument"] };
const SITE_LOC = { "Hala Wilanów": [52.1573, 21.0907], "Światłowód Ursynów": [52.141, 21.064], "Biurowiec Mokotów": [52.188, 20.996], "Szkoła": [52.105, 21.261], "RĘKA": [52.172, 20.807] };
const lj = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || d); } catch { return JSON.parse(d); } };
const pad2 = (n) => ("0" + n).slice(-2);
const nowStr = () => { const d = new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes()); };
const toast = (t) => { let n = document.getElementById("iqToast"); if (!n) { n = document.createElement("div"); n.id = "iqToast"; n.style.cssText = "pointer-events:none;position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#14213D;color:#fff;font:700 13px sans-serif;padding:10px 16px;border-radius:14px;z-index:99999;max-width:80%"; document.body.appendChild(n); } n.textContent = t; n.style.display = "block"; clearTimeout(n._t); n._t = setTimeout(() => (n.style.display = "none"), 2600); };
const idb = () => new Promise((res, rej) => { const r = indexedDB.open("iqFiles", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const idbPut = async (id, blob) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction("f", "readwrite"); t.objectStore("f").put(blob, id); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
const idbGet = async (id) => { const db = await idb(); return new Promise((res) => { const r = db.transaction("f").objectStore("f").get(id); r.onsuccess = () => res(r.result); r.onerror = () => res(null); }); };
const small = (file, M = 700) => new Promise((res) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const r = Math.min(1, M / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.6)); URL.revokeObjectURL(u); }; im.onerror = () => res(""); im.src = u; });
const addRec = (rec) => { const L = lj("iqForms", "[]"); L.unshift(Object.assign({ id: Date.now() + "" + Math.floor(Math.random() * 1000), ts: nowStr(), who: localStorage.getItem("iqName") || "" }, rec)); try { localStorage.setItem("iqForms", JSON.stringify(L.slice(0, 80))); } catch { try { localStorage.setItem("iqForms", JSON.stringify(L.slice(0, 20))); } catch {} } };
const DRAFT = {}, PEND = {};
const hav = (a, b, c, d) => { const R = 6371000, r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r, q = Math.sin(x / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(q)); };

/* naglowki tych ekranow maja wpisana na stale Hale Wilanow; pokazujemy budowe wybrana na ekranie Dzis */
const HEAD_SITE = /^(Zglos\w*|ZamowMaterial|PrzekazanieZmiany|ProtokolOdbioru|Wiecej|NieobecnoscMenu)$/;
const headSite = (frame, base) => { if (!HEAD_SITE.test(base)) return; const sm = frame.querySelector(".top small"), x = window.IQ.siteInfo(window.IQ.st().site); if (sm && x && x.n !== "Hala Wilanów") sm.textContent = sm.textContent.replace("Hala Wilanów · elektryka", x.n + (x.t ? " · " + x.t : "")).replace("Hala Wilanów", x.n); };
const formSite = (frame) => { const s = ((frame.querySelector(".top small") || {}).textContent || "") + " " + ((frame.querySelector("h1") || {}).textContent || ""); return S.all().map((x) => x.n).sort((a, b) => b.length - a.length).find((n) => s.includes(n)) || "Hala Wilanów"; };
/* zgloszenie trafia jako wiadomosc na czat do osob i grup przypisanych do wybranej pigulki */
function sendReport(kind, site, key, fields, photos) {
  const T = window.IQ.L.targets(key, site).filter((t) => t !== L.me); if (!T.length) return 0;
  const txt = ("📋 " + FORMS[kind] + " · " + site + "\n" + fields.filter((f) => f[0] !== "Kto zobaczy" && f[0] !== "Z listy").map((f) => (f[0] === "Pole" || f[0].length > 20 ? f[1] : f[0] + ": " + f[1])).join("\n")).slice(0, 1000);
  T.forEach((t) => { window.IQ.chat.send(t, { text: txt, img: photos[0] }); photos.slice(1, 4).forEach((p) => window.IQ.chat.send(t, { text: "", img: p })); });
  return T.length;
}
function formPage(frame, base) {
  const dr = (DRAFT[base] = DRAFT[base] || { t: {}, s: {} });
  const eds = [...frame.querySelectorAll(".card > .t, .tiles .card .t")].filter((e) => { const l = e.previousElementSibling; return l && l.classList.contains("s") && !/Kto zobaczy|Tak zobaczy|Teraz jest/.test(l.textContent) && !e.closest(".row"); });
  eds.forEach((e, i) => { e.contentEditable = "true"; e.style.cssText += ";outline:0;border-bottom:1.5px dashed #9DB8F5;min-width:40px"; if (dr.t[i] != null) e.textContent = dr.t[i]; e.dataset.ef = i; });
  const kt = frame.querySelector('select[aria-label="Kto zobaczy"]'), KL = kt && window.IQ.L ? window.IQ.L.kto(base) : [];
  if (KL.length) { kt.dataset.pills = "kto"; kt.replaceChildren(...KL.map((x) => { const o = document.createElement("option"); o.value = x.k; o.textContent = x.n; return o; })); if (KL.some((x) => x.k === dr.kto)) kt.value = dr.kto; const nt = document.createElement("div"); nt.className = "s"; nt.style.cssText = "font-size:12px;margin-top:6px;line-height:1.35"; const say = () => { nt.textContent = window.IQ.L.toTxt(kt.value, formSite(frame)); }; say(); kt.after(nt); kt.addEventListener("change", () => { dr.kto = kt.value; say(); }); }
  const tg = [...frame.querySelectorAll('a.sg[href="#"], .ch')];
  tg.forEach((e, i) => { e.dataset.tg = i; if (dr.s[i] != null) e.classList.toggle("on", dr.s[i]); });
  frame.querySelectorAll("textarea,input:not([type=file])").forEach((e, i) => { const k = "i" + i; if (dr.t[k] != null) e.value = dr.t[k]; e.dataset.ik = k; });
}
function recFields(frame) {
  const f = [];
  frame.querySelectorAll(".card").forEach((c) => { const l = c.querySelector(".s"), t = c.querySelector(":scope > .t"); if (l && t && !c.closest(".tabs") && !c.querySelector(".day")) { const lb = l.textContent.trim(); if (!/Kto zobaczy|Tak zobaczy|Historia/.test(lb)) f.push([lb, t.textContent.trim()]); } });
  frame.querySelectorAll("textarea,input:not([type=file])").forEach((e) => { const v = (e.value || "").trim(); if (v) f.push([e.getAttribute("aria-label") || (e.closest("div") && e.closest("div").querySelector(".s") ? e.closest("div").querySelector(".s").textContent : "Pole"), v]); });
  frame.querySelectorAll("select[aria-label]").forEach((e) => { if (e.selectedOptions[0]) f.push([e.getAttribute("aria-label"), e.selectedOptions[0].text]); });
  frame.querySelectorAll(".seg").forEach((s) => { const on = [...s.children].filter((x) => x.classList.contains("on") && x.getAttribute("href") === "#"); if (on.length) f.push([s.dataset.lb || "Wybór", on.map((x) => x.textContent.trim()).join(", ")]); });
  const ch = [...frame.querySelectorAll(".ch.on")].map((x) => x.textContent.trim()); if (ch.length) f.push(["Kondygnacja", ch.join(", ")]);
  const tm = frame.querySelector(".row .tool.yellow"); if (tm) f.push(["Będę około", tm.textContent.trim()]);
  return f;
}
function recordsCard(frame, base) {
  const kinds = SHOW[base]; if (!kinds) return;
  const body = frame.querySelector(".body"); if (!body) return;
  const L = lj("iqForms", "[]").filter((r) => kinds.includes(r.kind)).slice(0, 8);
  const old = frame.querySelector("#iqRecs"); if (old) old.remove();
  if (!L.length) return;
  const c = document.createElement("div"); c.id = "iqRecs"; c.className = "card";
  c.innerHTML = '<div class="t">Moje zapisane zgłoszenia</div>' + L.map((r) => '<div style="border-top:1px solid #E3E8F2;margin-top:8px;padding-top:8px"><div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:14px">' + esc2(r.title) + '</b><span data-rdel="' + r.id + '" style="color:#C2410C;font-weight:800;cursor:pointer" aria-label="Usuń">✕</span></div><div class="s">' + esc2(r.ts) + (r.who ? " · " + esc2(r.who) : "") + '</div>' + (r.fields || []).map((f) => '<div class="s"><b>' + esc2(f[0]) + ':</b> ' + esc2(f[1]) + "</div>").join("") + (r.photos || []).map((p) => '<img src="' + p + '" style="width:64px;height:64px;object-fit:cover;border-radius:8px;margin:6px 6px 0 0">').join("") + (r.files || []).map((x) => '<div class="s" data-fid="' + x.id + '" data-fn="' + esc2(x.name) + '" style="color:#2F6FED;font-weight:800;cursor:pointer">📎 ' + esc2(x.name) + " (" + Math.round(x.size / 1024) + " KB)</div>").join("") + "</div>").join("");
  body.appendChild(c);
}
const esc2 = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
function gpsCard(frame, base) {
  const body = frame.querySelector(".body"); if (!body) return;
  const h1 = frame.querySelector("h1"), sm = frame.querySelector(".top small");
  const site = Object.keys(SITE_LOC).find((n) => (h1 && h1.textContent.indexOf(n) >= 0) || (sm && sm.textContent.indexOf(n) >= 0)) || ({ Budowa: "Hala Wilanów", BudowaMokotow: "Biurowiec Mokotów", BudowaReka: "RĘKA", BudowaSzkola: "Szkoła", BudowaUrsynow: "Światłowód Ursynów" }[base]);
  if (!site || frame.querySelector("#iqGps")) return;
  let pk = []; try { pk = JSON.parse(localStorage.getItem("iqPack") || "[]"); } catch {}
  const pl = (Array.isArray(pk) ? pk : []).find((x) => x && Array.isArray(x.items) && x.items.length), sub = pl ? esc2(pl.name) + " – " + pl.items.filter((i) => i.d).length + "/" + pl.items.length + " spakowane" : "";
  const c = document.createElement("a"); c.id = "iqGps"; c.setAttribute("href", "Zabierz.dc.html"); c.dataset.site = site;
  if (!pl) { /* bez listy nie ma zielonego kafla, tylko mala ikona w naglowku */
    const cv = frame.querySelector(".top .cv"); if (!cv) return; c.setAttribute("aria-label", "Lista do zabrania"); c.style.cssText = "flex:none;display:grid;place-items:center;width:34px;height:44px;margin:-7px -6px -7px -6px;text-decoration:none";
    c.innerHTML = '<span style="width:30px;height:30px;border-radius:50%;background:#15935B;display:grid;place-items:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6l1.6 1.6L7.5 4.5M3 13l1.6 1.6 2.9-3.1M3 20l1.6 1.6 2.9-3.1M12 6h9M12 13h9M12 20h9"/></svg></span>'; cv.before(c); return;
  }
  c.style.cssText = "display:flex;align-items:center;gap:12px;border-radius:16px;background:#12805A;color:#fff;padding:14px;margin-bottom:10px;text-decoration:none";
  c.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9"/></svg><span><b style="display:block;font:800 17px sans-serif">Lista do zabrania</b><small style="font:600 12px sans-serif;opacity:.92">' + sub + "</small></span>";
  body.insertBefore(c, body.firstChild);
}

/* ---------- zdjecie wejscia z mapy ---------- */
const EK = "iqEntry";
const eAll = () => lj(EK, "{}");
const eSet = (site, v) => { const a = eAll(); a[site] = v; try { localStorage.setItem(EK, JSON.stringify(a)); } catch { toast("Brak miejsca na zdjęcie w pamięci telefonu."); } };
const mapGet = async (u, ms = 9000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { signal: c.signal, referrerPolicy: "strict-origin-when-cross-origin" }); if (!r.ok) throw new Error("HTTP " + r.status); return r; } finally { clearTimeout(t); } };
const plain = (t) => String(t || "").toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/* adres -> { p: [lat, lon], ok: dokladny numer }; null = nie ma takiego adresu; wyjatek = zaden serwis nie odpowiedzial */
async function geocode(addr) {
  const q = addr.replace(/(^|[\s,])(ul|ulica)\.?\s+/gi, "$1").trim(), no = (/\s(\d+\s*[a-z]?)\b/i.exec(q.split(",")[0]) || [])[1] || "", key = plain(q.split(",")[0].replace(/\s\d.*$/, "")).split(/\s+/).pop();
  const num = (h) => !!no && plain(h).replace(/\s/g, "") === plain(no).replace(/\s/g, "");
  let answered = false;
  try {
    const j = await (await mapGet("https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=pl&limit=1&q=" + encodeURIComponent(q))).json(); answered = true;
    if (j && j[0]) return { p: [parseFloat(j[0].lat), parseFloat(j[0].lon)], ok: num((j[0].address || {}).house_number) };
  } catch {}
  try {
    const j = await (await mapGet("https://photon.komoot.io/api/?limit=5&bbox=14.1,49.0,24.2,54.9&q=" + encodeURIComponent(q))).json(); answered = true;
    const f = ((j && j.features) || []).filter((x) => plain((x.properties.street || "") + " " + (x.properties.name || "")).includes(key)), h = f.find((x) => num(x.properties.housenumber)) || f[0];
    if (h) return { p: [h.geometry.coordinates[1], h.geometry.coordinates[0]], ok: num(h.properties.housenumber) };
  } catch {}
  if (!answered) throw new Error("geo"); return null;
}
/* zdjecie budynku z lotu z geoportal.gov.pl (ortofotomapa), kadr ok. 170 x 67 m wokol adresu */
async function ortoImage(lat, lon) {
  const base = "https://mapy.geoportal.gov.pl/wss/service/PZGIK/ORTO/WMS/StandardResolution?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=Raster&STYLES=&FORMAT=image/jpeg&WIDTH=960&HEIGHT=384", dy = 0.0003, dx = dy * 2.5 / Math.cos(lat * Math.PI / 180);
  const R = 6378137, X = R * lon * Math.PI / 180, Y = R * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)), h = 33.4 / Math.cos(lat * Math.PI / 180);
  const urls = [base + "&SRS=EPSG:4326&BBOX=" + [lon - dx, lat - dy, lon + dx, lat + dy].map((v) => v.toFixed(7)).join(","), base + "&SRS=EPSG:3857&BBOX=" + [X - h * 2.5, Y - h, X + h * 2.5, Y + h].map((v) => v.toFixed(2)).join(",")];
  for (const u of urls) {
    try { /* najlepiej zapisac w telefonie, wtedy dziala tez bez zasiegu */
      const b = await (await mapGet(u, 12000)).blob(); if (!/^image\//.test(b.type)) continue;
      const m = await createImageBitmap(b), c = document.createElement("canvas"); c.width = m.width; c.height = m.height; c.getContext("2d").drawImage(m, 0, 0); return c.toDataURL("image/jpeg", 0.75);
    } catch {}
    try { await Promise.race([loadImg(u), new Promise((_, no) => setTimeout(() => no(new Error("orto")), 12000))]); return u; } catch {}
  }
  throw new Error("orto");
}
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
async function osmImage(lat, lon) {
  const z = 17, n = Math.pow(2, z), x = (lon + 180) / 360 * n, rad = lat * Math.PI / 180, y = (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 * n;
  const W = 640, H = 256, ox = x * 256 - W / 2, oy = y * 256 - H / 2, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  g.fillStyle = "#E3E8F2"; g.fillRect(0, 0, W, H);
  let got = 0; const jobs = []; for (let tx = Math.floor(ox / 256); tx <= Math.floor((ox + W) / 256); tx++) for (let ty = Math.floor(oy / 256); ty <= Math.floor((oy + H) / 256); ty++) jobs.push(mapGet("https://tile.openstreetmap.org/" + z + "/" + tx + "/" + ty + ".png").then((r) => r.blob()).then((b) => createImageBitmap(b)).then((im) => { g.drawImage(im, tx * 256 - ox, ty * 256 - oy); got++; }).catch(() => {}));
  await Promise.all(jobs); if (!got) throw new Error("tiles"); /* bez kafelkow nie zapisujemy pustego obrazka */
  g.fillStyle = "#C62F3A"; g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, H / 2, 11, 0, 7); g.fill(); g.stroke();
  g.font = "11px sans-serif"; g.fillStyle = "rgba(255,255,255,.8)"; g.fillRect(W - 150, H - 17, 150, 17); g.fillStyle = "#333"; g.fillText("© autorzy OpenStreetMap", W - 144, H - 5);
  return c.toDataURL("image/jpeg", 0.72);
}
let entryErr = "", entryNote = "";
async function autoEntry(site, addr) {
  if (!addr) return null; const full = (SITES_INFO.find((x) => x.n === site) || {}).a || "";
  if (full.startsWith(addr)) addr = full; /* na ekranie bywa sama ulica, bez miasta */
  const key = localStorage.getItem("iqGKey"); entryNote = "";
  if (key) try { /* zdjecie z ulicy; pelny adres = kamera skierowana na budynek */
    const q = "location=" + encodeURIComponent(addr) + "&source=outdoor&key=" + encodeURIComponent(key), m = await (await mapGet("https://maps.googleapis.com/maps/api/streetview/metadata?" + q)).json();
    if (m.status === "OK") { const v = { src: "https://maps.googleapis.com/maps/api/streetview?size=640x256&fov=80&" + q, kind: "sv", addr }; await loadImg(v.src); eSet(site, v); return v; }
    if (m.status === "REQUEST_DENIED") entryNote = "Google odrzucił klucz, więc jest zdjęcie z lotu. Sprawdź klucz w Ustawieniach.";
  } catch {}
  entryErr = ""; let g = null;
  if (navigator.onLine === false) { entryErr = "Brak internetu. Spróbuj, gdy wróci zasięg."; return null; }
  if (!/\d|,/.test(addr)) { entryErr = "Ta budowa nie ma wpisanego adresu."; return null; }
  try { g = await geocode(addr); if (!g) entryErr = "Mapa nie zna adresu: " + addr; } catch { entryErr = "Serwis map nie odpowiada. Spróbuj za chwilę."; }
  /* znane budowy maja wpisane przyblizone polozenie */
  if (!g && SITE_LOC[site] && (SITES_INFO.find((x) => x.n === site) || {}).a === addr) g = { p: SITE_LOC[site], ok: false };
  if (!g) return null;
  const [la, lo] = g.p; let v = null;
  try { v = { src: await ortoImage(la, lo), kind: g.ok ? "orto" : "orto2", addr }; } catch { try { v = { src: await osmImage(la, lo), kind: g.ok ? "osm" : "osm2", addr, t: 1 }; } catch {} }
  if (!v) { entryErr = "Serwis map nie odpowiada. Spróbuj za chwilę."; return null; }
  eSet(site, v); return v;
}
const CAP = { sv: "Zdjęcie z ulicy · Google", osm: "Mapa z adresu", osm2: "Mapa okolicy, miejsce przybliżone", orto: "Zdjęcie z lotu · geoportal.gov.pl", orto2: "Zdjęcie z lotu, miejsce przybliżone · geoportal.gov.pl", user: "Twoje zdjęcie" };
function showEntry(hero, v) {
  if (!hero) return; const sv = hero.querySelector("svg"); if (sv) sv.style.display = v ? "none" : "";
  hero.style.background = v ? "url('" + v.src + "') center/cover" : ""; let cap = hero.querySelector(".iqCap"); if (cap) cap.remove();
  if (v) { cap = document.createElement("span"); cap.className = "iqCap"; cap.textContent = CAP[v.kind] || ""; cap.style.cssText = "position:absolute;left:8px;bottom:6px;background:rgba(20,33,61,.7);color:#fff;font:700 11px sans-serif;padding:3px 8px;border-radius:8px"; hero.appendChild(cap); }
  let dot = hero.querySelector(".iqDot"); if (dot) dot.remove();
  if (v && /^orto/.test(v.kind)) { dot = document.createElement("span"); dot.className = "iqDot"; dot.style.cssText = "position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-10px 0 0 -10px;border-radius:50%;background:#C62F3A;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5)"; hero.appendChild(dot); }
}
function entryCard(frame, base) {
  if (frame.querySelector("#iqEntryOk")) return;
  let hero = frame.querySelector('[role="img"][aria-label^="Zdjęcie:"]'), site, addr = "";
  const h1 = frame.querySelector("h1"), sm = frame.querySelector(".top small");
  if (base === "BudowaNowa") { const w = S.by(S.curId()); if (!w || w.base) return; site = w.n; addr = w.a || "";
    const body = frame.querySelector(".body"); if (!body) return;
    const c = document.createElement("div"); c.className = "card"; c.style.cssText = "padding:0;overflow:hidden"; c.innerHTML = '<div role="img" aria-label="Zdjęcie: wejście" style="height:128px;background:#DCE6FB;position:relative"></div><div class="row" style="padding:10px 12px;justify-content:space-between"><div><div class="s">Tu wchodzisz</div><div class="t" style="font-size:15px">' + esc2(addr || "Wpisz adres w danych budowy") + '</div></div><label class="pill" style="background:#E3E8F2;color:#14213D;cursor:pointer;flex:none"><input type="file" accept="image/*" capture="environment" style="display:none" aria-label="Zmień zdjęcie">Zmień zdjęcie</label></div>';
    const ad = body.querySelector('a[href*="google.com/maps"]'); body.insertBefore(c, ad ? ad.closest(".card").nextSibling : body.children[1] || null); hero = c.firstChild;
  } else {
    if (!hero) return;
    site = Object.keys(SITE_LOC).find((n) => (h1 && h1.textContent.indexOf(n) >= 0) || (sm && sm.textContent.indexOf(n) >= 0)) || ({ Budowa: "Hala Wilanów", BudowaMokotow: "Biurowiec Mokotów", BudowaReka: "RĘKA", BudowaSzkola: "Szkoła", BudowaUrsynow: "Światłowód Ursynów" }[base]);
    const a = frame.querySelector('a[href*="maps"]'); if (a) { try { addr = decodeURIComponent((a.getAttribute("href").split("query=")[1] || "")); } catch {} }
  }
  const card = hero.parentElement; card.id = "iqEntryOk"; card.dataset.site = site; card.dataset.addr = addr;
  const lab = card.querySelector("label.pill");
  if (lab && !card.querySelector("[data-entry]")) { const b = document.createElement("button"); b.dataset.entry = "refresh"; b.textContent = "Pobierz"; b.style.cssText = "border:0;background:#E3E8F2;color:#14213D;border-radius:99px;min-height:34px;padding:0 12px;font:700 12px sans-serif;margin-right:6px;flex:none"; lab.parentElement.insertBefore(b, lab); lab.parentElement.style.gap = "6px"; }
  const cur = eAll()[site], oldMap = cur && /^osm/.test(cur.kind) && !cur.t; if (cur) showEntry(hero, cur);
  if (oldMap) autoEntry(site, cur.addr || addr).then((v) => { const c = document.querySelector("#iqEntryOk"); if (v && c && c.dataset.site === site) showEntry(c.querySelector("[role=img]"), v); }); /* dawna mapka: podmien na zdjecie */
  else if (!cur && addr) { const cap = document.createElement("span"); cap.className = "iqCap"; cap.textContent = "Pobieram zdjęcie z mapy…"; cap.style.cssText = "position:absolute;left:8px;bottom:6px;background:rgba(20,33,61,.7);color:#fff;font:700 11px sans-serif;padding:3px 8px;border-radius:8px"; hero.appendChild(cap);
    autoEntry(site, addr).then((v) => { const h = document.querySelector("#iqEntryOk [role=img]"); if (h && document.querySelector("#iqEntryOk").dataset.site === site) { if (v) showEntry(h, v); else { const c2 = h.querySelector(".iqCap"); if (c2) c2.textContent = "Brak zdjęcia z mapy – dodaj własne"; } } }); }
}
async function entryChange(t) {
  const card = t.closest("#iqEntryOk"); if (!card || !t.files || !t.files[0]) return; const d = await small(t.files[0], 900);
  eSet(card.dataset.site, { src: d, kind: "user", addr: card.dataset.addr }); showEntry(card.querySelector("[role=img]"), { src: d, kind: "user" }); toast("Zdjęcie wejścia zapisane.");
}
async function entryRefresh(card) {
  const hero = card.querySelector("[role=img]"); let addr = card.dataset.addr;
  if (!addr || !/\d|,/.test(addr)) { addr = prompt("Podaj adres budowy (ulica, numer, miasto):") || ""; if (!addr) return; card.dataset.addr = addr; }
  toast("Szukam zdjęcia budynku…"); const v = await autoEntry(card.dataset.site, addr); if (v) { showEntry(hero, v); toast(/^osm/.test(v.kind) ? "Nie udało się pobrać zdjęcia, zapisano mapę." : entryNote || "Zdjęcie budynku zapisane."); } else toast(entryErr || "Nie udało się pobrać mapy.");
}
function gps(mode, site, out) {
  if (!navigator.geolocation) { out.textContent = "Ta przeglądarka nie obsługuje lokalizacji."; return; }
  out.textContent = "Szukam pozycji… (zezwól na lokalizację)";
  navigator.geolocation.getCurrentPosition((p) => {
    const la = p.coords.latitude, lo = p.coords.longitude, acc = Math.round(p.coords.accuracy);
    const loc = lj("iqSiteLoc", "{}"); const ref = loc[site] || SITE_LOC[site] || (mode === "set" ? [0, 0] : null); if (!ref) { out.textContent = "Najpierw zapisz to miejsce, stojąc na budowie."; return; }
    if (mode === "set") { loc[site] = [la, lo]; localStorage.setItem("iqSiteLoc", JSON.stringify(loc)); out.textContent = "Zapisano lokalizację budowy (±" + acc + " m)."; return; }
    const d = Math.round(hav(la, lo, ref[0], ref[1])), near = d <= Math.max(300, acc);
    const txt = near ? "Na budowie (" + d + " m od punktu, ±" + acc + " m)" : "Poza budową: " + (d >= 1000 ? (d / 1000).toFixed(1) + " km" : d + " m") + " od punktu";
    addRec({ kind: "Meldunek", title: "Meldunek na budowie", site, fields: [["Wynik", txt], ["Pozycja", la.toFixed(5) + ", " + lo.toFixed(5)]] });
    out.textContent = txt + (loc[site] ? "" : ". Punkt budowy jest przybliżony – dotknij „Zapisz to miejsce”, gdy stoisz na budowie.");
  }, (e) => { out.textContent = e.code === 1 ? "Brak zgody na lokalizację. Włącz ją w ustawieniach przeglądarki." : "Nie udało się ustalić pozycji (" + e.message + ")."; }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
}
const ICS = (ev, file) => { const esc = (s) => String(s).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n"); const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//IQ Ekipa//PL", "CALSCALE:GREGORIAN"]; ev.forEach((e, i) => { L.push("BEGIN:VEVENT", "UID:iq-" + e.s + "-" + i + "@iq-ekipa", "DTSTAMP:" + e.s, "DTSTART:" + e.s, "DTEND:" + e.e, "SUMMARY:" + esc(e.t), e.d ? "DESCRIPTION:" + esc(e.d) : "", e.l ? "LOCATION:" + esc(e.l) : "", "END:VEVENT"); }); L.push("END:VCALENDAR"); const b = new Blob([L.filter(Boolean).join("\r\n")], { type: "text/calendar" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = file; a.click(); };
const hmm = (m) => pad2(Math.floor(m / 60)) + pad2(m % 60) + "00";
function icsBtn(frame) {
  const body = frame.querySelector(".body"); if (!body || frame.querySelector("#iqIcs")) return;
  const b = document.createElement("button"); b.id = "iqIcs"; b.dataset.ics = "1"; b.textContent = "Dodaj do kalendarza telefonu (.ics)"; b.style.cssText = "min-height:46px;border:0;border-radius:14px;background:#E3E8F2;color:#14213D;font:800 14px sans-serif;margin:6px 0";
  body.appendChild(b);
}
function exportCal() {
  const days = (window.IQ && IQ.st && IQ.st().days) || {}, ev = [];
  Object.keys(days).forEach((k) => (days[k] || []).forEach((e) => { const d = k.replace(/-/g, ""); ev.push({ s: d + "T" + hmm(e.f), e: d + "T" + hmm(e.t), t: "Praca – " + (e.s || "budowa"), l: (SITE_LOC[e.s] ? "" : "") }); }));
  const rem = lj("iqRem", "[]");
  if (!ev.length) { toast("Brak wpisów godzin do wyeksportowania."); return; }
  ICS(ev, "iq-kalendarz.ics"); toast("Pobrano plik .ics – otwórz go w aplikacji Kalendarz.");
}
function forms(frame, name) {
  const base = String(name).replace(".dc.html", "");
  S.page(frame, base); headSite(frame, base);
  if (FORMS[base]) formPage(frame, base);
  recordsCard(frame, base);
  if (/^Budowa(Mokotow|Reka|Szkola|Ursynow)?$/.test(base)) { gpsCard(frame, base); entryCard(frame, base); }
  if (base === "BudowaNowa") entryCard(frame, base);
  if (base === "ProfilMiesiac") icsBtn(frame);
}
function formsWire(frame) {
  const cur = () => String(location.hash.replace("#", "")).replace(".dc.html", "");
  frame.addEventListener("input", (e) => { const b = cur(), dr = DRAFT[b]; if (!dr) return; const t = e.target; if (t.dataset.ef != null) dr.t[t.dataset.ef] = t.textContent; else if (t.dataset.ik) dr.t[t.dataset.ik] = t.value; });
  frame.addEventListener("change", async (e) => {
    const t = e.target; if (t.type !== "file" || !t.files || !t.files[0]) return; if (t.closest && t.closest("#iqEntryOk")) { entryChange(t); return; } const b = cur(); if (!FORMS[b]) return;
    const f = t.files[0], P = (PEND[b] = PEND[b] || []);
    if (/^image\//.test(f.type)) P.push(small(f).then((d) => ({ photo: d }))); else { const id = "f" + Date.now() + Math.floor(Math.random() * 1000); P.push(idbPut(id, f).then(() => ({ file: { id, name: f.name, size: f.size, type: f.type } }), () => ({ file: { id: "", name: f.name, size: f.size, type: f.type } }))); }
  }, true);
  frame.addEventListener("click", async (e) => {
    const b = cur(), t = e.target;
    const tg = t.closest && t.closest("[data-tg]");
    if (tg && FORMS[b]) { e.preventDefault(); const sib = tg.classList.contains("ch") ? [...tg.parentElement.children] : [...tg.parentElement.children].filter((x) => x.dataset && x.dataset.tg != null); const on = !tg.classList.contains("on"); sib.forEach((x) => { x.classList.remove("on"); DRAFT[b].s[x.dataset.tg] = false; }); tg.classList.toggle("on", on); DRAFT[b].s[tg.dataset.tg] = on; return; }
    const en = t.closest && t.closest("[data-entry]"); if (en) { e.preventDefault(); entryRefresh(en.closest("#iqEntryOk")); return; }
    const g = t.closest && t.closest("[data-gps]"); if (g) { const c = g.closest("#iqGps"); gps(g.dataset.gps, c.dataset.site, c.querySelector("#iqGpsOut")); return; }
    if (t.closest && t.closest("[data-ics]")) { exportCal(); return; }
    const rd = t.closest && t.closest("[data-rdel]"); if (rd) { const L = lj("iqForms", "[]").filter((r) => r.id !== rd.dataset.rdel); localStorage.setItem("iqForms", JSON.stringify(L)); const rc = frame.querySelector("#iqRecs"); if (rc) rc.remove(); recordsCard(frame, cur()); return; }
    const fd = t.closest && t.closest("[data-fid]"); if (fd) { const bl = fd.dataset.fid && await idbGet(fd.dataset.fid); if (!bl) { toast("Plik nie jest dostępny na tym urządzeniu."); return; } const a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = fd.dataset.fn || "plik"; a.click(); return; }
    const aa = t.closest && t.closest("a"); const big = (t.closest && t.closest("a.big, button.big")) ; if (!big || !FORMS[b]) return;
    const fields = recFields(frame), P = PEND[b] || [];
    const needText = frame.querySelector("textarea"); const txtOk = !needText || needText.value.trim();
    if (!txtOk && !P.length) { e.preventDefault(); e.stopPropagation(); toast("Uzupełnij opis zgłoszenia."); return; }
    const sm = frame.querySelector(".top small"); const kt = frame.querySelector('select[data-pills="kto"]'), kk = kt && kt.value, fs = formSite(frame);
    const res = await Promise.all(P); PEND[b] = []; DRAFT[b] = { t: {}, s: {} };
    addRec({ kind: b, title: FORMS[b], site: sm ? sm.textContent.trim() : "", fields, photos: res.filter((x) => x.photo).map((x) => x.photo), files: res.filter((x) => x.file).map((x) => x.file) });
    const n = kk ? sendReport(b, fs, kk, fields, res.filter((x) => x.photo).map((x) => x.photo)) : 0;
    toast((kk ? (!n ? "Zapisano, ale nikt nie jest przypisany: " : L.on ? "Wysłano: " : "Zapisano, brak połączenia z czatem: ") : "Zapisano: ") + FORMS[b]);
  });
}

const FRAME_W = 390, FRAME_H = 844;
const cache = {};
const seenHead = new Set();

class DCLogic {
  constructor() { this.state = {}; this.props = {}; }
  setState(p) { Object.assign(this.state, p); this.__render && this.__render(); }
}

const get = (o, p) => {
  p = p.trim();
  if (p === "true") return true;
  if (p === "false") return false;
  return p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
};
const holes = (s, sc) => s.replace(/\{\{([^}]+)\}\}/g, (m, p) => { const v = get(sc, p); return v == null ? "" : v; });

/* zdarzenia ida przez podmienialna funkcje, zeby element mogl zostac na ekranie, gdy ekran rysuje sie od nowa */
function hear(e, k, f) { const h = e._h || (e._h = {}); if (!(k in h)) e.addEventListener(k, (ev) => { const g = e._h[k]; if (g) g.call(e, ev); }); h[k] = f; }
/* element z data-keep (pasek narzedzi, dolne zakladki, plan) nie znika i nie wraca przy kazdej kresce: poprawiam tylko to, co sie zmienilo */
function same(o, n) {
  const R = (o._a = o._a || {}), an = /animation/;
  for (const a of [...o.attributes]) if (!n.hasAttribute(a.name)) o.removeAttribute(a.name);
  for (const a of n.attributes) { if (a.name === "style" && an.test(a.value) && R.style === a.value) continue; if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); if (a.name === "style") R.style = a.value; }
  const N = n._h || {}; for (const k in o._h || {}) if (!N[k]) o._h[k] = null; for (const k in N) hear(o, k, N[k]);
  if (o.localName === "input" && o.value !== n.value) o.value = n.value;
}
function morph(o, n) {
  same(o, n); if (n.dataset.keep === "own") return; const A = [...o.childNodes], B = [...n.childNodes];
  B.forEach((b, i) => { const a = A[i]; if (!a) o.append(b); else if (a.nodeType === 3 && b.nodeType === 3) { if (a.data !== b.data) a.data = b.data; } else if (a.nodeType === 1 && b.nodeType === 1 && a.localName === b.localName && a.localName !== "select" && a.localName !== "textarea") morph(a, b); else a.replaceWith(b); });
  A.slice(B.length).forEach((a) => a.remove());
}
const KP = "[data-keep]", kids = (e) => [...e.children].filter((c) => c.matches(KP) || c.querySelector(KP)), kk = (c) => c.dataset.keep || "~" + [...c.querySelectorAll(KP)].map((x) => x.dataset.keep).join();
function graft(o, n) {
  const K = {}; kids(o).forEach((c) => { K[kk(c)] = c; }); const on = new Set(), L = [...n.childNodes].map((c) => { const p = c.nodeType === 1 && K[kk(c)]; if (!p || p.localName !== c.localName || on.has(p)) return c; on.add(p); if (c.dataset.keep && c.dataset.keep !== "deep") morph(p, c); else { same(p, c); graft(p, c); } return p; });
  [...o.childNodes].forEach((c) => { if (!on.has(c)) c.remove(); }); let at = o.firstChild; L.forEach((c) => { if (c === at) at = at.nextSibling; else o.insertBefore(c, at); });
}
/* palec na planie: rysowanie ekranu czeka, az go podniesiesz, wiec kreska ani przycisk nie gina w polowie */
const downs = new Set(); let later = null;
const lift = (e) => { if (downs.delete(e.pointerId) && !downs.size && later) setTimeout(() => { const f = later; if (f && !downs.size) { later = null; f(); } }, 60); };
window.addEventListener("pointerdown", (e) => { if (e.isPrimary) downs.clear(); if (e.target.closest && e.target.closest("#frame") && document.querySelector("#frame #vp")) downs.add(e.pointerId); }, true);
["pointerup", "pointercancel"].forEach((k) => window.addEventListener(k, lift, true));

function walk(n, sc, parent) {
  if (n.nodeType === 3) { parent.appendChild(document.createTextNode(holes(n.textContent, sc))); return; }
  if (n.nodeType !== 1) return;
  const t = n.tagName.toLowerCase();
  if (t === "sc-if") {
    if (get(sc, n.getAttribute("value").replace(/[{}]/g, ""))) for (const c of n.childNodes) walk(c, sc, parent);
    return;
  }
  if (t === "sc-for") {
    const list = get(sc, n.getAttribute("list").replace(/[{}]/g, "")) || [];
    const as = n.getAttribute("as");
    for (const it of list) {
      const s2 = Object.assign(Object.create(sc), { [as]: it });
      for (const c of n.childNodes) walk(c, s2, parent);
    }
    return;
  }
  const e = document.createElementNS(n.namespaceURI, n.localName);
  for (const a of n.attributes) {
    let v = a.value;
    if (/^on[a-z]/.test(a.name) && v.indexOf("{{") >= 0) {
      const f = get(sc, v.replace(/[{}]/g, ""));
      if (typeof f === "function") hear(e, a.name.slice(2).toLowerCase(), f);
      continue;
    }
    if (v.indexOf("{{") >= 0) {
      const whole = v.trim().match(/^\{\{([^}]+)\}\}$/);
      if (whole) { const r = get(sc, whole[1]); v = r == null ? "" : String(r); }
      else v = holes(v, sc);
    }
    try { e.setAttribute(a.name, v); } catch {}
  }
  for (const c of n.childNodes) walk(c, sc, e);
  if (t === "select" && e.dataset.opts) try { e.replaceChildren(...JSON.parse(e.dataset.opts).map((x) => new Option(x[1], x[0]))); } catch {}
  if (t === "select" && e.dataset.pills && !e.options.length) e.replaceChildren(...window.IQ.L.rows(e.dataset.pills).map((x) => new Option(x[1], x[0])));
  if (t === "select") S.fill(e); else if (e.classList.contains("dl2")) S.menu(e);
  if ((t === "select" || t === "textarea") && e.hasAttribute("data-value")) e.value = e.getAttribute("data-value");
  parent.appendChild(e);
}

async function load(name) {
  const cgm = /^CzatMoja_(\w+)\.dc\.html$/.exec(name);
  if (cgm) { window.iqCG = cgm[1]; try { sessionStorage.setItem("iqCG", cgm[1]); } catch (e) {} name = "CzatMoja.dc.html"; }
  if (name === "HarmonogramPoprz.dc.html") name = "Harmonogram.dc.html"; /* dawny osobny ekran poprzedniego tygodnia */
  if (name === "PlanMoj.dc.html") name = "Projekt.dc.html"; /* te same narzedzia, plany innej budowy */
  if (cache[name]) return cache[name];
  const kier = name === "DmKierownik.dc.html"; /* konto Kierownik nie ma wlasnego pliku: ten sam ekran rozmowy z podmieniona osoba */
  const res = await fetch("screens/" + (kier ? "DmJaroslawL.dc.html" : name) + "?v=268");
  if (!res.ok) throw new Error("brak ekranu " + name);
  let html = await res.text();
  if (kier) html = html.replace('CHK="Jarosław L."', 'CHK="Kierownik"').replace('rmTo="Jarosław L."', 'rmTo="Kierownik"').replace("<h1>Jarosław L.</h1>", "<h1>Kierownik</h1>").replace(">JL</span><div><small>Rozmowa prywatna · światłowody", ">KI</span><div><small>Rozmowa prywatna · kierownik").replace('"DmJaroslawL.dc.html"', '"DmKierownik.dc.html"');
  const doc = new DOMParser().parseFromString(html, "text/html");
  const dc = doc.querySelector("x-dc");
  const helmet = dc.querySelector("helmet");
  const head = [];
  if (helmet) { head.push(...helmet.children); helmet.remove(); }
  const js = doc.querySelector("script[data-dc-script]").textContent;
  const Component = new Function("DCLogic", js + "\n;return Component;")(DCLogic);
  return (cache[name] = { tpl: dc.innerHTML, head, Component });
}

let root, frame, current = null, token = 0;

const isDesk = () => false;
const IC_PC = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8 21h8M12 16.5V21"/></svg>';
const IC_PH = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>';
function side() {
  let sd = document.getElementById("iqSide");
  if (!isDesk()) { if (sd) sd.remove(); return; }
  if (!sd) { sd = document.createElement("div"); sd.id = "iqSide"; root.prepend(sd); }
  const L = [["Dziś", "Main.dc.html"], ["Tablica", "Tablica.dc.html"], ["Budowa", "Budowa.dc.html"], ["Czat", "Czat.dc.html"], ["Więcej", "Wiecej.dc.html"]];
  sd.style.cssText = "position:fixed;left:0;top:0;bottom:0;width:220px;background:#14213D;color:#fff;display:flex;flex-direction:column;gap:6px;padding:18px 14px;box-sizing:border-box;font:800 15px 'Plus Jakarta Sans',sans-serif;z-index:50";
  sd.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px"><span style="font-size:18px">IQ Ekipa</span><button data-view="mob" aria-label="Wersja mobilna" title="Wersja mobilna" style="width:42px;height:42px;border-radius:12px;border:0;background:#FFC93C;color:#14213D;display:grid;place-items:center;cursor:pointer">' + IC_PH + '</button></div>' +
    L.map(([n, h]) => '<a href="' + h + '" style="color:#fff;text-decoration:none;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.08)">' + n + '</a>').join("") +
    '<div style="margin-top:auto;font:500 12px sans-serif;opacity:.7">Wersja komputerowa</div>';
}
const isFull = () => !!frame.querySelector('button[aria-label="Zamknij pełny ekran"]'); let wasFull = false, fullH = 0;
/* kat obrotu ekranu: 0 pion, 90 i 270 to poziom w jedna i w druga strone */
const angle = () => { const o = window.screen && window.screen.orientation, a = o && typeof o.angle === "number" ? o.angle : window.orientation || 0; return (Math.round(a / 90) * 90 + 360) % 360; };
/* pelny ekran planu: chowam pasek przegladarki i blokuje obracanie. Gdy telefon na to nie pozwala, rysunek i tak stoi w tym samym miejscu na szkle (fit) */
let fsOwn = false; const lockScreen = (on, kier) => {
  const d = document, h = d.documentElement, o = window.screen && window.screen.orientation, lk = () => { try { const p = o && o.lock && o.lock(kier || "portrait-primary"); if (p && p.catch) p.catch(() => {}); } catch {} }; if (!window.matchMedia("(pointer: coarse)").matches) return;
  try { if (on) { if (d.fullscreenElement) return lk(); const f = h.requestFullscreen || h.webkitRequestFullscreen; if (!f) return; const p = f.call(h, { navigationUI: "hide" }); fsOwn = true; if (p && p.then) p.then(lk, () => { fsOwn = false; }); else lk(); } else { if (o && o.unlock) o.unlock(); if (fsOwn && d.fullscreenElement) { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => {}); } fsOwn = false; } } catch {}
};
function fit() {
  const d = isDesk(), vv = window.visualViewport, vw = window.innerWidth, vh = Math.round((vv && vv.height) || window.innerHeight);
  const phone = !d && vw < 700;
  root.style.boxSizing = "border-box";
  /* pelny ekran planu na obroconym telefonie: plan zostaje w tym samym miejscu na szkle i wypelnia ekran, zamiast zmalec */
  const up = !d && !phone && vw > window.innerHeight && window.innerHeight < 600 && isFull(), flip = up && angle() === 270; window.IQ.up = up; window.IQ.flip = flip;
  if (up) {
    const s = window.innerHeight / FRAME_W, H = vw / s;
    frame.style.cssText = "position:absolute;left:0;top:0;transform-origin:0 0;width:" + FRAME_W + "px;height:" + H + "px;--fh:" + H + "px;transform:" + (flip ? "translate(" + vw + "px,0) rotate(90deg)" : "translate(0," + window.innerHeight + "px) rotate(-90deg)") + " scale(" + s + ")";
    root.style.paddingLeft = ""; root.style.background = "#fff"; frame.classList.remove("kb"); return side();
  }
  if (phone) {
    /* telefon: ekran na cala szerokosc, wysokosc = widoczny obszar (klawiatura zabiera miejsce, nic sie nie skaluje w dol) */
    const s = vw / FRAME_W, kb = vh < Math.max(window.screen.height || 0, 600) * 0.72; if (!kb || !fullH) fullH = vh / s; /* klawiatura nie skraca planu na pelnym ekranie */
    frame.style.cssText = "position:absolute;left:0;top:0;transform-origin:0 0;width:" + FRAME_W + "px;height:" + (vh / s) + "px;--fh:" + fullH + "px;transform:scale(" + s + ")";
    if (frame.querySelector("#vp") && current && current.__render) { if (frame._fh !== fullH) { frame._fh = fullH; current.__render(); } }
    root.style.paddingLeft = ""; root.style.background = "#F2F5FA";
    frame.classList.toggle("kb", kb); const ae = document.activeElement; if (kb && ae && ae.closest && ae.closest(".npsh")) requestAnimationFrame(() => ae.scrollIntoView({ block: "nearest" }));
  } else {
    const w = vw - (d ? 220 : 0), s = Math.min(w / FRAME_W, window.innerHeight / FRAME_H, d ? 1.6 : 1.5);
    frame.style.cssText = "transform:scale(" + s + ")"; frame.classList.remove("kb");
    root.style.paddingLeft = d ? "220px" : "";
    root.style.background = d ? "#E3E8F2" : "";
  }
  side();
}
export function mount() {
  root = document.getElementById("proto");
  root.innerHTML = `<div id="frame"></div>`;
  frame = document.getElementById("frame");
  fit(); formsWire(frame);
  /* gorne i dolne menu maja stac w miejscu: nic nie moze przesunac calej aplikacji (scrollIntoView, focus, przeciaganie) */
  { const pin = () => { if (root.scrollTop || root.scrollLeft) { root.scrollTop = 0; root.scrollLeft = 0; } if (window.scrollX || window.scrollY) window.scrollTo(0, 0); if (document.scrollingElement && (document.scrollingElement.scrollTop || document.scrollingElement.scrollLeft)) { document.scrollingElement.scrollTop = 0; document.scrollingElement.scrollLeft = 0; } };
    root.addEventListener("scroll", pin); window.addEventListener("scroll", pin); frame.addEventListener("scroll", () => { frame.scrollTop = 0; frame.scrollLeft = 0; }); if (window.visualViewport) window.visualViewport.addEventListener("scroll", pin); }
  window.IQ.lock = lockScreen; window.IQ.angle = angle; try { window.screen.orientation.addEventListener("change", fit); } catch {} window.addEventListener("orientationchange", () => setTimeout(fit, 60));
  window.addEventListener("resize", fit); if (window.visualViewport) window.visualViewport.addEventListener("resize", fit);
  /* niektore przegladarki po schowaniu paska adresu nie zglaszaja nowej wysokosci: sprawdzam ja tez przy dotknieciu i chwile po zmianie */
  let seen = ""; const again = () => { const v = window.visualViewport, k = window.innerWidth + "x" + Math.round((v && v.height) || window.innerHeight); if (k !== seen) { seen = k; fit(); } }; window.addEventListener("resize", () => [150, 500].forEach((t) => setTimeout(again, t))); root.addEventListener("pointerdown", again, true); root.addEventListener("pointerup", () => setTimeout(again, 350), true);
  root.addEventListener("click", (ev) => {
    const vb = ev.target.closest && ev.target.closest("[data-view]");
    if (vb) { ev.preventDefault(); try { localStorage.setItem("iqView", vb.getAttribute("data-view") === "desk" ? "desk" : "mob"); } catch {} fit(); return; }
    const a = ev.target.closest && ev.target.closest("a[href]");
    if (!a) return;
    const h = a.getAttribute("href");
    if (/^[A-Za-z0-9_]+\.dc\.html(\?.*)?$/.test(h) && (a.getAttribute("aria-label") || "").indexOf("Wróć") === 0) { /* strzalka zawsze cofa do poprzedniego ekranu; numer wpisu w historii zapisuje app.js */ const n = history.state && history.state.n; if (n > 0) { ev.preventDefault(); history.back(); return; } }
    if (tabGo(h)) { ev.preventDefault(); return; }
    if (/^[A-Za-z0-9_]+\.dc\.html(\?.*)?$/.test(h)) { ev.preventDefault(); try { sessionStorage.setItem("iqFrom", location.hash.replace("#", "")); } catch (e) {} location.hash = "#" + h.split("?")[0]; }
  });
}

/* ---------- Zakladki u gory (.seg): przelaczanie podmienia wpis w historii zamiast dodawac nowy, wiec cofanie wraca do menu, z ktorego sie weszlo ---------- */
const navAt = () => (history.state && history.state.n) || 0, navs = () => { try { return JSON.parse(sessionStorage.getItem("iqNav") || "{}"); } catch { return {}; } };
const navNote = () => { try { const N = navs(), n = navAt(); for (const k in N) if (+k > n) delete N[k]; N[n] = location.hash.slice(1) || "Main.dc.html"; sessionStorage.setItem("iqNav", JSON.stringify(N)); } catch {} };
function tabGo(h) {
  const G = new Set([...frame.querySelectorAll(".seg a.sg")].map((a) => a.getAttribute("href")).filter((x) => x && x !== "#")), cur = location.hash.slice(1), n = navAt(); if (!G.has(h)) return false;
  if (h === cur) return true;
  const put = () => { history.replaceState({ n: navAt() }, "", "#" + h); window.dispatchEvent(new HashChangeEvent("hashchange")); };
  if (G.has(cur) || [...frame.querySelectorAll(".seg a.sg.on")].some((a) => a.getAttribute("href") === "#")) { put(); return true; }
  /* ekran szczegolow otwarty z zakladki (np. dzien miesiaca): najpierw krok wstecz do tej zakladki */
  if (n > 0 && G.has(navs()[n - 1])) { window.addEventListener("hashchange", (e) => { e.stopImmediatePropagation(); put(); }, { capture: true, once: true }); history.back(); return true; }
  return false;
}

/* ---------- Zwijanie sekcji (karty) na ekranach Budowa* ---------- */
function collapsible(frame, name) {
  if (!/^Budowa/.test(name)) return;
  if (!document.getElementById("iqf-css")) { const s = document.createElement("style"); s.id = "iqf-css"; s.textContent = ".iqf{display:none!important}"; document.head.appendChild(s); }
  let C = {}; try { C = JSON.parse(localStorage.getItem("iqCol") || "{}"); } catch {}
  const ARR = (up) => '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#14213D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (up ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6") + '"/></svg>';
  frame.querySelectorAll(".body > .card").forEach((card) => {
    let title = card.querySelector(":scope > .t");
    let photo = false;
    if (!title) {
      const img = card.querySelector(':scope > [role="img"]');
      if (!img) return;
      photo = true;
      title = document.createElement("div");
      title.className = "t"; title.textContent = "Zdjęcie wejścia";
      card.insertBefore(title, card.firstChild);
    }
    const key = name + ":" + title.textContent.trim();
    const paint = (fold, btn) => {
      [...card.children].forEach((c) => { if (c !== title && c !== btn) c.classList.toggle("iqf", fold); });
      title.style.cssText = "display:flex;align-items:center;min-height:32px;box-sizing:border-box;font-size:15px;font-weight:800;line-height:1.2;margin:0 0 " + (fold ? 0 : 6) + "px;padding:" + (photo ? "8px 44px 0 12px" : "0 40px 0 0");
      if (photo) title.style.marginBottom = fold ? "0" : "0";
      if (photo) { title.style.paddingBottom = "8px"; title.style.minHeight = "48px"; }
    };
    card.style.position = "relative"; card.style.flex = "none";
    card.style.padding = photo ? "0" : "8px 12px";
    const b = document.createElement("button");
    const setB = (f) => { b.innerHTML = ARR(!f); b.setAttribute("aria-label", (f ? "Rozwiń: " : "Zwiń: ") + title.textContent.trim()); };
    b.style.cssText = "position:absolute;right:10px;top:" + (photo ? 10 : 11) + "px;width:28px;height:28px;border:0;border-radius:50%;background:#E3E8F2;display:grid;place-items:center;padding:0;cursor:pointer";
    paint(!!C[key], b); setB(!!C[key]);
    b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      let c2 = {}; try { c2 = JSON.parse(localStorage.getItem("iqCol") || "{}"); } catch {}
      if (c2[key]) delete c2[key]; else c2[key] = 1;
      try { localStorage.setItem("iqCol", JSON.stringify(c2)); } catch {}
      paint(!!c2[key], b); setB(!!c2[key]);
    });
    card.appendChild(b);
  });
}


/* ---------- Wyszukiwarki i filtry list (ekrany z data-fi) ---------- */
const nrm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l");
function flt(frame) {
  const items = [...frame.querySelectorAll("[data-fi]")];
  if (!items.length) return;
  const q = frame.querySelector('input[type="search"]');
  const sels = [...frame.querySelectorAll("select")].filter((s) => s.options.length > 1);
  const empty = document.createElement("div");
  empty.className = "card"; empty.setAttribute("data-fe", "1");
  empty.style.cssText = "padding:14px;text-align:center;color:#4A5568;font-weight:700;font-size:14px;display:none";
  empty.textContent = "Brak wyników. Zmień wyszukiwanie lub filtry.";
  items[items.length - 1].after(empty);
  const dayNum = (t) => { const m = /(\d{1,2}) (sty|lut|mar|kwi|maj|cze|lip|sie|wrz|paź|lis|gru)/i.exec(t); if (!m) return null; const mo = ["sty","lut","mar","kwi","maj","cze","lip","sie","wrz","paź","lis","gru"].indexOf(m[2].toLowerCase()); return Math.round((new Date(2026, 11, 20) - new Date(mo === 11 ? 2026 : 2026, mo, +m[1])) / 864e5); };
  const apply = () => {
    const term = nrm(q ? q.value : "").trim();
    let shown = 0;
    items.forEach((it) => {
      const txt = nrm(it.textContent);
      let ok = !term || txt.includes(term);
      sels.forEach((s) => {
        if (!ok || s.selectedIndex <= 0) return;
        const lab = s.getAttribute("aria-label"), v = s.value;
        if (lab === "Typ") { const w = nrm(v) === "pdf" ? "pdf" : "jpg"; ok = txt.includes(w); }
        else if (lab === "Data") { const d = dayNum(it.textContent); if (/tydzie/i.test(v)) ok = d !== null && d <= 7; else if (/miesi/i.test(v)) ok = d !== null && d <= 31; }
        else if (lab === "Wysłał") { ok = txt.includes(nrm(v).replace(/\./g, "")); }
        else ok = txt.includes(nrm(v));
      });
      it.style.display = ok ? "" : "none";
      if (ok) shown++;
    });
    empty.style.display = shown ? "none" : "block";
  };
  if (q) q.addEventListener("input", apply);
  sels.forEach((s) => s.addEventListener("change", apply));
}

/* co ekran pamieta po wyjsciu; reszta stanu (otwarte okna, filtry) znika */
const KEEPS = [[/^(Czat|Dm|Zdjecia\.)/, ["added", "edits", "dels", "reacts"]], [/^Auto/, ["fills", "glass", "hist"]], [/^FirmaFaktury/, ["paid", "acc", "cms"]], [/^FirmaWydatki/, ["done"]], [/^ListaKontrolna/, ["ch", "ex", "aw", "pinged"]], [/^Planowanie/, ["ov", "ev", "ax", "nl"]], [/^Harmonogram\./, ["he"]], [/^Materialy/, ["added"]], [/^Powiadomienia/, ["v"]], [/^Tablica/, ["ok"]], [/^(Ekipy|Zamowienie)/, ["d0", "d1"]], [/^Przeczytali/, ["rem"]], [/^ProjektReka/, ["pins", "notes", "strokes", "meas"]]];
/* ekrany, ktore bez serwera firmy moga pokazac tylko przyklad */
const DEMO = { FirmaFaktury: 1, FirmaFinanse: 1, FirmaWydatki: 1, FirmaZakupy: 1, Centrum: 1, MapaFlota: 2, MapaSprzet: 2, Mapa: 2, FinansePremie: 1, HarmonogramDzien: 1, ProfilHarmonogram: 1, Ekipy: 1, Zamowienie: 1, Przeczytali: 1, Zadanie: 1, Integracje: 3 };
const demoBar = (frame, name) => { const d = DEMO[name.replace(".dc.html", "")], b = d && frame.querySelector(".body"); if (!b) return; const e = document.createElement("div"); e.id = "iqDemo"; e.style.cssText = "flex:none;border-radius:12px;background:#FFF1C2;color:#14213D;padding:8px 12px;font:700 12.5px/1.35 'Plus Jakarta Sans',sans-serif"; e.textContent = d === 2 ? "Przykład: prawdziwe pozycje pojawią się po podłączeniu nadajników GPS." : d === 3 ? "Przykład: połączenia zadziałają po uruchomieniu serwera firmy." : "Przykładowe dane. Prawdziwe pojawią się po uruchomieniu serwera firmy."; b.prepend(e); };

/* zakladka Plany: od razu ostatnio otwarty plan albo strona projektu */
const planTab = (name) => {
  const b = name === "ProjektReka.dc.html", x = S.by(S.curId()); if (name !== "PlanyBudowy.dc.html" && !b) return name; const n = b ? "RĘKA" : (x || {}).n || "Hala Wilanów";
  if (b && !window.IQ.plan.lastOf(n) && !window.IQ.plan.forSite(n).length && !window.IQ.prj.forSite(n).length) return name;
  const t = n === "Hala Wilanów" ? "Projekt.dc.html" : "PlanMoj.dc.html"; try { sessionStorage.setItem("iqPlanSite", n); } catch {} history.replaceState(history.state, "", "#" + t); return t;
};
/* rozmowa po przerysowaniu zostaje w tym samym miejscu (menu wiadomosci, reakcje, nowe wiadomosci). Lista jest odwrocona: scrollTop 0 = sam dol, wyzej = liczby ujemne */
const chatPos = (frame, inst) => {
  const rowsOf = () => [...frame.querySelectorAll(".body [data-mid]")], boxOf = (r) => { let p = r && r.parentElement; while (p && p !== frame && !/column-reverse/.test(p.style.flexDirection)) p = p.parentElement; return p === frame ? null : p; };
  const end = (R) => { const r = R[R.length - 1], b = r && r.querySelector("button"); return r ? r.dataset.mid + "|" + ((b && b.getAttribute("aria-label")) || "") : ""; };
  const R = rowsOf(), box = boxOf(R[0]); if (!box) return null;
  const y = (r, b) => r.offsetTop - b.offsetTop - b.scrollTop, st = box.scrollTop, was = inst._sel || 0, sel = inst.state.sel || 0, last = end(R);
  const seen = (r) => { const t = y(r, box); return t + r.offsetHeight > 0 && t < box.clientHeight; }, pick = (id) => id && R.find((r) => r.dataset.mid === String(id) && seen(r));
  const a = pick(sel) || pick(was) || R.find((r) => seen(r) && y(r, box) >= 0) || R.find(seen), id = a && a.dataset.mid, top = a && y(a, box);
  return () => {
    const N = rowsOf(), b = boxOf(N[0]); if (!b) return;
    const mine = end(N) !== last && N.length > R.length && /\bpr-m\b/.test(N[N.length - 1].className);
    if (mine || (st > -2 && sel === was)) { b.scrollTop = 0; return; }
    const n = id && N.find((r) => r.dataset.mid === id); if (!n) { b.scrollTop = st; return; }
    b.scrollTop += y(n, b) - top;
    /* menu otwarte przy samym dole: podjezdza tylko tyle, zeby bylo je widac */
    if (sel && sel !== was && id === String(sel)) { const over = y(n, b) + n.offsetHeight + 4 - b.clientHeight; if (over > 0) b.scrollTop += over; }
  };
};
export async function show(name) {
  name = planTab(name); navNote(); const my = ++token;
  const AC = window.IQ.ac;
  if (AC && AC.locked(name)) { current = { state: {}, setState() {}, __render() { if (!AC.locked(name)) show(name); } }; AC.lock(frame, name); return; }
  let pg;
  try { pg = await load(name); }
  catch (e) { frame.innerHTML = `<div style="padding:30px;font-family:sans-serif">Nie znaleziono ekranu.<br><a href="#Main.dc.html">Wróć do początku</a></div>`; return; }
  if (my !== token) return;
  for (const h of pg.head) {
    const key = h.outerHTML;
    if (!seenHead.has(key)) { seenHead.add(key); document.head.appendChild(h.cloneNode(true)); }
  }
  const inst = new pg.Component();
  const tmp = document.createElement("div");
  tmp.innerHTML = pg.tpl;
  const render = () => {
    if (AC && AC.locked(name)) { show(name); return; }
    if (downs.size && frame._inst === inst) { later = () => { if (current === inst) render(); }; return; } if (frame._inst === inst) later = null;
    const ae = document.activeElement;
    let idx = -1, ss = 0, se = 0;
    if (ae && frame.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) {
      idx = [...frame.querySelectorAll("input,textarea,select")].indexOf(ae);
      try { ss = ae.selectionStart; se = ae.selectionEnd; } catch {}
    }
    const top = frame.firstElementChild;
    const scrolls = top ? [...top.querySelectorAll("*")].filter((x) => x.scrollTop > 0).map((x) => [x.className, x.scrollTop]) : [];
    const chat = frame._inst === inst ? chatPos(frame, inst) : null;
    /* okno, ktore juz bylo na ekranie, nie wjezdza drugi raz (mryganie); krecace sie kolko kreci sie dalej */
    const anim = () => [...frame.querySelectorAll('[style*="animation"]')].map((e) => [e, e.style.animationName, e.style.animationIterationCount]), was = new Set(anim().map((a) => a[1]));
    const frag = document.createDocumentFragment();
    const vals = inst.renderVals();
    for (const c of tmp.childNodes) walk(c, vals, frag);
    if (frame._inst === inst && frame.querySelector(KP)) graft(frame, frag); else frame.replaceChildren(frag); frame._inst = inst;
    anim().forEach(([e, n, c]) => { if (c === "infinite") e.style.animationDelay = "-" + Math.round(performance.now()) + "ms"; else if (was.has(n)) e.style.animationName = "none"; });
    if (isFull() !== wasFull) { wasFull = !wasFull; lockScreen(wasFull); if (window.innerWidth >= 700) fit(); }
    collapsible(frame, name);
    flt(frame);
    forms(frame, name); demoBar(frame, name); try { window.IQ.plan.mount(frame, inst); } catch {} try { window.IQ.look.mount(frame, name); } catch {} try { window.IQ.prj.mount(frame); } catch {} try { window.IQ.wheel.mount(frame, name); } catch (e) { console.warn("kolo", e); } try { window.IQ.gry && window.IQ.gry.mount(frame, name); } catch (e) { console.warn("gry", e); } try { window.IQ.tp.mount(frame); } catch (e) { console.warn("godziny", e); } try { window.IQ.board.mount(frame); } catch (e) { console.warn("tablica", e); } try { window.IQ.day.mount(frame); } catch (e) { console.warn("dzien", e); } try { window.IQ.dzis && window.IQ.dzis.mount(frame, name); } catch (e) { console.warn("kafle", e); } try { window.IQ.fab.mount(frame, name); } catch (e) { console.warn("przycisk", e); } try { AC.apply(frame, name); } catch (e) { console.warn("dostep", e); }
    try { const t = window.IQ.chat.total(); frame.querySelectorAll(".tabs .ud").forEach((d) => { d.style.display = t > 0 ? "" : "none"; }); } catch {}
    for (const [cls, st] of scrolls) { const el = cls && frame.querySelector("." + String(cls).trim().split(/\s+/).join(".")); if (el) el.scrollTop = st; }
    inst._sel = inst.state.sel || 0; if (chat) chat();
    if (idx >= 0) {
      const el = frame.querySelectorAll("input,textarea,select")[idx];
      if (el) { el.focus(); try { el.setSelectionRange(ss, se); } catch {} }
    }
  };
  const KEEP = KEEPS.find((k) => k[0].test(name));
  if (KEEP) {
    const PK = KEEP[1], key = "iqSt:" + name;
    try { Object.assign(inst.state, JSON.parse(localStorage.getItem(key) || "{}")); } catch {}
    const ss0 = inst.setState.bind(inst);
    inst.setState = (p) => { ss0(p); try { const o = {}; for (const k of PK) if (inst.state[k] !== undefined) o[k] = inst.state[k]; localStorage.setItem(key, JSON.stringify(o)); } catch {} };
  }
  if (/^Dm/.test(name)) { const r = window.IQ.mm && window.IQ.mm.take(name); if (r) inst.state.reply = r; }
  inst.__render = render;
  current = inst;
  render();
}

/* ---------- Wspolny magazyn danych (localStorage) dla ekranow ---------- */
const SITES_INFO = [
  { n: "Hala Wilanów", t: "elektryka", a: "ul. Przyczółkowa 15, Warszawa", task: "Układanie tras kablowych", c: "#2F6FED" },
  { n: "Światłowód Ursynów", t: "światłowód", a: "ul. Kajakowa 7, Warszawa", task: "Spawanie włókien", c: "#12805A" },
  { n: "Biurowiec Mokotów", t: "elektryka", a: "ul. Służewiecka 22, Warszawa", task: "Pomiary i odbiór", c: "#C2410C" },
  { n: "Szkoła", t: "elektryka", a: "ul. Szkolna 3, Warszawa", task: "Trasy kablowe w korytarzach", c: "#7C3AED" },
  { n: "RĘKA", t: "światłowód", a: "lokalizacja do uzupełnienia", task: "Wdmuchiwanie kabla", c: "#0E7490" }
];
const siteInfos = () => S.all().map((x) => { const b = SITES_INFO.find((y) => y.n === x.n); return b ? (x.ed ? { ...b, t: (x.ty || b.t).toLowerCase(), a: x.a || b.a } : b) : { n: x.n, t: (x.ty || "").toLowerCase(), a: x.a || "lokalizacja do uzupełnienia", task: "", c: "#BE123C" }; });
const W = "Hala Wilanów", U = "Światłowód Ursynów", M = "Biurowiec Mokotów";
const hm = (h, m = 0) => h * 60 + m;
const SEED = {
  1: [[U, hm(8)]], 2: [[W, hm(8, 30)]], 3: [[W, hm(4, 30)], [M, hm(8)]], 4: [[W, hm(8, 30)]],
  7: [[U, hm(8)]], 8: [[W, hm(8, 30)]], 9: [[U, hm(8)]], 10: [[W, hm(8, 30)]], 11: [[U, hm(8)]],
  12: [[M, hm(6)]], 14: [[U, hm(8)]], 15: [[M, hm(6)], [W, hm(2)]], 16: [[W, hm(8, 30)]],
  17: [[W, hm(7, 45)]], 18: [[W, hm(8, 10)]], 21: [[W, hm(4, 12)]]
};
const SKEY = "iqD2";
const pad = (n) => String(n).padStart(2, "0");
/* dni sa zapisane jako RRRR-MM-DD; "dzis" liczymy za kazdym razem, bo aplikacja bywa otwarta przez polnoc */
const isoD = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const okD = (v) => /^\d{4}-\d\d-\d\d$/.test(v || "") && isoD(new Date(v + "T12:00:00")) === v;
const dkey = (d) => (okD(d) ? d : isoD());
const plusD = (k, n) => { const d = new Date(k + "T12:00:00"); d.setDate(d.getDate() + n); return isoD(d); };
const MG = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"], ML = ["styczniu", "lutym", "marcu", "kwietniu", "maju", "czerwcu", "lipcu", "sierpniu", "wrześniu", "październiku", "listopadzie", "grudniu"], WDN = ["Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota", "Niedziela"];
const dl = (k) => { k = dkey(k); return WDN[dow(k)] + ", " + +k.slice(8) + " " + MG[+k.slice(5, 7) - 1] + (k.slice(0, 4) === isoD().slice(0, 4) ? "" : " " + k.slice(0, 4)); };
/* dni ustawowo wolne w Polsce, razem z ruchomymi */
const holiday = (k) => {
  if (["01-01", "01-06", "05-01", "05-03", "08-15", "11-01", "11-11", "12-24", "12-25", "12-26"].includes(k.slice(5))) return true;
  const y = +k.slice(0, 4), a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114, e = y + "-" + pad(Math.floor(n / 31)) + "-" + pad(n % 31 + 1);
  return [e, plusD(e, 1), plusD(e, 49), plusD(e, 60)].includes(k);
};
const monthDays = (ym = isoD().slice(0, 7)) => Array.from({ length: new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0).getDate() }, (_, i) => ym + "-" + pad(i + 1));
/* przykladowe wpisy z dawnej makiety; sluza tylko do usuniecia ich z telefonow, na ktorych juz sa */
function sample() {
  const days = {};
  let id = 1;
  for (const [d, list] of Object.entries(SEED)) {
    let t = hm(7);
    days["2026-12-" + pad(d)] = list.map(([s, m]) => { const e = { id: id++, s, f: t, t: t + m }; t += m; return e; });
  }
  return days;
}
const seed = () => ({ v: 2, site: W, days: {}, nid: 1, me: { name: "Piotr Wiśniewski", role: "Elektryk", rate: 40 }, exp: null, crew: null });
function clean(x) {
  if (x.v >= 2) return x; const P = sample();
  Object.keys(P).forEach((k) => { if (!x.days[k]) return; x.days[k] = x.days[k].filter((e) => !P[k].some((q) => q.id === e.id && q.f === e.f && q.t === e.t)); if (!x.days[k].length) delete x.days[k]; });
  x.v = 2; try { localStorage.setItem(SKEY, JSON.stringify(x)); } catch {} return x;
}
let _st = null;
function st() {
  if (_st) return _st;
  try { _st = JSON.parse(localStorage.getItem(SKEY)); } catch { _st = null; }
  _st = !_st || !_st.days ? seed() : clean(_st);
  /* imie i rola: raz po zalogowaniu danej osoby ustawiamy z listy ekipy, potem mozna zmieniac w edycji profilu */
  try { const n = localStorage.getItem("iqName"); if (n && _st.me && localStorage.getItem("iqMeFor") !== n) { _st.me.name = n; const c = (_st.crew || []).find((x) => x[1] === n); if (c) _st.me.role = c[2][0].toUpperCase() + c[2].slice(1); localStorage.setItem("iqMeFor", n); localStorage.setItem(SKEY, JSON.stringify(_st)); } } catch {}
  return _st;
}
function save() { try { localStorage.setItem(SKEY, JSON.stringify(_st)); } catch {} }
const parseT = (s) => {
  const m = String(s).trim().replace(".", ":").match(/^(\d{1,2})(?::(\d{2}))?$/);
  if (!m) return null;
  const h = +m[1], mi = +(m[2] || 0);
  if (h > 24 || mi > 59) return null;
  return h * 60 + mi;
};
const fmt = (min) => `${Math.floor(min / 60)}:${pad(min % 60)}`;
const fmtT = (min) => `${Math.floor(min / 60)}:${pad(min % 60)}`;
const dow = (d) => (new Date(dkey(d) + "T12:00:00").getDay() + 6) % 7; // 0 = pn
const dayMin = (d) => (st().days[dkey(d)] || []).reduce((a, e) => a + (e.t - e.f), 0);
const dayPay = (d) => {
  const m = dayMin(d);
  if (!m) return 0;
  const rate = st().me.rate;
  return Math.round((m / 60) * rate * (dow(d) === 5 ? 1.5 : 1)) + (m > 720 ? 45 : 0);
};
const SITE_PAL=["#DCE6FB","#D6EEF5","#FFE3D1","#D9F0DF","#F9DCE6","#E8F2C8","#EBDCCB","#CFD8E8","#BFD7FF","#A8E0D6","#FFD0A8","#BFE8B0","#FFC2D4","#D8E88A","#D9B99B","#B8C4D9","#C9E4F7","#9FD6C4","#FFBFA3","#F0C7F0"];
const SITE_DEF={"Hala Wilanów":"#DCE6FB","Światłowód Ursynów":"#D6EEF5","Biurowiec Mokotów":"#FFE3D1","Szkoła":"#D9F0DF","RĘKA":"#F9DCE6"};
const siteCols=()=>{let c={};try{c=JSON.parse(localStorage.getItem("iqSiteCol")||"{}");}catch(e){}
 let L=[];try{L=JSON.parse(localStorage.getItem("wSites")||"[]");}catch(e){}
 const o=Object.assign({},SITE_DEF);L.forEach((x,i)=>{if(x.n&&!o[x.n])o[x.n]=x.col||SITE_PAL[(5+i)%SITE_PAL.length];});return Object.assign(o,c);};
const setSiteCol=(n,col)=>{let c={};try{c=JSON.parse(localStorage.getItem("iqSiteCol")||"{}");}catch(e){}c[n]=col;try{localStorage.setItem("iqSiteCol",JSON.stringify(c));}catch(e){}};
const STK=[{"id":"b02","name":"Kebab król","img":"b02.webp","cat":"j"},{"id":"b03","name":"Idziemy do sklepu?","img":"b03.webp","cat":"j"},{"id":"j01","name":"Energetyk","img":"j01.webp","cat":"j"},{"id":"j02","name":"Snusy","img":"j02.webp","cat":"j"},{"id":"s13","name":"Pingwin energetyk","img":"s13.webp","cat":"j"},{"id":"s03","name":"Żaba myśli","img":"s03.webp","cat":"m"},{"id":"s05","name":"Żaba OK","img":"s05.webp","cat":"m"},{"id":"s07","name":"Kot gangster","img":"s07.webp","cat":"m"},{"id":"s08","name":"Gołąb cool","img":"s08.webp","cat":"m"},{"id":"s09","name":"Kapibara","img":"s09.webp","cat":"m"},{"id":"s10","name":"Gęś wrzeszczy","img":"s10.webp","cat":"m"},{"id":"s12","name":"Szkielet","img":"s12.webp","cat":"m"},{"id":"s18","name":"Troll","img":"s18.webp","cat":"m"},{"id":"s19","name":"Kot w szoku","img":"s19.webp","cat":"m"},{"id":"s21","name":"Krasnal dab","img":"s21.webp","cat":"m"},{"id":"s23","name":"Kot płacze","img":"s23.webp","cat":"m"},{"id":"p01","name":"Małpa na koparce","img":"p01.webp","cat":"p"},{"id":"p02","name":"Małpa z łopatą","img":"p02.webp","cat":"p"},{"id":"p03","name":"Dzik palacz","img":"p03.webp","cat":"p"},{"id":"p04","name":"Żaba kciuk","img":"p04.webp","cat":"p"},{"id":"p05","name":"Kret z młotem","img":"p05.webp","cat":"p"},{"id":"p06","name":"Żaba na taczce","img":"p06.webp","cat":"p"},{"id":"p07","name":"Szop z cegłą","img":"p07.webp","cat":"p"},{"id":"p08","name":"Kot z planem","img":"p08.webp","cat":"p"},{"id":"p09","name":"Gołąb z rulonem","img":"p09.webp","cat":"p"},{"id":"p10","name":"Jeż spawacz","img":"p10.webp","cat":"p"},{"id":"p11","name":"Małpa z betoniarką","img":"p11.webp","cat":"p"},{"id":"p12","name":"Kot śpi na cegłach","img":"p12.webp","cat":"p"},{"id":"p13","name":"Dzik z megafonem","img":"p13.webp","cat":"p"},{"id":"p14","name":"Żaba z projektem","img":"p14.webp","cat":"p"},{"id":"p15","name":"Pingwin z poziomicą","img":"p15.webp","cat":"p"},{"id":"p16","name":"Kret w dołku","img":"p16.webp","cat":"p"},{"id":"p17","name":"Pies z młotkiem","img":"p17.webp","cat":"p"},{"id":"p18","name":"Szkielet murarz","img":"p18.webp","cat":"p"},{"id":"p19","name":"Gęś z rurą","img":"p19.webp","cat":"p"},{"id":"p20","name":"Żaba zmęczona","img":"p20.webp","cat":"p"},{"id":"p21","name":"Nie da się! Przyjadą następni i zrobią","img":"p21.webp","cat":"p"},{"id":"z01","name":"Betoniarka","img":"z01.webp","cat":"z"},{"id":"z02","name":"Murek z kielnią","img":"z02.webp","cat":"z"},{"id":"z03","name":"Taczka z ziemią","img":"z03.webp","cat":"z"},{"id":"z04","name":"Pachołek","img":"z04.webp","cat":"z"},{"id":"z05","name":"Barierka","img":"z05.webp","cat":"z"},{"id":"z06","name":"Znak roboty","img":"z06.webp","cat":"z"},{"id":"z07","name":"Żuraw","img":"z07.webp","cat":"z"},{"id":"z08","name":"Budowa","img":"z08.webp","cat":"z"},{"id":"z09","name":"Toaleta WC","img":"z09.webp","cat":"z"},{"id":"z10","name":"Miarka","img":"z10.webp","cat":"z"},{"id":"z11","name":"Poziomica","img":"z11.webp","cat":"z"},{"id":"z12","name":"Plan domu","img":"z12.webp","cat":"z"},{"id":"z13","name":"Kask w okularach","img":"z13.webp","cat":"z"},{"id":"z14","name":"Pustaki","img":"z14.webp","cat":"z"}];
const lsj = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "") || d; } catch (e) { return d; } };
const lss = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const stkAll = () => { const del = lsj("iqStkDel", []), cat = lsj("iqStkCat", {}), cu = lsj("iqStkCustom", []); return STK.filter((s) => del.indexOf(s.id) < 0).map((s) => Object.assign({}, s, { cat: cat[s.id] || s.cat })).concat(cu.map((s) => Object.assign({}, s, { cat: cat[s.id] || s.cat }))); };
const stSrc = (id) => { const s = STK.find((x) => x.id === id) || lsj("iqStkCustom", []).find((x) => x.id === id); return s ? (s.img ? "stickers/" + s.img : (s.src || ("data:image/svg+xml;utf8," + encodeURIComponent(s.svg || "")))) : ""; };
const stkDel = (id) => { const cu = lsj("iqStkCustom", []); if (cu.some((x) => x.id === id)) lss("iqStkCustom", cu.filter((x) => x.id !== id)); else { const d = lsj("iqStkDel", []); if (d.indexOf(id) < 0) d.push(id); lss("iqStkDel", d); } };
const stkSetCat = (id, c) => { const m = lsj("iqStkCat", {}); m[id] = c; lss("iqStkCat", m); };
const stkAdd = (name, cat, src) => { const cu = lsj("iqStkCustom", []); cu.push({ id: "u" + Date.now().toString(36), name, cat, src }); lss("iqStkCustom", cu); };
const BASE_CATS = [["m", "Miny"], ["j", "Jedzenie"], ["p", "Praca"], ["z", "Znaki"], ["u", "Moje"]];
const catSt = () => Object.assign({ order: BASE_CATS.map((c) => c[0]), names: {}, custom: [], gone: [] }, lsj("iqStkCats", {}));
const stkCats = () => { const S = catSt(), all = BASE_CATS.concat(S.custom.map((c) => [c.id, c.name])); return S.order.filter((id) => all.some((c) => c[0] === id) && S.gone.indexOf(id) < 0).map((id) => ({ id, name: S.names[id] || all.find((c) => c[0] === id)[1] })); };
const stkCatAdd = (name) => { const S = catSt(), id = "c" + Date.now().toString(36); S.custom.push({ id, name }); S.order.push(id); lss("iqStkCats", S); return id; };
const stkCatMove = (id, d) => { const S = catSt(), vis = stkCats().map((c) => c.id), i = vis.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= vis.length) return false; const a = S.order.indexOf(vis[i]), b = S.order.indexOf(vis[j]); S.order[a] = vis[j]; S.order[b] = vis[i]; lss("iqStkCats", S); return true; };
const stkCatRename = (id, name) => { const S = catSt(); S.names[id] = String(name).slice(0, 18); lss("iqStkCats", S); };
const stkCatDel = (id) => { const to = "arch"; stkAll().filter((k) => k.cat === id).forEach((k) => stkSetCat(k.id, to)); const S = catSt(); S.order = S.order.filter((x) => x !== id); if (BASE_CATS.some((c) => c[0] === id)) S.gone.push(id); else S.custom = S.custom.filter((c) => c.id !== id); lss("iqStkCats", S); return true; };
const stkRestore = () => lss("iqStkDel", []);
const stkDelCount = () => lsj("iqStkDel", []).length;
const CATALOG = [["Kabel YDY 5x16","m",0],["Kabel YDY 3x2,5","m",450],["Rura RL 20","m",200],["Puszka podtynkowa","szt.",36],["Złączki WAGO 3-żyłowe","op.",30],["Opaski zaciskowe 200 mm","op.",12],["Gniazdo 230 V","szt.",18],["Włącznik pojedynczy","szt.",22],["Światłowód 12J","m",1200],["Adapter SC/APC","szt.",40],["Kabel światłowodowy 24J","m",2400],["Mufa światłowodowa","szt.",6],["Patchcord SC/APC 2 m","szt.",25],["Pigtail SC/APC","szt.",80],["Osłonki spawu","op.",5],["Rura HDPE 40 mm","m",600],["Wyłącznik B16","szt.",48],["Wyłącznik RCD 40A","szt.",9],["Przewód H07V-K 2,5","m",800],["Peszel 20 mm","m",350],["Korytko kablowe 100","m",60],["Rozdzielnica 48 mod.","szt.",2],["Złączka WAGO 221 2-żyłowe","op.",1],["Złączka WAGO 221 3-żyłowe","op.",10],["Złączka WAGO 221 4-żyłowe","op.",22],["Złączka WAGO 221 5-żyłowe","op.",35],["Złączka WAGO 221 8-żyłowe","op.",4],["Złączka WAGO 222 dźwigniowa 2-żyłowa","op.",5],["Złączka WAGO 222 dźwigniowa 3-żyłowa","op.",28],["Złączka WAGO 222 dźwigniowa 5-żyłowa","op.",6],["Złączka WAGO 773 push-wire 2-żyłowa","op.",10],["Złączka WAGO 773 push-wire 3-żyłowa","op.",16],["Złączka WAGO 773 push-wire 4-żyłowa","op.",2],["Złączka WAGO 773 push-wire 5-żyłowa","op.",1],["Złączka WAGO 773 push-wire 8-żyłowa","op.",14],["Złączka WAGO 2273 uniwersalna 3-żyłowa","op.",13],["Złączka WAGO 2273 uniwersalna 5-żyłowa","op.",4],["Złączka WAGO 243 do puszek","op.",4],["Listwa zaciskowa WAGO 2002","op.",3],["Puszka podtynkowa fi 60 płytka","szt.",117],["Puszka podtynkowa fi 60 głęboka","szt.",27],["Puszka podtynkowa fi 60 gipsowa","szt.",71],["Puszka podtynkowa podwójna fi 60","szt.",33],["Puszka podtynkowa potrójna","szt.",151],["Puszka natynkowa 80x80 IP20","szt.",3],["Puszka natynkowa IP44 hermetyczna","szt.",25],["Puszka natynkowa IP65 hermetyczna 100x100","szt.",154],["Puszka natynkowa IP65 hermetyczna 150x110","szt.",41],["Puszka rozgałęźna fi 80","szt.",67],["Puszka rozgałęźna 100x100 z zaciskami","szt.",171],["Puszka instalacyjna do betonu fi 60","szt.",170],["Puszka teletechniczna 150x150","szt.",159],["Puszka podłogowa 3-modułowa","szt.",25],["Puszka światłowodowa natynkowa 2 gniazda","szt.",157],["Puszka montażowa do płyt GK 2-krotna","szt.",159],["Puszka na szynę DIN","szt.",1],["Puszka przyłączeniowa solarowa","szt.",22],["Kołek rozporowy 6x30","op.",9],["Kołek rozporowy 6x40","op.",3],["Kołek rozporowy 6x50","op.",19],["Kołek rozporowy 8x40","op.",29],["Kołek rozporowy 8x60","op.",6],["Kołek rozporowy 8x80","op.",11],["Kołek rozporowy 10x60","op.",15],["Kołek rozporowy 10x80","op.",6],["Kołek rozporowy 10x100","op.",19],["Kołek rozporowy 12x100","op.",0],["Wkręt do drewna 3.5x25","op.",20],["Wkręt do drewna 3.5x35","op.",11],["Wkręt do drewna 4x40","op.",19],["Wkręt do drewna 4.5x50","op.",23],["Wkręt do drewna 5x50","op.",7],["Wkręt do drewna 5x60","op.",5],["Wkręt do drewna 6x80","op.",20],["Wkręt do płyt GK 3.5x25","op.",20],["Wkręt do płyt GK 3.5x35","op.",22],["Wkręt do płyt GK 3.5x45","op.",8],["Wkręt samowiercący do blachy 4.2x13","op.",3],["Wkręt samowiercący do blachy 4.8x19","op.",5],["Wkręt samowiercący do blachy 4.8x25","op.",19],["Wkręt samowiercący do blachy 6.3x32","op.",24],["Śruba z łbem sześciokątnym M6x20","op.",3],["Śruba z łbem sześciokątnym M6x40","op.",19],["Śruba z łbem sześciokątnym M8x25","op.",2],["Śruba z łbem sześciokątnym M8x40","op.",20],["Śruba z łbem sześciokątnym M8x60","op.",7],["Śruba z łbem sześciokątnym M10x40","op.",16],["Śruba z łbem sześciokątnym M10x80","op.",18],["Nakrętka M6 ocynk","op.",3],["Podkładka M6 ocynk","op.",11],["Nakrętka M8 ocynk","op.",15],["Podkładka M8 ocynk","op.",19],["Nakrętka M10 ocynk","op.",15],["Podkładka M10 ocynk","op.",12],["Nakrętka M12 ocynk","op.",10],["Podkładka M12 ocynk","op.",8],["Kotwa wklejana/rozporowa M8x80","szt.",56],["Kotwa wklejana/rozporowa M10x100","szt.",188],["Kotwa wklejana/rozporowa M12x120","szt.",72],["Kołek szybkiego montażu 8x40","op.",1],["Kołek szybkiego montażu 10x50","op.",20],["Kołek szybkiego montażu 6x30","op.",11],["Kołek do płyt GK metalowy Molly","op.",18],["Kołek do płyt GK motylkowy","op.",17],["Gwoździe do kołków 6x60","op.",7],["Pręt gwintowany M8 1 m","szt.",67],["Pręt gwintowany M10 1 m","szt.",46],["Szyna montażowa C 41x41 2 m","szt.",43],["Obejma metalowa 20 mm","szt.",57],["Obejma metalowa 32 mm","szt.",80],["Przewód H07V-K 1,5 czarny","m",1],["Przewód H07V-K 1,5 niebieski","m",906],["Przewód H07V-K 2,5 czarny","m",387],["Przewód H07V-K 2,5 niebieski","m",750],["Przewód H07V-K 2,5 żółto-zielony","m",361],["Przewód H07V-K 4 czarny","m",1051],["Przewód H07V-K 6 żółto-zielony","m",913],["Przewód H07V-K 10 żółto-zielony","m",130],["Przewód H07V-U 2,5 czerwony","m",208],["Przewód H07V-U 1,5 biały","m",1192],["Przewód YDY 2x1,5","m",692],["Przewód YDY 3x1,5","m",1],["Przewód YDY 3x2,5","m",767],["Przewód YDY 5x2,5","m",1067],["Przewód YDY 5x1,5","m",984],["Przewód YDYp 3x1,5","m",190],["Przewód YDYp 3x2,5","m",241],["Przewód YDYp 5x2,5","m",602],["Przewód YDYżo 3x1,5","m",1020],["Przewód YDYżo 5x2,5","m",183],["Przewód YDYżo 5x4","m",174],["Przewód YDYżo 5x6","m",684],["Kabel YKY 3x2,5","m",3],["Kabel YKY 5x4","m",632],["Kabel YKY 5x6","m",840],["Kabel YKY 5x10","m",760],["Kabel YKY 5x16","m",96],["Kabel YKY 4x25","m",995],["Kabel YKY 4x35","m",777],["Kabel YKY 4x50","m",394],["Kabel YKXS 5x16","m",289],["Przewód OMY 2x0,75","m",1061],["Przewód OMY 3x1,5","m",170],["Przewód OWY 3x1,5","m",3],["Przewód OWY 5x1,5","m",638],["Przewód LgY 1,5 czarny","m",314],["Przewód LgY 6 czarny","m",557],["Przewód LgY 16 żółto-zielony","m",864],["Kabel HDGs 2x1,5 PH90","m",850],["Kabel HTKSH 1x2x0,8 PH90","m",1066],["Przewód YTKSY 4x2x0,5","m",215],["Przewód YTKSY 10x2x0,5","m",390],["Przewód YnTKSY 2x2x0,8","m",969],["Kabel UTP kat. 5e","m",872],["Kabel UTP kat. 6","m",2],["Kabel FTP kat. 6 zewnętrzny","m",619],["Kabel S/FTP kat. 6A","m",330],["Kabel koncentryczny RG6","m",931],["Kabel koncentryczny RG11","m",1176],["Przewód głośnikowy 2x1,5","m",620],["Przewód sterowniczy LiYY 4x0,5","m",900],["Przewód YLY 7x1,5","m",784],["Kabel ziemny YAKY 4x16","m",829],["Linka stalowa 3 mm ocynk","m",522],["Bednarka ocynkowana 25x4","m",359],["Drut uziemiający FeZn 8 mm","m",3],["Taśma izolacyjna PVC 19 mm czarna","szt.",27],["Taśma izolacyjna PVC 19 mm biała","szt.",24],["Taśma izolacyjna PVC 19 mm czerwona","szt.",34],["Taśma izolacyjna PVC 19 mm niebieska","szt.",89],["Taśma izolacyjna PVC 19 mm żółta","szt.",34],["Taśma izolacyjna PVC 19 mm zielona","szt.",6],["Taśma izolacyjna PVC 19 mm żółto-zielona","szt.",67],["Taśma izolacyjna PVC 19 mm brązowa","szt.",111],["Taśma izolacyjna PVC 15 mm czarna","szt.",80],["Taśma izolacyjna PVC 25 mm czarna","szt.",28],["Taśma ostrzegawcza biało-czerwona 50 m","szt.",1],["Taśma ostrzegawcza niebieska do kabli 50 m","szt.",41],["Taśma ostrzegawcza do światłowodów pomarańczowa 50 m","szt.",5],["Taśma montażowa dwustronna","szt.",23],["Taśma aluminiowa 50 mm","szt.",58],["Taśma samowulkanizująca 19 mm","szt.",73],["Taśma teflonowa","szt.",52],["Taśma Kapton 19 mm","szt.",83],["Taśma tkaninowa srebrna 48 mm","szt.",77],["Taśma malarska 38 mm","szt.",45],["Taśma bitumiczna do uziemień","szt.",21],["Taśma perforowana montażowa 12 mm","szt.",2],["Taśma do oznaczania opaska-etykieta","szt.",70],["Taśma kablowa do przeciągania","szt.",84],["Taśma pakowa brązowa 48 mm","szt.",88],["Taśma elektroizolacyjna ognioodporna","szt.",91],["Taśma spawalnicza do światłowodów","szt.",99],["Opaska zaciskowa 100x2,5 czarna","op.",6],["Opaska zaciskowa 140x3,6 czarna","op.",32],["Opaska zaciskowa 140x3,6 biała","op.",60],["Opaska zaciskowa 200x3,6 czarna","op.",58],["Opaska zaciskowa 200x3,6 biała","op.",52],["Opaska zaciskowa 200x4,8 czarna","op.",2],["Opaska zaciskowa 250x4,8 czarna","op.",46],["Opaska zaciskowa 300x4,8 czarna","op.",54],["Opaska zaciskowa 300x4,8 biała","op.",38],["Opaska zaciskowa 370x4,8 czarna","op.",28],["Opaska zaciskowa 430x7,6 czarna","op.",28],["Opaska zaciskowa 540x7,6 czarna","op.",28],["Opaska zaciskowa 780x9 czarna","op.",28],["Opaska kablowa UV odporna 200x4,8","op.",9],["Opaska samozaciskowa rzep 20 mm","szt.",35],["Opaska metalowa nierdzewna 150 mm","szt.",45],["Peszel 16 mm","m",0],["Rura RL 16 mm","m",51],["Rura RL 20 mm","m",54],["Peszel 25 mm","m",126],["Rura RL 25 mm","m",245],["Peszel 32 mm","m",103],["Rura RL 32 mm","m",76],["Peszel 40 mm","m",194],["Peszel 50 mm","m",327],["Rura HDPE 50 mm","m",2],["Rura HDPE 63 mm","m",50],["Rura HDPE 110 mm","m",1210],["Rura osłonowa dwudzielna 32","m",97],["Rura osłonowa dwudzielna 40","m",294],["Rura osłonowa dwudzielna 50","m",71],["Rura osłonowa dwudzielna 110","m",206],["Mikrorura 10/6","m",2613],["Mikrorura 12/8","m",204],["Mikrorura 14/10","m",388],["Listwa kablowa 25x16 biała","m",63],["Listwa kablowa 40x25 biała","m",0],["Listwa kablowa 60x40 biała","m",48],["Listwa kablowa 100x60 biała","m",74],["Korytko kablowe perforowane 50","m",98],["Korytko kablowe perforowane 100","m",164],["Korytko kablowe perforowane 200","m",103],["Korytko kablowe perforowane 300","m",131],["Drabinka kablowa 50","m",20],["Drabinka kablowa 100","m",19],["Uchwyt do peszla 16 mm","szt.",1049],["Uchwyt do peszla 20 mm","szt.",1004],["Uchwyt do peszla 25 mm","szt.",2],["Uchwyt do peszla 32 mm","szt.",1040],["Kształtka łącząca do peszla 20","szt.",169],["Złączka do rury RL 20","szt.",53],["Mufa do rury HDPE 40","szt.",83],["Zaślepka do rury HDPE 40","szt.",62],["Zaślepka do mikrorury 10/6","szt.",185],["Uszczelka przepustowa M20","szt.",145],["Dławnica M16","szt.",255],["Dławnica M20","szt.",92],["Dławnica M25","szt.",274],["Dławnica M32","szt.",3],["Dławnica M40","szt.",115],["Gniazdo pojedyncze 230 V z uziemieniem","szt.",139],["Gniazdo podwójne 230 V z uziemieniem","szt.",96],["Gniazdo 230 V IP44 natynkowe","szt.",41],["Gniazdo 230 V IP54 podtynkowe","szt.",143],["Gniazdo RJ45 kat. 6","szt.",10],["Gniazdo RJ45 podwójne","szt.",139],["Gniazdo TV-SAT","szt.",80],["Gniazdo USB A+C","szt.",27],["Włącznik podwójny","szt.",3],["Włącznik schodowy","szt.",97],["Włącznik krzyżowy","szt.",46],["Włącznik hermetyczny IP44","szt.",95],["Przycisk dzwonkowy","szt.",61],["Ściemniacz uniwersalny","szt.",140],["Czujnik ruchu 180° sufitowy","szt.",142],["Ramka pojedyncza biała","szt.",132],["Ramka podwójna biała","szt.",88],["Ramka potrójna biała","szt.",61],["Mechanizm gniazda 16 A","szt.",53],["Wtyczka kątowa 230 V","szt.",0],["Przedłużacz bębnowy 25 m","szt.",106],["Gniazdo przemysłowe 16 A 5P IP44","szt.",62],["Wtyczka przemysłowa 16 A 5P","szt.",55],["Gniazdo przemysłowe 32 A 5P IP67","szt.",136],["Wtyczka przemysłowa 32 A 5P","szt.",130],["Wyłącznik nadprądowy B6 1P","szt.",51],["Wyłącznik nadprądowy B10 1P","szt.",99],["Wyłącznik nadprądowy B13 1P","szt.",9],["Wyłącznik nadprądowy B16 1P","szt.",9],["Wyłącznik nadprądowy B20 1P","szt.",107],["Wyłącznik nadprądowy B25 1P","szt.",3],["Wyłącznik nadprądowy B32 1P","szt.",66],["Wyłącznik nadprądowy B40 1P","szt.",39],["Wyłącznik nadprądowy B50 1P","szt.",30],["Wyłącznik nadprądowy B63 1P","szt.",94],["Wyłącznik nadprądowy C10 1P","szt.",83],["Wyłącznik nadprądowy C16 1P","szt.",50],["Wyłącznik nadprądowy C20 1P","szt.",63],["Wyłącznik nadprądowy C25 1P","szt.",98],["Wyłącznik nadprądowy C32 1P","szt.",50],["Wyłącznik nadprądowy C40 1P","szt.",52],["Wyłącznik nadprądowy B10 3P","szt.",2],["Wyłącznik nadprądowy B16 3P","szt.",17],["Wyłącznik nadprądowy B20 3P","szt.",9],["Wyłącznik nadprądowy B25 3P","szt.",17],["Wyłącznik nadprądowy B32 3P","szt.",33],["Wyłącznik nadprądowy B40 3P","szt.",15],["Wyłącznik różnicowoprądowy 25/30 mA 4P","szt.",12],["Wyłącznik różnicowoprądowy 40/30 mA 4P","szt.",8],["Wyłącznik różnicowoprądowy 63/30 mA 4P","szt.",17],["Wyłącznik różnicowoprądowy 25/300 mA 4P","szt.",21],["Wyłącznik różnicowoprądowy 40/300 mA 4P","szt.",30],["Wyłącznik różnicowoprądowy 25 A 30 mA 2P","szt.",2],["Wyłącznik różnicowoprądowy 40 A 30 mA 2P","szt.",3],["Wyłącznik nadprądowo-różnicowy B16/30 mA","szt.",125],["Ogranicznik przepięć T1+T2 4P","szt.",170],["Ogranicznik przepięć T2 4P","szt.",91],["Rozłącznik izolacyjny 63 A 3P","szt.",167],["Rozłącznik izolacyjny 100 A 3P","szt.",24],["Stycznik modułowy 25 A 230 V","szt.",172],["Przekaźnik czasowy modułowy","szt.",33],["Lampka sygnalizacyjna modułowa","szt.",102],["Listwa zaciskowa PE/N 12 torów","szt.",185],["Szyna DIN 35 mm 1 m","szt.",0],["Grzebień łączący 1P 12 mod.","szt.",54],["Grzebień łączący 3P 12 mod.","szt.",125],["Rozdzielnica natynkowa 12 mod.","szt.",48],["Rozdzielnica podtynkowa 24 mod.","szt.",114],["Rozdzielnica natynkowa 36 mod. IP65","szt.",165],["Zacisk szynowy 16 mm2","szt.",25],["Zacisk szynowy 35 mm2","szt.",187],["Tulejka kablowa 1,5 mm2","szt.",104],["Tulejka kablowa 2,5 mm2","szt.",121],["Tulejka kablowa 6 mm2","szt.",0],["Końcówka oczkowa 6 mm2 M8","szt.",193],["Końcówka widełkowa 2,5 mm2","szt.",24],["Złączka zaciskana 10 mm2","szt.",188],["Opis kabli opaski numeryczne 0–9","szt.",43],["Oznacznik przewodów zestaw","szt.",46],["Kabel światłowodowy 4J jednomodowy kanalizacyjny","m",1340],["Kabel światłowodowy 8J jednomodowy kanalizacyjny","m",525],["Kabel światłowodowy 12J jednomodowy kanalizacyjny","m",1538],["Kabel światłowodowy 24J jednomodowy kanalizacyjny","m",4112],["Kabel światłowodowy 48J jednomodowy kanalizacyjny","m",1497],["Kabel światłowodowy 96J jednomodowy kanalizacyjny","m",1],["Kabel światłowodowy 4J doziemny zbrojony","m",2992],["Kabel światłowodowy 4J wewnętrzny","m",817],["Kabel światłowodowy 12J doziemny zbrojony","m",938],["Kabel światłowodowy 12J wewnętrzny","m",1223],["Kabel światłowodowy 24J doziemny zbrojony","m",2545],["Kabel światłowodowy 24J wewnętrzny","m",368],["Kabel światłowodowy 12J podwieszany ADSS","m",287],["Kabel światłowodowy 24J podwieszany ADSS","m",258],["Kabel światłowodowy FTTH drop 1J płaski","m",2861],["Kabel światłowodowy FTTH drop 2J płaski","m",620],["Kabel światłowodowy mikrokabel 48J do mikrorur","m",0],["Patchcord SC/APC 1 m","szt.",100],["Patchcord SC/APC 5 m","szt.",60],["Patchcord SC/UPC 2 m","szt.",29],["Patchcord LC/UPC 2 m","szt.",32],["Patchcord LC/APC 2 m","szt.",8],["Patchcord LC/UPC-SC/UPC duplex 3 m","szt.",37],["Patchcord SC/APC-LC/APC 2 m","szt.",32],["Pigtail SC/APC 1,5 m","szt.",169],["Pigtail SC/UPC 1,5 m","szt.",276],["Pigtail LC/UPC 1,5 m","szt.",0],["Pigtail LC/APC 1,5 m","szt.",186],["Pigtail E2000/APC 1,5 m","szt.",152],["Adapter światłowodowy SC/APC simplex","szt.",149],["Adapter światłowodowy SC/UPC simplex","szt.",117],["Adapter światłowodowy SC/APC duplex","szt.",43],["Adapter światłowodowy LC duplex","szt.",25],["Adapter światłowodowy LC/APC simplex","szt.",199],["Adapter światłowodowy E2000/APC","szt.",100],["Osłonki spawu 40 mm","szt.",120],["Osłonki spawu 60 mm","szt.",135],["Mufa światłowodowa 24 spawy","szt.",2],["Mufa światłowodowa 48 spawów","szt.",131],["Mufa światłowodowa 96 spawów","szt.",36],["Kaseta spawowa 12","szt.",139],["Kaseta spawowa 24","szt.",41],["Patchpanel 19\" 24 porty SC","szt.",137],["Patchpanel 19\" 12 portów LC","szt.",133],["Patchpanel 19\" 48 portów","szt.",7],["Skrzynka abonencka FTTH 2 porty","szt.",115],["Skrzynka abonencka FTTH 4 porty","szt.",49],["Gniazdo abonenckie światłowodowe","szt.",4],["Szafa światłowodowa zewnętrzna 144 włókna","szt.",2],["Konektor SC/APC mechaniczny","szt.",47],["Konektor SC/UPC mechaniczny","szt.",39],["Konektor LC mechaniczny","szt.",124],["Rurka ochronna 900 µm","szt.",33],["Splitter PLC 1:2","szt.",145],["Splitter PLC 1:4","szt.",18],["Splitter PLC 1:8","szt.",86],["Splitter PLC 1:16","szt.",135],["Zakończenie kabla ODF","szt.",138],["Uchwyt do kabla ADSS","szt.",145],["Zacisk wsporczy ADSS","szt.",0],["Opaska stalowa do słupów","szt.",30],["Czyścik do złączy światłowodowych","szt.",146],["Chusteczki do czyszczenia światłowodów","szt.",17],["Alkohol izopropylowy 99% 1 l","szt.",66],["Wziernik/kapturek ochronny SC","szt.",51],["Kapturki ochronne LC op.","op.",73],["Pasta uszczelniająca do mufy","szt.",13],["Taśma żelowa do mufy","szt.",28],["Piankowa uszczelka do mufy","szt.",132],["Wiertło do betonu SDS+ 6x110","szt.",59],["Wiertło do betonu SDS+ 8x160","szt.",1],["Wiertło do betonu SDS+ 10x210","szt.",5],["Wiertło do betonu SDS+ 12x260","szt.",10],["Wiertło do betonu SDS+ 16x300","szt.",58],["Wiertło do metalu HSS 4 mm","szt.",43],["Wiertło do metalu HSS 6 mm","szt.",80],["Wiertło do metalu HSS 8 mm","szt.",66],["Wiertło do drewna 10 mm","szt.",79],["Koronka do puszek fi 68","szt.",67],["Koronka diamentowa fi 82","szt.",27],["Tarcza do cięcia metalu 125 mm","szt.",37],["Tarcza diamentowa 125 mm","szt.",2],["Tarcza do cięcia metalu 230 mm","szt.",67],["Brzeszczot do piły szablastej","szt.",70],["Rękawice robocze","szt.",63],["Rękawice dielektryczne","szt.",66],["Okulary ochronne","szt.",33],["Kask ochronny","szt.",68],["Zatyczki do uszu","szt.",35],["Kamizelka odblaskowa","szt.",73],["Latarka czołowa","szt.",27],["Baterie AA op.","op.",59],["Baterie AAA op.","op.",1],["Akumulator do wkrętarki 18 V","szt.",55],["Szpachla gipsowa 5 kg","szt.",17],["Gips szybkowiążący 5 kg","szt.",52],["Pianka montażowa","szt.",58],["Silikon uszczelniający","szt.",42],["Środek do przeciągania kabli 1 l","szt.",11],["Smar do kabli","szt.",32],["Ściągacz izolacji / szczypce","szt.",56],["Worki na gruz 60 l","szt.",11],["Folia ochronna 4x5 m","szt.",29],["Markery do kabli","szt.",3],["Kreda traserska","szt.",17],["Poziomica laserowa baterie","szt.",21],["Śrubokręt VDE zestaw","szt.",48],["Miernik – baterie 9 V","szt.",20]];
/* startowy sklad czatow grupowych, taki sam jak w ustawieniach grup */
const GRP0 = {"Hala Wilanów": ["Piotr W.", "Mateusz P.", "Kamil K.", "Karol C.", "Kacper N."], "Ekipa z Otwocka": ["Piotr W.", "Mateusz P.", "Kamil K.", "Karol C."], "Biuro": ["Rafał R."], "Światłowód Ursynów": ["Jakub D.", "Krzysztof A.", "Andrzej M.", "Jarosław L."], "Biurowiec Mokotów": ["Gurami J.", "Maciej W.", "Sebastian T."], "Szkoła": ["Michał M.", "Patryk K."], "RĘKA": ["Andrzej M."]};
window.IQ = {
  /* czy osoba czyta dany czat grupowy: kierownik (konto Kierownik i Jarosław L.) widzi wszystkie, w "Cała firma" sa wszyscy */
  inGroup(n, g) { if (n === "Kierownik" || n === "Jarosław L." || g === "Cała firma") return true; const G = (chJ("iqGrp", {})[g] || {}).members || GRP0[g] || []; return G.includes(n); },
  people() { return { p: ["Kierownik"].concat([...CREW].sort((a, b) => a.localeCompare(b, "pl"))), g: CH_GROUPS.map((x) => x[3]) }; },
  toast(t) { toast(t); },
  files: { put: idbPut, small: (f) => small(f, 900), async del(id) { try { const d = await idb(); d.transaction("f", "readwrite").objectStore("f").delete(id); } catch {} },
    async open(id, name) { const b = id && await idbGet(id); if (!b) { toast("Pliku nie ma w tym telefonie."); return; } const a = document.createElement("a"), u = URL.createObjectURL(b); a.href = u; a.download = name || b.name || "plik"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } },
  crewOf() { const me = localStorage.getItem("iqName") || ""; return window.IQ.people().p.filter((n) => n !== "Kierownik" && n !== me); },
  again() { show(location.hash.slice(1) || "Main.dc.html"); },
  redraw() { if (current && current.__render) current.__render(); },
  fetchEntry(site, addr) { return autoEntry(site, addr); },
  catalog() { return CATALOG; },
  addRec(r) { addRec(r); },
  STK, stSrc, stkAll, stkDel, stkSetCat, stkAdd, stkRestore, stkDelCount, stkCats, stkCatAdd, stkCatRename, stkCatDel, stkCatMove,
  SITE_PAL, siteCols, setSiteCol, COL_L4: "#F7C9CC", COL_URLOP: "#E6DEFB",
  get TODAY() { return isoD(); }, okD, plusD, dl, holiday, monthDays, monthLoc: () => ML[new Date().getMonth()], get SITES() { return siteInfos(); }, S, entryKind: (n) => (eAll()[n] || {}).kind, st, save, parseT, fmt, fmtT, dow, dayMin, dayPay, dkey, pad,
  siteInfo: (n) => { const L = siteInfos(); return L.find((s) => s.n === n) || L[0]; },
  setSite(n) { st().site = n; save(); },
  add(d, site, f, t) { const s = st(); const k = dkey(d); (s.days[k] = s.days[k] || []).push({ id: s.nid++, s: site, f, t }); save(); },
  del(d, id) { const s = st(); const k = dkey(d); s.days[k] = (s.days[k] || []).filter((e) => e.id !== id); save(); },
  sel(v) { try { if (v === undefined) { const k = localStorage.getItem("iqSel"); return okD(k) ? k : isoD(); } localStorage.setItem("iqSel", v); } catch { return isoD(); } },
  /* dzien wybrany w kalendarzu czeka tylko na najblizsze otwarcie "Dodaj godziny" */
  addDate(v) { this._ad = okD(v) ? v : ""; }, takeDate() { const v = this._ad; this._ad = ""; return v || isoD(); },
  monthMin(ym) { return monthDays(ym).reduce((a, k) => a + dayMin(k), 0); },
  weekMin() { let a = 0; for (let i = 0; i < 7; i++) a += dayMin(plusD(isoD(), -i)); return a; },
  bySite() { const r = {}; for (const k of monthDays()) for (const e of st().days[k] || []) r[e.s] = (r[e.s] || 0) + (e.t - e.f); return r; },
  move(a, id, b) { const s = st(), e = (s.days[a] || []).find((x) => x.id === id); if (!e || !okD(b) || a === b) return false; s.days[a] = s.days[a].filter((x) => x !== e); if (!s.days[a].length) delete s.days[a]; (s.days[b] = s.days[b] || []).push(e); save(); return true; },
  expList() {
    const s = st();
    if (!s.exp) s.exp = [
      { t: "Taśma, opaski, złączki", s: "Hala Wilanów · moje pieniądze", a: 186.5, st: "Czeka na kierownika", k: "po", open: true, mine: true },
      { t: "Paliwo, Ford Transit", s: "Dojazd · karta firmowa", a: 240, st: "Zatwierdzone", k: "pg", open: false, mine: false },
      { t: "Wiertła do betonu", s: "Ursynów · moje pieniądze", a: 25.5, st: "Czeka na biuro", k: "po", open: true, mine: true },
      { t: "Obiad na delegacji", s: "Mokotów · moje pieniądze", a: 32, st: "Zwrócone", k: "pg", open: false, mine: false }];
    return s.exp;
  },
  setExp(l) { st().exp = l; save(); },
  crew() {
    const s = st();
    if (!s.crew) s.crew = [["PW","Piotr W.","elektryk","blue"],["MP","Mateusz P.","elektryk","blue"],["KK","Kamil K.","elektryk","blue"],["KC","Karol C.","elektryk","blue"],["KN","Kacper N.","elektryk","blue"],["JD","Jakub D.","światłowody","green"],["JL","Jarosław L.","światłowody","green"],["AM","Andrzej M.","spawacz","green"],["PK","Patryk K.","kierowca","green"],["KA","Krzysztof A.","pomocnik","green"],["MM","Michał M.","elektryk","orange"],["ST","Sebastian T.","pomocnik","orange"],["MW","Maciej W.","elektryk SEP","orange"],["GJ","Gurami J.","monter","orange"],["SK","Stanisław K.","monter","orange"],["PR","Piotr R.","monter","orange"],["RR","Rafał R.","monter","orange"],["JO","Jakub O.","monter","green"],["BA","Bartosz A.","monter","green"],["RU","Rusłan","monter","green"]];
    s.crew = s.crew.filter((c) => !/^(Marek N\.|Ewa)/.test(c[1]));
    return s.crew;
  },
  addPerson(name, role) { const c = this.crew(); const ini = this.initials(name); c.push([ini, name, (role || "pracownik").toLowerCase(), ["blue", "green", "orange"][c.length % 3]]); save(); },
  zakupy() {
    let S = {}; try { S = JSON.parse(localStorage.getItem("iqZakupy") || "{}"); } catch {}
    const L = [
      ["z1", "Kabel YDY 5x16 · 300 m", "Hala Wilanów", "Mateusz P.", 12500, "Elektro-Max", "new", "dziś 7:20"],
      ["z2", "Mufa światłowodowa 24 włókna · 6 szt.", "Światłowód Ursynów", "Gurami J.", 3840, "FiberTech Systems", "new", "dziś 6:55"],
      ["z3", "Koryto kablowe 200 mm · 40 m", "Biurowiec Mokotów", "Michał M.", 2960, "Elektrohurt", "new", "wczoraj"],
      ["z4", "Wiertła SDS-plus, komplet", "Szkoła", "Andrzej M.", 480, "Hilti Polska", "new", "wczoraj"],
      ["z5", "Rura HDPE 40 mm · 10 rolek", "RĘKA", "Jakub D.", 6200, "Rury i Kanalizacje", "ok", "18 gru"],
      ["z6", "Taśma izolacyjna i opaski", "Hala Wilanów", "Kamil K.", 215, "Elektro-Max", "mag", "17 gru"]];
    return L.map((x) => ({ id: x[0], name: x[1], site: x[2], who: x[3], amount: x[4], supplier: x[5], when: x[7], st: S[x[0]] || x[6] }));
  },
  setZ(id, st) { let S = {}; try { S = JSON.parse(localStorage.getItem("iqZakupy") || "{}"); } catch {} S[id] = st; try { localStorage.setItem("iqZakupy", JSON.stringify(S)); } catch {} },
  pins() {
    let p = null; try { p = JSON.parse(localStorage.getItem("iqPins") || "null"); } catch {}
    if (!p || !Array.isArray(p.g) || !Array.isArray(p.p)) p = { g: ["Czat.dc.html", "CzatBudowy.dc.html", "CzatGrupa.dc.html", "CzatBiuro.dc.html"], p: ["AI", "Mateusz P.", "Karol C."], v: 2 };
    if (p.v !== 2) { p.v = 2; if (!p.p.includes("AI")) p.p.unshift("AI"); }
    return p;
  },
  savePins(p) { try { localStorage.setItem("iqPins", JSON.stringify(p)); } catch {} },
  chatUi(self, o, cur) {
    const IQ = this, MAX = 5, MAXG = 5;
    const G = [["Czat.dc.html", "Cała firma", 2, "#2F6FED", "#fff"], ["CzatBudowy.dc.html", "Hala Wilanów", 1, "#FFC93C", "#14213D"], ["CzatGrupa.dc.html", "Ekipa z Otwocka", 0, "#6D4AE8", "#fff"], ["CzatBiuro.dc.html", "Biuro", 0, "#12805A", "#fff"],
      ["CzatUrsynow.dc.html", "Światłowód Ursynów", 0, "#0E7490", "#fff"], ["CzatMokotow.dc.html", "Biurowiec Mokotów", 0, "#C2410C", "#fff"], ["CzatSzkola.dc.html", "Szkoła", 0, "#475569", "#fff"], ["CzatReka.dc.html", "RĘKA", 0, "#9D174D", "#fff"]];
    try { (JSON.parse(localStorage.getItem("iqCGroups") || "[]")).forEach((c) => G.push(["CzatMoja_" + c.id + ".dc.html", c.name, 0, c.color || "#6D4AE8", "#fff"])); } catch (e) {}
    const PE = [["Asystent.dc.html", "ai", "AI", "AI", "asystent AI", 0], ["DmKierownik.dc.html", "blue", "KI", "Kierownik", "kierownik", 0], ["DmPiotrW.dc.html", "blue", "PW", "Piotr W.", "elektryk", 0], ["DmMateuszP.dc.html", "blue", "MP", "Mateusz P.", "elektryk", 0], ["DmKamilK.dc.html", "blue", "KK", "Kamil K.", "elektryk", 0], ["DmKarolC.dc.html", "blue", "KC", "Karol C.", "elektryk", 0], ["DmKacperN.dc.html", "blue", "KN", "Kacper N.", "elektryk", 0], ["DmJakubD.dc.html", "green", "JD", "Jakub D.", "światłowody", 0], ["DmJaroslawL.dc.html", "green", "JL", "Jarosław L.", "światłowody", 0], ["DmAndrzejM.dc.html", "green", "AM", "Andrzej M.", "spawacz", 0], ["DmPatrykK.dc.html", "green", "PK", "Patryk K.", "kierowca", 0], ["DmKrzysztofA.dc.html", "green", "KA", "Krzysztof A.", "pomocnik", 0], ["DmMichalM.dc.html", "orange", "MM", "Michał M.", "elektryk", 0], ["DmSebastianT.dc.html", "orange", "ST", "Sebastian T.", "pomocnik", 0], ["DmMaciejW.dc.html", "orange", "MW", "Maciej W.", "elektryk SEP", 0], ["DmGuramiJ.dc.html", "orange", "GJ", "Gurami J.", "monter", 0], ["DmStanislawK.dc.html", "orange", "SK", "Stanisław K.", "monter", 0], ["DmPiotrR.dc.html", "orange", "PR", "Piotr R.", "monter", 0], ["DmRafalR.dc.html", "orange", "RR", "Rafał R.", "monter", 0], ["DmJakubO.dc.html", "green", "JO", "Jakub O.", "monter", 0], ["DmBartoszA.dc.html", "green", "BA", "Bartosz A.", "monter", 0], ["DmRuslan.dc.html", "green", "RU", "Rusłan", "monter", 0], ];
    const UD = {};
    let UN = {}; try { UN = JSON.parse(localStorage.getItem("iqUnread") || "null") || {}; } catch {}
    G.concat(PE).forEach((g) => { const i = g.length === 5 ? 2 : 5; if (UN[g[0]] === undefined) UN[g[0]] = UD[g[0]] || 0; if (g[0] === cur) UN[g[0]] = 0; g[i] = UN[g[0]]; });
    try { localStorage.setItem("iqUnread", JSON.stringify(UN)); } catch {}
    const P = IQ.pins();
    const keepOpen = () => { const d = document.querySelector("details.dd"); if (d) d.setAttribute("open", ""); };
    const upd = (fn, reopen) => { fn(P); IQ.savePins(P); self.state.pinMsg = ""; self.state.ddMsg = ""; self.setState({ _p: Date.now() }); if (reopen) keepOpen(); };
    const gmap = (g) => { const on = P.g.includes(g[0]); return { href: g[0], name: g[1], cls: cur === g[0] ? "cur" : "", un: g[2], hasUn: g[2] > 0, on, fill: on ? "#FFC93C" : "none", stk: on ? "#FFC93C" : "rgba(255,255,255,.6)", lbl: (on ? "Odepnij: " : "Przypnij: ") + g[1],
      tog: () => { if (!on && P.g.length >= MAXG) { self.state.ddMsg = "Masz już " + MAXG + " przypięte czaty. Odepnij któryś, żeby przypiąć następny."; self.setState({ _p: Date.now() }); keepOpen(); return; } upd((p) => { p.g = on ? p.g.filter((x) => x !== g[0]) : p.g.concat(g[0]); }, true); } }; };
    o.pinG = P.g.map((f) => G.find((x) => x[0] === f)).filter(Boolean).map(gmap);
    o.otherG = G.filter((x) => !P.g.includes(x[0])).map(gmap);
    o.ddMsg = self.state.ddMsg || ""; o.hasDdMsg = !!o.ddMsg;
    // zakladki na krawedziach: przypiete czaty grupowe oprocz biezacego
    const pinned = P.g.map((f) => G.find((x) => x[0] === f)).filter(Boolean).filter((g) => g[0] !== cur);
    o.homeOn = pinned.some((g) => g[0] === "Czat.dc.html"); o.homeUn = UN["Czat.dc.html"] || 0; o.hasHomeUn = o.homeUn > 0;
    const right = pinned.filter((g) => g[0] !== "Czat.dc.html");
    const n = right.length, GAP = 4, AV = 400, H = n ? Math.min(142, Math.floor((AV - (n - 1) * GAP) / n)) : 0, span = n * H + (n - 1) * GAP;
    // nazwa w jednej linii; gdy zakladka za krotka: dwie linie po calych slowach (i bez strzalki)
    const tabFont = (nm) => { const one = (H - 36) / (nm.length * 0.6); if (one >= 9.5) return "font-size:" + Math.min(11, one).toFixed(1) + "px"; const lw = Math.max(...nm.split(/\s+/).map((x) => x.length)); return "font-size:" + Math.max(8, Math.min(11, (H - 14) / (lw * 0.62))).toFixed(1) + "px;--tl:2;--ar:none"; };
    o.edgesR = right.map((g, i) => ({ href: g[0], name: g[1], un: g[2] > 99 ? "99+" : g[2], hasUn: g[2] > 0, css: "height:" + H + "px;margin-top:" + Math.round(-span / 2 + i * (H + GAP)) + "px;background:" + g[3] + ";color:" + g[4] + ";" + tabFont(g[1]) }));
    const pmap = (e) => { const on = P.p.includes(e[3]); const ai = e[1] === "ai"; return { href: e[0], cls: e[1], ini: e[2], name: ai ? "Asystent AI" : e[3], first: ai ? "AI" : e[3].split(" ")[0], role: e[4], un: e[5], hasUn: e[5] > 0, isAi: ai, notAi: !ai, on, pill: on ? "Przypięty" : "Przypnij", pbg: on ? "#FFC93C" : "#E3E8F2", lbl: (on ? "Odepnij: " : "Przypnij: ") + (ai ? "Asystent AI" : e[3]),
      tog: () => { if (!on && P.p.length >= MAX) { self.state.pinMsg = "Masz już " + MAX + " przypiętych kafli. Odepnij kogoś (także AI), żeby przypiąć następną."; self.setState({ _p: Date.now() }); return; } upd((p) => { p.p = on ? p.p.filter((x) => x !== e[3]) : p.p.concat(e[3]); }, false); } }; };
    const strip = P.p.map((nm) => PE.find((x) => x[3] === nm)).filter(Boolean);
    // ostatnie rozmowy (prywatne): zapamietujemy odwiedziny ekranow Dm*
    let R = []; try { R = JSON.parse(localStorage.getItem("iqRecent") || "null"); } catch {}
    if (!Array.isArray(R)) R = ["Mateusz P.", "Kamil K.", "Kacper N.", "Karol C."];
    const me = PE.find((x) => x[0] === cur && x[1] !== "ai");
    if (me) { R = [me[3]].concat(R.filter((x) => x !== me[3])).slice(0, 12); try { localStorage.setItem("iqRecent", JSON.stringify(R)); } catch {} }
    const recent = R.map((nm) => PE.find((x) => x[3] === nm)).filter((x) => x && !P.p.includes(x[3]) && x[1] !== "ai").slice(0, Math.max(0, MAX - strip.length));
    const tag = (m, pinned) => Object.assign(m, { pinned, ring: pinned ? "#FFC93C" : "#C9D2E3", alabel: (pinned ? "Rozmowa przypięta: " : "Ostatnia rozmowa: ") + m.name });
    o.stripP = strip.map(pmap).map((m) => tag(m, true)).concat(recent.map(pmap).map((m) => tag(m, false)));
    o.stripEmpty = Array.from({ length: Math.max(0, MAX - strip.length - recent.length) }, () => ({}));
    o.allPeople = strip.map(pmap).concat(PE.filter((x) => !P.p.includes(x[3])).map(pmap));
    o.pinCount = strip.length; o.pinMax = MAX; o.pinMsg = self.state.pinMsg || ""; o.hasPinMsg = !!o.pinMsg;
  },
  go(p) { location.hash = "#" + p; },
  /* wroc do poprzedniego ekranu (np. po zapisie), a gdy go nie ma, idz na ekran zapasowy */
  back(fb) { const n = history.state && history.state.n; if (n > 0) history.back(); else location.hash = "#" + fb; },
  initials(n) { return String(n).split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase(); },
  firstName(n) { return String(n).split(/\s+/)[0]; }
};

/* ---------- Czat na zywo (Firestore: sites/<id>/messages, istniejace reguly) ---------- */
const CH_GROUPS = [["Czat.dc.html", "G:Cała firma", "g_all", "Cała firma"], ["CzatBudowy.dc.html", "G:Hala Wilanów", "g_wil", "Hala Wilanów"], ["CzatGrupa.dc.html", "G:Ekipa z Otwocka", "g_otw", "Ekipa z Otwocka"], ["CzatBiuro.dc.html", "G:Biuro", "g_biuro", "Biuro"],
  ["CzatUrsynow.dc.html", "G:Światłowód Ursynów", "g_urs", "Światłowód Ursynów"], ["CzatMokotow.dc.html", "G:Biurowiec Mokotów", "g_mok", "Biurowiec Mokotów"], ["CzatSzkola.dc.html", "G:Szkoła", "g_szk", "Szkoła"], ["CzatReka.dc.html", "G:RĘKA", "g_reka", "RĘKA"]];
const chJ = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
const chS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const ascii = (s) => String(s).replace(/ł/g, "l").replace(/Ł/g, "L").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const slug = (s) => ascii(s).replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "").toLowerCase();
const PAL = ["#6D4AE8", "#12805A", "#C2410C", "#0E7490", "#9D174D", "#B45309", "#475569", "#2F6FED"];
const colFor = (n) => { let h = 0; for (const c of String(n)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
const hhmm = (ms) => { const d = new Date(ms); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); };
const L = { db: null, fs: null, me: "", on: false, init: {}, sent: new Set(chJ("iqSentCids", [])), subs: {}, err: "" };

function chGroupsAll() {
  const g = CH_GROUPS.map((x) => ({ href: x[0], key: x[1], gid: x[2], name: x[3] }));
  chJ("iqCGroups", []).forEach((c) => g.push({ href: "CzatMoja_" + c.id + ".dc.html", key: "G:CG:" + c.id, gid: "cg_" + c.id, name: c.name }));
  return g;
}
function chHrefOf(key) {
  const g = chGroupsAll().find((x) => x.key === key); if (g) return g.href;
  return "Dm" + ascii(key).replace(/[^A-Za-z]/g, "") + ".dc.html";
}
function chNameOf(key) { const g = chGroupsAll().find((x) => x.key === key); return g ? g.name : key; }
function chRefresh(key) {
  const h = location.hash.slice(1);
  if (!current || !current.__render) return;
  if (/^(Czat|Dm|Main|Tablica|Budowa|Wiecej)/.test(h)) { try { current.__render(); chScroll(); } catch {} }
}
function chScroll() { const f = frame; if (!f) return; f.querySelectorAll(".body,.chat,[data-chat]").forEach((el) => { el.scrollTop = el.scrollHeight; }); }
function chAdd(key, m) {
  const A = chJ("iqChat", {}); const a = A[key] || [];
  if (m.rid && a.some((x) => x.rid === m.rid)) return false;
  a.push(m); A[key] = a.slice(-300); chS("iqChat", A); return true;
}
function chUnread(key, n) {
  const href = chHrefOf(key), U = chJ("iqUnread", {}); U[href] = (U[href] || 0) + n; chS("iqUnread", U);
}
function chMuted(key) { try { if (!/^G:/.test(key)) { const u = chJ("iqDmMute", {})[key]; return u === "always" || u > Date.now(); } const A = chJ("iqGrp", {}), g = A[String(key).replace(/^G:/, "")]; const m = g && g.mute; return m === true || !!(m && (m.u === "always" || m.u > Date.now())); } catch { return false; } }
function chBanner(title, text, href) {
  let b = document.getElementById("iqBn");
  if (!b) {
    b = document.createElement("div"); b.id = "iqBn";
    b.style.cssText = "position:fixed;top:10px;left:50%;transform:translateX(-50%);width:min(366px,94vw);z-index:99999;background:#14213D;color:#fff;border-radius:16px;padding:10px 14px;box-shadow:0 8px 28px rgba(20,33,61,.45);font:600 13px 'Plus Jakarta Sans',sans-serif;cursor:pointer;border-left:6px solid #FFC93C";
    document.body.appendChild(b);
  }
  b.innerHTML = "<b style='display:block;font-weight:800;font-size:13px'></b><span style='display:block;opacity:.92;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'></span>";
  b.firstChild.textContent = title; b.lastChild.textContent = text; b.style.display = "block"; b._h = href;
  b.onclick = () => { b.style.display = "none"; if (b._h) location.hash = "#" + b._h; };
  clearTimeout(b._t); b._t = setTimeout(() => { b.style.display = "none"; }, 7000);
  try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch {}
  try { if (document.hidden && window.Notification && Notification.permission === "granted") { const n = new Notification(title, { body: text, tag: "iqmsg" }); n.onclick = () => { window.focus(); if (href) location.hash = "#" + href; }; } } catch {}
}
function chIncoming(key, m, live) {
  const ts = m.ts && m.ts.toMillis ? m.ts.toMillis() : Date.now();
  const mine = m.name === L.me;
  if (m.cid && L.sent.has(m.cid)) return 0;
  const item = { text: m.st ? "" : ((m.img && m.text === "📷 Zdjęcie") || (m.sts && m.text === "[naklejki]") ? "" : String(m.text || "")), photo: m.img ? "#E3E8F2" : undefined, img: m.img || undefined, sticker: m.st || undefined, stickers: Array.isArray(m.sts) ? m.sts : undefined, reply: m.rp ? { who: m.rp.w === L.me ? "Ty" : m.rp.w, text: m.rp.t } : undefined, me: mine, who: mine ? "" : m.name, col: mine ? "#14213D" : colFor(m.name), time: hhmm(ts), ts, rid: m.__id, cid: m.cid };
  if (m.pl && m.img) { try { window.IQ.pchat && window.IQ.pchat.reg(m.img, m.pl, mine); } catch {} }
  if (!chAdd(key, item)) return 0;
  return mine ? 0 : 1;
}
function chListen(pathId, key, isInbox) {
  if (L.subs[pathId] || !L.on) return;
  const { collection, query, orderBy, limit, onSnapshot } = L.fs;
  const q = query(collection(L.db, "sites", pathId, "messages"), orderBy("ts", "desc"), limit(100));
  const flag = "iqLiveInit:" + pathId;
  L.subs[pathId] = onSnapshot(q, (snap) => {
    const firstEver = !localStorage.getItem(flag);
    const first = !L.init[pathId]; L.init[pathId] = 1;
    const ch = typeof snap.docChanges === "function" ? snap.docChanges().filter((c) => c.type === "added").map((c) => c.doc) : snap.docs;
    const arr = ch.map((d) => Object.assign({ __id: d.id }, d.data())).sort((a, b) => (a.ts && a.ts.toMillis ? a.ts.toMillis() : 9e15) - (b.ts && b.ts.toMillis ? b.ts.toMillis() : 9e15));
    const open = location.hash.slice(1);
    const tst = chJ("iqTest", null); /* profil na probe: jako nowe licza sie wiadomosci z ostatniej godziny */
    let newCnt = 0, last = null, touched = new Set();
    for (const m of arr) {
      const k = isInbox ? m.name : key; if (!k) continue;
      const n = chIncoming(k, m, !first);
      if (n || true) touched.add(k);
      if (n && (tst ? !m.ts || !m.ts.toMillis || m.ts.toMillis() > tst.since : !firstEver)) { if (chHrefOf(k) !== open) chUnread(k, 1); newCnt++; last = { k, m }; }
    }
    try { localStorage.setItem(flag, "1"); } catch {}
    if (touched.size) chRefresh();
    if (newCnt && last) {
      if (chHrefOf(last.k) === open && !document.hidden) { chScroll(); return; }
      if (chMuted(last.k)) return;
      const g = !isInbox;
      chBanner(g ? last.m.name + " · " + chNameOf(last.k) : last.m.name, newCnt > 1 ? "Nowe wiadomości: " + newCnt + ". Ostatnia: " + (last.m.st ? "naklejka" : last.m.text) : (last.m.st ? "naklejka" : last.m.text), chHrefOf(last.k));
    }
  }, (e) => { L.err = e && e.code || "blad"; console.warn("czat: ", L.err); });
}
function chGroupDefs() {
  if (L.subs["meta_groups"] || !L.on) return;
  const { collection, query, orderBy, limit, onSnapshot } = L.fs;
  L.subs["meta_groups"] = onSnapshot(query(collection(L.db, "sites", "meta_groups", "messages"), orderBy("ts", "desc"), limit(100)), (snap) => {
    const docs = typeof snap.docChanges === "function" ? snap.docChanges().filter((c) => c.type === "added").map((c) => c.doc) : snap.docs;
    const C = chJ("iqCGroups", []); let add = 0;
    docs.forEach((d) => { try { const g = JSON.parse(d.data().text); if (g && g.id && g.name && Array.isArray(g.members) && g.members.includes(L.me) && !C.some((x) => x.id === g.id)) { C.push(g); add++; if (g.by !== L.me) chBanner("Nowa grupa: " + g.name, "Dodał Cię " + g.by, "CzatMoja_" + g.id + ".dc.html"); } } catch {} });
    if (add) { chS("iqCGroups", C); chGroupsAll().forEach((g) => chListen(g.gid, g.key, false)); chRefresh(); }
  }, () => {});
}
function chPost(pathId, data) {
  if (!L.on) return;
  const { collection, addDoc, serverTimestamp } = L.fs;
  addDoc(collection(L.db, "sites", pathId, "messages"), Object.assign({ name: L.me, ts: serverTimestamp() }, data)).catch((e) => { L.err = e && e.code || "blad"; console.warn("czat: wysylanie", L.err); });
}
function chTarget(key) { return key.startsWith("G:") ? { id: chGroupsAll().find((x) => x.key === key)?.gid } : { id: "dm_" + slug(key), to: key }; }
const cid = () => "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
window.IQ.chat = {
  list(key) { const a = chJ("iqChat", {})[key] || []; return a.map((m, i) => [m, i]).sort((x, y) => (x[0].ts || 0) - (y[0].ts || 0) || x[1] - y[1]).map((x) => x[0]); },
  remote(key, text, st, img, rp, sts, pl) {
    const t = chTarget(key); if (!t.id || key === "AI") return;
    const c = cid(); L.sent.add(c); chS("iqSentCids", [...L.sent].slice(-400));
    const d = { text: (st ? "[naklejka]" : String(text).slice(0, 1000)) || (img ? "📷 Zdjęcie" : (sts && sts.length ? "[naklejki]" : "…")), st: st || null, cid: c, to: t.to || null };
    if (sts && sts.length > 1) d.sts = sts.slice(0, 12).map(String);
    if (img && String(img).startsWith("data:") && img.length < 700000) d.img = img;
    if (pl && d.img && String(pl).length < 600000) d.pl = String(pl); /* plan z rysunkami i miarami: otwiera sie w Planach */
    if (rp && rp.text) d.rp = { w: rp.who === "Ty" ? L.me : String(rp.who || "").slice(0, 40), t: String(rp.text).slice(0, 120) };
    chPost(t.id, d);
    return c;
  },
  send(key, m) {
    const ts = Date.now(), c = this.remote(key, m.text || "", m.sticker, m.img, m.reply, m.stickers, m.pl);
    chAdd(key, Object.assign({ text: m.text || "", time: hhmm(ts), ts, cid: c, me: true }, m.sticker ? { sticker: m.sticker } : {}, m.stickers && m.stickers.length > 1 ? { stickers: m.stickers } : {}, m.reply ? { reply: m.reply } : {}, m.img ? { photo: "#E3E8F2", img: m.img } : {}));
    try { if (window.Notification && Notification.permission === "default") Notification.requestPermission(); } catch {}
  },
  qs(targets, text) { const q = this._q || []; this._q = []; const T = targets.map((n) => n.replace(/\(.*\)/, "").trim()).filter((k) => k && k !== "AI"); if (text) T.forEach((k) => this.remote(k, text)); if (q.length) Promise.all(q).then((P) => P.filter(Boolean).slice(0, 6).forEach((p) => T.forEach((k) => this.send(k, { text: "", img: p })))); },
  shareGroup(g) { if (!L.on) return; chPost("meta_groups", { text: JSON.stringify(g).slice(0, 1000) }); },
  /* proba powiadomienia: prawdziwa wiadomosc od wlasciciela telefonu do osoby z profilu na probe */
  probe(from) { if (!L.on) return false; chPost("dm_" + slug(L.me), { name: from, text: "🔔 Próba powiadomienia, można zignorować.", st: null, cid: cid(), to: L.me }); return true; },
  hrefOf: chHrefOf, nameOf: chNameOf, keyOf: (n) => (chGroupsAll().find((g) => g.name === n) || {}).key,
  /* zdjecia z szybkiej wiadomosci czekaja tu do wyslania */
  qph(f, M = 900) { if (f) (this._q = this._q || []).push(small(f, M).catch(() => "")); },
  start(db, fs, me) {
    if (L.on) return; L.db = db; L.fs = fs; L.me = me; L.on = true;
    chGroupsAll().forEach((g) => chListen(g.gid, g.key, false));
    chListen("dm_" + slug(me), null, true);
    chGroupDefs();
  },
  /* wspolny wyglad czatu: ostatni wpis w sites/look_<czat>/messages */
  metaSub(path, cb) {
    if (L.subs[path] || !L.on) return; const { collection, query, orderBy, limit, onSnapshot } = L.fs;
    L.subs[path] = onSnapshot(query(collection(L.db, "sites", path, "messages"), orderBy("ts", "desc"), limit(1)), (snap) => { const d = snap.docs[0]; if (d) { const m = d.data(); cb(m.text, m.ts && m.ts.toMillis ? m.ts.toMillis() : Date.now(), m.name); } }, (e) => console.warn("wyglad", e && e.code));
  },
  /* wspolna lista: ostatnie n wpisow, od najnowszego */
  metaList(path, n, cb) {
    if (L.subs[path] || !L.on) return; const { collection, query, orderBy, limit, onSnapshot } = L.fs;
    L.subs[path] = onSnapshot(query(collection(L.db, "sites", path, "messages"), orderBy("ts", "desc"), limit(n)), (snap) => cb(snap.docs.map((d) => { const m = d.data(); return { id: d.id, text: m.text, name: m.name, ts: m.ts && m.ts.toMillis ? m.ts.toMillis() : Date.now() }; })), (e) => console.warn("lista", path, e && e.code));
  },
  metaPost(path, text) { if (!L.on) return Promise.reject(new Error("offline")); const { collection, addDoc, serverTimestamp } = L.fs; return addDoc(collection(L.db, "sites", path, "messages"), { name: L.me, text, ts: serverTimestamp() }); },
  /* z kim najczesciej sie pisze: liczba wiadomosci w obie strony z 14 dni, a gdy malo rozmow, z 60 dni */
  top(n) {
    const C = chJ("iqChat", {}), me = L.me || localStorage.getItem("iqName") || "", now = Date.now(), P = window.IQ.crewOf(), rate = (d) => P.map((k) => { const T = (C[k] || []).map((m) => +m.ts || 0).filter((x) => x > now - d * 864e5); return { k, c: T.length, l: Math.max(0, ...T) }; }).filter((x) => x.c && x.k !== me).sort((a, b) => b.c - a.c || b.l - a.l).map((x) => x.k);
    const A = rate(14); return A.concat(A.length < n ? rate(60).filter((k) => !A.includes(k)) : []).slice(0, n);
  },
  gidOf: (key) => (chGroupsAll().find((g) => g.key === key) || {}).gid,
  total() { const U = chJ("iqUnread", {}); return Object.values(U).reduce((a, b) => a + (+b || 0), 0); },
  status() { return L.on ? (L.err ? "blad: " + L.err : "online") : "wyłączony"; }
};

/* ---------- Przekazywanie / wysylanie do wielu osob / przypisanie zdjecia do budowy ---------- */
const CREW = ["Mateusz P.", "Kamil K.", "Karol C.", "Kacper N.", "Jakub D.", "Jarosław L.", "Andrzej M.", "Patryk K.", "Krzysztof A.", "Michał M.", "Sebastian T.", "Maciej W.", "Gurami J.", "Stanisław K.", "Piotr R.", "Piotr W.", "Rafał R.", "Jakub O.", "Bartosz A.", "Rusłan"];
const SH_SITES = ["Hala Wilanów", "Światłowód Ursynów", "Biurowiec Mokotów", "Szkoła", "RĘKA"];
const SH = { x: [] };
const shMe = () => { try { return L.me || localStorage.getItem("iqName") || ""; } catch { return L.me || ""; } };
const shEsc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function shShrink(file, cb) {
  const fin = (u) => cb(u);
  try {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { try { const k = Math.min(1, 720 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); fin(c.toDataURL("image/jpeg", 0.6)); } catch { fin(url); } };
    im.onerror = () => fin(url); im.src = url;
  } catch { fin(""); }
}
function shSheet(cfg) {
  const host = document.getElementById("frame") || document.body; let ov = document.getElementById("iqShare"); if (ov) ov.remove();
  const me = shMe(), sel = new Set(cfg.sel || []), grp = chGroupsAll().map((g) => ({ k: g.key, n: g.name, g: 1 })), ppl = CREW.filter((n) => n !== me).map((n) => ({ k: n, n }));
  let site = "", q = "", view = "p";
  ov = document.createElement("div"); ov.id = "iqShare"; ov.style.cssText = "position:absolute;left:0;right:0;top:0;bottom:0;z-index:300;background:rgba(20,33,61,.5);display:flex;align-items:flex-end;font-family:'Plus Jakarta Sans',sans-serif";
  const draw = () => {
    const f = (a) => a.filter((x) => !q || x.n.toLowerCase().includes(q.toLowerCase()));
    const row = (x) => `<button data-k="${shEsc(x.k)}" style="flex:none;border:1px solid ${sel.has(x.k) ? "#2F6FED" : "#DDE3EE"};background:${sel.has(x.k) ? "#2F6FED" : "#fff"};color:${sel.has(x.k) ? "#fff" : "#14213D"};border-radius:99px;min-height:30px;padding:0 11px;font:700 12px 'Plus Jakarta Sans',sans-serif;white-space:nowrap">${x.g ? "# " : ""}${shEsc(x.n)}</button>`;
    const prev = cfg.img ? `<img src="${shEsc(cfg.img)}" style="width:64px;height:64px;object-fit:cover;border-radius:10px;flex:none">` : "";
    const pop = !cfg.full && !cfg.preview && !cfg.caption && !cfg.sites;
    if (pop) {
      ov.style.cssText = "position:absolute;left:0;right:0;top:0;bottom:0;z-index:300;background:rgba(20,33,61,.12);font-family:'Plus Jakarta Sans',sans-serif";
      const fr = host.getBoundingClientRect(), an = host.querySelector(cfg.anchor || '[aria-label="Wyślij do kilku osób"]'), ar = an ? an.getBoundingClientRect() : null;
      const above = !ar || (ar.top - fr.top) >= 310, tx = ar ? Math.min(Math.max(ar.left + ar.width / 2 - fr.left - 12 - 8, 12), 330) : 300;
      const pos = !ar ? "bottom:76px" : above ? "bottom:" + Math.max(8, fr.bottom - ar.top + 10) + "px" : "top:" + Math.max(8, ar.bottom - fr.top + 10) + "px";
      const tail = above ? "bottom:-6px;box-shadow:3px 3px 6px rgba(20,33,61,.12)" : "top:-6px;box-shadow:-3px -3px 6px rgba(20,33,61,.1)";
      ov.innerHTML = `<div style="position:absolute;left:12px;right:12px;${pos};background:#fff;border-radius:16px;padding:10px 12px 12px;box-shadow:0 6px 22px rgba(20,33,61,.28);display:flex;flex-direction:column;gap:8px;box-sizing:border-box"><div style="display:flex;align-items:center;gap:6px"><div style="flex:1;font:800 14px 'Plus Jakarta Sans',sans-serif;color:#14213D">${shEsc(cfg.title)}${view === "p" ? "" : " · grupy"}</div><button data-v="1" aria-label="${view === "p" ? "Pokaż grupy" : "Pokaż osoby"}" style="border:0;border-radius:99px;background:#EEF1F7;color:#14213D;font:800 12px 'Plus Jakarta Sans',sans-serif;height:28px;padding:0 10px">${view === "p" ? "Grupy ›" : "‹ Osoby"}</button><button data-x="1" aria-label="Zamknij" style="border:0;border-radius:50%;background:#EEF1F7;color:#14213D;font:800 15px sans-serif;width:28px;height:28px;padding:0">×</button></div><div style="display:flex;flex-wrap:wrap;gap:5px">${(view === "p" ? ppl : grp).map(row).join("")}</div><button data-ok="1" style="border:0;border-radius:12px;background:${sel.size ? "#FFC93C" : "#EEF1F7"};color:#14213D;min-height:38px;font:800 13.5px 'Plus Jakarta Sans',sans-serif">${shEsc(cfg.ok(sel.size, site))}</button><i style="position:absolute;${tail};left:${tx}px;width:14px;height:14px;background:#fff;transform:rotate(45deg)"></i></div>`;
      return;
    }
    ov.style.alignItems = pop ? "flex-end" : "flex-end"; ov.style.background = pop ? "rgba(20,33,61,.18)" : "rgba(20,33,61,.4)";
    ov.innerHTML = `<div style="${pop ? "position:absolute;left:12px;right:12px;bottom:76px;width:auto;max-height:300px;border-radius:16px;box-shadow:0 6px 22px rgba(20,33,61,.28)" : "width:100%;max-height:88%;border-radius:20px 20px 0 0;box-shadow:0 -8px 26px rgba(20,33,61,.28)"};overflow:auto;background:#fff;padding:10px 12px 10px;display:flex;flex-direction:column;gap:7px;box-sizing:border-box"><div style="display:flex;justify-content:space-between;align-items:center"><div style="font:800 14px 'Plus Jakarta Sans',sans-serif;color:#14213D">${shEsc(cfg.title)}</div><button data-x="1" aria-label="Zamknij" style="border:0;border-radius:50%;background:#EEF1F7;color:#14213D;font:800 14px sans-serif;width:28px;height:28px;padding:0">×</button></div>${cfg.preview ? `<div style="display:flex;gap:10px;align-items:center;background:#F2F5FA;border-radius:12px;padding:8px">${prev}<div style="flex:1;min-width:0;font:600 13px 'Plus Jakarta Sans',sans-serif;color:#14213D;max-height:54px;overflow:hidden">${cfg.text ? shEsc(cfg.text) : (cfg.img ? "Zdjęcie" : "")}</div></div>` : ""}${cfg.caption ? `<input data-cap="1" value="${shEsc(cfg.cap || "")}" placeholder="Dodaj opis (opcjonalnie)" aria-label="Opis zdjęcia" style="border:1px solid #C9D2E3;border-radius:12px;padding:0 12px;min-height:42px;font:600 14px 'Plus Jakarta Sans',sans-serif;color:#14213D;width:100%;box-sizing:border-box">` : ""}${cfg.sites ? `<div style="font:700 11px 'Plus Jakarta Sans',sans-serif;color:#6B7690">Przypisz do budowy</div><div style="display:flex;flex-wrap:wrap;gap:6px">${S.names().map((n) => `<button data-s="${shEsc(n)}" style="border:2px solid ${site === n ? "#2F6FED" : "#E3E8F2"};background:${site === n ? "#2F6FED" : "#fff"};color:${site === n ? "#fff" : "#14213D"};border-radius:99px;min-height:30px;padding:0 10px;font:700 12px 'Plus Jakarta Sans',sans-serif">📍 ${shEsc(n)}</button>`).join("")}</div>` : ""}<input data-q="1" value="${shEsc(q)}" placeholder="Szukaj…" aria-label="Szukaj osoby lub grupy" style="border:1px solid #DDE3EE;border-radius:99px;padding:0 12px;min-height:32px;font:600 13px 'Plus Jakarta Sans',sans-serif;color:#14213D;width:100%;box-sizing:border-box"><div style="display:flex;flex-wrap:wrap;gap:5px">${f(grp).map(row).join("")}</div><div style="display:flex;flex-wrap:wrap;gap:5px">${f(ppl).map(row).join("")}</div><button data-ok="1" style="border:0;border-radius:12px;background:${sel.size || site ? "#FFC93C" : "#EEF1F7"};color:#14213D;min-height:38px;font:800 13.5px 'Plus Jakarta Sans',sans-serif;position:sticky;bottom:0">${shEsc(cfg.ok(sel.size, site))}</button></div>`;
    const qi = ov.querySelector("[data-q]"); if (qi && cfg._f) { qi.focus(); try { qi.setSelectionRange(q.length, q.length); } catch {} }
  };
  ov.addEventListener("click", (e) => {
    const t = e.target.closest("button"); if (e.target === ov) return ov.remove(); if (!t) return;
    if (t.dataset.x) return ov.remove();
    if (t.dataset.v) { view = view === "p" ? "g" : "p"; return draw(); }
    if (t.dataset.k != null) { sel.has(t.dataset.k) ? sel.delete(t.dataset.k) : sel.add(t.dataset.k); cfg._f = 0; const cp = ov.querySelector("[data-cap]"); if (cp) cfg.cap = cp.value; return draw(); }
    if (t.dataset.s != null) { site = site === t.dataset.s ? "" : t.dataset.s; const cp = ov.querySelector("[data-cap]"); if (cp) cfg.cap = cp.value; return draw(); }
    if (t.dataset.ok) { if (!sel.size && !site) return; const cp = ov.querySelector("[data-cap]"); ov.remove(); cfg.done([...sel], cp ? cp.value.trim() : "", site); }
  });
  ov.addEventListener("input", (e) => { if (e.target.dataset.q != null) { q = e.target.value; cfg._f = 1; draw(); } });
  host.appendChild(ov); draw();
}
function shRefresh() { try { chRefresh(); chScroll(); if (current && current.setState) current.setState({ _r: Date.now() }); } catch {} }
window.IQ.share = {
  close() { const o = document.getElementById("iqShare"); if (o) o.remove(); },
  extras() { return SH.x.slice(); },
  pick(cb) { shSheet({ title: "Wyślij też do", sel: SH.x, ok: (n) => n ? "Gotowe (" + n + ")" : "Wybierz odbiorców", done: (ks) => { SH.x = ks; cb && cb(); } }); },
  /* wybor odbiorcow (osoby i grupy razem) bez ruszania listy "Wyslij tez do" */
  choose(o) { shSheet({ full: true, title: o.title, sel: o.sel, ok: (n) => n ? "Gotowe (" + n + ")" : "Wybierz odbiorców", done: (ks) => o.done(ks) }); },
  label: (k) => (k.startsWith("G:") ? "grupa " + chNameOf(k) : k),
  clear() { SH.x = []; },
  shrink: shShrink,
  flush(m, cur) { const ks = SH.x.filter((k) => k !== cur); if (m.img) { SH.x.forEach((k) => { const g = SH_SITES.find((n) => "G:" + n === k); if (g) { try { const P = chJ("iqSitePhotos", []); P.push({ site: g, img: m.img, text: m.text || "", by: shMe(), ts: Date.now() }); chS("iqSitePhotos", P.slice(-60)); } catch {} } }); } ks.forEach((k) => window.IQ.chat.send(k, { text: m.text || "", sticker: m.sticker, stickers: m.stickers, img: m.img })); if (SH.x.length) { SH.x = []; } return ks.length; },
  open(o) {
    shSheet({ title: o.title || (o.fwd ? "Przekaż dalej" : "Wyślij"), anchor: o.anchor, preview: o.pop ? 0 : 1, text: o.text, img: o.img, caption: !o.pop && !!o.img && !o.fwd, cap: o.cap, sites: !o.pop && !!o.img, sel: o.keys || [],
      ok: (n, site) => o.pop ? (n ? "Przekaż (" + n + ")" : "Wybierz odbiorców") : (n || site) ? "Wyślij" + (n ? " do " + n : "") + (site ? " + przypisz do budowy" : "") : "Wybierz odbiorców lub budowę",
      done: (ks, cap, site) => {
        const base = o.fwd ? ("↪ " + (o.text || "")).trim() : (cap || o.text || ""), keys = new Set(ks);
        if (site) { const gk = "G:" + site; try { const P = chJ("iqSitePhotos", []); P.push({ site, img: o.img || "", text: cap || o.text || "", by: shMe(), ts: Date.now() }); chS("iqSitePhotos", P.slice(-60)); } catch {} if (!keys.has(gk) && SH_SITES.includes(site)) window.IQ.chat.send(gk, { text: "📍 " + site + (base ? " – " + base : ""), img: o.img || undefined }); }
        keys.forEach((k) => window.IQ.chat.send(k, { text: base, img: o.img || undefined }));
        shRefresh(); o.done && o.done(ks, site);
      } });
  },
  photo(file, o) { shShrink(file, (u) => { if (!u) return; this.open({ img: u, cap: o.caption, keys: o.keys || [], done: o.done }); }); }
};

/* ---------- Naklejki: przeciaganie miedzy tematami ---------- */
(function () {
  let d = null, ghost = null, hot = null, tm = null, supp = 0;
  const hit = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.closest ? e.closest("[data-tc]") : null; };
  const pt = (e) => (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
  function begin(btn, x, y) {
    d = { id: btn.dataset.sid, btn, x, y, on: false }; if (!d.id) d = null;
  }
  function start() {
    if (!d || d.on) return; d.on = true;
    const im = d.btn.querySelector("img"); ghost = document.createElement("div");
    ghost.style.cssText = "position:fixed;z-index:99999;pointer-events:none;width:72px;height:72px;border-radius:14px;background:#fff;box-shadow:0 8px 22px rgba(20,33,61,.4);display:grid;place-items:center;opacity:.95;transform:translate(-50%,-60%)";
    if (im) { const c = document.createElement("img"); c.src = im.src; c.style.cssText = "width:64px;height:64px;object-fit:contain"; ghost.appendChild(c); }
    document.body.appendChild(ghost); d.btn.style.opacity = ".35"; try { navigator.vibrate && navigator.vibrate(15); } catch {}
  }
  function move(x, y) {
    if (!d) return; if (!d.on) return;
    ghost.style.left = x + "px"; ghost.style.top = y + "px";
    const t = hit(x, y); if (hot && hot !== t) { hot.style.outline = ""; } hot = t && t.dataset.tc ? t : null; if (hot) hot.style.outline = "3px solid #FFC93C";
    const st = document.getElementById("iqTabs"); if (st) { const r = st.getBoundingClientRect(); if (y > r.top - 20 && y < r.bottom + 20) { if (x > r.right - 36) st.scrollLeft += 12; else if (x < r.left + 36) st.scrollLeft -= 12; } }
  }
  function end() {
    if (!d) return; const was = d; d = null; clearTimeout(tm);
    if (!was.on) return;
    supp = Date.now(); if (ghost) { ghost.remove(); ghost = null; } was.btn.style.opacity = "";
    const h = hot; if (hot) { hot.style.outline = ""; hot = null; }
    if (h && h.dataset.tc && window.IQ.stkSetCat) { window.IQ.stkSetCat(was.id, h.dataset.tc); try { current && current.setState && current.setState({ stv: Date.now(), stmv: "" }); } catch {} }
  }
  document.addEventListener("mousedown", (e) => { const b = e.target.closest && e.target.closest("[data-sid]"); if (!b || !b.dataset.ed || e.button !== 0) return; begin(b, e.clientX, e.clientY); e.preventDefault(); }, true);
  document.addEventListener("mousemove", (e) => { if (!d) return; if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) start(); move(e.clientX, e.clientY); }, true);
  document.addEventListener("mouseup", () => end(), true);
  document.addEventListener("touchstart", (e) => { const b = e.target.closest && e.target.closest("[data-sid]"); if (!b || !b.dataset.ed) return; const p = pt(e); begin(b, p.clientX, p.clientY); tm = setTimeout(() => { if (d) { start(); move(d.x, d.y); } }, 320); }, { capture: true, passive: true });
  document.addEventListener("touchmove", (e) => { if (!d) return; const p = pt(e); if (!d.on) { if (Math.hypot(p.clientX - d.x, p.clientY - d.y) > 10) { clearTimeout(tm); d = null; } return; } e.preventDefault(); move(p.clientX, p.clientY); }, { capture: true, passive: false });
  document.addEventListener("touchend", () => end(), true);
  document.addEventListener("touchcancel", () => { if (d && d.on) { if (ghost) ghost.remove(); ghost = null; d.btn.style.opacity = ""; } clearTimeout(tm); d = null; }, true);
  document.addEventListener("click", (e) => { if (Date.now() - supp < 450 && e.target.closest && e.target.closest("[data-sid]")) { e.stopPropagation(); e.preventDefault(); } }, true);
})();

/* ---------- Odpowiedz przez przesuniecie wiadomosci w bok (jak w komunikatorach) ---------- */
(function () {
  let g = null, supp = 0;
  const TH = 44;
  const pt = (e) => (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
  function rowOf(t) { const r = t.closest && t.closest("[data-mid]"); if (!r || !r.firstElementChild) return null; if (t.closest("a,input,textarea,label,[data-sid],audio")) return null; return r; }
  function begin(e) {
    const r = rowOf(e.target); if (!r || !/^(Czat|Dm)/.test(location.hash.slice(1))) return;
    const p = pt(e); g = { r, el: r.firstElementChild, x: p.clientX, y: p.clientY, on: false, fired: false, ic: null };
  }
  function icon() { const i = document.createElement("div"); i.style.cssText = "position:absolute;left:6px;top:50%;width:30px;height:30px;margin-top:-15px;border-radius:50%;background:#E3E8F2;display:grid;place-items:center;font:800 15px sans-serif;color:#14213D;opacity:0;pointer-events:none;transition:transform .1s"; i.textContent = "↩"; return i; }
  function move(e) {
    if (!g) return; const p = pt(e), dx = p.clientX - g.x, dy = p.clientY - g.y;
    if (!g.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { g = null; return; }
      if (dx > 12 && dx > Math.abs(dy) * 1.5) { g.on = true; g.r.style.position = "relative"; g.ic = icon(); g.r.insertBefore(g.ic, g.r.firstChild); g.el.style.transition = "none"; } else return;
    }
    if (e.cancelable) e.preventDefault();
    const d = Math.max(0, Math.min(dx, 56)); g.el.style.transform = "translateX(" + d + "px)";
    g.ic.style.opacity = String(Math.min(1, d / TH)); const hit = d >= TH; g.ic.style.transform = hit ? "scale(1.2)" : "scale(1)"; g.ic.style.background = hit ? "#FFC93C" : "#E3E8F2";
    if (hit && !g.fired) { g.fired = true; try { navigator.vibrate && navigator.vibrate(12); } catch {} } if (!hit) g.fired = false;
    g.dx = d;
  }
  function end() {
    if (!g) return; const s = g; g = null; if (!s.on) return;
    supp = Date.now(); s.el.style.transition = "transform .18s"; s.el.style.transform = ""; setTimeout(() => { if (s.ic) s.ic.remove(); s.el.style.transition = ""; }, 200);
    if (s.dx >= TH) { const fn = window.__iqRep && window.__iqRep[s.r.dataset.mid]; if (fn) { fn(); setTimeout(() => { const i = document.querySelector('input[aria-label="Wiadomość"]'); if (i) i.focus(); }, 60); } }
  }
  document.addEventListener("touchstart", begin, { capture: true, passive: true });
  document.addEventListener("touchmove", move, { capture: true, passive: false });
  document.addEventListener("touchend", end, true);
  document.addEventListener("touchcancel", () => { if (g && g.on) { g.el.style.transform = ""; if (g.ic) g.ic.remove(); } g = null; }, true);
  document.addEventListener("mousedown", (e) => { if (e.button === 0) begin(e); }, true);
  document.addEventListener("mousemove", (e) => { if (g) move(e); }, true);
  document.addEventListener("mouseup", end, true);
  document.addEventListener("click", (e) => { if (Date.now() - supp < 400 && e.target.closest && e.target.closest("[data-mid]")) { e.stopPropagation(); e.preventDefault(); } }, true);
})();

/* ---------- Cytat w wiadomosci: dotkniecie przewija do oryginalu ---------- */
document.addEventListener("click", (e) => {
  const q = e.target.closest && e.target.closest("[data-qt]"); if (!q) return;
  e.stopPropagation(); e.preventDefault();
  const rows = [...document.querySelectorAll("[data-mid]")], id = q.dataset.qmid, tx = (q.dataset.qtx || "").slice(0, 30);
  let r = id && rows.find((x) => x.dataset.mid === id); if (!r && tx) r = rows.find((x) => !x.contains(q) && x.textContent.includes(tx));
  if (!r) return; r.scrollIntoView({ block: "center", behavior: "smooth" });
  const b = r.querySelector("button") || r; const old = b.style.boxShadow; b.style.transition = "box-shadow .3s"; b.style.boxShadow = "0 0 0 4px #FFC93C"; setTimeout(() => { b.style.boxShadow = old; }, 1300);
}, true);

/* ---------- Pasek tematow naklejek: strzalki, kolko myszy, przeciaganie myszka ---------- */
(function () {
  let drag = null;
  function ensure() {
    const st = document.getElementById("iqTabs"); if (!st) return; const row = st.parentElement; if (!row) return;
    row.querySelectorAll("[data-tarr]").forEach((x) => x.remove());
    const a = st.querySelector("button[style*='background:#14213D']"); if (a && (st._act !== a.textContent || st._pos !== a.offsetLeft)) { st._pos = a.offsetLeft; st._act = a.textContent; const r = a.getBoundingClientRect(), p = st.getBoundingClientRect(); if (r.left < p.left || r.right > p.right) st.scrollLeft += (r.left + r.width / 2) - (p.left + p.width / 2); }
  }
  setInterval(ensure, 250);
  document.addEventListener("wheel", (e) => { const st = e.target.closest && e.target.closest("#iqTabs"); if (st && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { st.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false, capture: true });
  document.addEventListener("mousedown", (e) => { const st = e.target.closest && e.target.closest("#iqTabs"); if (!st || e.button !== 0) return; drag = { st, x: e.clientX, l: st.scrollLeft, m: false }; }, true);
  document.addEventListener("mousemove", (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 5) drag.m = true; if (drag.m) drag.st.scrollLeft = drag.l - dx; }, true);
  document.addEventListener("mouseup", () => { if (drag && drag.m) { drag.sup = Date.now(); window.__tabSup = Date.now(); } drag = null; }, true);
  document.addEventListener("click", (e) => { if (window.__tabSup && Date.now() - window.__tabSup < 300 && e.target.closest && e.target.closest("#iqTabs")) { e.stopPropagation(); e.preventDefault(); } }, true);
})();

/* ---------- Mini-ikony nieprzeczytanych czatow pod paskiem przypietych ---------- */
(function () {
  const ini = (n) => String(n).replace(/\./g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  function items() {
    const U = chJ("iqUnread", {}), out = [], here = location.hash.slice(1);
    chGroupsAll().forEach((g) => { if (U[g.href] > 0 && g.href !== here) out.push({ href: g.href, n: g.name, c: U[g.href], g: 1 }); });
    CREW.concat("Kierownik").forEach((n) => { const h = chHrefOf(n); if (U[h] > 0 && h !== here) out.push({ href: h, n, c: U[h] }); });
    return out;
  }
  function tick() {
    const h = location.hash.slice(1); const ex = document.getElementById("iqUnr");
    const strip = /^(Czat|Dm)/.test(h) ? document.querySelector('#frame div[style*="padding-top:4px"][style*="overflow:hidden"][style*="justify-content:space-between"]') : null;
    if (!strip) { if (ex) ex.remove(); return; }
    const wrap = strip.parentElement; if (!wrap || !wrap.parentElement) return;
    const it = items(), key = JSON.stringify(it);
    if (ex && ex.dataset.k === key && ex.previousElementSibling === wrap) return;
    if (ex) ex.remove(); if (!it.length) return;
    const r = document.createElement("div"); r.id = "iqUnr"; r.dataset.k = key; r.setAttribute("aria-label", "Nieprzeczytane czaty");
    r.style.cssText = "display:flex;gap:7px;align-items:center;overflow-x:auto;scrollbar-width:none;padding:4px 14px 6px;flex:none";
    r.innerHTML = '<span style="flex:none;font:800 10px \'Plus Jakarta Sans\',sans-serif;color:#6B7690">NOWE</span>' + it.map((x) => `<a href="#${x.href}" aria-label="Nieprzeczytane: ${shEsc(x.n)} (${x.c})" title="${shEsc(x.n)}" style="position:relative;flex:none;width:26px;height:26px;border-radius:50%;background:${x.g ? "#14213D" : colFor(x.n)};color:#fff;display:grid;place-items:center;font:800 10px 'Plus Jakarta Sans',sans-serif;text-decoration:none">${shEsc(ini(x.n))}<i style="position:absolute;top:-4px;right:-5px;min-width:14px;height:14px;box-sizing:border-box;padding:0 3px;border-radius:7px;background:#E5484D;color:#fff;border:1.5px solid #fff;font:800 8.5px 'Plus Jakarta Sans',sans-serif;font-style:normal;display:grid;place-items:center">${x.c}</i></a>`).join("");
    wrap.parentElement.insertBefore(r, wrap.nextSibling);
  }
  setInterval(tick, 500);
})();

/* ---------- Dotkniecie pustego pola czatu zamyka menu, dymki i panele ---------- */
document.addEventListener("click", (e) => {
  if (!/^(Czat|Dm)/.test(location.hash.slice(1))) return;
  const t = e.target; if (!t.closest || !t.closest("#frame")) return;
  if (t.closest("button,a,input,textarea,label,select,svg,img,[data-qt],[data-sid],#iqShare,#iqUnr,#iqTabs,summary,details")) return;
  if (!t.closest(".body,.chat,[data-chat],[data-mid]")) return;
  window.IQ.share.close();
  try { if (current && current.setState) current.setState({ sel: 0, emoji: false, attach: false, rm: {}, rec: false }); } catch {}
}, false);
document.addEventListener("dragstart", (e) => { if (e.target.closest && e.target.closest("[data-mid],[data-sid]")) e.preventDefault(); }, true);

/* ---------- Sprawdzanie, czy jest nowsza wersja aplikacji (pamiec podreczna przegladarki) ---------- */
(function () {
  let B = 0; try { B = +new URL(import.meta.url).searchParams.get("v") || 0; } catch {}
  if (!B) return;
  const chk = async () => {
    try {
      const r = await fetch("version.txt?t=" + Date.now(), { cache: "no-store" }); const n = +(await r.text());
      if (n > B && !document.getElementById("iqNew")) {
        const b = document.createElement("button"); b.id = "iqNew"; b.textContent = "Nowa wersja – dotknij, aby odświeżyć";
        b.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:99998;border:0;border-radius:99px;background:#FFC93C;color:#14213D;font:800 13px 'Plus Jakarta Sans',sans-serif;padding:11px 18px;max-width:calc(100vw - 32px);box-sizing:border-box;text-align:center;white-space:normal;box-shadow:0 6px 20px rgba(20,33,61,.35)";
        b.onclick = () => location.reload(); document.body.appendChild(b);
      }
    } catch {}
  };
  setTimeout(chk, 4000); setInterval(chk, 60000);
})();

/* ---------- wlasny podglad aparatu (getUserMedia) dla przyciskow "Zrob zdjecie" ---------- */
function openCamera(input) {
  return new Promise((done) => {
    const fb = () => { input.dataset.iqNoCam = "1"; input.click(); setTimeout(() => delete input.dataset.iqNoCam, 500); done(); };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return fb();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } }, audio: false }).then((stream) => {
      const w = document.createElement("div"); w.id = "iqCam";
      w.style.cssText = "position:fixed;inset:0;z-index:99999;background:#0B1220;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px";
      w.innerHTML = '<video autoplay playsinline muted style="max-width:100%;max-height:78vh;border-radius:14px;background:#000"></video><div style="display:flex;gap:16px;align-items:center"><button data-c="x" style="min-height:52px;padding:0 20px;border:0;border-radius:14px;background:#E3E8F2;color:#14213D;font:800 15px sans-serif">Anuluj</button><button data-c="s" aria-label="Zrób zdjęcie" style="width:72px;height:72px;border-radius:50%;border:5px solid #fff;background:#FFC93C"></button></div>';
      document.body.appendChild(w); const v = w.querySelector("video"); v.srcObject = stream;
      const end = () => { try { stream.getTracks().forEach((t) => t.stop()); } catch {} w.remove(); done(); };
      w.addEventListener("click", (e) => {
        const c = e.target.closest("[data-c]"); if (!c) return;
        if (c.dataset.c === "x" || !v.videoWidth) return end();
        const cv = document.createElement("canvas"), k = Math.min(1, 2000 / Math.max(v.videoWidth, v.videoHeight)); cv.width = Math.round(v.videoWidth * k); cv.height = Math.round(v.videoHeight * k);
        cv.getContext("2d").drawImage(v, 0, 0, cv.width, cv.height);
        cv.toBlob((bl) => { try { const f = new File([bl], "zdjecie-" + Date.now() + ".jpg", { type: "image/jpeg" }), dt = new DataTransfer(); dt.items.add(f); input.files = dt.files; input.dispatchEvent(new Event("change", { bubbles: true })); } catch {} end(); }, "image/jpeg", 0.9);
      });
    }, fb);
  });
}
document.addEventListener("click", (e) => {
  const t = e.target; if (!t || !t.closest) return;
  const inp = t.matches && t.matches("input[type=file][capture]") ? t : (t.closest("label") && t.closest("label").querySelector("input[type=file][capture]"));
  if (!inp || inp.dataset.iqNoCam) return;
  if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return; /* telefon: systemowy aparat */
  e.preventDefault(); e.stopPropagation(); openCamera(inp);
}, true);
/* zdjecie z ekranu Dzis -> zdjecia budowy */
document.addEventListener("change", async (e) => {
  const t = e.target; if (!t || t.getAttribute("aria-label") !== "Zrób zdjęcie aparatem" || !t.files || !t.files[0]) return;
  try { const d = await small(t.files[0], 720), P = JSON.parse(localStorage.getItem("iqSitePhotos") || "[]"), st = IQ.st(); P.push({ site: st.site, img: d, text: "", by: st.me ? st.me.name : "", ts: Date.now() }); localStorage.setItem("iqSitePhotos", JSON.stringify(P)); toast("Zdjęcie zapisane w zdjęciach budowy: " + st.site); } catch { toast("Nie udało się zapisać zdjęcia."); }
  t.value = "";
}, true);

/* pelny ekran + przypiecie aplikacji do ekranu telefonu (ikony w Wiecej) */
let iqPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); iqPrompt = e; });
window.addEventListener("appinstalled", () => { iqPrompt = null; toast("Aplikacja przypięta do ekranu telefonu ✓"); });
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-act]"); if (!b) return;
  const a = b.getAttribute("data-act"), d = document.documentElement;
  if (a === "fs") {
    const on = !!(document.fullscreenElement || document.webkitFullscreenElement), pwa = window.matchMedia && window.matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches;
    if (pwa && !on) { toast("Aplikacja jest już bez paska przeglądarki, a ikony telefonu widać nad granatowym paskiem."); return; }
    try { if (on) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const f = d.requestFullscreen || d.webkitRequestFullscreen; if (!f) { toast("Ta przeglądarka nie pozwala na pełny ekran. Przypnij aplikację do ekranu telefonu."); return; } const p = f.call(d); if (p && p.then) p.then(() => toast("Pełny ekran chowa też ikony telefonu. Przesuń palcem od góry, żeby je na chwilę zobaczyć. Najlepiej przypnij aplikację (druga ikona): będzie bez paska przeglądarki, a ikony telefonu zostaną na granatowym tle."), () => {}); if (p && p.catch) p.catch(() => toast("Przeglądarka odmówiła pełnego ekranu. Przypnij aplikację do ekranu telefonu.")); } } catch { toast("Przeglądarka odmówiła pełnego ekranu."); }
  } else if (a === "install") {
    if (window.matchMedia && window.matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches) { toast("Aplikacja jest już przypięta i uruchomiona z ekranu telefonu."); return; }
    if (iqPrompt) { const p = iqPrompt; iqPrompt = null; p.prompt(); return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    toast(ios ? "Dotknij Udostępnij → „Do ekranu początkowego”." : "Otwórz menu przeglądarki ⋮ → „Zainstaluj aplikację” albo „Dodaj do ekranu głównego” (najlepiej w Chrome).");
  }
}, true);

/* pole wiadomosci: Enter = nowa linia (jak WhatsApp), pole rosnie; szukanie: Enter lub lupa chowa klawiature */
const autoGrow = (t) => { t.style.height = "auto"; t.style.height = Math.min(104, Math.max(44, t.scrollHeight)) + "px"; };
document.addEventListener("input", (e) => { const t = e.target; if (t && t.tagName === "TEXTAREA" && t.getAttribute("aria-label") === "Wiadomość") autoGrow(t); }, true);
new MutationObserver(() => { document.querySelectorAll('#frame textarea[aria-label="Wiadomość"]').forEach((t) => { if (!t.dataset.ag || t.value.length !== +t.dataset.ag) { t.dataset.ag = t.value.length; autoGrow(t); } }); }).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener("keydown", (e) => { const t = e.target; if (e.key === "Enter" && t && t.tagName === "INPUT" && t.getAttribute("aria-label") === "Szukaj w czacie") { e.preventDefault(); t.blur(); } }, true);
document.addEventListener("click", (e) => { const q = document.querySelector('#frame input[aria-label="Szukaj w czacie"]'); if (q && e.target !== q && q.parentElement && q.parentElement.contains(e.target)) { e.preventDefault(); q.blur(); } }, true);

/* ptaszek albo Enter na klawiaturze zamyka ja; w polach czatu Enter dziala po staremu (tam jest textarea) */
document.addEventListener("keydown", (e) => { const t = e.target; if (e.key === "Enter" && !e.defaultPrevented && t && t.tagName === "INPUT" && !/^(checkbox|radio|button|submit|file|range)$/.test(t.type)) { const l = t.getAttribute("aria-label"), off = () => { const a = document.activeElement; if (a && a.tagName === "INPUT" && (a === t || (l && a.getAttribute("aria-label") === l))) a.blur(); }; /* ekran moze sie w tym czasie przerysowac i oddac fokus nowemu polu */ [0, 40, 120].forEach((d) => setTimeout(off, d)); } });
document.addEventListener("focusin", (e) => { const t = e.target; if (t && t.tagName === "INPUT" && !t.enterKeyHint) t.enterKeyHint = "done"; });
/* klawiatura: aktywne pole przewijane na srodek widocznego obszaru */
document.addEventListener("focusin", (e) => { const t = e.target; if (!t || !t.closest || !t.closest("#frame") || !/^(INPUT|TEXTAREA)$/.test(t.tagName)) return; setTimeout(() => { try { t.scrollIntoView({ block: "center", behavior: "smooth" }); } catch {} }, 350); });

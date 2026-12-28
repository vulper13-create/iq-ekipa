/* Odczyt paragonu ze zdjecia: Tesseract.js (w przegladarce, zdjecie nie opuszcza telefonu) + parser polskich paragonow. */
const CDN = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
let loading = null;
function loadLib() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!loading) loading = new Promise((ok, no) => { const s = document.createElement("script"); s.src = CDN; s.onload = () => ok(window.Tesseract); s.onerror = () => { loading = null; no(new Error("Nie udało się pobrać modułu rozpoznawania tekstu (potrzebny internet przy pierwszym użyciu).")); }; document.head.appendChild(s); });
  return loading;
}
/* zmniejsza/powieksza, skala szarosci, kontrast: zdjecie z telefonu -> dobre dla OCR */
export function prepare(file, maxSide = 2200) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(maxSide / Math.max(im.width, im.height), 3), c = document.createElement("canvas");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const x = c.getContext("2d"); x.filter = "grayscale(1) contrast(1.35)"; x.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c);
    };
    im.onerror = () => { URL.revokeObjectURL(url); no(new Error("Nie można otworzyć zdjęcia.")); }; im.src = url;
  });
}
export async function readReceipt(file, onProgress) {
  const T = await loadLib(), cv = await prepare(file);
  const w = await T.createWorker("pol", 1, { logger: (m) => { if (m.status === "recognizing text" && onProgress) onProgress(Math.round(m.progress * 100)); else if (onProgress && /load|init/.test(m.status || "")) onProgress(-1); } });
  try { await w.setParameters({ tessedit_pageseg_mode: "6", preserve_interword_spaces: "1" }); const r = await w.recognize(cv); return enhance(parseReceipt(r.data.text)); }
  finally { try { await w.terminate(); } catch {} }
}
/* zwykly tekst ze zdjecia, bez wysylania go poza telefon; dobry dla druku i zrzutow ekranu, slaby dla pisma recznego */
export async function readText(file, onProgress) {
  const T = await loadLib(), cv = flatten(await prepare(file)), w = await T.createWorker("pol", 1, { logger: (m) => { if (m.status === "recognizing text" && onProgress) onProgress(Math.round(m.progress * 100)); } });
  try { await w.setParameters({ tessedit_pageseg_mode: "6", preserve_interword_spaces: "1" }); return (await w.recognize(cv)).data.text || ""; } finally { try { await w.terminate(); } catch {} }
}
/* wyrownuje cien i slabe swiatlo: jasnosc wzgledem najblizszego otoczenia; bin = czysto czarno-biale */
function flatten(cv, bin) {
  const w = cv.width, h = cv.height, c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); g.drawImage(cv, 0, 0); const im = g.getImageData(0, 0, w, h), d = im.data, W = w + 1, S = new Float64Array(W * (h + 1)), r = Math.max(12, Math.round(Math.max(w, h) / 60));
  for (let y = 0; y < h; y++) { let a = 0; for (let x = 0; x < w; x++) { a += d[(y * w + x) * 4]; S[(y + 1) * W + x + 1] = S[y * W + x + 1] + a; } }
  for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1); for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), m = (S[y1 * W + x1] - S[y0 * W + x1] - S[y1 * W + x0] + S[y0 * W + x0]) / ((y1 - y0) * (x1 - x0)), i = (y * w + x) * 4, q = d[i] / (m || 1);
    d[i] = d[i + 1] = d[i + 2] = bin ? (q < 0.82 ? 0 : 255) : Math.max(0, Math.min(255, (q - 0.45) * 480)); } }
  g.putImageData(im, 0, 0); return c;
}
/* ponowne sprawdzenie: trzy odczyty tego samego zdjecia roznymi metodami, potem glosowanie (takze z poprzednim wynikiem) */
export async function recheckReceipt(file, prev, onProgress) {
  const T = await loadLib(), cv = await prepare(file); let n = 0;
  const w = await T.createWorker("pol", 1, { logger: (m) => { if (m.status === "recognizing text" && onProgress) onProgress(Math.min(99, Math.round((n + m.progress) * 100 / 3))); } });
  const R = []; let bad = null;
  try {
    for (const [mk, psm] of [[() => flatten(cv, false), "6"], [() => flatten(cv, true), "6"], [() => cv, "4"]]) {
      try { await w.setParameters({ tessedit_pageseg_mode: psm, preserve_interword_spaces: "1" }); R.push(enhance(parseReceipt((await w.recognize(mk())).data.text))); } catch (e) { bad = e; }
      n++;
    }
  } finally { try { await w.terminate(); } catch {} }
  if (!R.length) throw bad || new Error("Nie udało się odczytać zdjęcia.");
  return merge(prev ? [prev, ...R] : R);
}
const rateFits = (t, v) => [23, 8, 5].some((r) => Math.abs(t * r / (100 + r) - v) < 0.011);
export function merge(R) {
  const vote = (key, wt = () => 1) => { const M = new Map(); R.forEach((r) => { const v = r[key]; if (v === "" || v == null) return; M.set(v, (M.get(v) || 0) + wt(r)); }); return [...M.entries()].sort((a, b) => b[1] - a[1])[0] || ["", 0]; };
  const o = { fixes: [], conf: [] };
  o.nip = vote("nip", (r) => (r.nipValid ? 10 : 1))[0]; o.nipValid = nipOk(o.nip);
  const same = R.filter((r) => r.nip === o.nip && r.seller); o.seller = (same.length ? merge1(same, "seller") : "") || vote("seller")[0];
  const B = R.filter((r) => r.bnip && r.bnip !== o.nip); o.bnip = B.length ? (B.find((r) => r.bnipValid) || B[0]).bnip : ""; o.bnipValid = nipOk(o.bnip);
  const t = vote("total", (r) => (r.conf && r.conf[0] ? r.conf[0].score : 1)); o.total = t[0] === "" ? null : t[0];
  const hits = R.filter((r) => r.total === o.total).length; o.sure = o.total > 0 && (R.some((r) => r.total === o.total && r.sure) || hits >= 3); o.conf = [{ amount: o.total, score: t[1] }];
  const v = vote("vat", (r) => (o.total > 0 && rateFits(o.total, r.vat) ? 10 : 1)); o.vat = v[0] === "" ? null : v[0];
  o.date = vote("date")[0]; o.no = vote("no")[0]; o.pay = vote("pay")[0]; o.fuel = R.filter((r) => r.fuel).length * 2 > R.length;
  return o;
}
function merge1(R, key) { const M = new Map(); R.forEach((r) => M.set(r[key], (M.get(r[key]) || 0) + 1)); return [...M.entries()].sort((a, b) => b[1] - a[1])[0][0]; }
const money = (s) => { const m = String(s).match(/(\d{1,6})[.,\s](\d{2})(?!\d)/); return m ? parseFloat(m[1] + "." + m[2]) : null; };
const allMoney = (line) => [...String(line).matchAll(/(\d{1,6})\s?[.,]\s?(\d{2})(?!\d)/g)].map((m) => parseFloat(m[1] + "." + m[2]));
export function nipOk(n) { const d = String(n).replace(/\D/g, ""); if (d.length !== 10) return false; const w = [6, 5, 7, 2, 3, 4, 5, 6, 7]; let s = 0; for (let i = 0; i < 9; i++) s += w[i] * +d[i]; return s % 11 === +d[9]; }
export function parseReceipt(text, today = new Date()) {
  const raw = String(text || ""), lines = raw.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const res = { raw, seller: "", nip: "", nipValid: false, date: "", total: null, vat: null, pay: "", no: "", conf: [] };
  /* sprzedawca: pierwsza sensowna linia z literami (przed adresem) */
  for (const l of lines.slice(0, 6)) {
    if (/paragon|fiskaln|nip|tel|ul\.|^\d{2}-\d{3}/i.test(l)) continue;
    const letters = (l.match(/[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]/g) || []).length; if (letters < 5) continue;
    let n = l.replace(/\b(sp\.?\s*z\s*o\.?\s*o\.?|s\.?\s*a\.?|sp\.?\s*k\.?|sp\.?\s*j\.?)\s*[.,]?\s*$/i, "").replace(/[^A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż0-9&.\- ]/g, "").replace(/\s+S[pd]\b\.?.*$/i, "").replace(/\s+S\.?\s?A\.?\s*$/i, "").replace(/\b(Sp|SD|Z|0|O)\b\.?\s*$/g, "").replace(/[.\s]+$/, "").trim();
    n = n.toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()); if (n.length >= 3) { res.seller = n; break; }
  }
  /* NIP */
  for (const l of lines) { const m = l.match(/NIP[:\s.]*([0-9OoIl\- ]{10,16})/i); if (m) { const d = m[1].replace(/[Oo]/g, "0").replace(/[Il]/g, "1").replace(/\D/g, ""); if (d.length === 10) { res.nip = d.slice(0, 3) + "-" + d.slice(3, 5) + "-" + d.slice(5, 7) + "-" + d.slice(7); res.nipValid = nipOk(d); break; } } }
  /* NIP nabywcy: linia z "nabywca/odbiorca" + NIP (ta sama lub nastepne), albo drugi, rozny NIP na paragonie */
  { const fmt = (d) => d.slice(0, 3) + "-" + d.slice(3, 5) + "-" + d.slice(5, 7) + "-" + d.slice(7), clean = (x) => x.replace(/[Oo]/g, "0").replace(/[Il]/g, "1").replace(/\D/g, "");
    const found = []; lines.forEach((l, i) => { const re = /NIP\s*(?:nabywcy|odbiorcy|kupuj[aą]cego)?[:\s.\-]*([0-9OoIl][0-9OoIl\- ]{8,14})/gi; let m; while ((m = re.exec(l))) { const d = clean(m[1]); if (d.length === 10) found.push({ i, d, ctx: (lines[i - 1] || "") + " " + l.slice(0, m.index) + " " + m[0].slice(0, 20) }); } });
    const buy = found.find((x) => /nabywc|odbiorc|kupuj/i.test(x.ctx)) || found.find((x) => x.d !== found[0].d && found[0] && x.i > found[0].i);
    if (buy && (!found[0] || buy !== found[0] || /nabywc|odbiorc/i.test(buy.ctx))) { res.bnip = fmt(buy.d); res.bnipValid = nipOk(buy.d); }
    if (res.bnip && res.nip && res.bnip === res.nip) { res.bnip = ""; res.bnipValid = false; } }
  /* paliwo */
  res.fuel = /(\bPB ?9[58]\b|\bON\b.*(l|ltr)|diesel|benzyn|olej nap[eę]dowy|\bLPG\b|\bpaliwo\b|\bVERVA\b|\bE ?95\b|\bUnleaded\b)/i.test(raw) || /\b(orlen|bp|shell|circle k|moya|lotos|amic)\b/i.test(lines.slice(0, 4).join(" "));
  /* data */
  const ok = (y, mo, d) => { const dt = new Date(y, mo - 1, d); return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt - today < 1000 * 3600 * 24 && today - dt < 1000 * 3600 * 24 * 800 ? dt : null; };
  const p2 = (n) => String(n).padStart(2, "0");
  for (const l of lines) {
    let m = l.match(/(20\d{2})[-./](\d{2})[-./](\d{2})/), dt = m && ok(+m[1], +m[2], +m[3]);
    if (!dt) { m = l.match(/(\d{2})[-./](\d{2})[-./](20\d{2})/); dt = m && ok(+m[3], +m[2], +m[1]); }
    if (dt) { res.date = dt.getFullYear() + "-" + p2(dt.getMonth() + 1) + "-" + p2(dt.getDate()); break; }
  }
  /* kwota: glosowanie kilku linii (SUMA, platnosc, wplacono, sprzedaz opodatkowana) */
  const votes = new Map(), bump = (v, w) => votes.set(v, (votes.get(v) || 0) + w);
  lines.forEach((l) => {
    if (/suma\s*ptu|ptu\s*[a-g]\b|vat/i.test(l) && !/sprzed/i.test(l)) return;
    if (/(suma|razem|do zap[łl]aty|nale[żz]no[śs][ćc])\s*(pln|zł|zl)?/i.test(l) && !/suma\s*op/i.test(l)) allMoney(l).slice(-1).forEach((v) => bump(v, 3));
    else if (/(p[łl]atno[śs][ćc]|karta|got[óo]wk|wp[łl]acono|zap[łl]acono|kredyt|debet)/i.test(l)) allMoney(l).slice(-1).forEach((v) => bump(v, 2));
    else if (/sprzed\.?\s*op/i.test(l)) allMoney(l).slice(0, 1).forEach((v) => bump(v, 1.5));
  });
  /* kandydaci z innych linii (slabszy glos) + sprawdzenie spojnosci z kwota VAT (digit OCR: 8/6, 3/8 itp.) */
  lines.forEach((l) => { if (/\d{1,6}\s?[.,]\s?\d{2}\s*[A-G]?\s*$/.test(l) && !/nip|tel|ul\./i.test(l)) allMoney(l).slice(-1).forEach((v) => { if (v > 0 && !votes.has(v)) votes.set(v, 0.5); }); });
  const vatC = []; lines.forEach((l) => { if (/ptu|vat|k[wu]?o?t[aą]/i.test(l)) allMoney(l).forEach((v) => vatC.push(v)); });
  [...votes.keys()].forEach((c) => { if ([23, 8, 5].some((r) => vatC.some((v) => Math.abs(Math.round(c * r / (100 + r) * 100) / 100 - v) < 0.011 && v > 0.1))) bump(c, 4); });
  if (votes.size) { const best = [...votes.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]; res.total = best[0]; res.conf.push({ amount: best[0], score: best[1] }); res.sure = best[1] >= 6; }
  /* VAT */
  for (const l of lines) { const m = l.match(/suma\s*ptu\s*([0-9]+[.,][0-9]{2})/i); if (m) { res.vat = money(m[1]); break; } }
  if (res.vat == null) { const v = lines.filter((l) => /ptu\s*[a-g]\b.*\d+[.,]\d\d/i.test(l)).map((l) => allMoney(l).slice(-1)[0]).filter((x) => x != null); if (v.length) res.vat = Math.round(v.reduce((a, b) => a + b, 0) * 100) / 100; }
  /* platnosc */
  const j = raw.toLowerCase(); res.pay = /karta|kredyt|debet|visa|mastercard|terminal/.test(j) ? "karta" : /got[óo]wk/.test(j) ? "gotówka" : "";
  /* numer */
  for (const l of lines) { const m = l.match(/(?:nr\s*)?wydr\.?\s*([0-9]{3,}\/?[0-9]*)/i); if (m) { res.no = m[1]; break; } }
  if (!res.no) for (const l of lines) { const m = l.match(/#\s*([0-9]{3,}\s?[0-9]{2,})/); if (m) { res.no = m[1].replace(/\s/g, ""); break; } }
  return res;
}

/* ---- poprawki: slownik sprzedawcow + historia uzytkownika + suma kontrolna NIP ---- */
const CHAINS = ["Castorama Polska", "Leroy Merlin Polska", "OBI", "Bricomarché", "Mrówka", "PSB Mrówka", "Orlen", "BP", "Shell", "Circle K", "Moya", "Lidl Polska", "Biedronka", "Żabka", "Auchan", "Kaufland", "Carrefour", "Action", "Jula", "Würth", "Hilti", "TIM", "Onninen", "Elektrocentrum", "Komputronik", "Media Expert", "RTV Euro AGD", "Decathlon", "Netto", "Stokrotka", "Dino", "Rossmann", "Hebe"];
const norm = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/[^a-z0-9 ]/g, "").trim();
export function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
const sim = (a, b) => { a = norm(a); b = norm(b); if (!a || !b) return 0; return 1 - lev(a, b) / Math.max(a.length, b.length); };
export function history() {
  const out = []; try { const L = JSON.parse(localStorage.getItem("iqForms") || "[]"); L.forEach((r) => { if (r.kind !== "Wydatek" || !r.fields) return; const g = (k) => ((r.fields.find((f) => f[0] === k) || [])[1] || ""); const n = g("NIP sprzedawcy").replace(/\D/g, ""), nm = g("Sprzedawca"); if (n.length === 10 && nm && nm !== "—") out.push({ nip: n, name: nm }); }); } catch {}
  return out;
}
export function enhance(r, hist = history()) {
  const fixes = [];
  const digits = String(r.nip || "").replace(/\D/g, "");
  if (digits.length === 10 && !r.nipValid) {
    const cands = []; for (let i = 0; i < 10; i++) for (let d = 0; d <= 9; d++) { if (String(d) === digits[i]) continue; const t = digits.slice(0, i) + d + digits.slice(i + 1); if (nipOk(t)) cands.push(t); }
    const h = hist.filter((x) => lev(x.nip, digits) <= 2).map((x) => x.nip), pick = cands.find((c) => h.includes(c)) || (h.find((x) => nipOk(x))) || (cands.length === 1 ? cands[0] : "");
    if (pick) { r.nip = pick.slice(0, 3) + "-" + pick.slice(3, 5) + "-" + pick.slice(5, 7) + "-" + pick.slice(7); r.nipValid = true; fixes.push("NIP poprawiony na podstawie sumy kontrolnej"); }
  }
  const nd = String(r.nip || "").replace(/\D/g, "");
  const hn = nd && hist.find((x) => x.nip === nd);
  if (hn) { if (norm(r.seller) !== norm(hn.name)) fixes.push("sprzedawca z historii"); r.seller = hn.name; }
  else if (r.seller) {
    let best = { s: 0, n: "" }; [...hist.map((x) => x.name), ...CHAINS].forEach((c) => { const sc = Math.max(sim(r.seller, c), sim(String(r.seller).split(" ")[0], String(c).split(" ")[0]) * 0.9); if (sc > best.s) best = { s: sc, n: c }; });
    if (best.s >= 0.6 && norm(best.n) !== norm(r.seller)) { r.seller = best.n; fixes.push("nazwa dopasowana do znanego sprzedawcy"); }
  }
  r.fixes = fixes; return r;
}

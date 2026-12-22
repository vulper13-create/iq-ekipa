// Oznaczenia elektryczne z rzutu: rozpoznawane z ksztaltu (okrag i jego ramiona), oraz schematy polaczen.
const F = "'Plus Jakarta Sans',sans-serif", TAU = Math.PI * 2;
export const KINDS = {
  jedno: { n: ["łącznik jednobiegunowy", "łączniki jednobiegunowe", "łączników jednobiegunowych"], t: "Jednobiegunowy", d: "Jedno ramię. Jedno światło z jednego miejsca." },
  swiecz: { n: ["łącznik świecznikowy", "łączniki świecznikowe", "łączników świecznikowych"], t: "Świecznikowy", d: "Dwa ramiona z jednej strony. Dwa światła z jednego miejsca." },
  schod: { n: ["łącznik schodowy", "łączniki schodowe", "łączników schodowych"], t: "Schodowy", d: "Dwa ramiona naprzeciw siebie. Jedno światło z dwóch miejsc." },
  krzyz: { n: ["łącznik krzyżowy", "łączniki krzyżowe", "łączników krzyżowych"], t: "Krzyżowy", d: "Cztery ramiona. Światło z trzech lub więcej miejsc, zawsze między dwoma schodowymi." },
  siec: { n: ["gniazdo internetowe", "gniazda internetowe", "gniazd internetowych"], t: "Internet", d: "" },
  lampa: { n: ["punkt świetlny", "punkty świetlne", "punktów świetlnych"], t: "Punkt świetlny", d: "" }
};
/* okregi z linii: kolejne kreski jednej barwy, zamkniete, w tej samej odleglosci od srodka */
function rings(S) {
  const R = [], eq = (a, b, e) => Math.abs(a[2] - b[0]) < e && Math.abs(a[3] - b[1]) < e; let i = 0;
  while (i < S.length) { let j = i; while (j + 1 < S.length && S[j + 1][4] === S[i][4] && eq(S[j], S[j + 1], 1e-2) && j - i < 90) { j++; if (j - i >= 7 && Math.hypot(S[j][2] - S[i][0], S[j][3] - S[i][1]) < 1e-2) break; }
    const L = S.slice(i, j + 1); if (L.length >= 8 && Math.hypot(S[j][2] - S[i][0], S[j][3] - S[i][1]) < 0.05) { const x = L.reduce((a, s) => a + s[0], 0) / L.length, y = L.reduce((a, s) => a + s[1], 0) / L.length, D = L.map((s) => Math.hypot(s[0] - x, s[1] - y)), r = D.reduce((a, d) => a + d, 0) / D.length; if (r > 0.05 && D.every((d) => Math.abs(d - r) < r * 0.08)) R.push({ x, y, r, c: S[i][4], i, j }); } i = j + 1; }
  return R;
}
const gap = (a, b) => { const d = Math.abs(a - b) % TAU; return d > Math.PI ? TAU - d : d; };
/* symbole w ramce B albo najblizszy punktowi p */
export function find(S, B, p) {
  const out = [];
  for (const o of rings(S)) {
    if (B ? o.x < B.x0 || o.x > B.x1 || o.y < B.y0 || o.y > B.y1 : Math.hypot(o.x - p.x, o.y - p.y) > o.r * 5) continue; const A = [], CR = []; let tip = null;
    S.forEach((s, k) => { if ((k >= o.i && k <= o.j) || s[4] !== o.c) return; const a = Math.hypot(s[0] - o.x, s[1] - o.y), b = Math.hypot(s[2] - o.x, s[3] - o.y); if (Math.min(a, b) > o.r * 1.3) return;
      if (a < o.r * 1.12 && b < o.r * 1.12) { if (Math.hypot(s[2] - s[0], s[3] - s[1]) > o.r * 0.5) { const g = Math.atan2(s[3] - s[1], s[2] - s[0]); if (!CR.some((z) => Math.min(gap(z, g), Math.PI - gap(z, g)) < 0.2)) CR.push(g); } return; } const [q, w] = a < b ? [s, [s[2], s[3]]] : [[s[2], s[3]], [s[0], s[1]]], n = Math.min(a, b), f = Math.max(a, b); if (n < o.r * 0.75 || f < o.r * 1.4 || f > o.r * 6) return;
      const g = Math.atan2(w[1] - o.y, w[0] - o.x), h = Math.atan2(w[1] - q[1], w[0] - q[0]); if (gap(g, h) < 0.6 && !A.some((z) => gap(z, g) < 0.35)) { A.push(g); tip = w; } });
    /* ramie bez haczyka to nie lacznik, tylko okragle gniazdo (internet) z kreska do sciany */
    const hook = A.length !== 1 || S.some((s) => s[4] === o.c && Math.min(Math.hypot(s[0] - tip[0], s[1] - tip[1]), Math.hypot(s[2] - tip[0], s[3] - tip[1])) < o.r * 0.25 && Math.max(Math.hypot(s[0] - o.x, s[1] - o.y), Math.hypot(s[2] - o.x, s[3] - o.y)) > o.r * 1.4 && Math.min(Math.hypot(s[0] - o.x, s[1] - o.y), Math.hypot(s[2] - o.x, s[3] - o.y)) > o.r * 1.3);
    const cross = CR.length, kind = cross >= 2 && A.length !== 4 ? "lampa" : !hook && Math.hypot(tip[0] - o.x, tip[1] - o.y) > o.r * 2.4 ? "" : (cross === 1 || !hook) && A.length === 1 ? "siec" : A.length === 4 ? "krzyz" : A.length === 2 ? (gap(A[0], A[1]) > 2.4 ? "schod" : "swiecz") : A.length === 1 ? "jedno" : ""; if (kind) out.push({ kind, c: o.c, x: o.x, y: o.y, r: o.r, d: p ? Math.hypot(o.x - p.x, o.y - p.y) : 0 });
  }
  /* CAD potrafi zapisac ten sam symbol dwa razy */
  for (let i = out.length - 1; i > 0; i--) if (out.some((q, j) => j < i && Math.hypot(q.x - out[i].x, q.y - out[i].y) < q.r * 0.5)) out.splice(i, 1);
  return B ? out : out.sort((a, b) => a.d - b.d).slice(0, 1);
}
const pl = (n, w) => (n === 1 ? w[0] : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? w[1] : w[2]);
export const say = (L) => { const M = new Map(); L.forEach((s) => M.set(s.kind, (M.get(s.kind) || 0) + 1)); return [...M].map(([k, n]) => (n > 1 ? n + " " : "") + pl(n, KINDS[k].n)).join(", "); };
export const main = (L) => ["krzyz", "schod", "swiecz", "jedno"].find((k) => L.some((s) => s.kind === k)) || "";
/* o jakim laczniku mowa w tekscie */
export const word = (f) => (/rj ?-?45|gniazd\w* (sieci|internet|lan|komputer|logiczn|teleinf)|patch ?panel|panel\w* krosow|keystone|t ?568|skretk/.test(f) ? "rj45b" : /krzyzow/.test(f) ? "krzyz" : /schodow/.test(f) ? "schod" : /swiecznik|szeregow|podwojn\w* (lacznik|wlacznik)|(lacznik|wlacznik)\w* podwojn/.test(f) ? "swiecz" : /(jednobiegunow|pojedyncz)\w*/.test(f) && /lacznik|wlacznik/.test(f) ? "jedno" : /gniazd/.test(f) ? "gniazdo" : "");

/* ---- schematy ---- */
const BR = "#8B4A1E", BL = "#2F6FED", GR = "#4A5568", RE = "#C2410C", NV = "#14213D";
const ln = (d, c, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" ${x}/>`, tx = (x, y, t, a = "middle", c = NV, z = 12) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="800" fill="${c}">${t}</text>`, dot = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="${NV}"/>`;
const PE = (d) => ln(d, "#12805A") + ln(d, "#FFD83A", 'stroke-dasharray="7 7" stroke-linecap="butt"'), lamp = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="#FFF6D6" stroke="${NV}" stroke-width="2.5"/><path d="M${x - 10.6} ${y - 10.6}l21.200 21.200M${x + 10.6} ${y - 10.6}l-21.200 21.200" stroke="${NV}" stroke-width="2.5"/>`.replace(/\.200/g, ".2");
const boxS = (x, t) => `<rect x="${x}" y="118" width="62" height="84" rx="10" fill="#F2F5FA" stroke="#9AA6BD" stroke-width="1.5"/>` + tx(x + 31, 220, t, "middle", NV, 11);
/* lacznik przelaczny: zacisk wspolny z lewej (d=1) albo z prawej (d=-1) */
const sw = (x, d) => { const a = d > 0 ? x : x + 62, b = d > 0 ? x + 62 : x; return ln(`M${a} 160L${b - d * 8} 138`, NV) + dot(a, 160) + dot(b, 138) + dot(b, 182) + tx(a + d * 9, 178, "L", "middle", GR, 11) + tx(b - d * 11, 133, "1", "middle", GR, 11) + tx(b - d * 11, 197, "2", "middle", GR, 11); };
const top = (x) => ln(`M14 28H${x}V79`, BL) + tx(14, 20, "N", "start", BL) + PE(`M14 54H${x - 26}V95H${x - 15}`) + tx(14, 47, "PE", "start", "#12805A");
const DRAW = {
  jedno: () => top(318) + boxS(120, "łącznik") + ln("M14 160H120", BR) + tx(14, 152, "L", "start", BR) + ln("M120 160L176 142", NV) + dot(120, 160) + dot(182, 160) + ln("M182 160H318V110", RE) + lamp(318, 95),
  schod: () => top(334) + boxS(50, "schodowy 1") + boxS(230, "schodowy 2") + ln("M14 160H50", BR) + tx(14, 152, "L", "start", BR) + ln("M112 138H230", GR) + ln("M112 182H230", GR) + tx(171, 130, "korespondencja", "middle", GR, 11) + sw(50, 1) + sw(230, -1) + ln("M292 160H334V110", RE) + lamp(334, 95),
  krzyz: () => top(340) + boxS(36, "schodowy 1") + boxS(139, "krzyżowy") + boxS(242, "schodowy 2") + ln("M8 160H36", BR) + tx(8, 152, "L", "start", BR) + ln("M98 138H139M98 182H139M201 138H242M201 182H242", GR) + ln("M139 138H201M139 182H201", NV) + ln("M139 138L201 182M139 182L201 138", "#9AA6BD", 'stroke-dasharray="4 6"') + [[139, 138], [139, 182], [201, 138], [201, 182]].map((q) => dot(...q)).join("") + sw(36, 1) + sw(242, -1) + ln("M304 160H340V110", RE) + lamp(340, 95),
  swiecz: () => ln("M14 28H340V182H315M340 95H315", BL) + tx(14, 20, "N", "start", BL) + PE("M14 54H300V80M300 110V167") + tx(14, 47, "PE", "start", "#12805A") + boxS(100, "świecznikowy") + ln("M14 160H100", BR) + tx(14, 152, "L", "start", BR) + ln("M100 160L156 140M100 160L156 180", NV) + dot(100, 160) + dot(162, 138) + dot(162, 182) + tx(150, 133, "1", "middle", GR, 11) + tx(150, 198, "2", "middle", GR, 11) + ln("M162 138H220V95H285", RE) + ln("M162 182H285", RE) + lamp(300, 95) + lamp(300, 182),
  gniazdo: () => `<rect x="110" y="40" width="140" height="140" rx="22" fill="#F2F5FA" stroke="#9AA6BD" stroke-width="2"/><circle cx="180" cy="110" r="52" fill="#fff" stroke="${NV}" stroke-width="2.5"/><circle cx="180" cy="76" r="7" fill="#12805A"/>` + dot(158, 116) + dot(202, 116) + ln("M14 116H154", BR) + tx(14, 108, "L", "start", BR) + ln("M206 116H346", BL) + tx(346, 108, "N", "end", BL) + PE("M180 69V14H14") + tx(30, 32, "PE", "start", "#12805A") + tx(180, 205, "bolec u góry: L z lewej, N z prawej", "middle", GR, 12)
};
/* RJ45: kolory zyl na stykach 1-8 */
const RJ = { b: ["bp", "p", "bz", "n", "bn", "z", "bb", "b"], a: ["bz", "z", "bp", "n", "bn", "p", "bb", "b"] }, RC = { p: "#F07F13", z: "#189A4E", n: "#2563EB", b: "#7A4320" }, RN = { p: "pomarańczowy", z: "zielony", n: "niebieski", b: "brązowy", bp: "biało-pomarańczowy", bz: "biało-zielony", bn: "biało-niebieski", bb: "biało-brązowy" };
const rj = (v) => `<rect x="10" y="26" width="124" height="172" rx="12" fill="#F2F5FA" stroke="#9AA6BD" stroke-width="2"/><rect x="18" y="34" width="108" height="42" rx="5" fill="#fff" stroke="#9AA6BD" stroke-width="1.5"/>` + tx(72, 18, "Wtyk od strony styków", "middle", GR, 11) + RJ[v].map((c, i) => { const x = 27 + i * 13, w = c.length > 1, k = RC[c[c.length - 1]], y = 38 + i * 21.5; return `<rect x="${x - 3}" y="40" width="6" height="26" rx="1.5" fill="#E0B23C"/><rect x="${x - 4.5}" y="80" width="9" height="136" rx="2" fill="${w ? "#fff" : k}" stroke="${k}" stroke-width="1.5"/>` + (w ? `<path d="M${x} 84V214" stroke="${k}" stroke-width="4" stroke-dasharray="9 8"/>` : "") + `<circle cx="164" cy="${y - 4}" r="9.5" fill="${NV}"/>` + tx(164, y, i + 1, "middle", "#fff", 11.5) + `<rect x="181" y="${y - 10}" width="30" height="12" rx="3" fill="${w ? "#fff" : k}" stroke="${k}" stroke-width="1.5"/>` + (w ? `<path d="M184 ${y - 4}H208" stroke="${k}" stroke-width="5" stroke-dasharray="6 5"/>` : "") + tx(219, y, RN[c], "start", NV, 12.5); }).join("");
DRAW.rj45a = () => rj("a"); DRAW.rj45b = () => rj("b");
const RT = { rj45a: "RJ45, układ T568A", rj45b: "RJ45, układ T568B" }, RNOTE = "Wtyk stykami do siebie, zatrzask z tyłu, styk 1 z lewej. W gnieździe i patchpanelu kolory idą według naklejki A albo B na module, bo kolejność noży bywa inna.";
const NOTE = { rj45b: "T568B, najczęściej spotykany. " + RNOTE, rj45a: "T568A. Od B różni się zamianą pary pomarańczowej z zieloną. " + RNOTE,  jedno: "L przez łącznik, N i PE prosto do lampy.", swiecz: "L na wspólny zacisk, wyjścia 1 i 2 na dwie lampy.", schod: "L na wspólny zacisk pierwszego, 1 i 2 łączysz między łącznikami, wspólny drugiego idzie do lampy.", krzyz: "Krzyżowy wpinasz w dwa przewody korespondencyjne między schodowymi. Jeden ruch zamienia je miejscami.", gniazdo: "To przyjęty zwyczaj, najważniejsze jest pewne połączenie PE." };
export const svg = (k) => `<svg viewBox="0 0 360 228" width="100%" role="img" aria-label="Schemat połączenia: ${RT[k] || (k === "gniazdo" ? "gniazdo" : KINDS[k].t.toLowerCase())}" style="display:block;font-family:${F.replace(/'/g, "")}">${DRAW[k]()}</svg>`;
export const label = (k) => RT[k] || (k === "gniazdo" ? "gniazdo" : KINDS[k].n[0]);
export function open(k, info) {
  if (k === "siec") k = "rj45b"; const net = /^rj/.test(k); if (net && info) info = info.replace(/\s*(Najpierw )?[Ss]prawdź brak napięcia\.?/g, "").trim();
  const el = (t, css, x) => { const e = document.createElement(t); e.style.cssText = css; if (x != null) e.textContent = x; return e; }, S = window.IQ.L.sheet("Schemat połączenia", info || null, null), T = el("div", "display:flex;gap:6px;overflow-x:auto;flex:none;padding-bottom:2px"), D = el("div", "background:#fff;border:1px solid #DDE3EE;border-radius:14px;padding:8px;flex:none"), P = el("div", `font:700 14px/1.4 ${F};color:#14213D;flex:none`), W = el("div", `font:700 13px/1.4 ${F};color:#9B1C26;flex:none`, "Najpierw wyłącz obwód i sprawdź brak napięcia. Numery zacisków sprawdź na łączniku, bo zależą od producenta.");
  S.x.textContent = "Zamknij"; const draw = () => { T.replaceChildren(...[...(net ? [["rj45b", "RJ45 B"], ["rj45a", "RJ45 A"]] : []), ["schod", "Schodowy"], ["krzyz", "Krzyżowy"], ["swiecz", "Świecznikowy"], ["jedno", "Jednobiegunowy"], ["gniazdo", net ? "Gniazdo 230 V" : "Gniazdo"], ...(net ? [] : [["rj45b", "RJ45 B"], ["rj45a", "RJ45 A"]])].map(([q, t]) => { const a = q === k, b = el("button", `flex:none;border:2px solid ${a ? "#14213D" : "#C9D2E3"};border-radius:99px;min-height:40px;padding:0 13px;font:700 13px ${F};background:${a ? "#14213D" : "#fff"};color:${a ? "#fff" : "#14213D"}`, t); b.setAttribute("aria-pressed", String(a)); b.addEventListener("click", () => { k = q; draw(); }); return b; })); D.innerHTML = svg(k); P.textContent = NOTE[k]; W.textContent = /^rj/.test(k) ? "Oba końce kabla rób w tym samym układzie, takim jak reszta instalacji. Po zakuciu sprawdź testerem wszystkie 8 żył." : "Najpierw wyłącz obwód i sprawdź brak napięcia. Numery zacisków sprawdź na łączniku, bo zależą od producenta."; const on = T.querySelector('[aria-pressed="true"]'); if (on) T.scrollLeft = on.offsetLeft - 40; }; S.b.append(T, D, P, W); draw();
}

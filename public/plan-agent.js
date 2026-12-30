// Rozmowa AI z planem: model wybiera narzedzie (JSON), telefon liczy je z linii PDF i odsyla wynik, az model poda odpowiedz.
// Protokol to zwykly tekst, wiec dziala z kazdym modelem; model zmienia sie tylko w worker/index.js.
export const TOOLS = ["policz_gniazda", "pokaz_obwod", "lista_obwodow", "metraz", "znajdz", "lista_sal", "lista_z_excela", "projekt", "policz_symbol"];
const str = (v) => (v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v)).trim();
/* pierwszy pelny obiekt JSON w tekscie; klamry w napisach sie nie licza */
function obj(t) {
  for (let a = t.indexOf("{"); a >= 0; a = t.indexOf("{", a + 1)) { let n = 0, q = false; for (let i = a; i < t.length; i++) { const c = t[i]; if (q) { if (c === "\\") i++; else if (c === '"') q = false; } else if (c === '"') q = true; else if (c === "{") n++; else if (c === "}" && !--n) { try { return JSON.parse(t.slice(a, i + 1)); } catch { break; } } } }
  return null;
}
export function read(t) {
  t = str(t).replace(/<think>[\s\S]*?<\/think>/g, "").trim(); const j = obj(t);
  if (j && j.narzedzie) { const n = str(j.narzedzie).toLowerCase(), a = j.arg && typeof j.arg === "object" ? j.arg : j; return { tool: n, sala: str(a.sala).slice(0, 80), nr: str(a.nr || a.obwod).slice(0, 40), tekst: str(a.tekst || a.szukaj).slice(0, 80) }; }
  if (j && (j.odpowiedz || j.domysl)) return { t: str(j.odpowiedz), g: str(j.domysl) };
  const m = /"odpowiedz"\s*:\s*"((?:[^"\\]|\\.)*)/.exec(t); if (m) return { t: m[1].replace(/\\n/g, "\n").replace(/\\(.)/g, "$1").trim(), g: "" }; /* uciety JSON */
  return j || /^\s*(```|\{)/.test(t) ? { t: "", g: "" } : { t, g: "" };
}
const nums = (s) => (str(s).match(/\d+(?:[.,]\d+)?/g) || []).map((n) => String(parseFloat(n.replace(",", "."))));
/* liczby z odpowiedzi, ktorych nie ma w zadnych danych: trzeba je sprawdzic */
export function foreign(t, src) { const K = new Set(nums(src)); return [...new Set(str(t).replace(/^\s*\d+[.)]\s/gm, "").match(/\d+(?:[.,]\d+)?/g) || [])].filter((n) => !K.has(String(parseFloat(n.replace(",", "."))))); }
/* poprzednie pytania i odpowiedzi; bledy i niedokonczone pomijam */
export const hist = (log) => log.filter((m) => m.t && m.t !== "…" && !m.err).slice(-8).map((m) => (m.me ? "Pytanie: " : "Odpowiedź: ") + m.t.slice(0, 400));
/* call(o) -> { t, img }, tool(o) -> { t, ...R }; R (ramki na planie, przyciski) idzie do ostatniej odpowiedzi */
export async function run({ q, ctx, img, log, call, tool, max = 3 }) {
  const S = [], H = hist(log || []); let R = null, seen = true, last = false;
  for (let i = 0; i <= max; i++) {
    let j; try { j = await call({ task: "agent", q, ctx, img: img || undefined, hist: H, kroki: S, koniec: last || i === max || undefined }); } catch (e) { if (!S.length) throw e; break; } /* AI przestalo odpowiadac, ale wynik juz jest */ const r = read(j.t); if (img && !j.img) seen = false;
    if (!r.tool) { if (!r.t && !r.g) { if (last || i === max) break; last = true; continue; } const src = [q, JSON.stringify(ctx), ...H, ...S.map((s) => s.wynik)].join(" "), F = foreign(r.t, src);
      return { ...(R || {}), t: [r.t, r.g && "Domysł: " + r.g.replace(/^domys[lł]:?\s*/i, ""), F.length && "Nie z planu, sprawdź: " + F.slice(0, 6).join("; ")].filter(Boolean).join("\n"), seen }; }
    if (last || i === max) break; const id = JSON.stringify([r.tool, r.sala, r.nr, r.tekst]); if (S.some((s) => s.id === id)) { last = true; continue; }
    let w; try { if (!TOOLS.includes(r.tool)) throw new Error("Nie ma takiego narzędzia."); w = await tool(r); if (w.marks && w.marks.length) R = { marks: w.marks, fit: true }; } catch (e) { w = { t: "Nie udało się: " + (e.message || "błąd") }; }
    S.push({ id, narzedzie: [r.tool, r.sala, r.nr, r.tekst].filter(Boolean).join(" "), wynik: str(w.t).slice(0, 1800) });
  }
  /* model nie zlozyl zdania: pokazuje to, co policzyl kod */
  const ok = S.filter((s) => !/^Nie udało się/.test(s.wynik)); if (!ok.length) throw new Error("Nie udało mi się tego ustalić. Zapytaj inaczej albo wskaż miejsce."); return { ...(R || {}), t: ok[ok.length - 1].wynik.slice(0, 600), seen };
}

// Samouczek: co jest co, pierwsze zlecenie krok po kroku i na co uwazac. Dymek i ramka leza nad oknami gry.
/* przed pierwszym zleceniem; gra wtedy stoi. s: co podswietlic (selektor), box: miejsce na mapie [x od prawej, y, w, h] */
export const CO = [
  { t: "Witaj w ekipie!", x: "Najpierw pokażę, co jest co, a potem razem zrobimy pierwsze zlecenie. Czas w grze teraz stoi, więc czytaj spokojnie.", b: "Zaczynamy" },
  { t: "Pieniądze", x: "Zarabiasz na naprawach. Płacisz za materiał, jedzenie, transport i kary. Obok widać Twój poziom i liczbę napraw.", s: "[data-sam=kasa]" },
  { t: "Najedzenie i wyspanie", x: "Pomarańczowy pasek to jedzenie, fioletowy to sen. Gdy spadną, bohater rusza się i spawa wolniej. Dotknij pasków, żeby zobaczyć szczegóły.", s: "[data-sily]" },
  { t: "Pora dnia", x: "Nocą jedzie się szybciej, ale spawa wolniej, a głód i zmęczenie rosną szybciej.", box: [184, 6, 174, 38] },
  { t: "Telefon", x: "Tu wpadają oferty zleceń. Czerwona liczba mówi, ile ich czeka.", s: "[data-ik=tel]" },
  { t: "Moje zlecenia", x: "Zlecenia, które już masz: ile zostało czasu i jakiego materiału brakuje.", s: "[data-ik=lista]" },
  { t: "Rozwój", x: "Następna dzielnica, sklepy do otwarcia i spis, gdzie kupić materiał.", s: "[data-ik=box]" },
  { t: "Ekwipunek", x: "Torba z materiałem i ubrania. Więcej miejsca dają lepsze torby i bagażniki dużych aut.", s: "[data-ik=bag]" },
  { t: "Mapa i pojazd", x: "Dotknij ulicy, a bohater tam pójdzie. Zlecenia i sklepy najpierw podejrzysz. Dwoma palcami przybliżasz. Przycisk z głową bohatera wraca do niego, a obok masz pojazd i Ubera do domu.", s: "[data-sam=dol]" }
];
/* po pierwszej naprawie: na co zwracac uwage */
export const UWAGA = [
  { t: "Pierwsza naprawa gotowa!", x: "Pieniądze są na koncie. Jeszcze kilka rad i dalej działasz sam." },
  { t: "Patrz na zysk, nie na zapłatę", x: "Odejmij materiał i spójrz na kilometry. Słabe zlecenie możesz odrzucić, relacja z wykonawcą spadnie wtedy tylko trochę.", s: "[data-ik=tel]" },
  { t: "Pilnuj czasu", x: "Od przyjęcia zlecenia leci zegar. Spóźnienie to kara i gorsza relacja z wykonawcą, a dobra relacja daje więcej zleceń i lepszą zapłatę.", s: "[data-ik=lista]" },
  { t: "Jedz i śpij na czas", x: "Jedzenie kupisz w Żabce, też na drogę. Śpi się w domu za miastem: droga jest długa, Uber jest szybszy, ale drogi.", s: "[data-sily]" },
  { t: "Uważaj na korki", x: "W centrum auto stoi w korku, a pieszy prawie nie zwalnia. Pojazd zmienisz tylko w bazie.", s: "[data-sam=dol]" },
  { t: "Zdobywaj renomę", x: "Dobre naprawy budują Twoją renomę na mieście, a z nią odkrywają się dzielnice. Spóźnienia ją psują.", s: "[data-ik=box]" },
  { t: "To wszystko, powodzenia!", x: "W Statystykach masz zadania z nagrodami. Tam też powtórzysz samouczek.", s: "[data-ik=stat]", b: "Gram dalej" }
];
export const PROW = 20, RADY = 30, KON = 99;
/* pierwsze zlecenie: krok wynika z tego, co akurat dzieje sie w grze, wiec nie da sie go zgubic */
const krok = (G, h) => {
  const q = (s) => h.querySelector(s), ost = (s) => { const c = q(s), B = c ? c.querySelectorAll("button") : []; return B[B.length - 1]; }, c = G.card, a = G.mine()[0], x = q('[aria-label="Zamknij"]');
  if (G.st === "spawa") return { k: "spaw", t: "Naprawa trwa", x: "Spawanie idzie samo. Najedzony i wyspany bohater robi to szybciej." };
  if (!a && G.s.n) return null;
  if (!a) { const o = G.oferty()[0]; if (!o) return { k: "czek", t: "Chwila…", x: "Zaraz ktoś zadzwoni z ofertą." };
    if (!G.tab && c && c.k === "lista" && c.m !== "moje") return { k: "przyj", n: 2, t: "Przyjmij zlecenie", x: "Zapłata − materiał = Twój zysk. Niżej są kilometry i czas, po którym oferta znika. Tu zysk jest na plusie, więc dotknij Przyjmij.", e: ost("[data-wiersz]") };
    if (!G.tab && c && c.k === "of") return { k: "przyj2", n: 2, t: "Przyjmij zlecenie", x: "Widzisz zapłatę, czas na wykonanie, karę i potrzebny materiał. Dotknij Przyjmij.", e: ost("[data-zlec]") };
    return { k: "tel", n: 1, t: "Masz ofertę!", x: "Dotknij telefonu, żeby zobaczyć zlecenie.", e: q("[data-ik=tel]") }; }
  const br = G.miss(a).length;
  if (G.st === "jedzie") { const d = G.dest; return d && d.k === "job" ? { k: "jk", n: 5, t: "W drodze do klienta", x: "Na miejscu naprawa zacznie się sama." } : d && d.k === "poi" ? { k: "jh", n: 4, t: "W drodze do hurtowni", x: "Materiał szykuje się już teraz. Niebieska linia pokazuje trasę, a cel możesz zmienić w każdej chwili." } : { k: "ji", t: "W drodze", x: "Gdy dojdziesz, wrócimy do zlecenia." }; }
  if (G.st !== "stoi") return null;
  if (br && G.here && G.here.k === "poi" && G.wait(a).some((w) => w.h === G.here.i)) return { k: "lad", n: 4, t: "Hurtownia szykuje towar", x: "Poczekaj tu, aż paski się zapełnią. Gotowe rzeczy bierzesz od razu." };
  const nw = q("[data-naw]"); if (nw) return br ? { k: "zam", n: 3, t: "Brakuje materiału", x: G.naw && G.naw.zam ? "Dotknij tej podpowiedzi: zamówi brakujący materiał i poprowadzi do hurtowni." : "Dotknij tej podpowiedzi, a pojedziesz do hurtowni.", e: nw } : { k: "kli", n: 5, t: "Masz wszystko!", x: "Dotknij podpowiedzi, żeby pojechać do klienta. Możesz też dotknąć jego znacznika na mapie i wybrać Jedź.", e: nw };
  if (x && (G.tab || (c && c.k !== "moje"))) return { k: "zamk", n: br ? 3 : 5, t: br ? "Zamknij okno" : "Materiał spakowany", x: br ? "Zamknij je i wróć do swojego zlecenia." : "Masz już wszystko. Zamknij okno i jedź do klienta.", e: x };
  if (c && c.k === "moje") return { k: "moje", n: br ? 3 : 5, t: br ? "Zamów materiał" : "Masz wszystko!", x: br ? "Dotknij przycisku na dole karty, a potem jedź do hurtowni." : "Dotknij przycisku Jedź do klienta.", e: br ? ost("[data-zlec]") : q("[data-jedz2]") };
  return { k: "li", n: br ? 3 : 5, t: "Twoje zlecenie", x: "Otwórz Moje zlecenia i wybierz to, które przyjąłeś.", e: c && c.k === "lista" ? ost("[data-wiersz]") : q("[data-ik=lista]") };
};
export function samouczek(host, el, F, S) {
  const w = el("div", "position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden;display:none"), r = el("div", "position:absolute;box-sizing:border-box;border:3px solid #FFC21E;border-radius:15px;pointer-events:none"), d = el("div", `position:absolute;box-sizing:border-box;width:284px;padding:12px 13px;border-radius:16px;background:#fff;box-shadow:0 8px 28px rgba(20,33,61,.38);color:#2F3B4D;font-family:${F};pointer-events:auto`); d.setAttribute("role", "status"); w.append(r, d); host.append(w);
  ["pointerdown", "pointermove", "pointerup", "click"].forEach((k) => w.addEventListener(k, (e) => e.stopPropagation())); if (!S.calm) r.animate([{ outline: "0 solid rgba(255,194,30,.6)", outlineOffset: "0px" }, { outline: "9px solid rgba(255,194,30,0)", outlineOffset: "0px" }], { duration: 1300, iterations: Infinity });
  const bt = (t, css, go) => { const b = el("button", `border:0;min-height:42px;padding:0 14px;border-radius:11px;font:800 14px ${F};cursor:pointer;touch-action:manipulation;${css}`, t); b.type = "button"; b.addEventListener("click", go); return b; };
  /* polozenie liczone w ukladzie gry, bo caly ekran bywa obrocony o 90 stopni */
  const gdzie = (e) => { let x = 0, y = 0; for (let o = e; o && o !== host; o = o.offsetParent) { x += o.offsetLeft; y += o.offsetTop; } for (let o = e.parentElement; o && o !== host; o = o.parentElement) { x -= o.scrollLeft; y -= o.scrollTop; } return [x, y, e.offsetWidth, e.offsetHeight]; };
  let last = "", czek = 0;
  return (G) => {
    const n = G.sam; if (n >= KON || G.kino || G.s.hero < 0 || G.st === "budz" || G.st === "poza" || G.pod || G.call) { w.style.display = "none"; last = ""; return; }
    const stop = n !== PROW, L = n < PROW ? CO : UWAGA, i = n < PROW ? n : n - RADY, K = stop ? L[i] : krok(G, host); if (K && !stop && (K.k === "li" || K.k === "moje")) { /* podpowiedz nawigacji liczy sie chwile */ czek = czek || performance.now(); if (performance.now() - czek < 1200) return; } else czek = 0; if (!K) { w.style.display = "none"; last = ""; return; }
    w.style.display = "block"; w.style.pointerEvents = stop ? "auto" : "none"; const key = stop ? "s" + n : K.k;
    if (key !== last) { last = key; const g = el("div", "display:flex;align-items:center;gap:8px;margin-bottom:4px"), t = el("div", `flex:1;min-width:0;font:800 16px/1.25 ${F}`, K.t); g.append(t); const nr = stop ? `${i + 1}/${L.length}` : K.n ? `Krok ${K.n} z 5` : ""; if (nr) g.append(el("div", `flex:none;font:700 12px ${F};color:#5B6A7F`, nr)); const p = el("div", "display:flex;gap:8px;margin-top:10px;justify-content:space-between"), pom = bt(stop && n >= RADY ? "Zamknij" : "Pomiń samouczek", `background:none;color:#5B6A7F;font-size:12.5px;padding:0 4px;min-height:${stop ? 42 : 32}px`, () => G.samStop()); if (!(stop && i === L.length - 1 && n >= RADY)) p.append(pom); if (stop) p.append(bt(K.b || "Dalej", "background:#23804A;color:#fff;min-width:104px;margin-left:auto", () => G.samDalej())); else p.style.marginTop = "3px"; d.replaceChildren(g, el("div", `font:600 13.5px/1.42 ${F};color:#41506B`, K.x), p); if (!S.calm) d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); }
    const W = host.clientWidth, H = host.clientHeight, e = K.e || (K.s && host.querySelector(K.s)), q = K.box ? [W - K.box[0], K.box[1], K.box[2], K.box[3]] : e ? gdzie(e) : null, bw = 284, bh = d.offsetHeight;
    r.style.display = q ? "block" : "none"; w.style.background = stop && !q ? "rgba(20,33,61,.5)" : "none"; if (q) { const m = 5; r.style.left = q[0] - m + "px"; r.style.top = q[1] - m + "px"; r.style.width = q[2] + m * 2 + "px"; r.style.height = q[3] + m * 2 + "px"; r.style.boxShadow = stop ? "0 0 0 2000px rgba(20,33,61,.5)" : "none"; }
    let x = (W - bw) / 2, y = stop ? (H - bh) / 2 : H - bh - 10; if (q) { if (q[1] < 48 && q[1] + q[3] < 60) { x = q[0] + q[2] / 2 - bw / 2; y = q[1] + q[3] + 16; } else { /* przy oknie dymek staje obok calego okna, zeby nic nie zaslonic */ const c = e && !stop ? e.closest("[data-karta]") : null, z = c ? gdzie(c) : q; x = z[0] + z[2] / 2 > W / 2 ? z[0] - bw - 16 : z[0] + z[2] + 16; y = q[1] + q[3] / 2 - bh / 2; } }
    d.style.left = Math.max(8, Math.min(W - bw - 8, x)) + "px"; d.style.top = Math.max(stop ? 8 : 50, Math.min(H - bh - 8, y)) + "px";
  };
}

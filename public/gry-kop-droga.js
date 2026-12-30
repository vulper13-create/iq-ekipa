// Koparka: droga na polane. Szeroki dukt z przyczepka (wzdluz osi x, na z = zd), skret w lewo i waska, kreta sciezka z korzeniami, dolkami i garbami. Z tego samego liczy sie jazda, scena 3D i mapa.
const { sin, cos, abs, hypot, max, min, PI, exp } = Math, kl = (v, a, b) => max(a, min(b, v)), gl = (a, b, v) => { const t = kl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ZD = 15, K0 = -70, K1 = -13;
/* os sciezki: zjazd z duktu, potem zakrety */
const os = (x) => { if (x <= K0) return ZD; if (x >= K1) return 0; const w = kl((x + 57) / 44, 0, 1); return ZD * (1 - gl(K0, -51, x)) + 2.9 * sin(4 * PI * w) * sin(PI * w) ** 0.7; };
const PT = []; for (let x = K0; x <= K1 + 0.01; x += 0.2) { const s = (os(x + 0.05) - os(x - 0.05)) / 0.1, l = hypot(1, s); PT.push([x, os(x), 1 / l, s / l]); }
/* najblizszy punkt sciezki: [odleglosc, x, z, kierunek x, kierunek z] */
const naj = (x, z) => { let d = 1e9, n = PT[0]; for (const p of PT) { if (abs(p[0] - x) > 14) continue; const q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < d) { d = q; n = p; } } if (d === 1e9) { n = x < K0 ? PT[0] : PT[PT.length - 1]; d = (n[0] - x) ** 2 + (n[1] - z) ** 2; } return [Math.sqrt(d), ...n]; };
/* przeszkody: x na osi, przesuniecie w bok, rodzaj, wysokosc albo glebokosc, promien */
const NIE = [[-61.5, 0, "k", 0.13], [-60.6, 0, "k", 0.1], [-57, -0.75, "d", 0.3, 0.85], [-53.5, 0.8, "d", 0.28, 0.8], [-50.4, 0, "k", 0.15], [-47, 0, "d", 0.34, 1.15], [-43.6, 0, "g", 0.32, 1.1], [-40.8, 0, "k", 0.12], [-40, 0, "k", 0.15], [-39.1, 0, "k", 0.1], [-36, 0.85, "d", 0.32, 0.9], [-33, -0.85, "d", 0.3, 0.9], [-29.8, 0, "g", 0.36, 1.2], [-26.6, 0, "k", 0.15], [-25.4, 0, "k", 0.12], [-22, 0, "d", 0.36, 1.25], [-18.6, 0, "k", 0.13]].map(([x, b, t, h, r], i) => { const p = naj(x, os(x)), sk = t === "k" ? sin(i * 2.7) * 0.35 : 0, dx = p[3], dz = p[4]; return { x: x - dz * b, z: os(x) + dx * b, dx: dx * cos(sk) - dz * sin(sk), dz: dz * cos(sk) + dx * sin(sk), t, h, r }; });
/* nierownosci na trasie */
const nier = (x, z) => { let y = 0; for (const n of NIE) { const a = x - n.x, b = z - n.z; if (abs(a) > 4 || abs(b) > 4) continue; if (n.t === "k") { const q = a * n.dx + b * n.dz, w = -a * n.dz + b * n.dx; y += n.h * exp(-((q / 0.24) ** 2)) * (1 - gl(1.9, 2.9, abs(w))); } else { const d = (a * a + b * b) / (n.r * n.r); y += (n.t === "d" ? -n.h : n.h) * exp(-d); } } return y; };
/* dukt: przy przyczepce prosty, dalej zakreca w glab lasu, zeby nie bylo widac konca; za blokada nie da sie po nim jechac */
const osD = (x) => ZD + (x > -47 ? (x + 47) ** 2 / 62 : x < -92 ? (x + 92) ** 2 / 34 : 0), PD = [], BLOK = -49.5; for (let x = -128; x <= 14; x += 0.5) { const s = (osD(x + 0.05) - osD(x - 0.05)) / 0.1, l = hypot(1, s); PD.push([x, osD(x), 1 / l, s / l]); }
/* wysokosc gruntu w lesie: na trasie prawie rowno, obok kepy */
const odlD = (x, z) => { if (x > -91 && x < -48 && abs(z - ZD) < 12) return abs(z - ZD); let d = 1e9; for (const p of PD) { const a = p[0] - x; if (a > 30 || a < -30) continue; d = min(d, a * a + (p[1] - z) ** 2); } return Math.sqrt(d); }, teren = (x, z) => { const d = min(naj(x, z)[0], max(0, odlD(x, z) - 1.9)), k = gl(1.7, 4.2, d) * (1 - gl(-18, -14.5, x)); return nier(x, z) + sin(x * 1.7 + z * 0.4) * sin(x * 0.31 + 2) * 0.03 * (1 - gl(-18, -14.5, x)) + k * (0.12 + sin(x * 0.7 + z * 0.5) * 0.1 + sin(z * 1.1 - x * 0.45) * 0.09); };
export const DR = { zd: ZD, k0: K0, p0: -81.7, p1: -77.2, n: -74.5, h: 0.78, start: -79.3, os, PT, PD, BLOK, naj, NIE, nier, teren, odlD,
  wys: (x) => (x < -77.2 ? 0.78 : x < -74.5 ? (0.78 * (-74.5 - x)) / 2.7 : 0),
  /* ile metrow za daleko od osi: na przyczepce, na dukcie i na sciezce sa inne luzy */
  poza: (x, z) => (x > K1 ? 0 : x < -73.5 ? max(0, abs(z - ZD) - 0.2) : min(max(0, abs(z - ZD) - 1.9) + max(0, x + 58), max(0, naj(x, z)[0] - 0.8))) };

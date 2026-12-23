// Awaria w miescie: prosta siec ulic i rzut z kamery. Bez rysowania, zeby logika i widok liczyly to samo.
import { DIS, POI } from "./gry-awaria-dane.js?v=110";
/* w kazdej dzielnicy dwie ulice w pionie i dwie w poziomie; kilka odcinkow wycietych, zeby nie bylo szachownicy */
export const road = (c, r) => c >= 0 && r >= 0 && c < 12 && r < 12 && (c % 2 === 1 || r % 2 === 1), BR = [3, 7, 11], CUT = ["v3,1", "v7,5", "v1,5", "v5,9", "v9,9", "v3,9", "h5,1", "h9,5", "h5,9", "h9,1", "v11,5", "h4,9", "h1,3"];
export const link = (a, b) => { const v = a[0] === b[0], c = Math.min(a[0], b[0]), r = Math.min(a[1], b[1]); if (v ? c % 2 === 0 : r % 2 === 0) return false; if (!v && c === 7) return BR.includes(r); return !CUT.includes((v ? "v" : "h") + c + "," + r); };
const wob = (a, b) => Math.sin(a * 1.7 + b * 0.9) * 7;
export const X = (c, r = 0) => 30 + 60 * c + (c > 7 ? 46 : 0) + (c === 7 || c === 8 ? 0 : wob(r, c)), Y = (r, c = 0) => 30 + 60 * r + wob(c + 3, r), WW = 766, WH = 720, RX = 503, dis = (c, r) => DIS.findIndex((d) => d[1] === Math.floor(c / 4) && d[2] === Math.floor(r / 4));
/* budynek miejsca stoi obok ulicy: przy poziomej za nia, przy pionowej z boku */
export const off = (i) => { const [, c, r] = POI[i]; return r % 2 ? [X(c, r), Y(r, c) - 27] : [X(c, r) + (POI[i][3] ? 30 : -30), Y(r, c)]; };
const P = (52 * Math.PI) / 180, SP = Math.sin(P), CP = Math.cos(P); export const PITCH = P, FOV = 30, Z = 1.02;
/* rzut punktu mapy na ekran; te same liczby dostaje kamera 3D */
export const proj = (cam, W, H) => { const F = H / 2 / Math.tan((FOV * Math.PI) / 360), d = F / Z; return (x, y, h = 0) => { const dy = y - cam.y, q = F / Math.max(20, d - h * SP - dy * CP); return [W / 2 + (x - cam.x) * q, H / 2 - (h * CP - dy * SP) * q, q]; }; };
export const depth = (H) => H / 2 / Math.tan((FOV * Math.PI) / 360) / Z;

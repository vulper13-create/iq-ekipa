// Zdjecie z wygranej do czatu: prawdziwy wynik z gry, nagroda, kto i kiedy. Jeden wyglad dla wszystkich gier.
const K = "#140a1c", F = "'Plus Jakarta Sans',system-ui,sans-serif", W = 640;
export const pic = (s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
export const fitText = (g, t, x, y, w, size, col, stroke) => { t = String(t); do { g.font = `800 ${size}px ${F}`; size -= 1; } while (g.measureText(t).width > w && size > 13); while (g.measureText(t).width > w && t.length > 2) t = t.slice(0, -2) + "…"; if (stroke) { g.lineJoin = "round"; g.strokeStyle = K; g.lineWidth = stroke; g.strokeText(t, x, y); } g.fillStyle = col; g.fillText(t, x, y); };
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export async function proof({ game, big, small, h = 500, draw }) {
  try { await document.fonts.ready; } catch {}
  const c = document.createElement("canvas"), g = c.getContext("2d"), top = 84, bot = small ? 178 : 138; c.width = W; c.height = top + h + bot; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#5B0F1E"; g.fillRect(0, 0, W, c.height);
  g.strokeStyle = "#FFC21E"; g.lineWidth = 3; box(g, 9, 9, W - 18, c.height - 18, 22); g.stroke(); fitText(g, game, W / 2, 47, W - 60, 34, "#FFE9A8", 7);
  g.save(); box(g, 20, top, W - 40, h, 18); g.clip(); await draw(g, 20, top, W - 40, h); g.restore(); g.strokeStyle = K; g.lineWidth = 6; box(g, 20, top, W - 40, h, 18); g.stroke();
  const y = top + h + 14, bh = small ? 104 : 64; g.fillStyle = "#FFE07A"; box(g, 20, y, W - 40, bh, 18); g.fill(); g.lineWidth = 5; g.stroke(); fitText(g, big, W / 2, y + 34, W - 80, 32, K); if (small) fitText(g, small, W / 2, y + 74, W - 80, 27, "#0F6B47");
  let me = ""; try { me = localStorage.getItem("iqName") || ""; } catch {} const d = new Date(), p = (n) => String(n).padStart(2, "0"); fitText(g, [me, `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}, ${p(d.getHours())}:${p(d.getMinutes())}`].filter(Boolean).join(" · "), W / 2, y + bh + 27, W - 80, 21, "#FFE9C4"); return c.toDataURL("image/jpeg", 0.86);
}
/* wysylka: najpierw obraz; gdyby sie nie udal, idzie sama wiadomosc. Zdjecie powstaje od razu po wygranej, wiec pokazuje ten wynik */
export function sendWin(btn, label, G, text, make) {
  const shot = Promise.resolve().then(make).catch((e) => { console.warn("zdjecie wygranej", e); return ""; }), Q = window.IQ, a = btn(label, "#14213D", "#fff", async () => { if (a.disabled) return; a.disabled = true; a.style.opacity = ".6"; const img = await shot; Q.chat.send("G:" + G, img ? { text, img } : { text }); Q.toast(img ? "Wysłano na czat ze zdjęciem wygranej." : "Wysłano na czat."); }); return a;
}

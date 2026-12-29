import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, addDoc, setDoc, query, orderBy, limit, onSnapshot, doc, updateDoc, arrayUnion, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { mount, show } from "./runtime.js?v=263";
import "./photo-edit.js?v=263";
import "./enter-mode.js?v=263";
import "./select-panel.js?v=263";
import "./pills.js?v=263";
import "./profile.js?v=263";
import "./project.js?v=263";
import "./plan.js?v=263";
import "./plan-chat.js?v=263";
import "./plan-ai.js?v=263";
import "./measure.js?v=263";
import "./circuits.js?v=263";
import "./time-pick.js?v=263";
import "./plan-board.js?v=263";
import "./site-day.js?v=263";
import "./wheel.js?v=263";
import "./gry.js?v=263";
import "./dzis.js?v=263";
import "./fab.js?v=263";
import "./db.js?v=263";
import "./site-info.js?v=263";
import "./chat-look.js?v=263";
import "./msg-menu.js?v=263";
import "./access.js?v=263";
import { firebaseConfig, TEAM_EMAIL, SITES, PEOPLE, MANAGERS, CATS } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

const $app = document.getElementById("app");
const ls = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} }
};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const when = (ts) => {
  if (!ts || !ts.toDate) return "teraz";
  const d = ts.toDate();
  return d.toLocaleString("pl-PL", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
};

let user = null;
let name = ls.get("iqName");
let tab = ls.get("iqTab") || "posts";
let site = ls.get("iqSite") || SITES[0];
let unsub = [];
const stop = () => { unsub.forEach((f) => f()); unsub = []; };

window.IQ.token = async () => (user ? user.getIdToken() : "");
onAuthStateChanged(auth, (u) => { user = u; render(); });

const useCss = (w) => {
  document.getElementById("css-pilot").disabled = w !== "pilot";
  document.getElementById("css-proto").disabled = w !== "proto";
};
let protoMounted = false;
function showProto() {
  useCss("proto");
  $app.hidden = true;
  const p = document.getElementById("proto");
  p.hidden = false;
  if (!protoMounted) { mount(); protoMounted = true; }
  try { window.IQ.L.start(db, { collection, doc, setDoc, onSnapshot, serverTimestamp }, name); } catch (e) { console.warn("pigulki start", e); }
  try { window.IQ.chat.start(db, { collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp }, name); } catch (e) { console.warn("czat start", e); }
  try { window.IQ.wheel.live(); } catch (e) { console.warn("kolo start", e); }
  show(location.hash.slice(1).replace(/[^A-Za-z0-9_.]/g, "") || "Main.dc.html");
}
function showPilot() {
  useCss("pilot");
  document.getElementById("proto").hidden = true;
  $app.hidden = false;
}
window.addEventListener("hashchange", () => {
  if (location.hash === "#wyloguj") { ls.del("iqName"); name = null; location.hash = ""; signOut(auth); return; }
  { const st = history.state; if (st && typeof st.n === "number") navN = st.n; else { navN++; try { history.replaceState({ n: navN }, "", location.href); } catch {} } }
  render();
});
let navN = (history.state && history.state.n) || 0;

function render() {
  stop();
  if (!user) { showPilot(); return viewLogin(); }
  if (!name || !PEOPLE.includes(name)) { showPilot(); return viewName(); }
  if (location.hash === "#pilot") { showPilot(); return viewMain(); }
  showProto();
}

function viewLogin() {
  $app.innerHTML = `<div class="center"><h1>Integrate Quality</h1><p class="meta">Wpisz kod ekipy.</p>
    <input id="code" type="password" placeholder="Kod ekipy" autocomplete="current-password">
    <div class="err" id="err"></div><button class="btn y" id="go" style="width:100%">Wejdź</button></div>`;
  const go = async () => {
    const err = document.getElementById("err");
    err.textContent = "";
    try { await signInWithEmailAndPassword(auth, TEAM_EMAIL, document.getElementById("code").value); }
    catch (e) { err.textContent = e.code === "auth/network-request-failed" ? "Brak internetu." : "Zły kod."; }
  };
  document.getElementById("go").onclick = go;
  document.getElementById("code").addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
}

function viewName() {
  $app.innerHTML = `<div class="center"><h2>Kim jesteś?</h2>
    ${PEOPLE.map((p) => `<button class="btn" data-n="${esc(p)}" style="width:100%;margin:4px 0;text-align:left">${esc(p)}</button>`).join("")}</div>`;
  $app.querySelectorAll("[data-n]").forEach((b) => (b.onclick = () => { name = b.dataset.n; ls.set("iqName", name); render(); }));
}

function viewMain() {
  const titles = { posts: "Tablica", chat: "Czat budowy", reports: "Zgłoszenia" };
  $app.innerHTML = `<header><h1>${titles[tab]}</h1><button class="who" id="who">${esc(name)}</button></header>
    <main id="main"></main>
    <nav>${Object.entries(titles).map(([k, v]) => `<button data-t="${k}" class="${k === tab ? "on" : ""}">${v}</button>`).join("")}</nav>`;
  document.getElementById("who").onclick = () => {
    if (confirm("Zmienić osobę lub wylogować?\nOK = wyloguj, Anuluj = zostaję")) { ls.del("iqName"); name = null; signOut(auth); }
  };
  $app.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { tab = b.dataset.t; ls.set("iqTab", tab); render(); }));
  const main = document.getElementById("main");
  if (tab === "posts") viewPosts(main);
  else if (tab === "chat") viewChat(main);
  else viewReports(main);
}

function siteSelect(id) {
  return `<select id="${id}">${SITES.map((s) => `<option ${s === site ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>`;
}

/* ---------- Tablica ---------- */
function viewPosts(main) {
  const canPost = MANAGERS.includes(name);
  main.innerHTML = `${canPost ? `<button class="btn y" id="new" style="width:100%;margin-bottom:10px">+ Nowe ogłoszenie</button>` : ""}<div id="list"></div>`;
  if (canPost) document.getElementById("new").onclick = () => {
    main.innerHTML = `<h3>Nowe ogłoszenie</h3><input id="t" placeholder="Tytuł" maxlength="120"><textarea id="b" placeholder="Treść" maxlength="2000"></textarea>
      <div class="row"><button class="btn" id="cancel">Anuluj</button><button class="btn y" id="send">Opublikuj</button></div>`;
    document.getElementById("cancel").onclick = render;
    document.getElementById("send").onclick = async (e) => {
      const title = document.getElementById("t").value.trim(), body = document.getElementById("b").value.trim();
      if (!title || !body) return;
      e.target.disabled = true;
      await addDoc(collection(db, "posts"), { title, body, author: name, ts: serverTimestamp(), readBy: [] });
      render();
    };
  };
  const q = query(collection(db, "posts"), orderBy("ts", "desc"), limit(30));
  unsub.push(onSnapshot(q, (snap) => {
    const list = document.getElementById("list");
    if (!list) return;
    list.innerHTML = snap.empty ? `<p class="meta">Brak ogłoszeń.</p>` : snap.docs.map((d) => {
      const p = d.data(), by = p.readBy || [], mine = by.includes(name);
      return `<div class="card"><h3>${esc(p.title)}</h3><div class="meta">${esc(p.author)} · ${when(p.ts)}</div>
        <p style="white-space:pre-wrap">${esc(p.body)}</p>
        ${mine ? `<span class="tag" style="background:#bde8c4">✓ Przeczytałeś</span>` : `<button class="btn s y" data-r="${d.id}">Przeczytałem</button>`}
        <details style="margin-top:8px"><summary class="meta">Przeczytało: ${by.length} z ${PEOPLE.length - MANAGERS.length}</summary>
        <div class="meta">${by.length ? esc(by.join(", ")) : "nikt jeszcze"}</div></details></div>`;
    }).join("");
    list.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { b.disabled = true; updateDoc(doc(db, "posts", b.dataset.r), { readBy: arrayUnion(name) }); }));
  }, (e) => { main.insertAdjacentHTML("beforeend", `<p class="err">Błąd: ${esc(e.code)}</p>`); }));
}

/* ---------- Czat budowy ---------- */
function viewChat(main) {
  main.style.cssText = "display:flex;flex-direction:column;padding:0";
  main.innerHTML = `<div style="padding:8px 12px">${siteSelect("site")}</div><div id="msgs" style="flex:1;overflow:auto;padding:0 12px"></div>
    <div class="chatbar"><input id="txt" placeholder="Napisz wiadomość…" maxlength="1000"><button class="btn y" id="send">Wyślij</button></div>`;
  document.getElementById("site").onchange = (e) => { site = e.target.value; ls.set("iqSite", site); render(); };
  const q = query(collection(db, "sites", site, "messages"), orderBy("ts", "desc"), limit(100));
  unsub.push(onSnapshot(q, (snap) => {
    const box = document.getElementById("msgs");
    if (!box) return;
    box.innerHTML = snap.docs.slice().reverse().map((d) => {
      const m = d.data();
      return `<div class="msg ${m.name === name ? "me" : ""}"><b>${esc(m.name)} · ${when(m.ts)}</b>${esc(m.text)}</div>`;
    }).join("") || `<p class="meta">Brak wiadomości na tej budowie.</p>`;
    box.scrollTop = box.scrollHeight;
  }));
  const send = async () => {
    const i = document.getElementById("txt"), text = i.value.trim();
    if (!text) return;
    i.value = "";
    await addDoc(collection(db, "sites", site, "messages"), { name, text, ts: serverTimestamp() });
  };
  document.getElementById("send").onclick = send;
  document.getElementById("txt").addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });
}

/* ---------- Zgłoszenia ---------- */
function viewReports(main) {
  main.innerHTML = `<button class="btn y" id="new" style="width:100%;margin-bottom:10px">+ Zgłoś problem lub brak</button>
    <div class="row" style="margin-bottom:6px">${siteSelect("site")}</div><div id="list"></div>`;
  document.getElementById("site").onchange = (e) => { site = e.target.value; ls.set("iqSite", site); render(); };
  document.getElementById("new").onclick = () => {
    main.innerHTML = `<h3>Nowe zgłoszenie</h3>${siteSelect("s2")}
      <select id="c">${CATS.map((c) => `<option>${esc(c)}</option>`).join("")}</select>
      <textarea id="t" placeholder="Co się stało / czego brakuje? (ilość, miejsce)" maxlength="1000"></textarea>
      <div class="row"><button class="btn" id="cancel">Anuluj</button><button class="btn y" id="send">Wyślij</button></div>`;
    document.getElementById("cancel").onclick = render;
    document.getElementById("send").onclick = async (e) => {
      const text = document.getElementById("t").value.trim();
      if (!text) return;
      e.target.disabled = true;
      await addDoc(collection(db, "reports"), { site: document.getElementById("s2").value, cat: document.getElementById("c").value, text, name, status: "Nowe", ts: serverTimestamp() });
      render();
    };
  };
  const q = query(collection(db, "reports"), orderBy("ts", "desc"), limit(100));
  unsub.push(onSnapshot(q, (snap) => {
    const list = document.getElementById("list");
    if (!list) return;
    const rows = snap.docs.filter((d) => d.data().site === site);
    const canSet = MANAGERS.includes(name);
    list.innerHTML = rows.length ? rows.map((d) => {
      const r = d.data();
      return `<div class="card"><span class="tag">${esc(r.cat)}</span><span class="tag st-${esc(r.status)}">${esc(r.status)}</span>
        <p style="white-space:pre-wrap;margin:8px 0">${esc(r.text)}</p><div class="meta">${esc(r.name)} · ${when(r.ts)}${r.statusBy ? ` · status: ${esc(r.statusBy)}` : ""}</div>
        ${canSet ? `<div class="row" style="margin-top:8px">${["Nowe", "W toku", "Załatwione"].map((s) => `<button class="btn s" data-s="${s}" data-id="${d.id}" ${s === r.status ? "disabled" : ""}>${s}</button>`).join("")}</div>` : ""}</div>`;
    }).join("") : `<p class="meta">Brak zgłoszeń dla tej budowy.</p>`;
    list.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => updateDoc(doc(db, "reports", b.dataset.id), { status: b.dataset.s, statusBy: name })));
  }, (e) => { main.insertAdjacentHTML("beforeend", `<p class="err">Błąd: ${esc(e.code)}</p>`); }));
}

// Wspolny dostep do projektow. WYLACZONY, dopoki nie ma docelowego serwera na pliki, zdjecia i dane.
// Wlaczenie: wpisac adres w SERVER. Serwer ma udostepniac: GET /projects (lista opisow), GET /projects/{id}/file (PDF),
// PUT /projects/{id} (JSON z opisem), PUT /projects/{id}/file (PDF). Dostep sprawdza serwer po tokenie z window.IQ.token().
const SERVER = "";
const base = () => SERVER || (window.IQ && window.IQ.server) || "";
const call = async (path, opt = {}) => { const t = window.IQ.token ? await window.IQ.token() : "", r = await fetch(base().replace(/\/$/, "") + path, { ...opt, headers: { ...(opt.headers || {}), ...(t ? { Authorization: "Bearer " + t } : {}) } }); if (!r.ok) throw new Error("serwer " + r.status); return r; };
export const share = {
  on: () => !!base(),
  info: () => (base() ? "Projekt zobaczy cała ekipa." : "Projekt zostaje w tym telefonie. Wspólny dostęp dla ekipy włączy się po uruchomieniu serwera firmy."),
  list: async () => (await call("/projects")).json(), file: async (id) => (await call("/projects/" + encodeURIComponent(id) + "/file")).blob(),
  put: async (m, pdf) => { const p = "/projects/" + encodeURIComponent(m.id); await call(p + "/file", { method: "PUT", body: pdf, headers: { "Content-Type": "application/pdf" } }); await call(p, { method: "PUT", body: JSON.stringify(m), headers: { "Content-Type": "application/json" } }); }
};

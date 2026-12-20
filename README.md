# IQ Ekipa – pilot

Prosta aplikacja PWA (HTML + JS, bez budowania) dla ekipy: Tablica z potwierdzeniem przeczytania, Czat budowy, Zgłoszenia problemów i braków.
Dane: Firebase (Auth e-mail/hasło jako wspólny kod ekipy + Firestore). Reguły bazy: `firestore.rules` (wkleić w Firebase → Firestore → Rules → Publish).
Hosting: Cloudflare Pages, katalog główny repozytorium, bez komendy budowania.
Uwaga: wspólny kod = brak weryfikacji, kto jest kim. Nie przechowywać tu danych osobowych ani finansowych.

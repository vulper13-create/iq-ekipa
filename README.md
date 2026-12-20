# IQ Ekipa – pilot

Prosta aplikacja PWA (HTML + JS, bez budowania) dla ekipy: Tablica z potwierdzeniem przeczytania, Czat budowy, Zgłoszenia problemów i braków.
Aplikacja: pełny prototyp (119 ekranów w `public/screens`, mini-runtime w `public/runtime.js`) za logowaniem kodem ekipy. Dane na ekranach to na razie przykłady. Działające na prawdziwej bazie (Firebase): Tablica, Czat budowy, Zgłoszenia pod adresem `#pilot`.
Hosting: Cloudflare (static assets z katalogu `public/`, konfiguracja w `wrangler.jsonc`).
Uwaga: wspólny kod = brak weryfikacji, kto jest kim. Nie przechowywać tu danych osobowych ani finansowych.

# CLAUDE.md

Läs [AGENTS.md](AGENTS.md) först; där finns reglerna för repot. Det här är tillägg för Claude.

- Ägare: Mattias. Skriv till honom på svenska, kort och konkret.
- Committa ofta och pusha. Uppdatera README.md, AGENTS.md och CLAUDE.md i samma commit som ändringen de beskriver.
- Handbokens sidor (sites.google.com) kan vara blockerade i containerns proxy. Använd WebFetch en sida i taget; vid rate limit, vänta och försök en gång till.
- Före publicering: kontrollera att `node -e` kan ladda `js/data.js` och att `js/app.js` saknar syntaxfel (`node --check js/app.js`).
- Artifact-publicering: använd `publish_files` med `index.html`, `css/app.css`, `js/data.js`, `js/store.js`, `js/app.js`. Deklarera capabilities efter första publiceringen.

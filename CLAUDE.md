# CLAUDE.md

Läs [AGENTS.md](AGENTS.md) först; där finns reglerna för repot. Det här är tillägg för Claude.

- Ägare: Mattias. Skriv till honom på svenska, kort och konkret.
- Trunk based: committa ofta direkt till `main` och pusha. Inga pull requests.
- BDD + TDD: scenario eller test först, sedan kod. `npm test` ska vara grön före commit.
- Uppdatera README.md, AGENTS.md och CLAUDE.md i samma commit som ändringen de beskriver.
- Handbokens sidor (sites.google.com) kan vara blockerade i containerns proxy. Använd WebFetch en sida i taget; vid rate limit, vänta och försök en gång till.
- Före publicering: `npm test` och `node --check js/app.js`.
- Artifact-publicering: `publish_files` med slug `51720dc9-98d4-4128-916d-30e01a07b09d` och filerna i AGENTS.md. Capabilities är redan deklarerade; ändra dem bara med `declare_capabilities`.
- Cloudflare-driftsättning: se AGENTS.md "Cloudflare". Använd Cloudflare-kopplingen (`execute`) och peka `ASSETS_BASE` på den pushade commitens sha. Uppdatera även artifacten.

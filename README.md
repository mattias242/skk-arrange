# skk-arrange – Utställningskollen

En mobilanpassad app för lokala klubbar som arrangerar hundutställningar enligt
[SKK:s utställningshandbok](https://sites.google.com/skk.se/utstallningshandbok/).

> Fristående verktyg. Appen är inte framtagen av eller kopplad till SKK; innehållet
> är en sammanställning av handbokens råd. Kontrollera alltid gällande regler hos SKK.

## Vad appen gör

| Del | Innehåll |
|---|---|
| **Typer av arrangemang** | Utställning (SKK:s utställningshandbok), rallylydnad ([SBK:s arrangörskompendium 2026](https://brukshundklubben.se/media/jredk4ty/arrangörskompendium-rallylydnad-2026-02-07.pdf)), apporteringsprov B-prov retriever ([SSRK:s anvisningar 2026](https://ssrk.se/wp-content/uploads/2025/12/Anvisningar-B-prov-retrieverjaktprov-2026-01-01.pdf)) och working test retriever ([SSRK:s regler 2027–2031](http://ssrkvastra.se/wp-content/uploads/2026/09/Retriever-Working-Test-2027-2031.pdf) och [gemensamma anvisningar 2026](https://ssrk.se/wp-content/uploads/2025/12/Gemensamma-anvisningar-for-retrieverprov-och-tavlingar-2026-03-01.pdf)). Varje typ har egna roller, checklistor och källänkar. |
| **Checklistor** | 19 roller (kommissarie, bestyrelse, ringsekreterare, insläpp m.fl.) med 177 uppgifter uppdelade på före, under och efter. Varje uppgift har ett datum räknat från utställningsdagen, markering för regelkrav och länk till handbokssidan. Uppgifter som inte gäller (t.ex. länsklubbskrav för en specialklubb) filtreras bort automatiskt och kan markeras "ej aktuell". |
| **Klubbval** | "Arrangerande klubb" föreslår SKK:s 24 länsklubbar, 22 specialklubbar, ett urval rasklubbar, Brukshundklubbens ~300 lokalklubbar, distrikt och rasklubbar och klubbar som använts i tidigare arrangemang. Stavningen rättas och typen av arrangör sätts automatiskt. Andra klubbar kan skrivas fritt. |
| **Roller** | Appen föreslår vilka roller som behövs utifrån typ av arrangör, antal hundar, inne/ute och junior handling. Klubben bockar i eller ur roller den inte har i arrangemanget; deras uppgifter försvinner ur listor, beredskap och mottagare. En person kan ha flera roller och ser då "Mina roller" och får meddelanden till alla sina roller. |
| **Beredskap** | Översikt som summerar alla checklistor: total beredskap, per fas, per roll, försenade uppgifter och vad som förfaller de närmaste 14 dagarna. |
| **Meddelanden** | Under arrangemanget skickar funktionärer meddelanden till alla eller till en viss roll, med snabbmallar och brådskande-markering. Meddelanden kan vara Ja/Nej-frågor; svaren räknas mot hur många som har rollen som fick frågan (de som öppnat arrangemanget i appen). När alla svarat märks frågan Klar och svaren låses. Händelseloggen fångar protester, klagomål, hund i varm bil m.m. |
| **Dokument** | Genererar underlag att dela med organisationer: bestyrelserapport (SKK/specialklubb), resultatrapportering, BSI, Hundsport, SHU, uthyrare och en samlad arrangemangsrapport. Kopiera eller ladda ner som Markdown. |
| **AAR** | Varje funktionär gör en kort individuell reflektion (After Action Review). Svaren summeras automatiskt i en gemensam rapport, med valfri AI-sammanfattning. |

## Struktur

```
index.html        Appens skal och vyer
css/app.css       Stil (mobil först, ljust/mörkt tema)
js/data.js        Roller, uppgifter, händelsetyper (källa: handboken)
js/core.js        Kärnlogik utan DOM: regler, beredskap, meddelanden, dokument, AAR
js/store.js       Datalager: Claude-artifact db, egen server (Cloudflare) eller localStorage
js/app.js         Gränssnitt och händelser
worker/           Cloudflare Worker: API för klubbrum och synk (D1) + statiska filer
scripts/build.mjs Bygger dist/worker.mjs
features/         BDD: Gherkin-scenarier på svenska + stegdefinitioner
tests/            TDD: enhetstester med node:test
```

## Testa

```
npm install
npm test          # enhetstester + BDD-scenarier
```

## Köra

Öppna `index.html` i en webbläsare. Utan server sparas allt lokalt i webbläsaren
(localStorage) och meddelanden syns bara på den enheten.

Publicerad som Claude-artifact används den delade databasen (`db`), så alla
funktionärer som har länken och minst rollen *Contributor* ser samma checklistor,
meddelanden och reflektioner i realtid.

## Publicerad version

**Egen server (rekommenderas):** <https://utstallningskollen.mattias-wahlberg.workers.dev>
Ingen inloggning behövs. Första gången skapas ett *klubbrum*. Under "Vem är du?" finns
inbjudningslänken; den som öppnar länken hamnar i samma klubbrum och ser samma arrangemang,
checklistor, meddelanden och reflektioner (synkas var 6:e sekund). Dela länken bara med funktionärer.

**Claude-artifact:**
<https://claude.ai/artifact/B4KZHbsF5PwKfdo3uN3D2L>
(privat tills ägaren delar den). Dela med funktionärerna som *Contributor* så att de kan bocka av, skicka meddelanden och lämna reflektioner.

## Arbetssätt

Trunk based: committa direkt till `main`, inga pull requests. Nya features beskrivs först som scenarier i `features/`, koden skrivs testdrivet.

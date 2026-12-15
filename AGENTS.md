# AGENTS.md

Instruktioner för AI-agenter och utvecklare som arbetar i det här repot.

## Projektet
Utställningskollen: mobilanpassad app för lokala hundklubbar som arrangerar
utställningar. Allt innehåll bygger på SKK:s utställningshandbok
<https://sites.google.com/skk.se/utstallningshandbok/>.

## Arbetssätt
- **Trunk based:** committa och pusha direkt till `main`. Inga pull requests, inga långlivade grenar.
- **BDD:** varje feature beskrivs först som Gherkin-scenarier på svenska i `features/*.feature` (`# language: sv`), med stegdefinitioner i `features/steps/`.
- **TDD:** skriv ett fallerande test (scenario eller `tests/*.test.js`) innan koden. Kör `npm test` före varje commit; den ska vara grön.
- Logik som går att testa hör hemma i `js/core.js` (ingen DOM). `js/app.js` ska bara rendera och koppla händelser.

## Regler
- **Språk:** all text i appen, commits och dokumentation på svenska.
- **Mobil först:** testa i 360 px bredd. Tryckytor minst 44 px, inputs 16 px.
- **Committa ofta** med tydliga meddelanden; håll README.md, AGENTS.md och CLAUDE.md uppdaterade när något ändras.
- **Inga byggsteg:** ren HTML/CSS/JS utan ramverk eller beroenden.
- **Uppgifts-id är stabila:** id = `<roll>-<index>` i `js/data.js`. Lägg till nya uppgifter *sist* i en rolls lista. Flytta eller ta aldrig bort rader; markera utgångna med flaggan `x`.
- **Säkerhet:** all data från databasen och användare är text. Använd `esc()` eller `textContent`, aldrig rå `innerHTML` med användardata.
- **Ingen SKK-branding:** appen är fristående; använd inte SKK:s logotyp eller utge appen för att vara SKK:s.
- **Källhänvisning:** varje uppgift har en `källsida` (sökväg under handboken). Ange källa när nya uppgifter läggs till.
- **Klubblistan (`window.CLUBS` i `js/data.js`)**: länsklubbar från skk.se/om-oss/var-organisation/klubbar/, special- och ett urval rasklubbar från svenska Wikipedia (Rasklubb, Kategori:Svenska hundrasklubbar) samt SBK:s lokalklubbar, distrikt och rasklubbar från brukshundklubben.se/om-oss/hitta-din-klubb/. Bara namn och typ. SKK har inget publikt API; hämta inte från SKK:s interna tjänster (t.ex. Medlemsguidens anrop). Mattias har bett SKK om medgivande/lista (dec 2026); kommer en lista, ersätt urvalet. Övriga klubbar kommer från tidigare arrangemang (`Core.clubOptions`, `Core.matchClub`).

## Datamodell (db / localStorage)
```
events/{eventId}                      { name, kind, club, date, place, clubType, dogs, indoor, handling, skipRoles: [rollId], created }
events/{eventId}/checks/{taskId}      { done, na, by, role, at, note }
events/{eventId}/msgs/{id}            { to: "all"|rollId, text, urgent, ask, closed, fromName, fromRole, fromKey, at }
events/{eventId}/people/{personKey}   { name, roles, at }            funktionärslista, skrivs när man väljer arrangemang/sparar profil
events/{eventId}/answers/{msgId-personKey} { msg, key, name, answer: "ja"|"nej", at }
events/{eventId}/log/{id}             { kind, text, byName, byRole, at }
events/{eventId}/aar/{personKey}      { name, role, rating, expected, happened, good, improve, at }
```
`clubType`: `lans` | `special` | `ras` | `mindre`. Flaggor i uppgifter filtreras mot dessa fält.
`kind`: `utst` (standard) | `rally` | `bprov` | `wt`, se `window.KINDS` i `js/data.js`. Roller med `kind` hör till den typen, roller utan `kind` är utställningsroller; uppgifter för andra typer har full URL till källan som femte fält. `Core.applies` filtrerar på typ.
`skipRoles`: roller klubben valt bort; deras uppgifter gäller inte (`Core.applies`, `Core.usedRoles`). Nya arrangemang får ett förslag från `Core.suggestRoles` enligt fältet `when` på rollerna i `js/data.js` (antaganden, inte handbokskrav).
Ja/Nej-frågor räknas med `Core.answerStats`: mottagare = personer i `people` med rollen (eller alla) utom avsändaren. När alla svarat skriver första klient som ser det `closed` (fryst resultat, `Core.closeQuestion`); därefter går det inte att ändra svar.
Personprofilen sparas lokalt (pref `me`): `{ name, roles: [rollId] }`. Äldre `{ role }` läses via `Core.rolesOf`.

## Publicering

### Cloudflare (egen server)
- Worker `utstallningskollen` på konto `4a718a63…` med D1-databas `utstallningskollen`
  (id `bbdd3c7b-a1c8-462e-9ba6-bcf794ae48b9`, binding `DB`). URL: <https://utstallningskollen.mattias-wahlberg.workers.dev>.
- API i `worker/api.mjs` (klubbrum med hemlig nyckel i header `x-space`, `/api/sync?since=`,
  `PUT/DELETE /api/doc`). Tabellerna skapas automatiskt. Testas med `tests/d1.js` (node:sqlite).
- Statiska filer hämtas från GitHub vid en **fast commit** via variabeln `ASSETS_BASE`
  (`https://raw.githubusercontent.com/mattias242/skk-arrange/<sha>/`). Driftsätt så här:
  pusha till main, `node scripts/build.mjs --remote`, ladda upp `dist/worker.mjs` som modul
  med bindningarna `DB` (d1) och `ASSETS_BASE` (plain_text, ny sha). Kör `npm test` först.
- `node scripts/build.mjs` (utan flagga) bäddar in filerna, för lokal test.
- Klientens serverläge (`js/store.js`) väljs när `window.claude` saknas och `/api/health` svarar.
  Inbjudan: `?k=<nyckel>` sparas i localStorage och tas bort ur adressfältet.

### Claude-artifact
Appen publiceras som Claude-artifact med slug `51720dc9-98d4-4128-916d-30e01a07b09d`
(<https://claude.ai/artifact/B4KZHbsF5PwKfdo3uN3D2L>). Filer: `index.html`, `css/app.css`,
`js/data.js`, `js/core.js`, `js/store.js`, `js/app.js`. Capabilities: `db`, `user`,
`downloads`, `sample`. Utanför claude.ai faller `js/store.js` tillbaka på localStorage.

- Artifact-visarens sandlåda kan stoppa vanlig formulär-submit. Formulär skickas därför via
  klick på knappen (se `onSubmit` i `js/app.js`); lägg nya formulär där.

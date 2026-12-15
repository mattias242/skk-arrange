# AGENTS.md

Instruktioner för AI-agenter och utvecklare som arbetar i det här repot.

## Projektet
Utställningskollen: mobilanpassad app för lokala hundklubbar som arrangerar
utställningar. Allt innehåll bygger på SKK:s utställningshandbok
<https://sites.google.com/skk.se/utstallningshandbok/>.

## Regler
- **Språk:** all text i appen, commits och dokumentation på svenska.
- **Mobil först:** testa i 360 px bredd. Tryckytor minst 44 px, inputs 16 px.
- **Committa ofta** med tydliga meddelanden; håll README.md, AGENTS.md och CLAUDE.md uppdaterade när något ändras.
- **Inga byggsteg:** ren HTML/CSS/JS utan ramverk eller beroenden.
- **Uppgifts-id är stabila:** id = `<roll>-<index>` i `js/data.js`. Lägg till nya uppgifter *sist* i en rolls lista. Flytta eller ta aldrig bort rader; markera utgångna med flaggan `x`.
- **Säkerhet:** all data från databasen och användare är text. Använd `esc()` eller `textContent`, aldrig rå `innerHTML` med användardata.
- **Ingen SKK-branding:** appen är fristående; använd inte SKK:s logotyp eller utge appen för att vara SKK:s.
- **Källhänvisning:** varje uppgift har en `källsida` (sökväg under handboken). Ange källa när nya uppgifter läggs till.

## Datamodell (db / localStorage)
```
events/{eventId}                      { name, date, place, clubType, dogs, indoor, handling, created }
events/{eventId}/checks/{taskId}      { done, na, by, role, at, note }
events/{eventId}/msgs/{id}            { to: "all"|rollId, text, urgent, fromName, fromRole, at }
events/{eventId}/log/{id}             { kind, text, byName, byRole, at }
events/{eventId}/aar/{personKey}      { name, role, rating, expected, happened, good, improve, at }
```
`clubType`: `lans` | `special` | `ras` | `mindre`. Flaggor i uppgifter filtreras mot dessa fält.

## Publicering
Appen publiceras som Claude-artifact (filerna `index.html`, `css/`, `js/`) med
capabilities `db`, `user`, `downloads` och `sample`. Utanför claude.ai faller
`js/store.js` tillbaka på localStorage.

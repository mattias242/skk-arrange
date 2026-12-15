/* Roller och uppgifter för Utställningskollen.
 * Källa: SKK:s utställningshandbok, https://sites.google.com/skk.se/utstallningshandbok/
 *
 * Uppgifts-id byggs som <roll>-<index i rollens lista>. Sparad status i databasen
 * pekar på dessa id:n, så LÄGG TILL NYA UPPGIFTER SIST i en rolls lista och
 * flytta eller ta aldrig bort en rad (markera hellre med flaggan "x" = utgått).
 *
 * Format per uppgift: [fas, dagar, text, flaggor, källsida]
 *   fas:     "f" före, "u" under, "e" efter
 *   dagar:   dagar relativt utställningsdagen (negativt = före, positivt = efter, null = på dagen)
 *   flaggor: "k" regelkrav, "L" bara länsklubb, "S" bara special-/ras-/lokalklubb,
 *            "V" bara vid 400+ anmälda hundar, "I" bara inomhus, "U" bara utomhus,
 *            "H" bara om junior handling arrangeras, "x" utgått
 *   källsida: sökväg under handboken
 */
window.HANDBOK = "https://sites.google.com/skk.se/utstallningshandbok/";

window.ROLES = [
  { id: "ord", name: "Utställningsansvarig", desc: "Klubbstyrelsens ansvariga: ansökan, budget, avtal, tillstånd och uppföljning." },
  { id: "kom", name: "Kommissarie", desc: "Tekniska arrangemang och ordning. Först och sist på plats, inga andra fasta uppgifter under dagen." },
  { id: "bes", name: "Bestyrelse", desc: "Minst tre ledamöter. Ser till att regler följs, hanterar klagomål och protester, skriver bestyrelserapport." },
  { id: "adm", name: "Utställningsadministratör", desc: "PM, anmälningar, katalog, ringfördelning och resultatregistrering." },
  { id: "dom", name: "Domaransvarig", desc: "Bjuder in domare, kontrollerar auktorisationer, avtal, resor och domarvärd." },
  { id: "rsa", name: "Ringsekreteraransvarig", desc: "Bokar och parar ihop ringsekreterare, ringlådor, BSI-blanketter och morgongenomgång." },
  { id: "rs", name: "Ringsekreterare", desc: "Två per ring: en skriver kritik, en kallar in." },
  { id: "kas", name: "Kassör", desc: "Arbetsgivarregistrering, betalsätt, växelkassa, arvoden och skatt." },
  { id: "sek", name: "Sekretariat", desc: "Utställarnas frågor, nummerlappar, domarändringar, kontaktlänk mellan kommissarie och bestyrelse." },
  { id: "ins", name: "Insläpp & veterinär", desc: "Insläpp, vaccinationskontroll och veterinärbesiktning." },
  { id: "park", name: "Parkering", desc: "Parkeringsvakter, skyltning, hundar i bilar." },
  { id: "ordo", name: "Ordonnans", desc: "Ringservice: rosetter, fika och resultat mellan ringar och sekretariat." },
  { id: "pris", name: "Priser & rosetter", desc: "Prismonter, inteckningskort, rosetter och priser." },
  { id: "fika", name: "Funktionärsfika", desc: "Frukost, fikakorgar och lunch till alla funktionärer." },
  { id: "info", name: "Information & press", desc: "Domarlista, pressrelease, sociala medier och Hundsport." },
  { id: "spons", name: "Sponsorer & försäljare", desc: "Fodersponsor, lokala sponsorer, Agria och montrar." },
  { id: "fin", name: "Finaler & speaker", desc: "Finalprogram, uppsamlingsringar, speaker och fotografering." },
  { id: "hand", name: "Junior handling", desc: "Handlingtävlingar och kontakt med Sveriges Hundungdom." },
  { id: "stad", name: "Bygg & städ", desc: "Bygger och river, tömmer sopor och håller rent." }
];

window.TASKS = {
  ord: [
    ["f", -1095, "Länsklubb: ansök om utställning i Arrangera utställning (ca 3 år före, april eller augusti)", "kL", "innan/ansöka-om-utställning"],
    ["f", -365, "Specialklubb: ansök i Ansök om utställning senast året före (1 jan–28 feb)", "kS", "innan/ansöka-om-utställning"],
    ["f", -1095, "Boka utställningsplats före ansökan, eftersom ort och plats ska anges", "k", "innan/utställningsområdet"],
    ["f", -730, "Skriv avtal med uthyraren om el, vatten, toaletter, städning, bord och stolar", "", "innan/utställningsområdet"],
    ["f", -400, "Ta fram budget och få den godkänd på styrelsemöte", "k", "innan/ekonomi"],
    ["f", -380, "Fastställ anmälningsavgiften när budgeten håller", "", "innan/ekonomi"],
    ["f", -365, "Utse kommissarie tidigt och skriv funktionärsavtal", "k", "funktionärer/kommissarie"],
    ["f", -365, "Utse bestyrelse (minst tre ledamöter, en ordförande) och skriv avtal", "k", "funktionärer/bestyrelse"],
    ["f", -365, "Besluta om klubben ska anlita en CUA (frivilligt)", "", "funktionärer/cua"],
    ["f", -300, "Besluta om betalsätt (kontantfritt, Swish, kort) och digital eller tryckt katalog", "", "innan/ekonomi"],
    ["f", -200, "Kontrollera klubbförsäkringen och överväg olycksfallsförsäkring", "", "säkerhet"],
    ["f", -60, "Underrätta polisen, och ansök om tillstånd om platsen är offentlig mark", "k", "säkerhet"],
    ["f", -60, "Kontrollera om brandmyndighetens tillstånd behövs för lokalen", "I", "säkerhet"],
    ["f", -30, "Planera sjukvård: närmaste sjukhus, hjärtstartare och sjukvårdsansvarig", "", "säkerhet"],
    ["f", -14, "Planera funktionärsgenomgången och gör en telefonlista till nyckelpersoner", "", "under/funktionärsgenomgång"],
    ["u", null, "Led morgonens genomgång med alla gruppansvariga", "", "under/funktionärsgenomgång"],
    ["e", 7, "Kalla till uppföljningsmöte med bestyrelse, kommissarie, sekretariat, kassör och funktionsansvariga", "", "efter/uppföljning"],
    ["e", 30, "Gör ekonomisk resultatuppföljning mot budget", "", "efter/uppföljning"],
    ["e", 30, "Lämna skriftlig rapport från utställningskommittén till styrelsen", "", "efter/uppföljning"]
  ],
  kom: [
    ["f", -365, "Börja planera ringarnas placering ett år före", "", "funktionärer/kommissarie"],
    ["f", -330, "Besök platsen under samma säsong som utställningen", "", "funktionärer/kommissarie"],
    ["f", -120, "Inventera klubbens material, minst fyra månader före", "", "funktionärer/kommissarie"],
    ["f", -90, "Boka ljud, el, toaletter, tält, transporter, container, bord, stolar och ev. vattenpost", "", "funktionärer/kommissarie"],
    ["f", -90, "Skriv avtal med idrottsklubb om bygg, parkering och städ", "", "funktionärer/kommissarie"],
    ["f", -60, "Planera ljud och kommunikation och utse speaker och dagspeaker", "", "funktionärer/kommissarie"],
    ["f", -45, "Besluta om utställare får sätta upp tält i förväg och informera om det", "", "funktionärer/kommissarie"],
    ["f", -30, "Gör ringkartan: ringar minst 12x15 m, 2 m fri yta, tältzoner, toaletter inkl. handikapptoalett", "k", "innan/utställningsområdet"],
    ["f", -21, "Planera ringnumrering, finalring och uppsamlingsringar med administratören", "", "funktionärer/kommissarie"],
    ["f", -14, "Kontrollera brandsäkerheten och lokalens tillstånd för antal personer", "k", "säkerhet"],
    ["f", -14, "Planera rastplats, soptunnor och bajspåsar", "", "funktionärer/kommissarie"],
    ["f", -3, "Besiktiga området med uthyraren och avtala gräsklippning dagen före bygget", "U", "funktionärer/kommissarie"],
    ["f", -2, "Hämta lastbil eller släp och packa materialet i rätt ordning", "", "funktionärer/kommissarie"],
    ["f", -1, "Dra ringband och ställ upp tält, bord, stolar, trimbord och ringnummer", "", "funktionärer/kommissarie"],
    ["f", -1, "Sätt upp skyltar: parkering, insläpp, ringar, tältzoner, toaletter, rastplats, mat, sekretariat, vatten", "", "funktionärer/kommissarie"],
    ["f", -1, "Anpassa efter vädret: vattenhinkar vid värme, extratält vid regn", "U", "funktionärer/kommissarie"],
    ["u", null, "Var först på plats: lås upp, tänd och gå igenom området", "", "funktionärer/kommissarie"],
    ["u", null, "Bemanna parkering och insläpp först", "", "funktionärer/kommissarie"],
    ["u", null, "Håll löpande kontakt med bestyrelse, sekretariat, insläpp och parkering", "", "funktionärer/kommissarie"],
    ["u", null, "Utse funktionärer till finalerna och se till att uppsamlingsringarna fungerar", "", "under/finaler"],
    ["u", null, "Förbered omskyltning och ombyggnad till finalring när ringarna blir klara", "", "funktionärer/kommissarie"],
    ["e", 0, "Riv färdiga ringar och packa materialet helt, rent och torrt", "", "funktionärer/kommissarie"],
    ["e", 1, "Besiktiga platsen med uthyraren och dokumentera eventuella skador", "", "funktionärer/kommissarie"],
    ["e", 3, "Lämna tillbaka hyrt och lånat material", "", "funktionärer/kommissarie"],
    ["e", 7, "Skriv ner vad som fungerade och vad som ska ändras till nästa år", "", "funktionärer/kommissarie"]
  ],
  bes: [
    ["f", -30, "Gå igenom utställningsbestämmelserna och protestrutinen", "", "funktionärer/bestyrelse"],
    ["f", -14, "Kontrollera jäv: ledamot, kenneldelägare eller hushåll får inte anmäla eller föra hund", "k", "funktionärer/bestyrelse"],
    ["f", -14, "Utse person för vaccinationskontroll när färre än 400 hundar är anmälda", "k", "under/vaccinationskontroll"],
    ["f", -14, "Planera ID-kontroll (stickprov, två personer) och skriv det i PM", "", "funktionärer/bestyrelse"],
    ["f", -7, "Beställ dopingkit från SVA vid behov (4005@sva.se, ämne \"Doping hund\")", "", "innan/material"],
    ["u", null, "Kontrollera löpande insläpp, veterinärkontroll, ringpersonal, sekretariat och resultatservice", "", "funktionärer/bestyrelse"],
    ["u", null, "Hantera klagomål och logga dem i händelseloggen", "", "funktionärer/bestyrelse"],
    ["u", null, "Ta emot skriftliga protester samma dag, med protestavgift (dubbel avgift i öppen klass)", "k", "funktionärer/bestyrelse"],
    ["u", null, "Ha uppsikt över hundar i varma bilar", "", "under/hund-som-förvaras-olämpligt"],
    ["u", null, "Gör ID-kontroll: jämför chip med registreringsbevis och katalog", "", "funktionärer/bestyrelse"],
    ["e", 7, "Ge skriftligt besked på protester senast sju dagar efter", "k", "funktionärer/bestyrelse"],
    ["e", 7, "Rasklubb eller lokalavdelning: skicka bestyrelserapport till specialklubben inom en vecka", "kS", "funktionärer/bestyrelse"],
    ["e", 14, "Länsklubb: skicka bestyrelserapport till SKK:s tävlingsavdelning inom 14 dagar", "kL", "funktionärer/bestyrelse"],
    ["e", 14, "Skicka bestyrelserapporten till arrangerande klubb", "k", "funktionärer/bestyrelse"]
  ],
  adm: [
    ["f", -270, "Länsklubb: fyll i PM-mallen och skicka till SKK senast nio månader före", "kL", "innan/utställningsadministration"],
    ["f", -250, "Publicera godkänt PM och meddela ändringar till SKK:s kansli", "", "innan/utställningsadministration"],
    ["f", -120, "Öppna anmälan (SKK Utställning eller formulär med GDPR-godkännande)", "", "innan/utställningsadministration"],
    ["f", -120, "Öppna ett separat konto för anmälningsavgifter", "", "innan/utställningsadministration"],
    ["f", -30, "Stäng anmälan (normalt en månad före)", "", "innan/utställningsadministration"],
    ["f", -28, "Kontrollera hundar per domare (cirka 70, högst 80) och att avgifterna är betalda", "k", "innan/utställningsadministration"],
    ["f", -25, "Ansök om dispens hos UtstK om någon domare får fler än 80 hundar", "", "innan/utställningsadministration"],
    ["f", -21, "Skapa avels- och uppfödargrupper efter ringfördelningen", "", "innan/utställningsadministration"],
    ["f", -14, "Skicka ringfördelning och nummerlappar till utställarna, med dolda mottagare", "", "innan/utställningsadministration"],
    ["f", -7, "Publicera ringfördelningen på webben senast sju dagar före", "k", "innan/utställningsadministration"],
    ["f", -7, "Gör katalogen med bestyrelse, kommissarie, domare, ringsekreterare och finaler", "k", "innan/utställningsadministration"],
    ["f", -3, "Förbered SKK Dog Show eller kritiklappar och resultatlistor", "", "innan/material"],
    ["u", null, "Publicera digital katalog tidigast två timmar före bedömningsstart", "k", "innan/utställningsadministration"],
    ["u", null, "Ta emot resultat löpande och för in dem i BIS-listan", "", "under/finaler"],
    ["e", 21, "Rapportera resultaten elektroniskt till SKK senast inom tre veckor", "k", "efter/rapportera-in-resultat"]
  ],
  dom: [
    ["f", -330, "Bjud in domare så snart utställningen är beviljad", "", "funktionärer/domare"],
    ["f", -300, "Kontrollera domarnas auktorisationer per ras", "k", "funktionärer/domare"],
    ["f", -300, "Länsklubb: säkerställ minst 50 % nordiska domare", "kL", "funktionärer/domare"],
    ["f", -300, "Skriv domaravtal och kom överens om resesätt och vem som bokar", "", "funktionärer/domare"],
    ["f", -270, "Länsklubb: skicka domarlistan till SKK senast nio månader före", "kL", "funktionärer/domare"],
    ["f", -270, "Mejla nya utländska domares kontaktuppgifter till tavling@skk.se", "", "funktionärer/domare"],
    ["f", -60, "Boka reservdomare: en per 1000 beräknade hundar", "", "funktionärer/domare"],
    ["f", -30, "Kom överens med domarna om finaluppdrag (BIG och BIS)", "", "funktionärer/domare"],
    ["f", -14, "Informera domarna om BSI, mätraser och förhandsgranskning i finalerna", "", "innan/bsi-srd"],
    ["f", -7, "Ta emot besked om domarelever och aspiranter (senast sju dagar före)", "", "funktionärer/domare"],
    ["u", null, "Domarvärd tar emot domarna och ger information", "", "under/funktionärsgenomgång"],
    ["e", 14, "Betala domararvoden och resor enligt avtal", "", "innan/ekonomi"]
  ],
  rsa: [
    ["f", -180, "Bjud in ringsekreterare (två per ring plus reserver) och kontrollera brush-up de senaste tre åren", "", "funktionärer/ringsekreterare"],
    ["f", -150, "Skicka SKK:s ringsekreteraravtal: arvode, resa, språk, roll och kost", "", "funktionärer/ringsekreterare"],
    ["f", -30, "Para ihop ringsekreterare och tilldela ringar, med kontroll av jäv och språk", "k", "funktionärer/ringsekreterare"],
    ["f", -30, "Hantera förfrågningar från elever och aspiranter (aspirant kräver minst 40 hundar i ringen)", "", "funktionärer/ringsekreterare"],
    ["f", -14, "Skicka ringfördelning, vägbeskrivning, parkering, tider och samåkningslista", "", "funktionärer/ringsekreterare"],
    ["f", -7, "Packa ringlådor: kritiker, priskort, BSI, blanketter, pennor och handsprit", "", "innan/material"],
    ["f", -7, "Förbered BSI-blanketter för alla BSI-raser, och en tom per ring", "k", "innan/bsi-srd"],
    ["u", null, "Håll ringsekreterargenomgång på morgonen och kontrollera närvaron", "", "under/funktionärsgenomgång"],
    ["u", null, "Dela ut ringlådor och mätverktyg", "", "under/sekretariat"],
    ["u", null, "Samla in alla BSI-blanketter med en avprickningslista", "k", "innan/bsi-srd"],
    ["e", 0, "Ta emot ringlådorna och kontrollera innehållet", "", "under/sekretariat"],
    ["e", 7, "Skicka BSI-listorna till SKK:s tävlingsavdelning", "k", "innan/bsi-srd"],
    ["e", 7, "Signera elevers och aspiranters tjänstgöringsintyg", "", "funktionärer/ringsekreterare"]
  ],
  rs: [
    ["f", -7, "Läs ringfördelning, PM och informationsbrev", "", "funktionärer/ringsekreterare"],
    ["f", -1, "Kontrollera att du inte visar hund för domare du tjänstgör hos", "k", "funktionärer/ringsekreterare"],
    ["u", null, "Anmäl dig enligt instruktionen och var med på genomgången", "", "under/funktionärsgenomgång"],
    ["u", null, "Kontrollera ringlåda, digitala enheter och laddning", "", "under/bedömningsringar"],
    ["u", null, "Hjälp domaren vid mätning före bedömningen", "", "funktionärer/ringsekreterare"],
    ["u", null, "Rapportera oacceptabelt beteende vid behov (blankett finns i ringen)", "k", "under/oacceptabelt-beteende"],
    ["u", null, "Lämna slippar eller resultat till ordonnansen", "", "under/bedömningsringar"],
    ["e", 0, "Packa ihop och lämna ringlådan i sekretariatet", "", "funktionärer/övrig-personal"]
  ],
  kas: [
    ["f", -365, "Registrera klubben som arbetsgivare hos Skatteverket", "k", "innan/ekonomi"],
    ["f", -90, "Ordna Swish med QR-koder och övriga betalsätt", "", "innan/ekonomi"],
    ["f", -30, "Samla in bankkontonummer från funktionärer", "", "funktionärer/ringsekreterare"],
    ["f", -7, "Förbered växelkassa och biljetter för parkering och entré", "", "innan/utställningsområdet"],
    ["u", null, "Lämna ut växelkassa och biljetter mot kvittens", "", "innan/utställningsområdet"],
    ["e", 14, "Betala arvoden och reseersättning med skatteavdrag (rekommenderat 30 %)", "k", "innan/ekonomi"],
    ["e", 30, "Sammanställ utfallet mot budget", "", "efter/uppföljning"],
    ["e", 45, "Deklarera och betala skatt senast den 12:e månaden efter utbetalningen", "k", "innan/ekonomi"]
  ],
  sek: [
    ["f", -7, "Packa sekretariatet: nummerlappar, telefonlista, första hjälpen, blanketter, regelhäften och mätverktyg", "", "innan/material"],
    ["u", null, "Svara på utställarnas frågor och dela ut nummerlappar", "", "under/sekretariat"],
    ["u", null, "Anslå sena domarändringar vid insläppet och vid ringen", "k", "under/sekretariat"],
    ["u", null, "Ta emot klagomål och för dem vidare till bestyrelsen", "", "under/sekretariat"],
    ["u", null, "Håll kontakten mellan kommissarie och bestyrelse", "", "under/sekretariat"],
    ["e", 14, "Betala tillbaka anmälningsavgifter vid domarbyte", "", "under/sekretariat"]
  ],
  ins: [
    ["f", -120, "Boka legitimerad veterinär och avtala arvode", "kV", "funktionärer/övrig-personal"],
    ["f", -14, "Bestäm hur vaccinationskontrollen görs (alla hundar eller stickprov)", "", "under/vaccinationskontroll"],
    ["f", -7, "Förbered chipläsare, bord, desinfektion, vatten, pappershanddukar och bajspåsar", "", "innan/material"],
    ["u", null, "Öppna insläppet på den tid som står i ringfördelningen", "", "under/vaccinationskontroll"],
    ["u", null, "Kontrollera vaccinationsintyg och släpp inte in hund utan giltigt intyg", "k", "under/vaccinationskontroll"],
    ["u", null, "Släpp inte in valpar under fyra månader eller hundar med munkorg", "k", "under/vaccinationskontroll"],
    ["u", null, "Vid stickprov: gör stickprov även inne på området och notera hur stor andel som kontrollerats", "k", "funktionärer/kommissarie"],
    ["u", null, "Sätt upp skylt med entré- och katalogpriser och QR-kod", "", "funktionärer/kommissarie"]
  ],
  park: [
    ["f", -14, "Planera parkering, handikapplatser nära entrén och funktionärsparkering", "", "tillgänglighetsanpassning"],
    ["f", -7, "Ta fram skyltar, koner och QR-koder för Swish", "", "innan/utställningsområdet"],
    ["u", null, "Bemanna parkeringen i god tid före insläpp (störst tryck kl. 7–10)", "", "funktionärer/övrig-personal"],
    ["u", null, "Kontrollera att inga hundar sitter i för varma eller kalla bilar", "k", "innan/utställningsområdet"],
    ["u", null, "Hjälp utställare att bära in hundburar vid behov", "", "funktionärer/övrig-personal"]
  ],
  ordo: [
    ["f", -7, "Fördela ringarna mellan ordonnanserna", "", "funktionärer/övrig-personal"],
    ["u", null, "Var med på ringsekreterargenomgången", "", "funktionärer/övrig-personal"],
    ["u", null, "Gå regelbundet till dina ringar och fyll på rosetter, priskort och fika", "", "funktionärer/övrig-personal"],
    ["u", null, "Hämta slippar och resultat och lämna dem till sekretariatet", "", "funktionärer/övrig-personal"],
    ["u", null, "Stanna tills alla ringar är klara för dagen", "", "funktionärer/övrig-personal"]
  ],
  pris: [
    ["f", -60, "Bestäm vilka rosetter som delas ut gratis och vilka som säljs", "", "innan/priser-och-rosetter"],
    ["f", -30, "Beställ rosetter och priser, gärna utan årtal så att de kan återanvändas", "", "innan/priser-och-rosetter"],
    ["f", -21, "Länsklubb: beställ inteckningskort i SKK shop minst tre veckor före", "kL", "innan/priser-och-rosetter"],
    ["u", null, "Bemanna prismontern efter förväntat tryck", "", "innan/priser-och-rosetter"],
    ["e", 7, "Räkna kvarvarande rosetter och notera åtgången till nästa år", "", "innan/ekonomi"]
  ],
  fika: [
    ["f", -14, "Planera frukost, fikakorgar och lunch, även för elever, insläpp och information", "", "funktionärer/övrig-personal"],
    ["f", -7, "Fråga ringpersonalen om specialkost", "", "funktionärer/övrig-personal"],
    ["u", null, "Leverera fikakorgar och fyll på dricka under dagen", "", "funktionärer/övrig-personal"],
    ["u", null, "Servera lunch när ringen dömt klart och lämnat in ringväskan", "", "funktionärer/övrig-personal"]
  ],
  info: [
    ["f", -250, "Publicera domarlista och anmälningsinformation i flera kanaler", "", "innan/information-och-press"],
    ["f", -60, "Informera närliggande läns-, ras- och specialklubbar", "", "innan/information-och-press"],
    ["f", -30, "Skicka pressrelease till lokalpressen", "", "innan/information-och-press"],
    ["f", -30, "Be hundbutiker, veterinärer, stall och turistbyråer sprida informationen", "", "innan/information-och-press"],
    ["f", -14, "Informera i PM om att fotografering kan förekomma, och överväg fotofria zoner", "", "innan/information-och-press"],
    ["u", null, "Ta hand om press och fotograf vid finalerna", "", "innan/information-och-press"],
    ["e", 3, "Sprid resultaten i klubbens kanaler och till lokalpressen", "", "innan/information-och-press"],
    ["e", 14, "Länsklubb: skicka bilder och text till Hundsport@skk.se senast två veckor efter", "L", "efter/rapportera-in-resultat"]
  ],
  spons: [
    ["f", -300, "Kontakta foderföretag senast hösten före utställningsåret", "", "innan/sponsorer"],
    ["f", -120, "Kontakta lokala sponsorer och klubbens Agria-ombud", "", "innan/sponsorer"],
    ["f", -90, "Bjud in försäljare och kontrollera vad huvudsponsorns avtal tillåter", "", "funktionärer/kommissarie"],
    ["f", -14, "Skicka bekräftelse, ringfördelning och bygg- och rivningstider till försäljarna", "", "funktionärer/kommissarie"],
    ["u", null, "Ta emot försäljare och sponsorer på plats", "", "funktionärer/kommissarie"],
    ["e", 14, "Tacka sponsorerna och skicka bilder", "", "innan/sponsorer"]
  ],
  fin: [
    ["f", -30, "Planera finalprogram, tema och uppsamlingsordning", "", "under/finaler"],
    ["f", -14, "Mejla information om förhandsgranskningen till finaldomarna", "", "under/finaler"],
    ["f", -7, "Sortera priserna per final i förväg", "", "under/finaler"],
    ["u", null, "Bemanna uppsamlingsringar, insläpp till finalringen, löpare och domarvärd", "", "under/finaler"],
    ["u", null, "Speaker och bisittare stämmer av arbetsgången med uppsamlingsringarna", "", "under/finaler"],
    ["u", null, "Fotografera vid fotopodiet med sponsorpriserna synliga", "", "under/finaler"]
  ],
  hand: [
    ["f", -365, "Kontakta SHU:s handlingkommitté senast ett kalenderår före om SM-kval", "H", "innan/handling"],
    ["f", -60, "Boka handlingdomare", "H", "innan/handling"],
    ["f", -30, "Ta emot anmälningar via formulär", "H", "innan/handling"],
    ["f", -25, "Meddela SHU:s kansli antalet anmälda och ta emot rosetter", "H", "innan/handling"],
    ["u", null, "Genomför tävlingen och dagens final", "H", "under/handling"],
    ["e", 1, "Rapportera SM-kvalresultat direkt till SHU", "kH", "efter/handling"]
  ],
  stad: [
    ["f", -7, "Planera bemanning för städ och sopor", "", "funktionärer/övrig-personal"],
    ["u", null, "Töm soptunnor och grovstäda löpande", "", "funktionärer/kommissarie"],
    ["u", null, "Torka upp olyckor och håll rastplatsen ren", "", "funktionärer/kommissarie"],
    ["e", 0, "Städa området och töm alla sopor", "", "funktionärer/kommissarie"]
  ]
};

/* Händelsetyper för händelseloggen. "rep" anger var i bestyrelserapporten händelsen hör hemma. */
/* SKK:s 24 länsklubbar, enligt skk.se/om-oss/var-organisation/klubbar/ (dec 2026).
   Bara namn. Special- och rasklubbar läggs till av användarna och delas via tidigare arrangemang. */
window.CLUBS = [
  { name: "Blekinge Kennelklubb", type: "lans" },
  { name: "Dalarnas Kennelklubb", type: "lans" },
  { name: "Gotlands Kennelklubb", type: "lans" },
  { name: "Gästriklands Kennelklubb", type: "lans" },
  { name: "Hallands Kennelklubb", type: "lans" },
  { name: "Hälsinglands Kennelklubb", type: "lans" },
  { name: "Jämtland-Härjedalens Kennelklubb", type: "lans" },
  { name: "Norra Norrbottens Kennelklubb", type: "lans" },
  { name: "Norra Älvsborgs Kennelklubb", type: "lans" },
  { name: "Skaraborgs Kennelklubb", type: "lans" },
  { name: "Skånska Kennelklubben", type: "lans" },
  { name: "Småland-Ölands Kennelklubb", type: "lans" },
  { name: "Stockholms Kennelklubb", type: "lans" },
  { name: "Södermanlands Kennelklubb", type: "lans" },
  { name: "Södra Norrbottens Kennelklubb", type: "lans" },
  { name: "Södra Älvsborgs Kennelklubb", type: "lans" },
  { name: "Uppsala Läns Kennelklubb", type: "lans" },
  { name: "Värmlands Kennelklubb", type: "lans" },
  { name: "Västerbottens Kennelklubb", type: "lans" },
  { name: "Västernorrlands Kennelklubb", type: "lans" },
  { name: "Västra Kennelklubben", type: "lans" },
  { name: "Wästmanlands Kennelklubb", type: "lans" },
  { name: "Örebro Läns Kennelklubb", type: "lans" },
  { name: "Östergötlands Kennelklubb", type: "lans" }
];

/* Special- och rasklubbar (urval, inte komplett). Källor: sv.wikipedia.org/wiki/Rasklubb och
   Kategori:Svenska hundrasklubbar (dec 2026), SKK:s verksamhetsberättelse 2021–2022 (statusändringar).
   Ersätts av SKK:s egen lista om klubben får medgivande. */
window.CLUBS = window.CLUBS.concat([
  { name: "Specialklubb för Kontinentala Fågelhundar", type: "special" },
  { name: "Specialklubben för Skällande Fågelhundar", type: "special" },
  { name: "Svenska Bassetklubben", type: "special" },
  { name: "Svenska Bergs- och Herdehundsklubben", type: "special" },
  { name: "Svenska Brukshundklubben", type: "special" },
  { name: "Svenska Dvärghundsklubben", type: "special" },
  { name: "Svenska Gårds- och Vallhundsklubben", type: "special" },
  { name: "Svenska Polarhundklubben", type: "special" },
  { name: "Svenska Pudelklubben", type: "special" },
  { name: "Svenska Schnauzer-Pinscherklubben", type: "special" },
  { name: "Svenska Schweisshundklubben", type: "special" },
  { name: "Svenska Sennenhundklubben", type: "special" },
  { name: "Svenska Spaniel- och Retrieverklubben", type: "special" },
  { name: "Svenska Specialklubben för Drivande Vildsvinshundar", type: "special" },
  { name: "Svenska Spets- och Urhundklubben", type: "special" },
  { name: "Svenska Stövarklubben", type: "special" },
  { name: "Svenska Taxklubben", type: "special" },
  { name: "Svenska Terrierklubben", type: "special" },
  { name: "Svenska Vinthundklubben", type: "special" },
  { name: "Svenska Vorstehklubben", type: "special" },
  { name: "Svenska Älghundklubben", type: "special" },
  { name: "Svensk Specialklubb för Tibetanska Raser", type: "special" },
  { name: "Klubben för Gårds- och Boskapsvaktare", type: "ras" },
  { name: "Svenska Laikaklubben", type: "ras" },
  { name: "Urcanis – Svenska Urhundklubben", type: "ras" },
  { name: "Svenska Luzernerringen", type: "ras" },
  { name: "Chihuahuacirkeln", type: "ras" },
  { name: "Svenska Finskstövarföreningen", type: "ras" },
  { name: "Svenska Hamiltonstövarföreningen", type: "ras" },
  { name: "Svenska Irländsk Setterklubben", type: "ras" },
  { name: "Mopsorden", type: "ras" },
  { name: "Svenska Schillerstövarföreningen", type: "ras" },
  { name: "Svenska Smålandsstövareföreningen", type: "ras" },
  { name: "Svenska Klubben för Ungerska Rashundar", type: "ras" },
  { name: "Svenska Bostonterrierklubben", type: "ras" }
]);

window.LOGKINDS = [
  { id: "protest", name: "Protest", rep: "Del I a–c" },
  { id: "klagomal", name: "Skäligt klagomål", rep: "Del I d" },
  { id: "domare", name: "Händelse – domare", rep: "Del II" },
  { id: "beteende", name: "Oacceptabelt beteende", rep: "Del III" },
  { id: "varmbil", name: "Hund förvarad olämpligt", rep: "Del III" },
  { id: "avvisad", name: "Person avvisad", rep: "Del III" },
  { id: "id", name: "ID-kontroll", rep: "Del III" },
  { id: "vaccin", name: "Vaccinationskontroll", rep: "Övrigt" },
  { id: "sjukvard", name: "Sjukvård/olycka", rep: "Del III" },
  { id: "ovrigt", name: "Övrigt", rep: "Del III" }
];

/* Snabbmeddelanden under dagen. */
window.QUICK = [
  "Behöver fler rosetter i ring ",
  "Behöver fika/dricka i ring ",
  "Trimbord behövs i ring ",
  "Hund i varm bil på parkeringen, reg.nr ",
  "Domarändring: ",
  "Ring klar för dagen: ",
  "Uppsamling börjar för "
];

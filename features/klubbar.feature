# language: sv
Egenskap: Välj arrangerande klubb från en lista
  För att slippa skriva klubbens namn (och skriva fel)
  vill arrangören välja klubben ur en lista med SKK:s länsklubbar
  och klubbar som redan använts i appen.

  Scenario: Länsklubbarna finns i listan
    Så ska klubblistan innehålla "Skånska Kennelklubben"
    Och ska klubblistan innehålla 24 länsklubbar

  Scenario: Felaktig stavning rättas till klubbens riktiga namn
    När arrangören skriver klubben "  skånska kennelklubben "
    Så ska klubben sparas som "Skånska Kennelklubben"
    Och ska typen av arrangör bli "lans"

  Scenario: Okänd klubb får skrivas fritt
    När arrangören skriver klubben "Svenska Taxklubben Södra"
    Så ska klubben sparas som "Svenska Taxklubben Södra"
    Och ska typen av arrangör inte ändras

  Scenario: Klubbar från tidigare arrangemang föreslås
    Givet att ett tidigare arrangemang hade klubben "SBK Lokalklubb Testby" som "ras"
    Så ska klubblistan innehålla "SBK Lokalklubb Testby"
    När arrangören skriver klubben "sbk lokalklubb testby"
    Så ska klubben sparas som "SBK Lokalklubb Testby"
    Och ska typen av arrangör bli "ras"

  Scenario: Specialklubbar finns i listan och sätter rätt typ
    Så ska klubblistan innehålla "Svenska Terrierklubben"
    När arrangören skriver klubben "svenska terrierklubben"
    Så ska typen av arrangör bli "special"

  Scenario: Rasklubbar finns i listan och sätter rätt typ
    När arrangören skriver klubben "Svenska Bostonterrierklubben"
    Så ska typen av arrangör bli "ras"

  Scenario: Lokala brukshundklubbar finns i listan
    Så ska klubblistan innehålla "Alingsås Brukshundklubb"
    När arrangören skriver klubben "ale brukshundklubb"
    Så ska klubben sparas som "Ale Brukshundklubb"
    Och ska typen av arrangör bli "ras"

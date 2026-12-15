# language: sv
Egenskap: Rollchecklistor före, under och efter
  För att varje funktionär ska veta vad som ska göras
  vill klubben ha checklistor per roll som räknas från utställningsdagen
  och bara visar det som gäller för klubbens typ av arrangemang.

  Bakgrund:
    Givet ett arrangemang den "2027-06-12" för en "lans" med 500 anmälda hundar utomhus

  Scenario: Länsklubb ser länsklubbskrav men inte specialklubbskrav
    Så ska uppgiften "kom-0" gälla
    Och ska uppgiften "ord-0" gälla
    Men ska uppgiften "ord-1" inte gälla

  Scenario: Specialklubb ser inte länsklubbskrav
    Givet att arrangemanget är en "special"
    Så ska uppgiften "ord-1" gälla
    Men ska uppgiften "ord-0" inte gälla

  Scenario: Veterinär behövs bara vid 400 anmälda hundar eller fler
    Givet att arrangemanget har 300 anmälda hundar
    Så ska uppgiften "ins-0" inte gälla

  Scenario: Inomhusuppgifter visas bara inomhus
    Så ska uppgiften "ord-12" inte gälla
    Givet att arrangemanget är inomhus
    Så ska uppgiften "ord-12" gälla

  Scenario: Förfallodatum räknas från utställningsdagen
    Så ska uppgiften "adm-9" förfalla "2027-06-05"
    Och ska uppgiften "adm-14" förfalla "2027-07-03"

  Scenario: En uppgift markerad som ej aktuell räknas inte
    Givet att uppgiften "kom-0" är markerad som ej aktuell
    Så ska uppgiften "kom-0" inte ingå bland aktiva uppgifter

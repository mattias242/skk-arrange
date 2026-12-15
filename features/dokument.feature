# language: sv
Egenskap: Dokumentation till organisationer efter arrangemanget
  För att rapportera till SKK, specialklubb och andra
  vill klubben hämta ut färdiga underlag från checklistor och händelselogg.

  Bakgrund:
    Givet ett arrangemang den "2027-06-12" för en "lans" med 500 anmälda hundar utomhus

  Scenario: En protest hamnar under Del I i bestyrelserapporten
    Givet att händelseloggen har en "protest" med texten "Protest mot placering i ring 3"
    Så ska dokumentet "bestyrelse" innehålla "Protest mot placering i ring 3" under rubriken "Del I Protester"

  Scenario: Utan händelser anges Nej-rutan
    Så ska dokumentet "bestyrelse" innehålla "Inga noteringar" under rubriken "Del II"

  Scenario: Länsklubb skickar bestyrelserapporten till SKK
    Så ska dokumentet "bestyrelse" innehålla "SKK:s tävlingsavdelning"

  Scenario: Specialklubb skickar bestyrelserapporten till specialklubben
    Givet att arrangemanget är en "special"
    Så ska dokumentet "bestyrelse" innehålla "specialklubben"

  Scenario: Hundsport-underlag finns bara för länsklubbar
    Så ska dokumentet "hundsport" finnas
    Givet att arrangemanget är en "special"
    Så ska dokumentet "hundsport" inte finnas

  Scenario: Handlingresultat finns bara om junior handling arrangeras
    Så ska dokumentet "shu" inte finnas

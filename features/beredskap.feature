# language: sv
Egenskap: Beredskapsöversikt
  För att se hur redo klubben är för ett arrangemang
  vill utställningsledningen ha en sida som summerar alla checklistor.

  Bakgrund:
    Givet ett arrangemang den "2027-06-12" för en "lans" med 500 anmälda hundar utomhus

  Scenario: Beredskapen är andelen klara uppgifter före utställningen
    Givet att alla före-uppgifter för rollen "kom" är klara
    Och att dagens datum är "2027-05-01"
    Så ska beredskapen för rollen "kom" före utställningen vara 100 procent
    Och ska den totala beredskapen före utställningen vara mellan 1 och 99 procent

  Scenario: Försenade uppgifter listas
    Givet att dagens datum är "2027-06-10"
    Så ska uppgiften "adm-9" vara försenad
    Och ska uppgiften "kom-16" inte vara försenad

  Scenario: Klara uppgifter är aldrig försenade
    Givet att uppgiften "adm-9" är klar
    Och att dagens datum är "2027-06-10"
    Så ska uppgiften "adm-9" inte vara försenad

  Scenario: Antal dagar kvar
    Givet att dagens datum är "2027-06-02"
    Så ska det vara 10 dagar kvar till utställningen

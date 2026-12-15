# language: sv
Egenskap: Anpassa roller efter klubbens arrangemang
  För att listorna bara ska visa det vi faktiskt gör
  vill klubben kunna välja bort roller den inte behöver
  och låta en person ha flera roller.

  Bakgrund:
    Givet ett arrangemang den "2027-06-12" för en "lans" med 500 anmälda hundar utomhus

  Scenario: Bortvald roll försvinner ur checklistor och beredskap
    Givet att arrangemanget inte använder rollen "fika"
    Så ska uppgiften "fika-0" inte gälla
    Och ska rollen "fika" inte finnas med i beredskapen
    Och ska rollen "fika" inte gå att välja

  Scenario: Roller som används finns kvar
    Givet att arrangemanget inte använder rollen "fika"
    Så ska uppgiften "kom-0" gälla
    Och ska rollen "kom" finnas med i beredskapen

  Scenario: En person med flera roller får meddelanden till alla sina roller
    Givet att jag är "Anna" med rollerna "kom,sek"
    När "Kalle" med rollen "ord" skickar "Till kommissarien" till "kom"
    Och "Kalle" med rollen "ord" skickar "Till sekreteraren" till "sek"
    Och "Kalle" med rollen "ord" skickar "Till parkeringen" till "park"
    Så ska jag se meddelandet "Till kommissarien"
    Och ska jag se meddelandet "Till sekreteraren"
    Men ska jag inte se meddelandet "Till parkeringen"

  Scenario: Äldre profil med en roll fungerar som förut
    Givet att jag är "Bo" med rollen "ordo"
    Så ska mina roller vara "ordo"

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

  Scenario: Stort länsklubbsarrangemang föreslår alla roller utom handling när det saknas
    Så ska rollförslaget innehålla "spons,fin,park,info,kom,bes"
    Men ska rollförslaget inte innehålla "hand"

  Scenario: Junior handling föreslår handlingrollen
    Givet att arrangemanget har junior handling
    Så ska rollförslaget innehålla "hand"

  Scenario: Litet inomhusarrangemang hos en rasklubb föreslår färre roller
    Givet att arrangemanget är en "mindre"
    Och att arrangemanget har 60 anmälda hundar
    Och att arrangemanget är inomhus
    Så ska rollförslaget innehålla "kom,bes,adm,rs,ins"
    Men ska rollförslaget inte innehålla "spons,fin,park,info,hand"

  Scenario: Förslaget gör om bortvalda roller utifrån arrangemanget
    Givet att arrangemanget är en "mindre"
    Och att arrangemanget har 60 anmälda hundar
    När klubben använder rollförslaget
    Så ska uppgiften "spons-0" inte gälla
    Och ska uppgiften "kom-0" gälla

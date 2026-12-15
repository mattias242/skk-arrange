# language: sv
Egenskap: Meddelanden mellan funktionärer under arrangemanget
  För att kunna samordna under dagen
  vill funktionärer skicka meddelanden till alla eller till en viss roll.

  Bakgrund:
    Givet att jag är "Anna" med rollen "ordo"

  Scenario: Meddelande till alla syns för alla
    När "Kalle" med rollen "kom" skickar "Lunch kl 13" till "all"
    Så ska jag se meddelandet "Lunch kl 13"

  Scenario: Meddelande till min roll syns för mig
    När "Kalle" med rollen "kom" skickar "Rosetter till ring 4" till "ordo"
    Så ska jag se meddelandet "Rosetter till ring 4"

  Scenario: Meddelande till en annan roll syns inte för mig
    När "Kalle" med rollen "kom" skickar "Öppna insläppet" till "ins"
    Så ska jag inte se meddelandet "Öppna insläppet"

  Scenario: Olästa meddelanden räknas
    När "Kalle" med rollen "kom" skickar "Ett" till "all"
    Och "Kalle" med rollen "kom" skickar "Två" till "ordo"
    Och "Kalle" med rollen "kom" skickar "Tre" till "park"
    Så ska jag ha 2 olästa meddelanden

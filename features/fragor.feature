# language: sv
Egenskap: Ja/Nej-frågor i meddelanden
  För att snabbt få besked under arrangemanget
  vill en funktionär kunna skicka en Ja/Nej-fråga till alla eller till en roll
  och se hur många av dem som fick frågan som har svarat.

  Bakgrund:
    Givet att funktionärerna i arrangemanget är:
      | namn  | roller   |
      | Kalle | kom      |
      | Anna  | ordo     |
      | Bo    | ordo,rs  |
      | Cia   | ordo     |
      | Dan   | park     |
    Och att "Kalle" frågar "Har ni fått lunch?" till "ordo"

  Scenario: Alla med rollen räknas som mottagare
    Så ska frågan ha 3 mottagare
    Och ska 3 inte ha svarat

  Scenario: Svar räknas per svarsalternativ
    När "Anna" svarar "ja"
    Och "Bo" svarar "nej"
    Så ska frågan ha 1 ja och 1 nej
    Och ska 1 inte ha svarat
    Och ska "Cia" stå bland dem som inte svarat

  Scenario: Den som ändrar sig räknas bara en gång
    När "Anna" svarar "ja"
    Och "Anna" svarar "nej"
    Så ska frågan ha 0 ja och 1 nej

  Scenario: Fråga till alla räknas mot alla utom avsändaren
    Givet att "Kalle" frågar "Är alla på plats?" till "all"
    Så ska frågan ha 4 mottagare

  Scenario: Svar från någon som inte fick frågan räknas inte
    När "Dan" svarar "ja"
    Så ska frågan ha 0 ja och 0 nej

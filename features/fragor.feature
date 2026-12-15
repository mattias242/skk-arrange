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

  Scenario: Frågan blir klar när alla mottagare har svarat
    När "Anna" svarar "ja"
    Och "Bo" svarar "nej"
    Så ska frågan inte vara klar
    När "Cia" svarar "ja"
    Så ska frågan vara klar

  Scenario: En klar fråga är låst
    När "Anna" svarar "ja"
    Och "Bo" svarar "nej"
    Och "Cia" svarar "ja"
    Och frågan låses
    Och "Anna" svarar "nej"
    Så ska frågan ha 2 ja och 1 nej

  Scenario: En låst fråga påverkas inte av nya funktionärer
    När "Anna" svarar "ja"
    Och "Bo" svarar "ja"
    Och "Cia" svarar "ja"
    Och frågan låses
    Och "Eva" med rollen "ordo" går med i arrangemanget
    Så ska frågan vara klar
    Och ska 0 inte ha svarat

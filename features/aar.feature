# language: sv
Egenskap: AAR – individuell reflektion som blir en gemensam rapport
  För att lära till nästa år
  vill klubben att varje funktionär gör en enkel reflektion
  som summeras till en gemensam rapport.

  Bakgrund:
    Givet ett arrangemang den "2027-06-12" för en "lans" med 500 anmälda hundar utomhus

  Scenario: Reflektioner summeras med snittbetyg
    Givet att "kom" har lämnat betyg 4 med förbättringen "Fler parkeringsvakter"
    Och att "rs" har lämnat betyg 2 med förbättringen "Fikat kom sent"
    Så ska den gemensamma rapporten ha 2 svar och snittbetyget 3.0
    Och ska dokumentet "aar" innehålla "Fler parkeringsvakter"
    Och ska dokumentet "aar" innehålla "Fikat kom sent"

  Scenario: Utan reflektioner säger rapporten det
    Så ska dokumentet "aar" innehålla "Inga reflektioner"

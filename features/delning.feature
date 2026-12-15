# language: sv
Egenskap: Dela arrangemanget utan claude.ai
  För att alla funktionärer ska kunna använda sin egen mobil
  utan claude.ai-konto
  vill klubben ha ett eget klubbrum på en egen server
  som man går med i via en inbjudningslänk.

  Scenario: Ett nytt klubbrum får en hemlig nyckel
    När någon skapar ett klubbrum
    Så ska klubbrummet få en nyckel med minst 16 tecken

  Scenario: Utan rätt nyckel får man inte läsa
    Givet ett klubbrum
    När någon synkar med nyckeln "fel-nyckel-123456"
    Så ska servern svara 401

  Scenario: Det en funktionär sparar syns hos en annan
    Givet ett klubbrum
    När funktionär A sparar "events" "e1" med namnet "Vårutställningen"
    Och funktionär B synkar
    Så ska B se "events" "e1" med namnet "Vårutställningen"

  Scenario: Bara ändringar sedan senaste synk skickas
    Givet ett klubbrum
    Och funktionär A sparar "events" "e1" med namnet "Vårutställningen"
    Och funktionär B synkar
    När funktionär A sparar "events" "e2" med namnet "Höstutställningen"
    Och funktionär B synkar igen
    Så ska B ha fått 1 ändring

  Scenario: Borttaget syns som borttaget
    Givet ett klubbrum
    Och funktionär A sparar "events/e1/msgs" "m1" med namnet "Hej"
    När funktionär A tar bort "events/e1/msgs" "m1"
    Och funktionär B synkar
    Så ska B se att "events/e1/msgs" "m1" är borttagen

  Scenario: Klubbrummen är åtskilda
    Givet ett klubbrum
    Och funktionär A sparar "events" "e1" med namnet "Vårutställningen"
    När någon i ett annat klubbrum synkar
    Så ska den inte se "events" "e1"

  Scenario: Ogiltiga sökvägar nekas
    Givet ett klubbrum
    När funktionär A sparar "../hack" "x" med namnet "x"
    Så ska servern svara 400

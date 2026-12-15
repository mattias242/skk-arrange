# language: sv
Egenskap: Olika typer av arrangemang
  För att klubben ska kunna använda appen även för andra arrangemang än utställningar
  vill arrangören välja typ av arrangemang
  och få roller och checklistor enligt de officiella anvisningarna för just den typen.

  Scenario: Utställning är standard
    Givet ett arrangemang den "2027-06-12" för en "lans" med 500 anmälda hundar utomhus
    Så ska uppgiften "kom-0" gälla
    Och ska typen av arrangemang vara "utst"

  Scenario: Rallylydnad har egna roller och uppgifter
    Givet ett arrangemang av typen "rally" den "2027-05-08"
    Så ska rollförslaget innehålla "rtl,rsek,rdom,rskr,rinr"
    Men ska rollförslaget inte innehålla "kom,bes,ord"
    Och ska uppgiften "rsek-0" gälla
    Men ska uppgiften "kom-0" inte gälla

  Scenario: Rallylydnad: PM och startlistor senast två veckor före
    Givet ett arrangemang av typen "rally" den "2027-05-08"
    Så ska det finnas en uppgift för rollen "rsek" som nämner "två veckor" och förfaller "2027-04-24"

  Scenario: Apporteringsprov (B-prov) har provledare och kommissarie
    Givet ett arrangemang av typen "bprov" den "2027-09-04"
    Så ska rollförslaget innehålla "bpl,bkom,bdom,bsky,bapp"
    Och ska det finnas en uppgift för rollen "bpl" som nämner "tre vardagar"

  Scenario: Working test har stationer
    Givet ett arrangemang av typen "wt" den "2027-08-21"
    Så ska rollförslaget innehålla "wtl,wkom,wdom,wsky"
    Och ska det finnas en uppgift för rollen "wtl" som nämner "fem stationer"

  Scenario: Utställningsdokument visas bara för utställningar
    Givet ett arrangemang av typen "wt" den "2027-08-21"
    Så ska dokumentet "bestyrelse" inte finnas
    Men ska dokumentet "styrelse" finnas
    Och ska dokumentet "aar" finnas

  Scenario: Varje typ har en källa
    Så ska alla typer av arrangemang ha en källa
    Och ska alla uppgifter för andra typer än utställning länka till en källa

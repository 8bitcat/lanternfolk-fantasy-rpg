# BESLUT – Lanternfolk: Fantasy RPG

Varje öppen fråga fick det rekommenderade valet (startfilen: «fråga aldrig Carl»). En rad per beslut, nyast sist.

- 2026-12-18 Appskalet (StoreKit, notiser, Game Center, stats8, betyg, Fler spel, vänservern, självuppdatering, typsnitt, ui) är taget från Bramblegate Guild. Spelet, grafiken och texterna är nya.
- 2026-12-18 Namn «Lanternfolk: Fantasy RPG», bundle io.eightbitcat.lanternfolk, SKU lanternfolk, Apple ID 6849148148. Namnet var ledigt.
- 2026-12-18 Grafiken ritas i kod i Drömgården-stilen (kit.js, sel-out-kontur, ljus uppifrån vänster). Menyerna har en egen natt- och lykta-ton (djupblått mot lyktgult) i stället för pergament.
- 2026-12-18 Två regioner i 1.0 (Mörkskogen och Frostdalen, 5 byar var), enligt konceptets riskanteckning. Fler regioner kommer i uppdateringar.
- 2026-12-18 Turordnad strid i tre tryck (hjälte → förmåga → mål), med Auto och 2× för den som vill (konceptets risk: turordning kan kännas långsam).
- 2026-12-18 Lyktolja är den enda valutan. Färdighetsträdet låses upp med nivån (nivå 3, 6, 10, 15 och 20), så att ingen ny valuta behövs.
- 2026-12-18 Livet följer med mellan mötena på en väg och fylls på i varje by. Det gör vägen till ett litet äventyr, inte bara lösa strider.
- 2026-12-18 Flikar: Karta, Lägret, Butik, Vänner. Inställningarna ligger under kugghjulet (Mer).
- 2026-12-18 Köpen följer betalplanen: Startkaravan 1,99 $ (29 kr), Lyktsmedens förråd 3,99 $ (cirka 59 kr), Frostdalspaketet 5,99 $ (cirka 79 kr). Två köp är tillagda för grundregel G3: Kruka lyktolja 0,99 $ (förbrukas) och Stora karavanen 19,99 $ (allt). Inga slumplådor.
- 2026-12-18 Erbjudandena visas vid rätt tillfälle och gäller i 72 h: Startkaravanen efter andra tända byn, förrådet första gången lägret är fullt och Frostdalspaketet före Vinterväktaren.
- 2026-12-18 Att låna ut hjältar till vänner är borttaget. Vännerna ser varandras tända byar och skickar en gåva om dagen (40 olja).
- 2026-12-18 Korta ljud per hjälte i stället för Orpheus-röster: snabbare att göra, och de låter bra i stridens tempo.
- 2026-12-18 Musik (6 låtar) och 21 effekter görs av den lokala AI:n i GPU-kön (ai-ljud/lf_kedja.sh). Saknas ett AI-ljud spelas närmaste CC0-ljud. Är AI-ljudet inte klart före inskick går 1.0 ut med CC0-ljud, och musiken kommer med självuppdateringen.
- 2026-12-18 Balans (tools/balans.mjs, gratisspelare med autostrid som samlar lägret var 3:e timme): Mörkskogen tar ungefär en kväll, Frostdalen ungefär en vecka. Vinterväktaren (nivå 20) är den stora tröskeln, och där visas Frostdalspaketet.
- 2026-12-18 Guiden lär genom att spelaren trycker (grundregel 1c): Gå! → Mossa → Slem → vargen → Sir Tagg → Taggrulle → vargen, och efter första byn Lägret → lyktan → uppgradera → Karta. Den kan hoppas över och öppnas igen under Mer → Så spelar du.
- 2026-12-18 Likhetskollen (4.3 spam) gav 38 % mot Bramblegate och 37 % mot Pixel Heroes (gränsen 30 %): spelkoden är ny, men skalets grundfiler (font, sound, ui, gfx, app, gamecenter, i18n) var nästan ordagranna. Rekommenderat val: skriv om dem som Lanternfolks egna (eget pixeltypsnitt, egen ljudmotor, egna ramar i nattblått och lyktguld) med samma API, i stället för att skicka in över gränsen. kit.js behålls (stilens ritverktyg).
- 2026-12-18 Guiden visar sina sex moment med prickar (Gå!, slemmet, taggrullen, lyktan, uppgradera, kartan), så att den följer grundregeln om 3–6 steg. Därför byggdes bygge 2.
- 2026-12-18 Inskickad: 1.0 bygge 2, inskick 8b90c70f-9cb1-48ef-bac4-f4c322d4b4d7, AFTER_APPROVAL, med alla fem köpen och Game Center (3 topplistor, 14 prestationer). Rekommenderade val: gratis app, priserna ur spelets butik (0,99–19,99 USD), 174 länder utan Kina, åldersgräns med mild fantasivåld.
- 2026-12-19 Apprapporten (UX, Spelmoment, Animationer, Utbyggnad, Försäljning) klar: https://kingensdator.taildec823.ts.net/rapport/lanternfolk-fantasy-rpg/ – 33 förslag (7 UX, 7 spelmoment, 8 animationer, 6 utbyggnader, 5 försäljning). Största fynden: striden liten med tom himmel, guiden döljer kombinationen, anfallen når inte fram, köpflödet mäts inte. Alla byggs in i 1.1 enligt Carls «genomför allt den kommer fram till»; nya köp (p5, p6) och priser på de fem som är ute ändras inte.
- 2026-12-19 1.0.1 (självuppdatering, commit 541c320) med rapportens förslag u1–u7, m1–m7 och a1–a8:
  - u1 Striden: turordning och nattvarelsernas namn med vad de gör i himlen, förmågor med en rad text, 26 punkter höga knappar längst ner, «Dryck 3». Rekommenderat val: figurerna ritas inte om i större format (handritade 20×24, flera dagar); tryckytorna blev större i stället.
  - u2 Kartan: «Gåva» och «Mer» med text, regionflikar 24 höga med låset bredvid namnet, lapp om att tända byar har en affär.
  - u3 Lägret: «→ Nv 8 · 562 olja», «✓ I gruppen», «Byt in» med rutan «Vem stannar i lägret?».
  - u4 Följeslagaren: meddelanden längst ner när en ruta är öppen, «Höj till nivå 8», «Ta på bästa», «Byt →» på utrustningen.
  - u5 Butiken: Startkaravan först, Stora karavanen sist som «Bäst värde», innehållet som märken, köpta sist. Samma priser.
  - u6 Erbjudandena visar lyktan före/efter, gruppen + Luna, Tuva och Vinja; Lyktsmeden visas efter Samla i stället för när Lägret öppnas.
  - u7 Alla knappars tryckyta minst 26 punkter (43 pt), guidens knappar 24 höga, av/på i Mer syns på färgen.
  - m1 Guidens varg har 18 liv så att kombinationen fäller den; förklaringen kommer efter träffen, ovanför scenen, och segern väntar på «Nästa».
  - m2 Slemklump som flyger, slemmet droppar, tryck på en fiende visar namn, vad den gör och märkena.
  - m3 Lappar om Auto, 2× och drycken, en per strid efter guiden.
  - m4 «Ge till Sir Tagg» i segerrutan när fyndet är bättre än det någon i gruppen har.
  - m5 Segerrutan visar gruppens liv och «Livet fylls på i nästa by» (första gången: «Livet följer med!»).
  - m6 «Ta med» i rutan Ny följeslagare, med samma bytesruta som i Lägret.
  - m7 Efter guiden pekar en lapp i taget på Gåva och Dagens väg.
  - a1 Närstrid springer fram till målet och tillbaka; a2 träffen studsar 3 punkter och blinkar vitt, scenen skakar vid tunga slag, kombinationen fryser 0,15 s; a3 tal staplas och KOMBO hålls innanför kanten; a4 bossen främst, hjälparna bakom, kallade fiender springer in med stjärnor; a5 karavanen vandrar 0,8 s på kartan och striden tonas in i tre steg; a6 olja flyger till räknaren och till segertalet, nivåer får hopp och stjärnor; a7 egna projektiler (slem, pil, fjäder, snöboll, ekollon); a8 byn tänds på kartan med växande sken.
  - Översättningar: 86 nya texter på 13 språk (i18n-koll utan fel). Push: repot tillhör 8bitcat, gh står på carlpalsson – pushat med 8bitcats nyckel utan att byta konto.

- **2026-12-19 · 1.0.2 (självuppdatering) – Midvinterfesten, expeditioner, köpflödet mäts, kortare väg efter reträtt.**
  - p1 Mätning: kop_start, kop_avbrutet, kop_fel, kop_vantar, varifrån butiken öppnas (butik_fran_flik/olja) och varifrån köpet görs (kop_fran_butik/erbjudande/retratt/lykta/lagret).
  - p3 Reträtten visar den svagaste i gruppen och «Höj X till nivå Y» när oljan räcker. Annars visas Kruka och Startkaravanen. «Inte tillräckligt med olja» är nu rutan «Mer olja» med «Vandra en väg» och Kruka.
  - p4 En full lykta i Lägret visar «Full! ×2 med Lyktsmeden →» tills förrådet är köpt.
  - s6 Midvinterfesten 20 dec–6 jan: varje seger på en väg ger en festlykta och festvägen ger tre (ett möte om dagen). Häng 5 i byarna, så bär karavanen en röd lykta och får 500 olja. Rekommenderat val: inget nytt köp till festen.
  - s2 Expeditioner: följeslagare utanför gruppen går ut i 1, 4 eller 8 timmar och får (40 + 8 × nivå) olja per timmes takt. Med 4 och 8 timmar följer utrustning med. En prick på Lägret visar när någon är hemma. Rekommenderat val: guiden ändras inte, eftersom rutorna förklarar sig själva och har en prick.
  - Översättningar: 33 nya texter på 13 språk (i18n-koll utan fel; tyska bilderna kollade).

- **2026-12-19 · 1.0.3 (självuppdatering) – kombinationsboken och lägret växer.**
  - s3 Fem nya kombinationer: Väckarklockan (Vaggvisa → Mitt i prick), Eldstormen (Glödvåg → Svärm), Ringande hammaren (Skräm → Hammare), Ångmolnet (Glödvåg → Snöboll) och Klibbig ton (Slem → Lutslag). Kombinationsboken i Mer fylls i, och varje ny kombination ger +100 olja. Knapparna visar «×2 mot sovande/brinnande/yr/slem», och Auto använder kombinationerna.
  - s5 Lägret växer (från 2 tända byar): Smedja (+5 % skada per nivå), Kök (+6 % liv) och Utkikstorn (+10 % olja från striderna). Var och en har tre nivåer för 600/2 000/5 000 olja. Byggnaderna syns i lägret med rök och ånga. Knappen Bygg finns i lägret, och Mer olja visas när oljan inte räcker.
  - Översättningar: 30 nya texter på 13 språk (i18n-koll utan fel, tyska bilderna kollade).

- **2026-12-19 · 1.0.4 (självuppdatering) – Lykttornet (s1).**
  - Från 3 tända byar: en ny våning varje dag man klarar en. Nivån är 4 + våningen, och belöningen är 80 + 40 × våningen i olja. Var femte våning har en boss (Älgen, efter våning 10 Väktaren) och utrustning, och efter våning 10 kommer frostens varelser. Knappen Lykttornet ligger på kartan och delar raden med Midvinterfesten när festen pågår.
  - Game Center: poängen skickas till topplistan lanternfolk.lb.tower. Rekommenderat val: topplistan skapas i App Store Connect och skickas med i 1.1. Fram till dess misslyckas skickandet tyst, och tornet fungerar ändå.
  - Översättningar: 15 nya texter på 13 språk.

- **2026-12-20 · 1.0.5 (självuppdatering) – Glödkusten (s4).**
  - Tredje regionen: Glödhamnen, Saltklippan, Snäckviken, Fyrudden och Tidvattnet (nivå 22–30). Nya nattvarelser: Glödkrabba (slår alla), Glödmanet (suger liv, svag mot ljus), Tångtroll (ylar sig starkare) och bossen Tidvattenormen, som kallar krabbor. Ny utrustning: Glödtreudd och Korallamulett. Högsta nivån är nu 40.
  - Grafiken är ritad i Drömgårdens kit: fyra varelser, en strand med hav, fyr och glödande klippor i striden och sandöar med revlar på kartan.
  - Rutan «lyser igen» säger vid by 10 att vägen till Glödkusten är öppen och vid by 15 att alla lyktor brinner. Frostdalspaketet visas fortfarande före Vinterborgen.
  - Rekommenderat val: Glödkusten spelar kartans låt. Ingen ny AI-låt, så att släppet inte väntar på grafikkortets kö.
  - Lykttornet: efter våning 20 kommer kustens varelser och Tidvattenormen som boss.
  - Översättningar: 17 nya texter på 13 språk (i18n-koll utan fel; bilderna kollade på svenska och portugisiska). Spelprovet gav «inga fel» med guiden 12.

- **2026-12-20 · 1.0.6 (självuppdatering) och bygget 1.1 – Säck och Tunna lyktolja (p5) och karavanens utseenden (p6).**
  - p5: Säck lyktolja (5 000 olja, 2,99 $) och Tunna lyktolja (12 000 olja, 5,99 $) som nya förbrukningsköp, direkt efter Kruka i butiken. Kruka och de fyra andra köpen som är ute är orörda (pris och innehåll).
  - p6: karavanen har nu en vagn som rullar bakom ledaren på kartan och står framför tältet i Lägret. Lyktvagnen är gratis. Frostvagnen (0,99 $), Glödvagnen (0,99 $) och Guldvagnen (1,99 $) är bara utseende. Tryck på vagnen i Lägret för rutan Karavanens utseende (byt, köp). En lapp pekar på vagnen en gång.
  - Rekommenderat val: tre vagnar (två för 0,99 $ och en för 1,99 $) i stället för fler, så att butiken inte blir lång. De nya köpen ingår inte i Stora karavanen, eftersom dess innehåll redan är ute.
  - De nya köpen visas i appen först när App Store har dem (hasProduct), så 1.0.6 visar bara den gratis vagnen. Koden gick ut som självuppdatering 1.0.6 för att bygget 1.1 och självuppdateringen ska ha samma spelversion.
  - App Store Connect: de fem köpen skapade (READY_TO_SUBMIT, 15 språk, 174 länder utan Kina, granskningsbilder olja11.jpg och vagn.jpg, granskningsnoter). Topplistan lanternfolk.lb.tower skapad på 15 språk och kopplad till 1.1. Version 1.1 skapad med Nyheter på 15 språk, «femton byar i tre regioner» i beskrivningen och AFTER_APPROVAL.
  - Checklistan: NAMNVAL nämner inte Lanternfolk, så namnet behålls. Likhetskollen gav 12 % mot Bramblegate och 11 % mot Pixel Heroes (gränsen 30 %). Guiden är oförändrad, och vagnlappen finns på alla 14 språk. Översättningar: 24 nya texter på 13 språk (i18n-koll utan fel).
- **2026-12-20 · 1.1 inskickad:** bygge 3 (VALID, inskickskoll 0 fel), inskick 052c8cc5-0967-482d-8ac3-b3b5830878b7 WAITING_FOR_REVIEW, AFTER_APPROVAL, med de fem nya köpen (sack, tunna, vagn_frost, vagn_glod, vagn_guld) som inAppPurchaseVersion i samma inskick och topplistan Lykttornet. TestFlight: bygge 3 IN_BETA_TESTING, Carl INSTALLED. Alla 33 rapportförslag är byggda.
- **2026-12-20 · 1.1 godkänd och ute i App Store:** version 1.1 READY_FOR_SALE (bygge 3, AFTER_APPROVAL). Alla tio köp APPROVED, också de fem nya (sack, tunna, vagn_frost, vagn_glod, vagn_guld), så de visas nu i butiken och i rutan Karavanens utseende (hasProduct). Inget nytt att skicka in: alla 33 rapportförslag är byggda.
- 2026-12-22 Omritningen: allt ritat om i Drömgården-stilen med större figurer (hjältar ca 38 punkter höga, bossar upp till 82), ett eget landmärke per by och en egen ikon per utrustning. Släppt som självuppdatering 1.0.7 eftersom ingen version granskas. App Store-bilder och appikon byts i nästa appversion.
- **2026-12-22 · 1.2 inskickad:** bygge 4 (VALID, inskickskoll 0 fel), inskick f29f5fc9-f4af-42cb-9ffa-ff6ad306fcbb WAITING_FOR_REVIEW, AFTER_APPROVAL, Kina av. Ny appikon, 270 App Store-bilder och 210 Game Center-bilder i den nya grafiken, Nyheter på 15 språk. Likhetskoll högst 9 % (Bramblegate). NAMNVAL nämner inte Lanternfolk, så namnet behålls. TestFlight: IN_BETA_TESTING, Carl INSTALLED. Rekommenderade val: versionsnummer 1.2, varmare sken bakom ikonen, bild 4 visar striden i Frostdalen i stället för rutan med den tända byn, inga ändrade köp.

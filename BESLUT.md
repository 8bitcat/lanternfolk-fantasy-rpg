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

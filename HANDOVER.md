# Överlämning – Lanternfolk: Fantasy RPG (18 dec 2026, 16:40)

## Läget nu
- **1.0 bygge 2 är inskickad till App Review** och väntar på Apple (WAITING_FOR_REVIEW).
  - Inskick `8b90c70f-9cb1-48ef-bac4-f4c322d4b4d7`, releaseType AFTER_APPROVAL, så den släpps själv efter godkännande.
  - Med i samma inskick: alla fem köpen (olja, startkaravan, lyktsmed, frostpaket, allt) och Game Center (3 topplistor, 14 prestationer).
- **TestFlight:** byggena 1 och 2 står som IN_BETA_TESTING i gruppen «Intern». Carl stod som **INVITED** 16:05, och inbjudan är skickad igen.
- Inget pågår: ingen vakt, inget jobb i byggkön, inget i grafikkortets kö.

## Klart
- Appen i ASC (Apple ID 6849148148, bundle io.eightbitcat.lanternfolk), App Privacy, DSA, åldersgräns, pris (gratis), 174 länder utan Kina.
- Texter och skärmbilder på 15 språk (iPhone 6,9", 6,5", iPad 13"). Granskningsanteckning finns.
- Köpen har 15 språk, granskningsbild och priser.
- Game Center är kopplat till 1.0, med 210/210 bilder COMPLETE.
- Servern lanternfolk.8bitcat.io (vänner, push) och GitHub Pages (privacy, support, självuppdatering).
- AI-musik (6 låtar) och 21 AI-effekter (gpu-jobb 246).
- Likhetskollen: 15 % mot Bramblegate och 14 % mot Pixel Heroes. Grundfilerna är omskrivna och var 38 % innan.
- Guiden har sex moment med prickar, som spelaren trycker sig igenom. Den kan hoppas över och öppnas igen under Mer.
- Fasen i k-202612132010-3.json är «inskickad». App Store-läget och Carl är meddelade.

## Väntar på
- **Apple (App Review):** tornet väcker sessionen när läget ändras.

## Nästa steg när jag väcks
1. **Godkänd:** inget att göra, den släpps själv. Skicka `klart.mjs --typ slappt` («Lanternfolk 1.0 är ute») och en rad till App Store-läget.
2. **Avslag:**
   - Läs avslaget och lägg till en rad i `D:\GamesProjects\APPLE-FEL.md`.
   - Rätta och bygg nästa bygge via BYGGKO (`ios-linux/bygg.sh lanternfolk 1.0`), sedan `node asc/asc-app.mjs bygge` och `skicka` (skickar om det avslagna inskicket).
   - Ett 4.3-avslag besvaras inte förrän Carl har sett en plan.
3. Kolla att Carl står som ACCEPTED/INSTALLED: `node asc/asc-testflight.mjs --bundle io.eightbitcat.lanternfolk`.

## Öppna frågor
- Ingen har lyssnat på AI-ljudet än. Allt valdes på mätvärden (LUFS). Carl bör lyssna i TestFlight. hop och poof är korta, howl och hoot är starkast.
- Butiksnamnen på de/it/pt/nl skulle kunna stämmas av mot spelets egna översatta namn. Det är valfritt, till 1.1.

## Bevis
- Byggloggar: `shots/bygg-1.0.txt` (bygge 1) och `shots/bygg-1.0-b2.txt` (bygge 2, inskickskoll 0 fel; 401 i uppladdningen men bygget blev VALID).
- Skärmbildsuppladdningen: `shots/asc-bilder.log`. Spelprov: `node tools/spelprov.mjs sv` gav «inga fel», med guiden 12/12.
- Besluten står i `BESLUT.md`. Senaste commits finns i `git log` (motor, ljud, guide och inskick).

# Överlämning – Lanternfolk: Fantasy RPG (19 dec 2026, kväll)

## Läget nu
- **Carl bad mig pausa («pausa lite»).** Inget pågår: ingen vakt, ingen loop, inget i byggkön och inget i grafikkortets kö.
- Uppdraget är att bygga alla 33 förslagen ur rapporten (https://kingensdator.taildec823.ts.net/rapport/lanternfolk-fantasy-rpg/).
  - Tornets mätare står på **30/33 klara**.
  - Mätaren uppdateras med `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport lanternfolk-fantasy-rpg --klar <id>`.
- **Ute som självuppdatering** (GitHub Pages, version.json = 1.0.4, zipens sha kollad efter varje släpp):
  - 1.0.1: u1–u7, m1–m7, a1–a8.
  - 1.0.2: p1 (mätning av köpflödet), p3 (reträtten visar en kort väg), p4 (Lyktsmeden vid full lykta), s6 (Midvinterfesten 20 dec–6 jan) och s2 (expeditioner).
  - 1.0.3: s3 (fem nya kombinationer och kombinationsboken) och s5 (smedja, kök och utkikstorn i lägret).
  - 1.0.4: s1 (Lykttornet, en ny våning om dagen).
- 1.0-inskickets läge hos Apple kollades inte i den här sessionen (App Store-läget följer det).

## Pågående, inte klart: s4 Glödkusten
- **Ligger på grenen `wip/s4-glodkusten`** (commit b36bcb5), inte på master, så att master går att släppa.
- Klart på grenen:
  - Data: 5 byar (11–15, r: 2), krabba, manet, tångtroll och bossen orm (Tidvattenormen), föremålen w5 och c5, MAX_LV 40.
  - Regionkoden gäller nu tre regioner: kartflikarna, vägarna, karavanen, `curRegion()` och mapPage efter en bossby.
  - Frostpaketets erbjudande är låst till `S.lit >= 9`. Förut räknades det från LAST_VILLAGE, som nu blir 15.
- **Kvar att göra:**
  1. Grafik i `js/art.js` i Drömgården-stilen:
     - `FOE_DRAW` och `SIZE` för crab (26×18), jelly (18×22), kelp (24×26) och serpent (46×50).
     - Region 2 i `battleBg`: hav, klippor, sand och glöd.
     - Region 2 i `mapBg`: sandöar på mörkt hav.
  2. Texten i rutan «lyser igen» (`modals.js`, M.lit):
     - by 10 → «vägen till Glödkusten är öppen»,
     - by 15 → «alla lyktor brinner».
     - Nu säger den «Vintern är slut … alla brinner» redan vid by 10.
  3. Kolla musiken för region 2 (`musicFor` i main.js visar 'map').
  4. Provbilder med `tools/v11prov.mjs` (lägg till en scen med `S.lit = 10`) och spelprovet `node tools/spelprov.mjs` (ska ge «inga fel»).
  5. Översätt, merga in på master och släpp 1.0.5:
     - Översättningen: `texter.mjs` → `i18n-merge.mjs saknas` → en underagent skriver `tools/i18n-ny/<språk>.json` → merge → `i18n-koll.mjs`.
     - Släppet: `node tools/slapp.mjs 1.0.5 "Glödkusten"`.
     - Pushen nekas med carlpalsson. Pusha med 8bitcats nyckel utan att byta konto (se BESLUT.md).
  6. Avsluta med framsteg `--klar s4`, `klart.mjs` och en rad i BESLUT.md.

## Väntar efter s4: bygget 1.1
- **p5:** Säck lyktolja 5 000 för 2,99 $ och Tunna 12 000 för 5,99 $, som nya förbrukningsköp.
- **p6:** utseenden för karavanen för 0,99–1,99 $.
- Båda behöver bygget 1.1. Köpen skapas med `asc-iap.mjs` och skickas som inAppPurchaseVersion i samma inskick som 1.1.
- **Game Center:** skapa topplistan `lanternfolk.lb.tower` och koppla den till 1.1.
  - Mall: `D:\GamesProjects\mobilfabriken\app\tools\asc-gamecenter.mjs`.
  - Spelet skickar redan poäng dit (`js/mal.js`).
- **Checklistan före 1.1:**
  - NAMNVAL: Lanternfolk står inte där, så namnet behålls.
  - Likhetskollen ska vara ≤ 30 %.
  - Guiden ska finnas på alla språk.
  - CHN ska vara av, och releaseType AFTER_APPROVAL.
  - Bygg via BYGGKO (`ios-linux/bygg.sh lanternfolk 1.1`) med en vakt var 5:e minut.
  - Kör `asc-testflight.mjs --bundle io.eightbitcat.lanternfolk`: Carl ska stå som ACCEPTED/INSTALLED.
  - Rapportera version, bygge och inskicks-id till App Store-läget och Carl.

## Öppna frågor
- Inga som behöver Carl. Rekommenderade val står i BESLUT.md:
  - inget köp till festen,
  - guiden ändras inte för expeditionerna,
  - figurerna ritas inte om större.

## Bevis
- Varje del har en rad i `BESLUT.md`. Commits och taggarna v1.0.1–v1.0.4 finns i `git log`.
- Provbilder ligger i `prov-v11/` (git ignorerar mappen). De kommer från `node tools/v11prov.mjs <scen>`, och `LANG8=de` ger tyska.
- Spelprovet gav «inga fel» med guiden 12 efter varje del.

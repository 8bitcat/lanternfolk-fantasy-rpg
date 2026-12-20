# Överlämning – Lanternfolk: Fantasy RPG (20 dec 2026, natt)

## Läget nu
- **Alla 33 förslagen ur rapporten är byggda** (tornets mätare står på 33/33).
- Inget pågår: ingen vakt, ingen loop, inget bakgrundsskal, inget i byggkön och inget i grafikkortets kö.
- **Ute som självuppdatering** (GitHub Pages, version.json = 1.0.6, zipens sha kollad):
  - 1.0.1–1.0.4: u1–u7, m1–m7, a1–a8, p1, p3, p4, s1, s2, s3, s5 och s6 (se BESLUT.md).
  - 1.0.5: s4 Glödkusten, den tredje regionen (by 11–15) med Tidvattenormen.
  - 1.0.6: koden för p5 och p6. Den gratis vagnen syns direkt. De nya köpen visas först när App Store har dem (hasProduct).
- **1.1 inskickad 20 dec cirka 00:35:**
  - Bygge 3, inskick 052c8cc5-0967-482d-8ac3-b3b5830878b7, WAITING_FOR_REVIEW, AFTER_APPROVAL.
  - Med i inskicket: fem nya köp (Säck 2,99 $, Tunna 5,99 $, Frostvagnen 0,99 $, Glödvagnen 0,99 $, Guldvagnen 1,99 $) och topplistan lanternfolk.lb.tower.
  - TestFlight: bygge 3 IN_BETA_TESTING, Carl INSTALLED.

## Väntar på
- **Apple:** beslut om 1.1 och de fem köpen. Tornet väcker appen när läget ändras.

## Nästa steg när jag väcks
- **Godkänd (släpps själv, AFTER_APPROVAL):**
  - Kolla med `node asc/asc-iap.mjs lista` att de fem köpen står som APPROVED.
  - Kolla att de visas i butiken och i rutan Karavanens utseende.
  - Skicka en klart-notis (klart.mjs) och skriv en rad i BESLUT.md.
- **Avslag:**
  - Läs D:\GamesProjects\APPLE-FEL.md, rätta och skicka in igen med `node asc/asc-app.mjs skicka`.
  - Ett 4.3-avslag besvaras inte förrän Carl har sett en plan.

## Öppna frågor
- Inga som behöver Carl. De rekommenderade valen står i BESLUT.md:
  - tre vagnar,
  - de nya köpen ingår inte i Stora karavanen,
  - Glödkusten spelar kartans låt.

## Bevis
- BESLUT.md har en rad per del, med inskicks-id och kollarna (likhet 12 % och 11 %, inskickskoll 0 fel, i18n-koll 0 fel).
- Commits och taggarna v1.0.1–v1.0.6 finns i git log.
- Provbilder ligger i prov-v11/ (`node tools/v11prov.mjs kust|vagn`, LANG8=de|pt).
- Granskningsbilderna för köpen ligger i app/store/iap/ (olja11.jpg, vagn.jpg).

## Verktyg
- Spelprov: `node tools/spelprov.mjs`.
- Game Center, bara nya poster: `ENDAST=<id> node asc/asc-gamecenter.mjs skapa`.
- Push: med 8bitcats nyckel utan att byta konto (minnesfilen lanternfolk-push-8bitcat).

# Överlämning – Lanternfolk: Fantasy RPG (20 dec 2026, natt)

## Läget nu
- **Alla 33 förslagen ur rapporten är byggda** (tornets mätare 33/33). Inget pågår: ingen vakt, inget i byggkön.
- **Ute som självuppdatering** (GitHub Pages, version.json = 1.0.6, zipens sha kollad):
  - 1.0.1–1.0.4: se BESLUT.md (u, m, a, p1, p3, p4, s1, s2, s3, s5, s6).
  - 1.0.5: s4 Glödkusten (tredje regionen, by 11–15, Tidvattenormen).
  - 1.0.6: p5/p6-koden (vagnen syns gratis; de nya köpen visas först när App Store har dem).
- **1.1 inskickad 20 dec ~00:35:** bygge 3, inskick 052c8cc5-0967-482d-8ac3-b3b5830878b7, WAITING_FOR_REVIEW,
  AFTER_APPROVAL, med fem nya köp (Säck 2,99 $, Tunna 5,99 $, Frostvagnen 0,99 $, Glödvagnen 0,99 $, Guldvagnen 1,99 $)
  och topplistan lanternfolk.lb.tower. TestFlight: bygge 3 IN_BETA_TESTING, Carl INSTALLED.

## Nästa
- Vänta på Apples beslut (tornet meddelar). Vid avslag: läs D:\GamesProjects\APPLE-FEL.md, rätta och skicka igen.
  4.3-avslag besvaras inte förrän Carl sett en plan.
- Efter godkännandet: kontrollera att köpen visas i butiken (hasProduct kräver priser från App Store).

## Verktyg
- Provbilder: `node tools/v11prov.mjs kust|vagn|…` (LANG8=de för tyska). Spelprov: `node tools/spelprov.mjs`.
- Köpens granskningsbilder: `node tools/iapbild11.mjs`. Game Center bara för nya: `ENDAST=<id> node asc/asc-gamecenter.mjs skapa`.
- Push: med 8bitcats nyckel utan att byta konto (minnesfilen lanternfolk-push-8bitcat).

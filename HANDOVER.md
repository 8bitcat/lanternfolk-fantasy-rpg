# Överlämning – Lanternfolk: Fantasy RPG (22 dec 2026)

## Omritningen (22 dec, Opus 5.6) – självuppdatering 1.0.7
- All grafik är omritad i kod enligt `D:\GamesProjects\OMRITNING.md`. Före och efter: https://kingensdator.taildec823.ts.net/rapport/lanternfolk-fantasy-rpg-omritning/
- Filerna: `js/form.js` (formverktyg), `js/hjaltar.js`, `js/varelser.js`, `js/scener.js`, `js/ikoner.js`. `js/art.js` samlar dem.
- Bilder: `node tools/omritning.mjs efter [scen]`. Tornsidan: `python tools/tornsida.py`. Rittid och nätfel: `node tools/ritprov.mjs`.
- **Appikonen, App Store-bilderna och Game Center-bilderna** är omritade och följer med 1.2 (se nedan). Verktyg: `tools/ikon.mjs`, `tools/storebilder.mjs [språk] [enhet]`, `tools/gc-bilder.mjs`.
- `tools/utan-nat.mjs`, `stridprov.mjs` och `kop-prov.mjs` kraschar, även på 1.0.6: de är skrivna för ett annat spels skal. Köpen är därför bara provade i `v11prov.mjs` och `spelprov.mjs`.

## Läget nu
- **1.2 väntar på granskning:** bygge 4, inskick f29f5fc9-f4af-42cb-9ffa-ff6ad306fcbb (22 dec), AFTER_APPROVAL, Kina av. Samma spelkod som 1.0.7. Så länge den väntar: ingen självuppdatering, bara nya TestFlight-byggen.
- **1.1 är godkänd och ute i App Store:** version 1.1, bygge 3, READY_FOR_SALE (AFTER_APPROVAL).
- **Alla tio köp är APPROVED** (`node asc/asc-iap.mjs lista`), också de fem nya: sack, tunna, vagn_frost, vagn_glod och vagn_guld.
  - De nya köpen visas i appen när App Store skickar priserna (hasProduct i shop.js).
  - Att de syns i butiken och i rutan Karavanens utseende är inte kollat på en riktig telefon.
- **Självuppdateringen** står på 1.0.7 (GitHub Pages, version.json). Bygget 1.1 innehåller 1.0.6 och hämtar 1.0.7 själv.
- **Alla 33 rapportförslag är byggda** (tornets mätare 33/33).
- Utöver granskningen pågår inget: ingen vakt, ingen loop, inget bakgrundsskal, inget i byggkön och inget i grafikkortets kö.

## Väntar på
- Apples svar på 1.2.

## Nästa steg när jag väcks
- Kolla 1.2 med `node asc/asc-app.mjs inskick`. Godkänd: skriv in det här och i BESLUT.md. Avvisad: läs APPLE-FEL.md först.
- Apples timgräns (429) delas av alla sessioner. Kör inte bilduppladdningar i flera spår samtidigt.
- Nästa arbete kräver nya förslag från Carl eller en ny rapport (se `C:\Users\palss\.claude\rules\rapport.md`).
- Vid ett nytt bygge: följ appstore.md, kolla mot APPLE-FEL.md, skicka in med `node asc/asc-app.mjs skicka` och ge Carl en TestFlight-inbjudan med `asc-testflight.mjs`.
- **Ändra aldrig priserna på de tio köp som är ute.**

## Öppna frågor
- Inga.

## Bevis
- Kollat 22 dec kl. 18:03 med `node asc/asc-app.mjs inskick`: 1.2 WAITING_FOR_REVIEW. Byggjobbet job-000413 är klart och allt efter det är gjort (TestFlight, inskick, klart-notis, KLAR till Mapp för implementerade rapporter).
- Kollat före inskicket: 270 skärmbilder och 210 Game Center-bilder COMPLETE, 0 kraschrapporter.
- BESLUT.md: 1.1 godkänd, alla köp APPROVED (20 dec).
- Kollat 20 dec med `node asc/asc-app.mjs`: «version 1.1 READY_FOR_SALE, bygge 3 VALID».
- Kollat 20 dec med `node asc/asc-iap.mjs lista`: alla tio köp har state APPROVED.
- Klart-notisen (typ slappt) är skickad till tornet.
- Commits och taggarna v1.0.1–v1.0.7 finns i git log.

## Verktyg
- Spelprov: `node tools/spelprov.mjs`.
- Game Center, bara nya poster: `ENDAST=<id> node asc/asc-gamecenter.mjs skapa`.
- Push: med 8bitcats nyckel, utan att byta konto (minnesfilen lanternfolk-push-8bitcat).

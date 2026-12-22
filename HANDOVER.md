# Överlämning – Lanternfolk: Fantasy RPG (22 dec 2026)

## Omritningen (22 dec, Opus 5.6) – självuppdatering 1.0.7
- All grafik är omritad i kod enligt `D:\GamesProjects\OMRITNING.md`. Före och efter: https://kingensdator.taildec823.ts.net/rapport/lanternfolk-fantasy-rpg-omritning/
- Filerna: `js/form.js` (formverktyg), `js/hjaltar.js`, `js/varelser.js`, `js/scener.js`, `js/ikoner.js`. `js/art.js` samlar dem.
- Bilder: `node tools/omritning.mjs efter [scen]`. Tornsidan: `python tools/tornsida.py`. Rittid och nätfel: `node tools/ritprov.mjs`.
- **Tas i nästa appversion:** App Store-bilderna, prestationsbilderna i Game Center och appikonen i bygget visar ännu den gamla stilen. Nya `assets/ui/appicon.png` och `splash.png` är klara.
- `tools/utan-nat.mjs`, `stridprov.mjs` och `kop-prov.mjs` kraschar, även på 1.0.6: de är skrivna för ett annat spels skal. Köpen är därför bara provade i `v11prov.mjs` och `spelprov.mjs`.

## Läget nu
- **1.1 är godkänd och ute i App Store:** version 1.1, bygge 3, READY_FOR_SALE (AFTER_APPROVAL).
- **Alla tio köp är APPROVED** (`node asc/asc-iap.mjs lista`), också de fem nya: sack, tunna, vagn_frost, vagn_glod och vagn_guld.
  - De nya köpen visas i appen när App Store skickar priserna (hasProduct i shop.js).
  - Att de syns i butiken och i rutan Karavanens utseende är inte kollat på en riktig telefon.
- **Självuppdateringen** står på 1.0.7 (GitHub Pages, version.json). Bygget 1.1 innehåller 1.0.6 och hämtar 1.0.7 själv.
- **Alla 33 rapportförslag är byggda** (tornets mätare 33/33).
- Inget pågår: ingen vakt, ingen loop, inget bakgrundsskal, inget i byggkön och inget i grafikkortets kö.

## Väntar på
- Ingenting. Apple har inget att granska.

## Nästa steg när jag väcks
- Det finns ingen ny version att skicka in.
- Nästa arbete kräver nya förslag från Carl eller en ny rapport (se `C:\Users\palss\.claude\rules\rapport.md`).
- Vid ett nytt bygge: följ appstore.md, kolla mot APPLE-FEL.md, skicka in med `node asc/asc-app.mjs skicka` och ge Carl en TestFlight-inbjudan med `asc-testflight.mjs`.
- **Ändra aldrig priserna på de tio köp som är ute.**

## Öppna frågor
- Inga.

## Bevis
- BESLUT.md, sista raden: 1.1 godkänd, alla köp APPROVED (20 dec).
- Kollat 20 dec med `node asc/asc-app.mjs`: «version 1.1 READY_FOR_SALE, bygge 3 VALID».
- Kollat 20 dec med `node asc/asc-iap.mjs lista`: alla tio köp har state APPROVED.
- Klart-notisen (typ slappt) är skickad till tornet.
- Commits och taggarna v1.0.1–v1.0.6 finns i git log.

## Verktyg
- Spelprov: `node tools/spelprov.mjs`.
- Game Center, bara nya poster: `ENDAST=<id> node asc/asc-gamecenter.mjs skapa`.
- Push: med 8bitcats nyckel, utan att byta konto (minnesfilen lanternfolk-push-8bitcat).

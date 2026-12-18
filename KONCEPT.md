# Lanternfolk: Fantasy RPG

*Rollspel med grupp och turordning* · koncept k-202612132010-3 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-18 14:12:50

> Led en karavan av lyktbärare genom nattens vägar. Värva udda följeslagare och vinn turordnade strider med tre tryck, så att byarna får tillbaka sitt ljus.

I landet Duskmere går solen inte upp längre, och ljuset finns bara i lyktor som bärs från by till by. Spelaren är karavanledaren som samlar en grupp av lyktbärare: en igelkottsriddare, en grodhäxa och en tystlåten fågelskrämma. Varje by man tänder blir en ny plats på kartan, med affärer, uppdrag och nya följeslagare.

## Namn och sökord
Undertitel: **Turn-Based Pixel Fantasy RPG**. Hette tidigare Lanternfolk Saga. «Lanternfolk: Fantasy RPG» innehåller sökordet «fantasy rpg»: de tio första träffarna i App Store har 697 k betyg tillsammans, och 1 av dem har över 100 000. Det ger 56 poäng, mot 53 för «Lanternfolk: Turn Based RPG».

Sökord: rpg, turn based, party rpg, pixel rpg, fantasy rpg, tactics, adventure, heroes

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 5, målgrupp 4, sticker ut 3, bygga 5 = **17** – Turordnade gruppstrider från sidan, med många små djurhjältar och nattvarelser, passar 16×16-pixlar perfekt. Två av topp 10 är pixelspel, men båda är mörka 8-bitars, medan Drömgårdens varma lyktljus mot blå natt ser annorlunda ut.
- handmålad: genre 4, målgrupp 4, sticker ut 5, bygga 2 = **15** – En sagobok med djurfigurer i lyktsken skulle skilja sig mest från topp 10, som domineras av mörk 3D-fantasy, men det är svårt att hålla många figurer och fiender enhetliga med bild-AI.
- vektor/platt: genre 3, målgrupp 3, sticker ut 4, bygga 4 = **14** – Går snabbt att bygga och ser rent ut, men känns mer som pussel- och kortspel än rollspel och ger för lite av den mysiga äventyrskänsla som RPG-spelare väntar sig.

## Så spelas det
- Välj nästa väg på kartan. Varje väg har 3–5 möten.
- Möt nattvarelser i turordnad strid: tryck på hjälte, förmåga och mål.
- Kombinera förmågor, till exempel att grodhäxans slem och igelkottens tagg ger dubbel skada.
- Vinn lyktolja, utrustning och ibland en ny följeslagare.
- Nå byn och tänd dess stora lykta, så öppnar affärer och nästa väg.
- Uppgradera gruppen och byt utrustning i lägret före nästa väg.

## Kärnloop
- Välj väg på nattkartan
- Vinn turordnade strider med gruppen
- Få utrustning och nya följeslagare
- Tänd byns lykta och uppgradera i lägret

## Huvudskärmen (skiss)
```
VAG 3-2  Morkskogen   OLJA 212
+---------------------------+
|   (g)      (G)    (s)     |
|  slem    grodkung  skugga |
|                           |
|  ---------- vs ---------- |
|  [IGEL]  [GRODA] [SKRAMMA]|
|  HP 42   HP 30   HP 55    |
|  ####-   ###--   #####    |
+---------------------------+
> GRODA: [SLEM] [LAK] [HOPP] |
  tur: GRODA -> mal: (G)
```

## Progression
Nattkartan visar tända byar som ljuspunkter och nästa väg som en streckad linje mot nästa mörka by. Varje följeslagare har ett eget färdighetsträd på fem steg. Var femte by är en region med ny bossmyt och nya följeslagare att värva.

## Skäl att komma tillbaka
- Lägrets lykta samlar olja medan man är borta, med ett synligt tak.
- Dagens vägar ger slumpade möten med bonusbelöning, och förlåtande streak ger en sällsynt följeslagare på dag 7.
- En veckoboss är gemensam för alla, och topplistan räknar flest rundor utan förluster.

## Notiser
- Lokal: Lägrets lykta är full, 500 olja väntar.
- Lokal: Dagens väg har öppnat. En vandrande smed säljer sällsynta yxor i dag.
- Server: Din vän Malte värvade just en Månuggla. Kika in i hans karavan!

## Så får vi folk att betala
Gratis att spela hela sagan. Köpen ger fler följeslagare och snabbare uppgradering och säljs som paket med fast innehåll, aldrig som slumplådor.

- Startkaravan (29 kr): Följeslagaren Månugglan (helare), 2 000 olja och en extra plats i gruppen – erbjuds: Efter den andra tända byn, i 72 timmar
- Lyktsmedens förråd (59 kr): Dubbel olja från lägret för alltid, och lägrets tak höjs – erbjuds: Första gången lägret är fullt
- Regionspaket Frostdalen (79 kr): Två unika följeslagare och ett utrustningsset för nästa region – erbjuds: Före region 2:s boss

Första erbjudandet: Efter den andra tända byn (session 2–4). Inga annonser och inga slumplådor. Allt innehåll i paketen syns före köp, och alla regioner kan klaras utan att betala.

## Stil
Grafikstil: **pixel** – Pixel fick högst summa. Den passar bäst för en grupp små djurhjältar i sidovy och går snabbast att bygga med kit.js, med många figurer, fiender och byar. Drömgårdens varma palett med gult lyktljus mot djupblå natt skiljer den också från de mörka retrospelen Hero of Aethric och KnightBound och från de realistiska 3D-spelen i topp 10. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Pixelgrafik i 16×16 där striderna ses från sidan. Hjältarna är djurfigurer med lyktor: en igelkott i rustning, en groda med häxhatt och en fågelskrämma med lykta i handen. Nattvarelserna är skuggvargar, mossgolemer och nattfjärilar. Varmt gult lyktljus mot djupblå natt, och byarna tänds i orange.

Palett: #141a33, #3e5a7a, #f7e7b4, #f5a623, #7ac74f

## Ljud
Stillsam folkmusik i stråkar och dragspel på kartan, och trummor och tuffare tema i strid (ACE-Step). Svärdsslag, slemplask och lyktglöd som tänds (Stable Audio). Följeslagarna har korta repliker vid förmågor och värvning (Orpheus).

## Motor
Tornförsvaret (enhetsstatistik, skadeformler, vågor) för striderna och Farm Dreams kartprogression och lägerlogik. Stridsskärmen med turordning byggs ny.

## Konkurrensen i App Store (App Store-data)
- Dragonstride: Legacy Reborn (PROXIMA BETA PTE.LIMITED): 39269 betyg, 4.6★, Free
- PewDiePie's Pixelings Idle RPG (Outerminds Inc.): 34195 betyg, 4.9★, Free
- Questland: Turn Based RPG (Gamesture Sp. z o.o.): 28218 betyg, 4.8★, Free
- Age of Magic: Turn Based RPG (Playkot Ltd): 25110 betyg, 4.7★, Free
- LAST CLOUDIA: Pixel Art RPG (AIDIS Inc.): 15655 betyg, 4.8★, Free

## Risker
- Mycket innehåll (följeslagare, fiender, regioner) på kort tid, så första versionen bör ha bara två regioner.
- Balansering av förmågekombinationer kräver testspel.
- Turordnade strider kan kännas långsamma, så det behövs snabbspolning och autostrid.

## Varför
Rollspel behåller och tjänar bäst av de nya genrerna. Ett djurgäng med lyktor ger en egen värld utan mörk fantasy, och paket utan slumplådor passar vår rättvisa betalprincip.

Konceptsidan med bilder: https://claude.ai/artifact/Y9NFznYDbiMX6Rr1cC5hhF

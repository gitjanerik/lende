# Utvidelse av arket, nabofliser, varming og autofliser

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).
Sier to avsnitt hver sin ting, gjelder det med høyest versjonsnummer.

## arket utvides BARE på bestilling

**Automatisk påfyll av nabofliser er VURDERT, BYGD, PRØVD I FELT OG FJERNET
(v5.19.0 → v6.5.22). Ikke ta det opp igjen uten nye argumenter.** Det er andre
gang funksjonen dør: første utgave (tileCache-æraen) slettet forrige flis og
gjorde det umulig å scrolle tilbake, og v5.19.0 rettet nettopp den feilen —
`useAutoNabo` navigerte aldri og slettet aldri noe, triggeren leste INTENSJON
(retning + dvele) og ikke geometri, og økt-taket lå på 12 fliser. Den var
teknisk sett i orden. Den døde av noe annet:

**Den lovet det de store kartappene gjør, og gjorde det dårligere.** Et
kontinuerlig kart betyr sømløse fliser i alle retninger i det du drar; her betyr
det ett 2 × 2 km-ark til, bygget på 5–30 sekunder fra Overpass og Kartverket, i
den ene retningen automatikken gjettet på. Avstanden mellom løftet og leveransen
er hele problemet, og den kan ikke lukkes med tuning: den er nettets og kildenes,
ikke kodens.

Derfor er **de åtte lende-pilene på arkkanten den ENESTE veien til en ny flis.**
De sier hvor, de sier hva det koster (`+N fliser` i pilla), og de bygger
ingenting uten et trykk. «Gjør arket firkantet» og «Fyll hullene» er fortsatt
BANNERE med kostnaden skrevet på, aldri automatikk — se `findRectangleGaps`.

**ET FULLT ARK HAR INGEN PILER (v7.8.15), og taket er et AREAL fra v8.0.6:
32 × 32 km** (`flisTakForAreal` i `tileCache.js` → `maxTiles`, nå en computed i
MapView). Ni fliser var taket fra v7.8.15, satt da hver flis tok et halvt minutt;
med bakte OSM-fliser er det MINNET som koster, og det følger arealet. Et fast
antall ga dessuten 18 × 18 km med 6 km-fliser og 48 × 48 km med 16 km-fliser.
Taket omregnes til fliser fordi porten, pilene og node-taket teller fliser:
16 med 8 km-fliser, med gulv 4 (2 × 2) og tak 64. Pilene forholder seg til
det: på et fullt ark kan de verken si hvor eller hva det koster —
`plassIArket` avviser trykket, og alt brukeren får er en toast.
`extendZonesVisible` er derfor false når arket er fullt.

**Porten teller CELLER, ikke modell-oppføringer** (`arkCelleAntall`, v8.0.6).
To lagrede kart i samme rutenett-celle — et «Nytt turkart» bygd to ganger på
samme sted — er én flis på arket. Eieren fikk «bare plass til 2 av 3» på et ark
med seks synlige fliser og ni plasser.

**pruneAutoTiles ER SLETTET (ukalt fra v8.0.6, fjernet i v10.0.2).** Den telte auto-fliser i HELE
lagringen og slettet de fjerneste over taket, altså kanten av et ANNET ark man
hadde bygd et annet sted. Porten holder arket under taket, og flisene er bygd
på bestilling — det finnes ingen cache å kappe.

**Pilene og porten spør SAMME funksjon** (`arketErFullt` → `plassIArket` med
`nye: 1`, `ledig === 0`). Skriver du `antall >= maxTiles` i den ene, er «fullt»
to uavhengige uttrykk, og den dagen den ene får et gulv eller en avrunding den
andre ikke har, får du enten piler som ikke virker eller et ark som ikke kan
fylles — to feil som begge ser ut som en bug i den andre halvdelen. Regelen er
ren og enhetstestet i `tileCache.test.js`.

**Dette skjuler IKKE «Fyll hullene» / «Gjør arket firkantet».** Et hull inne i
arket kan tettes så lenge det finnes plass, og de bannerne bærer kostnaden sin
selv og går gjennom samme port.

**Merk at `useArkFliser`' flis-tak er `max(12, maxTiles)`**,
og radien den modellerer er `max(3, maxTiles)` flis-bredder — chatten
(`velgMosaikkFliser`) regner likt. Modellen skal rekke minst like langt som arket
— den skal aldri være det som begrenser. Ikke «forenkle» maks-en bort fordi den
ene siden vinner i dag. **Taket kappes ETTER gitter-sjekken**: et kart i nærheten
med annen størrelse tok før en plass og dyttet en av arkets egne fliser ut.

**SØKET DEKKER HELE ARKET, også fliser uten node (v8.0.6).**
`useArkFliser.alleArkNavn` leser navnene per flis og cacher dem (små, mens
flisa er megabyte); en flis uten node parses én gang, leses og kastes. Svaret
kommer i deler — billig først, så én flis om gangen — og cachen tømmes ved
`renderGhostTiles`, fordi koordinatene er i AKTIV flis' meter-rom.

**«Maks kartfliser» finnes ikke som kontroll, og står ikke lenger i Format-fana
heller (v7.8.15).** Den var en slider med trinn 4/9/16/25/36 til v7.0.0, så et
fast tall vist som opplysning, og nå ingenting — et tall man verken kan endre
eller gjøre noe med er en linje man leser forbi, og underteksten («blir det
flere, kappes de som ligger lengst fra der du er») beskrev en oppførsel man ikke
møter når pilene stopper ved taket. Tallet står i Utvikler-fana som
`autoTileCount / maxTiles`, der det er diagnostikk. Toast-tekstene som ba om å
«øke «Maks kartfliser» i Innstillinger» sier nå hva grensa ER.

**Det ene som overlevde er flis-ikonet** (`lib/flisIkon.js` +
`components/FlisIkon.vue`): arket i miniatyr, med rutene som bygges blinkende.
Det ble laget for automatikken og hørte hele tida hjemme i den manuelle
utvidelsen — der er retningen ikke gjettet, den er trykket. Ikonet fôres av
`byggerFlisRetning` fra `useMapExtend`, som er null for alt annet enn en
kant-utvidelse; da beholder bygge-chipen spinneren, fordi et ark-ikon uten
retning ville lovet en naboflis der det bygges et helt nytt kart.

**FLISENE BYGGES TO OG TO (v7.8.8), OG TAKET ER OVERPASS SITT.** Både
kant-utvidelsen (`extendMap`) og «Fyll hullene» / «Gjør arket firkantet»
(`byggCeller`) kjørte flisene serielt — punkt 22 i `docs/YTELSE_TURKART.md` —
så en hjørnepil med tre fliser var tre fulle pipeliner etter hverandre, med
Overpass som 81–97 % av hver. `lib/parallellBygg.js` (`kjorMedTak`, ren og
testet) kjører nå høyst `BYGG_SAMTIDIG` = 2 i flukt. **Ikke skru tallet opp:**
hvert bygg kappløper alt to Overpass-speil, så to bygg er fire forespørsler, og
speilene svarer 429 per IP — hver 429 spiser ett av tre forsøk. Tre ting
følger, og alle tre er lette å «forenkle» bort:
1. **`extendMap` er per-flis**, som `byggCeller` alltid var: én flis som feiler
   forkaster ikke naboen som bygges samtidig. Det som lyktes tegnes, og
   ventelista sier hva som gjenstår.
2. **Chip-teksten viser SPENNET som pågår** («Utsnitt 1–2/3: …») og den
   ferskeste meldinga fra et bygg som FORTSATT pågår (`lagFramdrift`) — ikke
   bare den siste som kom, for den kan være «Bygger SVG …» fra et bygg som
   nettopp ble ferdig mens naboen fortsatt henter. Med én flis er tekstene
   nøyaktig som før parallelliseringen.
3. **X-en aborterer begge i flukt og starter ingen nye.** Et avbrudd telles som
   avbrutt og ikke som feil (AbortError normaliseres i `kjorMedTak`), så toasten
   sier «Avbrutt» med det som ble beholdt — i begge løkkene.

## Enkeltregler

- **Stinett-lesing finnes i tre varianter** med ulikt formål og det er med
  vilje: `stinettAnalyse.stinettFeaturesFromSvgEl` (nettleser, DOM),
  `mcp/headless.graphInputFromSvg` (node, streng), `useStifinner.featuresFromSvg`
  (nettleser + spøkelsesfliser). Endrer du kodesett i én, sjekk de to andre.
  **Flis-offsetet er derimot delt fra v5.18.0** — `lib/svgNestedOffset.js`. Det
  lå i tre nesten like kopier, to av dem manglet det, og resultatet var
  naboflisenes geometri limt oppå aktiv flis forskjøvet med hele flisebredder
  (Stifinneren ruter over Gjende; 3D tegner stier over vann). Leser du geometri
  ut av en LIVE kart-SVG, bruk den fila.
- **«Hva er arket mitt?» besvares to steder, og de MÅ svare likt (v5.19.9).**
  Kartflaten bruker `useArkFliser` (`radiusFliser` = 3, `MIN_TAK` = 12,
  `utmBbox` + `tilesAreGridCompatible`). Lende-chatten
  bruker `velgMosaikkFliser` i `lendeAiTools.js` (`MOSAIKK_RADIUS_FLISER`,
  `MOSAIKK_MAKS_NABOER`). Chatten hadde en helt annen regel — WGS84-bbox innen
  0,3 km, altså bare fliser som RØRTE den aktive — og da svarte den «fant ingen
  treff i dette kartet» på et navn søkefeltet listet med merkelappen «i
  naboflis». Endrer du rekkevidden i den ene, endre den i den andre. Ikke lag en
  tredje regel: begge dør på at brukeren opplever mosaikken som ETT kart.
- **`RUTE_GRAF_OPTS` i `routing.js` er én kilde til sannhet** for grafen. Bygger
  du en graf et nytt sted, spre den inn — ellers svarer diagnosen (`stinettBrudd`)
  på et annet nett enn ruteren bruker.

## Varming av nabofliser (v9.0.51)

`useMapExtend.varmNaboer` henter OSM-fliser og probe-DEM for flisene en
lende-pil ville bygd (`forhaandshentKartdata({ utmBbox })`), når en arkkant står
i bildet og kartet har ligget i ro (`lib/naboVarming.js`, ren). Tre ting er
lette å «rydde» bort:
1. **Ingenting BYGGES.** Autofliser ble vurdert en tredje gang (des. 2026) og
   lagt bort: farten er der nå, men arkene blir store uten bestilling, og
   minnet på telefonen er grensa. Pilene er fortsatt eneste vei til en flis.
2. **Offline-porten i `extendMap` slipper gjennom fliser i `varmet`** (økta,
   OSM og DEM begge inne). OSM-manifestet leses da fra `lende-osm`-cachen.
   Utsnittet mangler det som hentes live (NVE-innsjøer, Sjøkart, kyst-DEM i
   5/10 m), og toasten sier det — det lagres som en vanlig flis.
3. **N50-flisene varmes ikke.** De er store nok til at naboflisa nesten alltid
   deler dem med arket (service worker-cachen); å hente dem her ville vært en
   dekoding på hovedtråden uten et trykk.

## Autofliser (v10.1.0): pilas bygg uten trykket, bak en preferanse

«Utvid kartet av seg selv» i Preferanser (`useAutofliser`, `lende-autofliser`,
AV som standard). Der eldre avsnitt sier at pilene er ENESTE vei til en flis,
gjelder det med preferansen av. Regelen er `velgAutoBygg` i `lib/autoBygg.js`
(ren), og bygget er `extendMap(dir, { auto: true })` i `useMapExtend`. Fem ting
er lette å «rydde» bort:
1. **Det bygges det pila i retningen ville bygd** (hele raden eller kolonnen),
   så arket holder seg firkantet og «Gjør arket firkantet» ikke dukker opp av
   noe brukeren ikke har gjort. En rad på over `AUTO_MAKS_FLISER` (4) bygges
   ikke: den står til pila.
2. **Utløseren er varme-regelen pluss varmet data**: kardinal kant i bildet,
   ikke oversikt, hver flis i raden i `varmet`, og kartet i ro `AUTO_VENT_MS`
   etter det. Et håndtak man holder på utløser ikke — da er trykket på vei.
3. **Kartet må flyttes mellom to autobygg** (`autoRort`). Autobygget panorerer
   ikke, så kanten kan fortsatt stå i bildet etterpå, og arket ville vokst av
   seg selv. Taket per økt er `AUTO_MAKS_OKT` (12).
4. **X-en på bygge-chipen stopper autobygget for økta** (`autoPause`).
5. **`autoBygd` står ikke i bokføringen** (`leggTilVentende`): en flis «Fyll
   hullene» bygger etter et avbrudd er bestilt og skal ikke ryddes.
**Pila varsler (v10.1.1, `autoVarsel` → `auto`-propen på `MapEdgeHandles`).**
Varselet settes når varmingen starter og spør ikke om flisene er varmet
(`autoRetning(ALT_VARMET)`): nedlastingen er en del av ventinga. Det nulles av
hver bevegelse, i `planleggNaboVarming`.
Mens et autobygg går er `buildingOnTheFly` sann, så pilene er skjult som under
et pil-bygg. Feltmålingen teller ikke autobygg som «bygd».

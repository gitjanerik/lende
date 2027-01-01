# Slik bygges kartet: kilder, bygge-økt, OSM-fliser, N50-arket og skjøter

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).

Innhold: Hvor ting bor · Kritisk sti, frister og budsjetter · OSM fra bakte fliser ·
OSM-worker og forhåndshenting · Turrutebasen · N50-arket · Kyst-gaten · Høydemodellen ·
Bygge-økten og lagring · N50-flisene i cachen · MCP og headless ·
Enheter i kart-SVG-en · Detaljnivå på flater og linjer · Bygg-symbolet ·
Skjøtene mellom fliser · Kjente issues

## Hvor ting bor

- **Kart-pipelinen orkestreres fra `src/lib/createMapFlow.js`.**
  `buildMapFromCenter()` henter kildene parallelt og kaller `buildSvg`
  (`mapBuilder.js`) gjennom en bygge-økt. Endringer i hvordan kartet bygges skal hit.
- **Visningene starter et bygg gjennom `byggKart.js`, aldri `createMapFlow.js` direkte.**
  Den laster pipelinen først når noen bygger. En statisk import drar den inn i forsiden.
  Det visningene trenger uten å bygge, står i små moduler: `kartUtsnitt.js` (bbox og format)
  og `ferskKart.js` (finalize- og entry-registeret).
- **Overpass-spørringene står i `overpassSporring.js`**, transporten i `overpassClient.js`.
- **Symbolisering:** ISOM-katalogen (`isomCatalog.json`) via `symbolizer.js`. All
  SVG-CSS scopes til `.isom-map`.
- **Terreng:** `demFetcher.js` (Kartverket WCS), `demTileCache.js`, `dem.js`
  (kurver, stup, topper), `seaFromDem.js` og `marineTopology.js` (sjø).
- **Ruting:** `routing.js` (graphology), `useStifinner.js` (Stifinner og Runde),
  `gpxExport.js` (`buildRouteGpx`, brukt av MCP).
- **Views:** `MapHomeView` (`/`), `MapPickerView` (`/nytt`), `MapView` (`/kart/:id`),
  `LegendView` (`/tegnforklaring`), `AboutView` (`/om`), `IkkeFunnetView` (alt annet).
- **Lagring:** IndexedDB `lende-maps` (`mapStorage.js`), `lende-dem-tiles`
  (`demTileCache.js`), `lende-cache` (`protectedAreaCache.js`). localStorage-nøkler
  prefikses `lende-`.
- **Tar en rute en absurd omvei: bygg kartet og kall MCP-verktøyet
  `finn_stinett_brudd`** (`stinettBrudd.js`). Det lister hull i stinettet med posisjon,
  størrelse og omveien de koster, på samme graf som ruteren.
- **Ingen vegetasjon avledes av høydemodellen.** Prøvd og forlatt: kronehøyde
  (DOM − DTM), fordi den aldri ga synlig skog-nyanse. Arealdekket er N50 og OSM.
- **Forkastet: rasterisert bakgrunn eller hybrid.** Turkartet er ren SVG med vilje.
  Eneste raster er crosshair-ikonet ved lang-trykk og det mjuke relieffet.

## Kritisk sti, frister og budsjetter

- **Kritisk sti er OSM + DEM + vann (N50/NVE), og bare det.** Alt annet er sekundært:
  avgjør en ny kilde om kartet er lesbart, eller fyller den bare inn?
- **Sekundærkildene deler et restbudsjett på 5 s** (`SEKUNDAER_BUDSJETT_MS`), målt fra
  at kritisk sti er inne: Sjøkart, kulturminner, N50-sti, N50-areal, N50-elveflater og
  turrute-flisene. De fyres ved t = 0, så budsjettet biter bare når en tjeneste henger.
- **Turrutebasens WFS har 1 s** (`TURRUTE_BUDSJETT_MS`), og spørres bare når de bakte
  turrute-flisene ikke kan svare. Målt til 8–25 s; den rekker sjelden fram uansett.
- **Svarer ikke sonderingen, telles OSM-dataene når de er hentet** (`tellTetthet`). Da kan bare
  detaljnivået følge med; bredden er tegnet alt. Uten dette fikk Oslo full detalj hver gang
  Overpass var nede.
- **Sammenslåingen av kildene slipper skjermen til mellom hvert steg** (`steg` i `createMapFlow`),
  og elementene går til workeren i porsjoner (`PORSJON` i `buildSvgClient`). I ett strekk låste det
  hovedtråden i 8,4 s for Oslo på 16 km, med fire ganger bremset prosessor; nå 1,7 s. Tidene står
  som «sammen» i perf-linja. Et nytt tungt steg skal inn i `steg`.
- **Tetthets-sonderingen er spekulativ i terreng-først.** Den fyres sammen med
  hentingene, bare for kart bredere enn 4 km. Må bredden kappes innen
  `TETTHET_FRIST_MS` (1,5 s fra start), avbrytes hentingene (`indreStopp`, ikke
  kallerens signal), og `buildMapFromCenter` kaller seg selv med `probe`. Et senere
  svar endrer bare `detaljNivaa`: bredden kan ikke kappes når previewen er lagret.
  Uten terreng-først blokkerer den, med 8 s tak.
- **`timings` fra `buildSvg` har løpende fasemerker (`@…`)** i perf-linja.

## OSM fra bakte fliser

- **`fetchOsm` (`osmKilde.js`) er inngangen, ikke `fetchOverpass`.** Flisene prøves
  først med egen frist (`FLIS_FRIST_MS`, 15 s); Overpass er reserven. `meta.osmStatus`
  sier hvem som svarte (Utvikler-fanen, rad «OSM»). Planen: `docs/PLAN_OSM_UAVHENGIG.md`.
- **Flisene har Overpass' `out geom`-form**, så `mapBuilder` ser ingen forskjell.
  Utvalget leses av `buildOverpassQuery` (`osmSelektorer` i `osmFlis.js`): en ny linje i
  spørringen kommer med ved neste bake.
- **Baken går den 1. hver måned** (`bygg-osm-fliser.yml`). Cron-linja og
  `OSM_BAKE_PLAN` («neste kjøring» i «Om appen») må være like; en test holder dem sammen.
- **Et element hører til der streken krysser, ikke der boksen overlapper**
  (`flisNoklerForElement`, `elementIBbox`). Med boks-regelen kommer lange kraftlinjer og
  ferjeruter utenfor kartet med.
- **Store elementer i flere fliser står én gang i `delt/`.** Mangler et delt element,
  kastes hele hentingen: et halvt svar er et kart med hull og ingen feilmelding.
- **R2 har pakker, ikke fliser** (`osmPakke.js`, delt med proxy-Workeren `/osm/`).
  Cloudflares API tar 1 200 kall per fem minutter. Manifestet skrives sist og peker på
  baken med `prefiks`; de to siste bakene beholdes.
- **Overpass har to speil og fire forsøk à 60 s.** Vinneren avgjøres på svar-hodene;
  ellers strømmer begge megabyte før én taper. Prøvd og forlatt: `kumi.systems` og
  `private.coffee`, fordi de henger.
- **Fasit og probene ber om `'overpass'`** (headless' standard), MCP om `'auto'`.
  Transportene sammenlignes med `fasit-kart.js --osm fliser --mot <overpass.json>`.

## OSM-worker og forhåndshenting

- **Flisene leses i en langlivet worker** (`osmFlisKlient.js`) som svarer med
  JSON-tekst for utsnittet. Én `JSON.parse` er billigere enn en struktur-klone.
- **Bare en worker som ikke starter eller dør, gir reserve på hovedtråden.** En feil fra
  hentingen kastes videre, så `fetchOsm` går til Overpass og ikke til flisene en gang til.
- **Pågående nedlastinger deles** (`underveis` i `osmFlisFetcher`, `demUnderveis` i
  `demTileCache`) og eies av første kallers signal. Skjemaet avbryter derfor ikke
  forhåndshentingen når bygget starter (`stoppForhaand({ slipp: true })`).
- **Forhåndshentingen (`forhaandshentKartdata`) må be om nøyaktig det bygget ber om:**
  samme bbox, uten tetthets-kapping, og DEM med kant. Ellers deles ikke nedlastingen.
  Den varmer ikke standardsenteret, og ikke med `saveData`.

## Turrutebasen

- **Turrutebasen leses fra bakte fliser** (`scripts/bygg-turruter.mjs` →
  `public/data/turruter/`, månedlig i `bygg-turruter.yml`). WFS-en har et tak per
  svar, så baken deler et utsnitt som når taket, i fire.
- **`fetchTurruteFliser` svarer `null` når flisene ikke kan svare**, og bare da
  spørres WFS-en, med `TURRUTE_BUDSJETT_MS`. En tom liste betyr «ingen ruter
  her» og skal ikke utløse WFS. Headless bruker WFS.

## N50-arket (når OSM er tregt)

- **Terreng-først har tre trinn:** DEM-preview, N50-arket når OSM ikke har svart innen
  `OSM_VENT_MS` (4 s) etter at vann, probe-DEM og N50-sti er inne, så OSM-arket
  (`n50Ark.js`). Feiler OSM, kommer N50-arket med en gang.
- **Finalize kommer i to ledd.** Den første gir N50-arket og legger OSM-arket i
  `mapFinalizers` som neste; `consumeTerrainFinalize` konsumerer på nytt når entryen har
  `utenOsm`. Venter du bare på `finalize`, får du ikke det ferdige kartet.
- **N50-arket lagres som `partial` med `utenOsm`**, så et avbrutt bygg tilbyr
  «Fullfør». `mapIsPartial` er da `'n50'`, ikke `true`, og banneret bruker strengen: i
  `a && !b && c` i malen må den stå sist.
- **N50-vegene (`public/data/n50-veg/`) brukes bare i N50-arket.** Der OSM er inne, er
  OSM autoritativ, og begge gir dobbel strek.
- **Kant-utvidelsen bruker `n50Ark: true`, ikke terreng-først:** ingen preview, samme
  frist. Flisa teller som ferdig, `osmArk` er et løfte, og mosaikken tegnes på nytt én
  gang når alle har svart. OSM-arket lagres ikke hvis flisa er slettet i mellomtida.

## Kyst-gaten

- **Et kart er kyst når både DEM-havflate og saltvann sier ja.** Begge må stå: masken
  alene kan ikke gjøre et innlandskart til kyst, og en falsk DEM-sjø (Hattfjelldal)
  stoppes av saltvannet. Er probe-DEM-et syntetisk, avgjør saltvannet alene.
- **Saltvann svares av havmasken** (`havmaske.js`, `public/data/n50-hav/`): N50
  Havflate i ~1 km-celler, for fastlandet (57,5–71,5° N, 4–32° Ø). Bare når den svarer
  null (ikke bakt, offline, utenfor, som Svalbard), spørres Overpass.
  `kystStatus.saltvannKilde` sier hvem som svarte.
- **Masken bakes med `bygg-n50-areal.yml` og `typer = hav`.** Egen workflow er unødig:
  nedlastingen er den samme.

## Høydemodellen

- **Previewen bygges fra probe-DEM-et (20 m), ikke kjerne-DEM-et.** Kjernen venter på
  kyst-svaret og en ny henting i 5/10 m, altså to rundturer. Fullbygget bruker det
  oppgraderte DEM-et med hull fylt fra Terrarium.
- **Hedgen mellom de to WCS-endepunktene måles på første byte** (4 s). Målt på ferdig
  svar fyrer den på de største hentingene, som alt er dyrest.
- **Grove rutenett over store områder bruker større fliser i DEM-cachen** (`tileM` i
  `demTileCache.js`, 10 km for fjellene rundt arket). Med 1 km-fliser ville ett ark trengt over 1 800
  fliser, og taket er 1 000 (`MAX_TILES`).
- **Svarer ingen WCS, er DEM-et syntetisk**, og da er det ikke målt terreng. Sjøen
  kommer da fra kystlinja (se vann-og-arealdekke.md).
- **`hoydekurveSpor.js` skal gi d3-contours ringer eksakt**, og brukes av kurver, sjø og
  relieff. `d3-contour` er bare fasiten i testen. Den sporer alle nivåer i
  ett gjennomløp (1,4 av 2,9 s i Rondane før); testen krever dyp likhet.

## Bygge-økten og lagring

- **`apneByggeOkt()` (`buildSvgClient.js`) gir én worker per kart; `avslutt()`
  terminerer den.** Samme ark bygges flere ganger, og en ny worker per kall koster en
  klone av DEM-et (opptil 4 MB) og et nytt kontur-, stup- og topp-pass hver gang.
- **Gjenbruk av DEM-avledningene er kallerens beslutning** (`gjenbrukDem`, etter
  `dem === previewDem`). Workeren kan ikke vite at kyst-oppgraderingen eller Terrarium
  byttet DEM-et. `buildSvg` kryssjekker ekvidistansen.
- **Kurver, stup og topper gjenbrukes, DEM-sjøen ikke:** previewen kjører med
  `skipDemSea: true`. `demDerived` skal bli i workeren, aldri krysse tråd-grensa.
- **Lagrings-DEM-et pakkes i workeren** (`pakkLagretDem` i `demSampling.js`), og
  bufferet transfereres tilbake.
- **Entry-registeret har én plass og er en snarvei, ikke en cache.**
  `consumeMapEntry(id)` gir det ferske kartet én gang, så MapView slipper å lese 1–5 MB
  fra IndexedDB. Flere plasser ville holdt megabyte i live for kart ingen henter.

## N50-flisene i cachen

- **Service workeren har en uversjonert cache, `lende-n50`** (også turrute-flisene). En
  deploy skal ikke koste brukeren 100+ MB.
- **Manifestet er cache-nøkkelen** (`n50FlisNokkel.js`): hashen henges på hver
  flis-URL, siden filnavnene er faste. Manifestet må hentes network-first, ellers
  skjuler det både nye fliser og ny nøkkel. Gamle utgaver ryddes når en ny lagres.
- **Derfor har hver flistype sin egen katalog:** et felles manifest gir alle fliser ny
  nøkkel når én type bakes.

## MCP og headless

- **Datakildene spørres med boksen rundt UTM-arket** (`wgs84BboxFromUtm32`), i appen og i
  headless. Lat/lon-boksen arket ble regnet ut fra, mangler hjørnene, og ved Karasjok ga det
  skog som stoppet langs rette linjer.
- **Headless tar `osm: 'krev' | 'fallback' | 'av'`.** MCP-verktøyene bruker `fallback`,
  fasit og probene `krev`: de måler OSM-pipelinen og skal ikke få et N50-ark.
- **`fallback` har samlet frist på 45 s** (`OSM_FRIST_FALLBACK_MS`). Et Overpass som
  henger, feiler ikke; fire forsøk er over fire minutter.
- **MCP-Workeren må hente flisene gjennom service-bindingen `PROXY`** (`osmFlisHent`).
  Vanlig `fetch` mellom to workers.dev-Workere gir 404. Lokalt i workerd finnes ikke
  bindingen, og da er det Overpass.
- **Røyktesten etter deploy krever `kilde: fliser`** i svaret fra `bygg_kart`, og
  maskerer hvert token i `LENDE_AI_TOKENS` for seg (`::add-mask::`): GitHub maskerer
  bare hele hemmeligheten, og fil-adressene bærer `?token=`.

## Enheter i kart-SVG-en

- **Koordinatrommet er bakke-meter:** viewBox `0 0 widthM heightM`, 1 enhet = 1 m.
  GPS-projeksjonen (`utm.js`) antar det.
- **Symboler, streker og skrift er print-mm** (`intendedScale: 10000`). De små tallene
  er riktige.
- **Forkastet: å skalere koordinatrommet «×10».** Det bryter GPS, bakte
  mm→meter-omregninger og alt som leser `meta.widthM`.

## Detaljnivå på flater og linjer

- **Flatene forenkles ikke** (`POLYGON_FILTER.simplifyM` = 0), og heller ikke bekker. En
  vegetasjonsgrense er et navigasjonshåndtak, og full detalj koster bare 1–4 KB på et
  3 km-ark. Unntaket er naturreservat (3,0 × skala). Veier, stier, tog og kraftlinjer
  forenkles; kraftlinjene alene var 232 KB i Oslo uten.
- **Skal arket ned i størrelse, bruk `minAreaM2`** (skalerer med arealet): dropp små
  flater framfor å gjøre de synlige feil.
- **En grov OSM-sti viker for en detaljert rute** (`fjernGrovOsm` i `linjeDedup.js`,
  delt av app og headless). Uttynningen ellers spør bare om ruta ligger nær en linje, så
  en rett OSM-strek svelget DNT-ruta ved Sandtjern.
  - Gjelder bare stier, aldri kjøreveger, og bare med et spenn over 150 m.
  - Et segment faller når 85 % ligger innen 80 m av rutas korte spenn (≤ 100 m).
  - Vurder strekk for strekk, aldri hele stien. Resten står igjen som `<id>:<n>`.
  - Et grovt mellomstrekk som er dekket i begge ender, faller også (innen 250 m). En
    bit i enden kan være en parallell sti; et innkapslet strekk kan ikke.
- **Bymassen (522) regnes eksakt på et komprimert gitter** (`rektangelUnion` i
  `buildingMass.js`), over `EKSAKT_MAKS_CELLER` på et jevnt gitter. Prøvd og forlatt:
  `polygon-clipping` (16 s for 30 000 rektangler) og d3-contour-raster (12 s for én
  klynge på 11 364 bygg).

## Bygg-symbolet

- **Bygg under 500 m² er et orientert rektangel** (`byggRektangel.js`) med bygningens
  egen retning og mål. Prøvd og forlatt: et fast 13 × 13 m kvadrat, fordi et naust og en
  garasje ble like.
- **Sidene har et gulv: 10 m, uthus 7 m** (`BYGG_GULV_M`, `BYGG_GULV_UTHUS_M`). Ei hytte
  på 32 m² er 0,57 mm i 1:10 000. Gulvet må være en `Math.max`; ellers krymper store
  bygg til det.
- **Retningen er den som gir minst omsluttende areal, ikke lengste kant.** Et bygg med
  utbygg kan ha den lengste kanten på skrå av huskroppen.
- **Husene i bymassen lagres i `data-hus` på 522-gruppa** (`husData.js`), bare for 3D: fem
  heltall per hus, omriss for bygg over 500 m². Det er ett attributt og ingen noder, så
  2D-kartet koster det samme. Midtpunktet avgjør hvilken flis huset hører til. Bygg som er
  OSM-relasjoner er med her, men gårdsrommet fylles.
- **Bymasse krever minst fem bygg innen 15 m av hverandre** (`classifyBuildings`).
  Rektanglene gjelder de spredte byggene, som er dem man navigerer etter.

## Skjøtene mellom fliser

- **Høydekurvene regnes med én celle `kant` rundt utsnittet** (`fetchDEMMedKant`), og
  klippes etterpå (`klippLinje`). To fliser på samme rutenett møtes da i samme punkt.
- **Bare `buildContours` leser `dem.kant`.** DEM-et selv dekker utsnittet eksakt, som alt
  annet antar. Uten `kant` (headless, syntetisk, eldre kart) slutter kurvene en celle
  fra kanten.
- **Minstelengden måles før klippingen.** En kurve som fortsetter i naboflisa, skal ikke
  falle fordi biten her er kort.
- **Fliser i ulik oppløsning (5/10 m mot 20 m) møtes bare omtrent.**
- **Navnene står i et eget navnelag per flis** (`svg[data-navnelag]`, `loftNavn` i
  `kartflate/flis.js`), etter alle flisene. Flisa klipper alt i kanten.
- **Navnelaget er en nestet `<svg>` med flisas `x`, `y` og `viewBox`**, og `data-nabo` på
  naboene; `iFlis`, `nestedSvgOffset` og `lesSpokelsesNavn` hviler på det.
- **Et løftet lag kan ikke være innsettings-anker i flisa** (`loftet` i
  `virtuellArk.js`): `insertBefore` kaster på en node som ikke er barn.
- **`pakkUtArk` legger navnene tilbake i flisa** (paret på `x`/`y`), så eksport og
  3D-tekstur får kartfilas form.

## Kjente issues

- **WFS-kilder (Sjøkart, N50) svarer ikke alltid i nettleseren (CORS).** Kartet bygges
  uten; CI har full nettverkstilgang.
- **Diagnose-modus farger flatene etter kilde.** Bruk den når du lurer på hvem som
  tegnet noe.

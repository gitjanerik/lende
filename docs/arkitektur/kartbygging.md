# Slik bygges kartet: kilder, bygge-økt, OSM-fliser, N50-arket og skjøter

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).
Sier to avsnitt hver sin ting, gjelder det med høyest versjonsnummer.

## Arkitektur (oversikt)

- **Kart-pipelinen orkestreres fra `src/lib/createMapFlow.js`** —
  `buildMapFromCenter()` kjører Overpass + N50 + DEM parallelt, gater
  Sjøkart-WFS på DEM-resultat, og kaller `buildSvg` (`src/lib/mapBuilder.js`)
  gjennom en bygge-ØKT. Endringer i hvordan kartet bygges skal komme her.
- **Symbolisering**: datadrevet ISOM-katalog (`src/lib/isomCatalog.json`) via
  `src/lib/symbolizer.js`. All SVG-CSS scopes til `.isom-map`.
- **Terreng**: `demFetcher.js` (Kartverket WCS, multi-endpoint, CORS-trygg),
  `dem.js` (konturer/stup via d3-contour + Chaikin + DP),
  `seaFromDem.js`/`marineTopology.js` (autoritativ kystlinje).
  **Det finnes INGEN høydemodell-avledet vegetasjon.** `canopyHeight.js`
  (CHM = DOM − DTM) ble slettet i v2.3.0 med begrunnelsen «Ga aldri synlig
  skog-nyanse», men sto oppført her som kjernefil helt til v5.23.0 — les
  seksjonen om arealdekke under før du bygger noe som antar den.
- **Ruting på kartet**: `routing.js` (graphology), `useStifinner.js`
  (Stifinner + Runde i MapView), `gpxExport.js` (`buildRouteGpx`, brukt av MCP).
- **Views**: `MapHomeView.vue` (`/` — forsiden), `MapPickerView.vue`
  (`/nytt`), `MapView.vue` (`/kart/:id`), `LegendView.vue` (`/tegnforklaring`),
  `IkkeFunnetView.vue` (alt annet — se «404-siden» nederst).
- **Lagring**: IndexedDB — `lende-maps` (kart, `mapStorage.js`),
  `lende-dem-tiles` (`demTileCache.js`), `lende-cache`
  (`protectedAreaCache.js`). localStorage-nøkler prefikses `lende-`.
- **MCP-server**: `mcp/server.js` (15 verktøy: bygg_kart, planlegg_rute,
  eksporter_gpx, hoydeprofil, turrapport_svg m.fl.) + `mcp/headless.js`
  (linkedom-basert headless bygging). Importerer fra `../src/lib`.
  **Feilsøker du en rute som tar en absurd omvei: bygg kartet og kall
  `finn_stinett_brudd`.** Den bygger grafen med samme opsjoner som ruteren
  (`RUTE_GRAF_OPTS`) og lister hull i stinettet med posisjon, hullstørrelse og
  omveien de koster — se `src/lib/stinettBrudd.js`.

## ÉN bygge-økt per kart, og hva som ligger på kritisk sti

**`buildSvgClient.js` er en ØKT, ikke en funksjon (v7.7.14).** `apneByggeOkt()`
gir én langlivet worker for HELE byggingen av ett kart; `avslutt()` terminerer
den. Grunnen er terreng-først: det bygger samme ark to ganger — konturer alene,
så hele arket — og med en fersk worker per kall kostet det to struktur-kloner av
DEM-et (opptil 4 MB) og to komplette kontur-, stup- og topp-pass over et
rutenett som ikke hadde endret seg.

**Gjenbruken er KALLERENS beslutning, ikke workerens, og det er med vilje.**
Workeren kan ikke vite at kyst-oppgraderingen eller Terrarium-fyllet byttet ut
DEM-et; `createMapFlow` kan, med en identitets-sjekk (`dem === previewDem`).
Derfor `bygg(..., { gjenbrukDem })`. `buildSvg` tar imot `demDerived` og
returnerer sitt eget, og kryssjekker ekvidistansen — konturene er bakt for ÉN
verdi. Det som gjenbrukes er konturer, stupkanter og topper; DEM-sjøen er det
ikke, fordi previewen kjører med `skipDemSea: true` og fullbygget ikke gjør det.
**`demDerived` krysser aldri tråd-grensa** — den blir liggende i workeren, som
er hele poenget.

**Lagrings-DEM-et pakkes i workeren** (`pakkLagretDem` i `demSampling.js`:
downsample → `packDem` → `findHighestPoint`) og bufferet TRANSFERERES tilbake.
Det lå på hovedtråden, på fullt rutenett, én gang per bygg.

**Entry-registeret i `createMapFlow` har ÉN plass, og det er en snarvei — ikke
en cache.** `consumeMapEntry(id)` leverer den ferske entryen én gang til
`loadMap`, så MapView slipper å lese 1–5 MB ut av IndexedDB rett etter at vi
skrev dem dit (og finalize en gang til). Alt annet — gjenåpning, nabofliser, et
bygg brukeren navigerte vekk fra — går mot IndexedDB som før. Én plass fordi et
kart som aldri hentes ikke skal holde megabyte i live lenger enn til neste bygg.

**OVERPASS ER UTE AV DEN KRITISKE STIEN — se `docs/PLAN_OSM_UAVHENGIG.md`
(vedtatt nov. 2026, fase 1 i v7.9.35–38, fase 2 i v7.9.39 + v8.0.0).** De
offentlige speilene er målt nede eller strupet (2 plasser per IP på
overpass-api.de).

**OSM KOMMER FRA BAKTE FLISER (v8.0.0), og Overpass er reserven.**
`fetchOsm` (`lib/osmKilde.js`) er inngangen for appen og headless — ikke
`fetchOverpass`. Fem ting er lette å «rydde» bort:
1. **Flisene har Overpass' `out geom`-form**, så `mapBuilder` er urørt. Utvalget
   leses av `buildOverpassQuery` (`osmSelektorer` i `lib/osmFlis.js`): en ny
   linje i spørringen kommer med ved neste bake. Baken er
   `scripts/bygg-osm-fliser.mjs`, månedlig (den 1.) i `bygg-osm-fliser.yml`.
   Cron-en og `OSM_BAKE_PLAN` (som «Om appen» viser neste kjøring fra) holdes
   like av en test.
2. **Et element står i flisene STREKENE krysser** (`flisNoklerForElement`), og
   klienten tar med det Overpass ville tatt med (`elementIBbox`: en strek
   krysser kartet) — ikke det som har overlappende BOKS. Med boks-regelen kom
   lange kraftlinjer og ferjeruter utenfor kartet med.
3. **Store elementer i flere fliser står ÉN gang i `delt/`** og flisene peker på
   dem (`delte`). Et manglende delt element gjør hele hentingen ugyldig — et
   halvt svar er et kart med hull og ingen feilmelding.
4. **R2 har PAKKER, ikke fliser** (`lib/osmPakke.js`, delt med proxy-Workeren
   `/osm/`). Cloudflares API tar 1 200 kall per fem minutter, og én PUT per flis
   ville tatt timer. Manifestet skrives SIST og bærer `prefiks` til baken; de to
   siste bakene beholdes.
5. **Fasit og probene ber om `osmKilde: 'overpass'`** (headless' standard), MCP
   om `'auto'`. `fasit-kart.js --osm fliser --mot <overpass.json>` er
   verifiseringen: samme kart, samme dag, to transporter.
`meta.osmStatus` sier hvem som svarte (Utvikler-fanen, rad «OSM»).

**N50-ARKET (v7.9.35, `lib/n50Ark.js`).** Terreng-først har nå TRE trinn: DEM-
previewen, så N50-arket når OSM ikke har svart innen `OSM_VENT_MS` (4 s) etter
at DEM + vann + N50-sti er inne, så OSM-arket. Fire ting er lette å «rydde» bort:
1. **Finalize kommer i to ledd.** Den første resolver med N50-arket og legger
   OSM-arket i `mapFinalizers` som NESTE; `consumeTerrainFinalize` konsumerer på
   nytt etter re-renderen når entryen har `utenOsm`. En kaller som bare venter
   på `finalize` får N50-arket, ikke det ferdige kartet.
2. **N50-arket lagres som `partial` med `utenOsm`.** Lukkes appen før OSM kommer,
   tilbyr kartet «Fullfør» som et avbrutt bygg. `detailsFailed`/`mapIsPartial`
   er `'n50'` (ikke `true`) når N50-arket står, så banneret sier hva kartet
   faktisk viser. Merk at `a && !b && c`-uttrykk i malen MÅ ha strengen sist.
3. **Saltvanns-halvdelen av kyst-gaten kommer fra HAVMASKEN (v7.9.37,
   `lib/havmaske.js`)**, ikke fra Overpass. Masken er N50 Arealdekke «Havflate»
   rasterisert til ~1 km-celler («all touched»), én bit per celle, i
   `public/data/n50-hav/` — bakt med `bygg-n50-areal.yml` og `typer = hav`
   (`scripts/bygg-havmaske.mjs`). Kystlinje-proben mot Overpass fyres BARE når
   masken svarer null (ikke bakt, offline, utenfor rutenettet), og
   `kystStatus.saltvannKilde` sier hvem som svarte. DEM-havflaten er fortsatt
   et krav — masken alene kan ikke gjøre et innlandskart til kyst, så en falsk
   DEM-sjø (Hattfjelldal) er fortsatt utelukket. Rutenettet dekker bare
   fastlandet (57,5–71,5° N, 4–32° Ø); Svalbard faller til Overpass. Ingen
   egen workflow, med vilje: `workflow_dispatch` krever at fila finnes på
   master, og baken bruker samme nedlasting som arealdekket.
4. **Vegene (v7.9.36) brukes BARE i N50-arket.** De bakes med `--lag veg` til
   `public/data/n50-veg/` — egen katalog av samme grunn som `n50-vann`: et
   manifest er klientens cache-nøkkel. Fliser i v3-formatet (flagg-byte for
   tunnel/bru); sti-flisene er fortsatt v2. Der OSM er inne, er OSM autoritativ
   for veger, og en N50-veg ved siden av OSM-tvillingen er en dobbel strek.
**Kant-utvidelsen bruker `n50Ark: true` (v7.9.38)**, ikke terreng-først: ingen
preview, men samme frist. Kommer ikke OSM, lagres N50-arket som flisa
(`partial` + `utenOsm`) og `osmArk` returneres som et løfte — flisa teller som
ferdig, og mosaikken tegnes på nytt ÉN gang når alle OSM-arkene har svart
(`tegnOsmArkNaarDeKommer`). OSM-arket lagres IKKE om flisa er kappet bort i
mellomtida, ellers ville kappingen blitt opphevet av et bakgrunnsbygg. Headless har
`osm: 'krev' | 'fallback' | 'av'`; MCP-verktøyene bruker `fallback`, fasit og
probene `krev` — de måler OSM-pipelinen og skal ikke få et N50-ark i stedet.
**`fallback` har en FRIST (v10.0.1, `OSM_FRIST_FALLBACK_MS` = 45 s, flisene og
Overpass til sammen).** Et Overpass som henger feiler ikke: fire forsøk à 60 s
er over fire minutter, og «Deploy MCP-worker» var rød ni ganger på rad på det.
**MCP-Workeren henter flisene gjennom en SERVICE-BINDING (v10.0.3, `PROXY` →
`lende-proxy` i `wrangler.toml`, `osmFlisHent` i headless):** et vanlig `fetch`
fra én workers.dev-Worker til en annen gir 404, og fram til v10.0.3 var den
derfor alltid på Overpass. `bygg_kart` svarer med `osm: { kilde, flisFeil,
feil }`, og røyktesten etter deploy KREVER `kilde: fliser` — flisene er våre
egne. Lokalt i workerd finnes ikke bindingen, og da er det Overpass.
**Røyktesten maskerer HVERT token i `LENDE_AI_TOKENS` (`::add-mask::`, v10.0.2):**
GitHub maskerer hemmeligheten bare som helhet, og svarene bærer `?token=` i
fil-adressene.

**Kritisk sti er OSM + DEM + VANN, og bare det.** Sekundærkildene (Sjøkart,
kulturminner, Turrutebasen, N50-sti, N50-areal) får et RESTBUDSJETT på 5 s målt
fra at kritisk sti er inne. De fyres alle ved t = 0, altså parallelt med
Overpass — som er flaskehalsen (81–97 % av tida) — så når budsjettet starter har
de allerede hatt hele Overpass-tida på seg. Budsjettet biter derfor bare når en
tjeneste HENGER, og det var nøyaktig der én treg tredjepart holdt hele kartet
(kulturminner kunne bruke 12 s × 3 forsøk × 20 sider). Legger du til en ny
kilde, er spørsmålet hvilken av de to den er — avgjør den om kartet er LESBART,
eller fyller den inn?

**TETTHETS-SONDERINGEN ER SPEKULATIV I TERRENG-FØRST (v9.0.14).** Den er en
Overpass-spørring med 8 s tak og holdt hele bygget. Nå fyres den ved t = 0
sammen med hentingene, som antar at bredden står. Beslutningen tas når
probe-DEM-et er inne, med frist `TETTHET_FRIST_MS` (1,5 s fra start): må
bredden kappes, avbrytes hentingene (`indreStopp`, ikke kallerens signal) og
`buildMapFromCenter` kaller seg selv med `probe` satt. Et svar ETTER fristen
endrer bare `detaljNivaa` — bredden kan ikke kappes når previewen er lagret.
Uten terreng-først, og med `probe` fra pickeren, blokkerer den som før.

**TURRUTEBASEN HAR SITT EGET BUDSJETT PÅ 1 s (v9.0.15, `TURRUTE_BUDSJETT_MS`)**,
skiløypene likeså. Målt til 8–25 s i fem av sju bygg: den rakk aldri fram innen
5 s, men holdt kartet i alle fem. **Bymassen (522) regnes EKSAKT på et
komprimert gitter fra v9.0.17** (`rektangelUnion` i `buildingMass.js`):
rektanglene er akse-justerte, så `polygon-clipping` trengs ikke — den var 5 ms
per klynge på en telefon og 16 s for 30 000 rektangler i ett kall. Over
`EKSAKT_MAKS_CELLER` festes kantene til et jevnt gitter først (v9.0.21);
d3-contour-rasteret er fjernet — 12 s for én klynge på 11 364 bygg. **Ferskvann mot
DEM-sjø har en forhåndssjekk på boks-areal** (`mostlyFreshwater` i `mapBuilder`):
uten den klippes hele fjorden mot hver innsjø, 5,8 s i Sandvika. `timings` fra `buildSvg` har løpende
fasemerker (`@…`) i perf-linja.

**Terreng-først-previewen bygges fra PROBE-DEM-et, ikke kjerne-DEM-et.** Kjernen
venter på kyst-signalet og så på en ny WCS-henting i 5/10 m, altså to rundturer
til før «terrenget straks» kan tegnes på et kystkart. Fullbygget bruker det
oppgraderte + Terrarium-fylte DEM-et og overskriver previewen.

**Kystlinje-proben fyres ved t = 0.** DEM-havflaten er fortsatt et KRAV, men
ikke lenger en STARTPORT: `hasNearSeaLevelPixels` leses som et
kortslutnings-nei etter at proben er i gang. Sjøkart gates på samme promise og
starter derfor like tidlig.

**NVE Innsjødatabasen spørres ÉN gang.** `fetchN50Water` (query) og
`fetchNveLakePolygons` (identify) treffer samme database på to måter, og
identify mister øy-hullene. Fram til v7.7.14 ble begge fyrt hvert bygg og
identify-svaret kastet i `vannMerge` der query hadde dekning. Identify er nå en
ekte fallback — den fyres bare når query kom tomhendt tilbake.

**N50-flisene caches av service workeren, i en UVERSJONERT cache** (`lende-n50`,
samme begrunnelse som `lende-data`: en deploy skal ikke koste brukeren 100+ MB).
Filnavnene er faste, så cache-first krever en nøkkel: klienten henger en
manifest-hash på hver flis-URL (`lib/n50FlisNokkel.js`), og en ny bake blir
dermed en cache-bom i stedet for et gammelt svar. Service workeren forstår
ingenting om N50 — den ser bare en annen URL. Manifestet selv er network-first;
det ER nøkkelen, og en gammel manifest ville skjult både nye fliser og ny
nøkkel. Gamle nøkler for samme flis ryddes når den nye lagres.

**Overpass-kappløpet avgjør vinneren på SVAR-HODENE**, ikke på ferdig parset
JSON: `Promise.any` over `res.json()` lot alle tre speilene strømme 0,4–5 MB
hver før noen tapte. **DEM-hedgen måles på tid til FØRSTE BYTE** av samme grunn
— et 4 MB kyst-DEM bruker lett mer enn hedge-forsinkelsen bare på kroppen, så
det gamle målet fyrte fallback-endepunktet på nøyaktig de hentingene som var
dyrest fra før.

**Rasterisert bakgrunn er VURDERT OG FORKASTET (v7.7.14).** Turkartet er ren
SVG, «genetisk» og med vilje — Lende skal ikke være som andre kartapper. De
eneste raster-unntakene er de som alt finnes: det røde crosshair-ikonet ved
lang-trykk og det mjuke relieffet (hillshade). Ikke foreslå hybrid igjen.

## enheter i kart-SVG-en (IKKE skaler koordinatrommet)

1. **Geometri/koordinatrom = METER.** viewBox er `0 0 widthM heightM` i
   bakke-meter. GPS-projeksjonen (`utm.js`) antar 1 SVG-enhet = 1 m.
2. **Symbol-/strek-/font-størrelser = mm (print-mm)** i `isomCatalog.json`
   (`intendedScale: 10000`). `mm` er en CSS-absolutt enhet — de små tallene
   er små med hensikt (ISOM print-spec).

Ikke skaler koordinatrommet «×10» — vurdert og forkastet (bryter GPS,
bakte mm→meter-konverteringer og `meta.widthM`-konsumenter).

## OSM-detalj og bygg-symbolet

**FLATENE FORENKLES IKKE LENGER (v7.9.1).** `POLYGON_FILTER.simplifyM` i
`mapBuilder` er 0 for vann, myr, skog, eng, aker, åpen, bygning og kirkegård,
og `LINE_SIMPLIFY.bekk` likeså. **LINJENE beholder sin** — en kraftlinje er
nesten rette spenn mellom master og var 232 KB i Oslo uten forenkling, og vei,
sti og tog står også urørt.

Historikken gikk hele tida samme vei: v8.9.30 senket bygnings-toleransen fordi
DP 3,0 kollapset hjørnene på små rektangler, v11.0.47 bandt vegetasjonen til
bakke-meter fordi en toleranse som vokste med arket blobbet
vegetasjonsgrensene mens konturene holdt seg skarpe. Begge ganger var svaret
mindre forenkling, og begrunnelsen den samme: en vegetasjonsgrense er et
NAVIGASJONS-HÅNDTAK. Nå er kostnaden målt i stedet for antatt — full
OSM-detalj er 2–17 % flere hjørner, altså **+1–4 KB på et 3 km-ark**, mot
konturenes 50,9 % av arket. **`minAreaM2` beholder areal-skaleringen**: å
DROPPE hele små flater er den legitime perf-leveren, mens forenklingen gjorde
de synlige tingene feil.

**EN GROV OSM-STI VIKER FOR EN DETALJERT RUTE (v7.9.10, per strekk fra
v7.9.11)** (`fjernGrovOsm` i `lib/linjeDedup.js`, delt av app og headless).
Uttynningen av Turrutebasen/N50 mot OSM spør bare om ruta ligger NÆR en linje
vi tegner, ikke om linja er god nok — og en OSM-sti med 400 m mellom punktene
svelget DNT-ruta som buktet seg rundt den ved Sandtjern. Portene: bare stier
(ikke veger), bare med et spenn over 150 m, og bare de SEGMENTENE av OSM-stien
som ligger minst 85 % innenfor 80 m av en rutes KORTE spenn (≤ 100 m).
**Begge sider vurderes strekk for strekk, og det er målt:** v7.9.10 krevde at
hele stien var dekket og hele ruta fin, og ved Sandtjern dekket N50 bare den
nordre halvdelen — så regelen slo aldri inn, og streken sør for tjernet sto.
En delvis dekket sti kappes derfor til bitene som står igjen (id `<id>:<n>`).
**Et grovt mellomstrekk DEKKET I BEGGE ENDER faller også** (`GROV_BRO_TOL_M` =
250 m, bare spenn over 100 m): ved Sandtjern lå segment 5–7 110–215 m fra
DNT-ruta, og uten den regelen sto streken igjen mellom to kappede biter. Porten
er innkapslingen — en forskjøvet bit i ENDEN kan være en parallell sti, et
strekk inne i samme way som ruta følger før og etter kan ikke det.

**BYGG UNDER 500 m² ER ET ORIENTERT REKTANGEL, IKKE ET FAST KVADRAT (v7.9.1)**
(`lib/byggRektangel.js`, ren og testet). Fram til v7.9.1 fikk hvert bygg under
terskelen et akse-justert 13 × 13 m kvadrat på centroiden. Terskelen høres
liten ut, men et vanlig hus er 100–200 m² og ei hytte 32–100 — så i praksis
gjaldt det **hver eneste frittliggende bygning i marka**, og et langt naust så
ut som en firkantet hytte som så ut som en garasje.

**NORMALISERINGEN ER BEHOLDT, og det er ikke en halv løsning.** Ei hytte på
32 m² er 5,7 × 5,7 m = 0,57 mm i 1:10 000 — under en millimeter, og lett
maskert av en sti som går forbi. Kvadratet var bevisst overdimensjonert for
lesbarhet, samme slag valg som symbolstørrelsene i ISOM-katalogen. Det som er
fjernet er at normaliseringen også kastet informasjon vi HADDE. Nå er den bare
et GULV (`BYGG_GULV_M` = 10 m, `BYGG_GULV_UTHUS_M` = 7 m): er bygget stort nok,
tegnes det som det står. **Gulvet må være en `Math.max`** — uten den krymper
det store bygg ned til gulvet, som er stikk motsatt av hensikten, og feilen
ville sett ut som om alle bygg ble like igjen.

**RETNINGEN FINNES VED MINSTE AREAL, IKKE VED LENGSTE KANT.** Lengste kant er
det nærliggende valget og riktig for et rent rektangel, men et bygg med utbygg
har sin lengste ENKELTKANT på skrå av huskroppen — og da står symbolet feil
vei. Vi prøver hver kant som kandidat-retning og tar den som gir minst
omsluttende areal (den klassiske MABR-egenskapen). Ringene har ~11 punkter, så
O(n²) er noen hundre operasjoner per bygg.

**522-BYMASSEN ER URØRT.** Klyngeregelen (`classifyBuildings`,
`neighborRadiusM` 15, `minClusterSize` 5) er ikke endret — dette gjelder de
SPREDTE byggene, som er de eneste man navigerer etter. `klassifiserSmaabygg`
og `data-bygg` er også uendret: geometrien har gjort uthuset mindre, CSS-en
setter vekten.

## OSM-worker og forhåndshenting (v9.0.50)

`fetchOsm` går gjennom `lib/osmFlisKlient.js`: en langlivet worker henter,
parser og slår sammen flisene og svarer med JSON-TEKST for utsnittet (flisene
dekker mer enn kartet, så én `JSON.parse` av det sammenslåtte er billigere enn
en struktur-klone). Tre ting er lette å «rydde» bort:
1. **Bare en worker som ikke STARTER gir reserve på hovedtråden.** En feil fra
   hentingen kastes videre, så `fetchOsm` går til Overpass og ikke til flisene
   en gang til.
2. **Pågående nedlastinger deles** (`underveis` i `osmFlisFetcher`,
   `demUnderveis` i `demTileCache`) og eies av FØRSTE kallers signal. Skjemaet
   avbryter derfor ikke forhåndshentingen når bygget starter
   (`stoppForhaand({ slipp: true })`) — bygget venter på de samme filene.
3. **Forhåndshentingen (`forhaandshentKartdata`) regner bboksen som bygget**,
   uten tetthets-kapping. Den varmer ikke standardsenteret, og ikke med
   `saveData`. Høydekurvene spores av `lib/hoydekurveSpor.js` (v9.0.49), som
   skal gi d3-contours ringer eksakt — testen krever dyp likhet.

## Skjøtene mellom fliser (v10.1.1)

**Høydekurvene regnes med én celle `kant` rundt utsnittet.** `fetchDEMMedKant`
(`demTileCache.js`) henter utsnittet pluss én celle og legger de avskårne
cellene ved som `dem.kant` (`{ n, s, v, o }`); `buildContours` setter dem på
igjen, regner kurvene og klipper mot utsnittet (`klippLinje`). To fliser på
samme rutenett har da de samme cellene i skjøten, og kurvene ender i samme
punkt. Tre ting er lette å «rydde» bort:
1. **Bare `buildContours` leser `kant`.** DEM-et selv dekker utsnittet eksakt,
   som alt annet antar. Uten `kant` (headless, syntetisk DEM, eldre kart) er
   oppførselen som før: kurvene slutter en celle fra kanten.
2. **Minstelengden måles FØR klippingen.** En kurve som fortsetter i naboflisa
   skal ikke falle fordi biten på denne sida er kort.
3. **Forhåndshentingen henter samme utvidede utsnitt** (`forhaandshentKartdata`),
   ellers deler ikke bygget nedlastingen med varmingen.
Fliser i ulik oppløsning (kyst-oppgradert 5/10 m mot 20 m) møtes bare omtrent.

**Navnene står i et eget navnelag per flis** (`svg[data-navnelag]`, `navnRot`
på flisa, `loftNavn` i `lib/kartflate/flis.js`). Flisa er en nestet `<svg>` og
klipper alt i kanten; lagene som bare bærer tekst løftes derfor ut i en
uklippet `<svg>` på samme plass, og navnelagene står etter ALLE flisene. Tre
ting er lette å «rydde» bort:
1. **Navnelaget er en nestet `<svg>` med flisas `x`, `y` og `viewBox`**, og
   `data-nabo` på naboene. Da virker `iFlis`, `nestedSvgOffset` og
   `lesSpokelsesNavn` uendret.
2. **Et løftet lag kan ikke være innsettings-anker i flisa** (`loftet` i
   `VirtuellArk.oppdater`): `insertBefore` kaster på en node som ikke er barn.
3. **`pakkUtArk` legger navnene tilbake i flisa** (paret på `x`/`y`), så
   eksporten og 3D-teksturen får kartfilas form.

## Kjente issues

- WFS-kilder (Sjøkart/N50) leverer ikke alltid i nettleser (CORS) — graceful
  fallback finnes; CI har full nettverkstilgang.
- Diagnose-modus i drawer («Visning») farger polygoner etter kilde.

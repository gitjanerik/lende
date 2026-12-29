# CLAUDE.md — Prosjektkontekst for Claude Code

## Hva er Lende?

Lende er en Vue 3-mobilapp for **turkart**. Den bygger
ISOM 2017-2-inspirerte sportskart fra ekte norske kartdata (Kartverket WCS
DTM + DOM, OSM Overpass, N50, Sjøkart-WFS, NVE, Naturbase m.fl.) og rendrer
print-kvalitets SVG. Ruter finnes PÅ kartet (Stifinner og Runde); den egne
ruteplanleggeren (`/rute`) ble slettet i v9.0.2.

Prosjektet ble skilt ut fra `gitjanerik/svg-insights` (v12.1.67, juli 2026) —
tegne- og font-sporene ble igjen der, CurveBall-spillet ble fjernet. Historikk
eldre enn v1.0.0 ligger i svg-insights sin git-logg og CHANGELOG.

## Sync-modell — origin er sannheten

Lite, privat prosjekt der eieren mest jobber fra mobil/web. Hver Claude
Code-sesjon kjører i en fersk sandkasse — alt som ikke er pushet til origin
er borte. Derfor: **origin/master er alltid kilden, lokal state følger.**

### Sesjons-oppstart — ALLTID, før noe annet

```bash
git fetch origin
git branch -f master origin/master
```

Står du på en feature-branch basert på stale master: `git rebase origin/master`.

### Ny feature-branch — ALLTID fra origin/master

```bash
git fetch origin
git checkout -b claude/<navn> origin/master
```

### Sesjons-avslutning — ALLTID push

```bash
git push -u origin <branch>
```

Commits på lokal master er en bug — stopp og spør brukeren før push.

## Viktige kommandoer

```bash
npm run dev        # Utviklingsserver (port 5173)
npm run test       # Vitest (~130 filer, tester ligger ved siden av kilden)
npm run build      # Produksjonsbygg
npm run mcp        # MCP-server (stdio) — kart/rute-verktøy for Claude
npm run fasit      # Fasit: seks ekte kart mot invarianter (krever nett, ~1 min)
npm run royk       # Røyktest: monterer MapView i Chromium og trykker på domenene
                   # (`-- --bare=<regex> --hoppbygg` kjører bare de sjekkene
                   # navnet matcher — til feilsøking av én sjekk, ikke som gate)
npm run royk:ruter # Alle ruter, alle redirects og boot-gjenopptaket i Chromium
npm run royk:n50ark # N50-arket med Overpass blokkert, mot ekte Kartverket (nett);
                   # bygger også gjennom appen
npm run royk:kartflate # Porten for kartflata: ni fliser i appen med berøring,
                   # noder i DOM-en og skrivinger per bilde, og utsnittet mot
                   # hele arket piksel for piksel. Mot dist/ — `npm run build` først
npm run navnediff  # Hva forsvant ut av MapView i denne endringen — og hvem overtok
npm run frie -- <fil>  # Refererer en fersk composable noe den ikke har fått inn?
npm run vedlikehold    # Sårbarheter, utdaterte pakker og versjonsdrift mellom
                       # de fire katalogene
npm run bygg:stjerner  # Baker stjernekatalogen for 3D-natthimmelen fra HYG.
                       # Kjør bare når utvalget eller stjernebildene endres.
npm run bygg:innsjodybder  # Baker maksdyp for NVEs dybdekartlagte innsjøer
                       # (kjøres i CI, bygg-innsjodybder.yml — NVE gir 403 her).
npm run boot:workers   # Starter Cloudflare-Workerne i workerd. Rører du src/lib
                       # eller mcp/headless.js, kjør denne — se «Workerne» under.
npm run mcp:protokoll  # Kjører MCP-protokollen mot lende-mcp i workerd:
                       # initialize → tools/list → tools/call. Rører du et
                       # verktøys skjema eller MCP-SDK-en, kjør denne.
```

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

## Viktig arkitektur-merknad — ÉN bygge-økt per kart, og hva som ligger på kritisk sti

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

## Viktig arkitektur-merknad — enheter i kart-SVG-en (IKKE skaler koordinatrommet)

1. **Geometri/koordinatrom = METER.** viewBox er `0 0 widthM heightM` i
   bakke-meter. GPS-projeksjonen (`utm.js`) antar 1 SVG-enhet = 1 m.
2. **Symbol-/strek-/font-størrelser = mm (print-mm)** i `isomCatalog.json`
   (`intendedScale: 10000`). `mm` er en CSS-absolutt enhet — de små tallene
   er små med hensikt (ISOM print-spec).

Ikke skaler koordinatrommet «×10» — vurdert og forkastet (bryter GPS,
bakte mm→meter-konverteringer og `meta.widthM`-konsumenter).

## Viktig arkitektur-merknad — vann/sjø-stack

**Bakgrunnen ER land** (ISOM 001 kremgul). Vann males oppå i lag:
DEM-sjø (`seaFromDem.js`, primær, CORS-trygg) → Sjøkart Dybdeareal (307) →
N50/NVE-innsjø → N50-elveflater → OSM-vann. `marineTopology.js` bygger ÉN
autoritativ sjø-geometri; ISOM 307 klippes mot den.

**UTEN BRUKBART DEM KOMMER SJØEN FRA OSM-KYSTLINJA (v9.0.13,
`lib/kystlinjeSjo.js`).** Feiler WCS, er DEM-et syntetisk og har ingen havflate
— Drammensfjorden ble tegnet som land. `mapBuilder` bygger da sjøflata av
`natural=coastline` (land til venstre → lukk med klokka langs kartkanten) og
legger den i `demSeaPolygons`; `meta.sjoKilde` sier `'kystlinje'`. Kyst-gaten i
`createMapFlow` lar saltvanns-halvdelen avgjøre alene når PROBEN er syntetisk —
det finnes da ingen falsk DEM-sjø å verne mot. Med ekte DEM kjøres ingenting av
dette. En løs kystlinje-ende inne i kartet gir null: ingen sjø er bedre enn en
halv.

**Sammenslåingen bor i `lib/vannMerge.js` — ÉN fil, delt av appen
(`createMapFlow`) og headless (`mcp/headless.js`, som MCP-serveren og fasiten
bygger gjennom).** Regelen er at en kilde er autoritativ for DET DEN LEVERER og
ikke noe mer: `fetchN50Water` het en gang hele N50-vannstacken (Havflate +
Innsjø + ElvBekk), men er siden juli 2026 NVE Innsjødatabasen — innsjøer alene.
Flaggene som styrer undertrykkelse avledes derfor av kildens FAKTISKE innhold
(`vannKildeFlagg`), ikke av at den svarte. Gjør du den om igjen: legger du til en
kilde med elver, skal `harBekk` bli sann av seg selv. Fram til v5.18.3 hadde
headless en egen, grovere variant som kastet alt OSM-vann straks kilden ga én
innsjø — MCP-bygde kart mistet bekker, elveflater og halve innsjø-settet uten at
noen gate så det. Land-mask (union av alt
vann) hindrer konturer/vegetasjon over vann. OSM multipolygon-relations MÅ
ring-sys via `assembleRelationRings` i `mapBuilder.js` (ellers wedge-artefakter).

**N50-ELVEFLATENE KOM I v7.9.0, OG DE SNUDDE DEN ENE REGELEN SOM STO SOM
ABSOLUTT.** `filterOsmWaterElements` sa «elveFLATER (`isFlowingWaterArea`)
beholdes ALLTID», og det var regresjons-vakten fra v5.18.3: uten den forsvant
Drammenselva (`natural=water` + `water=river`) så snart NVE svarte, og igjen sto
bare den hårtynne `waterway=river`-senterlinja. Men regelen var aldri «elveflater
er hellige» — den var den samme som alt annet her: **kilden er autoritativ for
DET DEN LEVERER**, og NVE Innsjødatabasen leverer ingen elver. N50 Arealdekke
leverer 21 313 av dem, så der gjelder nå samme per-flate-dekningstest som for
innsjøene (`n50ElvRings`). Uten ringene er oppførselen byte-identisk med før.

**ELVERINGENE BLANDES IKKE INN I `n50WaterRings`, og det er med vilje.** De to
undertrykker hver sin ting — elveflater mot innsjøflater. Én felles liste ville
latt en elv drepe innsjøen ved sitt eget utløp, og omvendt. `harElveflate` er
porten, og den avledes av INNHOLD som de tre andre flaggene.

**BEKKE- OG ELVELINJENE FRA OSM STÅR URØRT.** Det er de smale løpene N50 ikke
har som flate, og de er halve grunnen til at elveflatene er verdt å ha: flata
viser hvor elva er bred nok til å bety noe, linja viser resten.

**FLISENE HAR SIN EGEN KATALOG** (`public/data/n50-vann/`, `fetchN50Vann` i
`n50ArealFetcher.js`), ikke en delt med arealdekket. Formatet (`n50ArealPakke`)
er derimot DELT — en flate med hull er en flate med hull. Grunnen til at
katalogene ikke er det, står under «arealdekke». **Elementene må ha samme form
som `polygonToElement` i `n50Fetcher.js` gir dem** (`_source: 'n50'`, hull som
relation(outer+inner)) og MÅ IKKE gå gjennom `n50ArealTilElementer`, som henger
`lende:n50areal` på alt den lager — en elveflate med den taggen leses som
arealdekke av `arealMerge`. `water=river` er heller ikke pynt: uten undertypen
er `isFlowingWaterArea` false, og da kaller søket og chatten Glomma «Innsjø uten
navn (~3,4 km²)».

**INNSJØENE ER FORTSATT NVE, OG DET ER MÅLT.** `innsjo` har plass i flis-formatet
(bakerst, sammen med `elv`), men bakes ikke. Elv alene er 3,9 MB; elv pluss
innsjø er 35,6 MB — innsjøene er 89 % av kostnaden, og de gir ingen ny
informasjon, siden NVE live ER N50-geometrien (IoU 0,92–0,97 mot rå N50, målt på
fire ark inkludert Finnmark). Skal de likevel bakes en dag, er det ett
workflow-trykk: klienten leser dem alt. Se `docs/VANN_VURDERING.md`.

**INNSJØDYBDEN ER BAKT, IKKE HENTET (v8.0.18).** `lib/innsjoDybde.js` slår
opp maksdyp på `vatnlnr` i den genererte `innsjoDybderData.js` (NVE
Innsjodatabase2, lag 4 «Dybdekart»). Laget innsjøflatene kommer fra (lag 5)
har bare flagget `dybdekart = 'J'`, så `vatnlnr` MÅ stå i `OUT_FIELDS` i
`n50Fetcher` — ellers forsvinner etikettene uten en lyd. Tallet emitteres som
detalj-laget `innsjodybde` og følger `dybde`. Målt i nov. 2026
(`probe-innsjo-dybde`): 607 av 267 194 innsjøer har dybdekart. Lag 2
«DybdeKurve» bakes til én fil per innsjø i `public/data/innsjo-dybde/`
(`lib/innsjoKurver.js`, 518 innsjøer, 16 MB), og 4. kolonne i tabellen sier
hvem som har en.

**INNSJØ-VOLUMET I 3D ER EN OPSJON PÅ `create3dScene` (v8.0.19)**, ikke en
egen scene — som regelen under «Arkitektur-gjeld» krever. Tre ting er lette å
«rydde» bort: (1) bare MESHEN bygges av det senkede DEM-et (`terrengDem` i
sceneCore); høydekurvene, nålene, stiene og kameragulvet bruker det ekte, ellers
står en nål på bunnen og kurvene tegner 90-meterskoten under vann. (2) Bunnen
regnes på terrengets DESIMERTE gitter, fordi verteks-toningen (`tonBunn`) er
indeksert på det. (3) Viseren åpner i dagmodus med en innsjø, uansett klokka:
nattmodus skjuler nettopp det volumet finnes for å vise. Knappen på 2D-kartet
leser `meta.innsjoVolum` (byggeren, ikke DOM-en) og står i ALLE kartstiler fra
v8.0.28 — bare maksdyp-etikettene er Padling. 3D-teksturen er det kartet man
ser, så dykket beholder brukerens kartstil; ingen inngang bytter den.

**DYKKET (v8.0.22) ER EN KAMERAPOSE I SAMME SCENE, ikke en egen visning**
(`lib/tour3d/innsjoDykk.js`, ren). Tre ting er lette å «rydde» bort: (1) under
vann er gulvet den SENKEDE bunnen (`undervannsGulv` via `freeRig.settGulv`). Det
ekte DEM-et har innsjøspeilet flatt, så det vanlige gulvet løfter kameraet opp
gjennom flata i første bilde. (2) Disen, bakgrunnen og himmelens synlighet eies av
`sceneCore.setUnderVann`. `setVaer` skriver i `foerVann` mens man er under, ellers
ville et værbytte ha skrudd disen tilbake midt i dykket. (3) Mørket er et
CSS-overlegg i Viewer3D og ikke en lysmodell, med tak på `MORKE_TAK`. Ekte vann
er svart lenge før 288 m, men da ser man ingenting.
**Disen på terrenget regner bare VANN-strekningen (v9.0.61):** `vannDis` i
sceneCore bytter ut `fog_fragment` og ganger dybden med andelen av sikt-linja
under flata, så land over vannet står klart sett nedenfra. Strandlinja er
utenfor disen under vann, og natthimmelen skjules der.
Bunnen må skyggelegges av relieffet (`bunnRelieff`, v8.0.25). Terrenget er
`MeshBasicMaterial` uten lys, så med bare dybdetoning er bunnen en jevn gradient
uten form. Dykketuren (`dykkeTur` + `bratteVegg`) er steg i den samme
`freeRig.spillSekvens`. Stegene kan bære sin egen `azimut`, og freeRig går
korteste vei rundt.
Fra v8.0.26 går turen langs den dype renna når innsjøen har en (`dypRenne`:
lang og smal, ellers null og veggen), og ender i fugleperspektiv med blikket
på dykke-ringen (`fuglePose`). To ting er lette å «rydde» bort: (1) under turen
er ORBITEN AV (`friBlikk`) og brukerens drag legges som et utslag oppå banens
blikk. Med orbiten på samler OrbitControls opp draget og kaster kameraet når
banen slutter. (2) `underVann` til `spillSekvens` er en FUNKSJON for turen,
fordi turen kan avbrytes over eller under flata. Fra v8.0.27 starter turen av
seg selv etter nedstigningen (`AUTOTUR_MS`, ikke med redusert bevegelse) og har
pause (`freeRig.settPause`), som holder banen men ikke blikket.
Tempoet (v8.0.29) er en multiplikator på SEKVENSENS klokke (`freeRig.settTempo`,
`scene3d.settDykkeTempo`), ikke på stegenes `tid` — da kan det byttes midt i et
steg uten hopp, og det huskes for turer som starter av seg selv. Gjelder bare
svømmeturen; gåturen har sine egne 64/128/256×.

**SVØMMETUREN ENDER DER DEN BEGYNTE (v9.0.4).** Starten er alltid innsjøens
dypeste punkt, så `dykkeTur` går tur/retur (fase `vend`) og stopper der
(`dyp`, `DYP_STOPP_S`) før oppstigningen; viseren viser stoppet som et
turstopp-kort, og X-en kaller `fortsettDykk` (`freeRig.hoppSteg`). Et stort
basseng får i stedet en RUNDTUR (`bassengRunde`, `lukket: true`): ytterste
dype punkt i hver sektor rundt start, bundet sammen med veier gjennom vannet.
Den regnes på et GROVERE gitter (`maksCeller`) der hver celle står i sitt
dypeste punkt — flere fulle søk over hele gitteret er sekunder på en telefon.
Bassenget er det som ligger i 3D-utsnittet; runden går ikke utenfor kartet.

**NÅLEKORTET I 3D HAR «OM STEDET» (v9.0.4)**, lukket som standard. Oppslaget
bor i `lib/stedsInfo.js`, delt med infopanelet (`useContextLookups`). Kortet
krever at treffet bærer NÅLAS navn (`oppslagGjelder`) — infopanelet svarer
«hva er nærmest», kortet står under et navn. **Kilden er Wikipedia alene fra v9.0.41**: SNL-reserven,
krediteringen og lenkene dit er fjernet på bestilling — ikke gjenopprett dem.

**NED- OG OPPSTIGNINGEN ER TREG MED VILJE (v8.0.32):** dobbel tid mot før
(`dykkSekvens` 'ned', `dykkeTur` 'stig'), inn-ut-kurve. Ellers rekker man ikke
å se dybdetallet endre seg — 280 m i Tyrifjorden gikk på halvannet sekund.

**KOMPASSET STÅR OGSÅ UNDER DYKKET (v8.0.31)**, samme `Tour3dHimmelKompass`
som i nattmodus, løftet over turkontrollene under svømmeturen. Trykket går til
`freeRig.vendMotNord`, ikke `seMot`: `seMot` returnerer under vann og under en
bane. Under vann dreies blikkpunktet rundt kameraet; under banen legges
vendingen som et drag-utslag (`vriBlikk`), så den glir tilbake som et drag.

**INNSJØ-MODUS ER EN TILSTAND I VIEWER3D, IKKE PROPEN (v8.0.29).** `innsjoModus`
starter som `!!props.innsjo` og slås av når dykket avsluttes over flata
(`paDykk`). Dag/natt følger klokka også her, men stjernekikker-pakka (løftet
blikk, skjulte lag, himmelsøk, nordlys) gates på `stjernemodus` =
`nightOn && !innsjoModus` — ellers ville natta skjult Dykk-knappen og løftet
blikket vekk fra innsjøen. Værraden og nordlyset er av i innsjø-modus; etter
dykket erstatter værraden NVE-raden for resten av økta. Går man ut av
innsjø-modus om natta, åpnes stjernekikkeren UTEN løft (`loft: false`), så
kameraet ikke rykkes ut av fugleperspektivet.

**INNSJØ-VISNINGEN HAR NVE-RADEN OG IKKE VÆRRADEN (v8.0.24).** `vaerOn` er
falsk når `props.innsjo` er satt. Stasjonen velges av omrisset fra dybdekurve-fila
(`omrissWgs`, rå [lon, lat]), ikke av kartets bbox: en stasjon i vannet eller
innen `ELV_RADIUS_KM` fra strandlinja. Uten stasjon står ingen rad, og det er
med vilje. En tom «ingen data»-pille ville tatt plassen værraden ga fra seg.

**INNSJØLISTA I «OM APPEN» BYGGER GJENNOM «MINE KART» (v8.0.20)**, ikke selv:
`useAppMenu.byggKartHer` → AppMenu → `byggFra`-propen → `byggKartFra`, og
kartstilen er brukerens egen (Padling ble tvunget med `mapview-init-prefs` fram
til v8.0.28; `kartBestilling` har ikke lenger `stil`). En egen byggeflyt i About ville vært
en andre kopi av fremdrift, avbryt og navigasjon. Kartutsnittet er BAKT
(`kartUtsnitt` i `innsjoKurver.js`, kjørt i baken) — endres regelen, bakes
indeksen på nytt av seg selv, fordi fila står i workflowens `paths`.

## Viktig arkitektur-merknad — arealdekke: N50 bærer det den blir bedt om

Samme regel som for vann gjelder her: **en kilde er autoritativ for DET DEN
LEVERER.** Forskjellen er at for arealdekke er kilden noe man må BE om.

OSM er tynt i norsk utmark — samme diagnose `n50StiFetcher.js` åpner med for
stier, der løsningen ble å bake N50 til statiske fliser. Den baken finnes nå
også for arealdekke: `scripts/bygg-n50-areal.mjs` → `public/data/n50-areal/`.

**BAKEN HAR TO GRUPPER MED HVER SIN KATALOG FRA v7.9.0, og en kjøring kan ikke
blande dem** (`VANN_TYPER`; scriptet kaster på `--typer elv,myr`). Grunnen er at
manifestet er ÉN fil per katalog OG samtidig klientens cache-nøkkel
(`n50FlisNokkel`): en bake som skrev vann inn i `n50-areal/` ville gitt hver
eneste areal-flis en ny nøkkel, og sendt hver bruker ut i 117 MB nedlasting for
flater som ikke hadde endret seg. Skillet står i valideringen og ikke som en
kommentar den som kjører jobben må huske.

**Og `manifestLover` i `n50ArealFetcher` MÅ være nøklet på `basePath`.** Den var
én modul-global slot fram til v7.9.0 — riktig så lenge det fantes én katalog. Med
to ville den første som ble spurt eid slotten, og den andre fått den førstes
flisliste tilbake: ingen kast, og et symptom som ser ut som manglende data.
Testen i `n50ArealFetcher.test.js` er verifisert i begge retninger.

**Baken bærer det den blir BEDT om, og det er en felle som har smelt én gang.**
`--typer` sto på sin default `myr` fra v5.24.0 til v5.26.0, og workflowen hadde
ingen knott for flagget — så skogen manglet på kartet i to leveranser uten at
noe var i veien med koden. Klassifiseringen kjente den igjen, formatet hadde
plass, klienten hadde taggen, `arealMerge` sto klar. Defaulten er nå
`myr,skog,isbre`: man må be om MINDRE, ikke om mer. Legger du til en type,
legg den til i workflowens `typer`-beskrivelse samtidig — en knott ingen vet om
er ingen knott.

**Skruene er PER TYPE** (`--toleranse myr=4,skog=8`, `--minareal`), fordi
flatene ikke ligner hverandre: en skogteig er kilometervis av kant der hver
meter koster byte og ingen er synlige i 1:10 000, mens en myr bæres av hvert
knekkpunkt. Myrens tall (4 m / 2 500 m²) skal stå urørt — en bake som endrer
dem skriver 206 fliser på nytt og sender hver bruker ut i full nedlasting for
en forskjell ingen kan se. `--mal` måler uten å skrive; kjør den FØRST.

**Turkart-temaet (v5.23.0) hevder skog i bakgrunnen, og påstanden viker for
kilden PER ARK (v5.26.0).** Grepet er det samme som «bakgrunnen ER land, vann
males oppå»: det flytter databyrden fra «skogpolygoner over hele Norge» til
unntakene. Prisen er en bevisst kartografisk påstand — vi hevder skog der vi
ikke vet bedre, og over tregrensa er den direkte gal.

Derfor: bærer arket ekte N50-skog, setter `mapBuilder` `data-areal="skog"` på
rot-SVG-en, og arkets eget stilark bytter `--bg` til temaets `--bg-apen`.
**Gaten står på ARKET og ikke i temaet med vilje.** `n50ArealFetcher` feiler
aldri hardt, så «ingen fliser» (offline, 404, kart bygget før baken) ser ut som
«ingen skog her» — et tema-nivå-bytte ville da gitt nøyaktig det tomme arket
Turkart finnes for å unngå. `--bg-apen` settes for ALLE temaer, lik den vanlige
bakgrunnen der det ikke er noe skille: fallbacken i regelen er katalogens
kremgule, og et mørkt tema uten variabelen ville fått lyst ark. **`byggVertSvg`
(`lib/kartVert.js`) MÅ ta `data-areal` med til den monterte SVG-en (v9.0.68):**
den bygger rota på nytt med bare render-attributtene, så regelen var død på
AKTIV flis i appen, mens naboflisene — kloner av hele rota — fikk den åpne
bakgrunnen. Verdien MÅ være
en ren farge — `--bg: var(--bg-apen, var(--bg, …))` er en syklus, og CSS gjør da
hele deklarasjonen ugyldig.

**NATURRESERVAT (520) MÅ HA ALFA I ALLE TEMAER, og det er ikke en smakssak
(v7.4.0).** Overlayen males ETTER vann, så et opakt fyll maler over innsjøen,
øy-hullene og strandlinja i én flat farge. Alle seks monokrom-temaene hadde et
opakt hex fram til v7.4.0, og symptomet ser ikke ut som en fargefeil i det hele
tatt: eieren meldte «øyene forsvinner når jeg velger en Stemning — innsjøen blir
heldekkende» (målt på Nesøytjern i Asker, der diagnose-modus viste at øya var ETT
lag mens vannet rundt var to). Vasken er temaets egen 520-KANT med alfa: kanten
er allerede valgt for å leses på det temaet, og ramme og vask i samme blekk leses
som ett merke. En test i `symbolizer.test.js` holder alfaen på plass.

**Isbre er kode 410 og er IKKE ISOM.** ISOM 2017-2 har ingen bre; norske turkart
har det, og konvensjonen er hvit flate med svak blågrå kant. Kanten er ikke pynt
— hvitt mot lys åpen mark har nesten ingen flate-kontrast. Bre-NAVN er punkter
(`isbrenavn.json` fra N50 stedsnavn + navngitte OSM-breer, som `arealMerge`
bevisst lar overleve undertrykkingen), ikke tagger på flatene: N50 Arealdekke
har ingen navn, og Jostedalsbreen ville uansett fått ETT navn der kartet trenger
armenes.

**`TYPER` i `n50ArealPakke.js` kan UTVIDES bakerst, aldri omordnes** —
rekkefølgen ER kodingen. Og en ukjent type skal DROPPES, ikke falle tilbake på
myr: fallbacken var ufarlig så lenge formatet var lukket, men betyr nå at en
klient som ikke kjenner `isbre` maler Jostedalsbreen som myr.

`ÅpentOmråde` bæres bevisst ikke: når bakgrunnen ER åpen-tonen, er åpenhet
standardtilstanden, og 112 020 flater som maler bakgrunnen på nytt er ren
datamengde.

**HISTORIKKEN SKAL RYDDES. Dette er en beslutning, ikke et forslag.** Flisene
er GENERERTE — de kan bakes på nytt fra Geonorge når som helst — og gamle
utgaver har derfor null verdi. Hver bake som endrer flisene legger et nytt sett
på ~117 MB i historikken for alltid.

To ryddejobber, med ulik risiko. **Den første er gjort, den andre står igjen:**

1. **gh-pages — GJORT i v7.7.7.** Grenen er ren generert output; ingen hadde
   noe der å miste. `build-vardasen-map.yml` bygget den med vanlige commits i
   et worktree, så historikken vokste monotont — 434 commits, hver med et helt
   `dist/`. Deploy-steget lager nå en foreldreløs commit og force-pusher, så
   grenen er alltid nøyaktig én utgave av nettstedet. **Den henter bevisst ikke
   gh-pages først** (halve gevinsten er at runneren slipper å laste ned en
   historikk vi er i ferd med å kaste), og **«ingen endringer i dist» er borte
   som begrep**: uten en forelder finnes det ingenting å diffe mot, og sjekken
   hadde aldri noe å spare fordi hver PR bumper `CACHE_VERSION` i `sw.js`.
2. **master — MÅLT OG LAGT BORT (v8.0.3). Ikke gjør det.** Notatet her sa at
   `.git` var 223 MB pack mot 129 MB fliser, og at `git filter-repo` ville
   spare forskjellen. Tallet var fra før utskillingen fra svg-insights. Målt i
   november 2026 på master alene (574 commits, `--single-branch`, gc): **138 MB
   pack**, mot **134 MB** for ett eneste øyeblikksbilde av HEAD. Historikken
   koster altså ~3 MB — flisene deltakomprimeres mot hverandre fordi hver bake
   endrer lite. En omskriving ville brutt hver commit-SHA i CHANGELOG og PR-er
   for 2 % plass. Det er arbeidstreet som veier, ikke historikken.

GitHubs grenser, for kontekst: **100 MB per fil** er hard sperre (største flis
er 2,4 MB, god margin), **5 GB repo** er der GitHub tar kontakt, og
**1 GB for det publiserte Pages-nettstedet** er hard grense — `dist/` er 133 MB
i dag, og med én commit er det også alt gh-pages veier.

## Viktig arkitektur-merknad — OSM-detalj og bygg-symbolet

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

## Viktig arkitektur-merknad — arket utvides BARE på bestilling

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

## Viktig arkitektur-merknad — Fritt lende er SLETTET (v7.8.14)

`/fritt` (v6.5.0–v7.8.14) var den avkledde turkartmodusen: ett fast 2 × 2 km
ISOM-ark der du sto, hovedmenyknappen, linjalen og én knapp. Arket var
FERSKVARE med vilje — uten navn, uten deling, erstattet av det neste — og hele
modusen var bygget rundt den forutsetningen: angre-toasten i stedet for en
dialog, avstandsporten på 250 m, de to faste id-ene.

**Modusen er borte, og det er en BESTILLING fra eieren, ikke en opprydning.**
`docs/YTELSE_TURKART.md` punkt 5 varslet den: «Fritt lende vurderes fjernet
SENERE». Løftet — ett kart der du står, uten et skjema først — er beholdt, men
prisen er ikke: hovedmenyens rad **«Nytt turkart»** (se AppMenu) henter
posisjonen og bygger et HELT VANLIG turkart, som får navn, havner i «Mine kart»
og kan deles. Ikke gjenopprett modusen fordi du finner et spor av den; sporet er
historikk.

**Det som ble stående igjen, og hvorfor:**

- **De to id-ene (`fritt`, `fritt-forrige`) i `mapStorage.js`.** Radene finnes i
  IndexedDB hos alle som brukte modusen, 1–5 MB hver. `listMaps()` filtrerer dem
  fortsatt bort — uten det ville to navnløse ark dukket opp i «Mine kart» i det
  brukeren oppdaterte appen — og `ryddFrittLendeArk()` sletter dem for godt, kalt
  én gang ved oppstart fra `App.vue` bak et localStorage-flagg. Flagget er for
  YTELSE, ikke sikkerhet: funksjonen er trygg å kjøre om igjen. Slettingen bor
  IKKE i `listMaps` — det ville gjort lese-stien til en funksjon med bivirkning.
- **`/fritt` som redirect til forsiden** (`router.js`). Stien kan stå i et
  bokmerke eller på en hjemskjerm. Ingen framtid — den kan fjernes når ingen
  lenger har den liggende.
- **`MapScaleAttribution`s to valgfrie props** (ekvidistanse-linja og «N m fra
  senter»). De ble laget for modusen, men de er den eneste måten en visning UTEN
  punkt-skuff kan få et tall på linjalen. MapView sender dem ikke.
- **`demProbeOpplosning(overstyring)` i `createMapFlow`.** Ingen kaller sender
  overstyringen i dag. Seamen står fordi den er den ene knotten et lite ark har
  mot en regel skrevet for store, og spørsmålet kommer tilbake.
- **`lib/brukerPrikk.js`, `lib/kartVert.js`, `lib/maalestokk.js`,
  `lib/strekSkala.js`, `components/KartLaster.vue`.** Alle ble trukket ut AV
  MapView/useKartKnotter/useMapLoadPipeline fordi Fritt lende trengte det samme.
  De er nå vanlige delte moduler med én kaller; uttrekket var riktig uansett.

**Det som ble slettet med den:** `views/FrittLendeView.vue`,
`components/FrittLendeKnapp.vue`, `lib/frittLende.js` (+ test),
`@fritt-lende`-eventen i `MapLibrary` og snarveien i den tomme lista, fana i «Om
appen», opsjonen `id` i `buildMapFromCenter` (en eksplisitt id overskriver et
eksisterende kart — uten Fritt lende har den ingen lovlig avsender, og en slik
opsjon liggende er en stille datatap-vei), og hele Fritt lende-blokka i
`scripts/ruter-royk.mjs`.

## Viktig arkitektur-merknad — «Nytt turkart» spør om GPS, «Mine kart» bygger

**FRA v9.0.36 HAR MENYEN TRE VALG ØVERST, og navnene er byttet om:** «Nytt
turkart» (`.am-nytt`, fylt) åpner SKJEMAET (`MapPickerContent`, arket `nytt`);
GPS-snarveien heter «Kart der du står» (`.am-snarvei`, omriss, merket «Snarvei»);
og «Mine kart» (`.am-kart`) er BARE lista — søkefeltet, pin-knappen og «Flere
valg» i `MapLibrary` er slettet, og `open-picker`-eventen med dem. Der avsnittene
under sier «Nytt turkart»-raden, er det snarveien de beskriver.

Snarveien (v7.8.14) er delt på tvers av to komponenter, og delingen er et valg
som er lett å «rydde» bort i begge retninger:

**`AppMenu` henter POSISJONEN.** En avvist tillatelse skal sies der knappen står
— et svar et annet sted enn spørsmålet leses ikke — så `getCurrentPosition` bor
i menyen, og feilen blir en gul `GpsFeilVarsel` rett under raden.

**`MapLibrary` gjør BYGGINGEN.** Fremdrifts-chipen, avbryt-knappen og
navigasjonen til det ferdige kartet bor alt der. Menyen åpner derfor
«Mine kart»-modalen med koordinatene i propen `byggFra`, og MapLibrary gjør
nøyaktig det dens egen grønne pin-knapp gjør etter sin egen fix. En andre kopi
av byggeflyten i menyen ville vært to steder å holde i takt.

**`byggFra` er en ENGANGS-NYTTELAST.** `watch(sheet)` i AppMenu nullstiller den
når modalen lukkes på hvilken som helst måte. Uten det ville neste trykk på
«Mine kart» montert MapLibrary på nytt med den gamle posisjonen i propen og
bygget kartet én gang til, på et sted brukeren forlot for en time siden. Watchen
i MapLibrary er `immediate` fordi propen er satt FØR modalen monteres.

**Meta-linja bærer brukerens EGEN standardbredde** (`mapSizeKm`, default
`DEFAULT_MAP_WIDTH_KM` = 8 km), ikke konstanten. En rad som lover 8 × 8 km til
en som har dratt slideren til 14 er en rad som lyver.

**GPS-TEKSTEN HAR TO LENGDER, og det er ikke en inkonsekvens** (`lib/gpsFeil.js`).
`gpsFeilTekst` er etiketten alene, `gpsFeilForklaring` er etiketten pluss rådet
om låsikonet i adressefeltet. Hovedmenyen og «Mine kart» bruker den korte og har
en X i stedet (`GpsFeilVarsel`); utsnitts-velgeren bruker den lange, fordi boksen
der står alene på en tom flate. Forskjellen er hvor mye plass flata har, ikke hvor
viktig feilen er. Ikke slå dem sammen igjen.

## Viktig arkitektur-merknad — kartflata i v9: dokka, ren kartflate, ett materiale

**v9.0.0 er en bestilt gjennomgang av hele kartgrensesnittet** («Alt er lov»),
og den snur flere avgjørelser som står beskrevet lenger ned i denne fila. Der
et eldre avsnitt sier noe annet enn dette, er det DETTE som gjelder — de eldre
står igjen fordi begrunnelsene i dem fortsatt forklarer hvorfor ting ser ut som
de gjør.

**DOKKA: SNARVEIENE STÅR I BUNNEN, OG SKUFFA ÅPNES OPPOVER.** Raden hang i
`--ovl-top` under topprada fra v6.6.0. Tre grunner til at den flyttet, og
ingen av dem er piksler spart:
1. *Tommelen.* Posisjonen er knappen man rekker etter mens man går, og øverst
   til venstre er det ene hjørnet en hånd ikke når.
2. *Årsak og virkning på samme kant.* Hvert ark en snarvei åpner — Måling,
   Sporing, Valg, punkt-arket — kommer opp fra bunnen. Trykket sto øverst og
   svaret kom nederst.
3. *Toppen av kartet er der man leser.* Nord er opp, og det man går MOT ligger
   oftest der raden lå.
Alt annet ved skuffa er uendret og står beskrevet under «FUNKSJON og
INNSTILLING»: gitteret, målingen, de tre nivåene, at åpne går ett nivå og
lukke går i ett steg, sorteringen i raden. Det som er SPEILET er retningen:
håndtaket sitter øverst på pilla, et drag OPP åpner, og «Sorter
snarveier»/«Stil» står over pilla. Radene står i samme rekkefølge som før —
pilla vokser opp og rad to kommer til syne UNDER den første, som i et bunn-ark.

Fem ting som er lette å «rydde» bort:
1. **Dokka står bare når kartet er i ro** (`dokkSynlig` i MapView). Et bunn-ark
   kommer opp fra samme kant og tar plassen, så dokka er bak `v-if` og
   monteres på nytt når arket lukkes — alltid sammenlagt. På desktop er Valg et
   sidepanel og kolliderer ikke. Watchen «et ark som åpnes legger raden
   sammen» (v7.8.25) står fortsatt, for sidepanelet og tegnforklaringen.
2. **`@hoyde` og `@bredde` sender aldri 0.** Dokka måler seg ett bilde etter
   montering; en null der ville sluppet linjalen og kompasset ned og opp igjen
   hver gang et ark lukkes.
3. **Linjalen og kompasset hviler OVER dokka** (`restPx` i
   `useFloatAboveSheets`) — unntatt når det er plass til dem på hver side av
   den (`dokkLofter`, ≥ 200 px siderom: desktop og nettbrett). `--dokk-fri` er
   første ledige høyde over begge, og bannerne i `MapStatusOverlays` regner fra
   den. Legger du noe nytt i bunnen av kartet, regn fra `--dokk-fri`, ikke fra
   et tall.
4. **Den åpne dokka er en ramme uten fyll**, så det som står bak skinner
   gjennom. Linjalen, kompasset og lende-pilene skjules derfor mens den er åpen
   (`snarveiApen` inn i `bunnSkjult`) — z-indeks alene holder ikke.
5. **Lende-pilenes frie flate følger chromet** (`kantRamme` → `rammeChrome` i
   `useMapExtend`): under topprada, over dokka og linjal-raden, og den skalerer
   med tekststørrelsen. `EDGE_FRAME_CHROME` er bare reserven.
`--ovl-nav` er nå lik `--ovl-top`: desktop-søyla har slotten alene.
Knott-hintet («Strek 1,20×») står under topprada og ikke i dokka — strek
stilles også fra Stil-fana, og da er dokka bak arket.

**REN KARTFLATE: ETT TRYKK PÅ TOMT KART RYDDER BORT ALT KROM.** Topprada,
dokka, lende-pilene, desktop-søyla og (når arket står mot nord) kompasset glir
ut; linjalen og GPS-merket står. Ett trykk til henter alt tilbake. Dette er
svaret på «kartflata blir trang»: ingen plassering av overleggene gir kartet
hele skjermen, men en gest gjør det. Fire ting må stå:
1. **Et trykk er ikke slutten på et drag.** En mus-panorering ender også i
   `click`, så vakta i `lib/rentTapp.js` krever under 8 px og 450 ms fra
   `pointerdown`.
2. **Vippen venter 320 ms** (dobbelttrykk-vinduet i kartflatas kamera er 300) og
   avlyses av neste `pointerdown`; det ANDRE trykket i et par er aldri «rent».
   Et dobbelttrykk skal zoome, ikke blinke med krommet.
3. **Tilstanden lagres ikke**, og alt som trenger krommet henter det tilbake
   (`watch(dokkSynlig)`). Man skal aldri åpne et kart uten knapper.
4. **Hamburgeren er teleportert til `body`** og følger ikke toppradas `inert`;
   den har sin egen `skjult`-prop. `H` på kartflata gjør det samme som trykket,
   og `Escape` henter krommet tilbake (SC 2.1.1).
Navne-LOD-en ser ikke en skjult dokke som en hindring: selektoren er
`[data-dokk]:not([inert]) .snarvei-pille`.

**ETT MATERIALE PÅ ARKET: KART-SKIVA.** (Valøren følger UI-TEMAET fra v9.0.2,
og kartnavnet og kompasset har flyttet — se «v9.0.2» nederst.) Topprada var UI-temaets nesten-svarte
`bg-overlay`, linjalen en svart boks, raden en lys ramme og kompasset en hvit
skive — fire flater over samme kart. Hamburgeren, kartnavnet, søket,
desktop-søyla, hintene og kompasset bruker nå `kartSkive`/`kartBlekk`
(`kartFlateStil` i MapView), og alle følger ARKETS valør. Hamburgeren følger
UI-temaet igjen i det menyen åpnes (`kartMork`-propen gjelder bare lukket).
Knappene i topprada er 44 px (`--ovl-top` er regnet om); navne-pilla er 36 px
for øyet og 44 for fingeren.

**DOKKA HAR VERKEN RAMME, BULE ELLER MARG (v9.0.10).** Cellene bærer flata;
håndtaket er en strek uten bakgrunn med glorie (`--ramme`/`--ramme-glorie`,
byttet av `.snarvei-pille--kartmork`, målt i `kartFlate.test.js`) rett over
dem, og gitteret har 2 px polstring — nok til fokusringen og sorteringens
stiplede kant, som gitteret ellers klipper. Prøvd og forkastet før det: en
SVG-ramme med bule (v7.8.21–v9.0.9), en strek bare mot kartet (v9.0.7), en
`backdrop-filter`-invertert strek (v9.0.8) og en bule fylt med skiva (v9.0.9).
`mix-blend-mode` virker ikke her: dokkas `z-index` isolerer blandingen.

**INNSJØ-KNAPPENE SKJULES UNDER KROMMET (v9.0.10)** (`hindringSelektorer` på
`use3dEntry`): dokka, topprada, hamburgeren, linjalen og kompasset. De er de
eneste HTML-knappene som ligger PÅ kartet, krommet er halvgjennomsiktig, og
uten det skinte «Dybde» gjennom snarveiene og tok trykket. Navnene i SVG-en
har sin egen hindring i navne-LOD-en; lende-pilene sin i `rammeChrome`.

**HAMBURGEREN VIKER FOR ET ARK I FULL HØYDE (v9.0.10)** (`arkDekkerTopp`).
Den er teleportert til `body` på z-205 og sto ellers oppå arkene.

**LINJALEN HAR INGEN BOKS.** Streken og tallet tegnes rett på arket i arkets
blekk, med en glorie i arkets valør — samme grep som kartets egne navn.
Gloria er fire forskjøvne `text-shadow` og ikke `-webkit-text-stroke`: en strek
spiser av bokstaven innenfra, og kreditten er 9 px.

**POSISJONS-KNAPPEN SVARER PÅ «HVOR ER JEG?».** Den var en ren av/på, og
ingenting flyttet kartet: på et stort ark slo man på GPS og lette så etter en
14 px prikk. Nå: første trykk slår på og sentrerer (når første fix kommer);
står merket et annet sted enn midt i bildet, sentrerer neste trykk; står det
alt i midten (innen `SENTRERT_PX`), slår trykket av. En posisjon UTENFOR arket
sentreres ikke — der svarer «utenfor kartet»-banneret. **GPS-merket** (`lib/brukerPrikk.js`) er 18 px + 3 px
hvit ring i en mettet blå, med tre pulsringer på oppfordring (5 s, ikke evig:
en ring som alltid pulserer slutter man å se, og den holder skjermen opptatt
hele turen) og en KURS-NESE som leser GPS-kursen og bare tegnes i fart
(`KURS_MIN_MS`). Kompass-kjegla fra før v5.2.2 er ikke tilbake — den drev når
man sto stille. Kursen er sann nord og arket kartnord; forskjellen er
`nordRotasjon`.

**HELE RUTA I BILDET** (`visHeleRuta`). Målet bekreftes med siktet midt i
skjermen, så starten lå ofte utenfor og resten bak rute-panelet. Når
forslagene kommer, legges ALLE forslagene i den frie flata under panelet — et
alternativ nord for start lå ellers bak panelet man velger det fra — og på
nytt om panelet vokser de første sekundene (høydemeter-radene kommer sent). Kartet zoomes
bare UT, og ei rute som alt ligger fritt flytter ingenting. **Panelet kan
MINIMERES (v10.0.2):** pilla viser valgt rutes farge, lengde og tid, og
`visHeleRuta({ fyll: true })` zoomer INN til ruta fyller flata — men aldri
forbi zoomen brukeren hadde da forslagene kom (`ruteTak`), og ikke i det hele
tatt om brukeren har rørt kartet siden (`ruteRort`, satt av `isGesturing`).
Minimerknappen står 46 px fra høyre kant, så de to 44 px-trefflatene ikke
overlapper. **3D-pinnene i
rutas ender er borte:** de var tredje og fjerde inngang til «Vis turen i 3D» og
lå oppå nettopp start og mål.

**Hva som ble lagt i MapView og hva som ble trukket ut.** Dokkas synlighet, ren
kartflate, posisjons-knappen og `visHeleRuta` er glue mellom fire–fem domener
(ark, modus, GPS, pinch-zoom, Stifinner) og står i MapView, som regelen under
«Arkitektur-gjeld» sier. Det RENE i dem er trukket ut og enhetstestet:
`lib/rentTapp.js` (trykk mot drag og dobbelttrykk), `lib/ruteUtsnitt.js`
(ruteboksen i skjermens akser), `tekstZoomKomp` i `lib/zoomKomp.js` og
GPS-merket i `lib/brukerPrikk.js`.

**Smått som følger samme tanke:** Måle-arket er 30 dvh og ikke 45 (arbeidet
skjer PÅ kartet), knappene i det er 44 px, og «Lukk»-knappen inne i arket er
borte — X-en på måle-brikka gjør det samme. Kompassfeilen («Kompass-tillatelse
avvist») er en beskjed som går bort etter fem sekunder, ikke en rød tekst som
blir stående. X-ene i måle- og stifinner-brikka har 44 px trykkflate
(`.treff-44`), og rute-panelets rader og knapper er 36–44 px høye (de var 24–28).
Lende-pilenes strek er 3,2 px (var 4,2).

## Viktig arkitektur-merknad — FUNKSJON og INNSTILLING er to ulike ting

Fram til v6.6.0 sto Måling, Sporing og Annotering som faner i innstillings-
skuffen, ved siden av Kartlag og Eksport. To helt ulike ting i samme fane-rad:
en fane som STILLER INN kartet, og en fane som GJØR noe med det. Prisen var at
man måtte gjennom «Innstillinger» for å måle en avstand.

**Skuffen er nå BARE innstillinger** — Kartlag, Kartstil, Stemning, Format,
Eksport, Utvikler, i den rekkefølgen (grovest valg først). **Alt man GJØR er en
snarvei**, katalogisert i `lib/snarveier.js`: Posisjon, Stifinner, Runde, Måling,
3D, Stedsmerker (id `annotering`), Sporing, Lagret, Natt, Info (id `hjelp`,
tegnforklaringen med «Om Lende» øverst — Info-snarveien til punkt-arket er
borte fra v9.0.52), Valg og Chat. (Fra v9.0.0 står snarveiene i DOKKA i bunnen av
kartet — se avsnittet over.) Legger du til noe nytt, er spørsmålet hvilken av
de to det er — ikke hvilken fane som har plass.

**«PREFERANSER» ER FØRSTE FANE FRA v7.8.34, og den er et TREDJE nivå i skillet
over.** Fanene etter v6.6.0-delingen er alle ARK-faner: Detaljer velger lagene,
Stil uttrykket, Format neste kart, Eksport utgangen. Det som gjelder BRUKEREN og
ikke arket hadde ingen adresse, og endte derfor der det tilfeldigvis var plass —
«Åpne i ny nettleser» i hovedmenyen sammen med tekststørrelsen, «Vis fulle navn»
og «Navnetetthet» i en fane om formatet på NESTE kart, og «Tvungne
himmellegemer» bak Utvikler-fana, som er `userOnly` og altså skjult på det ene
kartet en fersk bruker har. Alle fire bor nå i `DrawerPrefsTab.vue`, sammen med
kompass-zoomen. Spørsmålet for noe nytt er derfor ikke lenger bare «funksjon
eller innstilling», men også: gjelder den ARKET eller MEG?

**ALLE PREFERANSENE HAR SAMME FORM, OG DET ER ÉN KOMPONENT (v7.8.35).**
`PrefBryterRad.vue` er raden: tittel, forklaring, vippebryter. Grunnen er at de
tre 3D-flaggene (himmel-tvang, vær-demo, nordlys-demo) kom hit fra
Utvikler-fana med DENS form — en full-bredde flate med «… : PÅ» i etiketten og
en forklaring gated på at bryteren var på — og i en liste med vippebrytere
leses det som noe annet enn det er. **Forklaringen står ALLTID:** en tekst man
først ser etter at man har trykket, kan ikke leses før man bestemmer seg, og
raden hopper i høyde hvert trykk. Kommer det en syvende preferanse, er den en
INSTANS her. Navnetettheten er unntaket og skal være det: den bærer et VALG av
tre, ikke av/på, og har sin egen bryter inni.

**DE TRE 3D-FLAGGENE GÅR GJENNOM LOCALSTORAGE, ikke gjennom en prop-kjede**
(`useDemoFlagg`, med nøklene i `DEMO_NOKLER`). Det er den opprinnelige
begrunnelsen, uendret: 3D-viseren er den som LESER flagget, og den monteres
først etterpå. Viewer3D leser nøklene direkte ved MONTERING — en reaktiv kilde
ville lovet et bytte midt i en 3D-økt — så navnene står på to steder, og en
test holder de to settene like. **Refen caches PER NØKKEL** i helperen, ellers
får to kallsteder hver sin og spriker i det den ene endres.
`lende-myk-rotasjon` bruker den bevisst IKKE: den leser `'0'` som «på», og et
flagg med motsatt fortegn hører ikke inn under en felles «er den på?».

**Fana er FØRST i rada og IKKE først i bruk.** `activeTab` er fortsatt `lag`:
man åpner skuffa for å gjøre noe med kartet man ser på, og å lande på en fane
med valg man setter én gang ville kostet et trykk hver gang. Plasseringen
bryter ikke grovest-først — den fortsetter den, for «gjelder appen» er et hakk
grovere enn «gjelder dette arket».

**KOMPASSNÅLA HAR TO MODUSER, OG STANDARDEN ER BARE ROTASJONEN (v7.8.34).**
Knappens etikett er «Vend kartet mot nord», men handleren
(`onResetAndRefreshGps`) gjorde tre ting: vred arket mot nord, zoomet ut til
dekning og satte tekstskalaen tilbake. Det er to handlinger på samme piksel, og
den ene står ikke på etiketten — den som bare hadde mistet retningen i et
nærbilde, mistet nærbildet med. Standarden er `rotateTo(nordRotasjon)`, som vrir
rundt VIEWPORT-SENTER og lar skala og forskyvning stå. Zoom-ut er beholdt som et
valg i Preferanser (`useKompassNord`, default AV) fordi det var oppførselen til
v7.8.33 og noen brukte den som en «tilbake til hele arket»-knapp.
**LANG-TRYKK GJØR DET MOTSATTE AV ET TRYKK (v7.8.35).** Står standarden på
«bare roter», zoomer holdet ut i tillegg; står den på «roter og zoom ut»,
roterer holdet bare. Den andre oppførselen var ellers fire trykk unna — åpne
skuffa, finn Preferanser, vipp bryteren, tilbake. **Knappen vet ikke hva de to
oppførslene ER:** den emitter `nord` med `{ motsatt }` og lar MapView avgjøre
(`motsatt ? !kompassZoomUt : kompassZoomUt`), så regelen bor der innstillingen
bor og kan ikke komme i utakt med den. En XOR i komponenten ville vært et andre
sted å holde i takt. Den gule ringen over hold-terskelen er ikke pynt — samme
grep som FAB-ankeret, og uten den er holdet en gest ingen seende bruker kan
finne. Og fordi knappen nå er PEKER-DREVET (`useLongPress`), gjør Enter og
mellomrom ingenting av seg selv: tastaturet måtte legges inn for hånd, med
`contextmenu` (Meny-tasten / Shift+F10) som holdets ekvivalent — nøyaktig den
luka FabCluster lukket i v6.5.48. **Et programmatisk `el.click()` gjør heller
ingenting på den nå**, så en røyk-sjekk må bruke en ekte peker-sekvens.

**`rotateTo`s `animer` er opt-in med vilje:** `panTo` og `reset()` animerer selv
fordi de alltid er ETT hopp, men `rotateTo` kalles også per `input` mens en
finger drar desktop-rotasjons-slideren, og en 200 ms transition som settes på
nytt for hver verdi fingeren passerer legger kartet ett steg bak håndtaket hele
veien.

**STREK OG RELIEFF ER INNSTILLINGER, og de endte der (v7.4.0).** De hadde tre
bærere etter hverandre: et FAB-anker med tap/lang-trykk (til v7.0.0), to
gruppe-piller med tannhjul på snarvei-radens åpen-linje (v7.0.0–v7.3.3), og et
delt bunn-ark (`FabSettingsPanel`) bak dem begge. Alle tre er slettet. De er en
tredje klasse kontroll — en knott med et NIVÅ — og en slik i en rad som ellers
bare bærer funksjoner betyr at kartets uttrykk stilles inn to steder. De bor nå
som to seksjoner NEDERST i Kartstil-fana, sammen med tema, lag og sti-farge.
Knott-buen (`knobArc`) som viste nivået er slettet med dem: et tall ved en
slider leses, en bue tolkes — og hele skalaen er synlig på én gang i stedet for
ett hakk med wrap. Kommer det en fjerde knott, er den en seksjon her.

**MEN RADEN HAR DEM SOM ET EGET NIVÅ IGJEN FRA v7.8.0, og det motsier ikke
avsnittet over — det er nettopp det som gjør at det ikke gjør det.** Skuffa har
tre stillinger: sammenlagt, alle radene, og KNOTTENE (strek + relieff-styrke,
med hvert sitt tannhjul inn til Kartstil). Forskjellen fra v7.0.0-pillene er
hele poenget: de sto som en
TREDJE KLASSE KONTROLL midt inne i funksjons-raden, med sin egen form, sitt eget
bunn-ark og sitt eget hint — nå er det et eget dra-nivå BAK funksjonene, og det
koster ingen kartflate før man har dratt to ganger. Nivået er en SNARVEI til
Kartstil-fana og ikke en andre bolig for den: fana eier fortsatt per-element-
strek, relieff-stilens forklaring, «angi som standard» og «nullstill», og strek-
trinnet er den samme globale verdien begge steder. Kommer det en femte knott, er
spørsmålet fortsatt om den er en funksjon eller en innstilling — og svaret
«innstilling» betyr Kartstil-fana. Bare de to man rører MENS man går har en
snarvei her.

**ÅPNE GÅR ETT NIVÅ, LEGGE SAMMEN GÅR I ETT STEG** (`draSpenn`, ren og testet i
`lib/snarveier.js`). Asymmetrien er bestilt: å åpne er et valg man tar ett hakk
om gangen og ser resultatet av, å legge sammen er å bli ferdig. Spennet klemmes
MENS fingeren er nede og ikke bare ved slipp — et langt sveip fra sammenlagt
skal stoppe på nivå 1 og VISE at det stopper der. (Fra v9.0.0 er «åpne» OPP på
skjermen: dokka står i bunnen. `draSpenn` vet ikke hvilken vei som er hvilken.) «Sorter snarveier» toner ut med
det samme draget som toner knottene inn: den handler om raden, knottene om
kartet.

**SKARP/MJUK-PILLA ER BORTE, OG ET TANNHJUL STÅR I STEDET (v7.8.6).** Den var
den siste kontrollen i knott-panelet som ikke var en knott: en tilstand med to
navngitte stillinger, ved siden av to tall man drar. Den svarte dessuten med en
hint-boble UNDER raden på et trykk man gjorde INNE i skuffa — altså et svar et
annet sted enn spørsmålet. Relieff-stilen bor der den alltid har hørt hjemme,
i Kartstil-fana, og hver av de to skyvene har nå et lite tannhjul som åpner
Innstillinger med den fana valgt og ruller til «Strek» eller «Relieff». Raden
sier ikke lenger hvilken stil som er i bruk — den følger brukerens tidligere
valg, eller standarden.

**RULLINGEN BRUKER `offsetTop` MOT RULLEFLATA, IKKE `scrollIntoView`.** Anker-
seksjonene er `[data-stil-seksjon]` i `DrawerStyleTab`, og rulleflata
(skuff-kroppen i MapView) må ha `position: relative` — uten den måles
`offsetTop` mot en helt annen forelder. To grunner til at det ikke er
`scrollIntoView`: MapViews rot er `overflow-hidden`, men kan likevel rulles
PROGRAMMATISK (feilen lende-pilene gikk på i v6.5.48), og skuff-kroppen bærer
`zoom` — en delta målt med `getBoundingClientRect` ville vært i feil enhet,
mens `offsetTop` er i lagets egne piksler.

Lærdommen fra pilla står igjen, for den gjelder enhver tilstands-klasse: den må
være minst like spesifikk som grunnregelen den overstyrer. `.knott-pille__pa`
var (0,1,0) og tapte mot `.knott-pille button` (0,1,1), så `color: #fff` ble
aldri brukt — og i mørkt tema var feilen usynlig, fordi ink-2 der er lys fra
før.

**«NATT» ER EN SNARVEI, OG HOVEDMENYENS BRYTER ER BORTE (v7.8.6).** «Turkart i
mørkt tema» sto i hovedmenyen sammen med tekststørrelse og appens egne valg —
men den gjelder KARTET og ingenting annet, og var derfor plassert et sted man
ikke er når man ser på kartet. Snarveien VISER HANDLINGEN og ikke tilstanden:
måne + «Natt» i lyst kart, sol + «Dag» i mørkt. Den bærer bevisst ingen
`aria-pressed` og ingen grønn på-flate — etiketten sier alt, og en grønn flate
ville sagt det samme en gang til med motsatt fortegn. Tilstanden er
`useMapTheme`-singletonen, altså nøyaktig den bryteren eide, så Stemning-fana
følger med av seg selv.

**TEMA-BYTTET MALER PALETTEN FØRST OG RELIEFFET ETTERPÅ (v7.8.7), og det er
IKKE en spinner-sak.** Eieren meldte at «Natt» brukte 2–3 sekunder. Ingenting
var tregt i seg selv — alt lå i SAMME synkrone watch-flush, og en nettleser
maler ikke midt i en oppgave, så trykket ga ingen kvittering før hele jobben var
ferdig. Tungvekteren er relieffet: blend-modusen snur på hvert lys↔mørke-bytte
(`relieffBlanding` leser bakgrunnens luminans), så båndene bygges om med
d3-contour over hele DEM-et — 130–170 ms på en rask maskin, det mangedobbelte på
en telefon — og på toppen rev tema-byttet HELE spøkelses-mosaikken og leste den
inn igjen fra IndexedDB. `useTemaBytte` gjør nå det GRATIS synkront (CSS-vars,
lag-synlighet) og legger det DYRE bak `lib/etterMaling.js`, som er to
`requestAnimationFrame` — den første kalles før neste bilde males, den andre
etter. `nextTick` duger ikke: den venter på Vues kø, ikke på et bilde. Tre ting
henger i det, og alle tre er lette å «rydde» bort:
1. **Et nytt bytte AVBRYTER et ventende etterspill.** Uten det stabler den som
   vipper fram og tilbake opp relieff-bygginger for temaer som alt er forlatt.
2. **Naboflisene RE-TONES, de rives ikke** (`settTema` i `lib/kartflate`).
   Temaets CSS-variabler arves ned i flisene av seg selv; det eneste som må
   bygges om er båndene. En `renderGhostTiles` betalte for teardown + ny
   IndexedDB-lesing + DOMParser på inntil tolv multi-MB-fliser for å oppnå
   nettopp det.
3. **Båndene caches PER BLEND-MODUS**, ikke bare som «nøkkelen til det som står
   i DOM-en» — ellers bygges de om i BEGGE retninger av en vipp. Relieff-PNG-en
   beholder sin ene slot: den er megabyte, båndene er path-strenger.
Watchen i MapView er derfor `watch(storedDem, …)` og ikke lenger
`watch([storedDem, currentTheme], …)` — kaller begge applyHillshade, er den ene
tilbake i den synkrone flushen. Røyk-sjekken måler REKKEFØLGE I FRAMES og ikke
en terskel i millisekunder: bakgrunnen skal skifte i FØRSTE bilde etter trykket
og relieffet i et senere. Et tall i ms ville vært en påstand om runnerens fart.

**EN NY ID I KATALOGEN LEGGES VED NABOEN SIN, IKKE BAKERST (v7.8.6).** «Natt»
kom inn på plass #9, foran «Valg» — og for alle som hadde en lagret rekkefølge
ville den gamle regelen lagt den ETTER innstillingene, altså gjort
katalog-plasseringen til en påstand som bare gjaldt ferske brukere.
`normaliserRekkefolge` setter nå en manglende id rett bak den nærmeste
katalog-FORGJENGEREN brukeren faktisk har. Etterfølger-varianten ble prøvd og
målt feil: en lagret liste som starter med «Info» fikk hele resten av katalogen
dyttet inn foran seg.

**RELIEFF-SLIDEREN SKRIVER TO TING, og det er kallstedets ansvar (MapView,
`settSnarveiRelieff`).** Av/på lagres PER KART og styrken er GLOBAL — to ting på
to steder — men brukeren stiller dem med ÉN skyv, der «0» betyr av. Komponentene
er dumme med vilje: de viser trinnet de får og sier fra når brukeren drar.

**RELIEFF-STILEN (skarp/mjuk) ER GLOBAL FRA v8.0.30**, som styrken
(`useReliefSettings.reliefMode`). Den var per kart, og hoppet tilbake til
«Skarp» hver gang appen byttet kart-id under brukeren — «Gjør dette til
hovedkart» og «Bygg på nytt» gir en ny id, og init-prefs bærer tema og lag men
ikke relieff. Valget står bare i Kartstil-fana (Format-fanas globale kopi er
borte), og gamle per-kart-verdier leses ikke og ryddes ved neste valg.
Naboflisene følger stilen fra v8.0.30 (kartflatas `settRelieff` gjelder hele arket).
De var alltid vektor fra v5.19.0 fordi raster var den eneste kostnaden som
skalerte med flisetallet; eieren la det hensynet bort, fordi skjøten mellom en
mjuk aktiv flis og skarpe naboer var synlig. Hillshaden caches per flis og
deles av begge stilene.

**OG FRA v7.8.4 GJELDER DET BEGGE FLATENE.** Kartstil-fana hadde en av/på-bryter
(per kart) VED SIDEN AV styrke-slideren (global), mens raden hadde bare slideren.
Begrunnelsen var at bryteren og knotten er to ulike ting som lagres to steder —
sant, men det er en implementasjonsdetalj, og brukeren stiller ett spørsmål: skal
det være relieff her, og hvor mye? To flater med hver sin modell for det samme
spørsmålet er én for mye: den som skrudde relieffet av i fana og siden dro radens
knott opp, så ingenting skje. Fana bruker nå samme setter, og bryteren er borte.

**RADEN ER ET GITTER, OG DEN ER EN EKTE SKUFF (v7.5.0)** (`SnarveiRad.vue`).
Fram til v7.5.0 var den en flex-rad som målte hver knapp for seg. To ting fulgte
av det, og begge ble meldt fra felt: antallet per linje endret seg med
tilstanden (sju ikoner sammenlagt, fire med etikett utfoldet), så raden så ut
til å stokke om på seg selv, og knappene var ulikt brede fordi hver var så bred
som ordet sitt. Nå er det ett gitter med FASTE, LIKE kolonner
(`grid-template-columns: repeat(N, minmax(0, 1fr))`). `N` regnes av den
BREDESTE cella — altså den med etikett — og er den samme i begge tilstandene.
Sammenlagt vises første rad; draget avdekker resten.

**TO TING I MÅLINGEN ER LETTE Å GJØRE FEIL, og begge ble gjort feil først:**
1. *Høydene MÅ leses med `height: auto`.* Et gitter med FAST høyde sizer
   radsporet etter containeren, og med `align-self: stretch` blir cella nøyaktig
   så høy som sporet — uansett hva den inneholder. Første utgave leste
   `scrollHeight` med høyde-bindingen på og fikk 50 px i BEGGE tilstandene:
   etiketten var der, men cella nektet å vokse rundt den, så skuffa hadde null å
   dra i. `maaler`-flagget står på under målingen nettopp for det.
2. *Den SAMMENLAGTE høyden kan ikke leses av gitteret i det hele tatt.* Med
   `height: auto` står ALLE radene der, så `offsetHeight` ved dra = 0 gir full
   høyde. Fikk alle snarveiene plass på én rad var det tilfeldigvis riktig; på
   en smal skjerm sto skuffa åpen fra start. Høyden regnes av FØRSTE celle
   pluss gitterets topp-polstring.

Fire ting er lette å «forenkle» bort:

1. **HÅNDTAKET ER ET HÅNDTAK, IKKE ENDA EN SNARVEI (v7.4.0), og det skjules
   ALDRI.** «Mer / Mindre» var en knapp med ikon og etikett i SAMME flex-rad som
   funksjonene — formet som en snarvei, plassert som en snarvei, og den eneste
   knappen i raden som ikke gjorde noe med kartet. Nå er det appens grå
   drawer-håndtak (`.snarvei-handle`), bunnplassert og midtstilt som i
   punkt-arket. Det står ALLTID, også når alt får plass — det er også eneste vei
   til «Sorter snarveier», og rekkefølgen er nettopp det som avgjør hva som
   havner bak det på en smal skjerm. Fordi det ligger på sin EGEN linje under
   raden spiser det ikke bredde fra knappene.
   **DRAGET ER KONTINUERLIG, OG ET KLIKK GJØR INGENTING (v7.5.0).** Høyden
   følger fingeren (`dra` ∈ [0,1]), etikettene toner inn med den, og de neste
   radene glir opp fra kanten. På slipp DOKKER skuffa med `pickSnapTarget` fra
   `useDraggableDrawer` — samme retnings-baserte regel som hvert bunn-ark, så et
   svakt drag committer. Klikk-toggelen er FJERNET: et lite drag og et tapp
   gjorde helt ulike ting på samme piksel. **Piltastene står igjen**, og de er
   den ene grunnen til at håndtaket fortsatt er en `<button>` — uten dem finnes
   skuffa ikke fra tastatur (SC 2.1.1).
   **Vokse-rommet kan være lite:** får alle snarveiene plass på én rad er hele
   forskjellen de fire pikslene etiketten legger på, og et 1:1-drag ville vært
   over før man merket at man dro. Divisoren er derfor det STØRSTE av
   vokse-rommet og `DRA_MIN_PX` (72).
   **«Sorter snarveier» er FRISTILT** — sin egen svarte, midtstilte knapp under
   den utfoldede skuffa, uten ikon. Den handler om RADEN og ikke om kartet, og en
   plass mellom Måling og 3D ville gjort den til nok en ting man trykker på ved
   et uhell. Den toner inn med draget, som alt annet det avdekker.
2. **Budsjettet er VIEWPORTEN, ikke en forelder.** Raden er en pille med
   `width: max-content` som svever midt over kartet — det finnes ingen boks som
   klemmer den, så en måling av forelderens bredde ville målt radens EGEN bredde
   og jaget sin egen hale (værrad-fella, v6.3.12). Derfor
   `innerWidth − KANT_PX`, og derfor ettersjekken mot den ekte rendrede bredden:
   avrunding gjør prognosen ett hakk optimistisk.
   **MEN DA MÅ FORELDEREN FAKTISK VÆRE FULL BREDDE, og det var den ikke
   (v6.6.1).** Raden hang i den vanlige midtstillings-innpakningen —
   `position: absolute` med `left: 50%` og `-translate-x-1/2`, som resten av
   `--ovl-top`-chipene bruker (`mapCenterStyle`). Et absolutt plassert element
   med `left: 50%` og `right: auto` får bare avstanden fra `left` til
   containerens høyrekant som tilgjengelig bredde: **180 px på en 360 px-skjerm.**
   Transformen flytter boksen etterpå og gir ingenting tilbake. Raden brøt derfor
   til to linjer med et budsjett på 336 px og et innhold på 292 — og hver
   forklaring man leter etter i målingen er feil sted. Raden har nå sin EGEN
   innpakning (`snarveiRadStyle`: `left: 0`, `right: <panelbredde>`, med
   `justify-center`), som gir samme midtpunkt og hele bredden. Chipene som ikke
   bryter kan gjerne bli i `mapCenterStyle`; en boks som bryter, kan ikke.
3. **Knappene måles SYNLIGE.** En skjult knapp har bredde 0, så hver måling
   skjer med alle knappene i DOM-en og raden `visibility: hidden` det ene bildet
   det tar. Tekstskala og fontlasting endrer bredden, så begge utløser ommåling.
   **SNARVEIENE FØLGER TEKSTSTØRRELSEN, OPP TIL 200 % (v7.4.0)**, som resten av
   appen. `zoom` settes på hver KNAPP og ikke på raden: en zoomet rad skalerer
   også sitt eget gap og sin egen polstring, og da måles et budsjett i én enhet
   mot knapper i en annen. Med `zoom` på knappen leser `getBoundingClientRect()`
   den ekte skjermbredden, altså nøyaktig det målingen trenger. Ved 200 % får
   tre knapper plass i stedet for seks — det er MENINGEN, resten ligger ett drag
   unna.
4. **HVER SNARVEI HAR SIN EGEN MØRKEGRÅ FLATE (v7.5.0).** Fram til nå var flata
   usynlig til man holdt musa over: knappene fløt som løse ikoner i én svart
   boks, og bare den aktive posisjonen hadde en form. Nå har alle den samme
   avrundingen og samme størrelse, og «på» er en FARGE-forskjell og ikke
   forskjellen på å ha en flate og ikke ha en.

**LUFTA RUNDT DRA-HÅNDTAKET ER DEN SAMME OVERALT (v7.5.0), og den er LIK over og
under.** Eieren hadde snarvei-skuffa og punkt-arket åpne samtidig og så at de
ikke matchet — den ene hadde `pt-3.5 pb-3`, den andre noe annet. Alle fem arkene
(punkt, funksjon, kulturminne, målestasjon, innstillinger) og snarvei-skuffa
bruker nå `py-3`. Med LIK verdi over og under er «lufta rundt håndtaket» ett
tall enten arket henger fra toppen eller fra bunnen; en asymmetrisk verdi ville
sett riktig ut i det ene og feil i det andre. En røyk-sjekk måler begge deler.

**POSISJON OG «NORD OPP» VAR EN FAST GRUPPE I RADEN (v6.6.1), og gruppa falt i
v7.3.0 — les avsnittet som en begrunnelse for at posisjonen står FØRST i
standard-rekkefølgen, ikke som gjeldende layout.**
De sto som to runde skiver på arkets høyre kant fra v6.5.68 — riktig tanke, feil
sted: de lå midt i kartflata man leser. `NAV_SNARVEIER` i `lib/snarveier.js` er
bevisst en EGEN liste og ikke to oppføringer i `SNARVEIER`, fordi de skiller seg
på to måter som begge må være synlige: de SLÅR NOE PÅ (aksentgrønn flate +
`aria-pressed`, samme par som hver vippebryter i skuffene) framfor å gjøre noe,
og **de sorteres ikke og kollapser aldri inn i nedtrekket** — posisjonen er den
ene knappen man rekker etter mens man går, og en knapp som havner bak «Mer»
fordi man sorterte Stifinner først er en knapp man ikke finner i regnvær. De
spiser derimot av målingens budsjett (`fastPx`), ellers ville raden lovt plass
til knapper gruppa allerede har tatt. Kompasset faller bort uten rotasjon.

**MERK AT SIKKERHETSNETTET GJØR ETTERSJEKKEN BLIND FOR BREDDE (v6.6.1).** Den
spurte «er raden bredere enn budsjettet?», og med `flex-wrap: wrap` på kan det
per konstruksjon ikke bli sant — raden bryter i stedet. Resultatet var en
sammenlagt rad på to linjer på en vanlig telefon. Ettersjekken leser nå
`offsetTop` på alt som er merket `data-linje`: er de ikke på samme linje, er
prognosen én for høy.

**Rekkefølgen er brukerens og persisteres** (`lende-snarvei-rekkefolge`).
Sorteringen er dra-og-slipp MED opp/ned-knapper ved siden av: et drag uten et
tastatur-alternativ er en funksjon som ikke finnes for den som ikke kan dra
(SC 2.5.7).

**DRAGET FLYTTER INGENTING FØR FINGEREN SLIPPES (v6.6.1).** Første utgave
sorterte lista LIVE: raden man holdt i sto stille, mens de andre byttet plass
rundt den — så det eneste som beveget seg var det man IKKE så på, og eieren
meldte at han knapt så at noe var sortert. Nå løftes raden man drar i ut av
flyten og følger fingeren, et stiplet SPØKELSE blir igjen der den lå (uten det
kollapser lista i det draget starter, og alt under spretter opp et hakk før man
har flyttet noe), de andre radene glir én radhøyde til side for å vise hvor den
lander, og spøkelset tones ut når slippet er commitet. Fordi ingenting flytter
seg underveis er radhøyden konstant og målindeksen ren aritmetikk
(`flytteIndeks`) — den gamle måtte lese midtpunktene på nytt for hver bevegelse,
fordi radene den målte selv var forskjøvet av draget. Nummereringen er borte og
opp/ned er 32 px: 44 px-regelen gjelder knapper som står alene på et kart, ikke
to naboer i en liste, og ved 200 % tekst var tallkolonna det som dyttet knappene
ut av boksen.

**Funksjons-skuffene deler ETT skall** (`FunksjonDrawer.vue`), og formen er
punkt-arkets med vilje: 45 dvh starthøyde, dra-håndtak som er en EKTE knapp
(v6.5.48), tekststørrelse og lukk i headeren. En funksjon som ser ut som noe
annet leses som noe annet. Kommer det en fjerde funksjon som trenger et panel,
er den en INSTANS her og ikke en ny komponent.

**TEKSTSTØRRELSEN ER ET SPENN, IKKE FIRE KNAPPER (v7.8.4).** Hovedmenyen hadde
fire samtidige valg — 100/125/150/200 — og `setTextScale` godtok bare de fire
verdiene. Eieren ba om fri justering, og det er en bedre modell for nettopp denne
innstillingen: den som må ha 135 % for å lese uten briller, har ikke 125 og 150 å
velge mellom. Menyen er nå én slider (100–200 %, hele prosent), og
`useUiTextScale` KLEMMER til spennet i stedet for å slå opp i en liste.

**MEN A-KNAPPEN I ARKENE BEHOLDER DE FIRE HAKKENE, og det er ikke en rest.**
Plassen i en ark-header er ETT trykk, ikke et spenn, og «litt større, takk» er
fortsatt fire stasjoner. Knappen VISER den satte prosenten nøyaktig — står
skalaen på 137, sier flata 137 — og flytter til første hakk OVER den. Det er hele
forskjellen fra før: lista er KNAPPENS trinn, ikke skalaens lovlige verdier.
Merk at den gamle regelen «en ukjent verdi faller til første hakk» måtte snus av
samme grunn: den fantes fordi ingenting kunne SETTE en verdi mellom hakkene, og
en knapp som kastet brukeren fra 137 til 100 ville lest som en nullstilling.

**OG SPENNET SETTES VED SLIPP, IKKE PER PIKSEL (v7.8.7).** Slideren skrev
skalaen på `input`, altså for hver verdi fingeren passerte — og skalaen speiles
som `--ui-skala` på ROTA, så hele appen (menyen selv inkludert) reflowet mens
fingeren sto på håndtaket: sporet flyttet seg under tommelen, og man siktet på
et mål som beveget seg. `change` er den riktige hendelsen og ikke `mouseup`: den
fyrer ved slipp på BÅDE berøring og mus, og med én gang på piltastene, altså i
alle tre betjeningsformene. **Tallet over sporet følger likevel fingeren** — det
er hele tilbakemeldingen man har mens man drar — og det koster ingen reflow
utenfor sin egen boks fordi plassen er RESERVERT for den største prosenten.
Høyden må stå på PLASSEN og ikke på tallet: tallet bærer den valgte
skriftstørrelsen, så en `min-height` i `em` der ville vokst med seg selv og
dyttet slideren nedover under draget. En røyk-sjekk spiller av `input` og
`change` HVER FOR SEG — Playwrights `fill()` fyrer begge, så et drag må spilles
av for hånd, og uten den halvdelen ville en tilbakeføring til `input` gått rett
gjennom.

**KOMPASSNÅLA BOR NEDE TIL HØYRE (v7.8.4; fra v9.0.0 rett over DOKKA; FRA
v9.0.2–v9.0.9 I TOPPRADA, og fra v9.0.10 nede til høyre igjen)** (`KompassKnapp.vue`). Den har flyttet tre ganger: FAB (til v1.0.77), fast knapp i
snarvei-raden (til v7.3.0), linjal-boksen nede til venstre (v7.3.2–v7.8.3). Det
siste stedet var riktig i seg selv, men etterlot venstre kant med TO ting som
vokser med tekststørrelsen — nåla og linjalens meterangivelse — mens høyre kant
hadde én knapp og ellers ingenting. Løftet over Lende-knappen er `3rem ×
tekstskalaen`, ikke et fast tall: den knappen bærer `zoom` og er 96 px høy ved
200 %, så et fast løft ville lagt nåla midt oppå den på nøyaktig den
innstillingen som trenger plassen mest. Er chatten ikke aktivert, finnes ikke
knappen, og nåla står alene nederst til høyre.

**SNARVEI-SKUFFA HAR ET TAK, OG HÅNDTAKET STÅR UTENFOR RULLEFLATA (v7.8.4).**
Pilla hadde ingen max-høyde: den ble så høy som gitteret og knott-panelet MÅLTE,
og ved 200 % tekst er den summen høyere enn skjermen — håndtaket, altså den ene
kontrollen som legger skuffa sammen igjen, havnet under nederste skjermkant.
Taket regnes av VIEWPORTEN (fra v9.0.0: `100dvh − --ovl-top − --dokk-bunn −
bula − 0.75rem`, altså alt mellom topprada og bunnkanten), og innholdet ruller
inne i pilla. **Håndtaket er et barn av PILLA og ikke av rulleflata** — en `overflow: auto` rundt hele pilla ville bare flyttet problemet
inn i en rulleflate man må finne. `min-h-0` på rulleflata er ikke valgfri: en
flex-boks har `min-height: auto` og nekter å krympe under sitt eget innhold, så
uten den klipper taket håndtaket bort igjen. Og fordi pilla har `touch-none` for
dra-gesten, må rulleflata få `touch-action: pan-y` NÅR den faktisk ruller — og et
pekertrykk inne i den starter da ikke et drag. De to følges ad i `rullbar`; faller
de fra hverandre, får man enten en rulleflate man ikke kan rulle eller en skuff
som legger seg sammen hver gang man prøver. **Åpen ligger raden på z-50** — og
fra v9.0.0 skjules linjalen, kompasset og lende-pilene mens den er åpen, fordi
pilla er en ramme uten fyll.

**Tekststørrelse-knappen gjør nå det samme i alle ark** (`SkuffHeader.vue`).
Den gjorde det ikke: punkt-arket zoomet etikett og tittel, innstillings-skuffen
bare kroppen, og turark/målestasjon/kulturminne lot tittelen stå fast. Regelen
er den som allerede var riktig: **alt som er INNHOLD zoomes** — etikett, tittel,
undertekster og ikonene som hører til dem — mens **A-knappen og X-en beholder
sine 32 px**, fordi de er veien TILBAKE fra et valg som nettopp gjorde alt
større. Zoom settes på etiketten og tittelen HVER FOR SEG og aldri på
kontrollraden: en zoomet rad skalerer polstringen og dytter X-en ut av skjermen
(v6.3.12).

**RENAME-ARKET FØLGER SAMME REGEL (v7.8.1), og det er ikke enda et ark som
tilfeldigvis manglet knappen.** `RenameMapDialog` er den ene flata i appen der
brukeren SKRIVER, og navnet man retter er ofte langt og fullt av æ/ø/å — altså
nøyaktig der 12 px koster mest. Arket bruker ikke `SkuffHeader` (det er en
modal, ikke et bunn-ark med håndtak), så regelen er kopiert inn for hånd:
`zoom` på tittelen og på kroppen HVER FOR SEG, `TekstStorrelseKnapp` og X-en
utenfor begge. Røyktesten måler at tekstfeltet vokser og at X-en blir stående —
den kan ikke enhetstestes, siden prosjektet ikke monterer Vue-komponenter.

**KARTNAVNET I TOPPRADA FÅR HELE STRIPA MELLOM DE TO FASTE IKONENE (v7.8.1).**
(Historikk: navnet bor i søkepanelet fra v9.0.2 — se «v9.0.2» nederst.)
Det sto på `max-w-[42%]` av rada — under halvparten av den ledige plassen — så
et vanlig norsk stedsnavn med kommune og hytte i parentes ble klippet til de
første tolv tegnene med tomrom på begge sider. Navnet ligger nå i en `flex-1
min-w-0`-innpakning (`data-kartnavn-plass`) mellom hamburgeren og søket, og
pilla selv er `w-max max-w-full`: den vokser bare til sitt eget innhold, så et
kort navn er fortsatt en kort pille. **Lufta er `gap-2` på rada og ikke marger
på hver del** — tre deler med hver sin marg kommer i utakt første gang noen
rører én av dem.

**Og `max-w-full` VIRKER inne i `zoom`-laget — det er målt, ikke antatt.**
Prosenten løses mot forelderens EKTE skjermbredde, i motsetning til `vw`/`vh`
(v6.3.12), så pilla kan beholde sin egen zoom og likevel stoppe på kanten.
Røyk-sjekken måler begge deler ved 100 % og 200 %, og seeder sitt eget kart for
å gjøre det: demokartene er `BUILTIN`, og der kan navnet ikke endres — så
verken rename-pilla eller arket finnes på `/kart/vardasen`.

## Viktig arkitektur-merknad — chatten leser kartinnholdet, den regner ikke (v8.0.8)

`kartinnhold` i `lendeAiTools.js` bygger en indeks av kulturminner, NVE-stasjoner
og stier (`lib/kartInnhold.js`, ren) og svarer med ferdige tall. Tre ting er
lette å «rydde» bort:
1. **Cache-nøklene er LAGENES.** Brukerminner nøkles på kartets lagrede `bbox`
   (som `useHeritageLayers`), fredede og stasjoner på hjørne-bboxen. En annen
   nøkkel gir en indeks som henter alt på nytt og ikke virker offline.
2. **Pekerne er koordinater, ikke navn** (`sendMerkeKommando({ punkt: true })`).
   Uten flagget slår MapView opp navnet i søkeindeksen, og stasjonen
   «Stordammen» ville merket VANNET Stordammen.
3. **Riksantikvarens OGC API for Askeladden (`LokaliteterEnkeltminnerOgSikringssoner`)
   er MÅLT ubrukelig for kartet** (nov. 2026): `geometry: null` og bbox ignoreres.
   Fredede kulturminner kommer derfor fortsatt fra Geonorge WFS.

## Viktig arkitektur-merknad — deling av kart har TO veier, og det er med vilje

1. **Lenke (`useKartDeling.js`)** — deler OPPSKRIFTEN: bbox, ekvidistanse,
   aspekt. Mottakeren bygger sin egen kopi. Lett, men krever nett hos begge.
2. **Fil (`useKartPakke.js` → `lib/kartPakke.js`)** — deler HELE kartet som en
   gzip-et `.lendekart`: ferdig SVG, DEM, kulturminner og NVE-stasjoner. Tung,
   men virker uten dekning. Fila går til telefonens delings-ark.

Ikke slå dem sammen. De løser hver sin situasjon, og begge skal stå.

**Stjernemerkede kulturminner FØLGER MED i fila, og det er en beslutning
(v6.5.53).** `PERSONLIGE_FELTER` i `kartPakke.js` stripper markeringer, GPS-spor
og strekstil på vei ut; `stjerneminner` står bevisst IKKE der. En stjerne er
kuratering — «disse er verdt å se på denne turen» — og det er nettopp det som har
verdi for den som får fila, mens markeringer og spor er en dagbok. Nøklene er
kildens egne ider (`k:`/`f:`), altså de samme hos mottakeren, og
`samleOfflineData` tar allerede med begge bboksene og detaljteksten bak hvert
ikon. Ringen strippes derimot i BEGGE klone-stiene i `useKartEksport`: pulsen bor
i app-CSS, så et statisk ark ville vist tre frosne sirkler som leses som en feil
i kartet.

**Datalagene virker offline fordi de allerede sjekker `protectedAreaCache` før
nettet.** Eksporten (`lib/offlinePakke.js`) fyller cachen mens den har dekning,
tar radene med i fila, og importen skriver dem inn igjen med FERSK TTL — en fil
kan ha ligget en måned i en chat. Lag-koden vet ingenting. **Legger du til et nytt
runtime-hentet lag, er det ÉN ting som må gjøres:** hent det i `samleOfflineData`
med nøyaktig samme cache-nøkkel som laget slår opp på.

**Unntaket, og det er med vilje: VÆRVARSEL PAKKES IKKE (v5.21.0).** Det er det
eneste laget der utdatert betyr FEIL og ikke bare mindre presist. Importen
(`skrivOfflineData`) setter FERSK TTL på hver rad — det er hele poenget for
kulturminner og verneområder — men en prognose fra en fil som har ligget en måned
i en chat ville da blitt vist som om den gjaldt nå. `vaer1:`-nøkkelen har derfor
ingen linje i `samleOfflineData`, og `ttlForKey` gir den 30 minutter. Ikke «rett»
dette som en glemt kilde. Bboksen må komme fra
`wgs84BboxFromMeta` (`utm.js`) — den lå i tre kopier fram til v5.20.0, og en
nøkkel som bommer med én desimal gir en fil full av data ingen leter etter.
Det oppdages først når turkameraten står på fjellet.

**Direkte overføring telefon-til-telefon (Bluetooth/WebRTC) er VURDERT OG
FORKASTET (v5.20.1).** Ikke ta det opp igjen uten nye argumenter:

- *Web Bluetooth* er blindvei. Safari/iOS støtter det ikke i det hele tatt, og
  Apple har sagt de ikke vil. På Android er API-et dessuten bare «central»: en
  nettside kan koble seg TIL en dings, men kan ikke selv annonsere seg som en.
  To telefoner ser derfor aldri hverandre. BLE-hastigheten ville uansett gjort
  et 5 MB-kart til flere minutters overføring.
- *WebRTC over felles hotspot med QR-håndhilsning* ville teknisk virket på begge
  plattformer, men krever kamera, QR, en SDP-utveksling som må gå opp, og Apples
  lokalnett-tillatelse. Eieren vurderte test-kostnaden i felt som for høy mot
  gevinsten.
- **Vi har allerede Bluetooth — via operativsystemet.** `navigator.share({files})`
  åpner delings-arket, der AirDrop, Quick Share, Nearby Share og Bluetooth bor.
  Ingen av dem trenger nett. Det er hele poenget med at eksporten leverer en FIL
  og ikke en strøm: OS-et er bedre på nærradio enn vi noen gang blir.

## Arkitektur-gjeld og duplikater — LES DETTE FØR DU BYGGER NYTT

Denne seksjonen finnes fordi Claude starter hver økt blind og bare leser det
oppgaven tvinger fram. To nesten identiske 3D-scener levde side om side i
måneder (`tourScene` + `exploreScene`, slått sammen i v5.7.0) uten at det ble
oppdaget, rett og slett fordi ingen oppgave hadde begge filene i konteksten
samtidig. Står gjelden her, er den i synsfeltet fra første melding.

**Regelen: skal du bygge en ny variant av noe som finnes, les originalen
FØRST og spør om varianten egentlig er en OPSJON på originalen.**

Kjent gjeld, oppdatert etter hver leveranse som rører den:

- **`MapView.vue` er ~4 370 linjer** (v9.0.0) og er fortsatt appens største risiko: alt
  møtes der, og Claude ser bare utsnitt av den om gangen. Fem domener ble
  trukket ut i v5.8.0 — `use3dEntry.js` (3D-inngangen), `useKartDeling.js`
  (utgående deling), `useDeltTur.js` (innkommende tur-lenke),
  `useLagStyring.js` (lag/presets/dybde), `useGpsSpor.js` (GPS, opptak,
  høydeprofil), og `useKartKnotter.js`
  i v5.10.0 (strek/relieff/tekst-skala/font + FAB-panelene), og i v5.11.0
  `useNaerhetsvarsel.js` + `useMaaling.js`, og i v5.12.0 `useKartEksport.js`,
  `useTemaBytte.js` + `useGpsTips.js`, og `useKartSok.js` i v5.13.0 (fritekst-søk,
  highlight, panToSettled).
  **Sju av uttrekkene er SLETTET i v10.0.0**, fordi kartflata
  (`src/lib/kartflate/`) gjør jobben deres: `usePinchZoom`, `usePanGrenser`,
  `useGestPerf`, `useNavnLod`, `useViewportCull`, `useReliefRender` og
  `useGhostTiles`. Avsnitt lenger opp som navngir dem beskriver begrunnelser
  som fortsatt gjelder, ikke filer som finnes — se «Kartflata» nederst.
  **Opprydningen er ferdig, og fila har et kart øverst — les det først.**
  Det som står igjen er montering, livssyklus, komposisjonen av
  composable-kallene, modus-glue-en og malen.

  **Og én ting eieren la til (v5.16.0), som er en bedre begrunnelse enn
  «for mange avhengigheter»:** kode som møtes på tvers av domener HJELPER
  orienteringen når den ligger samlet i det sentrale viewet. Claude leser aldri
  hele kodebasen, men leser alltid noe av MapView — så et kryss som er synlig
  der er lettere å forstå enn ett som er skjult i en composable ingen oppgave
  tvinger fram. Målet er ikke færrest mulig linjer i MapView; det er at det som
  står der skal være det som fortjener å stå der.

  **To ting ble MÅLT og forkastet (v5.15.0) — ikke ta dem opp igjen uten nye
  argumenter:**
  1. *Stifinner-glue-en* (L1490–1700, 212 linjer): 23 avhengigheter. En
     composable med 23 deps er MapView med et lengre kallsted. Det er ikke en
     søm, det er et kryss der fire domener møtes (måling, annotering, sti,
     kontekstmeny). Skal den ut, må modus-maskinen formes om FØRST — en ekte
     refaktorering med atferdsrisiko på appens kjernefunksjon.
  2. *Drawer-ens 111 props* (fordelt på 8 `Drawer*Tab`-komponenter): ville
     spart ~60 mal-linjer (2 % av fila) mot å endre prop-kontrakten i åtte
     barn-komponenter. Feilmodusen er en feilstavet prop-sti → STILLE død
     funksjon, siden Vue ikke kaster på udefinerte props. Verktøyene her er
     svakest på nettopp det. Dårlig bytte. **Merk fra v5.10.0:** linjetallene her er anslag fra
  utsiden. FAB-blokka var anslått til 518 linjer og «ett domene», men inneholdt
  fire — knottene, standarder for nye kart, maks-fliser og navnespråk. Les
  blokka før du stoler på tallet, og følg sømmen framfor tallet.
  Rører du et domene som allerede er ute: gjør endringen i composable-en, ikke
  i MapView.
- **STEDSNAVN COUNTER-ROTERES LIVE UNDER GESTEN, og det er en MÅLT avveining
  (v6.5.25).** Fram til v6.5.24 hoppet `applyUprightLabels` over hele
  rotasjons-gesten. Grunnen var ekte: kart-diven er et composited lag under
  gesten (`will-change: transform`), så rotasjonen er gratis — men skriver vi en
  transform på tekstene, blir laget skittent og HELE SVG-en rasteriseres på nytt
  hver frame. Det er ikke fjernet, det er betalt for: én rAF-koalescert skriving
  per frame, ett snapshot per gest (querySelectorAll/closest/baseVal ut av
  frame-løkka, cullet og LOD-skjult ut av settet), og et frame-budsjett i
  `lib/mykRotasjon.js` som slår live-modus AV for kartets levetid når passene
  sprekker og skriver hvorfor i perf-loggen. **Budsjettet er ikke pynt** — det er
  det som gjør at en tung mosaikk på en gammel telefon får den gamle oppførselen
  i stedet for hakking, og «forenkler» man det bort, er det bare de raske
  telefonene som merker det. `forHverUpright` er ÉN iterasjon delt av den
  autoritative passeringen og snapshotet, nettopp for at de to aldri skal få
  hvert sitt syn på hva som skal stå opp. Røyk-sjekken måler MIDT I gesten med
  syntetiske to-finger-eventer; en måling etter gest-slutt er grønn også uten
  fiksen.
- **RØYKTESTENS VARDÅSEN-KART CACHES, og nøkkelen er poenget (v6.5.24).**
  Byggingen henter Overpass + Kartverket og er både det dyreste steget og det
  eneste som kan feile fordi en tredjepart har en dårlig dag. Kartet er en ren
  funksjon av `src/lib` + `scripts/build-vardasen-svg.js` + avhengighetstreet i
  `package-lock.json`, og nøkkelen (`scripts/kartcache-nokkel.mjs`, med tester)
  er hashet over nøyaktig de filene. **Lockfila må inn UTEN appens egen
  versjon:** prosjektet bumper den i hver PR, så en rå hash av fila gir en
  nøkkel som endrer seg hver gang og en cache som ALDRI treffer. Det ble målt i
  CI-kjøringen som innførte cachen — samme filtall, ny hash, ingen kartkilde
  rørt. **`src/lib/tour3d/**` er UTE av nøkkelen med vilje:**
  3D-motoren LESER kartet, den lager det ikke — og det er 3D-PR-ene som trenger
  et ekte kart, så en nøkkel som tok med tour3d ville bommet på hver kjøring som
  har nytte av cachen. **Ingen `restore-keys`:** et delvis treff ville gitt et
  kart bygget av kode som ikke lenger finnes, altså grønne sjekker på et ark de
  ikke beskriver — samme felle som `--hoppbygg` finnes for å unngå. Rører du
  kart-pipelinen, bygges kartet på nytt av seg selv; trenger du en fersk bake
  uten å røre en kildefil, bump `NOKKEL_VERSJON`.

  **ET KART MED SYNTETISK DEM ER IKKE «DET EKTE KARTET» (v9.0.65).**
  Byggeskriptet kaster ikke når Kartverkets WCS er nede — det faller til
  syntetisk DEM og skriver et kart likevel. `harEkteDem` (samme fil som
  nøkkelen) avviser det både fersk bygd og fra cachen; ellers feiler
  relieff-sjekkene på en tredjeparts nedetid, og cachen bærer feilen videre.
  `royk:n50ark` hopper over av samme grunn (`scripts/wcsProbe.mjs`), men bare
  på 5xx, tidsavbrudd eller brutt forbindelse fra HVERT endepunkt: 4xx og 200
  betyr at tjenesten svarer, og da er en rød test vår.
  **Proben spør om et NYTT utsnitt hver gang (v9.0.66):** Kartverket har en
  Squid-cache foran WCS-en, og en fast adresse ble svart 200 derfra mens hver
  ekte henting ga 503. De to relieff-sjekkene i `royk` hopper over på samme
  vilkår (`hoppUtenHoydedata`): demokartet har ikke DEM-et lagret, appen henter
  det fra Kartverket når relieffet trenger det.

  **OG DEN MÅ FYLLES FRA MASTER, ellers er hele cachen pynt (v6.5.26).** Et
  kjørende workflow henter bare caches fra SIN EGEN gren eller fra
  standardgrena. Kjørte røyktesten bare på `pull_request` — som den gjorde i to
  dager — skrev hver PR kartet til en gren som ble slettet i det den ble merget,
  og neste PR bygde fra Overpass på nytt. Det ble målt på PR #373: full bygging,
  og så «Cache saved with key: royk-vardasen-v1-123-…» til ingen nytte. Derfor
  kjører jobben også på push til master, UTEN paths-filter — GitHub Actions
  støtter ikke YAML-ankere, og en kopiert sti-liste drifter fra originalen
  første gang noen legger til en sti bare ett sted. På master står dessuten
  `cancel-in-progress` av: der er jobben å FYLLE cachen, og en avbrutt kjøring
  skriver ingen.
- **Rutingen har sin egen røyktest (v5.22.7).** `npm run royk:ruter` går gjennom
  hver rute, hver redirect og boot-gjenopptaket i `router.js`. `npm run royk`
  monterer ÉN rute (`/kart/:id`) og sier ingenting om at `/about` lander på `/om`
  eller at `redirect: to => ({ name, query: to.query })` fortsatt beholder
  query-en. Begge går i `royktest.yml`. Merk at testen MÅ nullstille
  localStorage før hver navigasjon: et besøk på `/rute` fikk (til v9.0.2)
  ruteplanleggeren til å skrive `lende-last-mode`, og da sendte boot-hooken en
  senere fersk last av «/» videre — første utgave rapporterte det som at `/kart → /` var brutt i
  vue-router 5, og det var testen som forurenset seg selv.
- **Uttrekk fra MapView har to obligatoriske gater (v5.8.1).** Tre
  monteringsfeil under v5.8.0-uttrekket gikk gjennom BÅDE `npm run test`
  (1 978 tester) og `npm run build` uten en lyd — Vue-oppsettet kaster først
  ved montering, og et bygg monterer ingenting. Derfor:
  `npm run royk` (Chromium mot `/kart/vardasen`, trykker på hvert uttrukket
  domene, feiler på enhver JS-feil) fanger feil som KASTER;
  `npm run navnediff` (top-level-navn og composable-kall mot `origin/master`)
  fanger feil som forsvinner STILLE — en slettet watch, et kall ingen overtok.
  Villede slettinger kvitteres ut med `npm run navnediff -- --ok navn1,navn2`
  i PR-en som gjør dem, aldri ved å skru av jobben. **Legg til én røyk-sjekk
  per nytt uttrekk** (`SJEKKER`-lista i `scripts/royk-mapview.mjs`) — en sjekk
  skal TRYKKE på noe, ikke bare lete etter markup, og den skal FORLATE APPEN I
  NØYTRAL TILSTAND (måle-modus bytter ut fane-raden, og neste sjekk fant ikke
  3D-knappen). CI:
  `.github/workflows/royktest.yml`.
  **FAB-ene tåler ikke programmatiske klikk:** FabCluster (ankeret og knottene)
  er drevet av `pointerdown`/`pointerup` via useLongPress, så `el.click()` fra
  `page.evaluate` gjør ingenting. Bruk Playwright-locator (ekte peker-sekvens),
  eller `page.mouse.down()` + ventetid + `up()` for lang-trykk.
- **RØYKTESTEN KJØRER DELT PÅ TRE, OG DELINGEN ER RUNDGANG (v7.7.12).** Regelen
  over — én ny sjekk per uttrekk — gjør lista monotont lengre, og 65 sjekker i
  ÉN nettleser var oppe i ti minutter per PR. `--del=N/M` i
  `scripts/royk-mapview.mjs` kjører hver M-te sjekk; `royktest.yml` er fire
  jobber (`kart` → `del` ×3 + `ruter` → `royk`), og `royk` er en samlejobb som
  beholder navnet gren-beskyttelsen kan stå på. **Legger du til en sjekk, gjør du
  fortsatt bare det: en oppføring i `SJEKKER`.**

  **Fordelingen er `i % M` og IKKE sammenhengende blokker, fordi det er MÅLT.**
  De elleve 3D-sjekkene sto for 282 av 508 sekunder — 56 % av tida på 17 % av
  sjekkene — og de ligger ETTER HVERANDRE i lista, siden den vokser kronologisk.
  Tre sammenhengende tredjedeler ville lagt hele 3D-blokka i én jobb, og den
  jobben ville vært nesten like treg som dagens udelte kjøring. Rundgang sprer
  klyngen av seg selv og trenger ingen vedlikeholdt vekt-tabell. Tidene står i
  oppsummeringstabellen nettopp for at en klynge som vokser seg tung skal være
  til å se.

  **KARTET BYGGES I EN FORJOBB, ikke i hver del.** Delene kjører med
  `--ikkebyggkart`, så et tapt artefakt gir hoppede sjekker og ikke tre samtidige
  bygg mot Overpass — og alle tre delene svarer likt om de 22 `krever:
  'ektekart'`-sjekkene kjørte. `--lagkart` er forjobbens ene steg.

  **TO EKTE FEIL KOM UT AV DELINGEN, og begge er verdt å kjenne:**
  1. *Hver del starter på sin EGEN første sjekk.* Ventingen på et ferdig kart
     bodde i sjekk nummer én, og alle de andre arvet den ved å ligge bak den.
     Del 3 startet derfor på et halvferdig kart. `ventPåFerdigKart` er nå
     kjøre-løkkas, ikke én sjekks — i BÅDE delt og udelt kjøring.
  2. *Service worker-reloaden traff midt i sjekkene.* `sw.js` kaller
     `clients.claim()` og `main.js` reloader på `controllerchange`, så appen
     laster seg om igjen et ubestemt sted etter første `goto` i HVER kontekst.
     Udelt gikk det bra fordi de to første sjekkene er trege nok til at reloaden
     skjedde i skyggen av dem; delt startet del 3 rett i vinduet og fikk et
     element som nettopp fantes tilbake som null. Røyktesten kjører derfor med
     `serviceWorkers: 'block'` i ALLE kontekster — ingen sjekk måler den, og den
     ene som er i nærheten godtar «Kan ikke sjekke her.» som et gyldig svar.

  Og det delingen HVILER på: kontrakten sier alt at hver sjekk skal FORLATE
  APPEN I NØYTRAL TILSTAND. Delingen er den første håndhevingen den regelen har
  hatt. Ryker en sjekk bare når den kjøres delt, er det sjekken FØR den som ikke
  ryddet opp — en ekte feil, ikke en delings-artefakt.
- **`insertBefore`-fella: ANKERET MÅ VÆRE ET DIREKTE BARN (v7.4.0).**
  `svg.querySelector('[data-label]')` ser ut som «første navne-lag», men den
  FØRSTE `[data-label]` på et ekte kart er en NESTET node — `<g
  data-label="kontur-tall">` ligger inne i `<g data-layer="kontur">`.
  `insertBefore` svarer `NotFoundError` på en node som ikke er barn, og kastet
  tar med seg hele funksjonen det står i. Det har smelt to ganger: fredet-
  kulturminne-laget (`useHeritageLayers`, som nå bruker `appendChild`) og
  dybde-laget (`useLagStyring.dybdeAnker`, v7.4.0). Den siste var dyr å finne,
  for symptomet lå et helt annet sted: `applyLayerVisibility` kalles FØR
  `setMapTheme` i `bruksKartStil`, så kartstilen «Padling» — den eneste som slår
  på `dybde` — satte lagene, viste bryggene og stoppet uten å bytte tema eller
  bli markert. Feilen krever i tillegg et kart med Sjøkart-detaljlag, altså et
  kystkart. Trenger du en posisjon i z-rekka, plukk ankeret blant `svg.children`
  (`dybdeAnker` gjør det og er testet), og husk at `insertBefore(node, null)` er
  `appendChild`.
- **Hoisting-fella (v5.12.0):** `function foo()` er HOISTET, så noen kunne godt
  sende den inn i en composable lenger OPPE i fila. Flytter du den samme
  funksjonen ut, blir den en `const` fra en destrukturering — og den er ikke
  hoistet. `useMapLoadPipeline` fikk `applyTheme` som verdi og krasjet med
  «Cannot access before initialization» til kallet ble flyttet over pipelinen.
  Sjekk hvem som mottar funksjonen FØR du flytter den ut.
- **Sjekk frie variabler i den nye fila:** `npm run frie -- <fil>`. navnediff ser
  bare navn som forsvant fra MapView, ikke den motsatte retningen — at
  composable-en refererer noe som ble stående. Det skjedde to ganger under
  v5.12.0 (`withColophon`, og `wrapperRef`/`visibleLayers`).
- **TDZ-regelen:** sender du en verdi inn i en composable som deklareres lenger
  ned i fila, send en getter (`() => x`) — ikke verdien. To av de tre feilene
  over var dette. Må kallet stå etter en annen composable, skriv HVORFOR på
  kallstedet (se `useDeltTur`-kallet, som må stå etter `useArkFliser`).
- **`mapBuilder.js` er ~3 350 linjer** og gjør henting, klassifisering,
  geometri-sying og SVG-emittering i én fil. Ikke del den opp uten grunn, men
  legg nye kilder som egne `*Fetcher.js` + et lite klassifiseringssteg.
- **Ingen dubletter kjent i 3D** etter v5.7.0: én scene (`scene3d.js`), én
  viser (`Viewer3D.vue`), to rigger (`cameraRigs.js` = følge, `freeRig.js` =
  fri). Kommer det en tredje inngang til 3D, skal den være en OPSJON på
  `create3dScene`, ikke en ny scene.
- **Skyene i 3D vises BARE med værvarselet på, og bare om dagen (v5.27.0).**
  Regelen bor i ÉN funksjon, `oppdaterSkySynlighet` i `sceneCore`, fordi den
  avhenger av to uavhengige brytere (`setVaer` og `setNightMode`) — to steder som
  setter `visible` etter hver sin halvdel av sannheten kommer i utakt straks den
  ene kalles alene. Skyskyggen følger samme regel: flekker på bakken uten skyer
  over leses som en feil i karteksturen. Nedbør, torden, sikt og vinddrift henger
  på VÆRET og ikke på skyene, så natt + vær gir fortsatt regn.
- **Himmelen FØLGER KAMERAET (v5.27.0).** Kuppelen (radius 25 km), stjernene og
  månen sto i origo, mens den frie riggen slipper kameraet
  `3 × max(widthM, heightM)` unna — på et 3×3-ark av 5 km er det 45 km, altså
  utenfor sin egen himmel. `updateAmbient` flytter derfor kuppelen og
  natthimmel-gruppa til kameraets posisjon hver frame. Bare POSISJONEN; roterer
  du dem, flytter stjernene seg med kameraet.
- **Natthimmelen er ASTRONOMISK, og koordinatene er BAKT (v5.27.0).**
  `lib/tour3d/astronomi.js` er ren (Meeus' korte serier) og gir sol/måne-posisjon,
  månefase og lyssidens retning — dreid fra ZENIT og ikke fra himmelpolen, for
  det er zenit som er «opp» på en skjerm (`parallaktiskVinkel`). Stjernene bakes
  av `scripts/bygg-stjerner.mjs` (`npm run bygg:stjerner`) fra HYG-databasen til
  `lib/tour3d/stjerner.js`: 173 stjerner + linjer for 15 stjernebilder.
  **Ikke skriv koordinater for hånd** — de er det eneste her som kan være FEIL
  uten at noe ser rart ut, og en stjerne 2° på skeive er en stjerne på feil
  plass. Testene er ankret i Meeus' egne gjennomregnede eksempler og i at
  Polstjerna står i nord i høyde lik breddegraden. **`solRetning` i `puffSkyer`
  er fortsatt LÅST til hillshade-azimuten** (se v5.22.1 under) — astronomien
  gjelder natthimmelen, ikke lyssettingen.
- **PRESESJON: stjerner og planeter JA, sol og måne NEI (v5.28.0).**
  `astronomi.presesserTilDato` flytter J2000-koordinater til middeljevndøgn for
  datoen. Katalogen (`stjerner.js`) og planetene (`planeter.js`) er J2000 og MÅ
  gjennom den før de møter en stjernetid; `solEkvatorial` og `maneEkvatorial` er
  allerede i jevndøgn for datoen — Meeus' serier bærer presesjonen selv — og skal
  IKKE. To himmelobjekter i ulike rammer er en feil ingen test fanger uten at man
  vet å se etter den. Fram til v5.28.0 manglet stjernene presesjonen helt: 16
  bueminutter i snitt, 22′ på det verste. Formen er den RIGORØSE (Meeus 21.3);
  tilnærmingen `Δα = m + n·sinα·tanδ` sprenger nær polene, og Polstjerna er den
  ene stjerna alle sjekker.
- **Planetene regnes lokalt, og det er et krav (v5.28.0).** `lib/tour3d/planeter.js`
  er JPL-ens «Approximate Positions of the Major Planets» + Kepler. Det FINNES
  API-er (JPL Horizons, astronomyapi.com) — de er utelukket fordi hele
  bruksområdet er en natt på fjellet uten dekning. Nøyaktighet, målt mot
  `astronomy-engine` (uavhengig VSOP87): under 1′ på de indre, 5′ på Saturn, som
  er prisen for at lineære elementer ikke modellerer Jupiters perturbasjoner.
  Magnitudene bruker Almanakkens POLYNOMER og ikke ett lineært fase-ledd — med
  lineært kom Venus ut på −5,9, og Venus kan ikke bli lysere enn −4,9.
- **Fasit fra uavhengige implementasjoner er BAKT INN i testene, ikke hentet
  (v5.28.0).** `planeter.test.js` bærer 25 referansepunkter fra
  `astronomy-engine`, og astronomi-testene er ankret i Meeus' egne
  gjennomregnede eksempler. Grunnen er den samme begge steder: en egenskrevet
  himmelmekanikk kan være helt internt konsistent og likevel peke feil vei, og en
  test som krever nett blir skrudd av. Trenger du et nytt anker, generer det ÉN
  gang og lim tallene inn med kildeangivelse.
- **`stjerner.js` er generert; prosaen bor i `stjernebildeInfo.js` (v5.28.0).**
  Baken skriver `STJERNER` (med `bayer` som felt — 41 av 173 mangler egennavn),
  `LINJER` og `FORMASJONER` (id, latin, stjerne- og linje-indekser, senter).
  Id-en er en slug av det NORSKE navnet, og infoteksten er nøklet på den: døper
  du om et stjernebilde i baken, mister teksten formasjonen sin, og testen
  feiler med vilje. Senterretningen regnes av retningsvektorer og ikke av tall —
  et snitt av rektascensjoner over 0h peker midt på motsatt side av himmelen.
- **NATTMODUS ÅPNER MOT NORD, og resetten er UMIDDELBAR (v6.4.0).**
  `scene3d.apneStjernehimmel` stiller kameraet tilbake til oversiktsposen (samme
  pose som «Oversikt»-knappen) og løfter så blikket. Grunnen er bestilt: man går
  nesten alltid inn i natta fra dagmodus etter å ha panorert rundt, og da lå
  blikket der turen tilfeldigvis endte — man visste ikke hvilken vei man så, og
  da bærer ingen stjernebildetekst. **De to bevegelsene kan ikke begge animeres:**
  `seMot` setter `transition = null`, så en flytur til oversikten ville blitt
  avbrutt midt i, og løftet ville lest av asimuten kameraet sto i FØR flyturen.
  Derfor `freeRig.settOversiktStraks()` (ingen animasjon, ingen autorotasjon) og
  så løftet. Asimuten leses av riggen etterpå og sendes uendret videre —
  oversiktsposen ER nordvendt, og å skrive 0 ville lagret det faktumet to steder.
  **Enhetstestene kan ikke se dette**: de ser at asimuten ikke endres, ikke hvilken
  asimut riggen sto i. Røyktesten leser himmelkompassets aria-label og krever
  «nord».
- **DE LØSE STJERNENE ER VALGBARE, og det er ikke en pynt (v6.4.0).** Katalogen
  tar ALT lysere enn magnitude 2,6 (`MAG_GRENSE`), mens figurene er håndplukket —
  57 av 173 stjerner inngår derfor ikke i noen figur vi tegner, Sirius, Aldebaran,
  Altair og Antares blant dem. Eieren leste en skjerm med prikker uten streker som
  en FEIL, og det er en rimelig lesning når ingenting svarer på et trykk. De er nå
  `type: 'stjerne'` i `himmelObjekter`, med `stjerner: [i]` og `linjer: []` inn i
  `skyDome.settValgt` — samme fremhevings-vei som en formasjon.
  **STJERNER SOM ER I EN FIGUR TILBYS IKKE OGSÅ SOM LØSE** (`I_FORMASJON`): to
  trefflater oppå hverandre stjeler trykk fra hverandre, og sikter man på Vega er
  svaret Lyren. Stjernenavnet er fortsatt søkbart gjennom figuren.
  **Trykk-vektingen har to tall med vilje** (`VEKT_PX` i `plukkHimmel`): en skive
  er et stort mål man sikter midt på (18 px), en stjerne er én piksel man sikter
  presist på (8 px). Fikk stjerna månens fradrag, ville den stjålet trykk fra en
  stjernebilde-strek den tilfeldigvis lå nær — og streken er det man ser.
  Prosaen bor i `stjerneFakta.js`, som er REN og skilt fra `stjernebildeInfo.js`
  av samme grunn som `himmelFakta` er skilt fra `himmellegemer`: den ene endres av
  en ny figur, den andre av en ny bake.
- **`STJERNEBILDE_NAVN` dekker BARE stjernebilder vi IKKE tegner (v6.4.0).** De
  femten figurene har sine navn i `FORMASJONER`; sto de også i tabellen, ville det
  norske navnet på Orion bodd to steder. Konsekvensen er at `bayerNavn('Alp Ori')`
  svarer null — det er riktig, betegnelsen brukes bare på løse stjerner — og
  testen holder begge halvdelene fast.
- **Andromeda og Pegasus kom inn i v6.4.0**, og Alpheratz står i BEGGE figurene.
  Det er ikke en dublett: stjerna er hjørnet i Pegasus-firkanten og hodet i
  Andromeda-kjeden samtidig. Legger du til en figur, husk begge bakene —
  `npm run bygg:stjerner` OG `npm run bygg:figurfasit` (med `KODE` utvidet), ellers
  feiler fasit-testen på en id den ikke kjenner.
- **Himmelen har ÉN kilde til «hva ser jeg nå?» (v6.0.0).**
  `lib/tour3d/himmelObjekter.js` er ren og deles av TRE kallere: søkefeltet,
  trykk-plukkingen i himmelen og infokortets naboer. Uten den ville de hatt hver
  sin mening om hva som er synlig, og søket ville tilbudt et stjernebilde trykk
  ikke finner — samme lærdom som mosaikk-regelen over. Lista inneholder BARE det
  som faktisk tegnes: en formasjon må ha 60 % av stjernene sine over horisonten
  (`MIN_ANDEL_OPPE`) for å være til å kjenne igjen, og en planet må stå mer enn
  12° fra sola. En nedtrekksliste som lover noe under horisonten er en felle.
- **Trykk i himmelen plukkes i SKJERMROM, og ligger der terrenget bommer
  (v6.0.0).** En stjernebilde-strek er 1,7 px bred og en planetskive 0,45° — å
  treffe dem med en stråle er praktisk umulig på en telefon. `plukkHimmel` i
  `scene3d` spør i stedet «hva er nærmest fingeren» innen 46 CSS-px. Den står
  presis der `handleTap` FØR returnerte på bommet terreng, og kan derfor per
  konstruksjon ikke stjele et trykk fra en nål, en sti eller GPS-en. Skiver
  (måne, planeter) veies 18 px foran formasjoner: et trykk PÅ månen skal velge
  månen, ikke stjernebildet bak.
- **EN NÅL TREFFES I SKJERMROM NÅR STRÅLEN BOMMER (v6.3.12).** `pins.raycast`
  krever et geometrisk treff på et lite kulehode eller en tynn stamme — noen få
  piksler på en telefon. `naermesteISkjerm` i `pinField` projiserer HODENE til de
  TEGNEDE instansene og tar den nærmeste innen 34 px. Hodet og ikke bakkepunktet:
  det er hodet man sikter på, og stammen er lang når nåla står langt unna.
  Terskelen er mindre enn himmelens 46 px med vilje — nålene står tett, og en sti
  under fingeren skal fortsatt kunne velges i sti-modus. Den ser BARE de tegnede
  slotene, så declutter-regelen og trefflaten kan ikke komme i utakt.
- **X-EN PÅ ET NÅLEKORT ANGRER HELE TRYKKET (v6.3.12).** Et trykk gjør to ting —
  fremhever nåla med en gul ring og flyr dit — og fram til nå forsvant bare
  kortet. Ringen ble stående på en nål ingenting lenger fortalte om, og man sto
  igjen i et nærbilde man ikke hadde bedt om å bli i. `scene3d.angreFeature`
  skjuler ringen og setter kameraposen tilbake; posen legges til side i
  `handleTap` FØR flyturen (`freeRig.hentPose`).
- **`vw` OG `vh` INNE I ET `zoom`-LAG SKALERES IKKE NED (v6.3.12).** De er
  absolutte mot viewporten og blir så ganget med zoomen. Målt i Chromium: en boks
  med `max-width: 78vw` inne i `zoom: 1.5` dekker 117 % av skjermen. Derfor deler
  `tekstBoks(vw, vh)` i Viewer3D taket på skalaen, og boksene selv bruker
  `max-w-full`. Zoomen ligger på hver enkelt boks og ikke på raden de står i:
  raden er `justify-between` over hele bredden, og en zoomet rad skalerer
  polstringen og dytter begge boksene utenfor skjermen.
- **EN FORMASJON TREFFES PÅ STJERNENE OG STREKENE SINE, ikke i senteret
  (v6.3.11).** `plukkHimmel` målte til formasjonens middelretning, og for en figur
  som spenner 40° — Dragen, Karlsvognen, Kefeus — ligger den i TOM HIMMEL: man
  måtte sikte på ingenting, og alt man faktisk så lå utenfor terskelen. Nå bærer
  hvert formasjons-objekt `punkter` + `segmenter` (bare stjerner over horisonten
  og streker med begge ender oppe, samme regel som `linjePunkter` i skyDome), og
  `naermesteTreff` i `himmelObjekter` måler mot begge — ren og enhetstestet, med en
  hul firkant som viser nettopp forskjellen. **Å gjøre strekene eller stjernene
  større, eller å gi hver formasjon en pulsende ring som planetene, ble VURDERT OG
  FORKASTET av eieren: det er støy på en natthimmel, og problemet var aldri at
  figuren var vanskelig å SE.**
- **HVERT LINJEBUFFER I 3D HAR ETT SEGMENT SLACK, og det er en driver-sak
  (v6.3.11, utvidet til alle fire i v6.5.5).** Regelen bor i
  `lib/tour3d/linjeSegmenter.js` — ikke kall `setPositions` direkte på en
  `LineSegmentsGeometry`; en test feiler om noen gjør det igjen. Den gjaldt fire
  buffere og hadde bare truffet ett: kurvene, stinettet og vegene manglet den, og
  DER er symptomet et helt annet enn i himmelen. Origo er kartets midtpunkt i
  havnivå, så siste kurvestrek ble en snorrett rød linje tvers over arket —
  eieren meldte det som «høydekurver som ikke følger terrenget» fra Stormoen og
  Stetind. Tellingen var diagnosen: NØYAKTIG to linjer i hvert skjermbilde, med
  hver sin strektykkelse, og `contourLines` bygger nøyaktig to `LineSegments2`.
  Én bom per buffer — en void-rampe eller et flatt platå i DEM-en ville gitt
  mange spøkelseslinjer spredt utover. `instanceCount` MÅ settes til de ekte
  segmentene: den er `Infinity` som default, og en strek fra origo til origo er
  ikke ingenting når `LineMaterial` har bredde i PIKSLER.
- **Mekanikken bak slacken (v6.3.11).** `LineSegmentsGeometry` legger start og ende i samme interleavede
  buffer: 24-byte stride, `instanceEnd` 12 byte inn. For den SISTE instansen
  slutter `instanceEnd` nøyaktig på bufferets siste byte — lovlig etter
  spesifikasjonen (`offset + stride·(n−1) + size`), men en driver som regner
  kravet som `offset + stride·n` finner 12 byte for lite og DROPPER instansen.
  Eierens telefon gjør nettopp det: Dragen har 13 streker og fikk tegnet 12.
  **SwiftShader og desktop tegner alle 13, så feilen er usynlig i CI og i
  enhetstester** — modellen ble funnet ved å se at den forklarer BÅDE dette og de
  tre gamle målingene (3 av 4, 4 av 5, 6 av 10) som `_maxInstanceCount` alene
  ikke gjorde. Slacken koster 24 byte. Tar du bufferet ned til eksakt størrelse
  igjen, mister du den siste streken i den største figuren.
  **RETTELSE FRA v6.5.5: driveren DROPPER trolig ikke instansen — den leverer
  NULLER for den** (robust buffer access). I himmelen er origo kuppelens sentrum,
  altså kameraets egen posisjon, så den bomme streken peker rett mot betrakteren
  og kollapser til ingenting på skjermen; «12 av 13» og «den 13. gikk til origo»
  er samme observasjon der. På kartet er origo et sted langt unna, og da SER man
  den. Fiksen er den samme uansett hvilken av de to driveren gjør.
- **KAMERAET STÅR ALDRI UNDER TERRENGET — i BEGGE riggene (v6.5.23).**
  Følge-riggen har alltid løftet kameraet over bakken; det er den som gjør at man
  ikke havner inne i fjellsida når stien går bratt. Den frie riggen hadde ikke
  noe gulv i det hele tatt: `controls.target` beholder høyden sin når man
  panorerer, og med polarvinkelen nesten vannrett (`POLAR_MAKS` = 89°) står
  kameraet omtrent i blikkpunktets høyde — så panorerte man inn i en fjellside,
  eller bare langt nok ut, havnet man under arket og kunne bevege seg fritt på
  UNDERSIDA av kartet. Regelen bor nå ETT sted, `terrainFloorY` i `cameraRigs`,
  med `KAMERA_KLARING_M` = 12 m (ganget med overdrivelsen).
  **Samplingen KLEMMES TIL ARKET, og det er selve poenget utenfor kanten:** en
  fallback på havnivå der ville gitt fritt leide under skjørtet. Med kantens egen
  høyde som gulv kommer man helt ut og ser arket fra sida, men aldri under det —
  **å zoome ut til kantene vises ER meningen**, gulvet er en HØYDE og ikke en
  lenke i planet.
  **I den frie riggen er løftet en STIV FORFLYTNING av hele orbiten**, kamera og
  blikkpunkt sammen. Det er det som gjør at det ikke slåss med noe: polarvinkel,
  asimut og avstand er uendret, så himmelvippens polarlås (`settPolarLast`,
  v6.5.6) klemmer ikke imot og zoomen driver ikke. Å klemme POLARVINKELEN i
  stedet ville slåss med nettopp den låsen; å klemme bare kameraets Y ville
  endret både avstand og tilt bak ryggen på brukeren. Løftet er HARDT OPP og
  MYKT NED (`loftSteg`, ren og testet): å stå inne i et fjell i ett eneste bilde
  er feilen dette finnes for, mens et hardt FALL når man panorerer ut over en
  kant leses som et rykk. `applyPose` nullstiller løftet — en programmatisk pose
  er absolutt og har sin egen klaring.
  **Enhetstestene ser bare regnestykket, og røyktesten ser ingenting**: det
  eneste observerbare i DOM-en er hint-tekster, så et kamera under bakken kan
  bare ses. Holder du regelen ren og her, er den i det minste ikke gjettet.
- **SOLA ER DET FEMTE LEGEMET MED GLOBE, og den står UNDER terrenget om natta
  (v6.5.6).** Den tegnes der den faktisk står — og om natta er det under
  horisonten, altså under det endelige terrengarket. Ingen fast plass, ingen
  tvang: invarianten «alt du ser står der det faktisk står» er ikke rørt, og at
  den havner under landskapet er en KONSEKVENS av den, ikke et unntak.
  Tre ting følger av det, og alle tre er lette å «rydde» bort:
  1. **Riggen måtte kunne se NED.** `seMot` rakk bare fra én grad under
     horisonten og opp, fordi HIMMELVIPPEN bærer høyden og bare går én vei.
     `freeRig.polarForHoyde` lar ORBITEN bære blikket i stedet under horisonten,
     ved å heve kameraet. **De to regimene kan aldri være i bruk samtidig** —
     enten står orbiten på taket og vippen bærer, eller så er vippen null og
     orbiten bærer. Låsen (`settPolarLast`) MÅ derfor være AV i det andre
     regimet, ellers klemmer hver `controls.update()` kameraet rett opp igjen.
  2. **Sola er i lista HELE DØGNET**, som det eneste legemet. Regelen «lista
     lover bare det som tegnes» holder fortsatt: sola TEGNES hele døgnet.
     `himmelUndertekst` sier «under horisonten» — fortegnet bæres av ORDET, ikke
     av et minustegn.
  3. **Utvikler-bryteren løfter den IKKE.** Bryteren finnes for legemer man må
     vente på; en tvungen sol ville motsagt hele grunnen til at den er der.
- **SOLA LYSER SELV, og ambient var ikke nok (v6.5.6).** `selvlysende` i
  `HIMMELLEGEMER` slår av retningslyset OG ambienten, og teksturen tegnes som
  `emissiveMap`. Første utgave skrudde bare ambient til 1 — men
  `MeshStandardMaterial` kjører ambient gjennom en diffus BRDF som deler på π, og
  målt i Chromium kom en lys gul sol ut SENNEPSBRUN. Randmørkningen (Eddingtons
  `0,4 + 0,6·μ`, hektet på `emissivemap_fragment` med `onBeforeCompile`, samme
  grep som `skyskygge.js`) er ikke pynt: uten den er kula en lampe.
  **Sola har INGEN faste trekk** — en solflekk lever noen uker og driver med
  rotasjonen — så de navngitte stedene er BREDDEGRADER: flekkbeltene på ±16°,
  ekvator og polområdene. Det er der differensiell rotasjon er å se, altså det
  ene en kule kan vise og en skive ikke kan. **Teksturen kom i v6.5.7, og den
  ble MÅLT fram** — ikke gjettet (v6.3.0): proben fant et STILISERT solkart fra
  Solar System Scope på Commons (213 kB, CC BY 4.0). Et fotografi finnes ikke i
  kilden, og det er ikke et hull: Commons' SDO-/SOHO-opptak er SKIVEBILDER av
  sola sett forfra, altså ubrukelige som globe-tekstur. Sola sine
  Wikipedia-lenka var derimot fortsatt et FORSLAG — «Sola» er også
  en kommune i Rogaland — og `probe-himmellenker` bærer kandidatene til CI kan
  avgjøre.
- **Globene er OBJEKT-INSPEKTØRER, ikke reiser (v6.0.0, utvidet i v6.2.0 og
  v6.5.6).**
  `lib/tour3d/himmelGlobe.js` (byggeren) + `lib/tour3d/himmellegemer.js` (dataen).
  Månen, Mars, Jupiter og Saturn kan åpnes som roterbare kuler. Eieren ba om en
  tur TIL månen; det ble forkastet i samråd, fordi det bryter invarianten som gjør
  3D til å stole på — *alt du ser står der det faktisk står, sett fra din
  posisjon* — og fordi det krever et andre kamera-regime, altså nøyaktig gjelden
  denne seksjonen finnes for. Kula henger `GLOBE_AVSTAND` foran kameraet i
  legemets virkelige himmelretning, og du står fortsatt på kartet ditt.

  **Bruksanvisningen i kortet er FJERNET (v6.3.3), og skal ikke tilbake.** Her
  sto «dra for å snurre Mars, og trykk én gang for å legge den tilbake» pluss en
  lukket-variant. Gesten trenger ikke ord: trykk-ringen sier at legemet kan åpnes,
  globe-merket i søkelista sier hvem som kan det, og at man drar i en kule for å
  snurre den er det man prøver først uansett. `GLOBE_TEKST` har derfor bare
  `omtale`, og testen krever at `bruk` er `undefined` — en tekst er lett å legge
  tilbake i god tro.

  **ÉN MODUL MED EN TABELL, ikke fire filer.** Da Mars, Jupiter og Saturn skulle
  ha det månen hadde, var spørsmålet regelen over tvinger fram: er varianten
  egentlig en OPSJON på originalen? Den er det. `HIMMELLEGEMER` bærer farge,
  tekstur, aksehelling, ambient, trekk og eventuelle ringer; `GLOBE_TEKST` bærer
  prosaen, skilt ut fordi den skrives om uten å røre en koordinat.

  **`himmellegemer.js` er REN og MÅ forbli det.** `himmelObjekter.js` — som er
  ren, og som UI-et bruker — trenger `harGlobe` for å vite hvilke legemer som får
  trykk-ring. En import av byggeren derfra ville trukket three.js inn i
  søkelista. Det var slik det ble skrevet først, og splittet er rettingen.

  **GLOBEN TEGNES I EN EGEN DYBDE-PASS (v6.3.4).** Kula henger `GLOBE_AVSTAND`
  (4 km) unna i legemets VIRKELIGE retning, så står legemet lavt — Mars på 3° —
  havner den under terrengnivå og arket skjærer gjennom planeten. `render()` i
  sceneCore tegner derfor hovedscenen (lag 0), tømmer dybdebufferet, og tegner
  globe-laget i en andre pass. Dybden er fortsatt riktig INNE i globen, så Saturns
  ringer ligger der de skal. De to nærliggende utveiene er forkastet: å LØFTE
  globen ville løyet om hvor legemet står, og `depthTest = false` ville lagt
  ringene foran planeten også der de går bak den. `autoClear` MÅ av rundt den
  andre passen, ellers vaskes landskapet bort.

  Regelen bor i `himmelGlobe.settRenderLag` og ikke på kallstedet, fordi den har
  to stille feller: **lysene må også bestå lagtesten** (et DirectionalLight som
  ikke gjør det bidrar ikke, og kula blir kullsvart uten en feilmelding), og
  **laget arves ikke** av barna, så `group.layers.set` alene etterlater innholdet
  på lag 0.

  Fem ting som MÅ stå:
  1. **`vendMot(kamera)` hver frame.** Uten den peker forsida mot verdens +Z,
     som i denne scenen er SØR — sto månen i nord, så man baksida.
  2. **Rullen er `−parallaktisk`.** Da står nordpolen der himmelens nordpol
     faktisk står, og skyggelinja som sigden man nettopp så. Uten den er
     terminatoren riktig i form og feil i retning. Planetene har ingen
     parallaktisk vinkel (se `settPlaneter`); der er den 0, og det er uten
     betydning fordi de ytre planetene er nær fullt opplyst.
  3. **Lyset er et EKTE `DirectionalLight` med `target = mesh`.** Standard-målet
     er verdens origo, og gruppa står 4 km unna det — uten `target` peker sola
     mot midten av kartet. At terminatoren er lys og ikke shader er hele grunnen
     til at kula er en kule: en skive KAN ikke skygges av et lys, og
     `buildHimmelSkive` tegner derfor en ellipse (som er riktig for 1,6° på
     himmelen, og bare der).
  4. **Aksehellingen ligger på en HOLDER mellom gruppa og meshet.** På meshet
     ville brukerens dreining overskrevet den; på gruppa ville `vendMot`
     overskrevet den hver frame. Saturns ringer henger i samme holder, så de
     skjevstiller seg med planeten.
  5. **Saturns ringer er ikke valgfrie.** En Saturn uten ringer er en blek
     Jupiter. Cassini-delingen er det ENE trekket ved ringene som er synlig i en
     liten kikkert, og derfor det som gjør dem ekte.

  **Teksturene er VALGFRIE og bakes i CI** (`npm run bygg:himmelkart`) fordi NASA
  og USGS er sperret fra utviklingsmiljøene — «uten fotografi» er den NORMALE
  tilstanden lokalt. Uten dem tegnes kula i legemets egenfarge, gassplanetene får
  bånd tegnet på klienten (`bandTekstur`) og sola granulasjon
  (`granulasjonTekstur`), så de er gjenkjennelige uansett. Les siste linje av
  bake-steget: «N av 5 kart på plass». Er N lavere enn ventet, har en kilde falt
  bort — og det er den eneste måten å oppdage det, siden alt annet fortsetter å
  virke.

  **PROBEN MÅ SPØRRE OM ETT LEGEME OM GANGEN (v6.5.7).** Med fem legemer i lista
  svarer Wikimedia 429 på nesten hele kjøringen, og en probe som blir
  ratebegrenset MÅLER INGENTING — samme lærdom som i runde to, bare med et legeme
  mer. `--probe sol` tar spørsmålene fra ~60 til ~8, og workflowen har en
  legeme-input. En 429 gir dessuten ett forsøk til: forskjellen på «filen finnes
  ikke» og «vi spurte for fort» er hele forskjellen på en måling og en gjetning.

  **EN KILDE-URL SKAL IKKE GJETTES, OG DET ER MÅLT (v6.3.0).** I v6.2.0 ble
  URL-ene til Mars, Jupiter og Saturn skrevet på gjetning fordi hostene er
  sperret herfra. Alle tre var feil, og det viste seg først i deploy-loggen etter
  merge. Rettingen er en MÅLING og ikke en ny hypotese — samme lærdom som skyene
  (v5.22.0) og knappenålene (v5.22.8–11): `.github/workflows/probe-himmelkart.yml`
  kjører `bygg-himmelkart.mjs --probe`, som spør Wikimedia Commons' API om
  kandidater i kuraterte kategorier, løser opp thumb-URL-en, leser lisensen og
  LASTER NED bildet for å se hva det veier (API-ets `size` er originalens, ikke
  nedskaleringens). Fire runder ga fire funn verdt å kjenne: Wikimedia krever en
  identifiserende `User-Agent`; fritekstsøk er ubrukelig (PDF-er fra 1834, bilder
  av Saturns måne Daphnis) mens kategorier er kuratert; femti forespørsler i
  slengen gir 429 fra én runner-IP; og kategoriene må plukkes i RUNDGANG, ellers
  spiser den første alfabetisk hele taket.

  **Derfor oppgis en Commons-kilde som en TITTEL (`{ commons: 'File:…' }`) og
  ikke som en URL.** Thumb-URL-ene har en md5-shard av filnavnet; en URL man
  skriver av kan råtne stille, mens tittelen slås opp ved hver bake og gir
  lisensen med. Månen beholder NASA SVS-URL-en, for den er den eneste av de fire
  som beviselig svarte. Mars og Saturn er CC BY 4.0 (Solar System Scope) —
  **attribusjonen på /om er et vilkår og ikke en høflighet.**
- **Fakta og utforskningshistorie bor i `himmelFakta.js`, ikke i `himmellegemer.js`
  (v6.3.0).** Den siste er GEOMETRI — aksehelling, farge, koordinater for
  stedsnavn — og den nye er PROSA og ÅRSTALL. De endres av helt ulike grunner, og
  en tabell som blander dem inviterer til at et faktum flyttes og en koordinat
  blir med. Modulen er REN og dekker månen pluss alle fem planetene; testen
  krever nettopp det mot `PLANETER` i `planeter.js`, så en ny planet i himmelen
  ikke kan vises uten fakta. Månetallene er merket med `MANETALL_AR` fordi de
  ENDRER seg — nye småmåner blir funnet — og et tall uten år blir feil uten at
  noen merker det. `utforskning` er ELDST FØRST (egen test): snudd rekkefølge ser
  helt normal ut i et panel og gjør historien uleselig. Kortet viser de fire
  nyeste sammenlagt, og «alle N» gir resten.

  **Lenka til Wikipedia er veien VIDERE, ikke kilden.** Faktaene står i
  fila fordi bruksområdet er en kveld ute uten dekning; et oppslag i felt er et
  oppslag som feiler i felt. Legger du til et legeme, skriv faktaene inn — ikke en
  lenke og en tom blokk.
- **Trykk-ringen på himmelen er FAST I CSS-PIKSLER, ikke i grader (v6.2.0,
  rettet i v6.3.2).** `buildHimmelSkive({ ring })` tegner et pulserende omriss
  rundt legemet, i SAMME shader og på samme plan som skiva (planet blåses opp til
  det største av skive og ring; et eget mesh ville vært ett objekt mer å holde i
  takt med posisjon, skala og synlighet).

  **FEILEN SOM BLE RETTET ER VERDT Å KJENNE:** ringen var `RING_FAKTOR` × skivas
  VINKELSTØRRELSE. For månen (1,6°) ga det et brukbart omriss, men for en planet
  på 0,45° ble ringen 17 px i diameter og streken **under én piksel bred** —
  altså usynlig. Eieren meldte at «de tre planetene vises ikke og må åpnes via
  søk», og det var nettopp dette: affordansen var der, den var bare sub-piksel.
  Samme klasse feil som stjernestørrelsene i v6.0.0 — **en affordanse må måles i
  piksler, for det er piksler brukeren ser.**

  `RING_PX` er 46, og det er ikke et rundt tall: det er samme terskel
  `plukkHimmel` i scene3d bruker, så **det man ser er nøyaktig det man kan
  treffe.** Ringen er derfor LIK for alle fire, uavhengig av legemets størrelse.
  `settSkjermHoyde` regner den om ved hver resize (matet av `setResolution`) —
  en ring i piksler som bare regnes ut ved bygging er 46 px på den skjermen appen
  startet på og noe annet etterpå.

  Ripple-en er tre lag: et svakt FAST omriss, så det alltid er et mål å sikte på
  i det øyeblikket pulsene er svakest, pluss to pulser et halvt omløp i utakt.
  Bevegelse er det eneste øyet finner av seg selv på en natthimmel. Guarden
  `rq > uSkive` i shaderen er ikke valgfri: uten den kan en puls som passerer over
  legemet overskrive det, og da BLINKER Mars i stedet for å ligge stille.

  `MIN_SKIVE_PX` (5) er et GULV og ikke en forstørrelse: legemet skal ikke gjøres
  uproporsjonalt større enn på den virkelige natthimmelen — det var uttrykkelig
  bestillingen — men det må være noen piksler stort, ellers er det ingenting å se
  inni ringen.

  Porten står på nøyaktig de fire legemene som HAR en globe: `harGlobe`, ETT sted.
  Merkur og Venus får den ikke — et omriss som lover en globe som ikke finnes er
  verre enn ingen ring. **`nightSky.update(camera, tidS)` MÅ mate alle skivene**,
  ikke bare månen: en uniform som ikke mates står stille, og fram til v6.3.2
  vendte bare månen seg mot kameraet her.
- **Infokortet i himmelen har FAST HEADER og RULLBAR KROPP (v6.3.2).** Med fakta
  og utforskningshistorie inne (v6.3.0) vokste kortet rett ut av skjermen: navnet
  og de tre knappene forsvant oppover mens teksten lå igjen over terrenget, uten
  noen måte å lukke kortet på. Headeren — navn, retning, høyde og ikonene —
  er `shrink-0` og alltid synlig; bare lesestoffet ruller, med tak på 58 vh.
  `overscroll-contain` og `touch-pan-y` er ikke pynt: uten dem forplanter et drag
  som treffer enden av lista seg til 3D-lerretet og dreier kameraet under fingeren.
- **På desktop kan man ikke løfte blikket med et venstre-drag, og det er en ekte
  luke (v6.3.2).** `freeRig` setter `mouseButtons = { LEFT: PAN, RIGHT: ROTATE }`,
  så bare HØYRE knapp roterer — og ingenting på skjermen sier det. Uten en
  kontroll er hele stjernekikkeren utilgjengelig på en stor skjerm uten berøring.
  `Tour3dBlikkSkyv.vue` på høyre kant setter blikkets høyde direkte, i BÅDE dag og
  natt, bak porten `(hover: hover) and (pointer: fine)`.

  Tre ting som må stå: den bruker `freeRig.settBlikkHoyde` og ikke `seMot`, fordi
  en skyveknapp sender et event per piksel og hundre 0,9-sekunders animasjoner som
  avbryter hverandre gir et blikk som rykker etter håndtaket; området kommer fra
  `blikkHoydeGrenser()` og skrives IKKE av, ellers står håndtaket stille i endene;
  og `blikk`-eventet emittes fra v6.3.2 i ALLE moduser, ikke bare om natta — et
  håndtak som bare er sant om natta lyver om dagen. Vippen har fortsatt ÉN eier:
  `freeRig`.

  **AVLØST AV RETNINGSROSA (v6.5.19) — `Tour3dBlikkSkyv.vue` finnes ikke lenger.**
  Desktop-kontrollene bor nå i `src/components/kontroller/` og deles av BEGGE
  flatene: `ZoomSkyv.vue` (loddrett, med pluss/minus) og `RetningsRose.vue`, som
  bærer azimut og høyde i ÉN rund flate — rosa er himmelhvelvet sett ovenfra,
  senter rett opp, rand rett ned, horisonten den stiplede ringen imellom. I
  kart-modus faller høyden bort og skiva snurrer i stedet. Regnestykket er rent og
  testet i `lib/navKontroller.js`; zoomen er LOGARITMISK, så hver dobling får like
  mye vei. **En «kube» à la Blender er VURDERT OG FORKASTET:** den snakker om et
  objekt sett utenfra, mens man her står PÅ kartet og ser ut, og den har ingen
  naturlig tastaturbetjening.

  Fire ting som må stå. **`settBlikkRetning` i `freeRig` eier BEGGE regimene** —
  det er derfor rosa kan tilte NEDOVER der skyven ikke kunne: over horisonten
  bærer vippen, under bærer orbiten, og polarlåsen MÅ settes FØR vinklene (se
  v6.5.6). Området er `blikkHoydeGrenserFullt()` (−85…74), som skiller seg fra
  `blikkHoydeGrenser()` ved REGIME og ikke ved en strammere klamp. **De to
  `<input type="range">`-ene under rosa er EKTE** og ligger oppå med `opacity: 0`
  og `pointer-events: none` — ikke `sr-only` — så de beholder en ekte boks for
  tastatur, hjelpemidler og Playwright; rosa arver `blikk-skyv`-klassen slik at
  røyk-sjekken fra v6.3.2 fortsatt måler noe. **Zoom-området LESES** (`zoomGrenser`
  i `useKartflate`, `avstandsGrenser` i `freeRig`) og skrives aldri av: gulvet i
  kartet er mosaikk-avhengig. **Og søyla står 34 px innenfor viewportkanten** i
  MapView, fordi de åtte lende-pilene dokker i et bånd der ute og nordøst-dokka
  havnet under den — røyktesten fanget det, og den måler med `elementFromPoint`
  nettopp for at neste kollisjon skal fanges av seg selv.

  **SØYLA TAR PLASS AV OVERLEGGET, DEN LEGGER SEG IKKE OPPÅ DET (v6.5.20).** I 3D
  er den absolutt plassert på høyre kant, og infokortet er sentrert med inntil
  86 vw: på et smalt vindu la kortet seg under søyla, og «alle N» i et
  stjernebildekort var et trykk som traff zoom-skyven. Polstringen står på ROTEN
  av overlegget og ikke på hver rad — absolutt plasserte barn (lerretet,
  himmelkompasset, søyla selv) måler mot padding-BOKSEN og står stille, mens hver
  flyt-rad rykker inn i én operasjon. Den gjelder også rader som ikke kolliderer i
  dag: POI-panelet kan bli 60 vh og vokser rett inn i båndet.
  **Og en røyk-sjekk som fyller skyven med et FAST tall måler ingenting**: hvor
  skyven står ved start følger arkets størrelse og hva forrige sjekk etterlot —
  på ekte Vardåsen sto den på 0,757, så «0,8» var et lite steg OPP. Sjekken går
  fra ende til ende.
- **Fremhevings-bufferet allokeres ÉN gang, på maks størrelse (v6.3.9).** three
  setter `geometry._maxInstanceCount` FØRSTE gang en instansiert geometri bindes,
  av bufferets lengde den gang, og fjerner det aldri igjen (bare ved dispose).
  Tegnetallet er `min(instanceCount, _maxInstanceCount)`. `settValgt` kalte
  `setPositions` med et nytt, mindre buffer per valg — så taket ble satt av det
  FØRSTE valget i økta, og hver større formasjon etterpå fikk figuren KLIPPET.
  Målt i Chromium: `_max=4` etter Kassiopeia, altså fire streker av Dragens ti.
  Feilen ser ut som «noen streker mangler i stjernebildet», og den er usynlig i
  enhetstester fordi geometrien er helt riktig — det er bindingen som klemmer.
  Regelen er den samme som knappenålene (v5.22.11): `instanceCount` styrer hva
  som SUBMITTERES, kapasiteten er konstant. Invarianten står i `skyDome.test.js`
  og er verifisert i begge retninger.
- **Stjernebildefigurene har en INNBAKT FASIT, og bruken er ENSRETTET (v6.3.9).**
  `lib/tour3d/stjernefigurFasit.js` (bakt av `scripts/bygg-figurfasit.mjs`, npm
  `bygg:figurfasit`) er d3-celestials standardfigurer slått opp mot HYG. Testen
  krever at hver strek VI tegner finnes der; en strek i fasiten vi ikke tegner er
  greit, for kjedene i `bygg-stjerner.mjs` er bevisste forenklinger for en
  telefonskjerm. Grunnen til at den finnes: elleve streker i sju stjernebilder var
  snarveier vi hadde funnet opp — Algol rett på δ Per, Dragens hode som trekant
  der `stjernebildeInfo` alt sa «firkant» — og Karlsvogna hadde bollen ÅPEN.
  **Ingenting i koden avslører en oppfunnet strek**, og en figur kan være helt
  internt konsistent og likevel være feil. Legger du til et stjernebilde, kjør
  baken; mangler den en id, feiler testen med vilje.
- **Stjernestørrelser er i CSS-piksler, og det var en ekte feil (v6.0.0).**
  `gl_PointSize` og `LineMaterial`-bredder er i FRAMEBUFFER-piksler. Med
  `setPixelRatio` opptil 2 ble stjernene halv størrelse på telefon — usynlige i
  felt, upåfallende på desktop. `skyDome` multipliserer derfor med
  `uPikselForhold`. Og `LineBasicMaterial.linewidth` IGNORERES helt av WebGL:
  konstellasjonsstrekene må gå gjennom `LineSegments2`/`LineMaterial`, som er
  prosjektets etablerte vei. `settValgt` nullstiller ALLTID til grunnverdiene
  først — ellers ganger fremhevings-faktoren seg opp for hvert valg (1,6⁵ = 10×
  etter fem).
- **Maksimert modus skjuler alt unntatt himmelsøket (v6.0.0).** Bestillingen kom
  etter felttest i mørket, og grunnen er fysiologisk: et øye bruker 20–30 minutter
  på å mørkeadaptere, og en hvit flate kaster bort de minuttene. Søkefeltet MÅ
  bli stående — er det skjult fordi man ennå ikke har sett opp, er modusen en tom
  skjerm med to nesten usynlige knapper. Tilstanden persisteres bevisst IKKE: man
  skal ikke åpne 3D neste gang og finne en skjerm uten knapper.
- **`royktest.yml` trigget ikke på `src/lib/**` fram til v6.0.0.** Det var en
  reell luke, ikke en detalj: hele 3D-motoren bor der, og dens egne røyk-sjekker
  kunne hoppes over uten en lyd. Legger du til en sti i motoren, sjekk at både
  workflowens `paths` og `MAA_HA_EKTEKART` i `scripts/trenger-ektekart.mjs`
  dekker den.
- **Månen er geometri med en fase-shader, ikke en tekstur (v5.27.0).** Den var en
  `THREE.Sprite` med en 128 px radiell gradient, og eieren meldte at den ikke var
  sirkelformet. Samme klasse feil som skyene under: formen kan ikke reddes i
  teksturen når det er teksturveien som er problemet. En shader som forkaster alt
  utenfor `r = 1` KAN ikke tegne noe annet enn en sirkel. Vinkelstørrelsen er 3×
  for stor med vilje (0,52° er ni piksler på en telefon) — en bevisst
  overdrivelse, som symbolstørrelsene i ISOM-katalogen.
- **Man kan SE OPP i 3D, og gesten er en fortsettelse av draget (v5.27.0).**
  OrbitControls ser alltid PÅ blikkpunktet, så den kan ikke løfte blikket over
  horisonten — 85° fra senit var taket. `freeRig` legger derfor en `himmelVipp` PÅ
  kameraets orientering etter `controls.update()` (hver frame, siden update setter
  kvaternionen på nytt), og FRYSER polarvinkelen mens vippen er i bruk framfor å
  forsøke å trekke bevegelsen fra i etterkant. Asimuten er fortsatt fri. Vippen
  nulles av `applyPose`, så «Oversikt» alltid gir oversikt. Regelen er ren og
  testet (`himmelVippSteg`); at `camera.rotateX(+v)` peker OPP og ikke ned er egen
  test, for det er den ene tingen som kan være snudd.
  **RETNINGEN ER OPPOVER, og det er ikke til å gjette:** `rotateUp` gjør
  `phi -= dy`, så et drag oppover senker blikket mot horisonten og fortsetter
  derfra inn i himmelen; nedover løfter kameraet til fugleperspektiv. Fortegnet
  var snudd i første utgave, og enhetstestene sto grønne hele veien — de tester
  regelen, ikke retningen. Det var røyktesten i Chromium som fanget det, sammen
  med at et VENSTRE-drag i denne appen panorerer (`mouseButtons` er satt om), så
  en test som drar med venstre knapp roterer ingenting.
- **Stier draperes IKKE på havnivå der DEM-en mangler (v5.27.0).**
  `pathNetwork.yAt` returnerer null og linja BRYTES. Før ble høyden 0, og
  stinettet plunget rett ned fra fjellsida og løp videre langs et sjøplan
  hundrevis av meter under terrenget — synlig i felt som «stier som faller ut av
  3D». `pinField.drapedWorld` beholder havnivå-fallbacken MED VILJE, og det står
  hvorfor i fila: `terrainGrid` flater noData til havnivå, så der DEM-en mangler
  ER det tegnede terrenget på 0, og en nål på 0 står PÅ bakken som vises. En sti
  er en sammenhengende strek fra ekte terreng og ned dit, og det er streken man
  ser. Bytt den ikke til null/NaN — verdien går rett inn i `holder.position.set`
  i `waypointMarkers`, og en ikke-endelig instans-matrise er feilen v5.22.9–11
  gikk tre runder på.
- **Tekststørrelsene i 3D-overlegget er `rem`, ikke `px` (v5.27.0).** UU-tilpasning:
  Chrome på Android skalerer rot-fontstørrelsen etter Tilgjengelighet →
  Tekstskalering, og `rem` følger den. Faste `px` gjør det aldri. Tailwinds
  avstandsskala er også rem-basert, så polstring og knappehøyder vokser i takt —
  det er derfor teksten ikke sprenger boksene. Resten av appen er px (605
  forekomster); 3D er første flate som følger systemet, og det er en bevisst
  start. iOS trenger `font: -apple-system-body` for Dynamic Type, og
  `index.html` setter fortsatt `user-scalable=no` — begge egne saker.
- **Skyene i 3D er KLYNGER AV PUFFER, ikke sprites (v5.22.0, `lib/tour3d/puffSkyer.js`).**
  Hver sky er 13 kamera-vendte firkanter med hver sin posisjon i rommet, og hver
  puff skyggelegges som en kule (normal av firkantens egne koordinater, sol-retning
  oversatt til view-space hver frame). Klyngen har ekte utstrekning i tre akser, så
  silhuetten endrer seg når man flyr rundt, toppen buler, og puffene passerer forbi
  én for én når man flyr inn. Én draw call pr sky — samme budsjett som sprites hadde.
  **Historikken er verdt å kjenne, for den kostet en dag:** skyene var sprites, og
  eieren meldte at de så «kuttet» og flate i toppen. Det ble forsøkt rettet ÅTTE
  ganger i teksturen (radius-klipping, høyere lerret, alfa-vignett, `fog: false`,
  materiale pr sprite, `alphaTest`, større felt, nær-kamera-demping) — alle feil
  sted. En GPU-måling fra eierens egen telefon frikjente hele teksturveien: sRGB,
  mipmap-generering, NPOT og både tømt lerret og ufullstendig tekstur var rene.
  En `THREE.Sprite` ER en flat plate som alltid vender mot kameraet; toppen er flat
  uansett hva teksturen inneholder. **Lærdommen: når en visuell feil bare finnes på
  én enhet, mål på enheten før du endrer kode — og spør om formen i det hele tatt
  KAN komme fra det du mistenker.**
  De fire tallene som styrer uttrykket (`radiusFaktor`, `kantMyk`, `tetthet`,
  `lysKontrast`) står samlet i toppen av `buildPuffClouds`. De er smak, ikke
  mekanikk. `puffSkyer.test.js` håndhever det som IKKE er smak: utstrekning i alle
  tre akser, og at puffene overlapper nok til at man ser skya og ikke kulene.
- **Værhimmelen er en OPSJON, ikke et lag ved siden av (v5.21.1).** `setVaer(preg)`
  på `sceneCore` justerer skyene som alt finnes (antall synlige sprites, farge,
  vinddrift) og skrur på ett `Points`-objekt for nedbør. `setVaer(null)` skal gi
  nøyaktig standard-himmelen igjen — værmodus av etterlater ingen spor. Selve
  oversettelsen fra METs `symbol_code` til preg bor i `lib/tour3d/vaerHimmel.js`,
  som er REN og enhetstestet: rekkefølgen på regex-ene der bestemmer hvilken
  familie som vinner, og en regel plassert for høyt stjeler treff fra dem under.
  Takene (`SKY_OPASITET_TAK`, `NEDBOR_TAK`) er lesbarhet, ikke smak — 3D har
  ingen adaptiv kvalitets-nedtrapping å skru ned senere.
- **Sola i 3D står i nordvest på 45° til man ber om noe annet (v10.2.0).**
  Det er kartlyset 2D-relieffet bruker (`KARTLYS` i `solskygge.js`), så fjellene
  ser like ut på begge sider av knappen. «Sollys» flytter sola dit den står på
  klokkeslettet; terreng, skyer og skyskygger får retningen fra ETT sted
  (`malDagslys` i sceneCore).
- **Skyskygger er ANALYTISKE, ikke et skyggekart.** Terrenget er
  `MeshBasicMaterial` med bakt karttekstur — det finnes ingen lyssetting å
  modulere og ingen skyggekart-pass. `skyskygge.js` sender skyenes senter og
  radius inn som uniformer og hekter seg på via `onBeforeCompile`, ETTER
  `dithering_fragment` (før den ville fargen blitt satt sammen på nytt over
  skyggen). Taket er `MAKS_SKYER` = 14 iterasjoner per fragment. Skyggen dempes
  med skydekket: fullt dekke gir jevnt skyggelagt bakke, der enkeltflekker leses
  som en tekstur-feil.
- **Knappenålene i 3D tegner BARE det som vises — `count`, ikke parkering
  (v5.22.11).** `pinField` komprimerer de synlige instansene fremst i bufferet og
  setter `InstancedMesh.count` til antallet. Grunnen er en feiljakt over fire
  runder: 3D viste flimrende, heldekkende flater i nålefargene på eierens telefon,
  usynlig på desktop og i SwiftShader. Alle tre første forsøkene behandlet
  GEOMETRIEN (vinkel-tak på hodet, parkering utenfor far-planet,
  `DynamicDrawUsage`), og de var alle feil sted. Feilen var at vi submitterte
  ~693 av 727 instanser vi ikke skulle se, hver frame, og lot GPU-en klippe dem
  bort — først som singulære nullflater (skala 0 = alle 260 vertekser i ett
  punkt), så som kuler 200 km unna, altså utenfor guard-bandet en tile-basert
  mobil-GPU regner med. Begge er inndata desktop forkaster stille og en
  mobil-driver står fritt til å gjøre hva som helst med. **Regel: en instans som
  ikke skal ses, skal ikke submitteres.** To feller kompakteringen tvinger fram,
  begge testdekket: `instanceColor` følger SLOTEN og ikke nåla (fargene må
  skrives om når declutteren bytter sammensetning), og `InstancedMesh` cacher en
  bounding sphere som three IKKE invaliderer når matrisene endres — den brukes av
  raycast, så den må nulles, ellers bommer trykk på nåla som nettopp flyttet inn
  i sloten.
- **Finnes feilen bare på eierens telefon: BYGG EN MÅLING, ikke en hypotese.**
  Dette er samme lærdom som skyene ga (se puffSkyer over), og den ble gjentatt i
  full bredde i v5.22.8–11: tre versjoner med hver sin plausible fiks, alle
  bommet, fordi de eneste observasjonene var skjermbilder. Det som løste saken på
  ti minutter var fire tall i Info-panelet — «34 vist / 693 parkert av 727,
  største hode 0,8 % av et tak på 12 %» — som beviste at hver matrise vi skrev
  var riktig og flyttet mistanken til det vi ikke hadde rørt. Legg målingen inn
  FØRST, la eieren lese den av, og fjern den etterpå (den ble tatt ut igjen i
  v5.22.12). Praktisk: en farge kan måles. Kvantiser skjermbildet og slå hex-en
  opp i palettene — `#8e44ad`, `#7f8c8d` og `#1d4ed8` pekte rett på
  `poiColors.js` og sparte all gjetting om HVA som ble tegnet.
- **Retur fra bakgrunn i 3D må VERIFISERES, ikke antas (v5.22.12).** Er man i 3D
  og bytter til en annen app i noen minutter, sto visningen frosset ved retur —
  ingen zoom, ingen panorering, ingen knapper — til man lukket 3D og gikk inn
  igjen. Tre uavhengige årsaker, og vi kan ikke skille dem fra hverandre i felt:
  `visibilitychange` kommer ikke alltid når Android har fryst siden (Chrome
  sender `resume`), GL-contexten kan være tapt uten at `webglcontextrestored`
  noen gang fires, og — den verste — et unntak i `onFrame` hoppet over linja som
  ber om neste frame, så ÉN feil drepte loopen for godt. `engineLoop` ber nå
  alltid om neste frame (feilen logges én gang), lytter på `visibilitychange`,
  `resume`, `pageshow` og `focus`, og har en vaktbikkje som sjekker at det
  FAKTISK kom en frame etter oppvåkning: ingen frame på 1,5 s → én omstart, og
  fortsatt ingen → `onDead`, som får viseren til å bygge motoren om. Rører du
  loopen: en frame som kaster skal koste én frame, aldri økta.
- **Værsymbolene bruker variantene MET selv setter, ikke lysmodusen i 3D
  (v5.22.12).** `symbol_code` fra Locationforecast er allerede regnet ut for
  tidspunktet og stedet (`clearsky_day` / `_night` / `_polartwilight`). Fram til
  v5.22.12 overstyrte 3D-viseren varianten med dag/natt-knappen, med
  begrunnelsen «ser man en natthimmel, skal symbolet vise natt» — og da sto det
  sol i raden klokka 00 så snart man var i dagmodus. Raden er et VARSEL, ikke en
  illustrasjon av himmelen man har valgt. Månen i settet er dessuten byttet fra
  METs grå til solas gule i byggeskriptet (`MAANE_FARGER` i
  `scripts/build-vaerikoner.js`), fordi den grå forsvant mot det
  halvgjennomsiktige feltet i kartet; det er vårt ENESTE avvik fra kildens
  palett.
- **Effekter som bare finnes i BEVEGELSE må måles i skjermbrøk, ikke i «faktor»
  (v5.22.1).** Vinden var dempet der den skulle vært forsterket, og feilen levde
  til eieren sto i felt og ikke så forskjell mellom 2 og 18 m/s. Målt var
  forskjellen 1,9 % mot 7,1 % av synsfeltet på ti sekunder — ratioen fantes, men
  begge var under terskelen for hva et øye oppfatter som bevegelse. Skru du på
  drift, nedbørsfart eller lyn-frekvens: regn ut hvor mange prosent av bildet det
  flytter seg på tida brukeren faktisk ser på, og bruk `npm run dev` med
  vær-demoen (Utvikler-fanen) framfor et stillbilde. Vi ligger nå bevisst rundt
  7× virkelig skyfart på det sterkeste; alternativet er en egenskap ingen ser.
- **Tåke er redusert SIKT, ikke flere skyer.** `siktFaktor` fra `vaerHimmel.js`
  skalerer `scene.fog.near/far`. Uten den så tåke ut som overskyet, som var
  tilfellet fram til v5.22.1. `setVaer(null)` setter dis-avstandene tilbake til
  de eksakte utgangsverdiene, som resten av værmodusen.
- **Sol/måne-knappen i 3D har TO stillinger (v6.1.0): dag med vær ↔ natt.** Den
  hadde fire, og de to som falt bort var begge bilder ingen hadde bedt om: dag
  UTEN vær (varselet er ett oppslag med 30 min cache, og en skyfri dagshimmel er
  ikke mer nøytral enn en riktig) og natt MED vær (værhimmelen skjuler stjernene
  som er hele grunnen til å slå på natt — og skyene vises uansett bare om dagen,
  se `oppdaterSkySynlighet`). Knappen står nå HELT TIL VENSTRE i topprada, foran
  nålene: den skifter hele bildet, og i nattmodus er den den eneste som blir
  igjen på venstresida.
- **VÆRET LUKKES MED EN X I VÆRRADEN, ikke med modus-knappen (v6.3.8).** Et trykk
  tar bort både raden og værhimmelen (`vaerAvvist` i Viewer3D gater `vaerOn`, som
  alt styrer begge). Den erstatter det tredje steget sol/måne-knappen hadde fram
  til v6.1.0: knappen svarer på «dag eller natt», dette er «vis meg været eller
  ikke», og to spørsmål på én bryter var nettopp det som gjorde tri-staten uklar.
  **Tilstanden lagres IKKE** — dag/natt avgjøres av klokka, så neste gang 3D åpnes
  er været med igjen; et bytte av lysmodus nullstiller flagget, og det er den ene
  veien tilbake i samme økt.
- **VÆRRADEN RULLER IKKE — den fyller bredden (v6.3.9).** Den var en rulleflate
  med åtte FASTE timer, og på en 430 px-telefon fikk seks plass: to timer lå gjemt
  bak en gest ingenting antydet, og eieren oppdaget rullingen først etter måneder.
  **En skjult gest er ikke en affordanse.** `maalPlass` i `Tour3dVaerRad` måler
  ledig bredde og viser bare timene som passer.

  Fem ting som MÅ stå. **Målingen må kjøre når RADEN FINNES, ikke ved montering
  (v6.3.12)** — raden står bak `v-else-if="timer.length"`, og ved montering er
  varselet ikke hentet, så ref-en er null: målingen returnerte, observeren ble
  aldri koblet på, og antallet sto på startverdien for alltid. Med vanlig
  rot-font passet den tilfeldigvis, så røyktesten var grønn uten å måle noe.
  **Ledig bredde er forelderens INNHOLDSBREDDE** — `getBoundingClientRect()`
  inkluderer `px-3`, som gjorde prognosen 24–30 px for raus, altså én time for
  mye — og det er forelderen og ikke raden, for radens egen bredde følger
  antallet vi nettopp valgte og ville jaget sin egen hale. **Kolonnebredden måles
  i PIKSLER fra DOM-en** og regnes ikke fra rem, fordi rot-fontstørrelsen følger
  systemets tekstskalering (v5.27.0); kolonnene må være `shrink-0`, ellers klemmes
  de mot `min-w` når det er trangt og man måler minstebredden. **Prognosen
  ettersjekkes mot den ekte layouten** (`scrollWidth > clientWidth` → ett hakk
  ned), for avrunding og skillelinjer gjør regnestykket ett hakk optimistisk.
  **Gulvet er to timer**, ikke tre: ved 150 % tekst på en 412 px-telefon får ikke
  tre plass sammen med kilden og X-en, og en knapp som klippes bort er verre enn
  en time mindre. Røyk-sjekken måler invarianten direkte — `scrollWidth −
  clientWidth` skal være 0 — BÅDE med vanlig og med 150 % rot-font, siden det var
  den siste som brakk.
- **STARGAZER STÅR DER BLIKKET ER, og bare der (v6.5.44).** Løfter man blikket i
  dagmodus, er himmelen tom, mens veien til det ene stedet det er noe å se opp
  på — nattmodus — er en sol/måne-knapp nede i venstre hjørne som ikke handler om
  himmelen man nettopp så opp i. Knappen vises på `serOpp` og forsvinner i det
  man drar seg ned igjen, så den koster ingen kartflate. Tre ting må stå:
  `z-[9]`, altså UNDER resten av overlegget — hjelpens nedtrekk og værraden skal
  male over den; `pointer-events-none` på raden og `auto` på knappen, ellers
  svelger den fullbreddes raden nettopp det draget nedover som er veien tilbake
  til kartet; og skjult under en gående tur, der kameraet er turens.
  `STARGAZER_TEKST` MÅ stå etter `finPeker` — den er en `const`, altså ikke
  hoistet (TDZ-regelen).
- **INFO-HEADEREN BLIR STÅENDE, OG KROPPEN ER ET NEDTREKK (v6.5.44).** Fram til
  nå BYTTET Info-pilla seg ut med den utvidede boksen, og boksen sto i FLYTEN i
  en `justify-between`-rad — så en åpnet hjelp dyttet det grønne POI-filteret ut
  av skjermen og tok med seg sin egen lukkeknapp ut av syne. Pilla er nå den
  eneste bryteren og står i flyten alene, så raden er like bred åpen som lukket.
  **Kroppen er ABSOLUTT plassert, og da kan kallstedet IKKE pakke den i en
  `overflow`-boks** — en slik boks klipper nedtrekket bort. Taket og rullingen
  bor derfor i panelet selv, med målene som CSS-lengder fra Viewer3D: det er DER
  `zoom` settes, og `vw`/`vh` skaleres ikke ned av den (v6.3.12).
- **NATTMODUS ER STJERNEKIKKEREN, ikke kartet i mørkt tema (v6.1.0).** Å slå på
  natt gjør fem ting på én gang, og det er en bevisst pakke: blikket løftes til
  50° med en ease-out over 1,5 s (`scene3d.seOppMotHimmelen`), kurver + stier +
  nåler skjules, hele overlegget forsvinner unntatt sol/måne, X og himmelsøket
  mellom dem, himmelkompasset kommer nede til høyre, og været slås av.
  **Maksimer-knappen fra v6.0.0 er FJERNET** — den var i veien for sin egen
  hensikt: den som slår på natt gjør det for å se stjerner, og da er hver hvite
  flate en feil, inkludert knappen man må finne for å bli kvitt dem.
  Lag-tilstanden HUSKES og gis tilbake når man går ut igjen (`lagForNatt` i
  Viewer3D) — de var brukerens valg. Blikket løftes uten å dreie: azimuten leses
  av riggen (`azimutFraTheta`, som er sin egen inverse) og sendes uendret inn i
  `seMot`. Ett drag nedover tar deg tilbake til landskapet; det står ingen
  forklaring, for bevegelsen er den samme man nettopp så bli kjørt.
- **Åpningsmodusen i 3D er HIMMELEN, ikke kart-temaet (v6.1.0).** `astronomi.erNatt`
  regner solas høyde for arkets senterpunkt og sammenlikner med den OFFISIELLE
  grensa −0°50′ (`SOL_HOYDE_SOLNEDGANG`: øvre rand ved horisonten −16′ pluss
  refraksjon −34′, samme definisjon MET og Yr regner tidene sine fra). Fram til
  v6.1.0 fulgte den `props.isDark`, altså om KARTET sto i mørkt tema — et helt
  annet spørsmål, for man kan godt lese et mørkt kart midt på dagen.
  **METs Sunrise-API ble vurdert og forkastet:** hele bruksområdet er en kveld
  ute uten dekning, og vi trenger ikke tidene — vi trenger solas høyde NÅ, som er
  det tidene er regnet ut FRA, og den har vi lokalt. Merk at grensa er
  soloppgang/solnedgang og IKKE skumring: rett etter solnedgang er himmelen
  fortsatt lys. Det er den offisielle grensa som ble bestilt.
- **Himmelkompasset er REN MATTE OG SVG, ikke en andre 3D-scene (v6.1.0).**
  `lib/tour3d/himmelKompass.js` + `Tour3dHimmelKompass.vue`, nede til høyre i
  nattmodus. ÉN ring i omriss — jordas plan, med N, Ø, S og V — pluss en rød
  markør fast på toppen. Tre ting er verdt å vite:
  1. **SKIVA DREIER, MARKØREN STÅR STILLE — og det er snudd siden v6.1.0.**
     Første utgave gjorde det motsatte: ringene sto stille, N lå alltid samme
     sted på skjermen, og en rød prikk vandret rundt for å si hvor man så.
     Begrunnelsen var at bokstaver som står stille er lettere å lese i mørket.
     Eieren prøvde den og forsto den ikke, og det er den avgjørende
     observasjonen: **en gizmo man må tolke er ingen gizmo.** Nå følger den
     konvensjonen ethvert kompass og kartprogram bruker, og trenger ingen
     forklaring. Den loddrette meridianringen falt bort med det samme —
     den viste blikkets HØYDE, men gjorde bildet til en armillarsfære; høyden
     står i infokortet og er dessuten åpenbar av hva man ser.
  2. **Blikkretningen leses av KAMERAETS verdensmatrise** (`camera.getWorldDirection`
     i `scene3d.blikkNaa`), ikke av riggens vipp-tall. Det er den eneste kilden
     som er sann uansett hva riggen holder på med, og et kompass som viser noe
     annet enn det man ser er verre enn ingen. Emittes som `blikk` hver 120 ms,
     bare om natta.
  Rødt er ikke pynt: rødt lys ødelegger mørkeadaptasjonen minst, og det er den
  ene fargen som får lyse i nattmodus.
- **Infokortet i nattmodus kan MINIMERES, og et nabo-hopp minimerer det selv
  (v6.1.0).** Tilstanden eies av `Viewer3D` og ikke av kortet, fordi det er
  KALLEREN som vet hva som utløste valget: `velgHimmel` utvider (man har spurt hva
  noe er), `velgNabo` minimerer (man hopper for å SE, ikke for å lese videre).
  **`himmel-valgt`-handleren MÅ nullstille den også** (v6.1.1): den setter
  `valgtHimmel` direkte og går ikke gjennom `velgHimmel`, så uten det arvet et
  trykk på månen — eller et hvilket som helst himmellegeme — minimeringen fra
  forrige nabo-hopp, og kortet kom sammenlagt når man nettopp hadde spurt hva noe
  var.
  Minimert står navnet og retningen igjen som én linje — nok til å vite hva som er
  fremhevet — og BEGGE tilstandene har de samme TO ikonene i samme rekkefølge:
  minimer/utvid, lukk. Knappene skal ligge på samme sted enten kortet er
  sammenlagt eller åpent, så man ikke må lete etter dem på nytt.

  **ETHVERT VALG GIR SAMMENLAGT KORT (v6.3.11).** Søkelista, nabo-snarveiene og
  trykk i himmelen ender alle i pilla; kortet åpnes bare når brukeren trykker på
  den. Dette avløser TRE regler som alle prøvde å gjette om man ville lese eller
  se, ut fra hvordan valget kom inn: «første valg åpner» (v6.0.0), «et bytte
  beholder tilstanden» (v6.3.7) og «lista minimerer, trykket åpner» (v6.3.10).
  Sammenlagt som standard trenger ingen gjetning, og den er billig å angre.
  Tilstanden eies fortsatt av `Viewer3D` og ikke av kortet, og
  `himmel-valgt`-handleren MÅ sette den selv — den setter `valgtHimmel` direkte og
  går ikke gjennom `velgOgSe`, så uten det arver trykket tilstanden fra forrige
  valg (feilen i v6.1.1, den gang med motsatt fortegn).

  **«SETT I FOKUS» (krysshår) STÅR BARE I DEN MINIMERTE PILLA (v6.3.5).** Den
  retter blikket mot det som ALT er valgt, via `scene3d.fokuserHimmel` — som BARE
  flytter kameraet: `velgHimmel(samme)` ville også åpnet globen på nytt og skrevet
  fremhevingen om.

  Avgrensningen er presis og ikke en halv løsning. Med kortet sammenlagt og
  legemet tilbake i normal størrelse kan man PANORERE fritt, og da er krysshåret
  veien tilbake til det man så på. I det ÅPNE kortet har den ingen jobb: både et
  valg fra lista og et trykk i himmelen retter blikket dit selv, så der sto den
  bare og tok plass i en header man leser i mørket. Røyk-sjekken måler BEGGE sider
  — borte i åpent kort, til stede i pilla — fordi en knapp er lett å legge tilbake
  på feil sted i god tro.
- **ET TRYKK UT AV GLOBEN MINIMERER KORTET, det lukker det ikke (v6.3.5).**
  `handleTap` kalte `velgHimmel(null)` når globen sto åpen, og det nullstiller
  ALT — så infokortet forsvant i det man forlot nærbildet. Eieren meldte det som
  forvirrende, og det er riktig: man er fortsatt på Saturn, man har bare lagt kula
  tilbake på himmelen. Nå kalles `lukkGlobe()` og `globe-avsluttet` emittes, og
  Viewer3D legger kortet sammen.

  **EGEN HENDELSE OG IKKE `globe {apen:false}`, med vilje:** den siste fyres OGSÅ
  når man velger et legeme uten globe (Merkur, Venus) — og der har man nettopp
  spurt hva noe er, så kortet skal stå ÅPENT. To grunner til at globen lukkes er
  ikke samme grunn til at kortet skal legges sammen.
- **Utvikler-bryteren «Tvungne himmellegemer i 3D» løfter alle fire med globe
  (v6.1.0, utvidet i v6.3.1).** `lende-3d-himmel-tvang` i localStorage, satt i
  Utvikler-fanen, lest av Viewer3D som `tvingHimmel`. Månen er under horisonten
  store deler av døgnet, og Mars, Jupiter og Saturn store deler av året — da kan
  verken globene eller trykk-plukkingen prøves i det hele tatt.

  **TVANGEN BOR I ÉN KILDE PER LEGEMETYPE, og det er ikke en detalj:** månen i
  `astronomi.himmelFor`, planetene i `planeter.synligePlaneter`. Det er de ENE
  funksjonene både skivene (`skyDome`) og lista (`himmelObjekter`) bygges av.
  Tvang vi et legeme på to steder, ville søket tilbudt noe trykk ikke finner —
  samme lærdom som mosaikk-regelen over.

  **Porten for HVEM som løftes er `harGlobe`.** Merkur og Venus får ingen tvang:
  et legeme som dyttes opp på himmelen uten at man kan gjøre noe med det er en ren
  løgn om hva som står der, av samme grunn som at de ikke får trykk-ring. Og for
  planetene må BEGGE gatene vike — høyden OG `MIN_ELONGASJON`: en Jupiter i
  konjunksjon er like utestengt av nærheten til sola som av høyden, og en bryter
  som virker halve tida er verre enn ingen bryter.

  **Høydene er ulike med vilje** (`TVANG_HOYDER`: Mars 30°, Jupiter 40°, Saturn
  45°, pluss månens `MANE_TVANG_HOYDE` 35°): to tvungne legemer med nesten samme
  azimut ville landet oppå hverandre og vært umulige å skille med en finger, og
  hele poenget er å kunne trykke på dem. Alt annet er ekte — azimut, fase,
  lysside, avstand, lysstyrke — og et legeme som alt står høyere enn sin verdi
  røres ikke. `settTvingHimmel` finnes som runtime-setter for konsoll og test, men
  appen leser flagget ved MONTERING (som vær-demoen) og setteren oppdaterer ikke
  søkelista.
- **Nattmodus' tekst følger hovedmenyens 100/125/150/200-valg (v6.1.0).** Resten av
  3D-overlegget er rem-basert (v5.27.0, som følger SYSTEMETS tekstskalering);
  nattmodus' søkefelt og infokort får i tillegg `zoom: uiTextScale`, fordi det er
  den ENESTE teksten man faktisk leser i 3D. Knappene skalerer bevisst ikke —
  de er 44 px fordi en finger er det.
- **3D dekker HELE arket, ikke aktiv flis (v5.18.0).** `use3dEntry` regner
  utsnittet av mosaikk-kanten (`extendZonesBounds`) ∪ rutas bbox
  (`tourExtent.computeExtent`), henter DEM for hele utsnittet og forskyver ALT
  som sendes inn — rute, via, søkeindeks, stinett, barrierer, brukerminner. Legger
  du en ny datakilde inn i 3D, må den forskyves også. Kostnaden er
  tekstur-oppløsning: lerretet er 4096² uansett hvor stort arket er, så et
  3×3-ark får kartbildet i en tredjedel av detaljen per meter. Vertekstallet er
  derimot konstant (`terrainGrid.MAX_GRID_DIM` = 512), og mosaikken tegner maks 12
  nabofliser — så GPU-siden skalerer ikke med flisetallet.
- **Teksturen rasteriseres ÉN FLIS OM GANGEN (v5.18.1).** `mapSvgTilesFor3d`
  (useKartEksport) deler arket i fliser med hver sin rute; `mapTexture` dekoder
  hver for seg og tegner dem inn i lerretet. Ett samlet SVG for hele arket brakk
  ved ni fliser — bildet lastet ikke, og terrenget fikk gråtone-fallbacken.
  Naboflisene har ikke eget stilark (kartflata har ett for hele arket), så løsrevne
  fliser MÅ få arkets `<style>`-elementer og de delte `<defs>` med seg (`pakkUtArk`),
  ellers rendres de svarte. Alt relieff strippes ut av flisene og bakes fra utsnittets
  DEM — én sømløs belysning, og megabyte med base64 mindre å dekode.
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
- **Workerne kjører `src/lib` og `mcp/headless.js` i workerd, ikke i Node.**
  `cloudflare/mcp-worker` bundler inn begge. Der er `import.meta.url` UNDEFINED,
  det finnes ikke noe filsystem, og alt som kjøres på MODULNIVÅ kjøres i det
  Workeren starter. `mcp/headless.js` regnet ut en katalogsti med
  `fileURLToPath(import.meta.url)` som en toppnivå-konstant, og fra v5.0.16 til
  v5.18.2 feilet HVER ENESTE deploy av MCP-Workeren på det — mens alle
  PR-sjekker sto grønne, fordi feilen først skjer etter merge. Regel: node-ting
  (`node:fs`, `node:path`, `import.meta.url`) skal være LAZY og guardet i alt
  som bundles inn i en Worker. Gaten er `npm run boot:workers`
  (`.github/workflows/worker-boot.yml`), som faktisk starter dem — verken
  `npm run build`, `wrangler deploy --dry-run` eller `wrangler check startup`
  fanger det (den siste returnerer 0 selv når Workeren kaster).
- **`mcp:protokoll`s beredskaps-gate krever 2xx. `boot:workers`s gjør det IKKE,
  og det er med vilje (v6.3.6).** Forskjellen er hele poenget, og jeg tok feil om
  den én gang — les begge før du rører noen av dem.

  `mcp-protokoll.mjs` hadde `if (h.status) return`, og `status: 0` betyr «ingen
  forbindelse» — så gaten slapp gjennom i det porten svarte HVA SOM HELST. På en
  kald GitHub-runner svarer workerd før rutene er montert, altså 404, og
  `initialize` fikk 404 rett etterpå: 1,5 sekunder fra start til rødt, mens tre
  kjøringer på rad lokalt gikk grønt. Det var den falske røden som gjorde
  PR-kjøringer upålitelige. Den spør BARE lende-mcp, som HAR `/health` og svarer
  200 med `{"ok":true,…}` — så et 2xx-krav er riktig der. Verifisert i begge
  retninger: grønn på riktig kode, rød med lesbar melding når `/health` peker på
  en rute som gir 404.

  **`worker-boot.mjs` SKAL godta enhver status, og det står i filhodet:** den
  sjekker «svarer runtimen?», ikke «finnes ruta?». `lende-proxy` returnerer 404 på
  alt annet enn sine egne ruter — med vilje, den skal ikke være en åpen proxy — og
  et 2xx-krav gjør den EVIG RØD uten at noe er galt. Jeg strammet den likevel inn
  i første utgave av denne fiksen, uten å lese de 27 linjene rett over koden, og
  CI svarte umiddelbart med «GET /health 404» i loop og én Worker rød. Et 404-svar
  fra workerd BEVISER dessuten at modulen lastet og kjørte — hadde den kastet på
  modulnivå, ville wrangler gitt 500 og logget unntaket, som er nøyaktig feilen
  jobben ble laget for (v5.0.16). Gaten er altså løs FORDI den er riktig løs.
- **`boot:workers` er IKKE nok for MCP-verktøyene (v5.22.3).** Den spør
  `/health`. Verktøyenes zod-skjemaer serialiseres først i `tools/list` og brukes
  til validering først i `tools/call`, så Workeren kan starte helt fint og likevel
  levere verktøy ingen klient kan bruke. `npm run mcp:protokoll` kjører den stien
  i workerd og går i samme jobb som boot. Rører du et verktøys skjema, MCP-SDK-en
  eller `agents`, er det den gaten som svarer. Den er verifisert i BEGGE
  retninger — grønn på riktig kode, rød på en ødelagt handler-import — for en
  sjekk som ikke kan feile er verre enn ingen sjekk.
- **`agents`-handleren: vi kaller `createLegacyMcpHandler`, ikke
  `createMcpHandler` (v5.22.3).** Fra agents 0.21 er sistnevnte overlastet: en
  SDK v1-server gir den sessionful legacy-stien (deprecated), en SDK v2-fabrikk
  gir den stateless. Vi bruker v1-serveren, så vi navngir stien framfor å la
  overlast-oppløsningen bestemme. Merk at «tilstandsfri» i våre kommentarer
  handler om at kart-tilstanden bor i R2, ikke om transporten. Skal noen gå til
  SDK v2-fabrikken: det rører hvordan hvert enkelt verktøy registreres, ikke bare
  kallstedet — og `mcp:protokoll` er gaten som vil si om det gikk bra.
  **Og stien har en utløpsdato (v7.7.10):** i agents 0.23 sier typene at det å
  sende en SDK v1-server inn i `createMcpHandler` «will be removed in the next
  major version», mens `createLegacyMcpHandler` står igjen som den midlertidige
  veien til sessionful v1-oppførsel. Den er altså ikke et sted å bli — men det er
  heller ikke et navnebytte som haster, for det er registreringen av hvert verktøy
  som må skrives om, ikke kallstedet.

## Viktig arkitektur-merknad — høydedata for Svalbard er UNDERSØKT, ikke bygget

Ønsket kom opp i august 2026, ble MÅLT, og så lagt dødt av eieren. Seksjonen
finnes for at neste runde skal starte der denne sluttet og ikke på nytt.
Målingen står i `scripts/probe-svalbard-dem.mjs` (`npm run probe:svalbard`,
workflow `probe-svalbard-dem.yml`) — kjør den før du stoler på tallene her, for
katalogen kan ha endret seg.

**Hovedfunnet: det finnes INGEN WCS for Svalbards høydedata.** Geonorge har
datasettene, men alle som `GEONORGE:DOWNLOAD` — «Svalbard DTM 5»
(`010bfb4a-65aa-4d30-aba9-7d090a432df7`), «DTM 20»
(`9d118d31-182c-495b-b7be-d819cc7444b1`), «DTM 50»
(`3a83e0a7-113e-4850-8fed-1646838acb02`) og «Høydereferansemodell på Svalbard»
(`c551feb6-d833-4ba8-96bf-9566ed1c6548`). `demFetcher.js` kan derfor ikke få en
fjerde linje i `WCS_ENDPOINTS`: dette er en BAKE, som N50-flisene, ikke et
endepunkt. Mekanismen finnes allerede i `scripts/geonorgeN50.mjs` (capabilities
→ area/format/projection → direkte fil-URL, og `velgFormat` foretrekker alt
25833); det N50-spesifikke er tittelen, filnavnmønsteret og at nedlastingen er
FGDB-vektor der en DTM er GeoTIFF-raster.

Målte negativer, så ingen prøver dem igjen: NHM 25832/25833 svarer på
GetCapabilities, men GetCoverage over Longyearbyen gir `ServiceExceptionReport`
— Kartverkets fastlands-DTM dekker ikke Svalbard. Navnene `wcs.hoyde-dtm-svalbard`,
`wcs.hoyde-dtm20-svalbard`, `wcs.dtm-svalbard` og `wcs.hoyde-svalbard` finnes
ikke (200 med «UKJENT APPLIKASJON» i kroppen). NPIs `NP_S0_DTM20`/`DTM5`
WCSServer gir HTTP 400. NPIs ArcGIS har bare ferdigtegnede raster-produkter
(`NP_TerrengFjellskygge`, `NP_TerrengHelning`, `NP_TerrengKurvePunkt`), alle i
`Basisdata_Intern` — ingen høydeverdier.

**Terrarium over Svalbard er BEDRE enn antatt, og det var en overraskelse.**
Antakelsen var GMTED2010 (~230 m). Variogrammet sier noe annet: stigning 0,53
ved 16 m og 0,56 ved 4 m, altså ekte fraktalt terreng ned til minste piksel
uten interpolasjonsknekk noe sted. Web Mercator-piksler krymper med cos(lat),
så z14 er 2,0 m/px på 78°N mot 9,6 m ved ekvator. Den er dermed en reell
kandidat og ikke bare en nødløsning — og den avgjørende målingen før noen baker
noe er å sample Terrarium og DTM 20 over de SAMME punktene.

**UTM32 er ikke sperren, og det var også en overraskelse.** Målt med
prosjektets egen `utm.js`: 0,31 % skalafeil og 6,5° meridiankonvergens ved
Longyearbyen, 0,29 %/2,9° i Ny-Ålesund — på linje med det Øst-Finnmark allerede
lever med. De 35 ikke-test-kallstedene til `wgs84ToUtm32` trenger IKKE røres for
et brukbart ark over Spitsbergen. Øst for Edgeøya (0,37 %/11,6°) og på Kvitøya
(0,52 %/23,3°) slutter det å være forsvarlig.

**Proben fant også en død fallback, og den er FJERNET (v6.5.11).**
`hoyde_dom10_33` — appens tredje DEM-endepunkt, DOM 10 m som siste utvei —
svarer «UKJENT APPLIKASJON». Den lå serielt ETTER de to DTM-ene, så hvert
kart-bygg der begge feilet betalte en ekstra round-trip og et 15 s klient-tak
på nøyaktig den stien der brukeren allerede venter lengst. Testen i
`demFetcher.timeout.test.js` holder den nede, og den er verifisert i begge
retninger. Lærdommen for lista i `WCS_ENDPOINTS`: **et endepunkt er ikke sant
fordi det var sant en gang** — legges eller trimmes noe der, mål først.

**ÉN TING STÅR ÅPEN, og den er et bevisst utsatt valg:** over Svalbard
fabrikkerer pipelinen i stillhet. WCS feiler → `buildSyntheticDEM` → og
`maybeFillFromTerrarium` hopper eksplisitt over kilder som starter med
«synthetic». Resultatet er ikke en feilmelding, men et kart som ser ekte ut og
er oppdiktet. To veier ble skissert — la pipelinen NEKTE utenfor dekning, eller
la Terrarium bli primærkilde når WCS feiler — og eieren valgte i august 2026 å
la begge ligge framfor å endre kjernen på samme PR som en sletting. Terrarium-
veien er den målingene peker mot, men den gjør DEM-et «ekte» for `isRealDem`,
`demTileCache` og `seaFromDem`, altså en reell atferdsendring og ikke en
opprydning.

Og for helhetens skyld: DEM løser bare halve arket. N50-flisene (sti og areal)
er per fylke på fastlandet, ~60 % av Svalbard er isbre (kode 410, som bor i
nettopp den baken), og Turkart-temaets «hevd skog i bakgrunnen» er gal over hele
øygruppa.

## Fasit-suiten — kart-pipelinen mot ekte data

`node scripts/fasit-kart.js` bygger seks ekte kart og sjekker invarianter +
avvik mot `scripts/fasit/baseline.json`. Krever nett; kjører i CI
(`.github/workflows/fasit-kart.yml`), ikke i `npm run test`.

Stedene er valgt etter FEILKLASSE, ikke geografi: Vardåsen (referanse),
Kolstadøya (øyer = hull i vann), Strykenåsen (brutt stinett, elv, hovedvei),
Gjende (stor innsjø, DEM-nedskalering), Henningsvær (skjærgård/kystlinje),
Rondvassbu (høyfjell uten vegetasjon). Selve sjekkene bor i
`src/lib/kartFasit.js` og er enhetstestet offline — en sjekk som ikke virker
er verre enn ingen sjekk.

**Sluttlinja sier hvor mange kart som ble MÅLT (v10.0.2).** Feiler alle byggene,
står det «ingen av N kart kunne bygges — ingenting er målt», ikke «ingen brudd».
**Mot en annen kjøring (`--mot`) sammenlignes bare kart der BEGGE har ekte
høydedata** (`ikkeSammenlignbar` i `kartFasit.js`, `ekteDem` i rapporten): de to
kjøringene henter hvert sitt DEM, og et tidsavbrudd hos Kartverket i den ene
ga «konturKm 0 → 200» i OSM-bakens port. Slike kart, og kart referansen ikke
fikk bygd, står som «ikke målt»; er ingen målt, er kjøringen rød.

**Endrer du pipelinen og tallene flytter seg: LES DIFFEN før du kjører
`--oppdater`.** Fasiten er ikke noe som skal gjøres grønn; den er spørsmålet
«mente du dette?».

**Og `--oppdater` skal kjøres i CI, ikke lokalt (v5.18.3).** Den er bare korrekt
der ALLE kildene svarer. Herfra gir NVE 403, og en lokal `--oppdater` ville
skrevet en degradert pipelines tall inn som sannhet — stikk motsatt av hensikten.
Kjør fasit-workflowen med `oppdater`-haken i stedet; den commiter baselinen.
Nettopp dette skjedde: baselinen ble en gang tatt opp under NVE-nedetid, og da
NVE kom tilbake så det ut som en regresjon i seks kart.

Konsekvensen går også andre veien: baselinen beskriver pipelinen med ALLE kilder,
så `node scripts/fasit-kart.js` på en maskin der en kilde er blokkert vil vise
avvik i vann-tallene. Det er ikke en regresjon — sjekk loggen for
«NVE-innsjøer utilgjengelig» før du feilsøker noe annet. Advarsler (⚠) er datakvalitet i kildene — f.eks. en
Strava-sporet isrute over Rondvatnet — og feiler ikke bygget.

## Viktig arkitektur-merknad — systemets aksentfarge toner KULØR, aldri lyshet

**Lende følger brukerens temafarge i operativsystemet fra v7.9.9** — mørkeblå i
mørkt tema, lyseblå i lyst, om systemet står på blått. Regnestykket og tabellene
bor i `lib/systemAksent.js` (ren, testet); CSS-en er to `@supports`-blokker, én i
`style.css` (flate-tokenene) og én i `AppMenu.vue` (menyens egen `--am-*`-palett).

**CHROMIUM STØTTER IKKE `AccentColor`, og det er MÅLT.**
`CSS.supports('color', 'AccentColor')` er false i Chromium 141 — altså i Chrome
på Android, som er der eieren er — mens Firefox og Safari har den. Android
eksponerer heller ikke Material You mot nettet på noen annen måte. Tonen er
derfor en PROGRESSIV FORBEDRING, og fallbacken er dagens design byte-identisk,
ikke en degradert utgave av det. Ikke «rett» dette som en manglende
implementasjon: det finnes ingen annen vei til fargen.

**MODELLEN ER «BARE KULØREN», OG DET ER HELE GRUNNEN TIL AT DEN KAN TESTES.**
Hvert flate-token beholder sin EGEN lyshet (dagens hex omregnet til OKLCH) og får
aksentens kulør med et klemt metningstak:

```css
--color-app: oklch(from AccentColor 0.1767 min(c, 0.028) h);
```

Fordi L står fast, er luminansen — og dermed kontrasten mot teksten, som IKKE
tones — bundet uansett hvilken farge brukeren har valgt. `systemAksent.test.js`
sveiper alle 360 kulører mot hvert tekstnivå på hver flate og krever AA. **En
`color-mix(in oklab, <base>, AccentColor N%)` ville flyttet L med fargen**, og da
er kontrasten en gjetning per bruker. Tones et nytt token, hører det hjemme i
`AKSENT_FLATER`/`AKSENT_MENY` — ikke som en linje bare i CSS-en, for da måles den
ikke.

**`min(c, tak)` OG IKKE ET FAST METNINGSTALL.** En grå aksent har c ≈ 0 og skal
gi en grå app. Et fast tall ville tvunget kulør 0 på en akromatisk aksent, altså
farget UI-en RØD for den som har slått fargen av i systemet. Konsekvensen er
tilsiktet og verdt å kjenne: en grå systemfarge tar også den varme papirtonen ut
av lyst tema. Å matche et fargeløst system er en fargeløs app.

**METNINGSTAKET ER PER TOKEN, ikke per tema, fordi sRGB er en kjegle.** Jo
nærmere hvitt eller svart, jo mindre metning får plass — ved L = 1 (lyst
`--color-surface-2`/`--color-overlay`) er taket 0,0002, så de to står bevisst
UTEN tone. Settes taket for høyt, havner fargen utenfor sRGB, og DA SPRIKER
NETTLESERNE: Chromium klipper per kanal (`oklch(1 0.022 255.5)` males som
#f6ffff, ikke hvitt), mens CSS Color 4 foreskriver metnings-reduksjon. Testen
krever at hver kulør ligger innenfor sRGB, så spørsmålet ikke finnes.

**PORTEN TESTER DEN FAKTISKE VERDIEN**
(`@supports (color: oklch(from AccentColor 0.5 min(c, 0.02) h))`) og ikke
`(color: AccentColor)`: Firefox har hatt aksentfargen siden 103, men relativ
fargesyntaks først fra 128, og en port på nøkkelordet alene ville sluppet gjennom
en deklarasjon nettleseren ikke kan lese.

**HOVEDMENYEN TONES MED, og den er ikke en glemt kopi.** `--am-*` i `AppMenu.vue`
er en egen, bevisst palett — men menyen er den STØRSTE flata i appen, og
`--am-bg` er nøyaktig samme tone som lyst `--color-modal` (modalene matcher
menyens papir), så en utonet meny ville gitt én blå halvdel og én grå med to
toner som skal være LIKE side om side. Bare flatene tones. `--am-text`, `--am-dim`
og den grønne `--am-accent` står — tekst må stå fast for at kontrasten skal være
målbar, og grønn betyr «gjør noe» uansett hvilken farge systemet har.

**PRIMÆRFARGEN ER LOGOENS GULE FRA v9.0.35 (`aksent-*` i `style.css`), ikke
grønn.** Der avsnittene i denne fila sier «grønn» om knapper og «på»-tilstand,
er det nå gult. Tre ting må stå: (1) fylte flater bærer MØRK tekst
(`text-on-aksent`, `.on-aksent` for paneler) — `.on-accent` er for mørke fyll og
gir hvit tekst; (2) i lyst tema er `aksent-50…400` remappet til gulbrun #6b4e00,
og menyen har `--am-accent-tekst` av samme grunn; (3) varsler er `orange-*`,
stjernemerker `amber-*` — ikke bland dem inn i `aksent`. Kart-overleggene
(siktet, startprikken, målelinja) er fortsatt grønne med vilje.

**`--am-line` er med i toningen og UTE av kontrast-sveipen**, fordi den er en
`border-top` og aldri bærer tekst. En tekstkontrast mot en skillelinje måler noe
som ikke finnes — og den var det eneste «bruddet» en naiv sveip fant.

**Lyst `--am-dim` ble senket i samme slengen (#6d7164 → #616558), og det er en
UU-retting og ikke smak.** Den målte 4,54:1 mot papirtonen og 3,89:1 mot
`--am-surface` — under AA på den ene — og en marginal på 0,04 tåler ingen kulør i
det hele tatt: enhver tone kostet nøyaktig de hundredelene. Senkingen er ett hakk
i OKLCH med samme kulør og metning, og den klarer nå AA mot alle tre
menyflatene i alle 360 kulører.

**`<meta name="theme-color">` LESER DEN MALTE BAKGRUNNEN** (`useUiTheme.apply`)
og ikke lenger `APP_BG`-tabellen, som er blitt en fallback. Uten det får en tonet
app en status-bar i en annen farge enn seg selv. Veien om et 1 × 1-lerret er ikke
omstendelighet: er flata tonet, serialiserer `getComputedStyle().backgroundColor`
den i sitt EGET fargerom — `oklch(…)` og ikke `rgb(…)` — og status-baren leses av
operativsystemet, ikke av CSS-motoren. **Anti-flash-scriptets inline-bakgrunn må
også ryddes bort der**, ellers slår den `html { background: var(--color-app) }`
og tonen blir aldri malt; den ryddes bare når stilarket FAKTISK er lastet
(`--color-app` er lesbar), ellers fjerner vi anti-flashen og får blinken den
finnes for å hindre.

## Viktig arkitektur-merknad — lag-tellingen kommer fra BYGGEREN, ikke DOM-en

**Hvert lag i Detaljer-fana bærer antall kartobjekter fra v7.8.35**
(`lib/lagTelling.js` → `meta.lagTellinger` → `DrawerLayersTab`). Fana var førti
brytere uten tall, og da ser «laget er tomt her» og «bryteren virker ikke»
identiske ut.

**EN TELLING AV ELEMENTER I SVG-EN ER FEIL, OG FEIL I TO RETNINGER SAMTIDIG.**
Det er den nærliggende løsningen, så les dette før du «forenkler» tallet dit:
`mapBuilder` BUCKETER geometri per stil × rutenett-celle for å holde fila liten,
så tjue stier i samme celle er ETT `<path>` — og linjer tegnes TO ganger, en
base-strek pluss en `.overlay` (jernbane: fire paths for to strekninger). Å
telle `M`-kommandoer i `d` løser den første og ikke den andre, og for en flate
med øy-hull teller den hvert hull som et objekt. Byggeren VET hvor mange
features den klassifiserte; tallet bakes i `data-meta`, altså i arket, så det
følger en delt `.lendekart`-fil og et kart som åpnes offline.

**TRE KILDER MÅ HOLDES I HODET, og to av dem er lette å glemme:**
1. `counts[isomKode]` — klassifiseringen. Dekker alt som kommer fra OSM, N50 og
   NVE. Merk at punkt-symbolene (kirke, parkering, holdeplass, bro, bom, hule,
   gruve, topp) plukkes ut av hovedløkka og `continue`-r, så deres ISOM-kode blir
   stående på **0** og må ikke leses — `NAVNGITTE_TELLINGER` peker på de riktige
   nøklene.
2. `ekstra` — DEM-derivert (høydekurver, stupkanter, DEM-sjø) og ren tekst
   (veinummer, sjønavn). Disse finnes IKKE i `counts`. Uten dem melder et
   høyfjellsark «Høydekurver (0)» med tusen kurver på skjermen.
3. Stedsnavn-rangene. `counts.place` teller nodene FØR de fordeles på
   `stedsnavn-major/mid/minor`, så ett samlet tall på tre brytere ville vært
   feil på alle tre. `stedsnavnTelling` skrives ut av closuren der delingen
   faktisk skjer.

**«(0)» OG «(–)» ER TO ULIKE SVAR.** Sett-etter-og-fant-ingenting mot
ingen-har-sett-etter. Konvensjonen er kulturminne-lagets fra v4.8.6, og den ble
innført for å rette en ekte lesefeil: begge var «(0)», som leses som at
funksjonen er borte. Et kart bygget før v7.8.35 har ikke feltet og skal vise
«(–)» — ikke 0.

**ÅTTE LAG BÆRER BEVISST INGEN TELLER** (`UTEN_TELLING` i `lagTelling.js`):
sti, høydekurver, navn, veinummer, GPS-spor og de tre stedsnavn-nivåene. To
slags lag, og skillet er verdt å kjenne før noen «fullfører» lista: de tre
første er på HVERT ark i tusener, så tallet svarer ikke på et spørsmål noen har,
og tre firesifrede tall øverst i lista trekker øyet vekk fra de lagene tallet
faktisk betyr noe for (holdeplasser, kirker, bommer, broer); de øvrige er
tekst-overlegg man slår på for uttrykket og ikke for innholdet.
**Tallene beregnes fortsatt og ligger i `meta.lagTellinger`** — det er
VISNINGEN som utelater dem, så et lag kan få tallet tilbake med én linje og
uten at et enkelt kart må bygges om. Konsekvensen er at `(0)` heller ikke vises
for de åtte, og det er akseptert: for et lag som er overalt er «tomt» ikke det
tvetydige tilfellet tallene ble innført for.

**`data-meta` STÅR IKKE PÅ DEN MONTERTE SVG-EN, og det kostet en rød CI.**
MapView leser attributtet ÉN gang under lasting (`metaFromSvgMeta`) og lar det
leve videre som et JS-objekt; den monterte `svg.isom-map` beholder bare
render-attributtene (`viewBox`, `class`, `width`, `height`,
`preserveAspectRatio`, `style`). Trenger en røyk-sjekk arkets meta, må den
hente ARKFILA (`/maps/<id>.svg`) og parse den — som flere sjekker alt gjør.
Første utgave av lag-tellings-sjekken spurte DOM-en, fikk null på BEGGE kart,
og var grønn lokalt av en ren tilfeldighet: det sporede demo-kartet mangler
tellingene, så «ingen tellinger» var riktig svar der. På det ekte arket var det
galt. **Lærdommen er den generelle: en sjekk som er grønn fordi to feil er
enige, er ingen sjekk** — og en branchende sjekk må kjøres i BEGGE grenene før
man tror på den (her ved å injisere `lagTellinger` i `dist`-arket og kjøre med
`--hoppbygg`).

**`metaFromSvgMeta` ER EN HVITELISTE.** `lagTellinger` måtte legges inn der. Den
fella har bitt fem ganger (appVersion, nveInnsjoStatus, tetthet + detaljNivaa,
turruteStatus), og symptomet ser ut som et dataproblem: feltet er tomt på ALLE
kart, også ferske. Testen i `useMapLoadPipeline.test.js` fanger neste felt
automatisk.

**ISO-kode → lag bor i `mapLayerCatalog.js` fra v7.8.35**
(`kategoriForIsomKode`), ikke i `mapBuilder`. Kommentaren over `LAYERS` sa
«lag-kategorier som matcher mapBuilder.js sin categoryFor()», og «matcher» er
nettopp den gjelden den fila finnes for å unngå. `mapBuilder.categoryFor` er en
tynn, HOISTET innpakning — den brukes 40 steder over deklarasjonen.

**De fire lagene uten tall fra arket er de som ikke ligger i arket:**
kulturminner, arkeologiske kulturminner og vannmålestasjoner hentes live, og
GPS-sporet er brukerens eget. De mates av forelderen gjennom sine egne props.

## v9.0.2: ruteplanleggeren slettet, topprada ryddet, krommet følger UI-temaet

**RUTEPLANLEGGEREN ER SLETTET, og det er en bestilling.** `/rute` med
`GravelPlannerView`, «Mine ruter», BRouter-klienten, grus-overlegget,
høydeprofil-composablene og rute-delingen er borte. Ikke gjenopprett noe av det
fordi du finner et spor. **Det som står igjen, og hvorfor:**
- **Stifinner og Runde i kartet, og MCP-rute-verktøyene** (`planlegg_rute`,
  `planlegg_rundtur`, `eksporter_gpx` …). De er ruting PÅ et turkart, ikke
  ruteplanleggeren. `buildRouteGpx` i `gpxExport.js` lever for MCP.
- **Object store `gravelRoutes` i `lende-maps`.** Å fjerne den krever et
  versjonsløft av databasen for data ingen leser; API-et rundt den er slettet.
- **`/rute` og `/ruteplanlegger` som redirect til forsiden**, og boot-hooken
  kjenner bare `lende-last-mode = 'kart'` — en lagret `'rute'` lander på «/».

**KARTNAVNET BOR NEDERST I SØKEPANELET (fra v9.0.56), «Dette kartet», og vises bare med tomt søkefelt (v9.0.57)** (`data-kartnavn-rad` i
`MapSearchOverlay`, med blyanten som åpner rename-arket). Det er noe man slår
opp, ikke noe man leser mens man går, og pilla lå over den delen av kartet man
oftest ser mot. Søkefeltet har ikke lupe-ikon: knappen man nettopp trykket på
ER lupa, og feltet flukter med navnet over.

**KOMPASSNÅLA STO I TOPPRADA I v9.0.2–v9.0.9, og er TILBAKE NEDE TIL HØYRE
(v9.0.10)**, på linje med linjalen (`bottom`/`rightStyle` fra `bunnFloat`) og
skjult med `bunnSkjult` — altså når dokka er åpen eller et ark er slått opp.
Ren kartflate lar den stå når arket ikke står mot nord, for da er den det
eneste som sier hvor nord er.

**KROMMET FØLGER UI-TEMAET, IKKE ARKETS VALØR** (`uiMork` i MapView →
`kartFlateStil`, hamburgeren, nåla, dokka). Knappene er appens. To ting må stå:
1. **Linjalen følger fortsatt ARKET** (`isDark`) — den tegnes rett på kartet.
2. **Dokka er en lett skive over kartet, og kan nå stå i MOTSATT valør av det**
   (`kartMork`-propen på `SnarveiRad`). Da brukes `KART_SKIVE_LETT_KRYSS`
   (0,86 alfa): med 0,68 målte blekket ned til 2,8:1. Testen i
   `kartFlate.test.js` måler begge kombinasjonene.

**STJERNERINGEN HAR ET SKJERMGULV** (`stjerneRingSkala` i `lib/stjerneminner.js`,
`settZoom` i `useStjerneminner`, kalt der zoomen har satt seg). Ringen er mm i
bakke-meter og ble noen få piksler på et utzoomet ark — altså usynlig akkurat
når man åpner et lagret kart og leter etter favorittene. Den skaleres opp til
minst `RING_MIN_PX`, har en fylt gul flate bak pulsen, og skalaen settes som
SVG-`transform`-attributt (ikke CSS) når zoomen har satt seg — aldri per frame.

**VERKTØYPANELENES KRYSS TAR IKKE EN KOLONNE** (`MapModeChips`: måling,
stifinner, følger rute, nærhetsvarsel). Krysset står absolutt i hjørnet, og
bare linjene ved siden av det viker (`kryssPlass`, delt på tekstskalaen fordi
linjene bærer `zoom`). **`.treff-44` setter `position: relative` og slår
Tailwinds `.absolute`** — krysset har derfor en absolutt INNPAKNING.

**3D-HUD-EN HAR FIRE FELT**: «Tur x/y km» (venstrestilt, `fmtKmAv`), tid
igjen, høyde og stigning. «Gått» og «Igjen» var to felt for ett tall, og
firesifret høyde fikk ikke plass. **Kolonnene er `minmax(0, auto)`, ikke like
brøker:** feltene trenger ulik bredde, og like kolonner klippet «1117 moh» på en
360 px-telefon mens «Tid igjen» hadde luft.

## Lagrede stier (v9.0.43)

En lagret sti er GEOMETRI i `entry.stier[]` (`lib/lagredeStier.js`, ren;
`useLagredeStier.js` lagrer, tegner og eier toasten), med oppskriften (start,
mål, via) ved siden av. Tre ting er lette å «rydde» bort:
1. **Å følge en lagret sti går gjennom Stifinner** (`sti.brukLagret`), ikke en
   egen modus — da virker følge-pillen, delingen, 3D og chattens `aktivTur` av
   seg selv. `fulgtId` sier hvilken som følges, og nulles når følge-modusen går.
2. **«Lagret» er ARKIVET, «Merk» og «Spor» er HANDLINGER (v9.0.45).**
   Snarveien har fortsatt id `stier` (lagrede rekkefølger), men heter «Lagret»
   og åpner ett ark med fire faner: Stier, Steder, Spor, Stjerner
   (`lib/lagret.js`, ren; `apneLagret(fane)` i MapView). «Spor» starter bare et
   opptak, «Merk» plasserer bare et stedsmerke — lista bor i Lagret. Stifinners
   etikett er «Rute», så den ikke leses som «Stier». Stjerne-fana slår på
   kulturminne-lagene: navn og posisjon finnes bare på DOM-markørene
   (`useStjerneminner.tegnet` sier når de er tegnet).
4. **Et trykk i kartet åpner Lagret med raden i fokus (v9.0.46)**
   (`apneLagret(fane, null, fokusId)`, `useFokusRad`). Stedsmerkene og stiene
   har `pointer-events: none`; treffet regnes i `onMapClick` (pinnene med
   `naermesteMarkor`, stiene med `stiNaerPunkt`). Et STJERNEMERKET kulturminne
   går også hit, og ⓘ i raden åpner kulturminnets ark — et ikke-merket åpner
   arket direkte som før.
3. **«Mine kart» leser tellerne fra meta-storet** (`antallStier`,
   `antallStedsmerker` i `projectMetaEntry`). Meta uten feltene bygges om én
   gang i `listMaps`. Stiene følger med i `.lendekart` (ikke i
   `PERSONLIGE_FELTER`).

**«Ta med i fila» (v9.0.44, `lib/taMed.js`) er ETT valg per kart** for alle
utgangene, også nedlastingen i «Mine kart». To ting er lette å «rydde» bort:
1. **Bildefilene tegner stier og stedsmerker PÅ NYTT i print-mm**
   (`lib/eksportMerker.js`); skjerm-laget `#lagrede-stier-layer` fjernes fra
   klonen, fordi streken der er delt på zoomen.
2. **Pakka bærer `medtatt`**, og `lesKartPakke` slipper bare inn de personlige
   feltene den lista nevner. En fil uten lista stripper dem som før.

## Strand-søket (v10.1.2)

«strand» er en kategori i `useMapSearch` (pass 3b, `indekserStrender`), og
regningen er `lib/strandSok.js` (ren). To ting er lette å «rydde» bort:
1. **Strendene har `kind: 'strand'` og dedupes for seg** (`strand:<navn>`), så
   en strand står ved siden av stedet med samme navn. Pass 2 hopper over 556.
   En navnløs strand bærer VANNETS navn (v10.1.3; elvas navn fra senterlinja, og
   ellers nærmeste stedsnavn, v10.1.4; ved sjøen går bukta/pollen foran, valgt på
   NAVNET med `BUKT_RE`, v10.1.5) og dedupes på id; `vann` er
   da null, så navnet ikke gjentas. `lengde` er største avstand mellom to hjørner.
2. **Temperaturen legges på radene i `useKartSok`** (`strandTemp`), ikke i
   indeksen, og bare ferskvann bærer `vannflate`. Stasjonslista og målingene
   går gjennom `lib/hydroMaaling.js`, delt med målestasjons-laget: samme
   cache-nøkler, og målingen caches med ALLE tre parameterne.

## Punkt-arket: én flis-stil, bare stedsmerket, og ikke noe minikart (v9.0.1)

Valgene bak «+ N valg» i `ContextMenuSheet` er LIKE FLISER i ett rutenett
(`FLIS`-klassene, `rutenett-tre`): ikon over kort etikett. Handlingene var brede
rader og «Nærmeste herfra» fliser, og radene ble full bredde straks teksten ble
større. Et nytt valg er en flis til — ikke en rad.

**De fire ISOM-annoteringene (knaus, stein, brønn, bro) er FJERNET, og det er
en bestilling.** `ANNOTATION_SYMBOLS` har bare stedsmerket (code 999), og
`useMapAnnotations.load` filtrerer bort eldre koder — de tegnes ikke og
skrives bort ved neste lagring. Per-type-synligheten og `<use href="#iso-sym-…">`
-veien i `renderAnnotations` falt med dem. Snarveien heter fortsatt
`annotering` i katalogen (lagrede rekkefølger), men arket er «Stedsmerker».

**Minikartet (detalj-insetet) er FJERNET, og det er også en bestilling.**
`useDetailInset.js`, gest-bryteren og krysshåret er slettet. Det som sto under
det — målestokk, ekvidistanse og kildelinja — står i «Kartdata»-rada
(`data-kartfakta`) sammen med kartstørrelsen. `detachedDetailLayers` (dybdepunkt
og dybdekurver løftet ut av live-DOM-en i `kartVert`) står igjen: «Dybde»-laget
i `useLagStyring` kloner fortsatt derfra.

## Relieffet bygges ETTER første bilde ved lasting (v9.0.20)

`relieffEtterMaling` i MapView er det `useMapLoadPipeline` og `watch(storedDem)`
kaller, ikke `applyHillshade` direkte. Målt på telefon: båndene (d3-contour over
DEM-et) er ~3 s på et 8 km-ark, og de kjørte i ventinga før første bilde
(`tick` i `[perf] åpne`). To runder av `etterMaling`, så indeks-passene og
navnene kommer først. Tema-bytte og knottene kaller `applyHillshade` direkte.
Arbeidet står fortsatt på hovedtråden — en worker er neste steg, ikke gjort.

**Skarpt relieff regnes på et grovere rutenett (v9.0.21).** `buildReliefBands`
slår rutene sammen til omtrent forenklings-toleransen (`widthM / 400`) før
d3-contour. Målt på telefon var båndene 3–4,5 s per 8 km-flis mot 0,2 s for
mjukt; `grovM` overstyrer.

**Skarpt relieff regnes i en worker (v9.0.28, `lib/relieffBandKlient.js`).**
Én langlivet worker deles av hele arket (`lib/kartflate/relieff.js`); cache-treff
svarer synkront, ellers et løfte. Etter ventinga MÅ kalleren sjekke at svaret
fortsatt gjelder (DEM, tema, stil, `relieffGen` på naboflisa) — den som byttet
har kalt på nytt og eier DOM-en. Mjukt relieff står på hovedtråden.

**Sidezoom nullstilles over kartet (v9.0.29, `lib/sideZoom.js`).** Nettleserens
knipe-zoom er lov i paneler, men kartflata er `touch-none` og kan ikke knipes ut
igjen. MapView nullstiller når chatten eller et ark lukkes, og ved berøring av
kartflata. Grepet er å ENDRE `initial-scale` et øyeblikk; `maximum-scale` alene
er målt virkningsløst i Chromium.

**Turrutebasen leses fra bakte fliser (v9.0.31–32).** `scripts/bygg-turruter.mjs` →
`public/data/turruter/` (`lib/turrutePakke.js`), månedlig i `bygg-turruter.yml`.
WFS-en har et tak per svar, så et utsnitt som når det deles i fire.
`fetchTurruteFliser` svarer `null` når flisene ikke kan svare (manifest mangler,
en flis feilet) — BARE da spørres WFS-en, med `TURRUTE_BUDSJETT_MS`. En tom
liste er «ingen ruter her» og skal ikke utløse WFS. Headless bruker fortsatt WFS.

**Utvidelses-fliser uten kart ryddes (v9.0.24, `foreldreloseFliser`).** En flis
har ingen peker til kartet sitt; tilhørigheten er gitteret. Slettes kartet,
ble flisene liggende, og et nytt kart fra samme søketreff (samme senter, samme
gitter) fikk det gamle arket rundt seg. Ryddingen kjøres etter sletting og før
et nytt bygg i «Mine kart» og utsnitts-velgeren — aldri mens et kart på
gitteret finnes.

**Mjukt relieff er WebP i 15 m per piksel (v9.0.23, `relieffBitmapStorrelse`).**
Relieffet ligger i ALFA, som lerretets WebP koder tapsfritt — kvalitetstallet
gjør ingen forskjell, så størrelsen styres av oppløsningen. JPEG XL er målt og
lagt bort: Chromium viser det, men `canvas.toDataURL` kan ikke lage det.

**Et HULL i arket har fliser på alle fire sider (v9.0.21, `findGridGaps`).**
Kravet var én akse, og et kant-hakk i et ark bygd bit for bit ble meldt som
«hull etter en avbrutt utvidelse» ved hver åpning. Avbrutte utvidelser fanges
av bokføringen (`ventendeFliser`).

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

## Kartflata: virtualisert SVG (beta i v9.0.64, appens eneste fra v10.0.0)

Bare det som ligger i utsnittet står i DOM-en. **Kartflata er en modul,
`src/lib/kartflate/`:** `virtuellArk.js` er indeksen (ren, testet — arket
indekseres i et R-tre, og et blad settes inn igjen på sin OPPRINNELIGE
søskenplass, fordi dokumentrekkefølgen er tegnerekkefølgen), `kamera.js`
gestene (pekerhendelser), `flis.js` flis-byggeren, `relieff.js` relieffet,
`eksport.js` utpakkingen for alt som kloner arket, og `kartflate.js` inngangen:
`apneKartflate({ flate, lag, svg, id })` gir fliser inn og ut, lag, tema,
hendelser (`endring`, `ro`, `trykk`, `montert`), omregning mellom skjerm og kart
og `overlegg(navn)` å tegne i. Modulen rører ingenting utenfor de to elementene
den får (en test holder `document` ute), og mappa er ute av røyk-kartets
cache-nøkkel, som `tour3d`. Vue-siden er `useKartflate.js` (kameraet som refer)
og `useArkFliser.js` (naboflisene).
**Historikken står i `docs/PLAN_V10.md`:** betaen (`/lende/beta/`, v9.0.64) ble
appens kartflate i åtte steg, bak en bryter fra v9.0.69, og byttet er v10.0.0.
`beta/` er slettet og `/beta` sender til forsiden. De sju composablene den
avløste (`usePinchZoom`, `usePanGrenser`, `useGestPerf`, `useNavnLod`,
`useViewportCull`, `useReliefRender`, `useGhostTiles`) er slettet; eldre
avsnitt i denne fila som navngir dem beskriver begrunnelser, ikke filer.
**Autofliser som supplement til pilene kom i v10.1.0** — se «Autofliser» nederst.
**Lab-målingene er tatt i v10.0.3** (`npm run probe:autofliser`, tabellen i
planen): en flis i indeksen koster 11–22 MB minne og 4,5–6 MB lagring. Det som
utløser et bygg telles i felt (`lib/autoflisMaaling.js`, Utvikler-fana): les
tallene der før regelen får bygge noe.
**Porten er `npm run royk:kartflate`** (`scripts/royk-kartflate.mjs`, i
`royktest.yml`): ni fliser i appen med ekte berøring (CDP), og den måler noder
i DOM-en og skrivinger per bilde — ikke millisekunder, som er en påstand om
runnerens fart. Den leser kartflata gjennom et håndtak på elementet:
`document.querySelector('[data-kartflate]').kartflate` (satt i
`useKartflate.monter`, bare til diagnose og test).
Fem ting er målt og lette å «rydde» bort:
1. **`will-change: transform` slippes i ett bilde når zoomen er under 1/1,5 av
   der gesten startet** (`#ankre` i kamera). Chrome låser lagets
   raster-oppløsning ved gest-start, så en zoom UT rasteriserer hvert nytt
   utsnitt i den gamle, høye oppløsningen: 4,4 s blokkert i to zoom-ut, mot
   0,4 s med omankring.
2. **Under en gest monteres alt i ETT kall; i ro porsjoneres det** (`maksInn`).
   Hvert bilde med en DOM-endring koster en maling over alt som står montert,
   så mange små porsjoner under en panorering var dyrere enn få store.
3. **Et vridd utsnitt prøves som et VRIDD rektangel** (`innenfor`), ikke som
   den akse-rette boksen rundt det, som er opptil 2,3 ganger skjermen.
4. **Navnenes motrotasjon har et budsjett på tida mellom bildene**, ikke på
   skrivingen: det som koster er layout og maling etterpå.
5. **Knipet regnes én gang per bilde og følger appens regler (v9.0.66,
   `#knipSteg`).** Pekerhendelser kommer én finger om gangen, så vridningen
   måles mellom bilder: under 1,5° kastes. En samlet
   terskel (11,5°) lot et vanlig knip vri arket 6°. Fingeren som blir igjen
   etter et knip flytter ikke kartet. Grensene gjelder skjermens MIDTPUNKT med
   en halv flis slakk, og zoom-gulvet er `gulv`: en grense på flatas kanter
   dyttet kartet fra fingrene og lot en vridning endre zoomen.
6. **Utsnittet er samme bilde som hele arket, og porten måler det.**
   `royk:kartflate` tar et skjermbilde med bare utsnittet montert og ett mens
   hele arket holdes (`medHeleArketAsync`), og krever under 0,1 % ulike piksler.
   Fire ting bar pariteten mot den gamle flata (målt til 0,02 % i v9.0.68, da
   begge fantes) og må stå: relieffet (`relieff.js`, bånd-workeren og
   `relieffBlanding`), tema-byttet i to bilder, hvilevinkelen `kamera.nord`
   (arket hviler i SANN nord, ~1,2° på Vardåsen — nåla og N-tasten måler mot
   den), og navnebudsjettet fra `lib/navneLod.js`. Budsjettet gjelder navnene I
   BILDET; margen velges for seg, bak dem.
7. **Oversikten monterer ikke det som er for smått til å ses** (`minst` i
   `VirtueltArk.oppdater`, under `OVERSIKT_S` = 0,5): punktsymboler under 8 px
   og streker og flater kortere enn 0,75 px. Grunnen er målt med sporing i
   Chromium: hvert bilde der kartlaget flytter seg kjører et fullt
   `PaintArtifactCompositor::Update`, og kostnaden følger antall monterte
   elementer — særlig de med `transform`, og hvert symbol er to. `will-change`,
   `contain`, `isolation` og `translateZ` er prøvd og endrer ingenting; det
   eneste som hjelper er å montere mindre. Ni fliser i oversikt: 35 700 → 14 500
   noder, og 0,09 % av pikslene endret.

**KARTFLATA I APPEN (v9.0.69 bak en bryter, eneste flate fra v10.0.0).**
Ti ting er lette å «rydde» bort:
1. **Composablene rundt kjører mot den virtualiserte rota.**
   `svgHostRef.value.querySelector('svg')` er kartflatas `svg.ark.isom-map`;
   flisene er nestede `svg.isom-map` under den, og overleggene (`#user-layer`,
   kulturminne-lagene) ligger på rota som før. Det som trenger HELE arket leser
   lesedokumentet (`flate.lesedok`, den parsede kartfila) — søkeindeksen og
   første stjernemerke gjør det.
2. **`useKartflate` speiler kameraet i refer** (`scale`, `translateX`,
   `translateY`, `rotation` …), og en skriving til dem flytter det. Resten av
   MapView leser de refene og vet ikke at flata er virtualisert.
3. **Kameraet fanger pekeren, så `click` når aldri kartlaget.** Kartflata
   melder `trykk`, og MapView sender et syntetisk `click` til elementet under
   fingeren. Trykk som starter på en KNAPP oppå kartet (lende-pilene,
   innsjø-knappene) tar kameraet ikke.
4. **Et blad som ikke står i bildet, står ikke i DOM-en.** Det som pynter
   bakte elementer må høre på `montert` (stjerneringen gjør det) eller lese
   lesedokumentet. `useSymbolRenderers` hopper over alt inne i en flis
   (`iFlis`): kartflata reiser navnene selv.
5. **I røyktesten videresendes syntetiske `TouchEvent`-er som
   pekerhendelser**, og ett hjul-hakk er 64 (kartflata zoomer med utslaget).
   **En sjekk som måler navnevalget stiller utsnittet selv**
   (`stillUtsnitt(page, zoom)`): valget i oversikten har budsjett og hysterese,
   så svaret følger hvor forrige sjekk forlot kartet — og rundgangen i
   `--del=N/M` flytter rekkefølgen hver gang lista endres.
6. **Det som viker for snarvei-raden uten å være navn** (høydetall på navnløse
   topper, skilt, parkering, holdeplass, småbygg helt under) er `viker` på
   bladet i `virtuellArk.js` og `dekket` i `oppdater`. Tallet på en topp
   skjules med klasse; resten tas ut av DOM-en.
7. **Motrotasjonens budsjett måler BILDET som maler skrivingen**
   (`maalBildet`), ikke tida mellom to skrivinger — den følger fingerens fart,
   og en langsom vridning slo da live-modus av. Uten GPU sprekker budsjettet
   på et ekte ark, og røyk-sjekken godtar begge utfall.
8. **Terreng-først bytter aktiv flis** (`flate.monter(…, { bytt })` →
   `kf.byttArk`), og kameraet står. En naboflis som bygges om beholder id og
   plass, så `useArkFliser` sammenlikner `flisVersjon` (plass, størrelse,
   `utenOsm`) — ellers blir N50-arket stående når OSM-arket er lagret.
   `npm run royk:n50ark` bygger gjennom appen.
9. **Det som spør om HELE arket, spør ikke DOM-en (v9.0.71).** To veier:
   lesedokumentet (`flate.lesedok`, kartfila for aktiv flis — `heltArk()` i
   MapView, `lesSvg` til `useKartSok` og `useHeritageLayers`), eller
   `medAlleSpokelserFestet(fn)` / `…Async(fn)`, som er
   `kf.medHeleArket` / `kf.medHeleArketAsync`. Den synkrone tar alt ut igjen
   i det `fn` returnerer; en `fn` som venter (3D-lagene venter på en import)
   MÅ gjennom den asynkrone, som holder arket til løftet er avgjort. Begge
   monterer også avslåtte lag og navn, skjult med `display:none`
   (`helt` i `VirtuellArk.oppdater`, ryddet av `slippHelt`), så en leser ser
   hele arket slik kartfila har det. Naboflisene er `svg[data-nabo]` rett
   under rota (`lesSpokelsesNavn`), og `nestedSvgOffset` trekker flisas
   `viewBox`-start fra `x`/`y`: flisene blør et halvt meter ut over cellen.
10. **Det som KLONER arket, pakker det ut først (v9.0.72).** Eksporten og
   3D-teksturen tar klonen inne i `kf.medHeleArket(fn, { grader })` (hooken
   `heltArk` i `useKartEksport`, som er PÅKREVD), som monterer alt og reiser navnene mot
   vinkelen fila får. `pakkUtArk` (`lib/kartflate/eksport.js`) gjør klonen til
   kartfilas form: aktiv flis pakket ut på rota og klippet mot arket
   (`klippTilArket`), naboene løftet ut med de delte `<defs>`, og `xmlns` satt
   på rota — serialisert fra et HTML-dokument har den det ikke, og da er fila
   ikke en SVG. `data-areal` og `--bg` står på FLISA, ikke på rota
   (`levendeArk`). `monterAlt` melder `montert`, så stjerneringene tegnes også
   på det som aldri har stått i bildet.

## Bare flisene nær utsnittet står i indeksen (v10.0.4)

`ghostRects` er HELE arket; i kartflatas indeks står bare flisene nær utsnittet
(`lib/arkRekkevidde.js`, ren: inn innen 0,25 flisbredder, ut over 0,75).
`useArkFliser` følger kameraet (`ro`, og hvert 300 ms under en gest — da bare
inn). En flis i indeksen er 11–22 MB; et byark på 16 fliser gikk fra 604 til
355 MB. Fire ting er lette å «rydde» bort:
1. **Grensene kommer fra modellen** (`kf.settPlasser`), ikke fra flisene som
   står inne — ellers kan man ikke panorere til en flis som er tatt ut.
2. **Det som trenger alle flisene, holder arket** (`holdHeleArket()` gir en
   slipp-funksjon). MapView holder mens Stifinneren velger eller viser ruter
   og mens 3D er åpen; eksporten og `medAlleSpokelserFestetAsync` holder selv.
   Den SYNKRONE `medAlleSpokelserFestet` ser bare flisene som står inne.
3. **Stifinnerens graf er nøklet på antall fliser i indeksen** (`arkNokkel`),
   og ruta regnes på nytt når holdet har hentet inn flere.
4. **Søket leser navn i fliser som ikke står inne**: `alleArkNavn` parser dem
   én gang, leser navnene og kaster flisa.
`autoBygd` (ikke `isAuto`, som pil-bygde fliser også har) merker fliser ingen
har bestilt; `velgAutoRydding` sletter dem per ark nær taket. Autobygget
(v10.1.0, under) setter merket.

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

## Modus-panelene har ETT nøytralt materiale (v10.0.2)

Måling, rutevalg, «Følger rute», nærhetsvarsel, søketreff og
stedsmerke-indikatoren bruker `.modus-panel` i `MapModeChips.vue`
(`--color-overlay` 92 %, `text-ink`, kant og uskarphet — info-chipenes flate).
De var gule, rosa, blå og grå, og eieren meldte fargene som forstyrrende. I 3D
har nålefilteret (`Tour3dPinPanel`) og kryss-boksen Info-pillas
`bg-black/72`–`/75`. To ting er lette å «rydde» bort:
1. **Fargen bæres av INNHOLDET**: ruteprikken, primærknappen
   (`bg-aksent-600 text-on-aksent`) og haken i nålefilteret. Sekundær tekst er
   `text-ink-2`/`-3` og varsler `text-orange-300` (remappet i lyst tema) — ikke
   `text-aksent-100` o.l., som var valgt for fargede flater.
2. **Panelene har ikke `on-aksent`/`on-accent`.** De klassene låser blekket til
   en farget flate og ville gitt mørk tekst på mørk flate.

## 404-siden (v9.0.65)

Oppsamlingsruta `/:sti(.*)*` står SIST i `router.js` og er EAGER: GitHub Pages
svarer med en kopi av `index.html` på hver ukjent adresse, så uten den starter
appen og tegner en tom side — og som lazy chunk ville den gjort det samme uten
nett. `IkkeFunnetView.vue` har logoen som redigerbare bezier-kurver;
modellen er `lib/logoKurver.js` (ren). To ting er lette å «rydde» bort:
1. **Treffet regnes på SVG-en, ikke på hvert merke** (`naermeste`, 26 px, med
   vekt til hendlene): ankrene står 24 px fra hverandre på en telefon, så
   44 px trefflater ville ligget oppå hverandre.
2. **Kurvene er en egen tabell, og en test leser `public/icon.svg`** og krever
   at de er like. Endres ikonet, feiler testen.

## Strek-kompensasjon ved dyp zoom (v8.0.35)

Strekbredder er mm i et rom av bakke-meter og vokser derfor med zoomen. Over
`STREK_KNEKK_PX_PER_M` (`lib/zoomKomp.js`, ren) ganges en faktor inn i
`--stroke-scale`, så streken bare følger en fjerdedel av zoomen. To ting er
lette å «rydde» bort: (1) faktoren skrives når zoomen har SATT seg (debounce i
MapView), aldri per frame — variabelen står på SVG-rota og en skriving
rasteriserer hele arket. (2) Brukerens egen verdi står i `--strek-bruker`, og
alt som KLONER arket (eksport, 3D-tekstur) kaller `nullstillZoomKomp` — ellers
arver fila hvor langt inn man sto zoomet.

**HOVEDKARTETS TEKST ER KOMPENSERT FRA v9.0.0** (`tekstZoomKomp`). Skriften er
også mm i bakke-meter: et stedsnavn på 5,8 mm var 88 px ved 4 px per meter og
dekket det det navnga. Fire ting skiller teksten fra streken:
1. **Knekket måles i skjerm-px per SKRIFT-mm** (`TEKST_KNEKK_PX_PER_MM` = 3,4),
   ikke per meter — skriften er alt skalert med arkbredden (`labelScale`,
   1–3×), så et 8 km-ark når knekket på halve zoomen av et 4 km-ark. Knekket er
   der skriften er blitt LESBAR, ikke der zoomen er dyp.
2. **Veksten er 0,15 og ikke 0.** Høydetallene er 8 px i knekket og må få bli
   større når man zoomer inn mot dem; de store navnene blir likevel aldri mer
   enn ~1,5× knekk-størrelsen.
3. **Navnevalget kjøres på nytt når faktoren flytter seg** — samme vei som
   tekst-slideren (`kf.settTekstSkala`). Skrives når zoomen har satt seg,
   sammen med streken.
4. **Gloria er bakt i mm og følger IKKE `--label-scale`.** Kompensert skrift
   får den som fast skjermbredde: klassen `navn-komp` på SVG-rota +
   `--navn-glorie`, med regelen i MapViews globale stilark (ikke i arkets, så
   eksporten er urørt). Brukerens egen tekstskala står i `--tekst-bruker`, og
   `nullstillZoomKomp` rydder alle tre for alt som kloner arket.
**IKKE kompensert:** `dy`/`dx`-forskyvningene mellom stablede etiketter (toppnavn
og høyde, vann-navn og vann-tall) er mm-attributter og står fast, så paret
glir litt fra hverandre ved dyp zoom.

## Zoom-trappet detalj-LOD

`.zoomed-in`/`.zoom-near`-klasser settes av kartflata på hver flis (`trinn` i
`lib/kartflate/kartflate.js`); symbolizer-CSS gater lag mot disse VED BYGGING,
og `virtuellArk.js` leser de samme reglene ut av arkets stilark for å la være
å montere det et trinn skjuler. Terskler + navnebudsjett er
RUNTIME (`src/lib/useLodTuning.js`, Utvikler-fanen, localStorage). Å flytte
et lag mellom trinn krever kode-endring + nybygd kart.

## Kjente issues

- WFS-kilder (Sjøkart/N50) leverer ikke alltid i nettleser (CORS) — graceful
  fallback finnes; CI har full nettverkstilgang.
- Diagnose-modus i drawer («Visning») farger polygoner etter kilde.

## Avhengigheter og vedlikehold

**`npm run vedlikehold` er inngangen.** Den kjører `npm audit` + `npm outdated` i
alle fire katalogene og sorterer etter FLATE, ikke alvorsgrad: nettleser-bunten
først, så det som er deployet, så dev-bare. Grunnen er at et `npm audit` fra rota
svarer på et annet spørsmål enn du tror — rot-treet er appen og verktøykjeden,
mens de tre Workerne har hver sin `package.json` som deployes for seg og kan ha
andre versjoner av samme pakke. I august 2026 sto `@modelcontextprotocol/sdk` på
1.29 i rot (dev-bare, uten betydning) og på 1.23 nestet inne i `agents` i den
DEPLOYEDE MCP-Workeren. En «high» i wrangler er dev-bare; en «moderate» i noe
brukerne laster ned er ikke.

**Rapporten har et tredje steg som stiller et ANNET spørsmål (v6.5.38).** Audit
og outdated spør «er denne katalogen i orden?»; versjonsdriften nederst spør
«svarer de fire katalogene likt om samme pakke?». Det siste kan Dependabot per
konstruksjon ikke svare på — den ser hver katalog for seg, og det var nettopp
slik `@modelcontextprotocol/sdk`-avviket over fikk stå. Regelen bor i
`scripts/versjonsdrift.mjs` (ren, enhetstestet, ingen fs og ingen nett).
**Deklarert og låst sammenliknes ALDRI mot hverandre:** `^4.0.0` og `4.125.3` er
ikke et avvik, de er to ulike spørsmål, og en katalog uten lockfile bidrar bare
til den deklarerte lista. Navnet leses etter SISTE `node_modules/` i stien, så
den nestede kopien er nettopp den som telles.

**Rot-lockfila hadde TRETTEN noder med feil `version`-felt — rettet i v7.7.8,
og oppskriften som sto her ville gjort skade.** Notatet sa «fem noder» og «`rm
package-lock.json && npm install`». Begge deler var feil, og det andre er
verdt å kjenne. Nodene var tretten (`ajv-formats`, `canvg`, `domelementtype`,
`eventsource`, `geotiff`, `html-escaper`, `lerc`, `mime-types`, `nth-check`,
`quickselect`, `raw-body`, `robust-predicates`, `shebang-regex`) — alle med
appens egen versjon fra den gang (`3.0.17`) i stedet for pakkas, fra en global
søk-og-erstatt under en versjons-bump. Fellesnevneren er at pakkas ekte
versjon begynner på `3.0.`, så erstatningen traff akkurat dem.

**`rm package-lock.json && npm install` FIKSER IKKE NOE, og den koster.** npm
skriver en SKJULT lockfile, `node_modules/.package-lock.json`, som bar
nøyaktig samme korrupsjon — og med den på plass tar npm en snarvei forbi hele
registeroppslaget («up to date in 618ms»). Den nye fila fikk derfor de gale
tallene tilbake OG mistet 52 noder: hver plattform-spesifikke valgfrie binær
(`@napi-rs/canvas-darwin-arm64`, `@rolldown/binding-win32-x64-msvc`,
`lightningcss-*`, `fsevents`, …). En lockfile bakt slik på en Linux-runner er
en lockfile som ikke installerer på eierens egen maskin. Og `rm -rf
node_modules` i tillegg er ingen utvei herfra: npm 10.9.7 kræsjer på et ferskt
oppslag (`Cannot read properties of null (reading 'edgesOut')` i arborists
peer-sett, rundt `vitest`).

**Rettingen var KIRURGISK, og det er den formen en slik feil skal ha.** Feltet
ble satt fra pakkas egen `package.json` på disk, med versjonen i
`resolved`-URL-en som kryssjekk — enighet krevd før noe ble skrevet.
`JSON.parse` → `JSON.stringify(…, null, 2)` er byte-identisk round-trip på
npms format, så diffen ble nøyaktig 13 linjer og ingenting annet. `npm ci`
etterpå gjenskaper treet uendret og skriver den skjulte fila på nytt med
riktige tall.

Feilen var aldri i installasjonen — npm installerer fra `resolved` +
`integrity` — men `audit`, `outdated` og dedupe leser `version`, og feltet var
trolig kilden til de sporadiske 400-ene («Invalid package tree») fra
audit-endepunktet.

**Dependabot-PR-er tas inn SELV, ikke merget rått (v5.22.4).** To grunner, og
begge er konkrete: (1) roboten bumper ikke appens egen versjon, og uten en ny
`CACHE_VERSION` i `public/sw.js` sitter mobil-klienten på gamle assets etter en
vite/vue-bump; (2) den re-serialiserer `package.json` og escaper æ/ø/å til
`\u00f8`. Framgangsmåten som virker: ny gren fra fersk master, `npm install
<pakke>@<versjon>` for det robotens gren foreslår, versjons-bump, og lukk
Dependabot-PR-ene som «superseded». Da ser roboten kravet som oppfylt.

**Dependabot** (`.github/dependabot.yml`) kjører ukentlig over de fire
katalogene + GitHub Actions. Patch og minor er GRUPPERT til én PR per katalog;
major står alene, fordi det er de som trenger en ekte gjennomgang. Merk semver-
fella for `0.x`-pakker: der er MINOR-feltet det brytende. `agents` 0.2 → 0.21 er
et API-brudd, og `vedlikehold.mjs` har en egen `erBrytende()` nettopp fordi en
naiv major-sammenlikning leste begge som «0» og la det i samle-PR-en med fontene.

**CI har to steg, og de er ulike med vilje:**
`npm run vedlikehold` rapporterer og feiler ALDRI — samme prinsipp som
tredjeparts-røyktestene i `deploy-proxy.yml`; en PR om skyene skal ikke blokkeres
av at wrangler fikk en rådgivning i natt, og en gate som feiler på ting utenfor
PR-ens kontroll blir skrudd av innen en måned. `npm audit --omit=dev
--audit-level=high` feiler DERIMOT: det er kode vi sender til nettleseren.
`--omit=dev` er hele skillet — merk at det slipper gjennom `postcss`/`nanoid`,
som npm regner som runtime via `@vue/compiler-sfc` selv om de bare kjører i
bygget.

**`npm audit fix` uten `--force` er trygt i rot-treet, men les diffen i Workerne.**
Der foreslo den `miniflare` 5.x-**alpha** og fjerning av
`@cloudflare/workers-types` for å lukke to dev-bare funn. Sjekk hva som faktisk
flyttet seg før du commiter — og kjør `npm run boot:workers`, som er den eneste
gaten som faktisk starter dem.

## Deploy

- GitHub Pages: https://gitjanerik.github.io/lende/ — `base: '/lende/'`.
- **Push til master = deploy.** `.github/workflows/build-vardasen-map.yml`
  bygger Vardåsen-demokartet fra ekte Kartverket WCS, kjører `npm run build`
  og pusher `dist/` til `gh-pages` via git worktree. Ikke deploy manuelt.
- `build-redlist.yml` regenererer `public/data/redlist-no.json` fra GBIF ved
  endring i script/CSV.
- **Proxy-Worker** (`cloudflare/proxy/`, deployes som `lende-proxy`): én
  frittstående Cloudflare Worker med tre ruter, valgt på path.
  `/api/v1/Stations|Observations` → NVE HydAPI, med nøkkelen som Cloudflare-secret
  (`NVE_HYDAPI_KEY`) — aldri i bundelen. `/brukerminner/*` → Kulturminnesøk
  (`api.ra.no`), som ikke trenger nøkkel men gikk hit for CORS + døgn-cache etter
  at klient-side-hentingen feilet (v4.8.7). Alt annet gir 404 — ingen åpen proxy.
  `/vaer/locationforecast/2.0/compact` → MET Norway (`api.met.no`), som heller
  ikke trenger nøkkel — men som KREVER en identifiserende `User-Agent`, og
  `User-Agent` er en forbudt header i nettleserens `fetch()`. Et direkte
  klient-kall kan derfor ikke oppfylle METs vilkår uansett hvor snill CORS-en
  deres er; det er hele grunnen til at værvarselet går gjennom Workeren og ikke
  rett fra appen. Ruta runder `lat`/`lon` til METs maks 4 desimaler og cacher i
  inntil 30 min. **`api.met.no` er blokkert fra utviklings-sandkassene**, så ruta
  kan bare prøves i CI — røyktesten i `deploy-proxy.yml` er den eneste som ser
  en 403 fra MET, og en 403 betyr nesten alltid vår egen `User-Agent`.
  Klientene peker hit via standard-URL i `nveHydApi.js`, `kulturminneFetcher.js`
  og `vaerFetcher.js` (overstyrbare med `VITE_NVE_HYDAPI_URL` /
  `VITE_KULTURMINNE_URL` / `VITE_MET_URL`).
  Deployes separat fra GitHub Pages; se `cloudflare/proxy/README.md`.
  Het `lende-nve-proxy` fram til v4.8.7 — eldre CHANGELOG-poster bruker det navnet.

## Konvensjoner

- **Norsk UI-tekst (bokmål)** med ekte æ/ø/å.
- Tailwind CSS 4 (`@import "tailwindcss"`, ingen config-fil).
- Tester ligger ved siden av kildekoden (`*.test.js`).
- `polygon-clipping` er eneste 3.-parts geometri-bibliotek.

## Versjonshåndtering — PR-per-endring, alltid bump

1. Hver endring brukeren skal teste → **ny PR fra fresh `origin/master`**.
2. Hver PR → bump versjon i fire filer som må matche:
   - `package.json` (`"version"`)
   - `package-lock.json` (`"version"` to steder) — ellers re-synker
     `npm install` den ved neste sesjon og lager en evig 2-linjers diff
   - `src/version.js` (`APP_VERSION`)
   - `public/sw.js` (`CACHE_VERSION`) — kritisk for at mobil-klienten henter
     ferske assets etter deploy
3. **Hver versjons-bump → ny post øverst i `CHANGELOG.md`.** Format:
   `## <YYYY-MM-DD> — v<versjon>: <kort tittel>`, ett forklarende avsnitt
   (bokmål), så `---`. Håndheves av `.claude/hooks/pre-commit-changelog.sh`.
4. Patch-bump (1.0.x) som default; brukeren sier fra ved minor/major.
5. Aldri gjenbruk en branch som allerede er merget.
6. **ÉN COMMIT OG ÉN PR PER LEVERANSE — minst mulig fuzz.** Regelen her sa en
   periode det motsatte («flere commits per PR»), og eieren strøk den: det er
   PR-en som er lese-enheten, og en oppdeling i fem commits gir fem ting å bla
   gjennom uten at noen av dem kan slippes ut for seg. Samle endringen i én
   commit, med versjons-bump og CHANGELOG i den samme. Flere commits er greit
   når en PR faktisk bærer to uavhengige ting som må kunne reverteres hver for
   seg — men da er spørsmålet først om det egentlig er to PR-er.

## Levende terreng i 3D (v10.2.0)

Terrenget lyssettes i shaderen, ikke i teksturen (`lib/tour3d/terrengLys.js`).
Dagteksturen er rene kartfarger; normaler og slagskygge regnes av DEM-et
(`solskygge.js`, ren), og vann, skog og hus leses av kartets egne lag tegnet i
tre rene farger (`terrengMaske.js`). Seks ting er lette å «rydde» bort:
1. **`levende` er av i innsjø-volumet** (`terrengDem` i options). Det toner
   meshens vertekser og bruker det bakte relieffet, som før.
2. **Natta og reserve-teksturen er alt skyggelagt** (`uLysPaa` = 0). Lyses de
   en gang til, blir de svarte.
3. **Masken måler hver kanal MOT de to andre.** Papiret er hvitt, og hvitt er
   ikke vann, skog og hus på en gang.
4. **Masken, trærne og husene bygges ETTER første bilde** (`byggModell`), i en
   egen SVG-dekoding. Uten dem er terrenget helt brukbart.
5. **Kurvene i dagvisningen regnes i shaderen** (`uKurver`), og står derfor på
   fra start. `contourLines.js` brukes bare av innsjø-volumet.
6. **Kartet reiser seg ved åpning** (`reis`, `REIS_S`): `scale.y` på terrenget og
   det som står på det. Bare i dagslys, ikke for turer, og ikke med redusert
   bevegelse.

## Høydelinja (v10.2.0)

Flisa «Høydelinje» i punkt-arket tegner alt på samme høyde
(`lib/hoydelinje.js`, ren; `useHoydelinje.js`). Den regnes av DEM-et i hver flis
som står i indeksen, på et grovt rutenett, så den følger skyven. Strekbredden
settes i meter av zoomen når kartet er i ro: `vector-effect` ser ikke kamera-
transformen, som ligger på HTML-laget.

**Skriften har også et GULV (`TEKST_GULV_PX_PER_MM`):** i oversikten løftes den
til lesbar størrelse, og navnevalget regner med samme faktor og slipper fram
færre navn.

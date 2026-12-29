# Vann, sjø, innsjødybde, skog, myr og isbre

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).
Sier to avsnitt hver sin ting, gjelder det med høyest versjonsnummer.

## vann/sjø-stack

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

## arealdekke: N50 bærer det den blir bedt om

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

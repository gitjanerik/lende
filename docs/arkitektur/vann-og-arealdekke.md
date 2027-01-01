# Vann, sjø, innsjødybde, skog, myr og isbre

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).

## Hovedregelen for alle kilder

- **En kilde er autoritativ for det den leverer, og ikke noe mer.** Undertrykking styres
  av kildens faktiske innhold, aldri av at den svarte.

## Vann: lagene og sammenslåingen

- **Bakgrunnen er land; vann males oppå.** Rekkefølge: DEM-sjø (`seaFromDem.js`) →
  Sjøkart Dybdeareal (307) → NVE-innsjøer → N50-elveflater → OSM-vann.
  `marineTopology.js` lager én sjø-geometri, og 307 klippes mot den.
- **Uten brukbart DEM kommer sjøen fra OSM-kystlinja** (`kystlinjeSjo.js`,
  `meta.sjoKilde: 'kystlinje'`). `natural=coastline` har land til venstre, så flata lukkes
  med klokka langs kartkanten. En løs ende inne i kartet gir null: ingen sjø er bedre
  enn en halv. Med ekte DEM kjøres ingenting av dette.
- **Sammenslåingen bor i `vannMerge.js`, delt av app og headless.** Ikke lag en egen
  variant i headless: en slik kastet bekker og elver fra MCP-kart uten at noen gate så det.
- **Flaggene avledes av innhold** (`vannKildeFlagg`: `harSjo`, `harInnsjo`, `harBekk`,
  `harElveflate`). Kommer det en kilde med bekker, skal `harBekk` bli sann av seg selv.
- **`fetchN50Water` er tross navnet NVE Innsjødatabasen: bare innsjøer.** Den spørres én
  gang; `fetchNveLakePolygons` (identify) mister øy-hull og er bare reserve når svaret er tomt.
- **OSM-flater viker per flate, der kilden dekker dem.** Elveflater testes mot
  `n50ElvRings` og innsjøer mot `n50WaterRings`. Slå ikke listene sammen: da dreper en
  elv innsjøen ved sitt eget utløp.
- **Bekke- og elvelinjene fra OSM beholdes.** N50 har ikke de smale løpene som flate.
- **Multipolygon-relations må ring-sys med `assembleRelationRings`** (`mapBuilder.js`),
  ellers kommer det kiler over kartet.
- **DEM-sjø mot ferskvann forhåndssjekkes på boks-areal** (`mostlyFreshwater`). Uten den
  klippes fjorden mot hver innsjø (5,8 s i Sandvika).

## N50-elveflatene

- **De ligger i sin egen katalog, `public/data/n50-vann/`** (`fetchN50Vann` i
  `n50ArealFetcher.js`), men deler flis-format med arealdekket.
- **Elementene må ha `_source: 'n50'`, `water=river`, og hull som relation.** Uten
  `water=river` blir Glomma «Innsjø uten navn» i søk og chat.
- **De må ikke gå gjennom `n50ArealTilElementer`.** Taggen `lende:n50areal` får
  `arealMerge` til å lese elva som arealdekke.
- **Innsjøene bakes ikke, selv om formatet har plass.** Elv alene er 3,9 MB, med innsjøer
  35,6 MB, og NVE er alt den samme geometrien (IoU 0,92–0,97). Se `docs/VANN_VURDERING.md`.

## Høyden på vannet

- **Punkt-arket spør NVE først, og utleder ellers** (`vannflateHoyde.js`): tallet kartet
  viser i vannet, så høydemodellen i punktet, så bakken halvannen celle utenfor strandlinja
  (nederste tidel). NVE har ikke vann under 2,5 dekar. Utledet høyde står med «ca.».
- **Navnløse tjern deler én path**, så ringen rundt punktet må finnes før noe leses av den.

## Innsjødybden

- **Maksdypet er bakt, ikke hentet.** `innsjoDybde.js` slår opp `vatnlnr` i den genererte
  `innsjoDybderData.js` (678 innsjøer) og gir detalj-laget `innsjodybde`.
- **`vatnlnr` må stå i `OUT_FIELDS` i `n50Fetcher.js`**, ellers forsvinner etikettene
  uten feilmelding.
- **Dybdekurvene er én fil per innsjø i `public/data/innsjo-dybde/`** (518 innsjøer,
  16 MB; `innsjoKurver.js`). Fjerde kolonne i tabellen sier hvem som har en.

## Arealdekke: baken

- **Myr, skog og isbre er N50 bakt til fliser** (`scripts/bygg-n50-areal.mjs` →
  `public/data/n50-areal/`), fordi OSM er tynt i norsk utmark. `arealMerge.js` lar hver
  type fortrenge bare sin egen OSM-type.
- **Areal og vann kan ikke bakes i samme kjøring** (`VANN_TYPER`; scriptet kaster).
  Manifestet er cache-nøkkelen, så en felles katalog ville sendt alle ut i 117 MB ny
  nedlasting.
- **`manifestLover` i `n50ArealFetcher.js` må være nøklet på `basePath`.** Ellers får den
  ene katalogen den andres flisliste, og det ser ut som manglende data.
- **Baken bærer bare det den blir bedt om.** Standard er `myr,skog,isbre`. En ny type må
  også inn i workflowens `typer`-beskrivelse; skogen manglet en gang bare av den grunn.
- **Toleranse og minsteareal er per type** (`--toleranse myr=4,skog=8`). La myrens tall
  (4 m / 2 500 m²) stå: en endring skriver alle flisene på nytt for noe ingen ser.
  Kjør `--mal` først; den måler uten å skrive.
- **`TYPER` i `n50ArealPakke.js` kan utvides bakerst, aldri omordnes.** Rekkefølgen er
  kodingen. En ukjent type droppes; falt den tilbake på myr, ble breer til myr.
- **`ÅpentOmråde` bakes ikke.** Åpent er standardtilstanden, og 112 020 flater ville bare
  malt bakgrunnen på nytt.

## Skoghøyde og skogtoner

- **Kilden er Kartverkets overflatemodell minus terrenget** (`scripts/bygg-skoghoyde.mjs`,
  workflow «Bygg skoghøyde» → `public/data/skoghoyde/`), bare der N50 har skog. Tallet er
  snitthøyden i 40 m ruter med lysninger regnet med, så høy og tett skog skiller seg fra
  både lav og åpen.
- **Høyder og ikke ferdige toner**, så grensene mellom tonene kan endres uten ny bake.
- **Prøvetatt hver tiende meter.** Mot 2,5 m bytter 8 % av rutene tone, uten skjevhet; ved
  20 m er det 20 %. Tonene fra flisene er knapt til å skille fra prøven i full oppløsning.
- **Hele fastlandet er bakt** (januar 2027): 128 000 km² skog, 1 056 fliser, 44 MB, rundt en
  time. Største flis er 117 kB, og et kart trenger én til fire. Under 0,1 % av skogen mangler
  måling, nesten alt helt øst i Finnmark (43 km²), og der står dagens grønnfarge.
- **Nordland, Troms og Finnmark hentes fra sone 33-modellen** i de samme koordinatene
  (`SONE33`). Sone 32-modellen stopper i Trøndelag.
- **Nær 0 m skog i nord er ekte.** Ved Tana er en tredel av rutene under 5 cm, fordi
  fjellbjørka er lav og glissen. I Finnmark er 90 % av skogen under 2,5 m.
- **Terreng uten overflatemodell er «ikke målt»** (`UMULIG_M`). Langs riksgrensen svarer bare
  terrenget, og differansen ville blitt lest som skog på 0 m.
- **Manifestet har en kontrollsum av flisene** (`innhold`). Det er cache-nøkkelen, og uten
  summen når ikke en ny måling av de samme flisene en telefon som har lastet dem.
- **En kjøring fyller bare rutene den har målt**, så fylkene kan bakes ett om gangen. 0
  betyr «ikke målt», og der skal dagens grønnfarge stå.
- **Tonene tegnes oppå 406** (`skogtoner.js`, `<g data-layer="skog" data-tone>`): lav under
  2,5 m, høy over 6 m, og fjellskog innen 120 m under skoggrensen. Skog i mellomhøyde og
  umålt skog har ingen egen flate, så kart uten måling ser ut som før.
- **Fargene er `--skog-lav/fjell/hoy`, uten reservefarge.** Bare Turkart har dem
  (`themes.turkart.skogtoner`); andre temaer får `none` og er uendret.
- **Tonene klippes mot skogflatene med `polygon-clipping`, ikke `clipPath`**: kartflata
  virtualiserer arket, og defs følger ikke flisa. Koordinatene rundes til hele meter først.
  Uten det ga biblioteket opp på enkelte skoger, og hele skogen mistet tonene uten varsel.
- **Rutene hentes med 4 ruters marg**, så naboark jevnes over de samme tallene og tonene
  møtes i skjøten.
- **Skoggrensen er regnet ut, ikke gjettet** (`scripts/bygg-skoggrense.mjs` →
  `skoggrense.json`): høyden der N50-skogen faller under en tredel oppover lia, per 20 km.
  1011 moh. på Norefjell, 503 ved Bergen, 334 ved Tromsø, 165 ved Kirkenes. Ruter uten snaufjell arver naboene.
- **Kotene i Turkart er mørkere enn før** (`#94612f`) fordi `#a3703f` bare ga 2,5:1 på den
  mørkeste tonen. Nå er det minst 3:1 på alle. Åkeren er gul, ellers likner den lav skog.
- **NIBIOs SR16** (16 m, fylkesvis, NLOD) er et alternativ som ikke er prøvd.

## Turkart-bakgrunnen: skog til vi vet bedre

- **Temaet Turkart hevder skog i bakgrunnen, og viker per ark.** Har N50-flisene dekning,
  setter `mapBuilder` `data-areal="skog"`, og stilarket bytter `--bg` til `--bg-apen`.
- **Porten er dekning (`arealDekning === true`), ikke at arket har skog.** Over tregrensa
  er «ingen skog» et svar; spurt om innhold ble Hardangervidda grønn.
- **Porten må stå på arket, ikke i temaet.** Hentingen feiler aldri hardt, så manglende
  fliser (offline, 404, gammelt kart) skal beholde skog-bakgrunnen.
- **`--bg-apen` settes for alle temaer** (`mapSettingsApply.js`), ellers får et mørkt tema
  lyst ark. Verdien må være en ren farge: `var(--bg)` i den er en syklus.
- **Alt som bygger SVG-rota på nytt, må ta med `data-areal`** (`pakkUtArk` gjør det). Det
  står på flisa, ikke på kartflatas rot.

## Naturreservat og isbre

- **Naturreservat (520) må ha alfa i alle temaer.** Det males etter vann, så et opakt fyll
  dekker innsjøer og øyer. Vasken er temaets egen 520-kant med alfa; en test i
  `symbolizer.test.js` vokter det.
- **Isbre er kode 410 og finnes ikke i ISOM.** Hvit flate med blågrå kant; uten kanten
  synes den nesten ikke mot åpen mark.
- **Bre-navn er punkter, ikke tagger på flatene** (`isbrenavn.json` og navngitte
  OSM-breer, som `arealMerge` beholder). N50-flatene er navnløse, og kartet trenger navn
  på armene, ikke ett på hele Jostedalsbreen.

## Repo-størrelse og historikk

- **`gh-pages` er alltid én foreldreløs commit**, force-pushet av
  `build-vardasen-map.yml`. Den henter bevisst ikke grenen først, og har ingen
  «ingen endringer»-sjekk: uten forelder er det ingenting å diffe mot.
- **Forkastet: å skrive om historikken på master** (`git filter-repo`). Målt i november
  2026: 138 MB pack mot 134 MB for ett øyeblikksbilde. Det sparer ~3 % og bryter hver
  commit-SHA i CHANGELOG og PR-er.
- **GitHubs grenser:** 100 MB per fil, 5 GB repo, 1 GB publisert Pages. Største flis er
  2,4 MB, og `dist/` var 133 MB da det ble målt.

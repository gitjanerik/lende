# Undersøkt, slettet eller lagt bort

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).
Det som hører til ett område, står i temafila, merket «Forkastet» eller «Prøvd
og forlatt».

## Fritt lende er slettet

- **Bestilt slettet (v7.8.14), ikke gjenopprett.** `/fritt` var et fast 2 × 2 km-
  ark der du sto, uten navn og uten deling. Finner du spor av modusen, er det
  historikk.
- **Løftet lever i hovedmenyens «Kart der du står»** (`.am-snarvei`). Den henter
  posisjonen og bygger et vanlig turkart. «Nytt turkart» åpner skjemaet.

Det som står igjen, og hvorfor:

- **Id-ene `fritt` og `fritt-forrige` i `mapStorage.js`.** Radene kan ligge i
  IndexedDB hos dem som brukte modusen. `listMaps()` skjuler dem, og
  `ryddFrittLendeArk()` sletter dem én gang fra `App.vue`. Slettingen skal ikke
  inn i `listMaps`: en lesing skal ikke ha bivirkninger.
- **`/fritt` sender til forsiden** (`router.js`), for gamle bokmerker. Kan fjernes
  når ingen har dem lenger.
- **`avstandTekst` og `avstandNaadd` på `MapScaleAttribution`.** MapView sender dem
  ikke.
- **`demProbeOpplosning(overstyring)` i `createMapFlow.js`.** Regelen på 20 m ser
  ikke på arkets størrelse, og dette er knotten et lite ark har mot den.
- **Ikke gi `buildMapFromCenter` en `id`-opsjon igjen.** En oppgitt id overskriver
  et eksisterende kart uten å si fra.

## Høydedata for Svalbard er undersøkt, ikke bygget

Målt i august 2026 og lagt bort av eieren. Mål på nytt med `npm run
probe:svalbard` (`probe-svalbard-dem.yml`) før du stoler på tallene.

- **Det finnes ingen WCS for Svalbards høydedata.** `WCS_ENDPOINTS` kan ikke få en
  linje til; dette må bli en bake, som N50-flisene. `scripts/geonorgeN50.mjs` har
  mekanismen, men nedlastingen er GeoTIFF og ikke FGDB.
- **Geonorge har datasettene som nedlasting:**

  | Datasett | Id |
  |---|---|
  | Svalbard DTM 5 | `010bfb4a-65aa-4d30-aba9-7d090a432df7` |
  | Svalbard DTM 20 | `9d118d31-182c-495b-b7be-d819cc7444b1` |
  | Svalbard DTM 50 | `3a83e0a7-113e-4850-8fed-1646838acb02` |
  | Høydereferansemodell | `c551feb6-d833-4ba8-96bf-9566ed1c6548` |

- **Prøvd uten hell:** NHM 25832/25833 gir `ServiceExceptionReport` over
  Longyearbyen. `wcs.hoyde-dtm-svalbard`, `wcs.hoyde-dtm20-svalbard`,
  `wcs.dtm-svalbard` og `wcs.hoyde-svalbard` finnes ikke. Norsk Polarinstitutts
  `NP_S0_DTM20`/`DTM5` WCSServer gir 400, og ArcGIS-tjenestene deres har bare
  ferdigtegnede raster.
- **Terrarium er en reell kandidat.** Variogrammet viser ekte terreng ned til
  minste piksel (stigning 0,53 ved 16 m og 0,56 ved 4 m), og z14 er 2,0 m per
  piksel på 78° N. Målingen som gjenstår før en bake: Terrarium mot DTM 20 i de
  samme punktene.
- **UTM32 er ikke sperren.** Skalafeilen er 0,31 % og meridiankonvergensen 6,5°
  ved Longyearbyen, omtrent som i Øst-Finnmark. Kallene til `wgs84ToUtm32` kan
  stå for Spitsbergen. Øst for Edgeøya (11,6°) og på Kvitøya (23,3°) holder det
  ikke.
- **Høydedata løser bare halve arket.** N50-flisene er per fylke på fastlandet,
  rundt 60 % av Svalbard er isbre, og Turkart-temaets skog i bakgrunnen er feil
  der.

## Åpent: utenfor dekning tegnes et oppdiktet terreng

- **Feiler WCS, brukes `buildSyntheticDEM`, og kartet ser ekte ut.**
  `maybeFillFromTerrarium` hopper over kilder som starter med «synthetic». Det
  gjelder blant annet Svalbard.
- **To veier er skissert, og eieren utsatte valget:** la byggingen nekte utenfor
  dekning, eller la Terrarium bli primærkilde når WCS feiler. Målingene peker mot
  Terrarium, men da blir DEM-et «ekte» for `isRealDem`, `demTileCache` og
  `seaFromDem`. Det er en atferdsendring, ikke en opprydning.

## Et DEM-endepunkt må måles, ikke antas

- **Prøvd og forlatt: `hoyde_dom10_33` som tredje endepunkt (v6.5.11).** Det
  svarer «UKJENT APPLIKASJON», og kostet hvert bygg der de to første feilet,
  opptil 15 s ekstra. `demFetcher.timeout.test.js` holder det ute.
- **Mål før du legger til eller fjerner noe i `WCS_ENDPOINTS`.** Et endepunkt er
  ikke sant fordi det var sant en gang.

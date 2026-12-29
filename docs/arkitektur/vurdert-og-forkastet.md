# Undersøkt, slettet eller lagt bort

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).
Sier to avsnitt hver sin ting, gjelder det med høyest versjonsnummer.

## Fritt lende er SLETTET (v7.8.14)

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

## høydedata for Svalbard er UNDERSØKT, ikke bygget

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

# Utvidelse av arket, nabofliser, varming og autofliser

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).

## Hvordan arket vokser

- **En ny flis kommer fra lende-pilene, fra bannerne, eller fra autofliser.** De åtte
  pilene bygger en rad, en kolonne eller et hjørne og viser prisen (`+N`).
  «Fyll hullene» og «Gjør arket firkantet» er bannere med kostnaden på, aldri
  automatikk. Autofliser er en preferanse, av som standard.
- **Prøvd og forlatt: automatisk påfyll med én gjettet naboflis** (v5.19–v6.5). Det lovet
  et sømløst kart og ga ett ark på 5–30 sekunder. Autofliser skiller seg ut ved at de er
  valgt, varmet på forhånd, og bygger det pila ville bygd.
- **Et hull er en tom celle med fliser på alle fire sider** (`findGridGaps`). Avbrutte
  utvidelser fanges av bokføringen (`ventendeFliser.js`), ikke av hull-regelen.
- **Utvidelses-fliser uten kart ryddes** (`foreldreloseFliser`). En flis har ingen peker
  til kartet sitt; tilhørigheten er gitteret, så et nytt kart på samme sted ville arvet dem.

## Taket: 32 × 32 km

- **Taket er et areal, fordi minnet er grensa** (`flisTakForAreal` i `tileCache.js` →
  `maxTiles` i MapView). Regnet om er det 16 fliser à 8 × 8 km, minst 4 og høyst 64.
- **Pilene og porten må spørre samme funksjon** (`arketErFullt` → `plassIArket`). Skriver
  du `antall >= maxTiles` et sted, får du før eller siden piler som ikke virker.
- **Et fullt ark har ingen piler** (`extendZonesVisible`). Bannerne går gjennom samme
  port, men skjules ikke av dette.
- **Porten teller celler, ikke oppføringer** (`arkCelleAntall`). To lagrede kart i samme
  celle er én flis.
- **Taket er ikke en innstilling.** Tallet står i Utvikler-fanen som diagnostikk.
- **Prøvd og forlatt: å slette fjerne fliser over taket på tvers av lagringen.** Det tok
  kanten av andre ark. Bare `autoBygd`-fliser ryddes, per ark (`velgAutoRydding`): usett
  i sju dager og nær taket.

## «Hva er arket mitt?» besvares to steder

- **Kartflata (`useArkFliser`) og chatten (`velgMosaikkFliser` i `lendeAiTools.js`) må
  svare likt.** Begge bruker radius `max(3, tak)` flisbredder og `max(12, tak)` fliser.
  Endrer du den ene, endre den andre, og lag ikke en tredje regel: ellers finner ikke
  chatten det søkefeltet viser.
- **`max` må stå.** Modellen skal rekke minst like langt som arket.
- **Gitter-sjekken kommer før taket**, ellers tar et kart med annen størrelse plassen til
  en av arkets egne fliser.
- **Søket dekker hele arket, også fliser som ikke står i kartflatas indeks**
  (`alleArkNavn`). En slik flis parses én gang, navnene caches per flis-versjon, og
  resten kastes. Svaret kommer i deler, billigst først.

## Byggingen av fliser

- **Høyst to fliser bygges samtidig** (`BYGG_SAMTIDIG` i `parallellBygg.js`). Ikke skru det
  opp: faller begge til Overpass, er det fire forespørsler mot to speil som svarer 429
  per IP.
- **Hver flis lykkes eller feiler for seg**, i både `extendMap` og `byggCeller`. Det som
  lyktes tegnes, og bokføringen sier hva som gjenstår.
- **Chip-teksten viser spennet som pågår** og siste melding fra et bygg som fortsatt
  pågår (`lagFramdrift`), ikke fra ett som nettopp ble ferdig.
- **X-en avbryter begge og starter ingen nye.** Et avbrudd telles ikke som feil.
- **Flis-ikonet vises bare ved kant-utvidelse** (`byggerFlisRetning` er ellers null). Uten
  retning ville det lovet en naboflis der det bygges et nytt kart.

## Varming av nabofliser

- **Varmingen laster ned, den bygger ikke.** `varmNaboer` (`useMapExtend.js`) henter
  OSM-fliser og probe-DEM for det en pil ville bygd, når en arkkant står i bildet og
  kartet er i ro (`naboVarming.js`). Ikke i oversikt, offline eller med `saveData`.
- **Offline slipper `extendMap` gjennom fliser i `varmet`** (denne økta, OSM og DEM begge
  inne). Innsjøer og kystdetaljer kan mangle; toasten sier det, og flisa lagres som vanlig.
- **N50-flisene varmes ikke.** Naboen deler dem nesten alltid med arket, og de ville kostet
  dekoding på hovedtråden uten et trykk.

## Autofliser

- **Bestilt som valg: «Utvid kartet av seg selv» i Preferanser** (`useAutofliser`,
  `lende-autofliser`), av som standard. Regelen er `velgAutoBygg` (`autoBygg.js`), bygget
  `extendMap(dir, { auto: true })`.
- **Den bygger hele raden pila ville bygd**, så arket forblir firkantet. Over fire fliser
  (`AUTO_MAKS_FLISER`) overlates raden til pila.
- **Den utløses av varmede data og ro** (`AUTO_VENT_MS`, 2,5 s), ved en kant i bildet og
  ikke i oversikt. Et håndtak man holder på, utløser ikke: trykket er på vei.
- **Kartet må flyttes mellom to autobygg** (`autoRort`), ellers vokser arket av seg selv.
  Høyst 12 fliser per økt (`AUTO_MAKS_OKT`).
- **X-en på bygge-chipen stopper autobygg for resten av økta** (`autoPause`).
- **På skrått kart står varming og autobygg stille** (`staarSkraa` i `useMapExtend`), og
  fortsetter når kartet er flatt.
- **`autoBygd` føres ikke i bokføringen.** Det «Fyll hullene» bygger er bestilt og skal
  ikke ryddes. Feltmålingen teller heller ikke autobygg.
- **Pila varsler fra varmingen starter** (`autoVarsel` → `auto` på `MapEdgeHandles`), fordi
  nedlastingen er en del av ventinga. Hver bevegelse nuller varselet.

## Å lese stinett og geometri ut av arket

- **Stinettet leses tre steder med vilje:** `stinettFeaturesFromSvgEl`
  (`stinettAnalyse.js`), `graphInputFromSvg` (`mcp/headless.js`, node) og `featuresFromSvg`
  (`useStifinner.js`, med nabofliser). Endrer du kodesettet i én, sjekk de to andre.
- **Leser du geometri ut av en levende kart-SVG, bruk `svgNestedOffset.js`.** Uten flisas
  offset havner naboens stier oppå aktiv flis, og ruta går over vannet.
- **Bygger du en graf, spre inn `RUTE_GRAF_OPTS`** (`routing.js`). Ellers svarer
  diagnosen på et annet nett enn ruteren.

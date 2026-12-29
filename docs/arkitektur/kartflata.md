# Kartflata: virtualisert SVG, relieff, tekst- og strekstørrelser

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).
Sier to avsnitt hver sin ting, gjelder det med høyest versjonsnummer.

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

## Enkeltregler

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

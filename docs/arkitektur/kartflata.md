# Kartflata: virtualisert SVG, relieff, tekst- og strekstørrelser

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).

- [Modulen og inngangen](#modulen-og-inngangen)
- [Porten: royk:kartflate](#porten-roykkartflate)
- [Kamera og gester](#kamera-og-gester)
- [Montering: hva som står i DOM-en](#montering-hva-som-står-i-dom-en)
- [Navn: valg og motrotasjon](#navn-valg-og-motrotasjon)
- [Kartflata i MapView](#kartflata-i-mapview)
- [Når noe trenger hele arket](#når-noe-trenger-hele-arket)
- [Bare flisene nær utsnittet står i indeksen](#bare-flisene-nær-utsnittet-står-i-indeksen)
- [Relieff](#relieff)
- [Strek og skrift ved zoom](#strek-og-skrift-ved-zoom)
- [Zoom-trappet detalj-LOD](#zoom-trappet-detalj-lod)
- [Sidezoom](#sidezoom)

## Modulen og inngangen

- **Bare det som ligger i utsnittet, står i DOM-en.** Modulen er
  `src/lib/kartflate/`: `kartflate.js` (inngangen), `virtuellArk.js` (indeksen,
  et R-tre, ren og testet), `kamera.js` (gestene), `flis.js` (flis-byggeren),
  `relieff.js` og `eksport.js` (utpakking for det som kloner arket).
- **Inngangen er `apneKartflate({ flate, lag, svg, id, … })`.** Den gir fliser
  inn og ut, lag, tema, omregning mellom skjerm og kart, `overlegg(navn)` og
  hendelsene `endring`, `ro`, `trykk`, `montert` og `relieff`.
- **Modulen rører bare de to elementene den får.** En test holder `document`
  ute av den.
- **Vue-siden er `src/composables/useKartflate.js`** (kameraet som refer) og
  `src/composables/useArkFliser.js` (naboflisene).
- **Et blad settes inn igjen på sin opprinnelige søskenplass.** Dokument-
  rekkefølgen er tegnerekkefølgen.
- **Mappa er ute av røyk-kartets cache-nøkkel**, som `tour3d/`: den viser
  kartet, den lager det ikke.
- **Navnelagene er løftet ut av flisa** (`svg[data-navnelag]`, `loftNavn` i
  `flis.js`), så et navn ikke klippes i skjøten. Et løftet lag kan ikke være
  innsettings-anker i flisa: `insertBefore` kaster på en node som ikke er barn.
- Hvordan flata ble til, står i `docs/PLAN_V10.md`.

## Porten: royk:kartflate

- **`npm run royk:kartflate` er porten** (`scripts/royk-kartflate.mjs`, i
  `royktest.yml`). Ni fliser i appen med ekte berøring (CDP), mot `dist/`: bygg
  først.
- **Den måler noder i DOM-en og skrivinger per bilde, ikke millisekunder.** Tid
  er en påstand om runnerens fart.
- **Utsnittet skal være samme bilde som hele arket.** Porten tar ett skjermbilde
  med bare utsnittet montert og ett mens hele arket holdes, og krever under
  0,1 % ulike piksler.
- **Håndtaket er `document.querySelector('[data-kartflate]').kartflate`**, satt i
  `useKartflate.monter`. Bare til diagnose og test.

## Kamera og gester

- **`will-change: transform` slippes i ett bilde når zoomen er under 1/1,5 av
  der gesten startet** (`#ankre`). Chrome låser lagets raster-oppløsning ved
  gest-start, så en zoom ut rasteriserer hvert nytt utsnitt i den gamle, høye
  oppløsningen. Målt: 4,4 s blokkert i to zoom-ut, mot 0,4 s med omankring.
- **Knipet regnes én gang per bilde** (`#knipSteg`). Pekerhendelser kommer én
  finger om gangen. Vridning under 1,5° per bilde kastes. Prøvd og forlatt: en
  samlet terskel på 11,5°, fordi et vanlig knip da vred arket 6°.
- **Kartet kan stå skrått, og det er fortsatt 2D-kartet.** To fingre samme vei oppover
  (`tolkToFingre` i `lib/vippBro.js`), «Skrå» i dokka eller V. Ned, «Flatt kart» eller
  Escape legger det flatt. 3D lastes først når brukeren trykker «Vis i 3D»; før v10.2.5
  åpnet gesten 3D av seg selv, og eieren ville ha den bort.
- **Skråstillingen er en egen transform UTENFOR kartets**, med 3D-kameraets perspektiv, og
  dreier om flatas midte. `cx`, `cy`, `s` og `r` er derfor de samme som flatt. Kartet følger
  fingrene som et vanlig knip til gesten er kjent igjen, og settes da tilbake til der det
  sto. Slipp før 40 % av veien angrer.
- **Skjermpunkt ⇄ kartpunkt går gjennom `flatTilVippet`/`vippetTilFlat`**, både i kameraet
  (`tilSkjerm`, `tilKart`, `#fest`) og i `useMapExtend` (`clientToSvg`, `svgToClient`). Regn
  aldri et skjermpunkt av `translateX`/`scale` alene, og ta `vipp` med i watchen.
- **Hvor skrått følger zoomen** (`vippVedZoom` i `lib/vippBro.js`): 15° når hele flisa er
  synlig, 45° fra 6x. Zoomet ut viser en bratt vinkel mest tom bakgrunn. Kameraet eier bare
  `reist` (0 til 1, det fingrene og knappene styrer); `vipp` regnes ut av den og `s`, så
  hver zoom endrer vinkelen av seg selv. Les kartpunktet FØR `s` endres og `#fest` det etterpå,
  ellers glir det. 3D åpner fra vinkelen i `blikk().vipp`.
- **`ramme` er det flata dekker på det flate arket.** På 45° er det 2,8 ganger bredden og
  nesten to skjermhøyder øverst. `vippMaal` settes FØR arket reiser seg, så alt er
  montert når det kommer til syne. `KART_VIPP` er 45° fordi flaten som tegnes, vokser fort:
  tett på, uten skjermkort, kostet et bilde i et drag 93 ms på 38°, 156 på 45° og 257 på 50°. Over
  ca. 57° i portrett kommer horisonten inn i bildet. Mål med pekerhendelser: `gaTil` i
  løkke lar ro-timeren slå inn midt i draget og tegne arket på nytt.
- **Skrått ligger zoomen på arkholderen INNI laget** (`#skrivSkraa`), og laget bærer bare
  perspektivet og endringen siden arket sist ble tegnet. Chrome rasteriserer et lag med
  perspektiv i skjermens tetthet uten å regne med zoomen, så med alt på ett element ble
  kartet uklart. Arket tegnes på nytt i ro, ved 1,5x zoom og når utsnittet forlater
  klippet. Mål skarphet med `--force-device-scale-factor`, ikke Playwrights
  `deviceScaleFactor`: den emulerte tettheten gir 1x raster på slike lag.
- **Klippet til det skrå arket ligger på en egen holder i laget, med en nesten usynlig prikk
  utenfor** (`klipp` i `kartflate.js`). Med klippet på selve laget tegnet Chrome alt via et
  mellombilde på størrelse med laget. Sammen med de to punktene under ga det, målt uten
  skjermkort på 5x og 45°: 67 → 18 ms per bilde i en vridning og 33 → 17 ms i et drag, som
  flatt. Prikken ser overflødig ut, men uten den får
  alt i laget samme klipp og mellombildet kommer tilbake.
- **Skrått snus ikke navnene under en vridning** (`folgRotasjon`), bare når fingrene er sluppet.
  Hver snuing tegnet hele laget på nytt. Bestilt.
- **Klippet rommer trapeset som vises i alle retninger** (`#synligeHjorner`). Var det bare
  litt bredere enn utsnittet, sveipet hjørnene øverst ut av det for hver tiende grad, og hele
  arket ble tegnet på nytt med hakk på 400 ms.
- **Mål vridning med mer enn 1,5° per bilde**, ellers kastes den som skjelving og tallet blir
  for pent.
- **På skrått kart er bare aktiv flis montert** (`bareAktiv` i `kartflate.js`, `bareFlis` i
  `virtuellArk.js` og `relieff.js`). Naboene står som gule ruter (`[data-flisruter]`), fordi
  et stort ark ble for tungt på telefonen. Går man inn på en rute, blir den aktiv flis.
  Rutene tas ut når hele arket leses, så de ikke havner i eksport eller 3D.
- **Linjalen og lende-pilene er borte på skrått kart**: målestokken er ulik oppe og nede, og
  pilenes ramme er regnet for et flatt ark.
- **Fingeren som blir igjen etter et knip, flytter ikke kartet.**
- **Grensene gjelder skjermens midtpunkt, med en halv flis slakk.** Zoom-gulvet
  er `gulv`. En grense på flatas kanter dytter kartet fra fingrene og lar en
  vridning endre zoomen.
- **Arket hviler i sann nord** (`kamera.nord`, ca. 1,2° på Vardåsen). Kompassnåla
  og N-tasten måler mot den vinkelen, ikke mot 0.
- **Kameraet fanger pekeren, så `click` når aldri kartlaget.** Kartflata melder
  `trykk`, og MapView sender et syntetisk `click` til elementet under fingeren.
  Trykk som starter på en knapp oppå kartet (lende-pilene, innsjø-knappene),
  tar kameraet ikke.

## Montering: hva som står i DOM-en

- **Under en gest monteres alt i ett kall, i ro porsjoneres det** (`maksInn`).
  Hvert bilde med en DOM-endring koster en maling over alt som står montert, så
  mange små porsjoner under en panorering er dyrere enn få store.
- **Et tett ark viser bare hovedtrekkene i oversikten** (`minst.oversikt`, `DETALJ_LAG` i
  `virtuellArk.js`): over 5 000 elementer i en flis og under 0,2 px per meter. Det gjelder også
  lagrede kart, for regelen bor i kartflata og ikke i arket. Vardåsen på 8 km (4 400) er urørt.
  Detaljene settes inn i ro, så `maksInn` porsjonerer dem. Oslo: 8 800 → 1 900 noder på 8 km og
  18 000 → 4 700 på 16 km, detaljnivået medregnet.
- **Et vridd utsnitt prøves som et vridd rektangel** (`innenfor`). Den akse-rette
  boksen rundt det er opptil 2,3 ganger skjermen.
- **Oversikten monterer ikke det som er for smått til å ses** (`minst` i
  `VirtueltArk.oppdater`, under `OVERSIKT_S` = 0,5): symboler under 8 px, og
  streker og flater under 0,75 px. Hvert bilde der kartlaget flytter seg, kjører
  et fullt `PaintArtifactCompositor::Update`, og kostnaden følger antall monterte
  elementer, særlig de med `transform`. Målt med ni fliser: 35 700 → 14 500
  noder, og 0,09 % av pikslene endret.
- **Prøvd og forlatt for samme problem:** `will-change`, `contain`, `isolation`
  og `translateZ`. De endrer ingenting; bare å montere mindre hjelper.
- **Et blad utenfor bildet står ikke i DOM-en.** Det som pynter bakte elementer,
  må høre på `montert` (stjerneringen gjør det) eller lese lesedokumentet.
- **Det som viker for snarvei-raden uten å være navn** (høydetall på navnløse
  topper, skilt, parkering, holdeplass, småbygg helt under), er `viker` på
  bladet og `dekket` i `oppdater`. Tallet på en topp skjules med klasse, resten
  tas ut av DOM-en.

## Navn: valg og motrotasjon

- **Navnebudsjettet gjelder navnene i bildet** (`lib/navneLod.js`). Margen
  velges for seg, bak dem. Under en knipe-zoom står valget stille.
- **Navnene reises live under vridningen, med et budsjett på tida mellom
  bildene.** Det som koster, er layout og maling etterpå, ikke skrivingen. Tre
  bilder på rad over 40 ms (`OPP_BUDSJETT_MS`) slår live-reisingen av til gesten
  er over. Uten budsjettet hakker en tung mosaikk på en gammel telefon.
- **Budsjettet måler bildet som maler skrivingen** (`maalBildet`), ikke tida
  mellom to skrivinger. Den følger fingerens fart, og en langsom vridning ville
  slått av live-modus. Uten GPU sprekker budsjettet på et ekte ark, og
  røyk-sjekken godtar begge utfall.
- **Kartflata reiser navnene i flisene, `useSymbolRenderers` det som ligger over
  arket.** Den siste hopper over alt i en flis (`iFlis`) og har sitt eget
  budsjett (`lib/mykRotasjon.js`), som gjelder for kartets levetid.
  `forHverUpright` er én iterasjon delt av den endelige passeringen og
  snapshotet, så de to alltid er enige om hva som skal stå opp.
- **En sjekk av motrotasjonen må måle midt i gesten.** Etter gest-slutt er den
  grønn uansett.

## Kartflata i MapView

- **`svgHostRef.value.querySelector('svg')` er rota, `svg.ark.isom-map`.**
  Flisene er nestede `svg.isom-map` under den, og overleggene (`#user-layer`,
  kulturminne-lagene) ligger på rota.
- **`useKartflate` speiler kameraet i refer** (`scale`, `translateX`,
  `translateY`, `rotation` …), og en skriving til dem flytter kameraet.
- **Terreng-først bytter aktiv flis mens kameraet står**
  (`flate.monter(…, { bytt })` → `kf.byttArk`).
- **En naboflis som bygges om, beholder id og plass.** `useArkFliser`
  sammenlikner derfor `flisVersjon` (plass, størrelse, `utenOsm`). Uten den blir
  N50-arket stående når OSM-arket er lagret. `npm run royk:n50ark` dekker det.
- **Tema-byttet går i to bilder:** paletten først, relieffet etterpå.
- Hvordan røyktesten sender gester og stiller utsnittet, står i
  [mapview-og-testing.md](mapview-og-testing.md).

## Når noe trenger hele arket

- **Spør aldri DOM-en om hele arket.** Det finnes to veier, under.
- **Lesedokumentet** er den parsede kartfila for aktiv flis (`flate.lesedok`,
  `heltArk()` i MapView, `lesSvg` til `useKartSok` og `useHeritageLayers`).
- **`kf.medHeleArket(fn)` og `kf.medHeleArketAsync(fn)`** monterer alt mens `fn`
  kjører, også avslåtte lag og navn (skjult med `display:none`). I MapView heter
  de `medAlleSpokelserFestet(fn)` og `…Async(fn)`.
- **En `fn` som venter, må gjennom den asynkrone.** Den synkrone tar alt ut igjen
  i det `fn` returnerer, altså før et løfte er avgjort.
- **Naboflisene er `svg[data-nabo]` rett under rota.** `nestedSvgOffset` trekker
  flisas `viewBox`-start fra `x`/`y`, fordi flisene blør et halvt meter ut over
  cellen.
- **Det som kloner arket, pakker det ut først.** Eksporten og 3D-teksturen tar
  klonen inne i `kf.medHeleArket(fn, { grader })`, gjennom hooken `heltArk` i
  `useKartEksport` (påkrevd), som også reiser navnene mot vinkelen fila får.
- **`pakkUtArk` gir klonen kartfilas form:** aktiv flis på rota og klippet mot
  arket, navnelagene tilbake i flisa, naboene løftet ut med de delte `<defs>`,
  og `xmlns` på rota. Uten `xmlns` er fila ikke en SVG.
- **`data-areal` og `--bg` står på flisa, ikke på rota** (`levendeArk`).

## Bare flisene nær utsnittet står i indeksen

- **`ghostRects` er hele arket, indeksen har bare flisene nær utsnittet**
  (`lib/arkRekkevidde.js`, ren: inn innen 0,25 flisbredder, ut over 0,75). En
  flis i indeksen er 11–22 MB; et byark på 16 fliser gikk fra 604 til 355 MB.
  Ark med høyst tre naboer holdes helt.
- **`useArkFliser` følger kameraet** ved `ro`, og hvert 300 ms under en gest. Da
  hentes fliser bare inn, aldri ut.
- **Grensene for panorering kommer fra modellen** (`kf.settPlasser`), ikke fra
  flisene som står inne. Ellers kan man ikke panorere til en flis som er tatt ut.
- **Det som trenger alle flisene, holder arket** (`holdHeleArket()` gir en
  slipp-funksjon). MapView holder mens Stifinneren velger eller viser ruter og
  mens 3D er åpen. Eksporten og `medAlleSpokelserFestetAsync` holder selv. Den
  synkrone `medAlleSpokelserFestet` ser bare flisene som står inne.
- **Stifinnerens graf er nøklet på antall fliser i indeksen** (`arkNokkel`), og
  ruta regnes på nytt når holdet har hentet inn flere.
- **Søket leser også fliser som ikke står inne.** `alleArkNavn` parser dem én
  gang, leser navnene og kaster flisa.
- **`autoBygd` merker fliser ingen har bestilt**, ikke `isAuto`, som pil-bygde
  fliser også har. `velgAutoRydding` sletter dem per ark nær taket. Se
  [ark-og-fliser.md](ark-og-fliser.md).

## Relieff

- **Relieffet bygges etter første bilde ved lasting** (`relieffEtterMaling` i
  `kartflate.js`), så navnene og indeksen kommer først. Under en gest bygges det
  ikke. Målt på telefon: båndene for et 8 km-ark er rundt 3 s.
- **Skarpt relieff regnes i én langlivet worker for hele arket**
  (`lib/relieffBandKlient.js`). Skyggelaget og mjukt relieff regnes på
  hovedtråden.
- **Svaret fra workeren tegnes aldri direkte.** Det lagres på flisa bare hvis
  DEM-et er det samme, og så tegnes sist kjente utsnitt på nytt. Stil eller tema
  kan være byttet mens man ventet.
- **Båndene caches per flis og per blend-modus.** Uten det bygges de om i begge
  retninger av et dag/natt-bytte.
- **Skarpt relieff regnes på et grovere rutenett.** `buildReliefBands` slår ruter
  sammen til omtrent forenklings-toleransen (`widthM / 400`) før d3-contour;
  `grovM` overstyrer.
- **Mjukt relieff er WebP i 15 m per piksel** (`relieffBitmapStorrelse`).
  Relieffet ligger i alfa, som lerretets WebP koder tapsfritt, så
  kvalitetstallet gjør ingen forskjell. Forkastet: JPEG XL, fordi
  `canvas.toDataURL` ikke kan lage det.
- **Relieffnodene heter `#hillshade-layer` på aktiv flis og `data-ghost-relief`
  på naboene.** Det som kloner arket, fjerner dem på de navnene.

## Strek og skrift ved zoom

Strek og skrift er mm i et rom av bakke-meter og vokser derfor med zoomen.
`lib/zoomKomp.js` (ren) demper det.

- **Streken følger en fjerdedel av zoomen over 1 px per meter**
  (`STREK_KNEKK_PX_PER_M`), gjennom `--stroke-scale`.
- **Faktorene skrives når zoomen har satt seg** (`skrivTrinn` ved `ro`), aldri
  per bilde. Variabelen står på rota, og en skriving rasteriserer hele arket.
- **Skriftens knekk måles i skjerm-px per skrift-mm**
  (`TEKST_KNEKK_PX_PER_MM` = 3,4), ikke per meter. Skriften er alt skalert med
  arkbredden (`labelScale`, 1–3×). Knekket er der skriften er blitt lesbar.
- **Skriftens vekst over knekket er 0,15, ikke 0.** Høydetallene er 8 px i
  knekket og må få bli større når man zoomer inn mot dem.
- **Skriften har også et gulv** (`TEKST_GULV_PX_PER_MM` = 2,7, høyst 6× løft).
  I oversikten løftes den til lesbar størrelse, og navnevalget regner med samme
  faktor og slipper fram færre navn.
- **Navnevalget kjøres på nytt når faktoren flytter seg**, samme vei som
  tekst-slideren (`kf.settTekstSkala`).
- **Gloria følger ikke `--label-scale`; den er bakt i mm.** Dempet skrift får den
  som fast skjermbredde: klassen `navn-komp` på rota og `--navn-glorie`, med
  regelen i MapViews globale stilark, så eksporten er urørt.
- **Brukerens egne verdier står i `--strek-bruker` og `--tekst-bruker`.** Alt som
  kloner arket, kaller `nullstillZoomKomp`. Ellers arver fila hvor langt inn man
  sto zoomet.
- **Ikke dempet:** `dy`/`dx` mellom stablede etiketter (toppnavn og høyde). Paret
  glir litt fra hverandre ved dyp zoom.

## Zoom-trappet detalj-LOD

- **Kartflata setter `.zoomed-in` og `.zoom-near`** på rota, flisene og
  navnelagene. Symbolizer-CSS-en styrer lag mot klassene, og `virtuellArk.js`
  leser de samme reglene ut av arkets stilark, så det et trinn skjuler, ikke
  monteres.
- **Terskler og navnebudsjett kan stilles i drift**
  (`src/composables/useLodTuning.js`, Utvikler-fanen). Standardene bor i
  `lib/navneLod.js`.
- **Å flytte et lag mellom trinn krever kodeendring og nybygd kart.** Reglene er
  bakt inn i arket.

## Sidezoom

- **Nettleserens knipe-zoom nullstilles over kartet** (`lib/sideZoom.js`). Den er
  lov i paneler, men kartflata er `touch-none` og kan ikke knipes ut igjen.
  MapView nullstiller når chatten eller et ark lukkes, og ved berøring av flata.
- **Grepet er å endre `initial-scale` et øyeblikk.** Bare `maximum-scale` er målt
  virkningsløst i Chromium.

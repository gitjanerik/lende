# Plan — v10: kartflata byttes ut med den virtualiserte

**Status: LEVERT — kartflata er appens eneste fra v10.0.0.** Avtalt med eieren 22. desember 2026, etter
at betaen (`/lende/beta/`, v9.0.64) var prøvd på telefon.

## Beslutningen

Appen skrives ikke om fra bunnen. **Kartflata byttes**, og panelene blir
stående: hovedmenyen, «Mine kart», skjemaet for nytt kart, innstillingene,
arkene, 3D-viseren og chatten er Vue-komponenter som virker, og de er ikke det
som er tregt. Kartflata selv er ren JS uten rammeverk og eies av
`src/lib/kartflate/`. Å ta Vue helt ut er et eget spørsmål etter v10.

Tre ting eieren har bestemt, og som gjør jobben mindre:

- **Lagrede kart og preferanser trenger ikke videreføres.** Lagringsformatet
  kan endres uten migrering om et steg tjener på det.
- **Det finnes ingen andre brukere å ta hensyn til.** Byttet kan skje i én
  versjon, uten en overgangsperiode med to flater.
- **Versjonen blir 10.0.0**, og «Om appen» skrives om i samme leveranse.

## Hvorfor

Målt i Chromium, 412 × 915, DPR 2, CPU 4× (medianer, 22. desember 2026):

| | Appen | Betaen |
| --- | --- | --- |
| Skallet er oppe | 614 ms | 355 ms |
| Åpne Vardåsen 8 km | 2 671 ms | 966 ms |
| Åpne Gjende 8 km | 2 575 ms | 869 ms |
| Blokkert tid, panorering og zoom, ett ark | referanse | 13–40 ganger lavere |
| Blokkert tid, 3 × 3-ark | referanse | 20–70 ganger lavere |
| Kode for å åpne et kart (gzip) | ca. 480 kB | ca. 51 kB |

Forskjellen kommer av at bare det som ligger i utsnittet står i DOM-en
(`src/lib/kartflate/virtuellArk.js`), ikke av at Vue er borte.

Det som skal erstattes: `MapView.vue` (4 771 linjer) og de 25 composablene som
er bundet til den monterte SVG-en (9 245 linjer). Det som gjenbrukes uendret:
`src/lib` (35 000 linjer uten rammeverk) og 3D-motoren (15 000).

## Regler for leveransen

Reglene gjaldt til byttet i steg 7. Bryteren, ventelista og `--flate=ny` er
borte, og porten heter nå `npm run royk:kartflate`.

- Ett steg er én PR.
- Appen virker som før til steg 7. Den gamle kartflata røres ikke underveis.
- **Fra steg 3 står kartflata I APPEN, bak en bryter** (Preferanser → «Ny
  kartflate», `localStorage['lende-kartflate'] = '1'`, lest når et kart åpnes).
  Med bryteren av er appen den samme som før, så hvert steg kan merges og
  deployes for seg.
- **Målestokken er appens egen røyktest på den nye flata**
  (`npm run royk -- --flate=ny`, og en egen kjøring i `royktest.yml`). Sjekker
  som ikke kan bli grønne ennå står på VENTELISTA (`NY_FLATE_VENTER` i
  `scripts/royk-mapview.mjs`) med grunnen. Hvert steg tar sjekker ut av lista.
  v10.0.0 merges når lista bare har sjekker som slettes i samme PR.
- En sjekk som måler det samme på en annen måte på den nye flata, får en gren
  i sjekken — ikke en plass på ventelista. Den gamle flatas gren røres ikke.
- Ytelsen har en port fra steg 1 (`npm run royk:beta`). Den måler noder i
  DOM-en og skrivinger per bilde, ikke millisekunder: et tall i ms er en
  påstand om runnerens fart.

## Stegene

**0. Fingerzoom som i appen — levert i v9.0.66.** Knipet regnes én gang per
bilde, vridning under 1,5° per bilde kastes, fingeren som blir igjen etter et
knip flytter ikke kartet, og grensene gjelder skjermens midtpunkt med en halv
flis slakk. Zoom-gulvet er appens: hele arket i flata.

**1. Kartflata som modul — levert i v9.0.67.** `src/lib/kartflate/` har
indeksen (`virtuellArk.js`), kameraet, flis-byggeren og inngangen
`apneKartflate`: åpne ark, legg til og fjern flis, kameraets tilstand,
hendelser (trykk, endring, ro, montert), omregning mellom skjerm og kart, lag
av og på, tema, og overleggs-lag andre kan tegne i. `beta/visning.js` er sida
rundt modulen. En test holder `document` og `window` ute av mappa.
Ytelses-porten står i `royk:beta` og teller med en MutationObserver: et kort
drag skriver ingenting i arket, et langt drag monterer i høyst fem bilder,
ingenting står montert utenfor den ytre margen, og DOM-en har bare skjelettet
og de monterte bladene.

**2. Uttrykket — levert i v9.0.68.** Relieff (skarpt som vektorbånd fra
appens worker, mjukt som ett bilde per flis), tema-bytte i to bilder, strek- og
tekst-kompensasjon ved dyp zoom, navne-LOD med appens budsjett
(`lib/navneLod.js`, delt), hvile i sann nord, og en oversikts-LOD.
`npm run paritet:beta` åpner samme kart i appen og kartflata, flytter appen med
berøring til fem utsnitt og sammenlikner piksel for piksel: største avvik uten
navn er 0,02 % (tak 1 %). Navnene måles for seg — to regler velger dem, og
avviket der er 0,1–1,2 %. Pariteten fant en feil i APPEN: den åpne bakgrunnen
på ark med N50-skog (`data-areal`) nådde aldri aktiv flis. Den er rettet.

**3. Kartflata i appen, og mosaikken — levert i v9.0.69.** Planen sa at
stegene skulle bygges i betaen og byttes inn til slutt. Det er snudd: MapView
åpner kartet i kartflata når bryteren står på (`useKartflate`), og alt rundt —
panelene, arkene, overleggene, Stifinner, søket, 3D — er appens egne og kjører
mot den virtualiserte rota. Det som er BYTTET på den nye flata er gestene
(`usePinchZoom`, `usePanGrenser`, `useGestPerf`), navnevalget (`useNavnLod`),
skjulingen utenfor utsnittet (`useViewportCull`), relieffet
(`useReliefRender`) og mosaikken (`useGhostTiles` → `useArkFliser`). Det som
leser HELE arket (søkeindeksen, første stjernemerke) leser lesedokumentet:
den parsede kartfila, som ikke står i DOM-en. Røyktesten: 92 av 96 sjekker
grønne på den nye flata, fire på ventelista.

Fire ting kom ut av at appens sjekker ble kjørt mot kartflata:
- **Betaen hvilte ikke i sann nord.** `kamera.nord` var 0 fordi
  `sannNordRotasjonForMeta` fikk arkets meta uten `utmBbox` løftet opp.
- **Navnenes motrotasjon sluttet ved en LANGSOM vridning.** Budsjettet målte
  tida mellom to skrivinger, som følger fingerens fart. Det måler nå bildet
  som maler skrivingen.
- **Høydetall, skilt og småbygg vek ikke for snarvei-raden.** Kartflata tok
  bare navnene. `viker` i indeksen og `dekket` i `oppdater` gjør det appen gjør.
- **Pekerfangsten tok trykkene til knapper som ligger PÅ kartet** (lende-pilene,
  innsjø-knappene). Kameraet tar nå bare trykk som starter på flata eller laget.

**4. Bygging — levert i v9.0.70.** Terreng-først på den nye flata uten
omlasting: previewen, så N50-arket, så OSM-arket (`byttArk` bytter aktiv flis
og lar kameraet stå), med bannerne for et ufullstendig kart. `royk:n50ark`
bygger nå også GJENNOM APPEN («Kart der du står»), på begge flatene: terrenget
står før stiene, N50-arket byttes inn uten omlasting, kameraet blir der
brukeren flyttet det, og «Prøv på nytt» åpner det nye kartet i samme zoom.
To feil kom ut av det: et hjul-hakk under åpnings-flyturen ble kastet (flyturen
fortsatte til målet sitt), og en naboflis som fikk OSM-arket sitt i bakgrunnen
ble stående som N50-ark på den nye flata (`flisVersjon` i `useArkFliser`).

**5. Overleggene og leserne — levert i v9.0.71.** Lagene som tegnes over
arket (kulturminne-reserven, målestasjonene, GPS-sporet, innsjø-knappene) sto
riktig på den nye flata og har nå en sjekk som trykker på dem; lagrede stier,
stedsmerker og stjerneringen hadde det fra før. Nærhetsvarselet tegner
ingenting i kartet. Det som kom ut av steget var LESERNE: søket,
Stjerner-fana, «Nærmeste», kulturminne-reserven og 3D-lagene spurte DOM-en om
hele arket og fikk utsnittet. De leser nå lesedokumentet, eller holder arket
helt montert mens de leser (`kf.medHeleArketAsync`, som også monterer det som
er slått av — skjult, slik den gamle flata hadde det).

**6. Ut av arket — levert i v9.0.72.** Eksporten (SVG, PNG, PDF, utskrift og
reserven i offline-fila) og 3D-teksturen kloner HELE arket: `kf.medHeleArket(fn,
{ grader })` monterer alt og reiser navnene mot vinkelen fila får, og
`pakkUtArk` (`lib/kartflate/eksport.js`) gjør klonen til et flatt ark i
kartfilas form — aktiv flis pakket ut og klippet mot arket, naboene løftet ut.
3D får én flis per flis i arket, hver med arkets `<defs>` og stilark.
Tre feil kom ut av det: fila hadde bare utsnittet og navnene i skjermens
vinkel, rota manglet SVG-navnerommet (PNG og PDF lot seg ikke lage), og 3D
fikk arket som én flis klippet til aktiv flis, uten naboene. Røyktesten tar
samme fil fra begge flatene og sammenlikner lag, navn og bilde: 45 lag og 528
navn like, 0,11 % av pikslene ulike (kantutjevning i kolofonen). Ventelista
har tre sjekker igjen, alle for det kartflata erstatter.

**7. Byttet — levert i v10.0.0.** Bryteren er fjernet og kartflata er eneste
flate. De sju composablene som bare tjente den gamle er slettet
(`usePinchZoom`, `usePanGrenser`, `useGestPerf`, `useNavnLod`,
`useViewportCull`, `useReliefRender`, `useGhostTiles`), sammen med
`lib/viewportCull.js`, `lib/ghostFeste.js`, `byggVertSvg` og de tre sjekkene
som målte dem (culling, flis-culling, gest-perf-modus). `beta/` er slettet, og
`/beta/` sender til forsiden. Porten fra `royk:beta` kjører nå mot appen
(`npm run royk:kartflate`): ni fliser med berøring, noder og skrivinger per
bilde, og utsnittet sammenliknet med hele arket piksel for piksel — det siste
avløser `paritet:beta`, som målte de to flatene mot hverandre. Sjekken som tok
samme fil fra begge flatene sammenlikner nå eksporten med kartfila. Én
tilstandsavhengig sjekk kom fram da rekkefølgen flyttet seg: navnevalget i
oversikten har budsjett og hysterese, så sjekkene for snarvei-raden stiller
utsnittet selv (`stillUtsnitt`).

## Risiko

- **Farten kan forvitre** når relieff, navne-LOD og mosaikk kommer inn.
  Derfor porten i steg 1, før noe av det legges til.
- **Stille feil i alt som leser hele arket.** Eksporten, 3D-teksturen,
  Stifinnerens stinett, søket og lag-tellingen har alle antatt at arket står i
  DOM-en. Steg 6 finnes for det, og hver leser får en sjekk mot appens svar.
- **Den lange halen i MapView.** Mye oppførsel står bare i `CLAUDE.md` og i
  96 røyk-sjekker. De er sjekklista for steg 7.
- **To kartflater side om side** til steg 7. Feil rettes i begge, eller i
  ingen: kartflata får ikke egne regler for noe appen alt har en regel for.
- **Det røyktesten ikke trykker på.** 96 sjekker er mye, men ikke alt. Det som
  bare står i `CLAUDE.md` må prøves for hånd på den nye flata før steg 7.

## Kjent, ikke løst

- **Langt utzoomet på et stort ark er tyngre enn nært.** Årsaken er målt
  (steg 2): Chromium går gjennom alt som står montert i hvert bilde der
  kartlaget flytter seg, og i oversikten er alt i bildet. Oversikts-LOD-en tar
  ut det som er under en piksel — 35 700 → 14 500 noder på 3 × 3 fliser — og et
  bilde under panorering gikk fra 62 til 43 ms med CPU 4×. Det er fortsatt ikke
  60 bilder i sekundet der. Neste trinn, om det trengs: slå høydekurvene
  sammen til færre, lengre paths i oversikten.
- **Vridning på et stort ark** blokkerer fortsatt (5,5 s målt på 3 × 3).
  Navnenes motrotasjon har et budsjett, men layout og maling etterpå har ikke.
- **Uten GPU sprekker motrotasjonens budsjett på et ekte ark** (50–80 ms per
  bilde i programvare-rendret Chromium). Røyk-sjekken godtar derfor to utfall
  på den nye flata: navnene står vannrett under gesten, eller de er reist til
  en vinkel arket har passert og flata har sagt fra om at budsjettet sprakk.

## Etter v10

**v10.1.0: autofliser som supplement til pilene.** Bestilt av eieren i des.
2026, etter steg 0. Automatisk påfyll av nabofliser er lagt bort tre ganger
(`CLAUDE.md`, «arket utvides BARE på bestilling»), sist fordi arkene blir store
uten bestilling og minnet på telefonen er grensa. Det nye argumentet er
kartflata: en flis utenfor utsnittet står i indeksen, ikke i DOM-en, og
OSM-flisene og nabo-varmingen har alt tatt ventetida ned. Det som må måles før
noe bygges: minnet per flis som bare ligger i indeksen, hvor fort lagringen
vokser, og hvilken regel som utløser et bygg (retning og dveling, ikke
geometri). Pilene blir stående: de sier hvor og hva det koster.

### Målt i v10.0.3 (`npm run probe:autofliser`)

Ekte 8 km-fliser bygd headless fra OSM-flisene og Kartverket, lagt i IndexedDB
og åpnet i mobil-Chromium (412 × 915, uten GPU) som ark på 1, 4, 9 og 16 fliser.
Minnet er PSS for renderer-prosessen etter GC; «per flis» er stigningen fra én
til full ark.

| Sted | SVG | DEM | Lagring per flis | Minne, 1 flis | Minne, fullt ark | Minne per flis | JS-heap per flis | Blader per flis |
|---|---|---|---|---|---|---|---|---|
| Oslo (by) | 4,6 MB | 2,7 MB | 5,0 MB | 270 MB | 604 MB (16) | 22 MB | 2,2 MB | 9 195 |
| Vardåsen (skog, forstad) | 3,3 MB | 2,7 MB | 6,0 MB | 209 MB | 383 MB (16) | 12 MB | 1,2 MB | 4 639 |
| Rondvassbu (høyfjell) | 1,9 MB | 2,6 MB | 4,5 MB | 176 MB | 335 MB (16) | 11 MB | 1,2 MB | 5 575 |
| Henningsvær (skjærgård) | 1,6 MB | 3,0 MB | 1,5 MB | 167 MB | 255 MB (14) | 7–11 MB | 0,9 MB | 3 881 |

**Minnet.** En flis i indeksen er ikke gratis: 11–22 MB, og nesten alt ligger
utenfor JS-heapen — bladene er løsrevne DOM-elementer (4 600–17 500 noder per
flis), pluss det utpakkede DEM-et (2,7 MB Float32). Antall MONTERTE noder står
stille (Vardåsen: 3 100 → 4 600 fra 1 til 16 fliser), så tegnekostnaden følger
ikke arket; minnet gjør det. De tre første naboene er dyrest (Vardåsen: 23 MB
hver, deretter ~9), fordi de står i margen rundt utsnittet. Et fullt byark er
600 MB i rendereren, mot 270 for én flis. Det er dagens tak (32 × 32 km) som
gir det tallet, og pilene kan alt nå det; autofliser ville nådd det uten et
trykk.

**Lagringen.** 4,5–6 MB per 8 km-flis på land, 1,5 MB der DEM-et er mest sjø
(IndexedDB komprimerer det flate). Et fullt ark er 72–95 MB. Arket har et tak;
lagringen har ikke: `pruneAutoTiles` ble ukalt i v8.0.6 og er slettet, så flisene blir
liggende til brukeren sletter kartet. Med autofliser er det ikke lenger
brukeren som har bestilt dem.

**Det som utløser et bygg er ikke målt i lab, og kan ikke måles der.** Regelen
finnes alt, i nabo-varmingen (`velgVarmeRetninger`: en arkkant i bildet, kartet
i ro i 1,5 s, høyst to retninger, ikke i oversikt). Spørsmålet er hvor ofte den
peker på en flis brukeren faktisk ville hatt. Fra v10.0.3 teller appen det
(`lib/autoflisMaaling.js`): hver flis regelen peker på, hver flis som bestilles
med en pil, og hvor mange av de bestilte regelen hadde pekt på først.
Utvikler-fana viser «N foreslått · M bygd · K treff». K / N er andelen av
autobyggene som ville vært ønsket; K / M er hvor mange pil-trykk de ville spart.

**Det tallene sier før feltmålingen er inne:**
1. Indeksen må kunne slippe en flis. I dag holdes alle flisene på arket til
   kartet lukkes. Med autofliser trengs en regel som tar flisene lengst fra
   utsnittet ut av indeksen (de ligger i IndexedDB og settes inn igjen på
   0,1–0,3 s per flis her, mer på en telefon), ellers er det byarket på 600 MB som blir normalen.
2. DEM-et til en flis utenfor utsnittet trenger ikke stå utpakket.
3. Auto-bygde fliser må kunne ryddes uten at brukeren gjør det — men ikke med
   den gamle `pruneAutoTiles`, som slettet kanten av andre ark. Merket `isAuto`
   skiller dem ikke fra pil-bygde i dag.
4. Regelen bør ikke bygge før K / N er kjent. Er den lav, er svaret å varme
   (som nå) og la pila bygge.

### Gjort i v10.0.4

Punkt 1–3 over, uten at noe bygges automatisk. Bare flisene nær utsnittet står
i indeksen (`lib/arkRekkevidde.js`: inn innen 0,25 flisbredder, ut over 0,75),
og høydemodellen følger flisa. Målt på ark med 16 fliser à 8 km: Oslo 604 →
355 MB, Vardåsen 383 → 271 MB, med tre fliser i indeksen. Oversikten holder
fortsatt hele arket. Stifinneren, 3D og eksporten holder arket helt mens de
er i bruk. Auto-bygde fliser har merket `autoBygd` og ryddes per ark når det
nærmer seg taket (usett i sju dager); ingenting setter merket ennå.

### Gjort i v10.1.0

Autobygget, bak preferansen «Utvid kartet av seg selv» (av som standard).
Punkt 4 er løst med bryteren i stedet for å vente på K / N: den som slår den
på, har bestilt oppførselen, og felttelleren går videre for dem som ikke har
det. Regelen (`lib/autoBygg.js`) bygger det pila i retningen ville bygd når
flisene er varmet og kartet har ligget i ro 2,5 s til: høyst fire fliser per
bygg, tolv per økt, og kartet må flyttes mellom to bygg. Flisene merkes
`autoBygd` og ryddes av regelen fra v10.0.4. Prøvd i Chromium på et 3 × 3-ark
ved Vardåsen: tre fliser bygd uten trykk, og arket sto stille de neste 15 s.

# Dokka, snarveier, ark, menyer, temaer og paneler

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).
Sier to avsnitt hver sin ting, gjelder det med høyest versjonsnummer.

## kartflata i v9: dokka, ren kartflate, ett materiale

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

## FUNKSJON og INNSTILLING er to ulike ting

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

## «Nytt turkart» spør om GPS, «Mine kart» bygger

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

## systemets aksentfarge toner KULØR, aldri lyshet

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

## lag-tellingen kommer fra BYGGEREN, ikke DOM-en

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

## Høydelinja (v10.2.0)

Flisa «Høydelinje» i punkt-arket tegner alt på samme høyde
(`lib/hoydelinje.js`, ren; `useHoydelinje.js`). Den regnes av DEM-et i hver flis
som står i indeksen, på et grovt rutenett, så den følger skyven. Strekbredden
settes i meter av zoomen når kartet er i ro: `vector-effect` ser ikke kamera-
transformen, som ligger på HTML-laget.

**Skriften har også et GULV (`TEKST_GULV_PX_PER_MM`):** i oversikten løftes den
til lesbar størrelse, og navnevalget regner med samme faktor og slipper fram
færre navn.

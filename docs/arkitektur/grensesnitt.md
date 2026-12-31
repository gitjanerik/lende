# Dokka, snarveier, ark, menyer, temaer og paneler

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).

Innhold (søk på overskriften): Funksjon eller innstilling · Dokka: plass i kartflata · Dokka: skuffa
· Dokka: måling og høyder · Dokka: sortering · Dokka: knottene · Ren kartflate · Kartflatas
materiale og topprada · Linjalen · Posisjon og GPS-merke · Kompass · Ruter i bildet · Høydeprofil langs ruta · Hovedmenyen ·
Skuffer og tekststørrelse · Valg-fanene · Strek og relieff · Tema-bytte og Natt · Temaer og
aksentfarge · Lag-telling · Lagrede stier · Ta med i fila · Stjerneringen · Søk · Punkt-arket ·
Modus-paneler · Sletta: ruteplanleggeren · 404 · Høydelinja · Skriftens gulv

«Bestilt» markerer eierens beslutninger; de skal ikke snus uten at eieren ber om det. «Prøvd og
forlatt» er løsninger som er lette å finne opp på nytt.

## Funksjon eller innstilling

- **Alt man gjør med kartet er en snarvei; Valg-skuffa er bare innstillinger.** Katalogen er
  `lib/snarveier.js`: GPS, Rute, Runde, Mål, 3D, Skrå, Merk, Spor, Lagret, Natt, Info, Valg, Chat. For noe
  nytt er spørsmålet hvilken av de to det er, ikke hvilken fane som har plass.
- **En innstilling gjelder enten arket eller brukeren.** Gjelder den brukeren («meg»), hører den
  hjemme i fana Preferanser.
- **Id-ene er stabile, etikettene er korte.** Id `annotering` heter «Merk», `sporing` «Spor»,
  `stier` «Lagret», `hjelp` «Info», `innstillinger` «Valg». Ikke døp om en id: brukernes lagrede
  rekkefølge bruker den.
- **Etiketten er høyst fem tegn.** Den lengste setter kolonnebredden for alle. «Lagret» er et
  bestilt unntak. Fullt navn står i `aria`.
- **«Lagret» er arkivet; «Rute», «Runde», «Merk» og «Spor» er handlinger.** Etiketten er «Rute» og
  ikke «Stifinner», så den ikke leses som «Stier».
- **`kunEgne` skjuler Merk, Spor og Lagret på demokart, `kunChat` skjuler Chat uten invitasjon.**
  `flettSynligRekkefolge` bevarer plassen til de skjulte.
- **En ny id legges ved naboen sin, ikke bakerst.** `normaliserRekkefolge` setter den rett bak
  nærmeste katalog-forgjenger brukeren har. Prøvd og forlatt: nærmeste etterfølger, fordi den dyttet
  hele katalogen foran «Info» hos dem som hadde den først.

## Dokka: plass i kartflata

Bestilt (v9.0.0): snarveiene står i bunnen, og skuffa åpnes oppover. Tommelen når dit, arkene de
åpner kommer fra samme kant, og toppen av kartet er der man leser det man går mot.

- **Dokka står bare når kartet er i ro** (`dokkSynlig` i MapView). Et bunn-ark, måling, Stifinner,
  søk, stedsmerke-modus, høydelinja eller et bygg tar plassen. Den er bak `v-if` og monteres
  sammenlagt igjen. På desktop er Valg et sidepanel og kolliderer ikke.
- **Et ark som åpnes legger raden sammen** (watch på `apneArk`). Det trengs selv med `v-if`, for
  sidepanelet og tegnforklaringen.
- **`@hoyde` og `@bredde` sender aldri 0.** Dokka måler seg ett bilde etter montering, og en null
  ville sluppet linjal og kompass ned og opp igjen hver gang et ark lukkes.
- **Alt nytt i bunnen regner fra `--dokk-fri`**, som er første ledige høyde over dokka, linjalen og
  kompasset. Ikke bruk et fast tall. `--dokk-bunn` er dokkas egen avstand til skjermkanten.
- **Linjalen og kompasset hviler over dokka** (`restPx` i `useFloatAboveSheets`), men ved siden av
  den når det er minst 200 px siderom (`DOKK_SIDEROM_PX`, `dokkLofter`).
- **Åpen dokke skjuler linjal, kompass og lende-piler** (`snarveiApen` i `bunnSkjult`). Cellene er
  halvgjennomsiktige, så z-indeks alene holder ikke.
- **Lende-pilenes frie flate følger krommet** (`rammeChrome` i `useMapExtend`). `EDGE_FRAME_CHROME`
  er bare reserven.
- **Innsjø-knappene på kartet skjules under krommet** (`hindringSelektorer` på `use3dEntry`). De er
  HTML på kartflata; uten det skinner «Dybde» gjennom snarveiene og tar trykket. Navnene i SVG-en
  viker for dokka gjennom `[data-dokk]:not([inert]) .snarvei-pille`.
- **`snarveiRadStyle` er et bånd i full bredde, ikke `left: 50%`.** En absolutt boks med `left: 50%`
  og `right: auto` får bare halve skjermen som tilgjengelig bredde, og innholdet brytes til to
  linjer. `mapCenterStyle` er bare for bokser som ikke kan bryte.

## Dokka: skuffa

Komponenten er `SnarveiRad.vue`; regnestykkene er rene i `lib/snarveier.js`.

- **Tre stillinger:** sammenlagt (én rad), alle radene, og knottene (`SNARVEI_NIVAER` = 2).
- **Åpne går ett nivå, legge sammen går i ett steg** (`draSpenn`). Bestilt. Spennet klemmes mens
  fingeren er nede, så et langt sveip viser at det stopper på nivå 1. `draSpenn` vet ikke at «åpne»
  er opp på skjermen.
- **Høyden følger fingeren, og slippet dokker** med `pickSnapTarget` fra `useDraggableDrawer`, som
  hvert bunn-ark. Divisoren er det største av vokse-rommet og `DRA_MIN_PX` (72): med én rad er
  vokse-rommet nesten null.
- **Hele pilla er gripeflate, og et trykk på håndtaket åpner neste nivå.** Fra det øverste legger
  det sammen. Uten trykket krever snarveiene bak første rad et drag (WCAG 2.5.7). Et drag svelger
  sitt eget klikk (`sluk`). Unntatt fra gripeflata er knott-panelet, sorteringen og rulleflata når den
  ruller.
- **Håndtaket er en ekte `<button>`.** Pil opp åpner ett nivå, pil ned legger sammen (SC 2.1.1).
  Trykkflata på 44 px vokser bare inn i pilla.
- **Fem snarveier i første rad** (`MAKS_I_RAD`): Posisjon, Rute, 3D, Måling og Lagret, også når flere
  får plass. I liggende står alle på én rad. Den som har sortert selv, beholder sin rekkefølge.
- **Navnene står alltid.** Draget avdekker bare flere rader.
- **Bevegelsen lyttes på `window`, ikke med `setPointerCapture`.** Fangst sender `click` til pilla i
  stedet for knappen. `select-none` og `touch-none` må stå, ellers starter nettleseren sitt eget
  drag og sender `pointercancel`.
- **Under 16 px (`TAPP_PX`) er bevegelsen fortsatt et trykk.** `sluk`-flagget stopper klikket etter
  et ekte drag og nullstilles flere steder; mister du ett av dem, dør neste trykk.
- **Pilla har verken flate, ramme eller marg; cellene bærer flata** (v9.0.10). Håndtaket er en strek
  med glorie (`--ramme`, `--ramme-glorie`, byttet av `.snarvei-pille--kartmork`). Gitterets 2 px
  polstring er plass til fokusringen og sorteringens stiplede kant, som ellers klippes.
- **Prøvd og forlatt rundt pilla:** SVG-ramme med bule, bule fylt med skiva, strek bare mot kartet
  og invertert `backdrop-filter`. `mix-blend-mode` virker ikke, fordi `z-index` på dokka isolerer
  blandingen.
- **Pilla har et tak, og håndtaket står utenfor rulleflata** (`PILLE_MAKS_H`, alt mellom topprada og
  bunnkanten). Ved 200 % tekst er innholdet høyere enn skjermen, og håndtaket er veien ut. `min-h-0`
  på rulleflata må stå, ellers nekter flex-boksen å krympe.
- **`touch-action` og drag følges ad i `rullbar`.** Når innholdet ruller, er flata `pan-y` og et
  trykk der starter ikke et drag. Faller de fra hverandre, kan man enten ikke rulle eller så legger
  skuffa seg sammen.
- **«Sorter snarveier» og «Stil» står over pilla på nivå 1.** «Stil» hopper rett til knottene. Begge
  toner ut mot nivå 2.

## Dokka: måling og høyder

- **Gitteret har faste, like kolonner.** Antallet regnes av den bredeste cella (`antallKolonner`) og
  er likt i alle stillinger, så raden ikke stokker om.
- **Høyder må leses med `height: auto`** (`maaler`-flagget). Et gitter med fast høyde strekker
  cellene til containeren, og målingen gir tilbake tallet du satte.
- **Den sammenlagte høyden regnes av første celle pluss polstring.** Med `height: auto` står alle
  radene der, så gitterets høyde er alltid full høyde.
- **Budsjettet er viewporten minus kantene, ikke en forelder.** Pilla er `max-content`; måler du
  forelderen, måler du radens egen bredde.
- **Cellene måles synlige**, med pilla `visibility: hidden` ett bilde. `passFaktor` settes til 1 før
  bredden leses.
- **`zoom` står på cella, ikke på raden.** En zoomet rad skalerer også gap og polstring, og da måles
  budsjett og innhold i ulike enheter.
- **Ny måling ved tekstskala, font, vindusbredde, rotasjon og endret sett — ikke ved endret
  rekkefølge.** Ellers mister piltast-sorteringen fokus.
- **I liggende står alt på én rad** og krympes ned med `passSkala` (gulv 0,35).

## Dokka: sortering

- **Sorteringen skjer i raden selv** (`sorterer`), med pilla låst åpen. Håndtaket byttes med
  «Tilbakestill» og «Ferdig».
- **Tre veier må finnes:** dra cella, trykk cella og så plassen (SC 2.5.7), og piltastene (SC
  2.1.1). Flyttingen meldes i et `sr-only`-felt (SC 4.1.3).
- **Ingenting flytter seg i lista før fingeren slippes.** Cella man holder følger fingeren, et
  stiplet spøkelse viser hvor den lå, naboene glir med transform. Prøvd og forlatt: live-sortering,
  fordi det eneste som sto stille var det man holdt i.

## Dokka: knottene

- **Nivå 2 er en snarvei til Stil-fana, ikke en andre bolig.** Der står de to man rører mens man
  går: strek og relieff-styrke, med tannhjul inn til hver sin seksjon. Kommer en ny knott, hører den
  hjemme i Stil-fana.
- **Tannhjulet ruller med `offsetTop` mot rulleflata, ikke `scrollIntoView`**
  (`apneKartstilSeksjon`, ankrene `[data-stil-seksjon]`). Rulleflata må være `position: relative`.
  `scrollIntoView` kan rulle MapViews rot, og en delta fra `getBoundingClientRect` er i feil enhet
  inne i et `zoom`-lag.
- **En tilstands-klasse må være minst like spesifikk som regelen den slår.** `.pa` (0,1,0) taper mot
  `.pille button` (0,1,1), og feilen er usynlig i mørkt tema.

## Ren kartflate

Ett trykk på tomt kart skjuler topprada, dokka, lende-pilene og desktop-søyla; ett til henter alt
tilbake (`renFlate`, `vippRenFlate`). Et stedsmerke, et kulturminne, en stasjon eller en lagret sti
under fingeren går foran. Linjalen og GPS-merket står, og kompasset står når arket ikke vender mot
nord.

- **Et trykk krever under 8 px og 450 ms** (`lib/rentTapp.js`), for en mus-panorering ender også i
  `click`.
- **Vippen venter 320 ms** (dobbelttrykk-vinduet i kameraet er 300) og avlyses av neste
  `pointerdown`. Et dobbelttrykk skal zoome, ikke blinke.
- **Tilstanden lagres ikke, og alt som trenger krommet henter det tilbake** (`watch(dokkSynlig)`).
  Ingen skal åpne et kart uten knapper.
- **`H` på kartflata gjør det samme, og `Escape` henter krommet tilbake** (SC 2.1.1).

## Kartflatas materiale og topprada

- **Krommet over kartet er kart-skiva, i UI-temaets valør** (`uiMork` → `kartFlateStil`,
  `lib/kartFlate.js`): hamburger, søk, kompass, dokke, hint. Unntaket er linjalen, som følger arket
  (`isDark`).
- **Dokka kan derfor stå i motsatt valør av arket** (`kartMork`). Da er alfaen 0,86
  (`KART_SKIVE_LETT_KRYSS`) i stedet for 0,68. Med 0,68 målte blekket 2,8:1, med 0,86 5,3:1.
  `kartFlate.test.js` måler begge.
- **Slottene øverst regnes fra `--ovl-top`** (`style.css`), som vokser med `--ui-skala`. Et fast
  tall treffer bare ved 100 % tekst.
- **`.treff-44` gir små knapper 44 px trykkflate, men setter `position: relative`** og slår Tailwinds
  `absolute`. En absolutt plassert knapp trenger derfor en innpakning.
- **Hamburgeren viker for et ark i full høyde** (`arkDekkerTopp`). Den ligger på z-205 i `body` og
  ville ellers stått oppå arket.
- **Hamburgeren flyttes aldri i DOM-en.** Den er `fixed` og plassert etter en plassholder. Flyttes
  den, kanselleres animasjonen til kryss. Koordinaten må deles på skalaen, fordi knappen bærer
  `zoom`. Observeren må se hele forelderkjeden, siden plassholderen selv aldri endrer størrelse.
- **Ringen rundt hamburgeren er nedtellingen for «Hold skjermen våken».** Den står der fordi
  menyen er lukket når man går. En full ring leses som en kantlinje, så prikken i enden av buen
  puster. Den er HTML og ikke SVG, så pulsen går på compositoren. Prikken går bak minuttallet når
  7–18 % av tiden er igjen, og det er med vilje: da er tallet det viktigste.

## Linjalen

- **Ingen boks.** Strek og tall tegnes rett på arket i arkets blekk med glorie i arkets valør
  (`MapScaleAttribution`).
- **Gloria er `text-shadow`, ikke `-webkit-text-stroke`.** En strek spiser av bokstaven innenfra, og
  kreditten er 9 px.
- **Bare tallet følger tekststørrelsen.** Streken er en fysisk lengde og ville løyet om avstanden.
  ODbL-kreditten står fast.

## Posisjon og GPS-merke

- **Knappen svarer på «hvor er jeg?», ikke bare av og på.** Første trykk slår på og sentrerer når
  første fix kommer. Står merket over 64 px (`SENTRERT_PX`) fra midten, sentrerer neste trykk. Står
  det i midten, slår trykket av.
- **En posisjon utenfor arket sentreres ikke.** Der svarer banneret.
- **Merket** (`lib/brukerPrikk.js`) er 18 px med 3 px hvit ring. Det pulser tre ganger på
  oppfordring (4,8 s) og ikke evig: en evig puls slutter man å se, og den holder skjermen opptatt.
- **Kurs-nesa tegnes bare i fart** (`KURS_MIN_MS` = 0,7) og leser GPS-kursen. Kursen er sann nord,
  arket kartnord; forskjellen er `nordRotasjon`. Prøvd og forlatt: kompass-kjegle, fordi den drev
  når man sto stille.

## Kompass

- **Nåla står nede til høyre, på linje med linjalen** (`KompassKnapp.vue`), bare på
  berøringsenheter. Desktop har retningsrosa. Den skjules når dokka er åpen eller et ark er oppe.
- **Prøvd og forlatt:** topprada, snarvei-raden, linjal-boksen og en egen FAB.
- **Et trykk vrir bare arket mot nord** (`rotateTo(nordRotasjon)`), rundt midten av skjermen.
  Zoom-ut i tillegg er et valg i Preferanser (`useKompassNord`, av): den som bare har mistet
  retningen, skal ikke miste nærbildet.
- **Langt trykk gjør det motsatte av innstillingen.** Knappen vet ikke hva de to er; den sender
  `{ motsatt }`, og MapView avgjør. Regelen skal bo ett sted.
- **Den gule ringen under holdet må stå**, ellers kan ingen finne gesten.
- **Knappen er peker-drevet (`useLongPress`).** Enter og mellomrom er lagt inn for hånd, og
  `contextmenu` er holdet. `el.click()` gjør ingenting, så en røyk-sjekk må bruke en ekte
  pekersekvens.
- **`rotateTo` animerer bare når kalleren ber om det.** Retningsrosa kaller den per `input`, og en
  transition per verdi legger kartet et steg bak håndtaket.

## Ruter i bildet

- **`visHeleRuta` legger alle forslagene i den frie flata under panelet**, og igjen når panelet
  vokser de første sekundene. Et alternativ i nord lå ellers bak panelet man velger det fra. Kartet
  zoomes bare ut.
- **Minimert panel (`fyll: true`) zoomer inn til ruta fyller flata**, men aldri forbi zoomen
  brukeren hadde (`ruteTak`), og ikke når brukeren har rørt kartet siden (`ruteRort`).

## Høydeprofil langs ruta

- **Inngangen er miniprofilen i rute- og følge-panelet** (`ProfilKnapp`). Profilen er
  `TrackElevationSheet` med `langsRuta`, ikke en egen komponent. Tilstanden bor i `useRuteprofil`,
  regnestykkene i `lib/ruteStigning.js`.
- **Ruta er farget etter stigning bare mens profilen er åpen.** Ellers bærer streken fargen som
  skiller forslagene, og forklaringen på trinnene står i profilen. Panelet og profilen er aldri åpne
  samtidig.
- **Stigningen er en rett linje tilpasset høydene i 100 m**, ikke forskjellen mellom to punkter.
  Høydemodellen er lagret i 10 m, og en sti som ligger noen meter feil i en li gir 1–2 m høydefeil:
  2–3 prosentpoeng over 100 m, 7 over 30 m. En strekning under 80 m (eller 1 % av ruta) går inn i
  naboen, så avlesningen kan vise et brattere tall enn fargen.
- **Tre trinn: under 10 %, 10–25 % og over 25 %**, likt for opp og ned. Lysheten faller for hvert
  trinn, og «Middels» og «Bratt» har tverrstreker, så fargen aldri er eneste signal (SC 1.4.1). Den
  mørke kanten skiller ruta fra stiene.
- **Merket i kartet er HTML over kartlaget og flyttes med transform.** Et element i SVG-en ville malt
  arket på nytt for hvert bilde.
- **Havner merket utenfor den frie flata, flytter kartet seg når fingeren har hvilt i 250 ms**, uten
  å endre zoomen. `friKartflate` er samme mål som `visHeleRuta` bruker.
- **Høyden leses over alle flisene i indeksen**, og panelets stigningstall går samme vei. Et stykke
  uten høyde får rutas vanlige farge. Uten høyde i det hele tatt finnes ingen profil.

## Hovedmenyen

`AppMenu.vue` er montert én gang i `App.vue` og styres av `useAppMenu`.

- **Tre valg øverst (v9.0.36):** «Nytt turkart» (`.am-nytt`, menyens ene fylte flate) åpner skjemaet
  `MapPickerContent`; «Kart der du står» (`.am-snarvei`, omriss) bygger fra GPS; «Mine kart»
  (`.am-kart`) er bare lista.
- **Nederst står Om, Utseende og Preferanser på én rad** (`BUNNRAD`). Bestilt: fargene skal ikke
  vises før man ber om dem. Hver åpner en `AppModal`. «Hold skjermen våken» blir i menyen, fordi den
  er en funksjon.
- **«Utseende» (`UtseendeInnhold.vue`) eier tema, hovedfarge, tekststørrelse og skriften på kartet.**
  Skriften sto i Stil-fana, men er global og hører til brukeren. Den byttes direkte på et åpent kart.
- **«Preferanser» i menyen og i Valg-skuffa er de samme komponentene** (`DrawerPrefsTab`,
  `DrawerAboutTab`). De tar ingen props: all tilstand er modulnivå-singletons, ellers ville de to
  stedene sprikt. Utvikler-seksjonen gjelder et åpent kart og finnes bare i skuffa.
- **«Nytt turkart» åpner der brukeren er når posisjonen er kjent** (`lib/kjentPosisjon.js`): GPS-en på
  kartet går, eller tillatelsen er alt gitt. Den utløser aldri et tillatelsesspørsmål, og en feil er
  stille. Ellers starter det på demokartet (`lib/demokart.js`), som byggeskriptet også leser.
- **Menyen henter posisjonen, `MapLibrary` bygger.** En avvist tillatelse må sies der knappen står,
  mens framdrift, avbryt og navigasjon alt bor i «Mine kart». Koordinatene går i propen `byggFra`.
  Ikke lag en andre byggeflyt i menyen. Innsjølista i «Om appen» går samme vei, med navn og bredde i
  bestillingen.
- **`byggFra` er en engangs-nyttelast.** `watch(sheet)` nullstiller den når modalen lukkes; ellers
  bygger neste «Mine kart» kartet én gang til på det gamle stedet. Watchen i `MapLibrary` er
  `immediate`, fordi propen settes før monteringen.
- **GPS-feil har én kort tekst overalt** (`gpsFeilTekst`, `GpsFeilVarsel`), med X og rett under
  knappen. Bestilt. Prøvd og forlatt: et råd om låsikonet i velgeren, fordi to lengder på samme feil
  leses som to feil. Varselet måler i `em`, så det følger både menyens rot-font og modalens `zoom`
  uten å skalere to ganger.

## Skuffer og tekststørrelse

- **Funksjons-arkene deler skallet `FunksjonDrawer.vue`** (Måling, Sporing, Stedsmerker, Lagret). Et
  nytt panel er en instans, ikke en ny komponent.
- **Starthøyden er 45 % av skjermen, måling 30 %.** Måling skjer på kartet.
- **Håndtaket er en ekte knapp med `py-3`, i alle arkene.** Lik luft over og under er riktig enten
  arket henger fra toppen eller bunnen.
- **Alt innhold zoomes, A-knappen og X-en beholder 32 px** (`SkuffHeader`). De er veien tilbake fra
  et valg som gjorde alt større. `zoom` settes på etikett, tittel og kropp hver for seg, aldri på
  kontrollraden: den ville dyttet X-en ut av skjermen. `RenameMapDialog` følger samme regel for
  hånd.
- **`vw` og `vh` inne i et `zoom`-lag skaleres opp; `%` gjør det ikke.** Del på skalaen, eller bruk
  `max-w-full`.
- **`getBoundingClientRect` gir skjermpiksler, også inne i et `zoom`-lag.** Skal målet brukes til å
  plassere noe i laget, ta `clientWidth`; skal et fingerdrag bli til meter, del på zoomen.
  Utsnittsrammen i «Nytt turkart» ble dobbelt så stor som kartet sitt på 200 % av nettopp dette.
- **Tekststørrelsen er et spenn, 100–200 % i hele prosent** (`useUiTextScale` klemmer). Bestilt.
  A-knappen hopper mellom 100, 125, 150 og 200, viser den satte verdien nøyaktig og går til første
  hakk over den. Hakkene er knappens, ikke skalaens lovlige verdier.
- **Uten et eget valg følger skalaen enhetens skriftstørrelse** (`lib/systemSkrift.js`): nettleserens
  standardskrift, `env(preferred-text-scale)` i Chrome på Android og `-apple-system-body` på iPhone.
  Største av dem, aldri produktet, og den måles på nytt når appen får fokus. `html` er låst til 16 px,
  ellers ble `rem`-tekst forstørret to ganger. `<meta name="text-scale">` brukes ikke av samme grunn.
- **Slideren under «Utseende» setter skalaen på `change`, ikke `input`.** Per piksel ville sporet flyttet seg
  under tommelen. Tallet følger fingeren, i en boks reservert for den største verdien. En test må
  fyre `input` og `change` hver for seg; Playwrights `fill()` fyrer begge.
- **Chrome over kartet bruker `overleggSkala`, ikke brukerens skala.** Den har tak på 125 % i
  liggende, der høyden er knapp. `--ui-skala` på rota speiler den, så slottene og knappene regner
  likt.

## Valg-fanene

- **Tre faner: Vis (lagene), Stil og Del.** Det som gjelder brukeren og ikke arket, står bak
  «Preferanser» i skuffas topp, med seksjonene Appen, Nye kart og Utvikler (den siste bare på egne
  kart). Lista og tastaturet bor i `useValgFaner.js`.
- **Skuffa åpner på Vis første gang, og på sist brukte fane siden** (`lende-mapview-active-tab`).
  Preferanser huskes aldri. Nøkkelen lagrer seksjonen (`lag`, `kartstil`, `eksport`), med de samme
  verdiene som da det var seks faner.
- **Seksjonshodene i Preferanser er klistret i begge ender** (`ValgSeksjonHode.vue`), så de neste er
  synlige under en lang seksjon. Fra 150 % tekst ligger de i flyten, ellers spiser de skuffa.
- **En av/på-preferanse er en instans av `PrefBryterRad.vue`**, med forklaringen alltid synlig. En
  tekst som først kommer etter trykket kan ikke leses før man velger. Navnetetthet og underlaget for
  ruter er valg med flere verdier og har egen form.
- **Bryteren deler linje med tittelen, aldri med forklaringen**, og flytter seg under når tittelen
  ikke får plass. Som egen kolonne ga den fire ord per linje på 200 % tekst.
- **3D-flaggene (vær, nordlys, himmel) går gjennom localStorage** (`useDemoFlagg`, `DEMO_NOKLER`).
  `Viewer3D` leser dem ved montering, og en test holder nøklene like. Refen caches per nøkkel,
  ellers spriker to kallsteder. `lende-myk-rotasjon` står utenfor: der betyr `'0'` på.
- **Fana viser fem av strek-gruppene (`SYNLIGE_STREK`).** Lista i `strokeOverrides` skal stå urørt:
  den er kontrakten til MCP-verktøyet `juster_kart` og kartstilene.

## Strek og relieff

- **0 på relieff-slideren er av.** Det er ingen egen bryter, og fana og dokka bruker samme setter
  (`settSnarveiRelieff` i MapView). To flater med hver sin modell gjorde at man kunne dra styrken
  opp uten at noe skjedde.
- **Setteren skriver to ting:** av/på per kart og styrken globalt. Den nullstiller også
  `reliefAutoOff`, som monokrome temaer setter. Komponentene viser bare trinnet de får.
- **Relieff-stilen (skarp/mjuk) er global** (`useReliefSettings`). Per kart hoppet den tilbake hver
  gang appen byttet kart-id, for eksempel ved «Bygg på nytt». Den velges bare i Stil-fana, og
  naboflisene følger den.

## Tema-bytte og Natt

- **Paletten males først, relieffet etterpå** (`settTema` i `lib/kartflate/kartflate.js`,
  `lib/etterMaling.js`). Ligger begge i samme oppgave, får trykket ingen kvittering før alt er
  regnet ferdig.
- **`etterMaling` er to `requestAnimationFrame`.** `nextTick` venter på Vues kø, ikke på et bilde.
- **Et nytt bytte avbryter det ventende relieffet**, ellers stables bygginger for temaer som er
  forlatt.
- **Relieffet bygges bare om når blandingen snur** (`relieffBlanding`, `multiply`/`screen`), og
  båndene caches per blanding, så en vipp fram og tilbake er gratis. Flisene rives ikke.
- **`watch(storedDem)` skal bare gi DEM-et videre til kartflata.** Kobles den til temaet, er
  relieffet tilbake i den synkrone runden.
- **Snarveien viser handlingen, ikke tilstanden:** måne og «Natt» i lyst kart, sol og «Dag» i mørkt.
  Den har derfor ingen `aria-pressed` og ingen gul flate.

## Temaer og aksentfarge

- **Primærfargen er logoens gule** (`aksent-*` i `style.css`). Bestilt (v9.0.35). Fylte gule flater
  har mørk tekst: `text-on-aksent`, og `.on-aksent` på paneler. `.on-accent` er for mørke fyll og
  gir hvit tekst. De to er lette å forveksle.
- **I lyst tema er `aksent-50…400` gulbrune** (#6b4e00, #7a5a00): gult på papir er 1,3:1. Menyen har
  `--am-accent-tekst` av samme grunn.
- **Brukeren kan velge hovedfarge** (`HovedfargeValg.vue`, `lib/hovedfarge.js`). `lagPalett` utleder
  alle `aksent-*` per tema: kulør og metning beholdes, lysheten flyttes til WCAG 2.2 AA holder.
  Teksten på fyllet kan da bli HVIT, så bruk `text-on-aksent` og aldri en fast mørk farge.
  Standardfargen legger ikke på noe stilark, og er unntatt 3:1 i lyst tema fordi den er bestilt.
  `main.js` laster `useHovedfarge`, ellers males fargen først når «Utseende» åpnes.
- **Ingen opasitet på `text-aksent-*`.** Paletten er målt for hele farger. Dempet tekst er `text-ink-3`.
- **3D-visningen har klassen `paa-morkt`**, som gir de mørke aksenttrinnene også i lyst UI-tema.
- **Varsler er `orange-*` og stjernemerker `amber-*`.** Ikke bland dem inn i `aksent`.
- **Siktet, startprikken og målelinja på kartet er grønne med vilje.**
- **Systemets aksentfarge toner kuløren, aldri lysheten** (`lib/systemAksent.js`,
  `@supports`-blokker i `style.css` og `AppMenu.vue`):
  `oklch(from AccentColor 0.1767 min(c, 0.028) h)`. Fordi lysheten står fast, er kontrasten bundet for enhver farge, og testen sveiper 360
  kulører mot AA. Prøvd og forlatt: `color-mix`, fordi den flytter lysheten.
- **Et nytt tonet token må inn i `AKSENT_FLATER` eller `AKSENT_MENY`**, ellers måles det ikke.
- **`min(c, tak)`, ikke et fast tall.** En grå systemfarge skal gi en grå app; et fast tall ville
  gjort den rød.
- **Taket er per token.** Nær hvitt er det nesten ingen plass i sRGB, og utenfor sRGB spriker
  nettleserne. Lyst `surface-2` og `overlay` er derfor uten tone.
- **Porten tester hele uttrykket, ikke bare `AccentColor`.** Firefox hadde fargen (103) lenge før
  relativ syntaks (128).
- **Chromium støtter ikke `AccentColor`** (målt i 141), så Chrome på Android viser utonet utgave.
  Det er ikke en manglende implementasjon.
- **Menyen tones med, men bare flatene.** `--am-bg` er samme tone som lyst `--color-modal`, så de må
  følges ad. Tekst og den gule står fast.
- **Lyst `--am-dim` er #616558 av kontrasthensyn.** En lysere tone faller under AA på
  `--am-surface`. `--am-line` er ikke med i sveipen, fordi den aldri bærer tekst.
- **`<meta name="theme-color">` leser den malte bakgrunnen gjennom et 1 × 1-lerret.** En tonet flate
  serialiseres som `oklch(…)`, som status-baren ikke forstår.
- **Anti-flash-bakgrunnen i `index.html` ryddes først når `--color-app` er lesbar.** Blir den
  stående, slår den tonen; ryddes den for tidlig, blinker det.

## Lag-telling

- **Tallene kommer fra byggeren, ikke DOM-en** (`lib/lagTelling.js` → `meta.lagTellinger` →
  `DrawerLayersTab`). `mapBuilder` slår sammen geometri per stil og rute, og linjer tegnes to
  ganger, så en telling av elementer er feil i begge retninger. Å telle `M` i `d` løser bare det
  ene.
- **Tre kilder:** `counts[isomKode]`; `NAVNGITTE_TELLINGER` for punkt-symboler, der ISOM-koden blir
  stående på 0 og ikke skal leses; og `ekstra` for det som ikke klassifiseres (høydekurver, stup,
  DEM-sjø, veinummer, sjønavn, stedsnavn-nivåene). Uten `ekstra` står det «Høydekurver (0)» med
  tusen kurver på skjermen.
- **«(0)» er sett etter og fant ingenting, «(–)» er at ingen har sett etter** (kart bygget før
  v7.8.35). Kulturminner har også «(!)» når hentingen feilet.
- **Åtte lag viser bevisst ikke tall** (`UTEN_TELLING`): sti, høydekurver, navn, veinummer, GPS-spor
  og stedsnavn-nivåene. Bestilt. Tallene ligger fortsatt i meta, så det er bare visningen.
- **`metaFromSvgMeta` er en hviteliste.** Et nytt meta-felt som ikke står der er tomt på alle kart
  og ser ut som et dataproblem. `useMapLoadPipeline.test.js` fanger det.
- **`data-meta` står ikke på den monterte SVG-en.** En røyk-sjekk må hente arkfila
  (`/maps/<id>.svg`), og en sjekk med to grener må kjøres i begge.

## Lagrede stier

- **En lagret sti er geometri i `entry.stier[]`** (`lib/lagredeStier.js`, ren; `useLagredeStier.js`
  lagrer og tegner), med oppskriften ved siden av. Stinettet kan endre seg ved neste bygg, og en tur
  som stille blir en annen er verre enn ingen.
- **Å følge en går gjennom Stifinner** (`sti.brukLagret`), ikke en egen modus. Da virker
  følge-pillen, deling, 3D og chattens `aktivTur` av seg selv. `fulgtId` nulles når følge-modusen
  slutter.
- **«Lagret»-arket har fire faner:** Stier, Steder, Spor, Stjerner (`lib/lagret.js`,
  `apneLagret(fane)`). Det åpner på den ønskede fana, ellers på den første med innhold.
- **Stjerne-fana slår på kulturminne-lagene.** Navn og posisjon finnes bare på markørene;
  `useStjerneminner.tegnet` sier når de er tegnet.
- **Et trykk i kartet åpner Lagret med raden i fokus** (`apneLagret(fane, null, fokusId)`,
  `useFokusRad`). Stedsmerker og stier har `pointer-events: none`, og treffet regnes i `onMapClick`
  (`naermesteMarkor`, `stiNaerPunkt`). Et stjernemerket kulturminne går også hit; et umerket åpner
  arket sitt direkte.
- **«Mine kart» leser tellerne fra meta-storet** (`antallStier`, `antallStedsmerker`). Meta uten
  feltene bygges om én gang i `listMaps`.

## Ta med i fila

- **Ett valg per kart for alle utgangene** (`lib/taMed.js`), også nedlastingen i «Mine kart».
  Bestilt standard: stier og stjerner er med, stedsmerker og GPS-spor er ikke, fordi de er en
  dagbok.
- **Bildefilene tegner stier og stedsmerker på nytt i print-mm** (`lib/eksportMerker.js`), og
  `#lagrede-stier-layer` fjernes fra klonen. Skjerm-laget har streken delt på zoomen.
- **Pakka bærer `medtatt`**, og `lesKartPakke` slipper bare inn personlige felt
  (`PERSONLIGE_FELTER`) som står der. En fil uten lista strippes for dem.

## Stjerneringen

- **Ringen har et skjermgulv** (`stjerneRingSkala`, `RING_MIN_PX` = 40). Den er mm i bakke-meter og
  ville blitt noen få piksler i oversikten, der man leter etter favorittene.
- **Skalaen settes som SVG-attributt når zoomen har satt seg** (`settZoom`), aldri per bilde og ikke
  som CSS: skrivingen gjør kartlaget skittent.

## Søk

- **Et søkefelt bruker `:value` og `@input`, aldri `v-model`.** Androids tastatur holder ordet
  under skriving til mellomrom eller Enter, og `v-model` venter like lenge. Da sto feltet med
  «sollys» mens søket fortsatt var tomt. `components/sokefelt.test.js` passer på det.
- **Søket i «Om Lende» viser bare avsnittene med treff** (`visDeler` i `AboutContent.vue`).
  Turkart er flere skjermer lang, så et treff langt nede så ut som ingen treff.
- **Kartnavnet står nederst i søkepanelet, bare med tomt felt** (`data-kartnavn-rad`), med blyant
  for å døpe om. Mens man skriver, ville det hoppet med lista. Feltet har ikke lupe-ikon.
- **Taket på panelet regnes fra `--ovl-top`**, som vokser med teksten. Med et fast tall klippes
  siste treff ved 200 %.
- **`panToSettled` panorerer på nytt når flata endrer størrelse.** Tastaturet krymper viewporten;
  uten dette havner treffet nederst når det lukkes.
- **«strand» er en kategori** (`indekserStrender` i `useMapSearch`, ren regning i
  `lib/strandSok.js`). Strender dedupes for seg (`strand:<navn>`, navnløse på id), så de står ved
  siden av stedet med samme navn. Hovedpasset hopper over 556.
- **En navnløs strand låner navn:** ved sjøen bukta (`BUKT_RE`) og så vannet, ellers vannet eller
  elva og så bukta, til slutt nærmeste sted. Da er `vann` null, så navnet ikke gjentas.
- **Vanntemperaturen legges på radene i `useKartSok` (`strandTemp`), ikke i indeksen**, og bare for
  ferskvann. Stasjoner og målinger går gjennom `lib/hydroMaaling.js`, delt med målestasjons-laget og
  med samme cache-nøkler. Målingen caches med alle tre parameterne.

## Punkt-arket

- **Valgene bak «+ N valg» er like fliser i ett rutenett** (`FLIS`, `rutenett-tre` i
  `ContextMenuSheet.vue`). Et nytt valg er en flis til, ikke en rad. Rutenettet er `auto-fit` med
  minstebredde i rem, så kolonnene faller av seg selv ved stor tekst.
- **Bare stedsmerket (kode 999) finnes som merke.** Bestilt: knaus, stein, brønn og bro er fjernet.
  `useMapAnnotations.load` filtrerer dem bort, og de forsvinner ved neste lagring.
- **Ikke noe minikart.** Bestilt. Målestokk, ekvidistanse og kilder står i «Kartdata»
  (`data-kartfakta`).
- **«Sol i dag» regnes først når arket står** (`useSolHer.js`), i norsk tid uansett telefonens
  tidssone. Den venter høyst 6 s på fjellene rundt, viser ellers svaret uten dem og retter det når
  de kommer. Uten nett eller med datasparing brukes bare det som er lagret. Opphold under 10
  minutter slås sammen, og glimt under 5 minutter vises ikke. Uten høydedata er det ingen linje.
  Regnestykket står i [3d.md](3d.md). Lenken under åpner Sollys i 3D med nål på punktet, og
  vises først når svaret er klart.
- **`detachedDetailLayers` må stå**: Dybde-laget i `useLagStyring` kloner derfra.

## Modus-paneler

- **Alle modus-panelene har ett nøytralt materiale** (`.modus-panel` i `MapModeChips.vue`): måling,
  rutevalg, følger rute, nærhetsvarsel, søketreff, stedsmerke. Bestilt; egne farger per modus ble
  meldt som forstyrrende. Kartlag og turkortet i 3D bruker samme mørke flate som Info.
- **Fargen bæres av innholdet:** ruteprikken og primærknappen (`bg-aksent-600 text-on-aksent`).
  Sekundær tekst er `text-ink-2`/`-3`, varsler `text-orange-300`. Panelene skal ikke ha `on-aksent`
  eller `on-accent`, som låser blekket til en farget flate.
- **Krysset tar ikke en kolonne.** Det står absolutt i hjørnet, og bare linjene ved siden av viker
  (`kryssPlass`, delt på tekstskalaen fordi linjene bærer `zoom`).
- **3D-HUD-en har fire felt:** Tur x/y km (`fmtKmAv`), Tid igjen, Høyde, Stigning.
- **HUD-kolonnene er `minmax(0, auto)`, ikke like brøker.** Like kolonner klippet «1117 moh» på en 360
  px-telefon mens nabofeltet hadde luft.

## Sletta: ruteplanleggeren

Bestilt (v9.0.2). `/rute` med «Mine ruter», BRouter og grus-overlegget er borte. Ikke gjenopprett
den fordi du finner et spor. Det som står igjen med vilje:

- **Stifinner, Runde og MCP-verktøyene** er ruting på et kart. `buildRouteGpx` brukes av MCP.
- **Object store `gravelRoutes`** krever et versjonsløft av databasen å fjerne.
- **`/rute` og `/ruteplanlegger` sender til forsiden**, og oppstarten kjenner bare
  `lende-last-mode = 'kart'`.

## 404

- **Oppsamlingsruta `/:sti(.*)*` står sist i `router.js`.** GitHub Pages svarer med
  `index.html` på ukjente adresser. Siden er en lazy chunk, og virker uten nett fordi service
  workeren henter den ved installasjon.
- **Treffet i logoen regnes på SVG-en, ikke per punkt** (`naermeste`, 26 px, med vekt til hendlene).
  Punktene står så tett at 44 px flater ville overlappet.
- **Kurvene i `lib/logoKurver.js` er en egen tabell, og en test krever at de er like
  `public/icon.svg`.** Endres ikonet, må begge endres.

## Høydelinja

- **Flisa «Høydelinje» i punkt-arket tegner alt på samme høyde** (`lib/hoydelinje.js`, ren;
  `useHoydelinje.js`; `HoydelinjePanel.vue`). Et trykk i kartet flytter linja.
- **To rutenett:** et grovt (360 celler) mens skyven dras, og et finere (1200) når den har stått
  stille i 260 ms. Bare det grove rekker å følge fingeren.
- **Linja dekker flisene som står i indeksen** og regnes om når de endrer seg.
- **Strekbredden settes i meter av zoomen når kartet er i ro** (`--px`). `vector-effect` ser ikke
  kamera-transformen, som ligger på HTML-laget.

## Skriftens gulv

- **I oversikten løftes navnene til lesbar størrelse** (`TEKST_GULV_PX_PER_MM` = 2,7 i
  `lib/zoomKomp.js`, høyst seks ganger). Navnevalget regner med samme faktor og slipper fram færre
  navn. Kompensasjonen ved dyp zoom står i [kartflata.md](kartflata.md).

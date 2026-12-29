# MapView, uttrekk, røyktester og fasit

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).
Sier to avsnitt hver sin ting, gjelder det med høyest versjonsnummer.

## Viktige kommandoer

```bash
npm run dev        # Utviklingsserver (port 5173)
npm run test       # Vitest (~130 filer, tester ligger ved siden av kilden)
npm run build      # Produksjonsbygg
npm run mcp        # MCP-server (stdio) — kart/rute-verktøy for Claude
npm run fasit      # Fasit: seks ekte kart mot invarianter (krever nett, ~1 min)
npm run royk       # Røyktest: monterer MapView i Chromium og trykker på domenene
                   # (`-- --bare=<regex> --hoppbygg` kjører bare de sjekkene
                   # navnet matcher — til feilsøking av én sjekk, ikke som gate)
npm run royk:ruter # Alle ruter, alle redirects og boot-gjenopptaket i Chromium
npm run royk:n50ark # N50-arket med Overpass blokkert, mot ekte Kartverket (nett);
                   # bygger også gjennom appen
npm run royk:kartflate # Porten for kartflata: ni fliser i appen med berøring,
                   # noder i DOM-en og skrivinger per bilde, og utsnittet mot
                   # hele arket piksel for piksel. Mot dist/ — `npm run build` først
npm run navnediff  # Hva forsvant ut av MapView i denne endringen — og hvem overtok
npm run frie -- <fil>  # Refererer en fersk composable noe den ikke har fått inn?
npm run vedlikehold    # Sårbarheter, utdaterte pakker og versjonsdrift mellom
                       # de fire katalogene
npm run bygg:stjerner  # Baker stjernekatalogen for 3D-natthimmelen fra HYG.
                       # Kjør bare når utvalget eller stjernebildene endres.
npm run bygg:innsjodybder  # Baker maksdyp for NVEs dybdekartlagte innsjøer
                       # (kjøres i CI, bygg-innsjodybder.yml — NVE gir 403 her).
npm run boot:workers   # Starter Cloudflare-Workerne i workerd. Rører du src/lib
                       # eller mcp/headless.js, kjør denne — se «Workerne» under.
npm run mcp:protokoll  # Kjører MCP-protokollen mot lende-mcp i workerd:
                       # initialize → tools/list → tools/call. Rører du et
                       # verktøys skjema eller MCP-SDK-en, kjør denne.
```

## Arkitektur-gjeld og duplikater — LES DETTE FØR DU BYGGER NYTT

Denne seksjonen finnes fordi Claude starter hver økt blind og bare leser det
oppgaven tvinger fram. To nesten identiske 3D-scener levde side om side i
måneder (`tourScene` + `exploreScene`, slått sammen i v5.7.0) uten at det ble
oppdaget, rett og slett fordi ingen oppgave hadde begge filene i konteksten
samtidig. Står gjelden her, er den i synsfeltet fra første melding.

**Regelen: skal du bygge en ny variant av noe som finnes, les originalen
FØRST og spør om varianten egentlig er en OPSJON på originalen.**

Kjent gjeld, oppdatert etter hver leveranse som rører den:

- **`MapView.vue` er ~4 370 linjer** (v9.0.0) og er fortsatt appens største risiko: alt
  møtes der, og Claude ser bare utsnitt av den om gangen. Fem domener ble
  trukket ut i v5.8.0 — `use3dEntry.js` (3D-inngangen), `useKartDeling.js`
  (utgående deling), `useDeltTur.js` (innkommende tur-lenke),
  `useLagStyring.js` (lag/presets/dybde), `useGpsSpor.js` (GPS, opptak,
  høydeprofil), og `useKartKnotter.js`
  i v5.10.0 (strek/relieff/tekst-skala/font + FAB-panelene), og i v5.11.0
  `useNaerhetsvarsel.js` + `useMaaling.js`, og i v5.12.0 `useKartEksport.js`,
  `useTemaBytte.js` + `useGpsTips.js`, og `useKartSok.js` i v5.13.0 (fritekst-søk,
  highlight, panToSettled).
  **Sju av uttrekkene er SLETTET i v10.0.0**, fordi kartflata
  (`src/lib/kartflate/`) gjør jobben deres: `usePinchZoom`, `usePanGrenser`,
  `useGestPerf`, `useNavnLod`, `useViewportCull`, `useReliefRender` og
  `useGhostTiles`. Avsnitt lenger opp som navngir dem beskriver begrunnelser
  som fortsatt gjelder, ikke filer som finnes — se «Kartflata» nederst.
  **Opprydningen er ferdig, og fila har et kart øverst — les det først.**
  Det som står igjen er montering, livssyklus, komposisjonen av
  composable-kallene, modus-glue-en og malen.

  **Og én ting eieren la til (v5.16.0), som er en bedre begrunnelse enn
  «for mange avhengigheter»:** kode som møtes på tvers av domener HJELPER
  orienteringen når den ligger samlet i det sentrale viewet. Claude leser aldri
  hele kodebasen, men leser alltid noe av MapView — så et kryss som er synlig
  der er lettere å forstå enn ett som er skjult i en composable ingen oppgave
  tvinger fram. Målet er ikke færrest mulig linjer i MapView; det er at det som
  står der skal være det som fortjener å stå der.

  **To ting ble MÅLT og forkastet (v5.15.0) — ikke ta dem opp igjen uten nye
  argumenter:**
  1. *Stifinner-glue-en* (L1490–1700, 212 linjer): 23 avhengigheter. En
     composable med 23 deps er MapView med et lengre kallsted. Det er ikke en
     søm, det er et kryss der fire domener møtes (måling, annotering, sti,
     kontekstmeny). Skal den ut, må modus-maskinen formes om FØRST — en ekte
     refaktorering med atferdsrisiko på appens kjernefunksjon.
  2. *Drawer-ens 111 props* (fordelt på 8 `Drawer*Tab`-komponenter): ville
     spart ~60 mal-linjer (2 % av fila) mot å endre prop-kontrakten i åtte
     barn-komponenter. Feilmodusen er en feilstavet prop-sti → STILLE død
     funksjon, siden Vue ikke kaster på udefinerte props. Verktøyene her er
     svakest på nettopp det. Dårlig bytte. **Merk fra v5.10.0:** linjetallene her er anslag fra
  utsiden. FAB-blokka var anslått til 518 linjer og «ett domene», men inneholdt
  fire — knottene, standarder for nye kart, maks-fliser og navnespråk. Les
  blokka før du stoler på tallet, og følg sømmen framfor tallet.
  Rører du et domene som allerede er ute: gjør endringen i composable-en, ikke
  i MapView.

## Enkeltregler

- **RØYKTESTENS VARDÅSEN-KART CACHES, og nøkkelen er poenget (v6.5.24).**
  Byggingen henter Overpass + Kartverket og er både det dyreste steget og det
  eneste som kan feile fordi en tredjepart har en dårlig dag. Kartet er en ren
  funksjon av `src/lib` + `scripts/build-vardasen-svg.js` + avhengighetstreet i
  `package-lock.json`, og nøkkelen (`scripts/kartcache-nokkel.mjs`, med tester)
  er hashet over nøyaktig de filene. **Lockfila må inn UTEN appens egen
  versjon:** prosjektet bumper den i hver PR, så en rå hash av fila gir en
  nøkkel som endrer seg hver gang og en cache som ALDRI treffer. Det ble målt i
  CI-kjøringen som innførte cachen — samme filtall, ny hash, ingen kartkilde
  rørt. **`src/lib/tour3d/**` er UTE av nøkkelen med vilje:**
  3D-motoren LESER kartet, den lager det ikke — og det er 3D-PR-ene som trenger
  et ekte kart, så en nøkkel som tok med tour3d ville bommet på hver kjøring som
  har nytte av cachen. **Ingen `restore-keys`:** et delvis treff ville gitt et
  kart bygget av kode som ikke lenger finnes, altså grønne sjekker på et ark de
  ikke beskriver — samme felle som `--hoppbygg` finnes for å unngå. Rører du
  kart-pipelinen, bygges kartet på nytt av seg selv; trenger du en fersk bake
  uten å røre en kildefil, bump `NOKKEL_VERSJON`.

  **ET KART MED SYNTETISK DEM ER IKKE «DET EKTE KARTET» (v9.0.65).**
  Byggeskriptet kaster ikke når Kartverkets WCS er nede — det faller til
  syntetisk DEM og skriver et kart likevel. `harEkteDem` (samme fil som
  nøkkelen) avviser det både fersk bygd og fra cachen; ellers feiler
  relieff-sjekkene på en tredjeparts nedetid, og cachen bærer feilen videre.
  `royk:n50ark` hopper over av samme grunn (`scripts/wcsProbe.mjs`), men bare
  på 5xx, tidsavbrudd eller brutt forbindelse fra HVERT endepunkt: 4xx og 200
  betyr at tjenesten svarer, og da er en rød test vår.
  **Proben spør om et NYTT utsnitt hver gang (v9.0.66):** Kartverket har en
  Squid-cache foran WCS-en, og en fast adresse ble svart 200 derfra mens hver
  ekte henting ga 503. De to relieff-sjekkene i `royk` hopper over på samme
  vilkår (`hoppUtenHoydedata`): demokartet har ikke DEM-et lagret, appen henter
  det fra Kartverket når relieffet trenger det.

  **OG DEN MÅ FYLLES FRA MASTER, ellers er hele cachen pynt (v6.5.26).** Et
  kjørende workflow henter bare caches fra SIN EGEN gren eller fra
  standardgrena. Kjørte røyktesten bare på `pull_request` — som den gjorde i to
  dager — skrev hver PR kartet til en gren som ble slettet i det den ble merget,
  og neste PR bygde fra Overpass på nytt. Det ble målt på PR #373: full bygging,
  og så «Cache saved with key: royk-vardasen-v1-123-…» til ingen nytte. Derfor
  kjører jobben også på push til master, UTEN paths-filter — GitHub Actions
  støtter ikke YAML-ankere, og en kopiert sti-liste drifter fra originalen
  første gang noen legger til en sti bare ett sted. På master står dessuten
  `cancel-in-progress` av: der er jobben å FYLLE cachen, og en avbrutt kjøring
  skriver ingen.
- **Rutingen har sin egen røyktest (v5.22.7).** `npm run royk:ruter` går gjennom
  hver rute, hver redirect og boot-gjenopptaket i `router.js`. `npm run royk`
  monterer ÉN rute (`/kart/:id`) og sier ingenting om at `/about` lander på `/om`
  eller at `redirect: to => ({ name, query: to.query })` fortsatt beholder
  query-en. Begge går i `royktest.yml`. Merk at testen MÅ nullstille
  localStorage før hver navigasjon: et besøk på `/rute` fikk (til v9.0.2)
  ruteplanleggeren til å skrive `lende-last-mode`, og da sendte boot-hooken en
  senere fersk last av «/» videre — første utgave rapporterte det som at `/kart → /` var brutt i
  vue-router 5, og det var testen som forurenset seg selv.
- **Uttrekk fra MapView har to obligatoriske gater (v5.8.1).** Tre
  monteringsfeil under v5.8.0-uttrekket gikk gjennom BÅDE `npm run test`
  (1 978 tester) og `npm run build` uten en lyd — Vue-oppsettet kaster først
  ved montering, og et bygg monterer ingenting. Derfor:
  `npm run royk` (Chromium mot `/kart/vardasen`, trykker på hvert uttrukket
  domene, feiler på enhver JS-feil) fanger feil som KASTER;
  `npm run navnediff` (top-level-navn og composable-kall mot `origin/master`)
  fanger feil som forsvinner STILLE — en slettet watch, et kall ingen overtok.
  Villede slettinger kvitteres ut med `npm run navnediff -- --ok navn1,navn2`
  i PR-en som gjør dem, aldri ved å skru av jobben. **Legg til én røyk-sjekk
  per nytt uttrekk** (`SJEKKER`-lista i `scripts/royk-mapview.mjs`) — en sjekk
  skal TRYKKE på noe, ikke bare lete etter markup, og den skal FORLATE APPEN I
  NØYTRAL TILSTAND (måle-modus bytter ut fane-raden, og neste sjekk fant ikke
  3D-knappen). CI:
  `.github/workflows/royktest.yml`.
  **FAB-ene tåler ikke programmatiske klikk:** FabCluster (ankeret og knottene)
  er drevet av `pointerdown`/`pointerup` via useLongPress, så `el.click()` fra
  `page.evaluate` gjør ingenting. Bruk Playwright-locator (ekte peker-sekvens),
  eller `page.mouse.down()` + ventetid + `up()` for lang-trykk.
- **RØYKTESTEN KJØRER DELT PÅ TRE, OG DELINGEN ER RUNDGANG (v7.7.12).** Regelen
  over — én ny sjekk per uttrekk — gjør lista monotont lengre, og 65 sjekker i
  ÉN nettleser var oppe i ti minutter per PR. `--del=N/M` i
  `scripts/royk-mapview.mjs` kjører hver M-te sjekk; `royktest.yml` er fire
  jobber (`kart` → `del` ×3 + `ruter` → `royk`), og `royk` er en samlejobb som
  beholder navnet gren-beskyttelsen kan stå på. **Legger du til en sjekk, gjør du
  fortsatt bare det: en oppføring i `SJEKKER`.**

  **Fordelingen er `i % M` og IKKE sammenhengende blokker, fordi det er MÅLT.**
  De elleve 3D-sjekkene sto for 282 av 508 sekunder — 56 % av tida på 17 % av
  sjekkene — og de ligger ETTER HVERANDRE i lista, siden den vokser kronologisk.
  Tre sammenhengende tredjedeler ville lagt hele 3D-blokka i én jobb, og den
  jobben ville vært nesten like treg som dagens udelte kjøring. Rundgang sprer
  klyngen av seg selv og trenger ingen vedlikeholdt vekt-tabell. Tidene står i
  oppsummeringstabellen nettopp for at en klynge som vokser seg tung skal være
  til å se.

  **KARTET BYGGES I EN FORJOBB, ikke i hver del.** Delene kjører med
  `--ikkebyggkart`, så et tapt artefakt gir hoppede sjekker og ikke tre samtidige
  bygg mot Overpass — og alle tre delene svarer likt om de 22 `krever:
  'ektekart'`-sjekkene kjørte. `--lagkart` er forjobbens ene steg.

  **TO EKTE FEIL KOM UT AV DELINGEN, og begge er verdt å kjenne:**
  1. *Hver del starter på sin EGEN første sjekk.* Ventingen på et ferdig kart
     bodde i sjekk nummer én, og alle de andre arvet den ved å ligge bak den.
     Del 3 startet derfor på et halvferdig kart. `ventPåFerdigKart` er nå
     kjøre-løkkas, ikke én sjekks — i BÅDE delt og udelt kjøring.
  2. *Service worker-reloaden traff midt i sjekkene.* `sw.js` kaller
     `clients.claim()` og `main.js` reloader på `controllerchange`, så appen
     laster seg om igjen et ubestemt sted etter første `goto` i HVER kontekst.
     Udelt gikk det bra fordi de to første sjekkene er trege nok til at reloaden
     skjedde i skyggen av dem; delt startet del 3 rett i vinduet og fikk et
     element som nettopp fantes tilbake som null. Røyktesten kjører derfor med
     `serviceWorkers: 'block'` i ALLE kontekster — ingen sjekk måler den, og den
     ene som er i nærheten godtar «Kan ikke sjekke her.» som et gyldig svar.

  Og det delingen HVILER på: kontrakten sier alt at hver sjekk skal FORLATE
  APPEN I NØYTRAL TILSTAND. Delingen er den første håndhevingen den regelen har
  hatt. Ryker en sjekk bare når den kjøres delt, er det sjekken FØR den som ikke
  ryddet opp — en ekte feil, ikke en delings-artefakt.
- **`insertBefore`-fella: ANKERET MÅ VÆRE ET DIREKTE BARN (v7.4.0).**
  `svg.querySelector('[data-label]')` ser ut som «første navne-lag», men den
  FØRSTE `[data-label]` på et ekte kart er en NESTET node — `<g
  data-label="kontur-tall">` ligger inne i `<g data-layer="kontur">`.
  `insertBefore` svarer `NotFoundError` på en node som ikke er barn, og kastet
  tar med seg hele funksjonen det står i. Det har smelt to ganger: fredet-
  kulturminne-laget (`useHeritageLayers`, som nå bruker `appendChild`) og
  dybde-laget (`useLagStyring.dybdeAnker`, v7.4.0). Den siste var dyr å finne,
  for symptomet lå et helt annet sted: `applyLayerVisibility` kalles FØR
  `setMapTheme` i `bruksKartStil`, så kartstilen «Padling» — den eneste som slår
  på `dybde` — satte lagene, viste bryggene og stoppet uten å bytte tema eller
  bli markert. Feilen krever i tillegg et kart med Sjøkart-detaljlag, altså et
  kystkart. Trenger du en posisjon i z-rekka, plukk ankeret blant `svg.children`
  (`dybdeAnker` gjør det og er testet), og husk at `insertBefore(node, null)` er
  `appendChild`.
- **Hoisting-fella (v5.12.0):** `function foo()` er HOISTET, så noen kunne godt
  sende den inn i en composable lenger OPPE i fila. Flytter du den samme
  funksjonen ut, blir den en `const` fra en destrukturering — og den er ikke
  hoistet. `useMapLoadPipeline` fikk `applyTheme` som verdi og krasjet med
  «Cannot access before initialization» til kallet ble flyttet over pipelinen.
  Sjekk hvem som mottar funksjonen FØR du flytter den ut.
- **Sjekk frie variabler i den nye fila:** `npm run frie -- <fil>`. navnediff ser
  bare navn som forsvant fra MapView, ikke den motsatte retningen — at
  composable-en refererer noe som ble stående. Det skjedde to ganger under
  v5.12.0 (`withColophon`, og `wrapperRef`/`visibleLayers`).
- **TDZ-regelen:** sender du en verdi inn i en composable som deklareres lenger
  ned i fila, send en getter (`() => x`) — ikke verdien. To av de tre feilene
  over var dette. Må kallet stå etter en annen composable, skriv HVORFOR på
  kallstedet (se `useDeltTur`-kallet, som må stå etter `useArkFliser`).
- **`mapBuilder.js` er ~3 350 linjer** og gjør henting, klassifisering,
  geometri-sying og SVG-emittering i én fil. Ikke del den opp uten grunn, men
  legg nye kilder som egne `*Fetcher.js` + et lite klassifiseringssteg.
- **Ingen dubletter kjent i 3D** etter v5.7.0: én scene (`scene3d.js`), én
  viser (`Viewer3D.vue`), to rigger (`cameraRigs.js` = følge, `freeRig.js` =
  fri). Kommer det en tredje inngang til 3D, skal den være en OPSJON på
  `create3dScene`, ikke en ny scene.

## Fasit-suiten — kart-pipelinen mot ekte data

`node scripts/fasit-kart.js` bygger seks ekte kart og sjekker invarianter +
avvik mot `scripts/fasit/baseline.json`. Krever nett; kjører i CI
(`.github/workflows/fasit-kart.yml`), ikke i `npm run test`.

Stedene er valgt etter FEILKLASSE, ikke geografi: Vardåsen (referanse),
Kolstadøya (øyer = hull i vann), Strykenåsen (brutt stinett, elv, hovedvei),
Gjende (stor innsjø, DEM-nedskalering), Henningsvær (skjærgård/kystlinje),
Rondvassbu (høyfjell uten vegetasjon). Selve sjekkene bor i
`src/lib/kartFasit.js` og er enhetstestet offline — en sjekk som ikke virker
er verre enn ingen sjekk.

**Sluttlinja sier hvor mange kart som ble MÅLT (v10.0.2).** Feiler alle byggene,
står det «ingen av N kart kunne bygges — ingenting er målt», ikke «ingen brudd».
**Mot en annen kjøring (`--mot`) sammenlignes bare kart der BEGGE har ekte
høydedata** (`ikkeSammenlignbar` i `kartFasit.js`, `ekteDem` i rapporten): de to
kjøringene henter hvert sitt DEM, og et tidsavbrudd hos Kartverket i den ene
ga «konturKm 0 → 200» i OSM-bakens port. Slike kart, og kart referansen ikke
fikk bygd, står som «ikke målt»; er ingen målt, er kjøringen rød.

**Endrer du pipelinen og tallene flytter seg: LES DIFFEN før du kjører
`--oppdater`.** Fasiten er ikke noe som skal gjøres grønn; den er spørsmålet
«mente du dette?».

**Og `--oppdater` skal kjøres i CI, ikke lokalt (v5.18.3).** Den er bare korrekt
der ALLE kildene svarer. Herfra gir NVE 403, og en lokal `--oppdater` ville
skrevet en degradert pipelines tall inn som sannhet — stikk motsatt av hensikten.
Kjør fasit-workflowen med `oppdater`-haken i stedet; den commiter baselinen.
Nettopp dette skjedde: baselinen ble en gang tatt opp under NVE-nedetid, og da
NVE kom tilbake så det ut som en regresjon i seks kart.

Konsekvensen går også andre veien: baselinen beskriver pipelinen med ALLE kilder,
så `node scripts/fasit-kart.js` på en maskin der en kilde er blokkert vil vise
avvik i vann-tallene. Det er ikke en regresjon — sjekk loggen for
«NVE-innsjøer utilgjengelig» før du feilsøker noe annet. Advarsler (⚠) er datakvalitet i kildene — f.eks. en
Strava-sporet isrute over Rondvatnet — og feiler ikke bygget.

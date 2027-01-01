# MapView, uttrekk, røyktester og fasit

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).
Der står også kommandolista og hvilken port som hører til hvilken endring.

- [MapView: hva som skal stå der](#mapview-hva-som-skal-stå-der)
- [Frysvakten](#frysvakten)
- [Uttrekk fra MapView](#uttrekk-fra-mapview)
- [Feller når du flytter kode](#feller-når-du-flytter-kode)
- [Dubletter og store filer](#dubletter-og-store-filer)
- [Røyktesten: kjøre den lokalt](#røyktesten-kjøre-den-lokalt)
- [Røyktesten: skrive en sjekk](#røyktesten-skrive-en-sjekk)
- [Røyktesten i CI](#røyktesten-i-ci)
- [Røyk-kartet og cachen](#røyk-kartet-og-cachen)
- [Rutingens egen røyktest](#rutingens-egen-røyktest)
- [Fasit-suiten](#fasit-suiten)

## MapView: hva som skal stå der

- **`MapView.vue` er rundt 4 500 linjer og appens største risiko.** Alt møtes
  der, og man ser bare utsnitt av den. Fila har et kart øverst: les det først,
  men stol ikke på linjenumrene.
- **Målet er ikke færrest mulig linjer.** Montering, livssyklus, komposisjonen av
  composable-kallene, modus-glue-en og malen skal stå der. Et kryss mellom
  domener er lettere å forstå når det er synlig i det sentrale viewet enn skjult
  i en composable ingen oppgave tvinger fram.
- **Er domenet alt ute, gjør endringen i composable-en**, ikke i MapView. De bor i
  `src/composables/` (`use3dEntry`, `useKartDeling`, `useDeltTur`,
  `useLagStyring`, `useGpsSpor`, `useKartKnotter`, `useMaaling`,
  `useNaerhetsvarsel`, `useKartEksport`, `useTemaBytte`, `useKartSok`,
  `useKartflate`, `useArkFliser` m.fl.).
- **Forkastet: å trekke ut Stifinner-glue-en.** Den hadde 23 avhengigheter da den
  ble målt (v5.15.0). Det er et kryss mellom måling, annotering, sti og
  kontekstmeny, ikke en søm. Skal den ut, må modus-maskinen formes om først.
- **Forkastet: å samle skuffens props.** Målt til rundt 60 sparte mal-linjer mot
  en ny prop-kontrakt i alle `Drawer*Tab`-komponentene. En feilstavet prop-sti
  gir en stille død funksjon, for Vue kaster ikke på udefinerte props.

## Frysvakten

Lende åpner sist brukte kart ved oppstart. Et kart som henger, låser derfor
brukeren ute for godt, og eieren måtte en gang avinstallere appen (Oslo, v10.2.20).

- **`lib/frysvakt.js` holder et merke i `localStorage` mens et kart er åpent**, fornyet
  hvert andre sekund. Et merke eldre enn 5 s ved oppstart betyr at økta døde, og
  routeren går til forsiden, der `FrysVarsel` sier fra og gir loggen. Et ferskere
  merke er en annen fane. At kartet ligger i lista, sies bare når `MapLibrary` har lest det der (`@lest`).
- **`lende-boot-pending` fjernes først når kartet har vært i bruk i 6 s**, ikke når
  MapView monteres. Det tunge arbeidet kommer etter monteringen.
- **Merket rykkes ikke fram når skjermen har sluttet å tegne**, selv om koden går.
- **`[frys]`-linjene i perf-loggen** sier hvor lenge, i hvilket steg, siste trykk, og i
  Chrome hvilke funksjoner som tok tida (`long-animation-frame`). Et nytt tungt steg i
  lastingen skal ha sin egen `settSteg`.

- **`indeks` i perf-linja er søkeindeksen, ikke kartflata.** Den bygges i ett strekk rett etter
  første bilde. Strand-passet (`finnStrandVann`) sto for 156 s i Oslo på 6 km: 48 punkter per
  strand mot over en million hjørner i sjøkartets dybdeareal. Nå leses bare vannflater med
  `data-bbox` ved en strand, og ringene er delt i biter med egen boks. Sjøkartet er sperret i
  sandkassa, så et kart bygget der viser ikke slike feil: legg inn syntetisk `307` og `556`.

## Uttrekk fra MapView

- **To porter er obligatoriske: `npm run royk` og `npm run navnediff`.**
  Vue-oppsettet kaster først ved montering, så tester og bygg er grønne på en
  monteringsfeil. `royk` fanger det som kaster. `navnediff` fanger det som
  forsvinner stille: en slettet watch, et kall ingen overtok.
- **Villede slettinger kvitteres ut, jobben skrus aldri av.** Lokalt:
  `npm run navnediff -- --ok navn1,navn2`. I CI: en linje
  `Navnediff-ok: navn1, navn2` i PR-beskrivelsen.
- **Kjør `npm run frie -- <fil>` på den nye fila.** `navnediff` ser navn som
  forsvant fra MapView, ikke at composable-en refererer noe som ble stående.
- **3D-sjekkene er tregere når sola er oppe.** Viseren følger klokka, og i dagmodus tar et
  klikk uten GPU 3,1–3,6 s mot 0,65 s om natta (målt på én kjerne). Bruk `KLIKK_3D_MS`.
- **Legg til én røyk-sjekk per nytt uttrekk** (`SJEKKER` i
  `scripts/royk-mapview.mjs`).
- **Følg sømmen, ikke linjetallet.** Les blokka før du tror den er ett domene.

## Feller når du flytter kode

- **TDZ-regelen: send en getter, ikke verdien, når den er deklarert lenger ned.**

  ```js
  useNoe({ hoyde: () => hoyde.value })   // riktig: leses når den brukes
  useNoe({ hoyde })                      // kaster hvis `const hoyde` står under
  ```

  Må kallet stå etter en annen composable, skriv hvorfor på kallstedet.
  Eksempel: `useDeltTur` må stå etter `useArkFliser`.
- **Hoisting-fella: `function foo()` er hoistet, en `const` fra en
  destrukturering er det ikke.** Flyttes funksjonen ut i en composable, kan de
  som brukte den lenger opp i fila, få «Cannot access before initialization».
  Eksempel: `useMapLoadPipeline` får `applyTheme` som verdi, så kallet som lager
  `applyTheme`, må stå over pipelinen. Sjekk hvem som mottar funksjonen før du
  flytter den.
- **`insertBefore`-fella: ankeret må være et direkte barn.**
  `svg.querySelector('[data-label]')` ser ut som «første navnelag», men den
  første på et ekte kart er nestet: `<g data-label="kontur-tall">` ligger inne i
  `<g data-layer="kontur">`. Da kaster `insertBefore` `NotFoundError` og tar med
  seg hele funksjonen. Symptomet kan ligge et annet sted: kartstilen «Padling»
  satte lagene, men byttet ikke tema, fordi dybde-laget kastet midt i. Plukk
  ankeret blant `svg.children` (`dybdeAnker` i `useLagStyring` gjør det), eller
  bruk `appendChild`. `insertBefore(node, null)` er det samme som `appendChild`.

## Dubletter og store filer

- **Les originalen før du lager en variant, og spør om varianten er en opsjon på
  den.** To nesten like 3D-scener levde side om side i måneder fordi ingen
  oppgave åpnet begge filene.
- **3D har én scene, én viser og to rigger:** `create3dScene` (`scene3d.js`),
  `Viewer3D.vue`, `cameraRigs.js` (følge) og `freeRig.js` (fri). En ny inngang
  til 3D er en opsjon på `create3dScene`.
- **`mapBuilder.js` er rundt 3 200 linjer** og gjør klassifisering, geometri-sying
  og SVG i én fil. Ikke del den uten grunn. Legg nye kilder som egne
  `*Fetcher.js` og et lite klassifiseringssteg.

## Røyktesten: kjøre den lokalt

- **Mot et ferdig ekte kart, uten nett:**

  ```bash
  npm run royk -- --hoppbygg --ektekart --ikkebyggkart --kartcache=<fil.svg> --del=1/3 --port=4191
  ```

- **`--ektekart` uten `--ikkebyggkart` prøver å bygge kartet** mot Overpass og
  Kartverket når cachen ikke kan brukes. Går det ikke, kjøres demokartet, og
  sjekkene med `krever: 'ektekart'` hoppes over («⊘» i tabellen) uten at
  kjøringen blir rød. Uten `--ektekart` hoppes de alltid over. Les tabellen før
  du sier at alt er grønt.
- **Bruk en kopi som `--kartcache`.** Et kart som ikke duger (for lite, ikke SVG,
  syntetisk DEM), slettes fra stien.
- **`--hoppbygg` bruker `dist/` som den er.** Har du endret kode siden forrige
  `npm run build`, måler du den gamle.
- **`--bare=<regex>` kjører sjekkene navnet matcher.** Til feilsøking, ikke som
  port.
- **`--port` må være ulik for hver kjøring som går samtidig** (standard 4173).
- **Testen ser ikke ekte CORS-feil.** CORS-støy filtreres bort.

## Røyktesten: skrive en sjekk

- **En sjekk skal trykke på noe**, ikke bare lete etter markup.
- **En sjekk skal forlate appen i nøytral tilstand.** Ryker en sjekk bare i delt
  kjøring, er det sjekken før den som ikke ryddet opp. Det er en ekte feil.
- **Peker-drevne knapper reagerer ikke på `el.click()`** (FabCluster og
  KompassKnapp, via `useLongPress`). Bruk en Playwright-locator, eller
  `page.mouse.down()`, ventetid og `up()` for lang-trykk.
- **Syntetiske `TouchEvent`-er sendes videre som pekerhendelser**, og ett
  hjul-hakk er 64, fordi kartflata zoomer med utslaget.
- **En sjekk som måler navnevalget, stiller utsnittet selv**
  (`stillUtsnitt(page, zoom)`). Valget har budsjett og hysterese, så svaret
  følger ellers hvor forrige sjekk forlot kartet.
- **Trenger sjekken det ekte kartet, sett `krever: 'ektekart'`** og kontroller at
  domenets filer står i `MAA_HA_EKTEKART` i `scripts/trenger-ektekart.mjs`.
  Ellers bygges ikke kartet i PR-en som trenger det.
- **Ventingen på et ferdig kart (`ventPåFerdigKart`) hører til kjøreløkka.** Hver
  del starter på sin egen første sjekk.
- **Service workeren er blokkert i alle kontekster.** `sw.js` tar over siden og
  `main.js` laster den på nytt, og det traff midt i sjekkene.

## Røyktesten i CI

- **`royktest.yml` har jobbene `kart` → `del` ×3 og `ruter` → samlejobben
  `royk`.** Navnet `royk` er det gren-beskyttelsen kan stå på. Jobben `ruter`
  kjører `royk:ruter`, `royk:n50ark`, `royk:kartflate` og `navnediff`. En ny
  sjekk trenger bare en oppføring i `SJEKKER`.
- **Delingen er rundgang (`i % M`), ikke blokker.** 3D-sjekkene ligger etter
  hverandre i lista og sto for 56 % av tida på 17 % av sjekkene da det ble målt.
  Blokker ville lagt dem i én jobb.
- **Kartet bygges i forjobben `kart` (`--lagkart`).** Delene kjører med
  `--ikkebyggkart`, så et tapt artefakt gir hoppede sjekker og ikke tre
  samtidige bygg mot Overpass.
- **Legger du til en mappe i motoren, sjekk workflowens `paths`** og
  `trenger-ektekart.mjs`. Ellers hoppes sjekkene over uten en lyd.

## Røyk-kartet og cachen

- **Nøkkelen er en hash av det som lager kartet** (`scripts/kartcache-nokkel.mjs`):
  `src/lib/`, `scripts/build-vardasen-svg.js` og avhengighetstreet i lockfila.
  Trenger du en fersk bake uten å røre en kilde, bump `NOKKEL_VERSJON`.
- **Lockfila hashes uten appens egen versjon.** Den bumpes i hver PR, og cachen
  ville ellers aldri truffet.
- **`src/lib/tour3d/`, `src/lib/kartflate/` og testfiler er ute av nøkkelen.** De
  leser kartet, de lager det ikke, og det er PR-ene der som trenger cachen.
- **Ingen `restore-keys`.** Et delvis treff gir grønne sjekker på et kart bygget
  av kode som ikke lenger finnes.
- **Cachen fylles fra master**, og derfor går jobben på push til master uten
  `paths`-filter. En kjøring kan bare hente cacher fra egen gren eller
  standardgrena. `cancel-in-progress` er av der, for en avbrutt kjøring skriver
  ingen cache.
- **Et kart med syntetisk DEM er ikke «det ekte kartet»** (`harEkteDem`).
  Byggeskriptet kaster ikke når Kartverkets WCS er nede. Uten sjekken bærer
  cachen feilen videre.
- **Nedetid hos Kartverket hoppes over, våre feil gjør det ikke**
  (`scripts/wcsProbe.mjs`). `royk:n50ark`, relieff-sjekkene og 3D-sjekkene i `royk`
  (`ventEllerHopp`) hopper
  over bare ved 5xx, tidsavbrudd eller brutt forbindelse fra hvert endepunkt. Et
  4xx- eller 200-svar betyr at en rød test er vår.
  Mister appen tjenesten mens proben får svar (`HoydedataVakler`), kjører `royk`
  sjekken én gang til på et nylastet kart. Feiler den da også, er den rød.
- **Proben spør om et nytt utsnitt hver gang.** Kartverket har en cache foran
  WCS-en som svarte 200 på en fast adresse mens hver ekte henting ga 503.

## Rutingens egen røyktest

- **`npm run royk:ruter` går gjennom hver rute, hver redirect og boot-hooken.**
  `npm run royk` monterer bare `/kart/:id` og sier ingenting om dem.
- **Testen må nullstille localStorage før hver navigasjon.** Boot-hooken leser
  `lende-last-mode` og sender ellers neste last av «/» et annet sted.
- **Service workeren er blokkert**, som i de andre røyktestene. Den tar over ved første besøk,
  og da laster `main.js` siden på nytt etter rundt 250 ms, midt i en måling.

## Fasit-suiten

- **`npm run fasit` bygger seks ekte kart** og sjekker invarianter og avvik mot
  `scripts/fasit/baseline.json`. Krever nett og går i `fasit-kart.yml`, ikke i
  `npm run test`. Selve sjekkene bor i `src/lib/kartFasit.js` og er enhetstestet.
- **Stedene er valgt etter feilklasse:** Vardåsen (referanse), Kolstadøya (øyer
  som hull i vann), Strykenåsen (brutt stinett, elv, hovedvei), Gjende (stor
  innsjø), Henningsvær (skjærgård og kystlinje), Rondvassbu (høyfjell uten
  vegetasjon).
- **Les diffen før du oppdaterer.** Fasiten er spørsmålet «mente du dette?», ikke
  noe som skal gjøres grønt.
- **`--oppdater` kjøres bare i CI**, med `oppdater`-haken i workflowen, som
  commiter baselinen. Den er bare riktig der alle kildene svarer. NVE gir 403 fra
  sandkassa, og en baseline tatt opp uten NVE ser siden ut som en regresjon.
- **Vann-avvik lokalt er ventet.** Se etter «NVE-innsjøer utilgjengelig» i loggen
  før du feilsøker noe annet.
- **Svarer ikke Turrutebasen, sier Fasit det.** Kilden feiler stille til tom liste, og
  det ga i desember 2026 et falskt avvik på Rondvassbu. Nå bygges stedet én gang til
  etter 20 s (`turrutebasenFeil`). Hjelper ikke det, sjekkes invariantene, men kartet
  sammenlignes ikke, og `--oppdater` rører ikke fasiten for stedet.
- **Ingenting målt er rødt.** Sluttlinja sier hvor mange kart som ble målt.
  Exit 1 er brudd, exit 2 er at bygging feilet eller at ingenting er målt.
- **`--mot <rapport>` sammenligner bare kart der begge kjøringene har ekte
  høydedata** (`ikkeSammenlignbar`). Et tidsavbrudd hos Kartverket i den ene ser
  ellers ut som at alle høydekurvene er nye.
- **Overpass er standardkilden her**, ikke flisene. `--osm fliser --mot
  <overpass.json>` sammenligner de to, og kan ikke brukes med `--oppdater`.
- **Advarsler (⚠) er datakvalitet i kildene** og feiler ikke bygget.
- **Lengder og broer teller hele linja, også utenfor arket.** En litt større hentingsboks
  løftet broene på Vardåsen fra 60 til 84, men bare 6 av de nye lå på arket. Mål innenfor og
  utenfor hver for seg før du kaller et hopp en feil.

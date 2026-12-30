# Workere, MCP, avhengigheter og deploy

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).

## Workerne kjører i workerd, ikke i Node

- **Node-ting i kode som bundles inn i en Worker, skal være late og vernet**
  (`node:fs`, `node:path`, `import.meta.url`). `cloudflare/mcp-worker` bundler
  inn `src/lib` og `mcp/headless.js`. I workerd er `import.meta.url` undefined og
  filsystemet borte, og alt på modulnivå kjøres når Workeren starter. Mønsteret
  er `n50StiKatalog()` i `mcp/headless.js`. En slik konstant på toppnivå veltet
  hver deploy av MCP-Workeren mens alle PR-sjekker var grønne.
- **MCP-Workeren leser N50-flisene fra det publiserte nettstedet**
  (`N50_*_BASE` i `wrangler.toml`) og OSM-flisene gjennom service-bindingen
  `PROXY` til `lende-proxy`, som må være deployet først.

## Portene for Workerne

Begge går i `.github/workflows/worker-boot.yml`.

- **`npm run boot:workers` er den eneste som starter alle tre Workerne.** Verken
  `npm run build`, `wrangler deploy --dry-run` eller `wrangler check startup`
  fanger en Worker som kaster ved start. Den krever `npm install` i hver
  Worker-katalog.
- **`boot:workers` godtar enhver status, og skal gjøre det.** Den spør om
  runtimen svarer, ikke om ruta finnes. `lende-proxy` svarer 404 på alt annet enn
  sine egne ruter, så et 2xx-krav gjør den alltid rød. Et 404 beviser at modulen
  lastet.
- **`npm run mcp:protokoll` krever 2xx fra `/health`, og skal gjøre det.** Den
  spør bare `lende-mcp`, som har ruta. En kald workerd svarer 404 før rutene er
  montert, og uten kravet feiler `initialize` på en Worker som er på vei opp.
- **`boot:workers` er ikke nok for MCP-verktøyene.** Zod-skjemaene serialiseres
  først i `tools/list` og valideres i `tools/call`. Rører du et verktøys skjema,
  MCP-SDK-en eller `agents`, er det `mcp:protokoll` som svarer.

## MCP-handleren

- **Vi kaller `createLegacyMcpHandler`, ikke `createMcpHandler`.** Den siste er
  overlastet: en SDK v1-server gir den gamle sessionful stien (utfaset), en SDK
  v2-fabrikk gir den tilstandsfrie. Vi har en v1-server og navngir stien selv.
- **Stien er midlertidig.** Å gå til v2 betyr å skrive om registreringen av hvert
  verktøy, ikke bare kallstedet. `mcp:protokoll` er porten som sier om det gikk.
- **«Tilstandsfri» i kommentarene handler om at kart-tilstanden bor i R2**, ikke
  om transporten.

## Avhengigheter

- **`npm run vedlikehold` er inngangen.** Den kjører audit og outdated i alle fire
  katalogene (rot og tre Workere) og sorterer etter hvor funnet treffer, ikke
  etter alvorsgrad. En «high» i wrangler er dev-bare; en «moderate» i noe
  brukerne laster ned, er ikke. `npm audit` fra rota ser ikke Workerne.
- **Versjonsdriften nederst i rapporten svarer på et annet spørsmål:** har de
  fire katalogene samme versjon av samme pakke? Dependabot ser hver katalog for
  seg og kan ikke svare på det. Regelen er `scripts/versjonsdrift.mjs` (ren).
- **Deklarert og låst versjon sammenlignes aldri mot hverandre.** `^4.0.0` og
  `4.125.3` er ikke et avvik.
- **For `0.x`-pakker er minor det brytende feltet.** `erBrytende()` i
  `vedlikehold.mjs` tar hensyn til det. `agents` er en slik pakke, og Dependabot
  legger den i samle-PR-en.
- **CI har to steg som er ulike med vilje.** `npm run vedlikehold` rapporterer og
  feiler aldri: en PR skal ikke stoppes av en rådgivning som kom i natt.
  `npm audit --omit=dev --audit-level=high` feiler: det er kode vi sender til
  nettleseren.
- **Ta inn Dependabot-PR-er selv, ikke merge dem rått.** Roboten bumper ikke
  `CACHE_VERSION`, så mobilen blir på gamle filer, og den skriver om æ/ø/å i
  `package.json` til `\u00f8`. Gjør slik: ny gren fra fersk master, `npm install
  <pakke>@<versjon>`, versjons-bump, og lukk robotens PR som «superseded».
- **Dependabot går ukentlig for npm og månedlig for Actions.** Patch og minor er
  gruppert per katalog, major står alene.
- **Les diffen etter `npm audit fix` i Workerne**, og kjør `boot:workers`. Den kan
  flytte miniflare og fjerne pakker for å lukke dev-bare funn.

## Lockfila

- **Ikke slett `package-lock.json` for å rette den.** npm leser den skjulte
  `node_modules/.package-lock.json` og gir samme feil tilbake, og fila mistet
  dessuten 52 valgfrie binærer for andre plattformer. Da kan den ikke installeres
  på eierens maskin.
- **npm 10 krasjer på enkelte oppslag** (`Cannot read properties of null (reading
  'edgesOut')`), også i `npm audit fix`. npm 11 virker.
- **Rett feil kirurgisk.** Et galt `version`-felt settes fra pakkas egen
  `package.json`, med versjonen i `resolved` som kryssjekk.
  `JSON.stringify(…, null, 2)` gir npms eget format, så diffen blir bare
  rettingen. Kjør `npm ci` etterpå.
- **Søk-og-erstatt aldri et versjonsnummer i lockfila.** Det treffer andre pakker
  med samme nummer. Installasjonen merker det ikke, men audit og outdated gjør.

## Deploy av nettstedet

- **Push til master deployer** gjennom `build-vardasen-map.yml`: demokartet bygges
  fra ekte Kartverket-data, himmelkartene bakes, appen bygges, og `dist/` legges
  på `gh-pages`. `base` er `/lende/`.
- **`gh-pages` er én foreldreløs commit som force-pushes hver gang.** Grenen er
  generert, og historikk ville lagt til et helt `dist/` per deploy. Den hentes
  bevisst ikke først.
- **Forsiden laster bare det den viser.** Sidene, chatten, «Om Lende», «Nytt turkart»,
  import og kartbyggingen er egne chunker. Komponenter lastes med `lastSenere()`, som prøver
  tre ganger. Mål med `npm run maal:lasting -- dist <annen-dist>` før og etter en endring.
- **Service workeren henter app-filene ved installasjon**, så en side man aldri har åpnet,
  virker uten nett. Lista (`APP_FILER`) fylles av `offlineListe` i `vite.config.js`. 3D, PDF
  og GeoTIFF hentes ved første bruk. Uendrede filer kopieres fra forrige utgave.
- **`404.html` er en kopi av `index.html`**, så appen starter på enhver adresse.
- **`build-redlist.yml` lager `public/data/redlist-no.json`** fra GBIF når
  scriptet eller CSV-en endres.

## Proxy-Workeren (`lende-proxy`)

`cloudflare/proxy/`, deployes for seg med `deploy-proxy.yml`. Eldre
CHANGELOG-poster kaller den `lende-nve-proxy`.

| Rute | Hvorfor den går her |
|---|---|
| `/api/v1/Stations`, `/api/v1/Observations` | NVE HydAPI krever en nøkkel (`NVE_HYDAPI_KEY`, Cloudflare-secret), som aldri skal i bunten |
| `/brukerminner/*` | Kulturminnesøk: CORS og døgn-cache, ingen nøkkel |
| `/vaer/locationforecast/2.0/compact` | MET krever en identifiserende `User-Agent`, som `fetch()` i nettleseren ikke kan sette |
| `/osm/*` | OSM-flisene fra R2-bøtta `lende-osm` |

- **Alt annet gir 404.** Den skal ikke være en åpen proxy.
- **MET-ruta runder `lat`/`lon` til fire desimaler** og cacher i inntil 30
  minutter. Begge er METs vilkår.
- **`api.met.no` er sperret fra sandkassa.** Røyktesten i `deploy-proxy.yml` er
  den eneste som ser en 403 fra MET, og den betyr nesten alltid vår `User-Agent`.
- **Røyktesten feiler på våre egne feil og varsler om tredjeparts nedetid.**
- **Adressene kan overstyres** med `VITE_NVE_HYDAPI_URL`, `VITE_KULTURMINNE_URL`,
  `VITE_MET_URL` og `VITE_OSM_FLIS_URL`.

## MCP-Workeren (`lende-mcp`)

- **Endringer i `src/lib/` på master deployer den på nytt.**
- **Røyktesten etter deploy krever `kilde: fliser` for OSM.** Flisene er våre
  egne, så Overpass i svaret betyr at bindingen er brutt.
- **Hvert token i `LENDE_AI_TOKENS` maskeres for seg i loggen** (`::add-mask::`).
  GitHub maskerer bare hemmeligheten som helhet, og svarene bærer `?token=` i
  fil-adressene.

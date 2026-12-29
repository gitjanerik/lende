# Workere, MCP, avhengigheter og deploy

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).
Sier to avsnitt hver sin ting, gjelder det med høyest versjonsnummer.

## Enkeltregler

- **Workerne kjører `src/lib` og `mcp/headless.js` i workerd, ikke i Node.**
  `cloudflare/mcp-worker` bundler inn begge. Der er `import.meta.url` UNDEFINED,
  det finnes ikke noe filsystem, og alt som kjøres på MODULNIVÅ kjøres i det
  Workeren starter. `mcp/headless.js` regnet ut en katalogsti med
  `fileURLToPath(import.meta.url)` som en toppnivå-konstant, og fra v5.0.16 til
  v5.18.2 feilet HVER ENESTE deploy av MCP-Workeren på det — mens alle
  PR-sjekker sto grønne, fordi feilen først skjer etter merge. Regel: node-ting
  (`node:fs`, `node:path`, `import.meta.url`) skal være LAZY og guardet i alt
  som bundles inn i en Worker. Gaten er `npm run boot:workers`
  (`.github/workflows/worker-boot.yml`), som faktisk starter dem — verken
  `npm run build`, `wrangler deploy --dry-run` eller `wrangler check startup`
  fanger det (den siste returnerer 0 selv når Workeren kaster).
- **`mcp:protokoll`s beredskaps-gate krever 2xx. `boot:workers`s gjør det IKKE,
  og det er med vilje (v6.3.6).** Forskjellen er hele poenget, og jeg tok feil om
  den én gang — les begge før du rører noen av dem.

  `mcp-protokoll.mjs` hadde `if (h.status) return`, og `status: 0` betyr «ingen
  forbindelse» — så gaten slapp gjennom i det porten svarte HVA SOM HELST. På en
  kald GitHub-runner svarer workerd før rutene er montert, altså 404, og
  `initialize` fikk 404 rett etterpå: 1,5 sekunder fra start til rødt, mens tre
  kjøringer på rad lokalt gikk grønt. Det var den falske røden som gjorde
  PR-kjøringer upålitelige. Den spør BARE lende-mcp, som HAR `/health` og svarer
  200 med `{"ok":true,…}` — så et 2xx-krav er riktig der. Verifisert i begge
  retninger: grønn på riktig kode, rød med lesbar melding når `/health` peker på
  en rute som gir 404.

  **`worker-boot.mjs` SKAL godta enhver status, og det står i filhodet:** den
  sjekker «svarer runtimen?», ikke «finnes ruta?». `lende-proxy` returnerer 404 på
  alt annet enn sine egne ruter — med vilje, den skal ikke være en åpen proxy — og
  et 2xx-krav gjør den EVIG RØD uten at noe er galt. Jeg strammet den likevel inn
  i første utgave av denne fiksen, uten å lese de 27 linjene rett over koden, og
  CI svarte umiddelbart med «GET /health 404» i loop og én Worker rød. Et 404-svar
  fra workerd BEVISER dessuten at modulen lastet og kjørte — hadde den kastet på
  modulnivå, ville wrangler gitt 500 og logget unntaket, som er nøyaktig feilen
  jobben ble laget for (v5.0.16). Gaten er altså løs FORDI den er riktig løs.
- **`boot:workers` er IKKE nok for MCP-verktøyene (v5.22.3).** Den spør
  `/health`. Verktøyenes zod-skjemaer serialiseres først i `tools/list` og brukes
  til validering først i `tools/call`, så Workeren kan starte helt fint og likevel
  levere verktøy ingen klient kan bruke. `npm run mcp:protokoll` kjører den stien
  i workerd og går i samme jobb som boot. Rører du et verktøys skjema, MCP-SDK-en
  eller `agents`, er det den gaten som svarer. Den er verifisert i BEGGE
  retninger — grønn på riktig kode, rød på en ødelagt handler-import — for en
  sjekk som ikke kan feile er verre enn ingen sjekk.
- **`agents`-handleren: vi kaller `createLegacyMcpHandler`, ikke
  `createMcpHandler` (v5.22.3).** Fra agents 0.21 er sistnevnte overlastet: en
  SDK v1-server gir den sessionful legacy-stien (deprecated), en SDK v2-fabrikk
  gir den stateless. Vi bruker v1-serveren, så vi navngir stien framfor å la
  overlast-oppløsningen bestemme. Merk at «tilstandsfri» i våre kommentarer
  handler om at kart-tilstanden bor i R2, ikke om transporten. Skal noen gå til
  SDK v2-fabrikken: det rører hvordan hvert enkelt verktøy registreres, ikke bare
  kallstedet — og `mcp:protokoll` er gaten som vil si om det gikk bra.
  **Og stien har en utløpsdato (v7.7.10):** i agents 0.23 sier typene at det å
  sende en SDK v1-server inn i `createMcpHandler` «will be removed in the next
  major version», mens `createLegacyMcpHandler` står igjen som den midlertidige
  veien til sessionful v1-oppførsel. Den er altså ikke et sted å bli — men det er
  heller ikke et navnebytte som haster, for det er registreringen av hvert verktøy
  som må skrives om, ikke kallstedet.

## Avhengigheter og vedlikehold

**`npm run vedlikehold` er inngangen.** Den kjører `npm audit` + `npm outdated` i
alle fire katalogene og sorterer etter FLATE, ikke alvorsgrad: nettleser-bunten
først, så det som er deployet, så dev-bare. Grunnen er at et `npm audit` fra rota
svarer på et annet spørsmål enn du tror — rot-treet er appen og verktøykjeden,
mens de tre Workerne har hver sin `package.json` som deployes for seg og kan ha
andre versjoner av samme pakke. I august 2026 sto `@modelcontextprotocol/sdk` på
1.29 i rot (dev-bare, uten betydning) og på 1.23 nestet inne i `agents` i den
DEPLOYEDE MCP-Workeren. En «high» i wrangler er dev-bare; en «moderate» i noe
brukerne laster ned er ikke.

**Rapporten har et tredje steg som stiller et ANNET spørsmål (v6.5.38).** Audit
og outdated spør «er denne katalogen i orden?»; versjonsdriften nederst spør
«svarer de fire katalogene likt om samme pakke?». Det siste kan Dependabot per
konstruksjon ikke svare på — den ser hver katalog for seg, og det var nettopp
slik `@modelcontextprotocol/sdk`-avviket over fikk stå. Regelen bor i
`scripts/versjonsdrift.mjs` (ren, enhetstestet, ingen fs og ingen nett).
**Deklarert og låst sammenliknes ALDRI mot hverandre:** `^4.0.0` og `4.125.3` er
ikke et avvik, de er to ulike spørsmål, og en katalog uten lockfile bidrar bare
til den deklarerte lista. Navnet leses etter SISTE `node_modules/` i stien, så
den nestede kopien er nettopp den som telles.

**Rot-lockfila hadde TRETTEN noder med feil `version`-felt — rettet i v7.7.8,
og oppskriften som sto her ville gjort skade.** Notatet sa «fem noder» og «`rm
package-lock.json && npm install`». Begge deler var feil, og det andre er
verdt å kjenne. Nodene var tretten (`ajv-formats`, `canvg`, `domelementtype`,
`eventsource`, `geotiff`, `html-escaper`, `lerc`, `mime-types`, `nth-check`,
`quickselect`, `raw-body`, `robust-predicates`, `shebang-regex`) — alle med
appens egen versjon fra den gang (`3.0.17`) i stedet for pakkas, fra en global
søk-og-erstatt under en versjons-bump. Fellesnevneren er at pakkas ekte
versjon begynner på `3.0.`, så erstatningen traff akkurat dem.

**`rm package-lock.json && npm install` FIKSER IKKE NOE, og den koster.** npm
skriver en SKJULT lockfile, `node_modules/.package-lock.json`, som bar
nøyaktig samme korrupsjon — og med den på plass tar npm en snarvei forbi hele
registeroppslaget («up to date in 618ms»). Den nye fila fikk derfor de gale
tallene tilbake OG mistet 52 noder: hver plattform-spesifikke valgfrie binær
(`@napi-rs/canvas-darwin-arm64`, `@rolldown/binding-win32-x64-msvc`,
`lightningcss-*`, `fsevents`, …). En lockfile bakt slik på en Linux-runner er
en lockfile som ikke installerer på eierens egen maskin. Og `rm -rf
node_modules` i tillegg er ingen utvei herfra: npm 10.9.7 kræsjer på et ferskt
oppslag (`Cannot read properties of null (reading 'edgesOut')` i arborists
peer-sett, rundt `vitest`).

**Rettingen var KIRURGISK, og det er den formen en slik feil skal ha.** Feltet
ble satt fra pakkas egen `package.json` på disk, med versjonen i
`resolved`-URL-en som kryssjekk — enighet krevd før noe ble skrevet.
`JSON.parse` → `JSON.stringify(…, null, 2)` er byte-identisk round-trip på
npms format, så diffen ble nøyaktig 13 linjer og ingenting annet. `npm ci`
etterpå gjenskaper treet uendret og skriver den skjulte fila på nytt med
riktige tall.

Feilen var aldri i installasjonen — npm installerer fra `resolved` +
`integrity` — men `audit`, `outdated` og dedupe leser `version`, og feltet var
trolig kilden til de sporadiske 400-ene («Invalid package tree») fra
audit-endepunktet.

**Dependabot-PR-er tas inn SELV, ikke merget rått (v5.22.4).** To grunner, og
begge er konkrete: (1) roboten bumper ikke appens egen versjon, og uten en ny
`CACHE_VERSION` i `public/sw.js` sitter mobil-klienten på gamle assets etter en
vite/vue-bump; (2) den re-serialiserer `package.json` og escaper æ/ø/å til
`\u00f8`. Framgangsmåten som virker: ny gren fra fersk master, `npm install
<pakke>@<versjon>` for det robotens gren foreslår, versjons-bump, og lukk
Dependabot-PR-ene som «superseded». Da ser roboten kravet som oppfylt.

**Dependabot** (`.github/dependabot.yml`) kjører ukentlig over de fire
katalogene + GitHub Actions. Patch og minor er GRUPPERT til én PR per katalog;
major står alene, fordi det er de som trenger en ekte gjennomgang. Merk semver-
fella for `0.x`-pakker: der er MINOR-feltet det brytende. `agents` 0.2 → 0.21 er
et API-brudd, og `vedlikehold.mjs` har en egen `erBrytende()` nettopp fordi en
naiv major-sammenlikning leste begge som «0» og la det i samle-PR-en med fontene.

**CI har to steg, og de er ulike med vilje:**
`npm run vedlikehold` rapporterer og feiler ALDRI — samme prinsipp som
tredjeparts-røyktestene i `deploy-proxy.yml`; en PR om skyene skal ikke blokkeres
av at wrangler fikk en rådgivning i natt, og en gate som feiler på ting utenfor
PR-ens kontroll blir skrudd av innen en måned. `npm audit --omit=dev
--audit-level=high` feiler DERIMOT: det er kode vi sender til nettleseren.
`--omit=dev` er hele skillet — merk at det slipper gjennom `postcss`/`nanoid`,
som npm regner som runtime via `@vue/compiler-sfc` selv om de bare kjører i
bygget.

**`npm audit fix` uten `--force` er trygt i rot-treet, men les diffen i Workerne.**
Der foreslo den `miniflare` 5.x-**alpha** og fjerning av
`@cloudflare/workers-types` for å lukke to dev-bare funn. Sjekk hva som faktisk
flyttet seg før du commiter — og kjør `npm run boot:workers`, som er den eneste
gaten som faktisk starter dem.

## Deploy

- GitHub Pages: https://gitjanerik.github.io/lende/ — `base: '/lende/'`.
- **Push til master = deploy.** `.github/workflows/build-vardasen-map.yml`
  bygger Vardåsen-demokartet fra ekte Kartverket WCS, kjører `npm run build`
  og pusher `dist/` til `gh-pages` via git worktree. Ikke deploy manuelt.
- `build-redlist.yml` regenererer `public/data/redlist-no.json` fra GBIF ved
  endring i script/CSV.
- **Proxy-Worker** (`cloudflare/proxy/`, deployes som `lende-proxy`): én
  frittstående Cloudflare Worker med tre ruter, valgt på path.
  `/api/v1/Stations|Observations` → NVE HydAPI, med nøkkelen som Cloudflare-secret
  (`NVE_HYDAPI_KEY`) — aldri i bundelen. `/brukerminner/*` → Kulturminnesøk
  (`api.ra.no`), som ikke trenger nøkkel men gikk hit for CORS + døgn-cache etter
  at klient-side-hentingen feilet (v4.8.7). Alt annet gir 404 — ingen åpen proxy.
  `/vaer/locationforecast/2.0/compact` → MET Norway (`api.met.no`), som heller
  ikke trenger nøkkel — men som KREVER en identifiserende `User-Agent`, og
  `User-Agent` er en forbudt header i nettleserens `fetch()`. Et direkte
  klient-kall kan derfor ikke oppfylle METs vilkår uansett hvor snill CORS-en
  deres er; det er hele grunnen til at værvarselet går gjennom Workeren og ikke
  rett fra appen. Ruta runder `lat`/`lon` til METs maks 4 desimaler og cacher i
  inntil 30 min. **`api.met.no` er blokkert fra utviklings-sandkassene**, så ruta
  kan bare prøves i CI — røyktesten i `deploy-proxy.yml` er den eneste som ser
  en 403 fra MET, og en 403 betyr nesten alltid vår egen `User-Agent`.
  Klientene peker hit via standard-URL i `nveHydApi.js`, `kulturminneFetcher.js`
  og `vaerFetcher.js` (overstyrbare med `VITE_NVE_HYDAPI_URL` /
  `VITE_KULTURMINNE_URL` / `VITE_MET_URL`).
  Deployes separat fra GitHub Pages; se `cloudflare/proxy/README.md`.
  Het `lende-nve-proxy` fram til v4.8.7 — eldre CHANGELOG-poster bruker det navnet.

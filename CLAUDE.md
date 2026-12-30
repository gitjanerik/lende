# CLAUDE.md — Lende

Lende er en Vue 3-mobilapp for **turkart**. Den bygger ISOM 2017-2-inspirerte
kart fra ekte norske kartdata og tegner dem som ren SVG, i 2D og 3D. Ruter
finnes PÅ kartet (Stifinner og Runde). Eieren jobber mest fra mobil.
Historikk eldre enn v1.0.0 ligger i `gitjanerik/svg-insights`.

Denne fila har reglene som alltid gjelder. Begrunnelser, målinger og feller
per område står i `docs/arkitektur/`.

## Les dette FØR du endrer noe i området

| Rører du … | Les |
|---|---|
| kartbygging, OSM, N50-arket, `mapBuilder`, `createMapFlow`, skjøter | [kartbygging.md](docs/arkitektur/kartbygging.md) |
| vann, sjø, innsjødybde, skog, myr, isbre | [vann-og-arealdekke.md](docs/arkitektur/vann-og-arealdekke.md) |
| utvidelse av arket, nabofliser, autofliser | [ark-og-fliser.md](docs/arkitektur/ark-og-fliser.md) |
| `src/lib/kartflate/`, gester, navn, relieff, strek ved zoom | [kartflata.md](docs/arkitektur/kartflata.md) |
| `src/lib/tour3d/`, `Viewer3D`, himmel, vær, dykk | [3d.md](docs/arkitektur/3d.md) |
| dokka, snarveier, menyer, ark, temaer, tekststørrelse | [grensesnitt.md](docs/arkitektur/grensesnitt.md) |
| deling, offline-pakke, Lende-chatten | [deling-og-chat.md](docs/arkitektur/deling-og-chat.md) |
| `MapView.vue`, uttrekk, røyktester, fasit | [mapview-og-testing.md](docs/arkitektur/mapview-og-testing.md) |
| `cloudflare/`, `mcp/`, pakker, deploy | [drift.md](docs/arkitektur/drift.md) |

Skal du foreslå noe stort, søk først i `docs/arkitektur/` og les
[vurdert-og-forkastet.md](docs/arkitektur/vurdert-og-forkastet.md). Filene er
lange: finn riktig avsnitt med `grep -n '^## \|^- \*\*'`.

## Sync-modell — origin er sannheten

Hver sesjon kjører i en fersk sandkasse. Det som ikke er pushet, er borte.

- **Start:** `git fetch origin && git branch -f master origin/master`
  (hooken gjør det). Står du på en gammel gren: rebase på `origin/master`.
- **Ny gren:** `git checkout -b claude/<navn> origin/master`, aldri fra en gren
  som alt er merget.
- **Slutt:** `git push -u origin <gren>`. Commits på lokal master er en bug:
  stopp og spør.
- **Push til master = deploy** til https://gitjanerik.github.io/lende/.
  Ikke deploy manuelt.

## Kommandoer

```bash
npm run dev             # utvikling, port 5173
npm run test            # Vitest, testene ligger ved siden av kilden
npm run build           # bygg til dist/
npm run royk            # MapView i Chromium; -- --bare=<regex> --hoppbygg for én sjekk
npm run royk:ruter      # ruter og redirects
npm run royk:kartflate  # kartflata mot dist/ — bygg først
npm run royk:n50ark     # N50-arket mot ekte Kartverket (nett)
npm run maal:lasting    # lastetid: -- dist <annen-dist>
npm run fasit           # seks ekte kart mot invarianter (nett)
npm run navnediff       # hva forsvant ut av MapView?
npm run frie -- <fil>   # refererer composable-en noe den ikke har fått inn?
npm run boot:workers    # starter Workerne i workerd
npm run mcp:protokoll   # MCP-protokollen mot lende-mcp
npm run vedlikehold     # sårbarheter, utdaterte pakker, versjonsdrift
```

**Velg port etter hva du rørte:**

| Endring | Kjør i tillegg til `test` og `build` |
|---|---|
| `MapView.vue` eller uttrekk fra den | `royk`, `navnediff`, `frie` |
| `src/lib/kartflate/` | `royk:kartflate`, `royk` |
| 3D | `royk` |
| `router.js` | `royk:ruter` |
| kart-pipelinen | `fasit`, `royk:n50ark` |
| `src/lib` som Workerne bruker, eller `mcp/headless.js` | `boot:workers` |
| MCP-verktøy eller MCP-SDK | `mcp:protokoll` |

Tester og bygg monterer ingen komponenter, så en monteringsfeil ses bare i
røyktesten. Endrer fasiten seg: les diffen, og kjør `--oppdater` bare i CI.

## Hvor ting bor

- **Bygging:** `src/lib/createMapFlow.js` styrer, `mapBuilder.js` lager SVG-en,
  `symbolizer.js` + `isomCatalog.json` gir uttrykket. OSM hentes med `fetchOsm`.
- **Terreng:** `demFetcher.js`, `dem.js`, `seaFromDem.js`, `marineTopology.js`.
- **Kartflata:** `src/lib/kartflate/`, brukt gjennom `useKartflate.js`.
- **3D:** `src/lib/tour3d/`, vist av `components/tour3d/Viewer3D.vue`.
- **Ruting:** `routing.js`, `useStifinner.js`.
- **Visninger:** `/`, `/nytt`, `/kart/:id`, `/tegnforklaring`, `/om`, og 404.
- **Lagring:** IndexedDB `lende-maps`, `lende-dem-tiles`, `lende-cache`.
  localStorage-nøkler begynner med `lende-`.
- **MCP:** `mcp/server.js` og `mcp/headless.js`. Tar en rute en absurd omvei:
  bygg kartet og kall `finn_stinett_brudd`.

## Regler som alltid gjelder

**Produktet**
- Turkartet er ren SVG. Rasterbakgrunn og hybrid er forkastet.
- FUNKSJON er en snarvei i dokka, INNSTILLING bor i «Valg», og det som gjelder
  brukeren og ikke arket, bor i Preferanser.
- Arket vokser på bestilling (lende-pilene). Autofliser er en preferanse, AV
  som standard.
- Slettet på bestilling, ikke gjenopprett: Fritt lende, ruteplanleggeren
  (`/rute`), minikartet, ISOM-annoteringene og SNL som kilde.

**Koordinater og data**
- 1 SVG-enhet = 1 meter. Strek og skrift er print-mm. Skaler aldri
  koordinatrommet.
- En kilde er autoritativ for DET DEN LEVERER, og ikke noe mer.
- Bakgrunnen ER land, og vann males oppå.
- Fra N50-, OSM- og turrutefliser: et manifest er klientens cache-nøkkel, så én
  type endret betyr ny nedlasting for alle. Ikke bland typer i en katalog.
- Ikke gjett en URL eller en koordinat. Mål den, eller bak den fra en kilde.

**Kode**
- Skal du lage en variant av noe som finnes, les originalen FØRST og spør om
  varianten egentlig er en OPSJON på den. Det finnes ÉN 3D-scene
  (`create3dScene`), og den skal forbli den eneste.
- To steder som svarer på samme spørsmål, må svare likt («hva er arket mitt?»,
  «hva ser jeg nå?»). La dem dele funksjon.
- **TDZ-regelen:** en composable som får en verdi deklarert lenger ned i fila,
  skal få en getter (`() => x`).
- **Hoisting-fella:** `function foo()` er hoistet, en `const` fra en
  destrukturering er det ikke. Sjekk hvem som bruker funksjonen før du flytter
  den ut.
- **`insertBefore`-fella:** ankeret må være et direkte barn.
- Kode som kan havne i en Worker, kan ikke bruke node-ting på modulnivå.
- Arket er virtualisert: et element utenfor bildet står ikke i DOM-en. Trenger
  du hele arket, bruk `flate.lesedok` eller `medHeleArket`.
- Animer med transform, og skriv aldri CSS-variabler på SVG-rota per bilde.
- Uttrekk fra MapView skal følge en søm. Et kryss der flere domener møtes,
  blir stående. Hvert uttrekk får sin egen røyk-sjekk.
- Finnes feilen bare på eierens telefon: bygg en MÅLING, ikke en hypotese.

**Form**
- Bokmål i all UI-tekst, med ekte æ/ø/å.
- Tailwind CSS 4 uten config-fil. `polygon-clipping` er eneste
  tredjeparts geometri-bibliotek.
- WCAG AA, 44 px trefflate, tastaturvei til alt, og tekst opp til 200 %.
- Fylte gule flater bærer mørk tekst (`text-on-aksent`).

## Versjonshåndtering — PR-per-endring, alltid bump

1. Hver endring brukeren skal teste → **ny PR fra fresh `origin/master`**.
2. Hver PR → bump versjon i fire filer som må matche:
   - `package.json` (`"version"`)
   - `package-lock.json` (`"version"` to steder) — ellers re-synker
     `npm install` den ved neste sesjon og lager en evig 2-linjers diff
   - `src/version.js` (`APP_VERSION`)
   - `public/sw.js` (`CACHE_VERSION`) — kritisk for at mobil-klienten henter
     ferske assets etter deploy
3. **Hver versjons-bump → ny post øverst i `CHANGELOG.md`.** Format:
   `## <YYYY-MM-DD> — v<versjon>: <kort tittel>`, ett forklarende avsnitt
   (bokmål), så `---`. Håndheves av `.claude/hooks/pre-commit-changelog.sh`.
4. Patch-bump (1.0.x) som default; brukeren sier fra ved minor/major.
5. Aldri gjenbruk en branch som allerede er merget.
6. **ÉN COMMIT OG ÉN PR PER LEVERANSE — minst mulig fuzz.** Regelen her sa en
   periode det motsatte («flere commits per PR»), og eieren strøk den: det er
   PR-en som er lese-enheten, og en oppdeling i fem commits gir fem ting å bla
   gjennom uten at noen av dem kan slippes ut for seg. Samle endringen i én
   commit, med versjons-bump og CHANGELOG i den samme. Flere commits er greit
   når en PR faktisk bærer to uavhengige ting som må kunne reverteres hver for
   seg — men da er spørsmålet først om det egentlig er to PR-er.


## Hold denne fila kort

Den lastes i hver eneste sesjon. Målet er under 200 linjer.

- Ny kunnskap om et område skrives i `docs/arkitektur/`, der den hører hjemme.
- Her står bare det som gjelder uansett oppgave, som én linje uten historikk.
- Er noe ikke lenger sant, RETT avsnittet. Ikke legg en ny merknad oppå.

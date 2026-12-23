// createMapFlow.js — gjenbrukbar bygging av et nytt turkart fra ett senter-punkt.
//
// Pipeline-en speiler MapPickerView.generateMap() men er parametrisert slik at
// både picker-vyen og «lag kart der jeg er»-snarveiene (MapHomeView FAB,
// MapView FAB) kan kalle den med samme garanti for resultat. Endringer i
// hvordan kartet bygges skal komme her, ikke i view-en.
//
// Bruks-eksempel:
//   const { id } = await buildMapFromCenter({
//     center: { lat, lon, name: 'Min posisjon' },
//     halfKm: 2,
//     equidistanceM: 20,
//     navn: 'Min tur',
//     onProgress: (msg) => statusText.value = msg,
//   })
//   router.push({ name: 'kart-vis', params: { id } })

import { probeCoastline, bboxFromCenter, viewportAspect } from './mapBuilder.js'
import { fetchOsm } from './osmKilde.js'
import { varmOsm } from './osmFlisKlient.js'
import { APP_VERSION } from '../version.js'
import { apneByggeOkt } from './buildSvgClient.js'
import { fetchN50Water } from './n50Fetcher.js'
import { fetchNveLakePolygons } from './nveLakeFetcher.js'
import { fetchKulturminner } from './kulturminneFetcher.js'
import { fetchTurruteRoutes, turruteElementsFrom, fetchSkiloyper, skiloypeElementsFrom, fetchTurruteFliser } from './turrutebasenFetcher.js'
import { fetchN50StiLinjer, n50StiElementerFra, fetchN50VegLinjer, n50VegTilElementer } from './n50StiFetcher.js'
import { fjernGrovOsm } from './linjeDedup.js'
import { fetchN50Areal, fetchN50Vann } from './n50ArealFetcher.js'
import { slaaSammenAreal, arealKildeFlagg } from './arealMerge.js'
import { fetchSjokart, sjokartToElements, sjokartTimeoutForBbox, summarizeSjokartStatus } from './sjokartFetcher.js'
// Vann-sammenslåingen bor i vannMerge.js — delt med mcp/headless.js, som
// MCP-serveren og fasit-suiten bygger gjennom. De to hadde hver sin versjon
// og sprikte (v5.18.3). filterOsmWaterElements re-eksporteres her fordi det
// er navnet testene og kallerne kjenner.
import { slaaSammenVann, vannKildeFlagg, filterOsmWaterElements } from './vannMerge.js'
export { filterOsmWaterElements }
import { fillDemVoidsFromTerrarium } from './terrariumDem.js'
import { utm32ToWgs84, utm32BboxFromWgs84 } from './utm.js'
import { saveMap, loadMap, generateMapId } from './mapStorage.js'
import { snapUtmBboxToGrid, fetchDEMWithCache } from './demTileCache.js'
import { logPerf } from './perfLog.js'
import { cacheGet, cacheSet, TTL, kulturminneBboxKey } from './protectedAreaCache.js'
import { probeDensityCached } from './densityProbe.js'
import { havmaskeSvar } from './havmaske.js'
import { tetthetsBeslutning } from './mapDensityRules.js'
import { osmInnenFrist } from './n50Ark.js'

// Terreng-først «finalize»-register: når et kart bygges terreng-først lagres
// konturer+relieff straks, og den fulle byggingen (Overpass + OSM) fortsetter
// som en promise her, nøklet på kart-id. MapView konsumerer den og re-render-er
// når full SVG er klar. Lever på modul-nivå så den overlever navigasjonen til
// den nye kart-visningen (samme JS-kontekst).
const mapFinalizers = new Map()
export function consumeMapFinalize(id) {
  const p = mapFinalizers.get(id)
  if (p) mapFinalizers.delete(id)
  return p ?? null
}

// Entry-register: kart-entryen ligger ferdig i minnet når byggingen er over,
// men MapView leste den ut av IndexedDB igjen (og finalize en gang til) — to
// runder med strukturert kloning av en 1–5 MB SVG-streng og et DEM-buffer for
// data vi nettopp hadde. Registeret leverer den ÉN gang til `loadMap`.
//
// ÉN plass, ikke en Map: registeret er en snarvei og ikke en cache, og et kart
// som aldri blir hentet skal ikke holde megabyte i live lenger enn til neste
// bygg. `loadMap` faller tilbake til IndexedDB for alt annet — gjenåpning,
// nabofliser, og et bygg brukeren navigerte vekk fra.
let ferskEntry = null
export function consumeMapEntry(id) {
  if (!ferskEntry || ferskEntry.id !== id) return null
  const { entry } = ferskEntry
  ferskEntry = null
  return entry
}
function registrerEntry(id, entry) { ferskEntry = { id, entry } }

// Restbudsjett for sekundærkildene, målt fra at OSM + DEM + vann er inne.
// Se assembleAndBuildFull for hvorfor det er så romslig som det er.
const SEKUNDAER_BUDSJETT_MS = 5000
// Turrutebasen er målt til 8–25 s i fem av sju bygg (des. 2026): den rakk
// aldri fram innen 5 s, men holdt kartet i alle fem.
export const TURRUTE_BUDSJETT_MS = 1000
const TETTHET_MIN_BREDDE_KM = 4
// Hvor lenge en spekulativ sondering får holde det første bildet, målt fra start.
export const TETTHET_FRIST_MS = 1500

const EMPTY_SJOKART = {
  dybdeareal: [], dybdekontur: [], grunne: [], lanterne: [], dybdepunkt: [],
}

// Kyst-kart oppgraderes til denne DEM-oppløsningen (m) i et andre fetch-trinn,
// så smale sund (Nesøybrua etc.) oppløses i sjø-masken. Se buildMapFromCenter.
const COASTAL_DEM_RES_M = 5

// Mellomtrinn: kystkart som er for store for 5 m oppgraderes til 10 m i stedet
// for å bli stående på 20 m-proben — kystlinjen rundt sund/øyer blir ellers
// grov (Grønnsund-regresjonen).
const COASTAL_DEM_MID_RES_M = 10

// Celletak for kyst-DEM-oppgraderingen. Tidligere gates det på BREDDE alene
// (≤8 km → 5 m, ≤12 km → 10 m), men høyden strekkes med skjerm-aspektet
// (opptil 2,2) — et 8 km-portrettkart kunne dermed koste 5,6M celler @ 5 m.
// Taket regner på faktisk widthM×heightM: 8×8 km @ 5 m ≈ 2,56M (innenfor).
const COASTAL_MAX_CELLS = 2.6e6

/**
 * Velg mål-oppløsning for kyst-DEM-oppgraderingen ut fra kartets faktiske
 * UTM-areal: fineste trinn (5 m, så 10 m) som holder seg under celletaket,
 * ellers null (behold probe-oppløsningen).
 */
export function coastalTargetResFor(utmBbox, maxCells = COASTAL_MAX_CELLS) {
  if (!utmBbox) return null
  const areaM2 = (utmBbox.maxE - utmBbox.minE) * (utmBbox.maxN - utmBbox.minN)
  if (!(areaM2 > 0)) return null
  for (const res of [COASTAL_DEM_RES_M, COASTAL_DEM_MID_RES_M]) {
    if (areaM2 / (res * res) <= maxCells) return res
  }
  return null
}

function hasNearSeaLevelPixels(dem) {
  if (!dem?.data) return false
  const { data, noData } = dem
  for (let i = 0; i < data.length; i++) {
    const v = data[i]
    if (v === noData || !Number.isFinite(v)) continue
    if (v <= 0.5) return true
  }
  return false
}

/**
 * Samme spørsmål som hasNearSeaLevelPixels, men den SVARER MED ET TALL.
 *
 * Boolsken alene gjør et kystark uten sjø til en blindvei: gaten sa nei, og
 * ingenting sier om den bommet med to centimeter eller med tretti meter. Det
 * var nøyaktig situasjonen i Hamningberg-saken (v7.9.2) — CI målte −0,22 m
 * som laveste celle, altså et ja med to centimeters margin, mens telefonen
 * viste et ark uten hav og ikke kunne si hvorfor.
 *
 * `minM` er derfor hele poenget, og den koster et fullt sveip der boolsken
 * kortslutter på første treff. Den kjøres ÉN gang per bygg, på probe-DEM-et
 * (~271 k celler på et 8 km-ark i 20 m) — under et millisekund.
 *
 * `kilde` er probe-DEM-ets egen, og den er ikke det samme som `meta.demSource`:
 * den siste er DEM-et arket ble TEGNET med, etter en eventuell kyst-
 * oppgradering. Gaten leser proben, så det er probens kilde som forklarer
 * den. Starter den med «synthetic», har WCS feilet, og da er alt annet i
 * raden oppdiktet.
 *
 * @param {{data?: ArrayLike<number>, noData?: number, source?: string}|null} dem
 * @returns {{lave: boolean, minM: number|null, celler: number, kilde: string|null}}
 */
export function kystSignalFraDem(dem) {
  const tomt = { lave: false, minM: null, celler: 0, kilde: dem?.source ?? null }
  if (!dem?.data) return tomt
  const { data, noData } = dem
  let min = Infinity
  let celler = 0
  for (let i = 0; i < data.length; i++) {
    const v = data[i]
    if (v === noData || !Number.isFinite(v)) continue
    celler++
    if (v < min) min = v
  }
  if (!celler) return tomt
  return {
    lave: min <= 0.5,
    minM: Math.round(min * 100) / 100,
    celler,
    kilde: dem.source ?? null,
  }
}

// Finnes det ekte SALTVANN i OSM-dataene? NHM_DTM kan ikke skille sjø fra en
// innlands-vannflate (begge leser ~0 m), så «havflate-piksler» alene er ikke
// nok til å kalle et kart kystnært. Store innsjøer (Mjøsa ~123 m, Tyrifjorden
// ~63 m) leser ~0 m i DEM-en og trigget tidligere både 5 m-DEM-oppgraderingen
// og Sjøkart-WFS som om de var kyst. Kystlinjen (natural=coastline) er
// fullstendig kartlagt langs hele Norges-kysten i OSM og er det definitive
// sjø-signalet; saltvanns-tagger (place=sea, water=sea, salt=yes, bay/strait)
// fanger fjorder/bukter uten egen kystlinje-way i bbox-en.
function osmHasSaltwater(elements) {
  for (const el of elements ?? []) {
    const t = el?.tags
    if (!t) continue
    if (t.natural === 'coastline') return true
    if (isOsmWaterSalty(t)) return true
  }
  return false
}

function withHardTimeout(promise, ms, fallback, label) {
  return new Promise((resolve) => {
    let settled = false
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      console.warn(`[${label}] timeout etter ${ms}ms — bruker fallback`)
      resolve(fallback)
    }, ms)
    promise.then(
      (v) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        resolve(v)
      },
      (e) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        console.warn(`[${label}] feilet: ${e?.message ?? e} — bruker fallback`)
        resolve(fallback)
      }
    )
  })
}

// DEM-probe-oppløsning: 20 m. Regelen er en avveining for kart i VANLIG
// størrelse — den ser ikke på hvor stort arket er, så et lite ark får unødig
// grov DEM. Overstyringen kom i v6.5.0 for Fritt lende, som ba om 10 m til sin
// 10 m ekvidistanse fordi kotene ellers lå drøyt én celle fra hverandre i bratt
// terreng og trappet seg synlig. INGEN KALLER SENDER DEN I DAG (modusen er
// slettet i v7.8.14), men seamen står: den er den ene knotten et lite ark har
// mot en regel skrevet for store, og det er et spørsmål som kommer tilbake.
//
// Egen eksportert funksjon fordi den ER en beslutning, og en beslutning som
// bare finnes inne i en nettverksavhengig pipeline kan ikke enhetstestes.
export function demProbeOpplosning(overstyring = undefined) {
  if (Number.isFinite(overstyring) && overstyring > 0) return overstyring
  return 20
}

/**
 * Varm cachene for et utsnitt brukeren ser ut til å ha bestemt seg for: OSM-
 * flisene til `lende-osm` og probe-DEM-et til flis-cachen. Bboksen regnes som
 * i `buildMapFromCenter` uten tetthets-kapping — kappes bredden likevel, ligger
 * det kappede utsnittet inne i det som alt er hentet. Feiler aldri; svarer
 * med hva som faktisk ligger i cache etterpå.
 */
export async function forhaandshentKartdata({ center, halfKm, aspect, utmBbox: gittUtmBbox = null, signal }) {
  const resolutionM = demProbeOpplosning()
  // En naboflis kommer med ferdig, rutenett-snappet bboks (som i bygget).
  const utmBbox = gittUtmBbox ?? snapUtmBboxToGrid(
    utm32BboxFromWgs84(bboxFromCenter(center.lat, center.lon, halfKm, aspect ?? viewportAspect())), resolutionM)
  const hjorner = [
    utm32ToWgs84(utmBbox.minE, utmBbox.minN), utm32ToWgs84(utmBbox.maxE, utmBbox.minN),
    utm32ToWgs84(utmBbox.minE, utmBbox.maxN), utm32ToWgs84(utmBbox.maxE, utmBbox.maxN),
  ]
  const bbox = {
    south: Math.min(...hjorner.map(c => c.lat)), north: Math.max(...hjorner.map(c => c.lat)),
    west: Math.min(...hjorner.map(c => c.lon)), east: Math.max(...hjorner.map(c => c.lon)),
  }
  const [osm, dem] = await Promise.allSettled([
    varmOsm(bbox, { signal }),
    fetchDEMWithCache(utmBbox, { resolutionM, signal, rejectSynthetic: true }),
  ])
  return {
    osm: osm.status === 'fulfilled' && osm.value === true,
    dem: dem.status === 'fulfilled' && !!dem.value,
  }
}

/**
 * Bygg, lagre og returnér en kart-entry. Kaster ved feil.
 *
 * @param {object} opts
 * @param {{lat:number, lon:number, name?:string}} opts.center
 * @param {number} opts.halfKm  — halv-bredde i km (E/V). Kart blir 2*halfKm bredt,
 *   og 2*halfKm*aspect høyt (N/S strekkes til skjerm-formatet, se aspect)
 * @param {number} [opts.aspect]  — høyde/bredde-forhold (default: viewportAspect()
 *   så kartet fyller portrett-skjermen). aspect=1 ⇒ kvadrat (gammel oppførsel)
 * @param {number} opts.equidistanceM  — kontur-intervall
 * @param {string} opts.navn  — kartets navn
 * @param {(msg:string)=>void} [opts.onProgress]  — status-callback for UI
 * @param {number} [opts.demResolutionM]  — overstyr DEM-probe-oppløsningen
 */
export async function buildMapFromCenter({
  center,
  halfKm,
  aspect,
  equidistanceM,
  navn,
  onProgress = () => {},
  signal: ytreSignal,
  terrainFirst = false,
  // Kant-utvidelsen (v7.9.38): uten terreng-først, men med N50-arket. Kommer
  // ikke OSM innen fristen, lagres N50-arket som flisa og løftet returneres som
  // `osmArk` — se useMapExtend.
  n50Ark = false,
  isAuto = false,
  // Bygd av autofliser, ikke bestilt: kan ryddes (lib/arkRekkevidde.js).
  autoBygd = false,
  utmBbox: explicitUtmBbox = null,
  // Ferdig sondering fra kalleren (pickeren sonderer allerede for å vise
  // slider-taket). Sparer én runde. `undefined` ⇒ sonder her.
  probe: forhaandsProbe = undefined,
  // Skru av tetthets-automatikken helt for dette bygget.
  ignorerTetthet = false,
  // Skal bredden kunne klampes (trinn 2)? Pickeren VISER taket og lar brukeren
  // dra forbi det — der er breddevalget eksplisitt og skal respekteres, så bare
  // detaljnivået justeres. Snarvei-flyten (søk/GPS/«Bygg om») bruker en lagret
  // preferanse på et sted brukeren ikke har vurdert, og får begge trinnene.
  klampBredde = true,
  // Overstyr DEM-probe-oppløsningen (v6.5.0). Regelen under er en avveining for
  // kart i vanlig størrelse; et lite ark har råd til finere DEM enn
  // ekvidistansen alene tilsier. `undefined` ⇒ regelen, som før.
  demResolutionM = undefined,
}) {
  // Forhåndslast MapView-chunken (439 kB, 133 kB gz + avhengigheter) SAMTIDIG
  // med at byggingen starter. Uten den lastes den først ved `router.push` etter
  // at kartet er ferdig — altså hundrevis av ms til sekunder rett foran det
  // første kartet på første besøk eller etter en ny service-worker-versjon.
  // Gaten er `terrainFirst`, som er nøyaktig de flytene som navigerer TIL
  // MapView — kant-utvidelsen står allerede der. Rein prefetch: feiler den,
  // laster router-en chunken som før.
  if (terrainFirst) import('../views/MapView.vue').catch(() => {})

  // Kallerens egne opsjoner, til omstarten når en sen tetthets-sondering kapper
  // bredden (se «spekulativ» under).
  const kallOpsjoner = arguments[0]
  // Hentingene får sin EGEN avbryter: en omstart må kunne stoppe dem uten at
  // kallerens signal ser avbrutt ut.
  const indreStopp = new AbortController()
  if (ytreSignal?.aborted) indreStopp.abort()
  else ytreSignal?.addEventListener('abort', () => indreStopp.abort(), { once: true })
  const signal = indreStopp.signal

  const throwIfAborted = () => {
    if (signal?.aborted) throw new DOMException('Avbrutt', 'AbortError')
  }
  // Lett perf-instrumentering: timer fetch-trinn + buildSvg og logger én linje.
  const _now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())
  const _t0 = _now()
  const marks = {}
  const timeAsync = (label, p) => {
    const s = _now()
    return p.then(
      v => { marks[label] = Math.round(_now() - s); return v },
      e => { marks[label] = Math.round(_now() - s); throw e },
    )
  }
  // Aspekt (høyde/bredde): følger skjerm-formatet så kartet fyller MapView i
  // fullskjerm uten cream-letterbox over/under. Kalleren kan overstyre (f.eks.
  // picker-previewen sender samme aspekt den viser). aspect=1 ⇒ kvadrat.
  const mapAspect = aspect ?? viewportAspect()
  let bbox = bboxFromCenter(center.lat, center.lon, halfKm, mapAspect)

  // ── Datatetthet: mål FØR vi henter ────────────────────────────────────────
  // Samme innstilling (8 km) gir 448 KB i Lierne og 5,2 MB i Oslo sentrum.
  // Sonderingen teller OSM-features uten geometri (~200 B svar) og lar oss
  // velge detaljnivå — og, hvis selv `sparsom` ikke holder, en mindre bredde —
  // før den tunge hentingen starter.
  //
  // Hopp over når kalleren krever en EKSAKT extent (kant-sone-utvidelse: en
  // nabo-flis må dele gitteret bit-eksakt med aktiv flis, ellers blir det søm).
  let effHalfKm = halfKm
  let detaljNivaa = 'full'
  let tetthet = null
  // Under 4 km bredde endrer sonderingen nesten aldri noe (bredden kan ikke
  // klampes under 2 km, og «sparsom» slår først inn ved ekstrem tetthet), men den
  // koster én av IP-ens to Overpass-plasser rett før hovedspørringen — og ga 429
  // på hovedspørringen hver gang i nov. 2026 (v7.9.32).
  const tetthetVerdt = halfKm * 2 > TETTHET_MIN_BREDDE_KM
  const brukTetthet = (probe) => {
    // probe === null (nett nede, sondering feilet) ⇒ oppfør deg akkurat som før
    // tetthets-reglene fantes: full detalj, uendret bredde.
    const b = tetthetsBeslutning(probe, { breddeKm: halfKm * 2, aspect: mapAspect })
    if (!b) return null
    detaljNivaa = b.detaljNivaa
    tetthet = {
      indeks: Math.round(b.indeks),
      klasse: b.klasse,
      maksBreddeKm: b.maksBreddeKm,
      fraBreddeKm: halfKm * 2,
      tilBreddeKm: halfKm * 2,
    }
    return b
  }
  const maaKlampes = (b) => !!(b && klampBredde && b.breddeJustert && b.breddeKm > 0)
  // SPEKULATIV sondering (v9.0.14): sonderingen er en Overpass-spørring med 8 s
  // tak, og fram til nå ventet ALT på den — DEM, flisene og previewen. I
  // terreng-først-flytene fyres den nå parallelt med hentingene, som antar at
  // bredden står. Beslutningen tas når probe-DEM-et er inne (se
  // `avgjorTetthet`): må bredden likevel kappes, startes bygget på nytt med
  // svaret i hånda. Kommer svaret etter det, justerer det bare detaljnivået.
  const spekulativ = terrainFirst && !explicitUtmBbox && !ignorerTetthet &&
                     tetthetVerdt && forhaandsProbe === undefined
  let tetthetP = null
  if (spekulativ) {
    tetthetP = timeAsync('tetthet', probeDensityCached(bbox, { signal, timeoutMs: 8000 })).catch(() => null)
  } else if (!explicitUtmBbox && !ignorerTetthet && tetthetVerdt) {
    onProgress('Måler datamengden i området …')
    // 8 s tak, ikke standard-12. Pickeren har allerede sondert for slider-taket
    // og sender resultatet inn, så der koster dette ingenting. Cachen (30 d per
    // ~1 km-celle) gjør at gjentatte bygg i samme område er gratis.
    const probe = forhaandsProbe !== undefined
      ? forhaandsProbe
      : await timeAsync('tetthet', probeDensityCached(bbox, { signal, timeoutMs: 8000 }))
    throwIfAborted()
    const b = brukTetthet(probe)
    if (maaKlampes(b)) {
      tetthet.tilBreddeKm = b.breddeKm
      effHalfKm = b.breddeKm / 2
      bbox = bboxFromCenter(center.lat, center.lon, effHalfKm, mapAspect)
      console.log(
        `[tetthet] ${b.klasse} (indeks ${Math.round(b.indeks)}) — ` +
        `detalj «${detaljNivaa}», bredde ${halfKm * 2} → ${b.breddeKm} km`,
      )
    } else if (b && detaljNivaa !== 'full') {
      console.log(`[tetthet] ${b.klasse} (indeks ${Math.round(b.indeks)}) — detalj «${detaljNivaa}»`)
    }
  }

  const widthKm = (effHalfKm * 2).toFixed(1)
  const heightKm = (effHalfKm * 2 * mapAspect).toFixed(1)
  onProgress(`Henter kartdata for ${widthKm} × ${heightKm} km …`)

  // DEM-oppløsning (probe), 20 m med mindre kalleren overstyrer. Beregnes her
  // oppe fordi flis-cachen snapper bbox til dette rutenettet (multiplum av
  // 5/10/20 → også 5 m-justert for kyst-oppgraderingen). Proben holdes bevisst
  // billig + pålitelig: den brukes til kyst-deteksjon OG som fallback hvis
  // kyst-oppgraderingen under feiler/timer ut (aldri verre enn før).
  const resolutionM = demProbeOpplosning(demResolutionM)

  // Recompute WGS84-bbox fra ALLE fire UTM-hjørner (ikke bare SW+NE) så Overpass
  // dekker hele det rektangulære utsnittet — med bare diagonalen ble hjørnene
  // under-dekket og OSM-data manglet i kart-kantene.
  const wgs84FromUtmCorners = (ub) => {
    const cs = [
      utm32ToWgs84(ub.minE, ub.minN), utm32ToWgs84(ub.maxE, ub.minN),
      utm32ToWgs84(ub.minE, ub.maxN), utm32ToWgs84(ub.maxE, ub.maxN),
    ]
    return {
      south: Math.min(...cs.map(c => c.lat)), north: Math.max(...cs.map(c => c.lat)),
      west: Math.min(...cs.map(c => c.lon)), east: Math.max(...cs.map(c => c.lon)),
    }
  }

  // Beregn UTM-bbox tidlig så DEM-hentingen kan startes parallelt med Overpass/N50.
  let utmBbox
  if (explicitUtmBbox) {
    // Kalleren ga en autoritativ, allerede rutenett-snappet UTM-extent (kant-sone-
    // utvidelse: nabo-flis utledet med eksakt ±W/±H-offset fra aktiv flis, så
    // den deler aktiv-gitteret bit-eksakt → ingen søm/glipe). Bruk den direkte,
    // IKKE re-snap (no-op på en on-grid bboks, men unngår fremtidig drift). WGS84-
    // bboksen utledes fortsatt fra de fire hjørnene så fetch-laget dekker samme extent.
    utmBbox = explicitUtmBbox
    bbox = wgs84FromUtmCorners(utmBbox)
  } else {
    // Fire-hjørners UTM-extent (utm32BboxFromWgs84) så kartet blir kvadratisk for
    // en kvadratisk bbox — SW+NE-diagonalen alene undervurderte øst-vest og ga
    // portrett-kart vekk fra sentralmeridianen. Sendes uendret videre til buildSvg.
    utmBbox = utm32BboxFromWgs84(bbox)
    // Snap bbox til res-rutenettet så kart-grid og flis-grid flukter eksakt
    // (ingen resampling). Recompute WGS84-bbox fra de snappede hjørnene så
    // Overpass/buildSvg bruker SAMME extent som DEM-en.
    utmBbox = snapUtmBboxToGrid(utmBbox, resolutionM)
    bbox = wgs84FromUtmCorners(utmBbox)
  }

  // DEM-henting via flis-cache: gjenbruker overlappende fliser mellom kart, og
  // degraderer til én full fetch ved enhver feil (se demTileCache).
  const fetchDemFor = (res) => fetchDEMWithCache(utmBbox, { resolutionM: res, signal })

  // Vann-strategi:
  //   - SJØ: DEM (Kartverket NHM_DTM_25832). 0 m elevasjon = sjø.
  //   - INNSJØ: N50 Innsjø + OSM natural=water.
  //   - SJØKART: kun kjørt når DEM viser at bbox faktisk har piksler nær
  //     havflaten (≤ 0.5 m). For innlands-bbox er Sjøkart-WFS overflødig
  //     og kostet 2-10 s ekstra per kart-bygg. v8.10.18: gating fra DEM
  //     droppe Sjøkart-fetch helt når den ikke gir verdi.
  //
  // Perf-strategi:
  //   - Overpass, N50 og DEM kjøres parallelt fra start.
  //   - Sjøkart kjøres parallelt så snart DEM-resultatet bekrefter kyst-bbox;
  //     hard 8s timeout så et hengende Geonorge-endpoint aldri blokkerer kartet.
  // DEM-oppløsning — to-trinns ved kyst:
  //   Trinn 1 (probe): 20 m som default, 10 m når brukeren har valgt fine
  //     konturer (≤ 5 m ekvidistanse). Billig (4×4 km ≈ 40k celler), og gir
  //     oss det eksakte kyst-signalet via hasNearSeaLevelPixels (piksler
  //     ≤ 0.5 m = havflate — samme test som gater Sjøkart).
  //   Trinn 2 (oppgradering): er bbox-en kystnær, hentes DEM på nytt finere
  //     (5 m ≤ 8 km, 10 m ≤ 12 km — se coastalTargetResM-trappa under).
  //     Smale sund (f.eks. Nesøybrua, ~30-40 m) oppløses ikke ved 20/10 m —
  //     DEM-0.5m-masken klemmer halsen igjen og en øy blir til halvøy. 5 m
  //     åpner sundet. Kostnaden (16× piksler vs 20 m) betales KUN ved kysten;
  //     innlands-kart henter bare probe-DEM-et og er byte-identiske med før.
  //     Trygg degradering: feiler 5 m-hentingen (eller faller til syntetisk),
  //     beholder vi probe-DEM-et — kartet blir aldri verre enn før.
  // Konturer rendres fortsatt fint takket være Chaikin-glatting, og antall
  // høydekurver styres av ekvidistansen (uendret) — 5 m gir bare mer presise
  // vektorer, ikke flere kurver.
  // Oppgraderingen gates på faktisk celleantall (bredde × høyde / res²) i
  // tillegg til kyst — se coastalTargetResFor. Fineste trinn under taket vinner.
  const sizeKmTotal = effHalfKm * 2
  const coastalTargetResM = coastalTargetResFor(utmBbox)
  const canUpgradeToFineDem = coastalTargetResM != null &&
                              resolutionM > coastalTargetResM
  onProgress(`Henter høydedata (${resolutionM} m) og kartdata …`)
  const probeDemPromise = fetchDemFor(resolutionM)

  // Overpass + N50 fyres parallelt med DEM (delt mellom terreng- og full-bygg)
  // så OSM-hentingen (flaskehalsen) starter samtidig med DEM. Deklarert FØR
  // kyst-deteksjonen siden den trenger OSM-saltvanns-signalet.
  // Fase 2 (docs/PLAN_OSM_UAVHENGIG.md): de bakte flisene først, Overpass når
  // de ikke kan leses. Navnet `overpassP` er beholdt — det er OSM-løftet, og
  // fristen for N50-arket gjelder det uansett hvem som svarer.
  const overpassP = timeAsync('overpass', fetchOsm(bbox, { signal, onProgress }))
  const osmStatusP = overpassP.then(
    osm => ({ kilde: osm?.meta?.kilde ?? null, osmTid: osm?.meta?.osmTid ?? null, flisFeil: osm?.meta?.flisFeil ?? null }),
    () => null,
  )
  // Utfall av NVE-innsjø-hentingen → meta.nveInnsjoStatus (Utvikler-fanen):
  // feiler den stille på mobil (nett/CORS/utfall), er dette eneste sporet.
  let nveInnsjoStatus = null
  const n50P = timeAsync('n50', fetchN50Water(bbox, { onStatus: s => { nveInnsjoStatus = s } }).catch(e => {
    console.warn('N50-vann ikke tilgjengelig:', e.message)
    nveInnsjoStatus = { state: 'feil', message: String(e?.message ?? e) }
    return []
  }))
  // NVE innsjø-flater via `identify`. Dette er ØYEBLIKKELIG SAMME DATABASE som
  // fetchN50Water over, spurt på en annen måte — og den andre måten er
  // dårligere: identify mister øy-hullene. Fram til v7.7.14 ble begge fyrt på
  // hvert eneste bygg, og identify-svaret ble deretter kastet i vannMerge der
  // query hadde dekning: to fulle spørringer mot samme server for data vi
  // brukte én av. Nå er identify en EKTE fallback — den fyres bare når query
  // kom tomhendt tilbake (nede, CORS, ingen treff), som er nøyaktig det
  // tilfellet den ble laget for: uten den faller vi til rå OSM-vann som flommer
  // ut over land på store norske innsjøer (Røssvatnet, Namsvatnet). Feiler
  // aldri hardt → [].
  const nveLakesP = timeAsync('nve', n50P.then(n50Water => {
    if (n50Water.length) return []
    return fetchNveLakePolygons(bbox, { signal }).catch(e => {
      console.warn('NVE-innsjø ikke tilgjengelig:', e?.message ?? e)
      return []
    })
  }))
  // Fotruter og skiløyper (Kartverkets Turrutebasen) fra bakte fliser (v9.0.32).
  // WFS-en spørres bare når flisene ikke kan svare (null), og da med sitt eget
  // korte budsjett i assembleAndBuildFull. Feiler aldri hardt.
  let turruteStatus = null
  const turFlisP = timeAsync('turrute', fetchTurruteFliser(bbox, { signal }).catch(e => {
    console.warn('Turrute-fliser ikke tilgjengelig:', e?.message ?? e)
    return null
  }))
  const turruteP = turFlisP.then(flis => flis ? [] : fetchTurruteRoutes(bbox, {
    signal, onStatus: s => { turruteStatus = s },
  })).catch(e => {
    console.warn('Turrutebasen ikke tilgjengelig:', e?.message ?? e)
    turruteStatus = { state: 'feil', message: String(e?.message ?? e) }
    return []
  })
  const skiloypeP = turFlisP.then(flis => flis ? [] : fetchSkiloyper(bbox, { signal })).catch(e => {
    console.warn('Turrutebasen-skiløyper ikke tilgjengelig:', e?.message ?? e)
    return []
  })
  // N50-stinettet fra statiske fliser. Fyres parallelt; uttynningen mot OSM
  // OG Turrutebasen skjer i assembleAndBuildFull når alt er inne. Feiler aldri
  // hardt — er flisene ikke bakt, blir kartet som før.
  let n50StiStatus = null
  const n50StiP = timeAsync('n50sti', fetchN50StiLinjer(bbox, {
    signal, onStatus: s => { n50StiStatus = s },
  }).catch(e => {
    console.warn('N50-sti ikke tilgjengelig:', e?.message ?? e)
    n50StiStatus = { state: 'feil', message: String(e?.message ?? e) }
    return []
  }))
  // N50-vegnettet (bilveg + jernbane) — bare for N50-arket, der OSM mangler.
  // Fyres ved t = 0 likevel: flisene er lokale og cachet, og når vi vet at OSM
  // er sent ute, er det for sent å begynne å hente dem.
  const n50VegP = timeAsync('n50veg', fetchN50VegLinjer(bbox, { signal }).catch(e => {
    console.warn('N50-veg ikke tilgjengelig:', e?.message ?? e)
    return []
  }))
  // N50-arealdekke (myr) fra statiske fliser. Samme form som stinettet:
  // fyres parallelt, feiler aldri hardt. Er flisene ikke bakt, får kartet bare
  // OSM-myra som før — se n50ArealFetcher om hvorfor den fila tåler det.
  let n50ArealStatus = null
  const n50ArealP = timeAsync('n50areal', fetchN50Areal(bbox, {
    signal, onStatus: s => { n50ArealStatus = s },
  }).catch(e => {
    console.warn('N50-areal ikke tilgjengelig:', e?.message ?? e)
    n50ArealStatus = { state: 'feil', message: String(e?.message ?? e) }
    return []
  }))
  // N50-elveflater fra egne fliser (v7.9.0). 21 313 flater over 1 239 km² som
  // OSM bare har sporadisk — elveløp bredere enn en strek, som er nettopp det
  // en fisker og en som skal krysse trenger å se formen på.
  //
  // IKKE på kritisk sti, og det er et valg: innsjøene kommer fortsatt fra NVE,
  // så et ark uten elveflatene er fortsatt et lesbart turkart. Flisene ligger
  // dessuten på vårt eget opphav og er cachet av service workeren, så de er
  // normalt inne lenge før Overpass — budsjettet biter bare hvis noe henger.
  let n50VannStatus = null
  const n50VannP = timeAsync('n50vann', fetchN50Vann(bbox, {
    signal, onStatus: s => { n50VannStatus = s },
  }).catch(e => {
    console.warn('N50-vann ikke tilgjengelig:', e?.message ?? e)
    n50VannStatus = { state: 'feil', message: String(e?.message ?? e) }
    return []
  }))
  // Kulturminner (Kulturminnesøk brukerminner) — klikkbare tema-ikoner. Hentes
  // alltid ved bygging, så laget kan slås på uten ombygging. Cachet pr
  // kvantisert bbox (30 d). Feiler aldri hardt → [].
  const kulturminneP = timeAsync('kulturminne', (async () => {
    const key = kulturminneBboxKey(bbox)
    const cached = await cacheGet(key)
    if (Array.isArray(cached)) return cached
    const data = await fetchKulturminner(bbox, { signal }).catch(() => [])
    if (data.length) cacheSet(key, data, TTL.kulturminne)
    return data
  })())

  // ── Kyst-deteksjon: DEM-havflate OG ekte saltvann i OSM ───────────────
  // DEM-en alene kan ikke skille sjø fra en innlands-vannflate (begge ~0 m).
  // Vi krever derfor BÅDE havflate-piksler i DEM-en OG saltvanns-/kystlinje-
  // bevis i OSM før vi behandler kartet som kystnært. Innland-kart (Mjøsa,
  // Tyrifjorden) → coastal=false → ingen 5 m-oppgradering, ingen Sjøkart-WFS.
  // Resultatet caches så både DEM-oppgraderingen, Sjøkart-gaten og meta.coastal
  // bruker samme svar. Bare ventet på når DEM faktisk viser havflate-piksler
  // (ellers er svaret trivielt false og vi blokkerer ikke på Overpass).
  //
  // v12.0.17: OSM-saltvanns-signalet kappløpes mellom en bitteliten kystlinje-
  // probe (buildCoastProbeQuery, ~200 B svar på 1–3 s, samme predikat som
  // osmHasSaltwater) og den fulle Overpass-spørringen. Tidligere ventet både
  // kyst-DEM-oppgraderingen og Sjøkart transitivt på hele Overpass (det
  // tregeste kallet) bare for å få ja/nei på saltvann — proben løser det
  // 4–12 s tidligere på kystkart. Feiler proben, faller vi tilbake til det
  // autoritative svaret fra hovedspørringen (dagens oppførsel).
  //
  // v7.7.14: proben fyres ved t = 0 og ikke etter probe-DEM-et. Den er ~200 B
  // og trenger bare bbox — lot vi den henge på DEM-et, startet den tidligst
  // etter en full WCS-rundtur, og Sjøkart (som gates på samme promise) med
  // den. DEM-havflaten er fortsatt et KRAV, den er bare ikke lenger en
  // STARTPORT: hasNearSeaLevelPixels leses som et kortslutnings-nei etterpå.
  //
  // v7.9.37: havmasken (lib/havmaske.js, bakt fra N50 Havflate) svarer først.
  // Den er lokal og cachet, og den bruker ingen av de to Overpass-plassene per
  // IP — proben fyres bare når masken ikke vet (ikke bakt, offline, utenfor
  // rutenettet). Uten den ble N50-arket bygget som innland på hvert kystkart.
  let saltvannKilde = null
  const saltvannPromise = (async () => {
    const maske = await havmaskeSvar(bbox).catch(() => null)
    if (maske !== null) { saltvannKilde = 'havmaske'; return maske }
    saltvannKilde = 'overpass'
    const fullP = overpassP.then(osm => osmHasSaltwater(osm?.elements))
    const probeP = probeCoastline(bbox, { signal }).catch(() => fullP)
    return Promise.race([probeP, fullP]).catch(() => false)
  })()
  //
  // v7.9.3: gaten SKRIVER NED hva hver halvdel svarte. Et kystark uten sjø
  // ser identisk ut uansett hvilken av de to som sa nei — DEM-en som ikke
  // fant havflate, eller OSM som ikke fant saltvann — og fram til nå fantes
  // svaret ingen steder etter at byggingen var over. Hamningberg-saken gikk
  // en full runde i CI for å måle det Utvikler-fanen nå leser av på stedet.
  // `saltvann` blir stående null når DEM-halvdelen kortslutter: vi SPURTE
  // aldri, og «false» ville vært en påstand vi ikke har dekning for.
  let kystStatus = null
  const coastalPromise = probeDemPromise.then(async (probeDem) => {
    // IKKE `signal` — det navnet er AbortSignal-en i ytre scope.
    const demSignal = kystSignalFraDem(probeDem)
    kystStatus = {
      kyst: false, laveCeller: demSignal.lave, minM: demSignal.minM,
      celler: demSignal.celler, demKilde: demSignal.kilde, saltvann: null,
    }
    // Syntetisk probe = WCS feilet, og da kan DEM-halvdelen ikke svare. Vi
    // lar saltvanns-halvdelen avgjøre alene: det finnes ingen falsk DEM-sjø
    // å verne mot (mapBuilder dropper syntetisk DEM), sjøen tegnes fra
    // kystlinja, og kyst-oppgraderingen blir et nytt WCS-forsøk.
    const syntetisk = demSignal.kilde?.startsWith('synthetic') ?? false
    if (!demSignal.lave && !syntetisk) return false
    const salt = await saltvannPromise
    kystStatus.saltvann = salt
    kystStatus.saltvannKilde = saltvannKilde
    kystStatus.kyst = salt
    return salt
  })

  // Grense-kart: fyll celler utenfor norsk WCS-dekning (noData, eller en
  // kunstig ~0 m-klippe mot ekte terreng) fra global Terrarium-høyde, så
  // høydekurver krysser riksgrensa i stedet for å stable seg til en «mur».
  // Trygg/gated: full-dekning innlands-kart trigger ikke → DEM uendret, og
  // syntetisk DEM hoppes over. Feiler hentingen → DEM uendret.
  const maybeFillFromTerrarium = async (dem) => {
    if (!dem || dem.source?.startsWith('synthetic')) return dem
    try {
      const { dem: filled, filled: didFill, replaced } =
        await fillDemVoidsFromTerrarium(dem, utmBbox, { signal })
      if (didFill) {
        // MERK: «utenfor norsk dekning» = celler uten Kartverket-LiDAR. Det er
        // IKKE det samme som «utenfor Norge» — på kystkart er disse cellene
        // sjø (ingen LiDAR-retur over vann), ikke utland. Den gamle teksten
        // («utenfor norsk dekning») leste som «du er i utlandet» midt i
        // Oslofjorden. Nøytral, korrekt ordlyd i stedet.
        console.log(`[Terrarium] fylte ${replaced} celler uten norsk LiDAR-dekning (sjø/grenseområde)`)
        onProgress(`Fyller inn manglende høydedata fra global modell …`)
        return filled
      }
    } catch (e) {
      console.warn(`[Terrarium] fyll hoppet over: ${e?.message ?? e}`)
    }
    return dem
  }

  // Kjerne-DEM (probe + evt. kyst-oppgradering) skilt fra Terrarium-fyllet:
  // terreng-først-previewen venter kun på kjernen, mens full bygging venter på
  // det fylte DEM-et. Terrarium-fyllet (opptil 64 ekstra flis-fetches på
  // grensekart) lå tidligere på kritisk sti for previewen.
  const demCorePromise = timeAsync('dem', probeDemPromise.then(async (probeDem) => {
    // Ingen oppgradering mulig (for stort/allerede fint) → returnér probe-DEM-et
    // med en gang; vent IKKE på kyst-signalet (som blokkerer på Overpass).
    if (!canUpgradeToFineDem) {
      if (hasNearSeaLevelPixels(probeDem) && coastalTargetResM == null) {
        console.log(`[DEM] mulig kyst-kart ${sizeKmTotal.toFixed(1)} km — beholder ${resolutionM} m (finere DEM over celletaket)`)
      }
      return probeDem
    }
    const coastal = await coastalPromise
    if (!coastal) {
      return probeDem
    }
    // v12.1.53: prøv nest-fineste trinn (10 m) som reserve når 5 m feiler.
    // Mobil-WCS er flaky (kjent issue), og en feilet oppgradering betyr at
    // kartet blir stående på 20 m — som gir ~1–2 cellers land-dilasjon langs
    // kysten (Kirkenes-forskyvningen). 10 m-forespørselen er 4× mindre og
    // kan lykkes der 5 m timet ut; begge trinn caches i flis-cachen så en
    // vellykket henting gjør senere ombygginger raske.
    const upgradeSteps = coastalTargetResM === COASTAL_DEM_RES_M && COASTAL_DEM_MID_RES_M < resolutionM
      ? [COASTAL_DEM_RES_M, COASTAL_DEM_MID_RES_M]
      : [coastalTargetResM]
    for (const res of upgradeSteps) {
      onProgress(`Kystnært kart — henter DEM i ${res} m for skarpere kystlinje …`)
      try {
        const fine = await fetchDemFor(res)
        if (fine && !fine.source?.startsWith('synthetic')) return fine
        console.warn(`[DEM] ${res} m-oppgradering ga syntetisk DEM`)
      } catch (e) {
        console.warn(`[DEM] ${res} m-oppgradering feilet (${e?.message ?? e})`)
      }
    }
    console.warn(`[DEM] kyst-oppgradering feilet — beholder ${resolutionM} m`)
    return probeDem
  }))
  const demPromise = demCorePromise.then(maybeFillFromTerrarium)
  // Sjøkart gates på samme kyst-signal (DEM-havflate + OSM-saltvann). For
  // innlands-bbox (inkl. store innsjøer) hoppes WFS-hentingen helt over.
  const sjokartPromise = timeAsync('sjøkart', coastalPromise.then(coastal => {
    if (!coastal) {
      console.log('[Sjøkart] hopper over — bbox er innlands (ingen havflate + saltvann)')
      return { ...EMPTY_SJOKART, skipped: true }
    }
    // Areal-skalert tak (før: fast 8 s — for stramt for 10–12 km-kart, som
    // stille mistet dybdetall og kai/brygge/molo). Utfallet meldes til
    // brukeren via onProgress og føres inn i kart-meta (sjokartStatus).
    onProgress('Henter sjøkart-dybder og havnedata …')
    const timeoutMs = sjokartTimeoutForBbox(bbox)
    // signal videresendes nå: uten det fortsatte Sjøkart-requestene å leve (og
    // okkupere connections mot samme origin) etter at brukeren avbrøt
    // byggingen. withHardTimeout resolver bare med fallback — den aborterer
    // ingenting selv.
    return withHardTimeout(
      fetchSjokart(bbox, { signal }), timeoutMs,
      { ...EMPTY_SJOKART, timedOut: true, timeoutMs }, 'Sjøkart',
    ).then(res => {
      // trunkert/fetchErrors/debugSamples er diagnostikk, ikke feature-lister —
      // de må ut av `cats` før vi teller, ellers blåser de feature-tallet.
      const { fetchErrors, debugSamples, trunkert, ...cats } = res
      const n = Object.values(cats).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0)
      if (res.timedOut) onProgress(`Sjøkart svarte ikke innen ${Math.round(timeoutMs / 1000)} s — bygger uten dybdetall og kaier …`)
      else if (n === 0) onProgress('Sjøkart hadde ingen data her — bygger uten dybdetall og kaier …')
      else onProgress(`Sjøkart: ${n} dybde- og havne-features hentet …`)
      return res
    })
  }).catch(() => ({ ...EMPTY_SJOKART, failed: true })))

  // ALLTID ET NYTT ID. Opsjonen `id` fantes fra v6.5.0 til v7.8.14 fordi Fritt
  // lende bygde til det SAMME id-et hver gang — `saveMap` er en put, så put-en
  // var «forrige ark slettes». Med modusen borte har et bygg som overskriver et
  // eksisterende kart ingen lovlig avsender igjen, og en slik opsjon liggende er
  // en stille datatap-vei: én kaller som sender feil id, og brukerens kart er
  // borte uten en dialog.
  const id = generateMapId()
  // Marker som ferskt kart så MapView gir det en garantert «litt kontur + litt
  // relieff»-baseline (relieff persisteres globalt — er det skrudd til 0 ville
  // ellers ALLE nye kart blitt blast). Felles knutepunkt → dekker picker,
  // hjem-FAB og auto-kart likt. Consume-on-read i MapView.
  try { sessionStorage.setItem(`mapview-freshlook:${id}`, '1') } catch { /* noop */ }
  const isRealDem = (d) => d && !d.source?.startsWith('synthetic')

  // ÉN worker for hele byggingen (v7.7.14). Terreng-først bygger samme ark to
  // ganger; med en fersk worker per kall kostet det to kloner av DEM-et og to
  // komplette kontur-/stup-/topp-pass over et rutenett som ikke hadde endret
  // seg. Økta holder begge deler. Den lukkes når kartet er ferdig — i
  // finalize for terreng-først, ellers rett etter fullbygget.
  const byggOkt = apneByggeOkt({ signal })
  // DEM-et previewen brukte. Er fullbyggets DEM det SAMME objektet (ingen
  // kyst-oppgradering, ingen Terrarium-fyll), kan konturene gjenbrukes.
  let previewDem = null

  const buildEntry = ({ svg, counts, dem, source, pakketDem, hoyestePunkt, utenOsm }, partial) => ({
    id,
    navn,
    bbox,
    center: { ...center },
    // FAKTISK bygget halv-bredde, ikke den ønskede: ble bredden klampet av
    // tetthets-regelen, må «Bygg om», kant-utvidelsen og kart-listas info-linje
    // se den størrelsen som faktisk ligger i SVG-en.
    halfKm: effHalfKm,
    // Metadata for kart-listas info-linje (overlever listMaps som dropper
    // svg/dem). demResolutionM = faktisk DEM-oppløsning; demSource = coverage.
    equidistanceM,
    // Autoritativ UTM-extent, DUPLISERT fra SVG-ens data-meta med vilje.
    // Mosaikken må vite hvor en flis LIGGER for å avgjøre om den er
    // gitter-kompatibel og hvor den skal tegnes — og fram til v5.19.0 fantes
    // det svaret bare inne i SVG-strengen, så mosaikken måtte laste og
    // DOMParse hele flisa (1–5 MB) bare for å finne ut at den lå for langt unna.
    // Her følger den med i den LETTE meta-projeksjonen (projectMetaEntry
    // rest-spreader alt den ikke stripper), så flis-rektangelet er gratis.
    // Eldre lagrede kart mangler feltet; da faller mosaikken tilbake til å
    // parse, som før.
    utmBbox,
    demResolutionM: dem?.transform
      ? Math.round((Math.abs(dem.transform.pixelWidth) + Math.abs(dem.transform.pixelHeight)) / 2) || null
      : null,
    demSource: dem?.source ?? null,
    counts,
    svg,
    source,
    annotations: [],
    // Lagret DEM kappes til ~10 m: kartet er alt bakt med full oppløsning, og
    // det innebygde rutenettet trengs bare til høyde-ved-trykk/ruteprofil. Kutter
    // kartfila kraftig (1 m/1 km ≈ 4 MB → ~40 KB) uten merkbart tap. Selve
    // nedskaleringen skjer i bygge-workeren (pakkLagretDem) og kommer tilbake
    // som et transferert buffer — den lå på hovedtråden, på fullt rutenett.
    dem: pakketDem ?? null,
    highestPoint: hoyestePunkt ?? null,
    opprettet: Date.now(),
    partial: !!partial,
    // N50-arket (bygget uten OSM). Er det fortsatt satt etter en omlasting,
    // kom OSM aldri — statusbanneret sier da hva kartet FAKTISK viser.
    utenOsm: !!utenOsm,
    // Auto-genererte fliser markeres så tileCache kan kappe dem (de fjerneste
    // først) uten å røre brukerens egne kart fra picker/hjem-FAB.
    isAuto: !!isAuto,
    ...(autoBygd ? { autoBygd: true } : {}),
    // App-versjonen flisa ble bygd med. Auto-fliser fra ANDRE versjoner
    // gjenbrukes aldri (useArkFliser hopper over + rydder dem) — en cache av
    // ark bygd med gammel kode serverte ellers gamle data i «helt nye» kart
    // (innsjøer borte-saken 2026-07-20).
    appVersion: APP_VERSION,
  })

  // Full bygging: vent på alle kilder, slå sammen, bygg full SVG (worker).
  //
  // `utenOsm` bygger N50-arket (se n50Ark.js): samme sammenslåing, men uten å
  // vente på Overpass. To ting vi ellers ville ventet på henger også på
  // Overpass — kyst-svaret (kystlinje-proben er en Overpass-spørring) og
  // dermed det kyst-oppgraderte DEM-et — så de får bare det de rekker innen
  // fristen. Ukjent kyst bygges som innland: en falsk DEM-sjø flommer land, en
  // manglende sjø fylles inn av OSM-arket.
  const assembleAndBuildFull = async ({ utenOsm = false } = {}) => {
    // Kritisk sti: OSM + DEM + vann. Disse AVGJØR om kartet er lesbart — et ark
    // uten stinett eller uten innsjøer er ikke et turkart, så her venter vi så
    // lenge kildenes egne tidsgrenser sier.
    let osmData, n50Water, nveLakes, dem, coastal
    if (utenOsm) {
      osmData = { elements: [] }
      ;[n50Water, nveLakes] = await Promise.all([n50P, nveLakesP])
      dem = await withHardTimeout(demPromise, SEKUNDAER_BUDSJETT_MS, null, 'DEM (N50-ark)') ??
        await probeDemPromise
      coastal = await withHardTimeout(coastalPromise, SEKUNDAER_BUDSJETT_MS, false, 'Kyst (N50-ark)')
    } else {
      ;[osmData, n50Water, nveLakes, dem] = await Promise.all([overpassP, n50P, nveLakesP, demPromise])
    }
    // Sekundærkildene får et RESTBUDSJETT målt fra at kritisk sti er inne
    // (v7.7.14). De fyres alle ved t = 0, altså parallelt med Overpass — som er
    // flaskehalsen (81–97 % av tida) — så når vi står her har de allerede hatt
    // hele Overpass-tida på seg. Budsjettet biter derfor bare når en tjeneste
    // henger, og det er nøyaktig tilfellet der ÉN treg tredjepart tidligere
    // holdt hele kartet: kulturminner kunne bruke 12 s × 3 forsøk × 20 sider.
    // Alle fire degraderer allerede trygt til tomt, og statusen skrives så
    // Utvikler-fanen viser HVORFOR laget mangler.
    // Tidene i perf-linja er kildens EGEN tid, også når svaret kom etter
    // budsjettet og ble forkastet — lista sier hvilke som ikke kom med.
    const ikkeBrukt = []
    const budsjett = (p, fallback, label, settStatus, ms = SEKUNDAER_BUDSJETT_MS) => withHardTimeout(
      p.then(v => v, () => fallback), ms, fallback, label,
    ).then(v => {
      if (v === fallback) {
        ikkeBrukt.push(label.replace(' (restbudsjett)', ''))
        settStatus?.()
      }
      return v
    })
    const turruterMedBudsjett = async () => {
      const flis = await withHardTimeout(turFlisP, SEKUNDAER_BUDSJETT_MS, null, 'Turrute-fliser (restbudsjett)')
      if (flis) {
        turruteStatus = { state: 'ok', ruter: flis.fot.length, kilde: 'fliser' }
        return flis
      }
      const [fot, ski] = await Promise.all([
        budsjett(turruteP, [], 'Turrutebasen (restbudsjett)',
          () => { turruteStatus = { state: 'feil', message: 'svarte ikke innen restbudsjettet' } },
          TURRUTE_BUDSJETT_MS),
        budsjett(skiloypeP, [], 'Turrutebasen-ski (restbudsjett)', undefined, TURRUTE_BUDSJETT_MS),
      ])
      return { fot, ski }
    }
    const [sjokart, kulturminner, { fot: turruteRoutes, ski: skiloyper }, n50StiLinjer, n50Areal, n50Rivers] = await Promise.all([
      budsjett(sjokartPromise, { ...EMPTY_SJOKART, timedOut: true }, 'Sjøkart (restbudsjett)'),
      budsjett(kulturminneP, [], 'Kulturminner (restbudsjett)'),
      turruterMedBudsjett(),
      budsjett(n50StiP, [], 'N50-sti (restbudsjett)',
        () => { n50StiStatus = { state: 'feil', message: 'svarte ikke innen restbudsjettet' } }),
      budsjett(n50ArealP, [], 'N50-areal (restbudsjett)',
        () => { n50ArealStatus = { state: 'feil', message: 'svarte ikke innen restbudsjettet' } }),
      budsjett(n50VannP, [], 'N50-vann (restbudsjett)',
        () => { n50VannStatus = { state: 'feil', message: 'svarte ikke innen restbudsjettet' } }),
    ])
    const sjokartElements = sjokartToElements(sjokart)
    // Merkede fotruter, tynnet mot OSM-ferdselslinjene: ~72 % av Turrutebasen
    // ligger oppå stier vi allerede tegner, og uten uttynning ville hver av dem
    // blitt tegnet dobbelt med et par meters forskyvning.
    // En grov OSM-sti som en detaljert rute følger, viker for ruta (v7.9.10) —
    // ellers tynnes den buktede ruta bort mot en rett strek. Se linjeDedup.js.
    const { elementer: osmStier, fjernet: grovOsm } = fjernGrovOsm(osmData.elements, [...turruteRoutes, ...n50StiLinjer])
    if (grovOsm.length) console.log(`[Stier] ${grovOsm.length} grove OSM-stier erstattet av detaljerte ruter: ${grovOsm.join(', ')}`)
    const turruteElements = turruteElementsFrom(turruteRoutes, osmStier, turruteStatus)
    // N50 tynnes mot OSM **og** Turrutebasen: rekkefølgen betyr at en sti
    // Turrutebasen alt har tegnet ikke tegnes en gang til av N50.
    const n50StiElements = n50StiElementerFra(
      n50StiLinjer, [...osmStier, ...turruteElements], n50StiStatus)
    const skiElements = skiloypeElementsFrom(skiloyper, osmData.elements)

    // Vann-stacken: OSM + N50/NVE-innsjø + NVE-fallback, slått sammen etter
    // reglene i vannMerge.js. Kilden er autoritativ for DET DEN LEVERER —
    // innsjø-flater der den har dekning — og for ingenting mer: elveløp,
    // bekker og sjø kommer fortsatt fra OSM/DEM/Sjøkart.
    const vannFlagg = vannKildeFlagg(n50Water)
    const n50HasSea = vannFlagg.harSjo
    // Arealdekke slås sammen FØR vann: vann-stacken leser OSM-elementene for å
    // avgjøre dekning, og myr er ikke vann — men rekkefølgen holder listene
    // forutsigbare, og arealMerge rører kun `natural=wetland`.
    const osmElements = slaaSammenAreal({ osm: osmStier, n50Areal })
    const elements = slaaSammenVann({ osm: osmElements, n50Water, nveLakes, n50Rivers })
    if (sjokartElements.length > 0) elements.push(...sjokartElements)
    if (turruteElements.length > 0) elements.push(...turruteElements)
    if (n50StiElements.length > 0) elements.push(...n50StiElements)
    if (skiElements.length > 0) elements.push(...skiElements)
    // Vegene bare i N50-arket: OSM har alle vegene, og en N50-veg som ligger
    // noen meter ved siden av sin OSM-tvilling er en dobbel strek.
    const n50VegElements = utenOsm
      ? n50VegTilElementer(await withHardTimeout(n50VegP, SEKUNDAER_BUDSJETT_MS, [], 'N50-veg (N50-ark)'))
      : []
    if (n50VegElements.length > 0) elements.push(...n50VegElements)

    const sourceParts = utenOsm ? ['N50 (OSM venter)'] : ['OSM']
    if (n50Water.length > 0) sourceParts.push(`N50/NVE-innsjø (${n50Water.length} vann${n50HasSea ? ', m/sjø' : ''})`)
    if (nveLakes.length > 0) sourceParts.push(`NVE (${nveLakes.length} innsjø)`)
    if (n50Rivers.length > 0) sourceParts.push(`N50-elv (${n50Rivers.length} elveflater)`)
    if (sjokartElements.length > 0) sourceParts.push(`Sjøkart (${sjokartElements.length} dybde-features)`)
    if (turruteElements.length > 0) sourceParts.push(`Turrutebasen (${turruteElements.length} rutestrekk)`)
    if (n50StiElements.length > 0) sourceParts.push(`N50-sti (${n50StiElements.length} strekk)`)
    if (skiElements.length > 0) sourceParts.push(`Turrutebasen (${skiElements.length} skiløype-strekk)`)
    if (n50VegElements.length > 0) sourceParts.push(`N50-veg (${n50VegElements.length} strekk)`)
    if (n50Areal.length > 0) {
      // Kilde-strengen sier hva vi FIKK, ikke hva baken kan levere: den er det
      // eneste stedet en bruker ser at et ark mangler skog fordi flisene ikke
      // lastet. «N50-myr» sto her fram til v5.26.0 og ville løyet om et ark
      // fullt av skog og breer.
      const flagg = arealKildeFlagg(n50Areal)
      const deler = []
      if (flagg.harMyr) deler.push('myr')
      if (flagg.harSkog) deler.push('skog')
      if (flagg.harIsbre) deler.push('isbre')
      sourceParts.push(`N50-arealdekke (${n50Areal.length} flater: ${deler.join(', ') || 'navn'})`)
    }
    sourceParts.push('DEM-sjø (NHM_DTM_25832)')
    const source = sourceParts.join(' + ')

    if (!utenOsm) coastal = await timeAsync('kystvent', Promise.resolve(coastalPromise))
    throwIfAborted()
    marks['førBygg'] = Math.round(_now() - _t0)
    onProgress(`Bygger SVG fra ${elements.length} elementer …`)
    // buildSvg i Web Worker så det tunge passet ikke fryser UI-en. signal
    // avbryter (terminerer workeren) ved prefetch-bom.
    const { svg, counts, timings, pakketDem, hoyestePunkt } = await timeAsync('buildSvg', byggOkt.bygg(elements, bbox, {
      utmBbox,                       // authoritativ extent (samme som DEM-fetch) → kvadratisk + bit-eksakt
      contourIntervalM: equidistanceM,
      scaleDenom: 10000,
      // DEM-sjø KUN på kystnære kart (coastal = DEM-havflate + OSM-saltvann).
      // Innlands leser NHM_DTM både innsjø-flater (ingen LiDAR-retur over vann)
      // OG nodata som ~0 m, så buildSeaFromDem ville klassifisere hele kartet
      // som «sjø» og flomme tørt land blått (Hattfjelldal/Børgefjell-saken —
      // stier og ruter gikk tvers over den falske sjøen). Innlands-vann kommer
      // fra NVE/N50/OSM-vektor i stedet (ekte innsjø-geometri). Samme coastal-
      // gate styrer allerede Sjøkart-WFS og 5 m-DEM-oppgraderingen.
      // DEKNING for N50-arealdekket, ikke «fant vi skog». Over tregrensa er
      // «ingen skog» et SVAR, ikke et manglende svar — se mapBuilder.
      arealDekning: n50ArealStatus?.dekning === true,
      skipDemSea: !coastal,
      coastal,                       // kyst vs innland → meta.coastal (MapView høyde-ærlighet)
      kystStatus,                    // HVILKEN halvdel av gaten som svarte hva (Utvikler-fanen)
      // Sjøkart-utfall → meta.sjokartStatus (Utvikler-fanen): gjør den stille
      // WFS-fallbacken synlig — hvorfor dybdetall/kai mangler.
      sjokartStatus: summarizeSjokartStatus(sjokart, sjokartElements.length),
      nveInnsjoStatus,               // NVE-innsjø-utfall → meta (Utvikler-fanen)
      turruteStatus,                 // Turrutebasen-utfall → meta (Utvikler-fanen)
      // N50-arket venter ikke på OSM, og skal heller ikke vente på statusen.
      osmStatus: utenOsm ? null : await osmStatusP,
      n50StiStatus,                  // N50-sti-utfall → meta (Utvikler-fanen)
      n50VannStatus,                 // N50-elveflate-utfall → meta (Utvikler-fanen)
      kulturminner,
      // Tetthets-beslutningen: styrer klynge-avstander, hvilke støy-lag som
      // droppes og navne-takene. 'full' = byte-identisk med før.
      detaljNivaa,
      tetthet,
    }, {
      dem,
      // Samme DEM-objekt som previewen? Da er konturene, stupkantene og
      // toppene allerede regnet ut inne i workeren.
      gjenbrukDem: previewDem != null && dem === previewDem,
      pakkDem: isRealDem(dem),
    }))
    // Fullbygget etter et N50-ark får gjenbruke konturene når DEM-et er det samme.
    if (utenOsm) previewDem = dem

    const ti = timings ?? {}
    const inner = Object.keys(ti).map(k => `${k} ${Math.round(ti[k])}`).join(', ')
    logPerf(
      `[perf] v${APP_VERSION} kart ${(effHalfKm * 2).toFixed(1)}km total ${Math.round(_now() - _t0)}ms | ` +
      // tetthet er den ENE ventetiden vi la til (sonderingen blokkerer, fordi
      // bredden må være avgjort før DEM-extenten snappes) — den skal være målbar.
      `tetthet ${marks.tetthet ?? '-'} | ` +
      `overpass ${marks.overpass ?? '-'} | n50 ${marks.n50 ?? '-'} | nve ${marks.nve ?? '-'} | dem ${marks.dem ?? '-'} | ` +
      `sjøkart ${marks['sjøkart'] ?? '-'} | turrute ${marks.turrute ?? '-'} | n50sti ${marks.n50sti ?? '-'} | n50areal ${marks.n50areal ?? '-'} | førBygg ${marks['førBygg'] ?? '-'} (kystvent ${marks.kystvent ?? '-'}) | buildSvg ${marks.buildSvg ?? '-'}${inner ? ` (${inner})` : ''}` +
      `${ikkeBrukt.length ? ` | ikke brukt: ${ikkeBrukt.join(', ')}` : ''}` +
      `${terrainFirst ? ' [terreng-først]' : ''} [ms]`
    )
    return { svg, counts, dem, source, pakketDem, hoyestePunkt, utenOsm }
  }

  // Beslutningspunktet for den spekulative sonderingen: probe-DEM-et er inne,
  // og ingenting er tegnet eller lagret ennå. Sonderingen får en kort frist
  // (målt fra start) — et svar fra cache er der alt, et tregt Overpass skal
  // ikke holde previewen.
  if (spekulativ) {
    await probeDemPromise.catch(() => null)
    throwIfAborted()
    const UAVKLART = Symbol('uavklart')
    const rest = Math.max(0, TETTHET_FRIST_MS - (_now() - _t0))
    const svar = await Promise.race([tetthetP, new Promise(r => setTimeout(() => r(UAVKLART), rest))])
    throwIfAborted()
    if (svar === UAVKLART) {
      tetthetP.then(sen => {
        const b = brukTetthet(sen)
        if (maaKlampes(b)) console.log(`[tetthet] sent svar — bredden står (${halfKm * 2} km), detalj «${detaljNivaa}»`)
      })
    } else if (maaKlampes(brukTetthet(svar))) {
      indreStopp.abort()
      byggOkt.avslutt()
      for (const p of [overpassP, osmStatusP, n50P, nveLakesP, turFlisP, turruteP, skiloypeP, n50StiP, n50VegP,
        n50ArealP, n50VannP, kulturminneP, saltvannPromise, coastalPromise, demPromise, sjokartPromise]) {
        p.catch(() => {})
      }
      return buildMapFromCenter({ ...kallOpsjoner, probe: svar })
    }
  }

  // Terreng-først: vent KUN på DEM, bygg konturer + DEM-sjø straks og lagre, og
  // fyll inn OSM/full bygging i bakgrunnen (mapFinalizers → MapView re-render).
  // Gir bruker terreng å «lese» mens Overpass (flaskehalsen) fortsatt lastes.
  // Trygg fallback: syntetisk DEM eller feil → bygg full som vanlig.
  if (terrainFirst) {
    try {
      // Previewen bygges fra PROBE-DEM-et, ikke fra kjerne-DEM-et. Kjernen
      // venter på kyst-signalet og så på en ny WCS-henting i 5/10 m (opptil
      // 4 MB), altså to rundturer til før «terrenget straks» i det hele tatt
      // kan tegnes på et kystkart. Probe-DEM-et er alt i hånda her, og
      // fullbygget bruker uansett det oppgraderte + Terrarium-fylte DEM-et og
      // overskriver previewen når det er klart.
      const dem = await probeDemPromise
      if (isRealDem(dem)) {
        previewDem = dem
        const terrain = await timeAsync('terreng', byggOkt.bygg([], bbox, {
          utmBbox,                   // samme authoritative extent som full-bygget
          contourIntervalM: equidistanceM,
          scaleDenom: 10000,
          // Terreng-preview hopper over DEM-sjø: coastal-signalet er ikke
          // tilgjengelig billig her (krever Overpass), og en innlands-flom skal
          // ikke blinke til. Full-bygget fyller inn riktig vann straks det er klart.
          skipDemSea: true,
          // Samme kontur-tall-tak som full-bygget, ellers ville antall høydetall
          // hoppet når full-SVG-en erstatter terreng-previewen.
          detaljNivaa,
        }, { dem, pakkDem: true }))
        throwIfAborted()
        const entry = buildEntry(
          { ...terrain, dem, source: 'Terreng (DEM) — fyller inn detaljer …' },
          true,
        )
        await saveMap(entry)
        registrerEntry(id, entry)
        logPerf(`[perf] terreng-preview etter ${Math.round(_now() - _t0)}ms | tetthet ${marks.tetthet ?? 'venter'} | terreng ${marks.terreng ?? '-'} [ms]`)
        onProgress('Terreng klart — fyller inn stier og detaljer …')
        const byggOgLagreFull = async () => {
          const full = await assembleAndBuildFull()
          const fullEntry = buildEntry(full, false)
          await saveMap(fullEntry)
          // Legg den ferdige entryen i registeret FØR promisen resolver, så den
          // stille re-lastingen i MapView rendrer denne i stedet for å lese
          // IndexedDB om igjen.
          registrerEntry(id, fullEntry)
          return fullEntry
        }
        // Økta (og DEM-et den holder) lever til fullbygget er ferdig.
        let fullP = null
        const finalize = (async () => {
          const kritiskUtenOsmP = Promise.all([n50P, nveLakesP, probeDemPromise, n50StiP])
          if (await osmInnenFrist(overpassP, kritiskUtenOsmP)) return byggOgLagreFull()
          // OSM er sent ute: bygg N50-arket og lagre det som kartet, og legg
          // OSM-arket i registeret som NESTE finalize — MapView henter det
          // etter å ha rendret dette. Lagres som partial: lukkes appen før
          // OSM kommer, tilbyr kartet «Fullfør» som et avbrutt bygg.
          let n50Ark
          try {
            n50Ark = await assembleAndBuildFull({ utenOsm: true })
          } catch (e) {
            if (signal?.aborted) throw e
            console.warn(`[N50-ark] feilet (${e?.message ?? e}) — venter på OSM-arket`)
            return byggOgLagreFull()
          }
          throwIfAborted()
          const arkEntry = buildEntry(n50Ark, true)
          await saveMap(arkEntry)
          fullP = byggOgLagreFull()
          fullP.catch(() => { /* MapView-konsumenten håndterer feil */ })
          mapFinalizers.set(id, fullP)
          registrerEntry(id, arkEntry)
          return arkEntry
        })()
        finalize.catch(() => { /* MapView-konsumenten håndterer feil */ })
        finalize
          .then(() => fullP, () => null)
          .then(() => byggOkt.avslutt(), () => byggOkt.avslutt())
        mapFinalizers.set(id, finalize)
        return { id, entry, finalize }
      }
    } catch (e) {
      if (signal?.aborted) throw e
      console.warn(`[terreng-først] feilet (${e?.message ?? e}) — bygger full som vanlig`)
    }
  }

  // Kant-utvidelsen: ingen preview, men samme N50-ark som terreng-først. Flisa
  // er ferdig når N50-arket er lagret; OSM-arket skriver over den i bakgrunnen.
  if (n50Ark) {
    const kritiskUtenOsmP = Promise.all([n50P, nveLakesP, probeDemPromise, n50StiP])
    if (!(await osmInnenFrist(overpassP, kritiskUtenOsmP))) {
      let ark = null
      try {
        ark = await assembleAndBuildFull({ utenOsm: true })
      } catch (e) {
        if (signal?.aborted) { byggOkt.avslutt(); throw e }
        console.warn(`[N50-ark] feilet (${e?.message ?? e}) — venter på OSM-arket`)
      }
      if (ark) {
        throwIfAborted()
        const arkEntry = buildEntry(ark, true)
        await saveMap(arkEntry)
        const osmArk = (async () => {
          try {
            const full = await assembleAndBuildFull()
            // Er flisa kappet bort mens OSM hentet, skal den ikke gjenoppstå.
            if (!(await loadMap(id).catch(() => null))) return null
            const fullEntry = buildEntry(full, false)
            await saveMap(fullEntry)
            return fullEntry
          } finally {
            byggOkt.avslutt()
          }
        })()
        osmArk.catch(() => { /* N50-arket blir stående */ })
        return { id, entry: arkEntry, osmArk }
      }
    }
  }

  // Normal / fallback: bygg full og lagre.
  let full
  try {
    full = await assembleAndBuildFull()
  } finally {
    byggOkt.avslutt()
  }
  const entry = buildEntry(full, false)
  throwIfAborted()
  await saveMap(entry)
  registrerEntry(id, entry)
  return { id, entry }
}

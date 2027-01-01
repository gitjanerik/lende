// Headless kart-bygging for MCP-serveren. Samme løype som CI-scriptet
// (scripts/build-vardasen-svg.js): Overpass + N50 + DEM/DOM → buildSvg.
// Kjører i ren Node — ingen IndexedDB, ingen Web Worker.

import { DOMParser, parseHTML } from 'linkedom'
import { buildSvg } from '../src/lib/mapBuilder.js'
import { bboxFromCenter } from '../src/lib/kartUtsnitt.js'
import { fetchOsm } from '../src/lib/osmKilde.js'
import { fetchDEM } from '../src/lib/demFetcher.js'
import { fillDemVoidsFromTerrarium } from '../src/lib/terrariumDem.js'
import { fetchN50Water } from '../src/lib/n50Fetcher.js'
// Vann-sammenslåingen er DELT med appen (createMapFlow) — se lib/vannMerge.js.
import { slaaSammenVann } from '../src/lib/vannMerge.js'
import { slaaSammenAreal } from '../src/lib/arealMerge.js'
import { fetchTurruteRoutes, turruteElementsFrom, fetchSkiloyper, skiloypeElementsFrom } from '../src/lib/turrutebasenFetcher.js'
import { fetchN50StiLinjer, n50StiElementerFra, fetchN50VegLinjer, n50VegTilElementer } from '../src/lib/n50StiFetcher.js'
import { fjernGrovOsm } from '../src/lib/linjeDedup.js'
import { fetchN50Areal, fetchN50Vann } from '../src/lib/n50ArealFetcher.js'
import { hentSkoghoyde } from '../src/lib/skoghoydeFetcher.js'
import { utm32BboxFromWgs84, wgs84BboxFromUtm32 } from '../src/lib/utm.js'
import { parsePathSubpaths } from '../src/lib/pathUtils.js'
import { ROUTABLE_CODES, BARRIER_CODES } from '../src/lib/routing.js'
import { poiType, parseLen, sumTranslate, mmToUnitFromSvg, dedupePoi } from '../src/lib/mapPoi.js'
import { buildSearchIndex, filterIndex } from '../src/composables/useMapSearch.js'
import { probeDensity } from '../src/lib/densityProbe.js'
import { tetthetsBeslutning } from '../src/lib/mapDensityRules.js'
import { pathToFileURL } from 'node:url'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Appen leser N50-sti-flisene over HTTP under Vites BASE_URL. Headless kjører i
// Node uten den, så vi leser rett fra repoets public/-katalog.
//
// MERK: Node-ens `fetch` støtter IKKE `file:` («not implemented... yet...»), så
// en fil-URL alene holder ikke — vi må gi fetcheren en egen leser. Uten den fikk
// MCP-bygde kart null N50-stier, helt stille, siden uthentingen aldri feiler
// hardt. Er flisene ikke bakt, gir ENOENT 404 og kartet blir som før.
//
// Katalogen regnes ut LAZILY, og bare der det finnes et filsystem (v5.18.2).
// Denne fila bundles også inn i Cloudflare-Workeren (cloudflare/mcp-worker), og
// der er `import.meta.url` undefined. Som en konstant på modulnivå kastet
// `fileURLToPath(undefined)` i det Workeren startet — så HVER ENESTE deploy av
// MCP-Workeren feilet fra v5.0.16 og framover, uten at noe i appen merket det.
// Gaten som fanger det nå er `npm run boot:workers` (scripts/worker-boot.mjs).
let n50Katalog                     // undefined = ikke regnet ut ennå, null = ingen disk

function n50StiKatalog() {
  if (n50Katalog !== undefined) return n50Katalog
  n50Katalog = null
  try {
    const her = import.meta.url
    if (her) n50Katalog = join(dirname(fileURLToPath(her)), '..', 'public', 'data', 'n50-sti') + '/'
  } catch { n50Katalog = null }
  return n50Katalog
}

/** Fil-URL til N50-sti-flisene, eller null når vi ikke har et filsystem. */
export function n50StiBasePath() {
  const k = n50StiKatalog()
  return k ? pathToFileURL(k).href : null
}

/**
 * Hvor N50-sti-flisene skal hentes fra, og hvem som skal lese dem.
 *
 * Tre kilder, i prioritert rekkefølge:
 *   1. `eksplisitt` — en URL kalleren gir oss. Cloudflare-Workeren sender
 *      HTTPS-adressen til flisene på GitHub Pages (N50_STI_BASE), som er
 *      NØYAKTIG de samme filene appen bruker.
 *   2. Disk — Node med repoet tilgjengelig (MCP-stdio, fasit, CI-scriptene).
 *   3. Ingen — da hopper vi over N50 framfor å be fetcheren om en relativ URL
 *      den ikke kan slå opp.
 *
 * LESEREN VELGES PÅ PROTOKOLL, ikke på miljø: Node-ens `fetch` støtter ikke
 * `file:`, så en fil-URL må gjennom `lesN50StiFraDisk`; en `https:`-URL skal
 * gjennom fetcherens egen `hentBytesViaFetch` (vi sender da ingen `hentBytes`).
 *
 * Hvorfor dette finnes: i workerd er `import.meta.url` undefined, så
 * `n50StiKatalog()` gir null der — og fra v5.0.16 til v5.18.6 bygde
 * MCP-Workeren HVERT ENESTE kart uten N50-stier, helt stille, siden uthentingen
 * aldri feiler hardt. Det er 179 706 km sti/traktorveg som manglet i skyen mens
 * appen hadde dem.
 */
export function n50StiKilde(eksplisitt) {
  const basePath = eksplisitt || n50StiBasePath()
  if (!basePath) return null
  return basePath.startsWith('file:')
    ? { basePath, hentBytes: lesN50StiFraDisk }
    : { basePath }
}

/**
 * Samme tre-trinns valg som n50StiKilde, mot arealdekke-flisene. Egen katalog,
 * samme regel — og samme fallgruve: i workerd er `import.meta.url` undefined,
 * så uten en eksplisitt URL fra kalleren bygges kartet uten N50-myr. Stille.
 */
export function n50ArealKilde(eksplisitt) {
  return n50FlisKilde(eksplisitt, 'n50-areal')
}

/**
 * Samme tre-trinns valg mot VANN-flisene (elveflater). Egen katalog fordi
 * manifestet er klientens cache-nøkkel — se VANN_TYPER i
 * scripts/bygg-n50-areal.mjs.
 */
export function n50VannKilde(eksplisitt) {
  return n50FlisKilde(eksplisitt, 'n50-vann')
}

/**
 * Samme tre-trinns valg mot VEG-flisene (bilveg + jernbane, bare N50-arket).
 */
export function n50VegKilde(eksplisitt) {
  return n50FlisKilde(eksplisitt, 'n50-veg')
}

// Delt mekanikk for begge katalogene. Den lå i to nesten like kopier for sti og
// areal; en tredje kopi for vann ville vært den dupliseringen CLAUDE.md sin
// gjeld-seksjon ber om å stoppe FØR den skrives.
function n50FlisKilde(eksplisitt, katalog) {
  let basePath = eksplisitt
  if (!basePath) {
    try {
      const her = import.meta.url
      if (her) {
        basePath = pathToFileURL(
          join(dirname(fileURLToPath(her)), '..', 'public', 'data', katalog) + '/').href
      }
    } catch { basePath = null }
  }
  if (!basePath) return null
  return basePath.startsWith('file:')
    ? { basePath, hentBytes: lesN50StiFraDisk }
    : { basePath }
}

export async function lesN50StiFraDisk(url) {
  try {
    const buf = await readFile(fileURLToPath(url))
    return { status: 200, bytes: new Uint8Array(buf) }
  } catch (e) {
    return { status: e?.code === 'ENOENT' ? 404 : 500, bytes: null }
  }
}

// sjokartFetcher sjekker `typeof DOMParser` for GML-parsing — uten shim
// returnerer den tomt og kystkart mister dybdedata i Node.
if (typeof globalThis.DOMParser === 'undefined') {
  globalThis.DOMParser = DOMParser
}

// Velg DEM/DOM-oppløsning ut fra kart-arealet så WCS-forespørselen holder seg
// under et celletak. Headless-motstykket til appens coastalTargetResFor: små
// kart beholder 5 m (uendret oppførsel ≤ ~8×8 km), mens store turområder/
// nasjonalparker faller til 10/20/25 m i stedet for å be om titalls millioner
// celler, time ut, og falle stille tilbake til syntetisk DEM (terrengløst kart).
const DEM_MAX_CELLS = 4e6
export function demResolutionForArea(utmBbox, maxCells = DEM_MAX_CELLS) {
  const areaM2 = (utmBbox.maxE - utmBbox.minE) * (utmBbox.maxN - utmBbox.minN)
  if (!(areaM2 > 0)) return 5
  for (const res of [5, 10, 20, 25]) {
    if (areaM2 / (res * res) <= maxCells) return res
  }
  return 25
}

// 'fallback' lover N50-arket når OSM feiler, men et Overpass som HENGER feiler
// ikke: fire forsøk à 60 s med backoff er over fire minutter, lenger enn noen
// MCP-klient venter (røyktesten i deploy-mcp-worker.yml gir opp etter 180 s).
// Fristen gjelder flisene og Overpass til sammen, og starter når hentingen gjør det.
export const OSM_FRIST_FALLBACK_MS = 45000

/**
 * Bygg et komplett turkart headless.
 *
 * `detaljNivaa` kan settes eksplisitt; utelates den sonderes datatettheten med
 * samme regler som appen (mapDensityRules), så et Oslo-kart fra MCP blir like
 * lett som fra appen. `tetthetAv: true` skrur sonderingen helt av.
 *
 * @param {{lat:number, lon:number, halfKm:number, equidistanceM?:number,
 *          detaljNivaa?:string, tetthetAv?:boolean, n50StiBase?:string}} opts
 *   n50StiBase — hvor N50-sti-flisene ligger. Uten filsystem (Cloudflare-
 *   Workeren) MÅ denne settes, ellers bygges kartet uten N50-stier. Se
 *   n50StiKilde. `n50ArealBase` og `n50VannBase` gjør det samme for
 *   areal-flisene (myr, skog, isbre) og vann-flisene (elveflater).
 * @returns {Promise<{svg:string, counts:object, meta:object, dem:object, bbox:object,
 *                    halfKm:number, tetthet:object|null}>}
 */
export async function buildMapHeadless({
  lat, lon, halfKm, equidistanceM, detaljNivaa: eksplisittNivaa, tetthetAv = false,
  n50StiBase, n50ArealBase, n50VannBase, n50VegBase, skoghoydeBase,
  // OSM-kravet. 'krev' (standard) kaster når Overpass feiler, som før — fasit og
  // probene måler OSM-pipelinen og skal ikke få et N50-ark i stedet. 'fallback'
  // bygger N50-arket når Overpass feiler (MCP-verktøyene), og 'av' bygger det
  // uten å spørre. Resultatet sier fra med `utenOsm`. Se lib/n50Ark.js.
  osm = 'krev',
  // Hvor OSM hentes fra (lib/osmKilde.js): 'overpass' (standard — fasit og
  // probene måler Overpass-pipelinen), 'fliser' (bare de bakte flisene) eller
  // 'auto' (fliser, så Overpass — MCP-verktøyene). `osmFlisBase` overstyrer
  // URL-en til flisene, f.eks. en lokal bake i CI.
  osmKilde = 'overpass',
  osmFlisBase,
  // Bytter ut `fetch` for flisene (MCP-Workerens service-binding til proxyen).
  osmFlisHent,
  // Samlet frist for flisene og Overpass. Standard bare i 'fallback': der er
  // et OSM som henger det samme som et OSM som feiler. Se OSM_FRIST_FALLBACK_MS.
  osmFristMs,
}) {
  let effHalfKm = halfKm
  let bbox = bboxFromCenter(lat, lon, effHalfKm)

  // Tetthets-sondering før hentingen (samme trinn-rekkefølge som appen:
  // detaljer først, så areal). Feiler den → full detalj, uendret bredde.
  let detaljNivaa = eksplisittNivaa ?? 'full'
  let tetthet = null
  if (!eksplisittNivaa && !tetthetAv) {
    const probe = await probeDensity(bbox).catch(() => null)
    const b = tetthetsBeslutning(probe, { breddeKm: effHalfKm * 2, aspect: 1 })
    if (b) {
      detaljNivaa = b.detaljNivaa
      tetthet = {
        indeks: Math.round(b.indeks), klasse: b.klasse, maksBreddeKm: b.maksBreddeKm,
        fraBreddeKm: effHalfKm * 2, tilBreddeKm: b.breddeKm,
      }
      if (b.breddeJustert && b.breddeKm > 0) {
        effHalfKm = b.breddeKm / 2
        bbox = bboxFromCenter(lat, lon, effHalfKm)
      }
      console.error(
        `[buildMapHeadless] tetthet ${b.klasse} (indeks ${Math.round(b.indeks)}) → ` +
        `detalj «${detaljNivaa}», bredde ${halfKm * 2} → ${effHalfKm * 2} km`,
      )
    }
  }

  const utmBbox = utm32BboxFromWgs84(bbox)
  bbox = wgs84BboxFromUtm32(utmBbox)
  const resolutionM = demResolutionForArea(utmBbox)
  console.error(`[buildMapHeadless] halfKm=${effHalfKm} → DEM/DOM-oppløsning ${resolutionM} m`)

  // N50-sti-utfallet bæres helt fram til meta (som i appen, createMapFlow:411).
  // Uten det er «bygde Workeren kartet med eller uten stinett?» ikke et spørsmål
  // noen kan STILLE — og da er det heller ikke et spørsmål CI kan svare på. Det
  // er nettopp derfor feilen fikk leve fra v5.0.16 til v5.18.6.
  let n50StiStatus = null

  let n50ArealStatus = null
  let n50VannStatus = null
  let turruteStatus = null
  let skiloypeStatus = null
  const osmFrist = osmFristMs ?? (osm === 'fallback' ? OSM_FRIST_FALLBACK_MS : null)
  const osmSignal = osmFrist ? AbortSignal.timeout(osmFrist) : undefined
  let osmFeil = null
  let osmFlisFeil = null
  const [overpass, n50Water, dem, turruteRoutes, skiloyper, n50StiLinjer, n50Areal, n50Rivers, n50VegLinjer, skoghoyde] = await Promise.all([
    osm === 'av' ? Promise.resolve(null) : fetchOsm(bbox, { kilde: osmKilde, flisBase: osmFlisBase, flisHent: osmFlisHent, signal: osmSignal }).catch((e) => {
      if (osm !== 'fallback') throw e
      osmFlisFeil = e?.flisFeil ?? null
      osmFeil = osmSignal?.aborted
        ? `OSM svarte ikke innen ${Math.round(osmFrist / 1000)} s`
        : String(e?.message ?? e)
      console.error(`[buildMapHeadless] OSM feilet (${osmFeil}) — bygger N50-arket`)
      return null
    }),
    fetchN50Water(bbox).catch(() => []),
    // DEM + samme hull-reparasjon som appen gjør (createMapFlow →
    // maybeFillFromTerrarium). NHM-mosaikken leverer 0 m der den mangler
    // LiDAR-retur, og et slikt hull midt i terrenget gir en stabel høydekurver
    // fra havnivå og opp langs hullkanten (Otersjøen i Lierne, v5.18.6).
    // Headless hoppet over fyllet, så MCP-bygde kart beholdt hullene appen var
    // ferdig med. Gaten er billig og degraderer trygt: ingen hull → ingen
    // flis-henting, feilet henting → DEM uendret.
    fetchDEM(utmBbox, { resolutionM })
      .then(async (rå) => {
        try {
          const { dem: fylt, replaced } = await fillDemVoidsFromTerrarium(rå, utmBbox)
          if (replaced) console.error(`[Terrarium] fylte ${replaced} celler uten norsk LiDAR-dekning`)
          return fylt
        } catch (e) {
          console.error(`[Terrarium] fyll hoppet over: ${e?.message ?? e}`)
          return rå
        }
      }),
    // Merkede fotruter (Turrutebasen) — samme kilde som appen, så MCP-bygde
    // kart ikke mangler stier appen har. Tynnes mot OSM under.
    fetchTurruteRoutes(bbox, { onStatus: s => { turruteStatus = s } }).catch(() => []),
    // Skiløypene fra samme WFS (v7.9.19), som i appen.
    fetchSkiloyper(bbox, { onStatus: s => { skiloypeStatus = s } }).catch(() => []),
    // N50-stinettet. Kilden velges av n50StiKilde(): kallerens URL (Workeren
    // sender GitHub Pages-adressen), ellers repoets public/-katalog, ellers
    // ingenting. Se notatet ved n50StiKilde for hvorfor protokollen bestemmer
    // leseren.
    (() => {
      const kilde = n50StiKilde(n50StiBase)
      if (!kilde) {
        n50StiStatus = { state: 'av', message: 'ingen N50-sti-kilde (verken n50StiBase eller filsystem)' }
        return Promise.resolve([])
      }
      return fetchN50StiLinjer(bbox, { ...kilde, onStatus: s => { n50StiStatus = s } })
        .catch((e) => {
          n50StiStatus = { state: 'feil', message: String(e?.message ?? e) }
          return []
        })
    })(),
    // N50-arealdekke (myr, skog, isbre + bre-navn), samme kilde-regel som
    // stiene. Statusen fanges fordi DEKNING er det buildSvg trenger for å
    // avgjøre om Turkarts skog-påstand skal vike — se mapBuilder.
    (() => {
      const kilde = n50ArealKilde(n50ArealBase)
      if (!kilde) return Promise.resolve([])
      return fetchN50Areal(bbox, { ...kilde, onStatus: s => { n50ArealStatus = s } })
        .catch(() => [])
    })(),
    // N50-elveflater. Samme kilde-regel og samme stillhets-felle: uten en
    // eksplisitt base fra kalleren har Workeren ingen vei til flisene, og
    // MCP-bygde kart ville mistet elveflatene uten et ord i loggen.
    (() => {
      const kilde = n50VannKilde(n50VannBase)
      if (!kilde) return Promise.resolve([])
      return fetchN50Vann(bbox, { ...kilde, onStatus: s => { n50VannStatus = s } })
        .catch(() => [])
    })(),
    // N50-vegene brukes bare når OSM mangler (N50-arket), så de hentes bare
    // da. Samme kilde-regel som stiene, med veg-katalogen som base.
    (async () => {
      if (osm === 'krev') return []
      const kilde = n50VegKilde(n50VegBase)
      if (!kilde) return []
      return fetchN50VegLinjer(bbox, kilde).catch(() => [])
    })(),
    (async () => {
      const kilde = n50FlisKilde(skoghoydeBase, 'skoghoyde')
      return kilde ? hentSkoghoyde(utmBbox, kilde).catch(() => null) : null
    })(),
  ])

  // Vann-stacken slås sammen med SAMME kode som appen (lib/vannMerge.js).
  //
  // Fram til v5.18.3 hadde headless sin egen, grovere variant: fikk den én
  // eneste innsjø fra kilden, kastet den ALT OSM-vann — innsjøer, elveflater,
  // bekker og grøfter — og beholdt bare kildens innsjøer. NVE Innsjødatabasen
  // har verken elveløp eller bekker, så det som ble kastet ble ikke erstattet
  // av noe: Rondvassbu gikk fra 72,7 til 14,6 km elv, Kolstadøya fra 7,5 til 0,
  // og halvparten av vannflatene forsvant. Appen har hele tiden gjort per-flate
  // dekningstester og beholdt elveløp; nå gjør begge det, fordi det er én kode.
  // Arealdekke slås sammen med SAMME kode som appen (lib/arealMerge.js) — delt
  // fra første linje, nettopp fordi vann-stacken viste hva to varianter koster.
  // Grove OSM-stier viker for detaljerte ruter med SAMME regel som appen.
  const utenOsm = !overpass
  const osmElementer = overpass?.elements ?? []
  const { elementer: osmStier } = fjernGrovOsm(osmElementer, [...turruteRoutes, ...n50StiLinjer])
  const osmElements = slaaSammenAreal({ osm: osmStier, n50Areal })
  const elements = slaaSammenVann({ osm: osmElements, n50Water, n50Rivers })
  const turruteEls = turruteElementsFrom(turruteRoutes, osmStier)
  elements.push(...turruteEls)
  elements.push(...n50StiElementerFra(n50StiLinjer, [...osmStier, ...turruteEls], n50StiStatus))
  elements.push(...skiloypeElementsFrom(skiloyper, osmElementer))
  // Vegene bare i N50-arket, som i appen (createMapFlow).
  if (utenOsm) elements.push(...n50VegTilElementer(n50VegLinjer))

  const { svg, counts, meta } = buildSvg(elements, bbox, {
    dem,
    utmBbox,
    contourIntervalM: equidistanceM,
    // Samme dekningsflagg som appen. Uten det ville MCP-bygde høyfjellskart
    // beholdt Turkarts skog-påstand mens appens ikke gjorde det — nøyaktig den
    // typen sprik mellom app og headless som vann-stacken brukte månedsvis på.
    arealDekning: n50ArealStatus?.dekning === true,
    skoghoyde,
    n50VannStatus,
    detaljNivaa,
    tetthet,
    n50StiStatus,
    osmStatus: overpass?.meta
      ? { kilde: overpass.meta.kilde, osmTid: overpass.meta.osmTid ?? null, flisFeil: overpass.meta.flisFeil ?? null }
      : null,
  })
  return {
    svg, counts, meta, dem, bbox, halfKm: effHalfKm, tetthet, utenOsm,
    osmKilde: overpass?.meta?.kilde ?? null,
    osmFlisFeil: overpass?.meta?.flisFeil ?? osmFlisFeil,
    osmFeil,
    turruteStatus,
    skiloypeStatus,
  }
}

/**
 * Ekstraher routbare sti-/vei-features OG barriere-geometri fra en generert
 * SVG-streng i ÉN gjennomgang. Node-varianten av useStifinner.featuresFromSvg —
 * et nybygd kart har ingen nestede fliser, så ingen offset-håndtering trengs.
 *
 * `barriers` er det hull-broingen i routing.js trenger for å nekte å bro over
 * hovedvei, jernbane, bygning, vann og upassérbart stup.
 *
 * @param {string} svgText
 * @returns {{features: Array<{coordinates: Array<[number,number]>, isomCode: string}>,
 *            barriers: Array<{coordinates: Array<[number,number]>, isomCode: string}>}}
 */
export function graphInputFromSvg(svgText) {
  const { document } = parseHTML(`<html><body>${svgText}</body></html>`)
  const features = []
  const barriers = []
  for (const g of document.querySelectorAll('[data-iso]')) {
    const code = g.getAttribute('data-iso')
    const routbar = ROUTABLE_CODES.has(code)
    const barriere = BARRIER_CODES[code] != null
    if (!routbar && !barriere) continue
    const paths = g.tagName.toLowerCase() === 'path' ? [g] : g.querySelectorAll('path')
    for (const p of paths) {
      const d = p.getAttribute('d')
      if (!d) continue
      for (const sub of parsePathSubpaths(d)) {
        if (sub.length < 2) continue
        if (routbar) features.push({ coordinates: sub, isomCode: code })
        if (barriere) barriers.push({ coordinates: sub, isomCode: code })
      }
    }
  }
  return { features, barriers }
}

/**
 * Bare de routbare features. Beholdt fordi flere kallsteder bare trenger dem.
 * @param {string} svgText
 * @returns {Array<{coordinates: Array<[number,number]>, isomCode: string}>}
 */
export function routableFeaturesFromSvg(svgText) {
  return graphInputFromSvg(svgText).features
}

/**
 * Ekstraher navngitte POI-er fra en generert kart-SVG med absolutt posisjon
 * (SVG-meter). Etikett-tekstens egen x/y (kan være en mm-offset) legges til
 * summen av forelder-transformenes translate, så både absolutt-plasserte
 * (hytte/vann) og gruppe-plasserte (topp) etiketter havner riktig.
 * @param {string} svgText
 * @returns {Array<{navn:string, type:string, x:number, y:number}>}
 */
export function extractMapPoiFromSvg(svgText) {
  const { document } = parseHTML(`<html><body>${svgText}</body></html>`)
  const mmToUnit = mmToUnitFromSvg(svgText)
  const out = []
  for (const el of document.querySelectorAll('text[data-label]')) {
    const type = poiType(el.getAttribute('data-label'))
    if (!type) continue
    const navn = (el.textContent ?? '').trim()
    if (!navn) continue
    let dx = 0, dy = 0
    for (let n = el; n && n.getAttribute; n = n.parentNode) {
      const t = sumTranslate(n.getAttribute('transform'))
      dx += t.dx; dy += t.dy
    }
    const x = dx + parseLen(el.getAttribute('x'), mmToUnit)
    const y = dy + parseLen(el.getAttribute('y'), mmToUnit)
    out.push({ navn, type, x, y })
  }
  return dedupePoi(out)
}

/**
 * Kjør appens kart-søk headless mot en generert SVG-streng. Gjenbruker
 * useMapSearch (buildSearchIndex + filterIndex) så spesial-nøkkelord som
 * «vann» (alle innsjøer, navnløse inkludert, sortert på areal) og «topp» (de
 * høyeste, sortert på moh) oppfører seg identisk med nettleser-appen. Treffenes
 * x/y er i SVG-meter (samme som extractMapPoiFromSvg) og konverteres til WGS84
 * av kalleren.
 * @param {string} svgText
 * @param {string} query
 * @param {number} [limit]
 * @returns {Array<{name:string, kind:string, label:string, x:number, y:number, ele:number|null, areaM2:number|null, categories:string[]|null}>}
 */
export function searchMapSvg(svgText, query, limit = 30) {
  const { document } = parseHTML(`<html><body>${svgText}</body></html>`)
  const svgEl = document.querySelector('svg')
  if (!svgEl) return []
  const index = buildSearchIndex(svgEl)
  return filterIndex(index, query, limit)
}

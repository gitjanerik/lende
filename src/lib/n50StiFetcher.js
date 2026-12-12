// N50-stinettet fra statiske fliser ved siden av appen.
//
// ── Hvorfor statisk ────────────────────────────────────────────────────────
// OSM er tynt i norsk utmark: nærmeste OSM-linje til Trettekollen (Drammens
// høyeste punkt) ligger 478 m fra toppen, mens N50 har et fullt stinett.
// N50 Samferdsel har ingen live WFS, så dataene bakes én gang
// (scripts/bygg-n50-sti.mjs) og serveres som filer.
//
// Bakt over alle fylker: 179 706 km sti/traktorveg → 208 fliser, 12 MB på disk
// (9,7 MB gzip), største flis 356 KB (59.5_10.0, Oslofjord-området — det er
// den appen laster for et kart i Finnemarka). Landsmålingen anslo 200 KB fra et
// utvalg; den faktiske baken ble større, men fortsatt godt innenfor.
//
// Det er lite nok til å ligge i `public/` og bli servert
// fra samme opprinnelse som appen — ingen proxy, ingen nøkler, og service
// worker-en cacher flisene offline på kjøpet.
//
// ── Uttynning ──────────────────────────────────────────────────────────────
// N50 legges OPPÅ OSM og Turrutebasen, og overlapper begge kraftig. Uten
// uttynning ville hver hovedsti blitt tegnet to-tre ganger med noen meters
// forskyvning. Vi bruker samme regler som Turrutebasen (linjeDedup.js).
//
// Feiler aldri hardt: mangler flisene (ikke bakt ennå, eller offline), får
// kartet bare OSM + Turrutebasen som før.

import { fliserForBbox, lesFlis } from './n50StiPakke.js'
import { travelLineGeometries, dedupeRoutesAgainstLines } from './linjeDedup.js'

// Vite serverer appen under `base` ('/lende/' i produksjon). Flisene ligger i
// public/, altså på samme prefiks — hardkodet '/' ville brutt på GitHub Pages.
import { medFlisNokkel, settFlisNokkel, nullstillFlisNokler } from './n50FlisNokkel.js'

const BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_N50_STI_URL) ||
  `${(typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/'}data/n50-sti/`

// Vegene (bilveg + jernbane) har sin egen katalog — se bygg-n50-sti.mjs.
const VEG_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_N50_VEG_URL) ||
  `${(typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/'}data/n50-veg/`

const FLIS_TIMEOUT_MS = 15000

/**
 * Les én URL → bytes. All I/O går via denne, så kallere som ikke kan bruke
 * `fetch` kan bytte den ut (`opts.hentBytes`).
 *
 * MERK: Node-ens `fetch` støtter IKKE `file:` — den kaster «not implemented».
 * MCP/headless leser derfor flisene fra disk i stedet (mcp/headless.js).
 * Uten det fikk headless-bygde kart null N50-stier, helt stille, siden
 * uthentingen aldri feiler hardt.
 *
 * @returns {Promise<{status:number, bytes:Uint8Array|null}>}
 */
async function hentBytesViaFetch(url, signal) {
  // Flis-URL-er får manifest-nøkkelen påhengt (se n50FlisNokkel): den gjør
  // service workerens cache-first-gren trygg, siden en ny bake skriver samme
  // filnavn med nytt innhold. Manifestet selv skal aldri ha nøkkel — det ER
  // nøkkelen, og hentes network-first.
  const full = url.endsWith('.bin') ? medFlisNokkel(url, url.slice(0, url.lastIndexOf('/') + 1)) : url
  const res = await fetch(full, { signal: signal ?? AbortSignal.timeout(FLIS_TIMEOUT_MS) })
  if (!res.ok) return { status: res.status, bytes: null }
  return { status: 200, bytes: new Uint8Array(await res.arrayBuffer()) }
}

// Manifestet listar hvilke fliser som FINNES. Uten det ville hvert kart bedt
// om fliser over hav og utland og fylt konsollen med 404. Hentes én gang per
// økt; feiler den, faller vi tilbake til å prøve flisene direkte.
//
// Nøklet på basePath: sti- og veg-katalogen har hver sitt manifest, og én
// felles slot ville gitt den andre som spurte den førstes flisliste tilbake —
// samme felle som n50ArealFetcher gikk i med to kataloger (v7.9.0).
const manifestLover = new Map()
export function nullstillManifestCache() { manifestLover.clear(); nullstillFlisNokler() }

async function hentManifest(basePath, hentBytes, signal) {
  if (!manifestLover.has(basePath)) {
    manifestLover.set(basePath, (async () => {
      try {
        const { bytes } = await hentBytes(`${basePath}manifest.json`, signal)
        if (!bytes) return null
        const tekst = new TextDecoder().decode(bytes)
        settFlisNokkel(basePath, tekst)
        const m = JSON.parse(tekst)
        return Array.isArray(m?.fliser) ? new Set(m.fliser) : null
      } catch { return null }
    })())
  }
  return manifestLover.get(basePath)
}

/** Ligger noen del av linja innenfor bboxen? Fliser er større enn kartet. */
export function berorerBbox(geometry, bbox) {
  for (const p of geometry ?? []) {
    if (p.lat >= bbox.south && p.lat <= bbox.north && p.lon >= bbox.west && p.lon <= bbox.east) return true
  }
  // Linja kan krysse bboxen uten at noe VERTEKS ligger inni (lang rett strekning
  // tvers over et lite kart). Sjekk derfor også om noe segment krysser.
  for (let i = 0; i < (geometry?.length ?? 0) - 1; i++) {
    const a = geometry[i], b = geometry[i + 1]
    if (Math.min(a.lat, b.lat) <= bbox.north && Math.max(a.lat, b.lat) >= bbox.south &&
        Math.min(a.lon, b.lon) <= bbox.east && Math.max(a.lon, b.lon) >= bbox.west) return true
  }
  return false
}

/**
 * Hent rå N50-stilinjer for et bbox — NETTVERK BARE, ingen uttynning.
 * Skilt fra dedup av samme grunn som Turrutebasen: uttynningen trenger
 * OSM-elementene, og Overpass er den trege kilden. Flisene hentes parallelt
 * og tynnes først når begge er inne.
 */
export async function fetchN50StiLinjer(bbox, opts = {}) {
  const onStatus = typeof opts.onStatus === 'function' ? opts.onStatus : () => {}
  const basePath = opts.basePath ?? BASE
  const hentBytes = opts.hentBytes ?? hentBytesViaFetch
  const les = opts.les ?? lesFlis
  if (!bbox || ![bbox.south, bbox.west, bbox.north, bbox.east].every(Number.isFinite)) {
    onStatus({ state: 'feil', message: 'ugyldig bbox' })
    return []
  }
  const alle = fliserForBbox(bbox)
  const manifest = await hentManifest(basePath, hentBytes, opts.signal)
  // Uten manifest prøver vi alle flisene; med manifest bare de som finnes.
  const nokler = manifest ? alle.filter(n => manifest.has(n)) : alle
  if (!nokler.length) {
    onStatus({ state: 'ok', fliser: 0, linjer: 0, utenfor: !!manifest, manifest: !!manifest })
    return []
  }

  const linjer = []
  let feilet = 0
  await Promise.all(nokler.map(async (nokkel) => {
    try {
      const { status, bytes } = await hentBytes(`${basePath}${nokkel}.bin`, opts.signal)
      if (!bytes) { if (status !== 404) feilet++; return }
      for (const l of les(bytes)) {
        if (berorerBbox(l.geometry, bbox)) linjer.push(l)
      }
    } catch (e) {
      feilet++
      console.warn(`[N50-sti] flis ${nokkel} feilet: ${e?.message ?? e}`)
    }
  }))

  if (feilet && !linjer.length) {
    onStatus({ state: 'feil', message: `${feilet} av ${nokler.length} fliser feilet` })
    return []
  }
  onStatus({ state: 'ok', fliser: nokler.length, linjer: linjer.length, feilet: feilet || undefined, manifest: !!manifest })
  return linjer
}

/**
 * N50-linjer → OSM-aktige way-elementer for buildSvg().
 *
 * `lende:n50sti` er vår egen tag (ikke OSM). symbolizer.js gir traktorveg
 * ISOM 504 (samme som OSM highway=track), merket sti 506 og umerket 507 —
 * samme skille som Turrutebasen bruker.
 */
export function n50StiTilElementer(linjer) {
  return (linjer ?? []).map((l, i) => ({
    type: 'way',
    id: `n50sti-${i}`,
    geometry: l.geometry,
    tags: {
      'lende:n50sti': l.type,
      merking: l.merket ? 'JA' : 'NEI',
    },
    _source: 'n50sti',
  }))
}

/**
 * Tynn N50-linjene mot alt vi allerede tegner (OSM + Turrutebasen) og gjør
 * dem om til kart-elementer. Oppdaterer `status` med hvor mye som ble nytt.
 */
export function n50StiElementerFra(linjer, alleredeTegnet, status = null) {
  const kept = dedupeRoutesAgainstLines(linjer, travelLineGeometries(alleredeTegnet))
  const elementer = n50StiTilElementer(kept)
  if (linjer?.length) {
    console.log(`[N50-sti] ${linjer.length} linjer → ${elementer.length} nye strekk (resten dekkes av OSM/Turrutebasen)`)
  }
  if (status && status.state === 'ok') status.nye = elementer.length
  return elementer
}


/**
 * N50-vegnettet (bilveg + jernbane) for et bbox. Samme flis-format og samme
 * henting som stiene, egen katalog. Brukes bare i N50-arket: OSM er
 * autoritativ for veger og har dem alle, så de blandes ikke inn når OSM er der.
 */
export function fetchN50VegLinjer(bbox, opts = {}) {
  return fetchN50StiLinjer(bbox, { ...opts, basePath: opts.basePath ?? VEG_BASE })
}

// N50 vegkategori → OSM highway, så symbolizer, ruteren og navne-lagene
// behandler vegene som de OSM-vegene de står i stedet for. E → 501, R/F → 502,
// K/P → 503 — samme trapp som OSM trunk/primary/secondary/residential/service.
const VEG_HIGHWAY = {
  'veg-e': 'trunk', 'veg-r': 'primary', 'veg-f': 'secondary',
  'veg-k': 'residential', 'veg-p': 'service',
}

/** N50-veglinjer → OSM-aktige way-elementer for buildSvg(). */
export function n50VegTilElementer(linjer) {
  const ut = []
  for (const [i, l] of (linjer ?? []).entries()) {
    const tags = l.type === 'bane' ? { railway: 'rail' } : VEG_HIGHWAY[l.type] ? { highway: VEG_HIGHWAY[l.type] } : null
    if (!tags) continue
    if (l.tunnel) tags.tunnel = 'yes'
    if (l.bru) tags.bridge = 'yes'
    tags['lende:n50veg'] = l.type
    ut.push({ type: 'way', id: `n50veg-${i}`, geometry: l.geometry, tags, _source: 'n50veg' })
  }
  return ut
}

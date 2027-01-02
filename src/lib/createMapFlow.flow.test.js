// Differensial-test for «No dice»-saken (2026-07-21): ferske kart bygd via
// picker (terreng-først) mangler NVE-innsjøene i SVG-en (ingen data-src="n50")
// selv om NVE-hentingen lyktes (status OK), mens kant-sone-utvidelser (direkte
// bygging) får dem. Testen kjører buildMapFromCenter BEGGE veier med identiske,
// mockede kilder og sammenligner vann-innholdet i full-SVG-en.
import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./n50Fetcher.js', () => ({
  fetchN50Water: vi.fn(async (bbox, { onStatus = () => {} } = {}) => {
    onStatus({ state: 'ok', features: 2, retried: false })
    return makeNveElements()
  }),
}))
vi.mock('./nveLakeFetcher.js', () => ({
  fetchNveLakePolygons: vi.fn(async () => []),
}))
vi.mock('./kulturminneFetcher.js', () => ({
  fetchKulturminner: vi.fn(async () => []),
}))
// Turrutebasen og N50-stinettet må mockes som resten av kildene. Uten det
// gjorde de ekte nettkall som feilet, og retry-backoffen la variabel tid til
// testen — nok til at den av og til bommet på vitests 5-sekundersgrense selv
// om den ikke tester stier i det hele tatt. Element-konverteringene er rene og
// slippes gjennom, så flyten oppfører seg som før.
vi.mock('./turrutebasenFetcher.js', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchTurruteRoutes: vi.fn(async (bbox, { onStatus = () => {} } = {}) => {
    onStatus({ state: 'ok', ruter: 0 })
    return []
  }),
}))
vi.mock('./n50StiFetcher.js', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchN50StiLinjer: vi.fn(async (bbox, { onStatus = () => {} } = {}) => {
    onStatus({ state: 'ok', fliser: 0, linjer: 0 })
    return []
  }),
}))
vi.mock('./demFetcher.js', () => ({
  fetchDEM: vi.fn(async () => makeMockDem()),
}))
vi.mock('./demTileCache.js', async (importOriginal) => ({
  ...(await importOriginal()),
  fetchDEMWithCache: vi.fn(async () => makeMockDem()),
  fetchDEMMedKant: vi.fn(async () => makeMockDem()),
}))
vi.mock('./terrariumDem.js', () => ({
  fillDemVoidsFromTerrarium: vi.fn(async (dem) => ({ dem, filled: false, replaced: 0 })),
}))
vi.mock('./mapStorage.js', () => ({
  saveMap: vi.fn(async (entry) => { savedEntries.push(entry); return entry }),
  generateMapId: vi.fn(() => `test-${++idCounter}`),
}))
vi.mock('./protectedAreaCache.js', () => ({
  cacheGet: vi.fn(async () => null),
  cacheSet: vi.fn(async () => {}),
  TTL: { kulturminne: 1 },
  kulturminneBboxKey: vi.fn(() => 'k'),
}))
vi.mock('./perfLog.js', () => ({ logPerf: vi.fn() }))
vi.mock('./densityProbe.js', async (importOriginal) => ({
  ...await importOriginal(), probeDensityCached: vi.fn(async () => null),
}))
vi.mock('./overpassSporring.js', async (importOriginal) => {
  const real = await importOriginal()
  return {
    ...real,
    fetchOverpass: vi.fn(async () => ({ elements: makeOsmElements() })),
    probeCoastline: vi.fn(async () => false),
  }
})
// Uten denne henter `fetchOsm` EKTE fliser fra proxyen (i Node finnes ingen
// Worker, så hentingen går på hovedtråden). Svarer proxyen tregere enn
// OSM_VENT_MS, lagres N50-arket og testen feiler på `partial`.
vi.mock('./osmFlisKlient.js', () => ({
  hentOsm: vi.fn(async () => { throw new Error('ingen fliser i testen') }),
  varmOsm: vi.fn(),
  varmOsmManifest: vi.fn(),
}))

import { buildMapFromCenter, TURRUTE_BUDSJETT_MS } from './createMapFlow.js'
import { consumeMapFinalize, consumeMapEntry } from './ferskKart.js'
import { fetchNveLakePolygons } from './nveLakeFetcher.js'
import { probeDensityCached } from './densityProbe.js'
import { syntheticDEM } from './dem.js'

let savedEntries = []
let idCounter = 0

// Senter nord i «Setten»-innsjøen (Setskog-området).
const CENTER = { lat: 59.802, lon: 11.673, name: 'Test' }

// Ekte-utseende DEM (ikke syntetisk kilde-navn, ellers hopper terreng-først av).
// Alt terreng > 0.5 m → innlandskart (ingen kyst/sjøkart-stier).
function makeMockDem() {
  const dem = syntheticDEM(120, 120,
    { originX: 0, originY: 0, pixelWidth: 40, pixelHeight: 40 },
    [{ x: 2400, y: 2400, h: 300, sigma: 30 }], 100)
  return { ...dem, source: 'mock-wcs' }
}

// NVE-innsjøer slik n50Fetcher.geojsonToWays leverer dem: en stor «Setten»-
// relasjon (outer langt forbi arket + øy-hull) og et lite navnløst tjern-way.
function makeNveElements() {
  const outer = []
  for (let lat = 59.72; lat <= 59.81; lat += 0.004) outer.push({ lat, lon: 11.660 })
  for (let lon = 11.660; lon <= 11.690; lon += 0.004) outer.push({ lat: 59.81, lon })
  for (let lat = 59.81; lat >= 59.72; lat -= 0.004) outer.push({ lat, lon: 11.690 })
  for (let lon = 11.690; lon >= 11.660; lon -= 0.004) outer.push({ lat: 59.72, lon })
  outer.push({ ...outer[0] })
  const inner = [
    { lat: 59.800, lon: 11.672 }, { lat: 59.800, lon: 11.678 },
    { lat: 59.804, lon: 11.678 }, { lat: 59.804, lon: 11.672 },
    { lat: 59.800, lon: 11.672 },
  ]
  const smallRing = [
    { lat: 59.797, lon: 11.664 }, { lat: 59.797, lon: 11.667 },
    { lat: 59.799, lon: 11.667 }, { lat: 59.799, lon: 11.664 },
    { lat: 59.797, lon: 11.664 },
  ]
  return [
    {
      type: 'relation', id: 'nve-setten',
      members: [
        { type: 'way', role: 'outer', geometry: outer },
        { type: 'way', role: 'inner', geometry: inner },
      ],
      tags: { natural: 'water', navn: 'Setten' }, _source: 'n50',
    },
    { type: 'way', id: 'nve-tjern', geometry: smallRing, tags: { natural: 'water' }, _source: 'n50' },
  ]
}

// OSM: en vei + en navngitt OSM-kopi av Setten (skal undertrykkes av NVE-
// dekningen) + et lite tjern utenfor NVE-dekning (skal beholdes).
function makeOsmElements() {
  const road = {
    type: 'way', id: 100, tags: { highway: 'tertiary' },
    geometry: [
      { lat: 59.795, lon: 11.655 }, { lat: 59.800, lon: 11.670 }, { lat: 59.805, lon: 11.685 },
    ],
  }
  const osmSetten = {
    type: 'way', id: 101, tags: { natural: 'water', name: 'Setten' },
    geometry: [
      { lat: 59.79, lon: 11.665 }, { lat: 59.79, lon: 11.685 },
      { lat: 59.805, lon: 11.685 }, { lat: 59.805, lon: 11.665 }, { lat: 59.79, lon: 11.665 },
    ],
  }
  const osmPond = {
    type: 'way', id: 102, tags: { natural: 'water' },
    geometry: [
      { lat: 59.807, lon: 11.650 }, { lat: 59.807, lon: 11.6525 },
      { lat: 59.8085, lon: 11.6525 }, { lat: 59.8085, lon: 11.650 }, { lat: 59.807, lon: 11.650 },
    ],
  }
  return [road, osmSetten, osmPond]
}

function waterStats(svg) {
  const n50Paths = (svg.match(/data-src="n50"/g) ?? []).length
  const wayPaths = (svg.match(/data-src="way"/g) ?? []).length
  const vannGroups = [...svg.matchAll(/<g[^>]*data-layer="vann"[^>]*data-iso="(\d+)"[^>]*>([\s\S]*?)<\/g>/g)]
  const vannPathCount = vannGroups.reduce((a, [, , body]) => a + (body.match(/<path/g) ?? []).length, 0)
  return { n50Paths, wayPaths, vannPathCount }
}

beforeEach(() => {
  savedEntries = []
  fetchNveLakePolygons.mockClear()
})

describe('buildMapFromCenter — NVE-vann i full-SVG uansett byggevei', () => {
  const baseOpts = {
    center: CENTER, halfKm: 2, aspect: 1, equidistanceM: 20, navn: 'Testkart',
  }
  // Disse to bygger et HELT kart hver (begge byggeveiene, symbolisering og
  // konturer), og det er tung CPU-jobb. Alene tar de ~1 s, men når hele suiten
  // kjører filer i parallell konkurrerer de om kjernene og strakk seg forbi
  // vitests standardgrense på 5 s — testen feilet på klokka, ikke på innholdet.
  const TUNG_MS = 30_000

  it('direkte bygging (utvidelses-veien): full-SVG har n50-vann', async () => {
    const { entry } = await buildMapFromCenter({ ...baseOpts, terrainFirst: false })
    const s = waterStats(entry.svg)
    expect(s.n50Paths).toBeGreaterThan(0)
    expect(s.vannPathCount).toBeGreaterThan(0)
    expect(entry.partial).toBe(false)
  }, TUNG_MS)

  it('terreng-først (picker-veien): full-SVG etter finalize har SAMME n50-vann', async () => {
    const res = await buildMapFromCenter({ ...baseOpts, terrainFirst: true })
    // Terreng-previewen lagres først (partial), finalize gir full entry.
    expect(res.entry.partial).toBe(true)
    const finalize = res.finalize ?? consumeMapFinalize(res.id)
    expect(finalize).toBeTruthy()
    const fullEntry = await finalize
    const s = waterStats(fullEntry.svg)
    expect(s.n50Paths).toBeGreaterThan(0)
    expect(s.vannPathCount).toBeGreaterThan(0)
    expect(fullEntry.partial).toBe(false)
    // Og den fulle entry-en er faktisk LAGRET (siste saveMap-kall).
    const lastSaved = savedEntries[savedEntries.length - 1]
    expect(lastSaved.partial).toBe(false)
    expect(waterStats(lastSaved.svg).n50Paths).toBeGreaterThan(0)
  }, TUNG_MS)
})

// v7.7.14: `identify` (nveLakeFetcher) og `query` (n50Fetcher) spør SAMME
// NVE-database, og identify-svaret ble kastet i vannMerge der query hadde
// dekning. Nå fyres identify bare når query kom tomhendt tilbake.
describe('NVE identify er en fallback, ikke en parallell spørring', () => {
  const baseOpts = {
    center: CENTER, halfKm: 2, aspect: 1, equidistanceM: 20, navn: 'Testkart',
  }

  it('query leverte innsjøer → identify spørres ikke', async () => {
    await buildMapFromCenter({ ...baseOpts, terrainFirst: false })
    expect(fetchNveLakePolygons).not.toHaveBeenCalled()
  }, 30_000)
})

// v7.7.14: entryen ligger ferdig i minnet når byggingen er over — MapView skal
// slippe å hente den ut av IndexedDB igjen.
describe('entry-registeret', () => {
  const baseOpts = {
    center: CENTER, halfKm: 2, aspect: 1, equidistanceM: 20, navn: 'Testkart',
  }

  it('leverer den ferske entryen ÉN gang, og bare på riktig id', async () => {
    const { id, entry } = await buildMapFromCenter({ ...baseOpts, terrainFirst: false })
    expect(consumeMapEntry('et-annet-kart')).toBeNull()
    expect(consumeMapEntry(id)).toBe(entry)
    expect(consumeMapEntry(id)).toBeNull()
  }, 30_000)
})

// v9.0.14: sonderingen er en Overpass-spørring med 8 s tak, og holdt hele
// bygget. I terreng-først går den nå parallelt med hentingene.
describe('tetthets-sonderingen holder ikke det første bildet', () => {
  const baseOpts = {
    center: CENTER, halfKm: 3, aspect: 1, equidistanceM: 20, navn: 'Testkart', terrainFirst: true,
  }
  const TETT = { arealKm2: 36, counts: { bygning: 900000, kulturminne: 0, vei: 900000, parkering: 0, sted: 0, holdeplass: 0 } }

  it('en sondering som aldri svarer stopper ikke previewen, og bredden står', async () => {
    probeDensityCached.mockImplementationOnce(() => new Promise(() => {}))
    const res = await buildMapFromCenter(baseOpts)
    expect(probeDensityCached).toHaveBeenCalled()
    expect(res.entry.partial).toBe(true)
    expect(res.entry.halfKm).toBe(3)
    const full = await res.finalize
    expect(full.halfKm).toBe(3)
  }, 30_000)

  it('uten sondering telles kartdataene, så et tett ark likevel forenkles', async () => {
    const { fetchOverpass } = await import('./overpassSporring.js')
    const hus = Array.from({ length: 60_000 }, (_, id) => ({ type: 'node', id: 1e7 + id, lat: 0, lon: 0, tags: { place: 'x' } }))
    fetchOverpass.mockImplementationOnce(async () => ({ elements: [...makeOsmElements(), ...hus] }))
    const res = await buildMapFromCenter(baseOpts)
    const full = await res.finalize
    const meta = JSON.parse(full.svg.match(/data-meta='([^']*)'/)[1].replace(/&apos;|&#39;/g, "'"))
    expect(meta.detaljNivaa).toBe('sparsom')
    expect(full.halfKm).toBe(3)
  }, 30_000)

  it('et raskt svar som krever smalere kart starter bygget på nytt med den bredden', async () => {
    probeDensityCached.mockImplementationOnce(async () => TETT)
    const res = await buildMapFromCenter(baseOpts)
    expect(res.entry.halfKm).toBeLessThan(3)
    const full = await res.finalize
    expect(full.halfKm).toBe(res.entry.halfKm)
    expect(full.utmBbox.maxE - full.utmBbox.minE).toBeLessThan(6000)
  }, 30_000)
})

describe('brukerdata følger med i hver lagring', () => {
  it('både terrenget og det ferdige kartet har den importerte stien', async () => {
    const res = await buildMapFromCenter({
      center: CENTER, halfKm: 2, aspect: 1, equidistanceM: 20, navn: 'Testkart', terrainFirst: true,
      brukerdata: ({ utmBbox }) => ({ stier: [{ id: 's1', minE: utmBbox.minE }], importertFra: { type: 'gpx' } }),
    })
    const full = await res.finalize
    expect(savedEntries.length).toBeGreaterThan(1)
    for (const e of savedEntries) {
      expect(e.importertFra.type).toBe('gpx')
      expect(e.stier[0].minE).toBe(full.utmBbox.minE)
    }
  }, 30_000)
})

describe('Turrutebasen holder ikke kartet', () => {
  it('en Turrutebase som aldri svarer koster høyst sitt eget korte budsjett', async () => {
    const { fetchTurruteRoutes } = await import('./turrutebasenFetcher.js')
    fetchTurruteRoutes.mockImplementation(() => new Promise(() => {}))
    try {
      const t0 = performance.now()
      const res = await buildMapFromCenter({ center: CENTER, halfKm: 1, aspect: 1, equidistanceM: 20, navn: 'Testkart' })
      expect(res.entry.svg).toBeTruthy()
      expect(performance.now() - t0).toBeLessThan(TURRUTE_BUDSJETT_MS + 2500)
    } finally {
      fetchTurruteRoutes.mockImplementation(async () => [])
    }
  }, 30_000)
})

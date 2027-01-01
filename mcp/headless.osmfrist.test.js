import { describe, it, expect, afterEach, vi } from 'vitest'
import { buildMapHeadless, OSM_FRIST_FALLBACK_MS } from './headless.js'
import { utm32ToWgs84 } from '../src/lib/utm.js'
import { nullstillOsmManifest } from '../src/lib/osmFlisFetcher.js'

// Det MCP-Workeren så i desember 2026: flisene nektet (et kall fra én
// workers.dev-Worker til en annen gir 404) og et Overpass som verken svarer
// eller avviser. Alt annet nett er nede her, så testen går uten nett.
function nettDerOverpassHenger() {
  const kall = { overpass: 0 }
  vi.stubGlobal('fetch', (url, init = {}) => {
    const u = String(url?.url ?? url)
    if (/\/osm\//.test(u)) return Promise.resolve(new Response('error code: 1042', { status: 404 }))
    if (/interpreter/.test(u)) {
      kall.overpass++
      return new Promise((_, reject) => {
        const avbryt = () => reject(new DOMException('Avbrutt', 'AbortError'))
        if (init.signal?.aborted) avbryt()
        else init.signal?.addEventListener('abort', avbryt, { once: true })
      })
    }
    return Promise.reject(new TypeError('fetch failed'))
  })
  return kall
}

const VARDASEN = { lat: 59.813746, lon: 10.414616, halfKm: 0.5, tetthetAv: true }

describe('OSM-fristen i headless', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    nullstillOsmManifest()
  })

  it('fristen er kortere enn ett Overpass-forsøk og langt under røyktestens 180 s', () => {
    expect(OSM_FRIST_FALLBACK_MS).toBeLessThan(60000)
  })

  it('fallback bygger N50-arket når Overpass henger forbi fristen', async () => {
    const kall = nettDerOverpassHenger()
    const t0 = Date.now()
    const ut = await buildMapHeadless({ ...VARDASEN, osm: 'fallback', osmKilde: 'auto', osmFristMs: 150 })
    expect(kall.overpass).toBeGreaterThan(0)
    expect(ut.utenOsm).toBe(true)
    expect(ut.osmKilde).toBeNull()
    expect(ut.osmFeil).toMatch(/svarte ikke innen/)
    expect(ut.osmFlisFeil).toMatch(/404/)
    expect(ut.svg).toContain('<svg')
    expect(Date.now() - t0).toBeLessThan(15000)
  }, 30000)

  it('krev kaster når en eksplisitt frist går ut', async () => {
    nettDerOverpassHenger()
    await expect(buildMapHeadless({ ...VARDASEN, osm: 'krev', osmKilde: 'overpass', osmFristMs: 150 }))
      .rejects.toThrow()
  }, 30000)
})

describe('hentingsboksen i headless', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('dekker hjørnene av arket ved Karasjok', async () => {
    nettDerOverpassHenger()
    const { bbox, meta } = await buildMapHeadless({ lat: 69.47, lon: 25.52, halfKm: 0.5, tetthetAv: true, osm: 'av' })
    const { minE, maxE, maxN } = meta.utmBbox
    const ne = utm32ToWgs84(maxE, maxN)
    const nv = utm32ToWgs84(minE, maxN)
    expect(bbox.east).toBeGreaterThanOrEqual(ne.lon - 1e-4)
    expect(bbox.north).toBeGreaterThanOrEqual(Math.max(ne.lat, nv.lat) - 1e-4)
  }, 30000)
})

import { describe, it, expect } from 'vitest'
import { appMistetWcs, erNedetid, kartverketNede, probeUrl, WCS_FALT } from './wcsProbe.mjs'

// Porten avgjør om en rød røyktest er Kartverkets eller vår. Går den til feil
// side, går det galt begge veier: for trang, og en PR står rød på en nedetid;
// for vid, og testen hopper over seg selv den dagen vi ødelegger forespørselen.

const EP = [
  { url: 'https://a.test/wcs', coverage: 'A', bboxCrs: 'EPSG:25832' },
  { url: 'https://b.test/wcs', coverage: 'B', bboxCrs: 'EPSG:25832', responseCrs: 'EPSG:25832' },
]
const svar = (tabell) => async (url) => {
  const v = tabell[new URL(url).host]
  if (v instanceof Error) throw v
  return { status: v }
}

describe('erNedetid', () => {
  it('regner 5xx og brutt forbindelse som tjenestens feil', () => {
    expect(erNedetid({ status: 503 })).toBe(true)
    expect(erNedetid({ status: 500 })).toBe(true)
    expect(erNedetid({ feil: true })).toBe(true)
  })

  it('regner 4xx og 200 som at tjenesten svarer', () => {
    expect(erNedetid({ status: 200 })).toBe(false)
    expect(erNedetid({ status: 404 })).toBe(false)
    expect(erNedetid({ status: 400 })).toBe(false)
    expect(erNedetid(undefined)).toBe(false)
  })
})

describe('kartverketNede', () => {
  it('er nede når hvert endepunkt svarer 503', async () => {
    expect(await kartverketNede({ hent: svar({ 'a.test': 503, 'b.test': 503 }), endepunkter: EP })).toBe(true)
  })

  it('er nede når forbindelsen brytes eller tida går ut', async () => {
    const hent = svar({ 'a.test': new TypeError('fetch failed'), 'b.test': new DOMException('timeout', 'TimeoutError') })
    expect(await kartverketNede({ hent, endepunkter: EP })).toBe(true)
  })

  it('er oppe så lenge ETT endepunkt svarer', async () => {
    expect(await kartverketNede({ hent: svar({ 'a.test': 503, 'b.test': 200 }), endepunkter: EP })).toBe(false)
  })

  it('er oppe når tjenesten avviser forespørselen — da er feilen vår', async () => {
    expect(await kartverketNede({ hent: svar({ 'a.test': 404, 'b.test': 400 }), endepunkter: EP })).toBe(false)
  })

  it('sier aldri «nede» uten endepunkter å spørre', async () => {
    expect(await kartverketNede({ hent: svar({}), endepunkter: [] })).toBe(false)
  })
})

describe('probeUrl', () => {
  it('ber om et lite GeoTIFF fra endepunktets egen coverage', () => {
    const u = new URL(probeUrl(EP[1]))
    expect(u.origin + u.pathname).toBe('https://b.test/wcs')
    expect(u.searchParams.get('REQUEST')).toBe('GetCoverage')
    expect(u.searchParams.get('COVERAGE')).toBe('B')
    expect(u.searchParams.get('RESPONSE_CRS')).toBe('EPSG:25832')
    expect(new URL(probeUrl(EP[0])).searchParams.has('RESPONSE_CRS')).toBe(false)
  })

  // En fast URL svares av Kartverkets cache også når tjenesten bak er nede.
  it('spør om et nytt utsnitt hver gang, så svaret ikke kommer fra en cache', () => {
    const boks = (t) => new URL(probeUrl(EP[0], () => t)).searchParams.get('BBOX')
    expect(boks(0)).toBe('570000,6625000,570640,6625640')
    expect(boks(0.5)).toBe('580000,6635000,580640,6635640')
    expect(boks(0.25)).not.toBe(boks(0.75))
    const sett = new Set(Array.from({ length: 20 }, () => new URL(probeUrl(EP[0])).searchParams.get('BBOX')))
    expect(sett.size).toBeGreaterThan(1)
  })
})

describe('appMistetWcs', () => {
  it('leser appens egen linje om at alle endepunktene feilet', () => {
    expect(appMistetWcs(['[perf] noe', `${WCS_FALT} — fallback til syntetisk`])).toBe(true)
    expect(appMistetWcs(['[DEM] ✗ NHM_DTM_25832 feilet: HTTP 503'])).toBe(false)
    expect(appMistetWcs([])).toBe(false)
    expect(appMistetWcs(undefined)).toBe(false)
  })

  it('bruker samme tekst som demFetcher logger', async () => {
    const { readFileSync } = await import('node:fs')
    expect(readFileSync('src/lib/demFetcher.js', 'utf8')).toContain(WCS_FALT)
  })
})

import { describe, it, expect } from 'vitest'
import { extractAreaFromAttributes, parseVernedato, pickAreaFromIdentify, buildIdentifyUrl, buildEnvelopeIdentifyUrl, pickVerneomraderFromIdentify, punktIOmradet } from './verneFetcher.js'

describe('parseVernedato', () => {
  it('parser epoch-ms (tall) til ISO-dato', () => {
    // 1993-06-25
    const ms = Date.UTC(1993, 5, 25)
    expect(parseVernedato(ms)).toBe('1993-06-25')
  })
  it('parser epoch-ms-streng', () => {
    const ms = String(Date.UTC(2001, 0, 1))
    expect(parseVernedato(ms)).toBe('2001-01-01')
  })
  it('beholder ISO-dato', () => {
    expect(parseVernedato('1980-12-19T00:00:00Z')).toBe('1980-12-19')
  })
  it('konverterer dd.mm.yyyy til ISO', () => {
    expect(parseVernedato('25.06.1993')).toBe('1993-06-25')
  })
  it('returnerer null for null-aktige verdier', () => {
    expect(parseVernedato(null)).toBeNull()
    expect(parseVernedato('<Null>')).toBeNull()
    expect(parseVernedato('')).toBeNull()
  })
})

describe('extractAreaFromAttributes', () => {
  it('plukker navn/verneform/vernedato/forvaltning + bygger faktaark-URL fra ID', () => {
    const area = extractAreaFromAttributes({
      navn: 'Nordmarka naturreservat',
      verneform: 'Naturreservat',
      vernedato: Date.UTC(1993, 5, 25),
      forvaltningsmyndighet: 'Statsforvalteren i Oslo og Viken',
      vid: 'VV00002467',
      arealdaa: '4500',
    })
    expect(area).toMatchObject({
      navn: 'Nordmarka naturreservat',
      verneform: 'Naturreservat',
      vernedato: '1993-06-25',
      forvaltning: 'Statsforvalteren i Oslo og Viken',
      id: 'VV00002467',
    })
    expect(area.faktaarkUrl).toContain('id=VV00002467')
    // 4500 daa = 4.5 km²
    expect(area.arealKm2).toBeCloseTo(4.5, 5)
  })

  it('konverterer Shape__Area (m²) til km²', () => {
    const area = extractAreaFromAttributes({ navn: 'Test', Shape__Area: 2_000_000 })
    expect(area.arealKm2).toBeCloseTo(2, 5)
  })

  it('returnerer null uten navn (ikke en ekte record)', () => {
    expect(extractAreaFromAttributes({ verneform: 'Naturreservat' })).toBeNull()
    expect(extractAreaFromAttributes(null)).toBeNull()
  })
})

describe('pickAreaFromIdentify', () => {
  it('tar første treff med navn og fester ringer (rings) på', () => {
    const json = {
      results: [
        { attributes: { object: 'no-name' } },
        {
          attributes: { navn: 'Femundsmarka nasjonalpark', verneform: 'Nasjonalpark' },
          geometry: { rings: [[[11, 62], [11.1, 62], [11.1, 62.1], [11, 62.1], [11, 62]]] },
        },
      ],
    }
    const area = pickAreaFromIdentify(json)
    expect(area.navn).toBe('Femundsmarka nasjonalpark')
    expect(area.rings).toHaveLength(1)
    expect(area.rings[0][0]).toEqual([11, 62])
  })

  it('returnerer null når ingen treff har navn', () => {
    expect(pickAreaFromIdentify({ results: [{ attributes: {} }] })).toBeNull()
    expect(pickAreaFromIdentify({})).toBeNull()
  })
})

describe('identify-URL: geometri er opt-in (v2.4.23)', () => {
  it('default henter IKKE geometri — kortet skal komme raskt', () => {
    const url = buildIdentifyUrl('https://x/vern/MapServer', 68.28505, 16.69628)
    expect(url).toContain('returnGeometry=false')
    expect(url).toContain('geometry=16.69628%2C68.28505')
    expect(url).toContain('layers=all')
  })

  it('withGeometry slår på ringene (brukes kun av GBIF-steget)', () => {
    const url = buildIdentifyUrl('https://x/vern/MapServer', 68.28505, 16.69628, { returnGeometry: true })
    expect(url).toContain('returnGeometry=true')
  })
})

describe('naturvernId gir faktaark-lenke (v2.4.23)', () => {
  it('bygger faktaark-URL fra Naturbase sitt eget ID-felt', () => {
    const area = extractAreaFromAttributes({
      navn: 'Grunnvatnet naturreservat',
      verneform: 'Naturreservat',
      naturvernId: 'VV00000213',
      forvaltningsmyndighet: 'Statsforvalteren i Nordland',
    })
    expect(area.id).toBe('VV00000213')
    expect(area.faktaarkUrl).toBe('https://faktaark.naturbase.no/?id=VV00000213')
  })

  it('uten ID-felt faller id tilbake på navnet og lenka blir null', () => {
    const area = extractAreaFromAttributes({ navn: 'Et reservat' })
    expect(area.id).toBe('Et reservat')
    expect(area.faktaarkUrl).toBeNull()
  })
})

describe('verneområder i kartets utsnitt', () => {
  const bbox = { south: 60, west: 10, north: 60.1, east: 10.2 }
  const kvadrat = (w, s, e, n) => [[w, s], [e, s], [e, n], [w, n], [w, s]]

  it('spør med en konvolutt over hele utsnittet', () => {
    const url = new URL(buildEnvelopeIdentifyUrl('https://x/vern/MapServer', bbox))
    expect(url.searchParams.get('geometryType')).toBe('esriGeometryEnvelope')
    expect(url.searchParams.get('geometry')).toBe('10,60,10.2,60.1')
    expect(url.searchParams.get('returnGeometry')).toBe('true')
  })

  it('punktet er kartets midte når området dekker den, ellers grensepunktet nærmest midten', () => {
    expect(punktIOmradet([kvadrat(9, 59, 11, 61)], bbox)).toEqual([10.1, 60.05])
    expect(punktIOmradet([kvadrat(10.15, 60.01, 10.5, 60.02)], bbox)).toEqual([10.15, 60.02])
    expect(punktIOmradet([kvadrat(11, 61, 12, 62)], bbox)).toBeNull()
  })

  it('tar alle verneformer, men ikke foreslått vern, lag uten verneform eller dubletter', () => {
    const geometry = { rings: [kvadrat(9, 59, 11, 61)] }
    const json = { results: [
      { layerName: 'Naturvernområder', attributes: { navn: 'Oslomarka', verneform: 'landskapsvernområde', naturvernId: 'VV1' }, geometry },
      { layerName: 'Naturvernområder', attributes: { navn: 'Oslomarka', verneform: 'landskapsvernområde', naturvernId: 'VV1' }, geometry },
      { layerName: 'Foreslått naturvern', attributes: { navn: 'Nytt', verneform: 'Naturreservat', naturvernId: 'VV2' }, geometry },
      { layerName: 'Ramsar', attributes: { navn: 'Våtmark' }, geometry },
      { layerName: 'Naturvernområder', attributes: { navn: 'Langt unna', verneform: 'Naturreservat', naturvernId: 'VV3' }, geometry: { rings: [kvadrat(11, 61, 12, 62)] } },
    ] }
    expect(pickVerneomraderFromIdentify(json, bbox)).toEqual([
      { id: 'VV1', navn: 'Oslomarka', verneform: 'landskapsvernområde', punkt: [10.1, 60.05] },
    ])
  })
})

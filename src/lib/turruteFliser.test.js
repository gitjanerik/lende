import { describe, it, expect, beforeEach } from 'vitest'
import { fetchTurruteFliser, fliserTilRuter } from './turrutebasenFetcher.js'
import { kodeTurruteFlis } from './turrutePakke.js'
import { nullstillManifestCache } from './n50StiFetcher.js'

const BBOX = { south: 59.6, west: 10.1, north: 59.7, east: 10.3 }
const BASE = 'test://turruter/'
const linje = (ekstra) => ({
  type: 'fot', merket: true, navn: 'Eiksetra - Svarvestolen', ansvarlig: 'DNT',
  geometry: [{ lat: 59.62, lon: 10.15 }, { lat: 59.65, lon: 10.2 }], ...ekstra,
})
const tekst = (o) => new TextEncoder().encode(JSON.stringify(o))

function kilde(filer) {
  return async (url) => {
    const bytes = filer[url.slice(BASE.length)]
    return bytes ? { status: 200, bytes } : { status: 404, bytes: null }
  }
}

describe('fetchTurruteFliser', () => {
  beforeEach(() => nullstillManifestCache())

  it('gir fotruter og skiløyper i samme form som WFS-parserne', async () => {
    const flis = kodeTurruteFlis([
      linje(),
      linje({ bat: true, navn: null }),
      linje({ type: 'ski', lys: true, navn: 'Lysløypa' }),
    ])
    const svar = await fetchTurruteFliser(BBOX, {
      basePath: BASE,
      hentBytes: kilde({ 'manifest.json': tekst({ fliser: ['59.5_10.0'] }), '59.5_10.0.bin': flis }),
    })
    expect(svar.fot).toHaveLength(2)
    expect(svar.fot[0]).toMatchObject({ merking: 'JA', navn: 'Eiksetra - Svarvestolen', ansvarlig: 'DNT' })
    expect(svar.fot[1].ruteFolger).toBe('båt')
    expect(svar.ski).toEqual([expect.objectContaining({ belysning: 'JA', navn: 'Lysløypa' })])
  })

  it('tomt utsnitt i et bakt land er et svar, ikke en feil', async () => {
    const svar = await fetchTurruteFliser(BBOX, {
      basePath: BASE, hentBytes: kilde({ 'manifest.json': tekst({ fliser: ['70.0_25.0'] }) }),
    })
    expect(svar).toEqual({ fot: [], ski: [] })
  })

  it('uten manifest er svaret null, så kalleren spør WFS-en', async () => {
    expect(await fetchTurruteFliser(BBOX, { basePath: BASE, hentBytes: kilde({}) })).toBeNull()
  })

  it('en flis som feiler gir null framfor et halvt svar', async () => {
    const hent = async (url) => {
      if (url.endsWith('manifest.json')) return { status: 200, bytes: tekst({ fliser: ['59.5_10.0'] }) }
      throw new Error('nett')
    }
    expect(await fetchTurruteFliser(BBOX, { basePath: BASE, hentBytes: hent })).toBeNull()
  })
})

describe('fliserTilRuter', () => {
  it('umerket fotrute og løype uten lys', () => {
    const { fot, ski } = fliserTilRuter([linje({ merket: false }), linje({ type: 'ski' })])
    expect(fot[0].merking).toBe('NEI')
    expect(ski[0].belysning).toBe('NEI')
  })
})

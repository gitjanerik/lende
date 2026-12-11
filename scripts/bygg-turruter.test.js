import { describe, it, expect } from 'vitest'
import { erAvkortet, ruterIBbox, delIFire, hentUtsnitt, tilLinje, fordelPaaFliser, LANDET } from './bygg-turruter.mjs'
import { kodeTurruteFlis, lesTurruteFlis } from '../src/lib/turrutePakke.js'

const gml = (ider) => ider.map(id =>
  `<app:Fotrute gml:id="${id}"><app:merking>JA</app:merking><gml:posList>60 10 60.001 10.001</gml:posList></app:Fotrute>`).join('')
const lag = { navn: 'fotruter', teller: /<app:Fotrute\b/g, parse: (t) => [...t.matchAll(/gml:id="([^"]+)"/g)].map(m => ({ id: m[1] })) }

describe('bygg-turruter', () => {
  it('rutenettet dekker landet uten overlapp', () => {
    const r = ruterIBbox(LANDET)
    expect(r).toHaveLength(28 * 28)
    expect(r[0]).toEqual({ south: 57.5, west: 4, north: 58, east: 5 })
  })

  it('et svar under taket brukes som det er', async () => {
    const r = await hentUtsnitt({ south: 60, west: 10, north: 60.5, east: 11 }, lag, async () => gml(['a', 'b']), 3)
    expect(r).toEqual({ ruter: [{ id: 'a' }, { id: 'b' }], kall: 1 })
  })

  it('et svar på taket deles i fire, og alle delene hentes', async () => {
    const spurt = []
    const hent = async (b) => {
      spurt.push(b)
      return b.north - b.south > 0.3 ? gml(['a', 'b', 'c']) : gml([`r${spurt.length}`])
    }
    const start = { south: 60, west: 10, north: 60.5, east: 11 }
    const r = await hentUtsnitt(start, lag, hent, 3)
    expect(r.kall).toBe(5)
    expect(r.ruter).toHaveLength(4)
    expect(spurt.slice(1)).toEqual(delIFire(start))
  })

  it('kaster når taket ikke kan deles unna', async () => {
    await expect(hentUtsnitt({ south: 60, west: 10, north: 60.01, east: 10.01 }, lag, async () => gml(['a', 'b', 'c']), 3))
      .rejects.toThrow(/taket/)
  })

  it('feltene overlever delingen på fliser', () => {
    const fliser = new Map()
    const linje = {
      ...tilLinje({ merking: 'JA', ruteFolger: 'Sti', navn: 'Kjentmannsruta', ansvarlig: 'DNT' }, 'fotruter'),
      geometry: [{ lat: 59.99, lon: 10.5 }, { lat: 60.01, lon: 10.5 }],
    }
    fordelPaaFliser(linje, fliser)
    expect([...fliser.keys()].sort()).toEqual(['59.5_10.0', '60.0_10.0'])
    const lest = lesTurruteFlis(kodeTurruteFlis(fliser.get('60.0_10.0')))
    expect(lest[0]).toMatchObject({ type: 'fot', merket: true, bat: false, navn: 'Kjentmannsruta', ansvarlig: 'DNT' })
  })

  it('skiløyper bærer lys, og båtstrekk merkes', () => {
    expect(tilLinje({ belysning: 'JA', navn: 'Lysløypa' }, 'skiløyper')).toEqual({ type: 'ski', lys: true, navn: 'Lysløypa', ansvarlig: null })
    expect(tilLinje({ merking: 'NEI', ruteFolger: 'Båt' }, 'fotruter').bat).toBe(true)
  })

  it('et svar som oppgir flere treff enn det leverte er avkortet', () => {
    expect(erAvkortet('<wfs:FeatureCollection numberMatched="800" numberReturned="500">', 500, 1000)).toBe(true)
    expect(erAvkortet('<wfs:FeatureCollection numberMatched="unknown" numberReturned="12">', 12, 1000)).toBe(false)
    expect(erAvkortet('<wfs:FeatureCollection numberMatched="12" numberReturned="12">', 12, 1000)).toBe(false)
  })
})

import { describe, it, expect } from 'vitest'
import { bassengPunkt, iVann } from './vannEtikett.js'
import { delvannNavn } from './vannMerge.js'

const rekt = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]

describe('bassengPunkt — navnet står der det er mest vann rundt', () => {
  it('hestesko: tyngdepunktet er på land, punktet er i vannet', () => {
    // U-form: to armer og en bunn, land i midten.
    const u = [[0, 0], [100, 0], [100, 300], [200, 300], [200, 0], [300, 0],
               [300, 400], [0, 400]]
    expect(iVann([150, 150], u)).toBe(false)
    const p = bassengPunkt(u)
    expect(iVann([p.x, p.y], u)).toBe(true)
    expect(p.avstand).toBeGreaterThan(40)
  })

  it('lang innsjø med bred ende: punktet står i den brede enden', () => {
    const ring = [[0, 40], [600, 40], [600, 0], [900, 0], [900, 300], [600, 300],
                  [600, 60], [0, 60]]
    const p = bassengPunkt(ring)
    expect(p.x).toBeGreaterThan(650)
    expect(p.avstand).toBeGreaterThan(130)
  })

  it('øy midt i: punktet unngår øya', () => {
    const ring = rekt(0, 0, 400, 400)
    const oy = rekt(120, 120, 280, 280)
    const p = bassengPunkt(ring, [oy])
    expect(iVann([p.x, p.y], ring, [oy])).toBe(true)
    expect(p.avstand).toBeGreaterThan(50)
  })

  it('degenerert ring gir null', () => {
    expect(bassengPunkt([[0, 0], [1, 1]])).toBeNull()
  })
})

describe('delvannNavn — navn på delbasseng i en kilde-flate med annet navn', () => {
  const g = (r) => r.map(([lon, lat]) => ({ lon, lat }))
  const kilde = { type: 'way', id: 'nve', _source: 'n50', tags: { natural: 'water', navn: 'Verkensvannet' },
                  geometry: g(rekt(10, 59, 10.1, 59.1)) }
  const osm = (id, name, r) => ({ type: 'way', id, tags: { natural: 'water', name }, geometry: g(r) })

  it('redder navnet som et punkt, men ikke kildens eget navn', () => {
    const a = osm(1, 'Verkensvannet', rekt(10.01, 59.01, 10.03, 59.03))
    const b = osm(2, 'Ulvenvannet', rekt(10.06, 59.06, 10.08, 59.08))
    const ut = delvannNavn([a, b], [], [kilde])
    expect(ut.map(e => e.tags.name)).toEqual(['Ulvenvannet', 'Verkensvannet'])
    expect(ut.map(e => e.tags['lende:delvann'])).toEqual(['yes', 'hoved'])
    expect(ut[1].lon).toBeLessThan(10.03)
    expect(ut[0].type).toBe('node')
    expect(ut[0].lon).toBeGreaterThan(10.06)
    expect(Number(ut[0].tags['lende:arealM2'])).toBeGreaterThan(1e5)
  })

  it('kildens eget navn flyttes bare når flata har delbasseng', () => {
    const a = osm(1, 'Verkensvannet', rekt(10.01, 59.01, 10.03, 59.03))
    expect(delvannNavn([a], [], [kilde])).toEqual([])
  })

  it('samme innsjø med annen skrivemåte er ikke et delbasseng', () => {
    const k = { ...kilde, tags: { natural: 'water', navn: 'Svarteputt' } }
    const a = osm(5, 'Svartputten', rekt(10.001, 59.001, 10.099, 59.099))
    expect(delvannNavn([a], [], [k])).toEqual([])
  })

  it('rører ikke vann som ble beholdt, eller som ligger utenfor kilden', () => {
    const beholdt = osm(3, 'Tjernet', rekt(10.02, 59.02, 10.03, 59.03))
    const utenfor = osm(4, 'Fjerntjern', rekt(11, 59, 11.01, 59.01))
    expect(delvannNavn([beholdt, utenfor], [beholdt], [kilde])).toEqual([])
  })
})

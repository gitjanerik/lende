import { describe, expect, it } from 'vitest'
import { FORMNAVN } from '../nvdbBruer.js'
import { makeCoords } from './coords.js'
import { hvelvdeling, broprofil, broSikt, bruGeometri, erStorBru, glattHoyder, naermesteBru } from './bruModell.js'

const coords = makeCoords({ widthM: 2000, heightM: 2000, exaggeration: 1 })
const flatt = () => 0
const bru = (o = {}) => ({
  form: 'bjelke', materiale: 'Stål', kategori: 'Vegbru', lengde: 200, spenn: 120, bredde: 8,
  linje: [[900, 1000, 15], [1100, 1000, 15]], ...o,
})
const boks = (g) => {
  const akse = (k) => g.pos.filter((_, i) => i % 3 === k)
  return [0, 1, 2].map((k) => { const v = akse(k); return [v.reduce((a, b) => Math.min(a, b)), v.reduce((a, b) => Math.max(a, b))] })
}

describe('bruGeometri', () => {
  it.each(Object.keys(FORMNAVN))('%s er hele trekanter med endelige tall', (form) => {
    for (const o of [{}, { spenn: null, bredde: null, materiale: null }, { lengde: 6, spenn: 5, linje: [[1000, 1000, null], [1006, 1002, null]] }]) {
      const g = bruGeometri(bru({ form, ...o }), flatt, coords)
      expect(g.pos.length).toBeGreaterThan(0)
      expect(g.pos.length % 9).toBe(0)
      expect(g.nor.length / 4).toBe(g.pos.length / 3)
      expect(g.col.length).toBe(g.nor.length)
      expect([...g.pos, ...g.nor, ...g.col].every(Number.isFinite)).toBe(true)
    }
  })

  it('formene er ulike: hengebroen har tårn over brobanen, bjelkebroen ikke', () => {
    expect(boks(bruGeometri(bru(), flatt, coords))[1][1]).toBeLessThan(18)
    expect(boks(bruGeometri(bru({ form: 'heng' }), flatt, coords))[1][1]).toBeGreaterThan(25)
    expect(boks(bruGeometri(bru({ form: 'skraastag' }), flatt, coords))[1][1]).toBeGreaterThan(40)
  })

  it('en bue med god plass ligger under brobanen, ellers over', () => {
    const topp = (z) => boks(bruGeometri(bru({ form: 'bue', linje: [[900, 1000, z], [1100, 1000, z]] }), flatt, coords))[1][1]
    expect(topp(40)).toBeLessThan(43)
    expect(topp(6)).toBeGreaterThan(20)
  })

  it('bredden er den registrerte', () => {
    const [, , z] = boks(bruGeometri(bru({ bredde: 12 }), flatt, coords))
    expect(z[1] - z[0]).toBeCloseTo(12, 1)
  })

  it('uten linje eller uten terreng tegnes ingenting', () => {
    expect(bruGeometri(bru({ linje: null }), flatt, coords).pos).toEqual([])
    expect(bruGeometri(bru(), () => NaN, coords).pos).toEqual([])
  })
})

describe('broprofil', () => {
  it('uten høyder går banen rett mellom endene, over dalen', () => {
    const dal = (x) => (x > 910 && x < 1090 ? 0 : 20)
    const p = broprofil([[900, 1000, null], [1100, 1000, null]], dal)
    expect(Math.min(...p.map((q) => q[2]))).toBeGreaterThan(20)
  })
  it('løftes opp til terrenget når nettet er grovere enn målingen', () => {
    const p = broprofil([[900, 1000, 10], [1100, 1000, 10]], () => 12)
    expect(p.every((q) => q[2] > 12)).toBe(true)
  })
})

describe('glattHoyder', () => {
  const p = (...z) => z.map((h, i) => [i * 50, 0, h, i * 50])
  it('retter et umulig hopp uten å flytte endene', () => {
    const ut = glattHoyder(p(50, 52, 51, 65, 54, 50)).map((q) => q[2])
    expect([ut[0], ut.at(-1)]).toEqual([50, 50])
    for (let i = 1; i < ut.length; i++) expect(Math.abs(ut[i] - ut[i - 1])).toBeLessThan(6)
  })
  it('lar vanlige stigninger og ukjente høyder være', () => {
    for (const q of [p(50, 53, 55, 53, 50), p(null, null, null), p(10, 40)]) expect(glattHoyder(q)).toEqual(q)
  })
})

describe('valg og sikt', () => {
  it('store landemerker synes på avstand, små broer ikke', () => {
    expect(erStorBru(bru({ lengde: 120 }))).toBe(true)
    expect(erStorBru(bru({ lengde: 30 }))).toBe(false)
    expect(erStorBru(bru({ form: 'heng', lengde: 60, spenn: 50 }))).toBe(true)
  })

  it('et trykk nær broen treffer den, og små broer bare når de vises', () => {
    const prosjekt = (x, y) => ({ x, y, behind: false })
    const trykk = [{ bru: bru(), stor: false, linje: [[0, 0, 0], [100, 0, 0]] }]
    expect(naermesteBru(trykk, prosjekt, 50, 10).world).toEqual([50, 0, 0])
    expect(naermesteBru(trykk, prosjekt, 50, 40)).toBeNull()
    expect(naermesteBru(trykk, prosjekt, 50, 10, { medSmaa: false })).toBeNull()
  })

  it('kameraet ser på tvers av broen, fra siden man er på', () => {
    expect(broSikt(bru(), [5, 300]).headingXY.map(Math.round)[1]).toBe(-1)
    expect(broSikt(bru(), [5, -300]).headingXY.map(Math.round)[1]).toBe(1)
  })
})

describe('hvelvdeling', () => {
  it('gir kjente hvelv hver sin spennvidde og fyller hele broen', () => {
    const d = hvelvdeling(77, 42, [10, 42, 8])
    expect(d.map((h) => h.r * 2)).toEqual([10, 42, 8])
    expect([d[0].fra, d.at(-1).til]).toEqual([0, 77])
    for (let i = 1; i < d.length; i++) {
      expect(d[i].fra).toBeCloseTo(d[i - 1].til)
      expect(d[i].c - d[i].r).toBeGreaterThan(d[i - 1].c + d[i - 1].r)
    }
  })
  it('uten kjente hvelv er de like', () => {
    expect(hvelvdeling(60, 20).map((h) => h.c)).toEqual([10, 30, 50])
  })
})

import { describe, it, expect } from 'vitest'
import { delISkogruter, husGeometri, husHoyde, synligTilM, treAndel, velgHus } from './kartmodell.js'

describe('skogrutene', () => {
  const tre = (x, y) => [x, y, 1, 0]
  it('legger hvert tre i nøyaktig én rute, også på kanten', () => {
    const traer = new Float32Array([...tre(0, 0), ...tre(999, 999), ...tre(1000, 1000), ...tre(10, 990)])
    const ruter = delISkogruter(traer, 1000, 1000, 10)
    expect(ruter.flat().sort()).toEqual([0, 1, 2, 3])
    expect(ruter).toHaveLength(3)
  })
  it('høyere trær og smalere synsfelt synes lenger unna', () => {
    expect(synligTilM(40, 1.57)).toBeGreaterThan(synligTilM(20, 1.57))
    expect(synligTilM(20, 1.92)).toBeGreaterThan(synligTilM(20, 1.57))
  })
})

describe('treAndel', () => {
  it('viser ingen trær på oversikten og alle tett på', () => {
    expect(treAndel({ avstandM: 3000 })).toBe(0)
    expect(treAndel({ avstandM: 300 })).toBe(1)
    expect(treAndel({ avstandM: 675 })).toBeCloseTo(0.5)
  })
  it('en valgt nål viser trærne uansett, men en tur som følges gjør det ikke', () => {
    expect(treAndel({ avstandM: 3000, valgtNaal: true, fri: false })).toBe(1)
    expect(treAndel({ avstandM: 100, fri: false })).toBe(0)
  })
})

describe('husene', () => {
  const dem = {
    data: new Float32Array(16 * 16).fill(100), cols: 16, rows: 16, noData: -9999,
    transform: { pixelWidth: 10, pixelHeight: 10 },
  }
  const coords = { widthM: 160, heightM: 160, toWorld: (x, y, h) => [x, h, y] }
  const firkant = (x, y, l, b) => [[x, y], [x + l, y], [x + l, y + b], [x, y + b]]
  const topper = (g) => {
    const maks = Math.max(...g.position.filter((_, i) => i % 3 === 1))
    const ut = []
    for (let i = 0; i < g.position.length; i += 3) if (g.position[i + 1] === maks) ut.push([g.position[i], g.position[i + 2]])
    return ut
  }

  it('småhus får saltak med mønet langs den lange siden, uansett punktrekkefølge', () => {
    for (const flate of [firkant(40, 40, 14, 8), firkant(40, 40, 14, 8).reverse()]) {
      expect(new Set(topper(husGeometri([flate], dem, coords)).map((p) => p[1]))).toEqual(new Set([44]))
    }
    expect(new Set(topper(husGeometri([firkant(40, 40, 8, 14)], dem, coords)).map((p) => p[0]))).toEqual(new Set([44]))
  })
  it('takflatene peker opp og ut, så sola treffer sidene ulikt', () => {
    const { normal } = husGeometri([firkant(40, 40, 14, 8)], dem, coords)
    const skraa = new Set()
    for (let i = 0; i < normal.length; i += 4) if (normal[i + 1] > 0) skraa.add(Math.sign(normal[i + 2]))
    expect(skraa).toEqual(new Set([-1, 1]))
  })
  it('store bygg har flatt tak', () => {
    const { normal } = husGeometri([firkant(40, 40, 40, 30)], dem, coords)
    const opp = [...normal].filter((v, i) => i % 4 === 1 && v > 0)
    expect(new Set(opp)).toEqual(new Set([127]))
  })
  it('over taket på antall er det de største som står igjen', () => {
    const valgt = velgHus([firkant(0, 0, 5, 5), firkant(20, 0, 20, 20), firkant(60, 0, 10, 10)], 2)
    expect(valgt.map((h) => Math.round(h.a))).toEqual([400, 100])
  })
  it('målt tak vinner over anslaget, og et tårn reiser seg fra taket', () => {
    const flate = firkant(20, 20, 80, 60)
    const ring = firkant(30, 30, 20, 20)
    const topp = (tak) => Math.max(...husGeometri([flate], dem, coords, tak).position.filter((_, i) => i % 3 === 1))
    expect(topp(null)).toBe(114)
    expect(topp(new Map([[flate, { topp: 120, tarn: [] }]]))).toBe(120)
    const med = husGeometri([flate], dem, coords, new Map([[flate, { topp: 120, tarn: [{ ring, topp: 210 }] }]]))
    expect(med.maalte).toBe(1)
    expect(new Set(topper(med).map((p) => p[0]))).toEqual(new Set([30, 50]))
  })
  it('et lite hus under store trær blir ikke et tårn, og et revet hus beholder anslaget', () => {
    expect(husHoyde({ a: 100, fot: 50, topp: 75 })).toBeCloseTo(11)
    expect(husHoyde({ a: 100, fot: 50, topp: 56 })).toBe(6)
    expect(husHoyde({ a: 100, fot: 50, topp: 50.5 })).toBe(7.5)
    expect(husHoyde({ a: 1000, fot: 0, topp: 110 })).toBe(110)
  })
})

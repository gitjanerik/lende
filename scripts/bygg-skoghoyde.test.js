import { describe, expect, it } from 'vitest'
import { rasteriser, snittHoyde } from './bygg-skoghoyde.mjs'
import { SIDE, fliserFor, flisNavn, kodeFlis, kodeHoyde, lesFlis, lesHoyde } from '../src/lib/skoghoydePakke.js'

describe('skoghøydeflisene', () => {
  it('kommer like ut som de gikk inn, og en avkuttet fil avvises', () => {
    const ruter = new Uint8Array(SIDE * SIDE).map((_, i) => i % 32)
    const kodet = kodeFlis(ruter)
    expect(lesFlis(kodet)).toEqual(ruter)
    expect(() => lesFlis(kodet.subarray(0, 100))).toThrow('avkuttet')
    expect(() => lesFlis(new Uint8Array(10))).toThrow('Ikke en')
  })
  it('skiller snau skog fra ikke målt', () => {
    expect(lesHoyde(0)).toBeNull()
    expect(lesHoyde(kodeHoyde(0))).toBe(0)
    expect(lesHoyde(kodeHoyde(12.4))).toBe(12)
    expect(lesHoyde(kodeHoyde(80))).toBe(30)
  })
  it('en boks over en flisgrense gir begge flisene', () => {
    const f = fliserFor({ minE: 559000, minN: 6641000, maxE: 561000, maxN: 6642000 })
    expect(f.map(([e, n]) => flisNavn(e, n))).toEqual(['540_6640', '560_6640'])
  })
})

describe('baken', () => {
  it('fyller rutene inni flata, med nord øverst og hullet åpent', () => {
    const maske = new Uint8Array(100)
    const firkant = (e0, n0, e1, n1) => [[e0, n0], [e1, n0], [e1, n1], [e0, n1]]
    rasteriser([firkant(0, 200, 400, 400), firkant(80, 280, 160, 360)], maske, 0, 400, 10, 40)
    const rad = (r) => [...maske.subarray(r * 10, r * 10 + 10)].join('')
    expect(rad(0)).toBe('1111111111')
    expect(rad(1)).toBe('1100111111')
    expect(rad(4)).toBe('1111111111')
    expect(rad(5)).toBe('0000000000')
  })
  it('snittet teller lysninger, demper master og hopper over hull i målingen', () => {
    const dtm = new Float32Array(16).fill(100)
    const dom = new Float32Array(16).fill(100)
    dom[0] = 116
    dom[1] = 400
    expect(snittHoyde(dom, dtm, 1, 4)[0]).toBeCloseTo((16 + 35) / 16)
    expect(snittHoyde(dom.fill(-9999, 0, 9), dtm, 1, 4)[0]).toBeNaN()
  })
  it('regner terreng uten overflatemodell som ikke målt, ikke som snau skog', () => {
    const dtm = new Float32Array(16).fill(240)
    expect(snittHoyde(new Float32Array(16), dtm, 1, 4)[0]).toBeNaN()
    expect(snittHoyde(new Float32Array(16).fill(239.9), dtm, 1, 4)[0]).toBe(0)
  })
})

import { describe, it, expect } from 'vitest'
import { ringRundt, utledVannhoyde } from './vannflateHoyde.js'

const N = 41
const demAv = (h) => ({
  data: Float32Array.from({ length: N * N }, (_, i) => h((i % N) * 10, Math.floor(i / N) * 10)),
  cols: N, rows: N, noData: -9999, transform: { originX: 0, originY: 0, pixelWidth: 10, pixelHeight: 10 },
})
const boks = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
const tjern = boks(150, 150, 250, 250)

describe('utledVannhoyde', () => {
  it('sier det samme som tallet i kartet', () => {
    const tall = [{ x: 20, y: 20, moh: 99 }, { x: 200, y: 200, moh: 187 }]
    expect(utledVannhoyde({ punkt: [180, 180], ring: tjern, tall, dem: demAv(() => 190) }))
      .toEqual({ moh: 187, kilde: 'kart' })
  })

  it('leser høydemodellen når kartet ikke har tall', () => {
    expect(utledVannhoyde({ punkt: [200, 200], ring: tjern, dem: demAv(() => 187) }))
      .toEqual({ moh: 187, kilde: 'modell' })
  })

  it('leser strandlinja når modellen har et hull over vannet', () => {
    const iVannet = (x, y) => x >= 150 && x <= 250 && y >= 150 && y <= 250
    const dem = demAv((x, y) => (iVannet(x, y) ? 0 : 187 + Math.max(0, x - 250) / 5))
    const svar = utledVannhoyde({ punkt: [200, 200], ring: tjern, dem })
    expect(svar.kilde).toBe('strand')
    expect(svar.moh).toBeCloseTo(187, 0)
  })

  it('svarer ingenting når alt rundt er null', () => {
    expect(utledVannhoyde({ punkt: [200, 200], ring: tjern, dem: demAv(() => 0) })).toBeNull()
  })

  it('velger ringen rundt punktet når flere tjern deler path, og vannet framfor øya', () => {
    const annet = boks(10, 10, 40, 40), oy = boks(190, 190, 210, 210)
    expect(ringRundt([annet, oy, tjern], [160, 160])).toBe(tjern)
    expect(ringRundt([annet], [160, 160])).toBeNull()
  })
})

import { describe, it, expect } from 'vitest'
import { blikkTilAvstand, avstandTilBlikk, tolkToFingre, KART_VIPP } from './vippBro.js'

const p = (x, y) => ({ x, y })
const skjerm = { w: 390, h: 844 }

describe('vippBro', () => {
  it('gir samme målestokk og rotasjon tilbake', () => {
    for (const r of [-2.5, -0.3, 0, 0.021, 1.2]) {
      const a = blikkTilAvstand({ pxPerM: 0.4, r }, { ...skjerm, vipp: KART_VIPP })
      const b = avstandTilBlikk(a, skjerm)
      expect(b.pxPerM).toBeCloseTo(0.4, 9)
      expect(b.r).toBeCloseTo(r, 9)
    }
  })

  it('står sør for punktet når nord er opp', () => {
    const a = blikkTilAvstand({ pxPerM: 1, r: 0 }, { ...skjerm, vipp: KART_VIPP })
    expect(a.x).toBeCloseTo(0)
    expect(a.z).toBeGreaterThan(0)
  })
})

describe('tolkToFingre', () => {
  const a = p(100, 500), b = p(250, 510)
  it('venter til begge har flyttet seg', () => {
    expect(tolkToFingre(a, b, p(100, 490), p(250, 500))).toBe(null)
    expect(tolkToFingre(a, b, p(100, 480), b)).toBe(null)
  })
  it('kjenner igjen opp og ned', () => {
    expect(tolkToFingre(a, b, p(104, 470), p(252, 482))).toBe('opp')
    expect(tolkToFingre(a, b, p(98, 540), p(249, 548))).toBe('ned')
  })
  it('lar knip, vridning og sideveis drag være', () => {
    expect(tolkToFingre(a, b, p(80, 500), p(270, 510))).toBe('annet')
    expect(tolkToFingre(a, b, p(100, 470), p(250, 540))).toBe('annet')
    expect(tolkToFingre(a, b, p(140, 505), p(290, 515))).toBe('annet')
    expect(tolkToFingre(a, b, p(100, 455), b)).toBe('annet')
  })
  it('lar et knip med loddrette fingre være', () => {
    expect(tolkToFingre(p(200, 300), p(200, 600), p(200, 330), p(200, 560))).toBe('annet')
  })
})

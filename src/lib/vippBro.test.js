import { describe, it, expect } from 'vitest'
import { blikkTilAvstand, avstandTilBlikk, tolkToFingre, flatTilVippet, vippetTilFlat, oyeAvstandPx, vippVedZoom, vertikalFov, KART_VIPP } from './vippBro.js'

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

describe('punkter på det vippede arket', () => {
  const rom = { ...skjerm, vipp: 1 }
  it('er uendret når arket er flatt', () => {
    expect(flatTilVippet(120, -300, { ...skjerm, vipp: 0 })).toEqual([120, -300])
    expect(vippetTilFlat(120, -300, { ...skjerm, vipp: 0 })).toEqual([120, -300])
  })
  it('går fram og tilbake til samme punkt i hele flata', () => {
    for (const vipp of [0.2, 0.7, 1]) {
      for (const [x, y] of [[0, 0], [195, 422], [-195, -422], [80, -400], [-10, 300]]) {
        const [fx, fy] = vippetTilFlat(x, y, { ...skjerm, vipp })
        const [sx, sy] = flatTilVippet(fx, fy, { ...skjerm, vipp })
        expect(sx).toBeCloseTo(x, 6)
        expect(sy).toBeCloseTo(y, 6)
      }
    }
  })
  it('regner som CSS: rotateX rundt midten, sett fra øyeavstanden', () => {
    const d = oyeAvstandPx(skjerm.w, skjerm.h), x = 90, y = -250
    const z = y * Math.sin(KART_VIPP)
    const w = 1 - z / d
    const [sx, sy] = flatTilVippet(x, y, rom)
    expect(sx).toBeCloseTo(x / w, 6)
    expect(sy).toBeCloseTo((y * Math.cos(KART_VIPP)) / w, 6)
  })
  it('viser mer ark øverst enn nederst', () => {
    const topp = vippetTilFlat(195, -422, rom), bunn = vippetTilFlat(195, 422, rom)
    expect(-topp[1]).toBeGreaterThan(bunn[1])
    expect(topp[0]).toBeGreaterThan(bunn[0])
  })
})

describe('vippVedZoom', () => {
  it('går fra 15 grader med hele flisa synlig til full vipp tett på', () => {
    const grader = (s) => vippVedZoom(s) * KART_VIPP * 180 / Math.PI
    expect(grader(0.2)).toBeCloseTo(15, 6)
    expect(grader(1)).toBeCloseTo(15, 6)
    expect(grader(6)).toBeCloseTo(45, 6)
    expect(grader(80)).toBeCloseTo(45, 6)
  })
  it('stiger jevnt med zoomen', () => {
    let forrige = vippVedZoom(1)
    for (let s = 1.05; s < 6; s *= 1.05) {
      const v = vippVedZoom(s)
      expect(v).toBeGreaterThan(forrige)
      expect(v - forrige).toBeLessThan(0.04)
      forrige = v
    }
  })
  it('holder horisonten utenfor flata også på det bratteste', () => {
    for (const [w, h] of [[390, 844], [1200, 760]]) {
      expect(KART_VIPP * 180 / Math.PI).toBeLessThan(90 - vertikalFov(w, h) / 2 - 5)
    }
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

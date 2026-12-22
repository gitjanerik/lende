import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  LOGO_TOPP, logoRinger, ringSti, flyttPunkt, flyttHendel, flyttTopp, naermeste, blandRinger,
} from './logoKurver.js'

const tallene = (s) => s.match(/-?\d+(?:\.\d+)?/g).map(Number)

describe('logoRinger', () => {
  // 404-siden tegner logoen fra sin egen tabell. Uten denne kan ikonet endres
  // uten at siden følger med — og da er det ikke logoen man drar i.
  it('er de samme kurvene som public/icon.svg', () => {
    const svg = readFileSync(new URL('../../public/icon.svg', import.meta.url), 'utf8')
    const stier = [...svg.matchAll(/<path d="([^"]+)"\s+transform="translate\(([\d.]+),([\d.]+)\) scale\(([\d.]+)\)"/g)]
    expect(stier).toHaveLength(4)
    const ringer = logoRinger()
    stier.forEach(([, d, tx, ty, s], r) => {
      const bakt = tallene(d).map((v, i) => (i % 2 ? +ty : +tx) + v * +s)
      const vare = tallene(ringSti(ringer[r]))
      expect(vare).toHaveLength(bakt.length)
      vare.forEach((v, i) => expect(v).toBeCloseTo(bakt[i], 1))
    })
    const [, cx, cy, radius] = svg.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/)
    expect(LOGO_TOPP).toEqual({ x: +cx, y: +cy, r: +radius })
  })

  // Det venstre ankeret i ikonet har en knekk på ~4°, så kravet er «peker hver
  // sin vei», ikke eksakt på linje. Første drag i en hendel retter det ut.
  it('har fire ankere per ring, med hendlene hver sin vei', () => {
    for (const ring of logoRinger()) {
      expect(ring).toHaveLength(4)
      for (const a of ring) {
        const inn = Math.atan2(a.inn.y - a.y, a.inn.x - a.x)
        const ut = Math.atan2(a.ut.y - a.y, a.ut.x - a.x)
        const vinkel = Math.abs(Math.atan2(Math.sin(inn - ut), Math.cos(inn - ut))) * 180 / Math.PI
        expect(vinkel).toBeGreaterThan(175)
      }
    }
  })

  it('gir en ny kopi hver gang', () => {
    const a = logoRinger()
    a[0][0].x = 999
    expect(logoRinger()[0][0].x).not.toBe(999)
  })
})

describe('ringSti', () => {
  it('lukker kurven med fire kubiske segmenter', () => {
    const d = ringSti(logoRinger()[3])
    expect(d.startsWith('M266,190 C295,190 316,211 314.5,238 ')).toBe(true)
    expect(d.match(/C/g)).toHaveLength(4)
    expect(d.endsWith(' Z')).toBe(true)
  })
})

describe('flyttPunkt', () => {
  it('tar hendlene med seg og rører ingenting annet', () => {
    const for_ = logoRinger()
    const etter = flyttPunkt(for_, 1, 2, for_[1][2].x + 20, for_[1][2].y - 10)
    const a = for_[1][2], b = etter[1][2]
    expect(b.x - a.x).toBeCloseTo(20)
    expect(b.inn.x - a.inn.x).toBeCloseTo(20)
    expect(b.ut.y - a.ut.y).toBeCloseTo(-10)
    expect(etter[0]).toBe(for_[0])
    expect(etter[1][1]).toBe(for_[1][1])
    expect(for_[1][2]).toEqual(logoRinger()[1][2])
  })

  it('holder punktet inne på flata', () => {
    const etter = flyttPunkt(logoRinger(), 0, 0, -400, 9000)
    expect(etter[0][0].x).toBe(10)
    expect(etter[0][0].y).toBe(502)
  })
})

describe('flyttHendel', () => {
  it('snur den andre hendelen, men lar lengden dens stå', () => {
    const for_ = logoRinger()
    const a = for_[0][0]
    const motFor = Math.hypot(a.inn.x - a.x, a.inn.y - a.y)
    const etter = flyttHendel(for_, 0, 0, 'ut', a.x + 30, a.y + 40)[0][0]
    expect(etter.ut).toEqual({ x: a.x + 30, y: a.y + 40 })
    expect(Math.hypot(etter.inn.x - a.x, etter.inn.y - a.y)).toBeCloseTo(motFor)
    expect(etter.inn.x - a.x).toBeCloseTo(-motFor * 0.6)
    expect(etter.inn.y - a.y).toBeCloseTo(-motFor * 0.8)
    expect(etter.x).toBe(a.x)
  })

  it('lar den andre stå når hendelen legges oppå punktet', () => {
    const for_ = logoRinger()
    const a = for_[2][1]
    const etter = flyttHendel(for_, 2, 1, 'inn', a.x, a.y)[2][1]
    expect(etter.inn).toEqual({ x: a.x, y: a.y })
    expect(etter.ut).toEqual(a.ut)
  })
})

describe('flyttTopp', () => {
  it('klemmes til flata', () => {
    expect(flyttTopp(600, -5)).toEqual({ x: 502, y: 10 })
  })
})

describe('naermeste', () => {
  const anker = { id: 'anker', x: 100, y: 100 }
  const hendel = { id: 'hendel', x: 112, y: 100, vekt: 8 }

  it('tar den nærmeste innen terskelen', () => {
    expect(naermeste([anker, { id: 'b', x: 200, y: 100 }], 120, 100, 30)).toBe(anker)
    expect(naermeste([anker], 140, 100, 30)).toBe(null)
  })

  it('lar vekten avgjøre mellom to som ligger like nær', () => {
    expect(naermeste([anker, hendel], 105, 100, 30)).toBe(hendel)
    expect(naermeste([anker, hendel], 98, 100, 30)).toBe(anker)
  })
})

describe('blandRinger', () => {
  it('går fra den ene til den andre', () => {
    const fra = flyttPunkt(logoRinger(), 0, 0, 300, 200)
    const til = logoRinger()
    expect(blandRinger(fra, til, 0)).toEqual(fra)
    expect(blandRinger(fra, til, 1)).toEqual(til)
    const midt = blandRinger(fra, til, 0.5)[0][0]
    expect(midt.x).toBeCloseTo((fra[0][0].x + til[0][0].x) / 2)
    expect(midt.ut.y).toBeCloseTo((fra[0][0].ut.y + til[0][0].ut.y) / 2)
  })
})

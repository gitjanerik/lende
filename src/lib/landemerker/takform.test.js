import { describe, it, expect } from 'vitest'
import { utledForm, pakkForm, tilpassPlan } from './takform.js'

const rute = (b, h, f) => ({ b, h, hoyde: Float32Array.from({ length: b * h }, (_, i) => f(i % b, (i / b) | 0)) })
const moh = (f, x, y) => f.plan[0] * x + f.plan[1] * y + f.plan[2]
const areal = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0) / 2)
const inne = (x, y, a, b, c, d) => x >= a && x < c && y >= b && y < d
const VALG = { avvik: 1.2, minFlateM2: 20, tolM: 1.8 }

describe('utledForm', () => {
  it('finner et flatt tak med rette hjørner', () => {
    const f = utledForm(rute(40, 30, (x, y) => (inne(x, y, 5, 5, 35, 25) ? 20 : NaN)), VALG)
    expect(f.flater).toHaveLength(1)
    expect(f.flater[0].plan).toEqual([0, 0, 20])
    expect(areal(f.flater[0].ringer[0])).toBeGreaterThan(590)
    expect(f.flater[0].ringer[0].length).toBeLessThan(9)
  })

  it('skiller et tårn fra bygget under', () => {
    const f = utledForm(rute(50, 30, (x, y) => (!inne(x, y, 5, 5, 45, 25) ? NaN : inne(x, y, 30, 8, 42, 22) ? 60 : 20)), VALG)
    expect(f.flater.map((q) => Math.round(moh(q, 25, 15))).sort()).toEqual([20, 60])
    expect(f.flater.find((q) => q.plan[2] === 20).ringer).toHaveLength(2)
  })

  it('deler et saltak i to skrå plan', () => {
    const f = utledForm(rute(50, 40, (x, y) => (inne(x, y, 5, 5, 45, 35) ? 20 + 8 - Math.abs(y + 0.5 - 20) * 0.5 : NaN)), VALG)
    expect(f.flater).toHaveLength(2)
    expect(f.flater.map((q) => Math.sign(Math.round(q.plan[1] * 10))).sort()).toEqual([-1, 1])
  })

  it('lar ikke småting på taket bli egne flater', () => {
    const f = utledForm(rute(40, 30, (x, y) => (!inne(x, y, 5, 5, 35, 25) ? NaN : inne(x, y, 15, 12, 18, 15) ? 24 : 20)), VALG)
    expect(f.flater).toHaveLength(1)
  })

  it('gir et tomt svar uten bygg', () => {
    expect(utledForm(rute(10, 10, () => NaN))).toEqual({ flater: [], grenser: [] })
  })
})

describe('pakkForm', () => {
  it('reiser vegger fra bakken utenfor og fra naboflaten inne', () => {
    const f = utledForm(rute(50, 30, (x, y) => (!inne(x, y, 5, 5, 45, 25) ? NaN : inne(x, y, 30, 8, 42, 22) ? 60 : 20)), VALG)
    const { vegger } = pakkForm(f, { origo: [-25, -15], triangulate: () => [[0, 1, 2]] })
    const rader = Array.from({ length: vegger.length / 8 }, (_, i) => vegger.slice(i * 8, i * 8 + 8))
    expect(rader.filter((r) => r[4] === null).every((r) => r[6] === 200)).toBe(true)
    expect(rader.filter((r) => r[4] !== null).every((r) => r[4] === 200 && r[6] === 600)).toBe(true)
    for (const [u0, v0, u1, v1, bunn] of rader) {
      if (bunn !== null) continue
      // Utsiden ligger til høyre, altså bort fra midten av bygget.
      expect((v1 - v0) * ((u0 + u1) / 2) - (u1 - u0) * ((v0 + v1) / 2)).toBeGreaterThan(0)
    }
  })
})

it('tilpassPlan finner et skrått plan', () => {
  const c = []
  for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++) c.push([x, y, 3 + 0.5 * x - 0.25 * y])
  tilpassPlan(c).forEach((v, i) => expect(v).toBeCloseTo([0.5, -0.25, 3][i], 6))
})

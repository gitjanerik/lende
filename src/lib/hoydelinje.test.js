import { describe, it, expect } from 'vitest'
import { klargjorHoydedata, hoydelinjeBane } from './hoydelinje.js'

const kjegle = (hull = false) => {
  const n = 60, data = new Float32Array(n * n)
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) data[r * n + c] = 500 - 10 * Math.hypot(c + 0.5 - 30, r + 0.5 - 30)
  }
  if (hull) for (let r = 0; r < n; r++) for (let c = 0; c < 25; c++) data[r * n + c] = -9999
  return { data, cols: n, rows: n, noData: -9999, transform: { originX: 0, originY: 0, pixelWidth: 10, pixelHeight: 10 } }
}
const punkter = (d) => [...d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].map((m) => [+m[1], +m[2]])

describe('høydelinja', () => {
  it('ligger på høyden man spør om', () => {
    const d = hoydelinjeBane(klargjorHoydedata(kjegle()), 355)
    const p = punkter(d)
    expect(p.length).toBeGreaterThan(20)
    for (const [x, y] of p) expect(Math.abs(Math.hypot(x - 300, y - 300) - 145)).toBeLessThan(4)
  })
  it('flyttes med flisa', () => {
    const a = punkter(hoydelinjeBane(klargjorHoydedata(kjegle()), 355))
    const b = punkter(hoydelinjeBane(klargjorHoydedata(kjegle(), { dx: 600, dy: -600 }), 355))
    expect(b[3]).toEqual([a[3][0] + 600, a[3][1] - 600])
  })
  it('tegner ikke kanten av rutenettet eller hull i høydemodellen', () => {
    const alle = punkter(hoydelinjeBane(klargjorHoydedata(kjegle()), 150))
    for (const [x, y] of alle) expect(x > 0 && x < 600 && y > 0 && y < 600).toBe(true)
    const p = punkter(hoydelinjeBane(klargjorHoydedata(kjegle(true)), 355))
    expect(p.length).toBeGreaterThan(5)
    for (const [x] of p) expect(x).toBeGreaterThanOrEqual(250)
  })
  it('svarer tomt utenfor arkets høyder', () => {
    expect(hoydelinjeBane(klargjorHoydedata(kjegle()), 900)).toBe('')
  })
})

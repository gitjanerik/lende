import { describe, it, expect } from 'vitest'
import { contours as d3Contours } from 'd3-contour'
import { isolinjer } from './hoydekurveSpor.js'

// Deterministisk «terreng»: summer av bølger + litt støy, så det finnes
// topper, søkk, sadler og platåer.
function terreng(dx, dy, fro) {
  let s = fro
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32
  const a = Array.from({ length: 6 }, () => [rnd() * 0.3, rnd() * 0.3, rnd() * 6.28, 20 + rnd() * 80])
  const ut = new Float32Array(dx * dy)
  for (let y = 0; y < dy; y++) {
    for (let x = 0; x < dx; x++) {
      let v = 300
      for (const [fx, fy, f, amp] of a) v += amp * Math.sin(x * fx + y * fy + f)
      ut[y * dx + x] = v + rnd() * 3
    }
  }
  return ut
}

const nivaaerFor = (data, steg) => {
  let min = Infinity, maks = -Infinity
  for (const v of data) { if (v < min) min = v; if (v > maks) maks = v }
  const ut = []
  for (let e = Math.floor(min / steg) * steg; e <= Math.ceil(maks / steg) * steg; e += steg) ut.push(e)
  return ut
}

describe('isolinjer — samme svar som d3-contour, uten ett pass per nivå', () => {
  it.each([[40, 30, 1, 10], [97, 61, 7, 25], [64, 64, 42, 5]])(
    '%i × %i, frø %i, ekvidistanse %i', (dx, dy, fro, steg) => {
      const data = terreng(dx, dy, fro)
      const nivaaer = nivaaerFor(data, steg)
      const fasit = d3Contours().size([dx, dy]).thresholds(nivaaer)(data)
      expect(isolinjer(data, dx, dy, nivaaer)).toEqual(fasit)
    })

  it('store rutenett (oppslag i Map) gir samme svar', () => {
    const data = terreng(50, 40, 9)
    const nivaaer = nivaaerFor(data, 10)
    expect(isolinjer(data, 50, 40, nivaaer, { tettMaks: 0 })).toEqual(isolinjer(data, 50, 40, nivaaer))
  })

  it('platå nøyaktig på et nivå, og ujevne nivåer', () => {
    const dx = 20, dy = 20
    const data = new Float32Array(dx * dy).fill(100)
    for (let y = 5; y < 15; y++) for (let x = 5; x < 15; x++) data[y * dx + x] = 120
    data[10 * dx + 10] = 90
    const nivaaer = [95, 100, 107, 120, 121]
    const fasit = d3Contours().size([dx, dy]).thresholds(nivaaer)(data)
    expect(isolinjer(data, dx, dy, nivaaer)).toEqual(fasit)
  })
})

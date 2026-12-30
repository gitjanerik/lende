import { describe, it, expect } from 'vitest'
import { gmapsUrl } from './externalMapLinks.js'
import { wgs84ToUtm33 } from './utm.js'

describe('gmapsUrl', () => {
  it('punkt-lenke med 6 desimaler', () => {
    expect(gmapsUrl(59.9127, 10.7461)).toBe('https://www.google.com/maps?q=59.912700,10.746100')
  })
})

describe('wgs84ToUtm33', () => {
  it('sentralmeridianen (15°Ø) gir easting 500000', () => {
    const { e, n } = wgs84ToUtm33(60, 15)
    expect(e).toBeCloseTo(500000, 0)
    // Meridianbue-northing ved 60°N × k0 ≈ 6 651 411 m (kjent verdi).
    expect(n).toBeGreaterThan(6.64e6)
    expect(n).toBeLessThan(6.66e6)
  })
  it('Oslo ligger øst for sone 32-verdiene (sone 33 har lavere easting)', () => {
    const { e, n } = wgs84ToUtm33(59.9127, 10.7461)
    // Oslo i UTM 33: E ≈ 262 000, N ≈ 6 650 000.
    expect(e).toBeGreaterThan(200000)
    expect(e).toBeLessThan(320000)
    expect(n).toBeGreaterThan(6.6e6)
    expect(n).toBeLessThan(6.7e6)
  })
})

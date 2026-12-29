import { describe, it, expect } from 'vitest'
import { MASKE_STIL, pakkMaske } from './terrengMaske.js'

describe('pakkMaske', () => {
  const px = 8
  const bilde = (farge) => {
    const a = new Uint8ClampedArray(px * px * 4)
    for (let i = 0; i < px * px; i++) a.set([...farge(i % px, (i / px) | 0), 255], i * 4)
    return a
  }
  it('hvitt papir er verken vann, skog eller hus', () => {
    const m = pakkMaske(bilde(() => [255, 255, 255]), px, 10)
    expect(m.harVann).toBe(false)
    expect(m.harSkog).toBe(false)
    expect(Math.max(...m.data)).toBe(0)
  })
  it('en bro over vann er fortsatt vann', () => {
    const m = pakkMaske(bilde(() => [255, 0, 255]), px, 10)
    expect(m.harVann).toBe(true)
    expect(m.data[3]).toBe(0)
  })
  it('strekene i masken er meter, og kan ikke viske ut vannet', () => {
    expect(MASKE_STIL).toMatch(/stroke-width:7px!important;vector-effect:none!important/)
    expect(MASKE_STIL).toMatch(/mix-blend-mode:lighten/)
  })
  it('skiller vann fra skog og måler avstanden til land', () => {
    const m = pakkMaske(bilde((x) => (x < 5 ? [255, 0, 0] : [0, 255, 0])), px, 10)
    expect(m.harVann).toBe(true)
    expect(m.harSkog).toBe(true)
    const v = (x, y, k) => m.data[(y * px + x) * 4 + k]
    expect(v(1, 4, 0)).toBe(255)
    expect(v(6, 4, 0)).toBe(0)
    expect(v(6, 4, 2)).toBe(255)
    expect(v(1, 4, 1)).toBeGreaterThan(v(4, 4, 1))
  })
})

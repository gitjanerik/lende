import { describe, it, expect } from 'vitest'
import { kontrast, overBunn, relativLuminans } from './uiKontrast.js'
import { hexTilOklch, oklchTilHex } from './systemAksent.js'
import {
  lagPalett, hovedfargeCss, gyldigFarge, FLATER, TONET, KRAV_FLATE, KRAV_TEKST, HOVEDFARGER, STANDARD_FARGE,
} from './hovedfarge.js'

const PROVER = [...HOVEDFARGER.map((f) => f.hex), '#000000', '#ffffff', '#808080', '#ffff00', '#0000ff', '#ff0000', '#00ff00']
for (let h = 0; h < 360; h += 20) {
  for (const l of [0.15, 0.4, 0.6, 0.75, 0.92]) for (const c of [0.03, 0.12, 0.25]) PROVER.push(oklchTilHex(l, c, h))
}

describe('lagPalett', () => {
  it.each(['dark', 'light'])('holder WCAG 2.2 AA for enhver farge i %s', (tema) => {
    for (const hex of PROVER) {
      const { fyll, on, trinn } = lagPalett(hex, tema)
      expect(kontrast(fyll, on), `tekst på ${hex}`).toBeGreaterThanOrEqual(KRAV_TEKST)
      for (const bunn of FLATER[tema]) {
        expect(kontrast(fyll, bunn), `${hex} mot ${bunn}`).toBeGreaterThanOrEqual(KRAV_FLATE)
        for (const a of TONET) {
          for (const t of [50, 100, 200, 300, 400]) {
            expect(kontrast(trinn[t], overBunn(fyll, a, bunn)), `${hex} trinn ${t} på ${bunn}/${a}`)
              .toBeGreaterThanOrEqual(KRAV_TEKST)
          }
        }
      }
    }
  })

  it('lar en farge som holder, stå urørt', () => {
    for (const tema of ['dark', 'light']) expect(lagPalett('#2f6fe0', tema)).toMatchObject({ fyll: '#2f6fe0', justert: false })
  })

  it('flytter lysheten og beholder kuløren', () => {
    const lys = lagPalett('#ffb3c7', 'light')
    expect(lys.justert).toBe(true)
    expect(relativLuminans(lys.fyll)).toBeLessThan(relativLuminans('#ffb3c7'))
    expect(Math.abs(hexTilOklch(lys.fyll).h - hexTilOklch('#ffb3c7').h)).toBeLessThan(3)
    expect(relativLuminans(lagPalett('#101a60', 'dark').fyll)).toBeGreaterThan(relativLuminans('#101a60'))
  })
})

describe('hovedfargeCss', () => {
  it('er tomt for standardfargen, så style.css står alene', () => {
    expect(hovedfargeCss(STANDARD_FARGE)).toBe('')
    expect(hovedfargeCss('#2f6fe0')).toContain('--color-aksent-600:#2f6fe0')
  })
  it('slipper bare gjennom sekssifret hex', () => {
    expect(gyldigFarge('#2f6fe0')).toBe(true)
    for (const v of ['red', '#fff', '#2f6fe0;}', null]) expect(gyldigFarge(v)).toBe(false)
  })
})

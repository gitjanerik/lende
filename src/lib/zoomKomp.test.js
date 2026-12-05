import { describe, it, expect } from 'vitest'
import { strekZoomKomp, nullstillZoomKomp, STREK_KNEKK_PX_PER_M, STREK_VEKST } from './zoomKomp.js'

describe('strekZoomKomp', () => {
  it('rører ikke kartet under knekket', () => {
    for (const p of [0.01, 0.3, STREK_KNEKK_PX_PER_M]) expect(strekZoomKomp(p)).toBe(1)
    expect(strekZoomKomp(NaN)).toBe(1)
    expect(strekZoomKomp(undefined)).toBe(1)
  })
  it('er kontinuerlig i knekket og faller monotont', () => {
    expect(strekZoomKomp(STREK_KNEKK_PX_PER_M * 1.0001)).toBeCloseTo(1, 3)
    let forrige = 1
    for (let p = 1.2; p < 20; p *= 1.3) {
      const k = strekZoomKomp(p)
      expect(k).toBeLessThan(forrige)
      forrige = k
    }
  })
  it('streken på skjermen vokser fortsatt, men bare med VEKST-potensen', () => {
    const p = STREK_KNEKK_PX_PER_M * 4
    // skjermbredde ∝ pxPerM × faktor
    expect(p * strekZoomKomp(p)).toBeCloseTo(STREK_KNEKK_PX_PER_M * Math.pow(4, STREK_VEKST), 6)
    expect(8 * strekZoomKomp(8)).toBeGreaterThan(4 * strekZoomKomp(4))
  })
})

describe('nullstillZoomKomp', () => {
  const falsk = (vars) => ({ style: {
    getPropertyValue: (n) => vars[n] ?? '',
    setProperty: (n, v) => { vars[n] = v },
  } })
  it('setter streken tilbake til brukerens verdi', () => {
    const vars = { '--strek-bruker': '0.31', '--stroke-scale': '0.12' }
    nullstillZoomKomp(falsk(vars))
    expect(vars['--stroke-scale']).toBe('0.31')
  })
  it('lar et ark uten brukerverdi være', () => {
    const vars = { '--stroke-scale': '0.5' }
    nullstillZoomKomp(falsk(vars))
    expect(vars['--stroke-scale']).toBe('0.5')
    expect(() => nullstillZoomKomp(null)).not.toThrow()
  })
})

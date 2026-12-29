import { describe, it, expect } from 'vitest'
import {
  strekZoomKomp, nullstillZoomKomp, STREK_KNEKK_PX_PER_M, STREK_VEKST,
  tekstZoomKomp, arkSkriftSkala, TEKST_KNEKK_PX_PER_MM, TEKST_VEKST,
  TEKST_GULV_PX_PER_MM, TEKST_MAKS_LOFT,
} from './zoomKomp.js'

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

describe('tekstZoomKomp', () => {
  const MM = 96 / 25.4
  // px per bakke-meter der et ark med gitt bredde når knekket
  const knekk = (bredde) => TEKST_KNEKK_PX_PER_MM / (MM * arkSkriftSkala(bredde))

  it('løfter skriften til en lesbar størrelse i oversikten, med et tak', () => {
    const px = (p, b) => 5.8 * arkSkriftSkala(b) * MM * p * tekstZoomKomp(p, b)
    expect(px(0.09, 8000)).toBeCloseTo(5.8 * TEKST_GULV_PX_PER_MM, 5)
    expect(px(0.13, 3000)).toBeCloseTo(5.8 * TEKST_GULV_PX_PER_MM, 5)
    expect(tekstZoomKomp(0.001, 8000)).toBe(TEKST_MAKS_LOFT)
  })
  it('rører ikke skriften mellom gulvet og knekket', () => {
    for (const b of [2000, 8000, 16000]) {
      expect(tekstZoomKomp(knekk(b) * 0.8, b)).toBe(1)
      expect(tekstZoomKomp(knekk(b), b)).toBe(1)
    }
    expect(tekstZoomKomp(NaN, 4000)).toBe(1)
  })
  it('knekket følger arkets skriftskala: store ark når det tidligere', () => {
    expect(arkSkriftSkala(2000)).toBe(1)
    expect(arkSkriftSkala(8000)).toBe(2)
    expect(arkSkriftSkala(40000)).toBe(3)
    expect(arkSkriftSkala(undefined)).toBe(1)
    const p = knekk(4000) * 0.8
    expect(tekstZoomKomp(p, 4000)).toBe(1)
    expect(tekstZoomKomp(p, 8000)).toBeLessThan(1)
  })
  it('er kontinuerlig i knekket og faller monotont', () => {
    expect(tekstZoomKomp(knekk(4000) * 1.0001, 4000)).toBeCloseTo(1, 3)
    let forrige = 1
    for (let p = knekk(4000) * 1.2; p < 20; p *= 1.3) {
      const k = tekstZoomKomp(p, 4000)
      expect(k).toBeLessThan(forrige)
      forrige = k
    }
  })
  // Selve bestillingen: et stedsnavn (5,8 mm) blir aldri en plakat.
  it('et stedsnavn holder seg under 40 px helt inn til 10 px per meter', () => {
    for (const b of [4000, 8000, 16000]) {
      const p = 10
      const px = 5.8 * arkSkriftSkala(b) * MM * p * tekstZoomKomp(p, b)
      expect(px).toBeLessThan(40)
      // … og er ikke mindre enn i knekket: skriften krymper aldri av å zoome inn.
      expect(px).toBeGreaterThan(5.8 * TEKST_KNEKK_PX_PER_MM)
    }
  })
  it('skriften på skjermen vokser med VEKST-potensen over knekket', () => {
    const p0 = knekk(4000)
    const skjerm = (p) => p * tekstZoomKomp(p, 4000)
    expect(skjerm(p0 * 4) / skjerm(p0)).toBeCloseTo(Math.pow(4, TEKST_VEKST), 6)
  })
})

describe('nullstillZoomKomp', () => {
  const falsk = (vars, klasser = new Set()) => ({
    style: {
      getPropertyValue: (n) => vars[n] ?? '',
      setProperty: (n, v) => { vars[n] = v },
    },
    classList: { remove: (k) => klasser.delete(k) },
  })
  it('setter skriften tilbake til brukerens verdi og fjerner glorie-klassen', () => {
    const vars = { '--tekst-bruker': '1.25', '--label-scale': '0.2' }
    const klasser = new Set(['isom-map', 'navn-komp'])
    nullstillZoomKomp(falsk(vars, klasser))
    expect(vars['--label-scale']).toBe('1.25')
    expect(klasser.has('navn-komp')).toBe(false)
  })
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

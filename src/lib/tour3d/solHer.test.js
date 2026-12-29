import { describe, it, expect } from 'vitest'
import { solHer, solTekst, norskDogn, norskKlokke } from './solHer.js'
import { solTider, solOverKart } from './astronomi.js'

const N = 60
const dem = (h) => {
  const data = new Float32Array(N * N)
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) data[r * N + c] = h(c, r)
  return { data, cols: N, rows: N, noData: -9999, transform: { originX: 0, originY: 0, pixelWidth: 10, pixelHeight: 10 } }
}
const flatt = dem(() => 100)
const her = { x: 300, y: 300 }
const OSLO = { lat: 59.91, lon: 10.75 }
const TROMSO = { lat: 69.65, lon: 18.96 }
const dag = (iso) => new Date(`${iso}T11:00:00Z`)
const minutter = (a, b) => Math.abs(a - b) / 60_000

describe('norsk tid', () => {
  it('følger sommertida', () => {
    expect(norskKlokke(Date.UTC(2026, 6, 1, 10, 5))).toBe('12:05')
    expect(norskKlokke(Date.UTC(2026, 0, 1, 10, 5))).toBe('11:05')
  })
  it('døgnet er 23 timer når klokka stilles fram, og 25 når den stilles tilbake', () => {
    const timer = (iso) => { const [a, b] = norskDogn(dag(iso)); return (b - a) / 3_600_000 }
    expect(timer('2026-03-29')).toBe(23)
    expect(timer('2026-10-25')).toBe(25)
    expect(timer('2026-12-31')).toBe(24)
  })
  it('hører til den norske datoen, også rett over midnatt', () => {
    const [a] = norskDogn(new Date('2026-06-30T22:30:00Z'))
    expect(a).toBe(Date.UTC(2026, 5, 30, 22))
  })
})

describe('solHer', () => {
  it('flatt land gir soloppgang og solnedgang', () => {
    for (const iso of ['2026-02-10', '2026-06-21', '2026-09-30']) {
      const { tilstand, perioder } = solHer({ dem: flatt, ...her, ...OSLO, dato: dag(iso) })
      const t = solTider({ ...OSLO, dato: dag(iso) })
      expect(tilstand).toBe('sol')
      expect(perioder).toHaveLength(1)
      expect(minutter(perioder[0].fra, t.oppgang)).toBeLessThan(1)
      expect(minutter(perioder[0].til, t.nedgang)).toBeLessThan(1)
    }
  })
  it('en vegg i øst gjør at sola kommer senere', () => {
    const vegg = dem((c) => (c > 40 && c < 44 ? 250 : 100))
    const uten = solHer({ dem: flatt, ...her, ...OSLO, dato: dag('2026-04-20') }).perioder[0]
    const med = solHer({ dem: vegg, ...her, ...OSLO, dato: dag('2026-04-20') }).perioder[0]
    expect(minutter(med.fra, uten.fra)).toBeGreaterThan(120)
    expect(minutter(med.til, uten.til)).toBeLessThan(1)
  })
  it('en topp midt på dagen gir to perioder', () => {
    const taarn = dem((c, r) => (r > 36 && r < 42 && c > 26 && c < 34 ? 400 : 100))
    const svar = solHer({ dem: taarn, ...her, ...OSLO, dato: dag('2026-03-20') })
    expect(svar.perioder).toHaveLength(2)
    expect(solTekst(svar)).toMatch(/^Sol her fra \d\d:\d\d til \d\d:\d\d og \d\d:\d\d til \d\d:\d\d$/)
  })
  it('en dyp grop har ingen sol om vinteren', () => {
    const grop = dem((c, r) => (Math.hypot(c - 30, r - 30) > 6 ? 400 : 100))
    const svar = solHer({ dem: grop, ...her, ...OSLO, dato: dag('2026-12-21') })
    expect(svar).toEqual({ tilstand: 'ingen', perioder: [] })
    expect(solTekst(svar)).toMatch(/Ingen sol her i dag/)
  })
  it('kjenner midnattssol og mørketid', () => {
    const sommer = solHer({ dem: flatt, ...her, ...TROMSO, dato: dag('2026-06-21') })
    expect(sommer.tilstand).toBe('hele')
    expect(solTekst(sommer)).toBe('Sol her hele døgnet')
    const vinter = solHer({ dem: flatt, ...her, ...TROMSO, dato: dag('2026-12-21') })
    expect(vinter.tilstand).toBe('morketid')
    expect(solTekst(vinter)).toBe('Sola står ikke opp i dag')
  })
  it('gir ikke noe svar uten høydedata', () => {
    expect(solHer({ dem: null, ...her, ...OSLO })).toBeNull()
    expect(solHer({ dem: dem(() => -9999), ...her, ...OSLO })).toBeNull()
    expect(solTekst(null)).toBeNull()
  })
})

describe('solOverKart', () => {
  it('dreier azimuten til kartnord og løfter sola med lysbrytningen', () => {
    const dato = dag('2026-03-20')
    const rett = solOverKart({ ...TROMSO, dato })
    const dreid = solOverKart({ ...TROMSO, dato, nordavvik: -9 })
    expect(rett.azimut - dreid.azimut).toBeCloseTo(9)
    expect(dreid.hoyde).toBe(rett.hoyde)
    expect(rett.overkant).toBeGreaterThan(rett.hoyde)
  })
})

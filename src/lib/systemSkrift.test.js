import { describe, it, expect } from 'vitest'
import { systemSkalaFra, lesSystemSkala } from './systemSkrift.js'

describe('systemSkalaFra', () => {
  it('standardstørrelsene gir 1', () => {
    expect(systemSkalaFra({ medium: 16, env: 16, apple: 17 })).toBe(1)
  })
  it('hver kilde alene slår igjennom', () => {
    expect(systemSkalaFra({ medium: 24, env: 16 })).toBe(1.5)
    expect(systemSkalaFra({ medium: 16, env: 20.8 })).toBeCloseTo(1.3)
    expect(systemSkalaFra({ medium: 16, env: 16, apple: 34 })).toBe(2)
  })
  it('to kilder som speiler samme valg ganges ikke', () => {
    expect(systemSkalaFra({ medium: 24, env: 24 })).toBe(1.5)
  })
  it('mindre skrift enn standard, som Apples 13 px på Mac, gir 1', () => {
    expect(systemSkalaFra({ medium: 12, env: 16, apple: 13 })).toBe(1)
  })
  it('ingen målinger gir 1', () => {
    expect(systemSkalaFra({ medium: NaN })).toBe(1)
    expect(systemSkalaFra()).toBe(1)
    expect(lesSystemSkala(null)).toBe(1)
  })
})

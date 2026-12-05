import { describe, it, expect } from 'vitest'
import { fmtKm, fmtKmAv } from './tourFormat.js'

describe('fmtKmAv', () => {
  it('skriver gått og totalt i én streng, med enheten én gang', () => {
    expect(fmtKmAv(1700, 3400)).toBe('1,7/3,4 km')
    expect(fmtKmAv(0, 12400)).toBe('0,0/12,4 km')
  })

  it('følger fmtKm over 100 km', () => {
    expect(fmtKmAv(99_500, 120_400)).toBe(`99,5/${fmtKm(120_400)}`)
  })

  it('lar aldri gått overstige totalen — avrunding i motoren skal ikke gi «3,5/3,4»', () => {
    expect(fmtKmAv(3460, 3400)).toBe('3,4/3,4 km')
  })

  it('gir strek uten tall', () => {
    expect(fmtKmAv(NaN, 1000)).toBe('–')
    expect(fmtKmAv(100, undefined)).toBe('–')
  })
})

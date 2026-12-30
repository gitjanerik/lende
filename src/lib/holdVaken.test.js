import { describe, it, expect } from 'vitest'
import { klemMinutter, minutterIgjen, andelIgjen, ringDash, MAKS_MINUTTER } from './holdVaken.js'

describe('klemMinutter', () => {
  it('holder seg i [0, 60] og runder til hele minutter', () => {
    expect(klemMinutter(0)).toBe(0)
    expect(klemMinutter(-5)).toBe(0)
    expect(klemMinutter(12.4)).toBe(12)
    expect(klemMinutter(999)).toBe(MAKS_MINUTTER)
    expect(klemMinutter('20')).toBe(20)
    expect(klemMinutter(NaN)).toBe(0)
  })
})

describe('minutterIgjen', () => {
  it('runder OPP, så 0 først vises når tida faktisk er ute', () => {
    expect(minutterIgjen(60_000)).toBe(1)
    expect(minutterIgjen(1)).toBe(1)
    expect(minutterIgjen(0)).toBe(0)
    expect(minutterIgjen(-100)).toBe(0)
    expect(minutterIgjen(29 * 60_000 + 1)).toBe(30)
  })
})

describe('andelIgjen', () => {
  it('er 1 ved start, 0 ved slutt og klemmes utenfor', () => {
    expect(andelIgjen(600_000, 600_000)).toBe(1)
    expect(andelIgjen(300_000, 600_000)).toBe(0.5)
    expect(andelIgjen(-1, 600_000)).toBe(0)
    expect(andelIgjen(900_000, 600_000)).toBe(1)
    expect(andelIgjen(100, 0)).toBe(0)
  })
})

describe('ringDash', () => {
  it('tegner den delen av omkretsen som er igjen', () => {
    expect(ringDash(1, 100)).toBe('100 100')
    expect(ringDash(0.5, 100)).toBe('50 100')
    expect(ringDash(0, 100)).toBe('0 100')
  })

  it('klemmer ugyldige andeler', () => {
    expect(ringDash(1.4, 100)).toBe('100 100')
    expect(ringDash(-1, 100)).toBe('0 100')
    expect(ringDash(NaN, 100)).toBe('0 100')
  })
})

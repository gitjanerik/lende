import { describe, it, expect } from 'vitest'
import { lagTappVakt, TAPP_MAKS_PX, TAPP_MAKS_MS, DOBBEL_VENT_MS } from './rentTapp.js'

describe('lagTappVakt', () => {
  it('et kort trykk på stedet er rent', () => {
    const v = lagTappVakt()
    v.ned(100, 100, 0)
    expect(v.erRent(102, 101, 90)).toBe(true)
  })

  it('et klikk uten pointerdown foran er ikke et trykk', () => {
    expect(lagTappVakt().erRent(0, 0, 0)).toBe(false)
  })

  // En mus-panorering ender i `click` på samme element.
  it('et drag er ikke et trykk', () => {
    const v = lagTappVakt()
    v.ned(100, 100, 0)
    expect(v.erRent(100 + TAPP_MAKS_PX + 1, 100, 120)).toBe(false)
  })

  it('et langt hold er ikke et trykk', () => {
    const v = lagTappVakt()
    v.ned(100, 100, 0)
    expect(v.erRent(100, 100, TAPP_MAKS_MS + 1)).toBe(false)
  })

  it('det andre trykket i et dobbelttrykk er ikke rent', () => {
    const v = lagTappVakt()
    v.ned(100, 100, 0)
    expect(v.erRent(100, 100, 60)).toBe(true)     // første halvdel — vippen venter
    v.ned(104, 98, 180)
    expect(v.erRent(104, 98, 240)).toBe(false)
  })

  it('to trykk med god tid imellom er to rene trykk', () => {
    const v = lagTappVakt()
    v.ned(100, 100, 0)
    v.ned(100, 100, DOBBEL_VENT_MS + 200)
    expect(v.erRent(100, 100, DOBBEL_VENT_MS + 260)).toBe(true)
  })

  it('to raske trykk langt fra hverandre er ikke et dobbelttrykk', () => {
    const v = lagTappVakt()
    v.ned(20, 20, 0)
    v.ned(300, 400, 150)
    expect(v.erRent(300, 400, 200)).toBe(true)
  })
})

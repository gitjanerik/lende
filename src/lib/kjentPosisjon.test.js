import { afterEach, describe, expect, it, vi } from 'vitest'
import { kjentPosisjon, settAktivFix } from './kjentPosisjon.js'

function nettleser(state, svar) {
  const getCurrentPosition = vi.fn(svar)
  vi.stubGlobal('navigator', {
    geolocation: { getCurrentPosition },
    permissions: { query: async () => ({ state }) },
  })
  return getCurrentPosition
}
const treff = (ok) => ok({ coords: { latitude: 61.6, longitude: 8.3 } })

afterEach(() => { settAktivFix(null); vi.unstubAllGlobals() })

describe('kjentPosisjon', () => {
  it('henter posisjonen når tillatelsen alt er gitt', async () => {
    nettleser('granted', treff)
    expect(await kjentPosisjon()).toEqual({ lat: 61.6, lon: 8.3 })
  })

  it('spør aldri om tillatelse', async () => {
    for (const state of ['prompt', 'denied']) {
      const hent = nettleser(state, treff)
      expect(await kjentPosisjon()).toBe(null)
      expect(hent).not.toHaveBeenCalled()
    }
  })

  it('bruker GPS-en på kartet også når nettleseren ikke svarer på tillatelsen', async () => {
    vi.stubGlobal('navigator', { geolocation: {} })
    settAktivFix({ lat: 60, lon: 9 })
    expect(await kjentPosisjon()).toEqual({ lat: 60, lon: 9 })
    settAktivFix(null)
    expect(await kjentPosisjon()).toBe(null)
  })

  it('gir null når GPS-en feiler', async () => {
    nettleser('granted', (_ok, feil) => feil({ code: 2 }))
    expect(await kjentPosisjon()).toBe(null)
  })
})

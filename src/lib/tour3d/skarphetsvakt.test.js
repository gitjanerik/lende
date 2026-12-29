import { describe, it, expect, vi } from 'vitest'
import { lagSkarphetsvakt } from './skarphetsvakt.js'

const kjor = (vakt, ms, antall) => { for (let i = 0; i < antall; i++) vakt.bilde(ms) }

describe('skarphetsvakt', () => {
  it('rører ikke oppløsningen når bildene kommer jevnt', () => {
    const sett = vi.fn()
    kjor(lagSkarphetsvakt({ start: 2, sett }), 33, 200)
    expect(sett).not.toHaveBeenCalled()
  })

  it('lar ett hakk passere', () => {
    const sett = vi.fn()
    const vakt = lagSkarphetsvakt({ start: 2, sett })
    for (let i = 0; i < 40; i++) vakt.bilde(i % 8 === 0 ? 900 : 16)
    expect(sett).not.toHaveBeenCalled()
  })

  it('går trinnvis ned til gulvet og aldri under', () => {
    const sett = vi.fn()
    const vakt = lagSkarphetsvakt({ start: 2, sett })
    kjor(vakt, 180, 200)
    const trinn = sett.mock.calls.map(([v]) => v)
    expect(trinn.length).toBeGreaterThan(1)
    expect([...trinn].sort((a, b) => b - a)).toEqual(trinn)
    expect(trinn.at(-1)).toBe(0.55)
  })

  it('gir natta full skarphet selv om dagen måtte ned', () => {
    const sett = vi.fn()
    const vakt = lagSkarphetsvakt({ start: 1.5, sett })
    kjor(vakt, 180, 8)
    const dag = vakt.forhold
    vakt.settModus('natt')
    expect(sett).toHaveBeenLastCalledWith(1.5)
    vakt.settModus('dag')
    expect(sett).toHaveBeenLastCalledWith(dag)
  })
})

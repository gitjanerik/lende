import { describe, it, expect } from 'vitest'
import { LAGRET_FANER, startFane, nabofane, stedsmerkeRader, stjerneRader, erLagretFane } from './lagret.js'

describe('fanene', () => {
  it('står i samme rekkefølge som «Ta med i fila»', () => {
    expect(LAGRET_FANER.map((f) => f.id)).toEqual(['stier', 'steder', 'spor', 'stjerner'])
  })
  it('startFane tar den ønskede, ellers første med innhold, ellers stier', () => {
    expect(startFane({ stier: 0, steder: 2 }, 'stjerner')).toBe('stjerner')
    expect(startFane({ stier: 0, steder: 0, spor: 3 })).toBe('spor')
    expect(startFane({})).toBe('stier')
    expect(startFane({ steder: 1 }, 'tull')).toBe('steder')
  })
  it('piltastene går rundt', () => {
    expect(nabofane('stier', -1)).toBe('stjerner')
    expect(nabofane('stjerner', 1)).toBe('stier')
    expect(nabofane('steder', 1)).toBe('spor')
  })
  it('kjenner fanene', () => {
    expect(erLagretFane('steder')).toBe(true)
    expect(erLagretFane('merker')).toBe(false)
  })
})

describe('stedsmerkeRader', () => {
  const sted = { name: 'Vardåsen', x: 0, y: 0, distM: 300 }
  it('bruker eget navn først, så nærmeste stedsnavn', () => {
    const r = stedsmerkeRader([
      { id: 'a', x: 0, y: -300, label: 'Bålplass' },
      { id: 'b', x: 0, y: -300 },
    ], { naermeste: () => sted, hoydeVed: () => 349.6 })
    expect(r[0].navn).toBe('Bålplass')
    expect(r[0].under).toBe('350 moh · ved Vardåsen')
    expect(r[1].navn).toBe('Ved Vardåsen')
    expect(r[1].under).toBe('350 moh · 300 m nord for Vardåsen')
  })
  it('står merket på stedet, er tittelen stedsnavnet', () => {
    const r = stedsmerkeRader([{ id: 'a', x: 0, y: 0 }],
      { naermeste: () => ({ ...sted, distM: 20 }) })
    expect(r[0].navn).toBe('Vardåsen')
    expect(r[0].under).toBe('')
  })
  it('uten stedsnavn nummereres merkene', () => {
    const r = stedsmerkeRader([{ id: 'a', x: 1, y: 1 }, { id: 'b', x: 2, y: 2 }])
    expect(r.map((x) => x.navn)).toEqual(['Stedsmerke 1', 'Stedsmerke 2'])
  })
  it('hopper over merker uten posisjon', () => {
    expect(stedsmerkeRader([{ id: 'a' }, null])).toEqual([])
  })
})

describe('stjerneRader', () => {
  it('slår opp navn og posisjon, og merker det som mangler i kartet', () => {
    const r = stjerneRader(['k:1', 'f:2', 'k:1'],
      (n) => (n === 'k:1' ? { x: 5, y: 6, navn: 'Gammel tuft' } : null))
    expect(r).toHaveLength(2)
    expect(r[0]).toMatchObject({ navn: 'Gammel tuft', iKartet: true, x: 5, under: 'Kulturminne' })
    expect(r[1]).toMatchObject({ navn: 'Fredet kulturminne', iKartet: false, x: null })
  })
})

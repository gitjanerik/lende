import { describe, it, expect } from 'vitest'
import { lesMaaling, tellForeslatt, tellBygd, nullstillMaaling, maalingTekst, MAALING_NOKKEL } from './autoflisMaaling.js'

function lager() {
  const d = new Map()
  return { getItem: k => d.get(k) ?? null, setItem: (k, v) => d.set(k, v), removeItem: k => d.delete(k) }
}

describe('autoflisMaaling', () => {
  it('en foreslått flis telles én gang, også når regelen peker på den igjen', () => {
    const l = lager()
    tellForeslatt(['a', 'b'], l)
    const m = tellForeslatt(['b', 'c', 'c'], l)
    expect(m.foreslatt).toBe(3)
    expect(m.venter).toEqual(['a', 'b', 'c'])
  })

  it('en bygd flis er et treff bare når regelen pekte på den først', () => {
    const l = lager()
    tellForeslatt(['a', 'b'], l)
    const m = tellBygd(['b', 'x'], l)
    expect(m).toMatchObject({ foreslatt: 2, bygd: 2, treff: 1 })
    expect(m.venter).toEqual(['a'])
    // Flisa er bygd: pekes det på den igjen, er den et nytt forslag.
    expect(tellForeslatt(['b'], l).foreslatt).toBe(3)
  })

  it('tåler et tomt, ødelagt og manglende lager', () => {
    const l = lager()
    expect(lesMaaling(l)).toEqual({ foreslatt: 0, bygd: 0, treff: 0, venter: [] })
    l.setItem(MAALING_NOKKEL, '{rusk')
    expect(lesMaaling(l).bygd).toBe(0)
    expect(tellBygd(['a'], null).bygd).toBe(1)
  })

  it('nullstilling og tekst', () => {
    const l = lager()
    expect(maalingTekst(lesMaaling(l))).toBeNull()
    tellForeslatt(['a'], l)
    expect(maalingTekst(lesMaaling(l))).toBe('1 foreslått · 0 bygd · 0 treff')
    nullstillMaaling(l)
    expect(lesMaaling(l).foreslatt).toBe(0)
  })
})

import { describe, it, expect } from 'vitest'
import {
  TA_MED_STANDARD, normaliserTaMed, lesTaMed, lagreTaMed, valgteStier, stiErValgt,
  veksleStiValg, filtrerForPakke,
} from './taMed.js'

const stier = [
  { id: 'a', navn: 'A', synlig: true },
  { id: 'b', navn: 'B', synlig: false },
  { id: 'c', navn: 'C' },
]
const lager = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }
}

describe('taMed', () => {
  it('standardene: stier og stjerner på, stedsmerker og spor av', () => {
    expect(normaliserTaMed(null)).toEqual(TA_MED_STANDARD)
    expect(TA_MED_STANDARD).toMatchObject({ stier: true, stjerner: true, stedsmerker: false, spor: false })
  })

  it('lagres og leses per kart', () => {
    const l = lager()
    lagreTaMed('k1', { stedsmerker: true }, l)
    expect(lesTaMed('k1', l).stedsmerker).toBe(true)
    expect(lesTaMed('k2', l).stedsmerker).toBe(false)
  })

  it('uten egen liste er de synlige stiene valgt', () => {
    expect(valgteStier(stier, null).map((s) => s.id)).toEqual(['a', 'c'])
    expect(valgteStier(stier, { stier: false })).toEqual([])
  })

  it('første hake låser lista, så vis/skjul i kartet ikke flytter valget', () => {
    const v = veksleStiValg(stier, null, 'b')
    expect(v.stiIder).toEqual(['a', 'c', 'b'])
    const v2 = veksleStiValg(stier, v, 'a')
    expect(valgteStier(stier, v2).map((s) => s.id)).toEqual(['b', 'c'])
    expect(stiErValgt(stier[0], v2)).toBe(false)
  })

  it('pakka stripper det som ikke er valgt, og sier hva som er tatt med', () => {
    const kart = {
      svg: '<svg/>', stier, stjerneminner: ['k:1'],
      annotations: [{ isomCode: '999', x: 1, y: 2 }, { isomCode: '104', x: 3, y: 4 }],
      tracks: [{ id: 't' }], trackStyle: 'x',
    }
    const std = filtrerForPakke(kart, null)
    expect(std.kart.stier.map((s) => s.id)).toEqual(['a', 'c'])
    expect(std.kart.annotations).toBeUndefined()
    expect(std.kart.tracks).toBeUndefined()
    expect(std.kart.trackStyle).toBeUndefined()
    expect(std.kart.stjerneminner).toEqual(['k:1'])
    expect(std.medtatt).toEqual([])

    const alt = filtrerForPakke(kart, { stedsmerker: true, spor: true, stjerner: false })
    expect(alt.kart.annotations).toEqual([{ isomCode: '999', x: 1, y: 2 }])
    expect(alt.kart.tracks).toEqual([{ id: 't' }])
    expect(alt.kart.stjerneminner).toBeUndefined()
    expect(alt.medtatt).toEqual(['stedsmerker', 'spor'])
    expect(kart.annotations).toHaveLength(2)
  })
})

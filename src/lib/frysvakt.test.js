import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { tolkMerke, skriptLinje, DOD_ETTER_MS } from './frysvakt.js'

describe('tolkMerke', () => {
  const merke = (t) => JSON.stringify({ id: 'oslo', t })
  it('et gammelt merke er en død økt', () => {
    expect(tolkMerke(merke(0), DOD_ETTER_MS + 1)?.id).toBe('oslo')
  })
  it('et ferskt merke er en annen fane som lever', () => {
    expect(tolkMerke(merke(1000), 1000 + DOD_ETTER_MS)).toBe(null)
  })
  it('tåler tomt og ødelagt', () => {
    expect(tolkMerke(null, 1e6)).toBe(null)
    expect(tolkMerke('{', 1e6)).toBe(null)
  })
})

it('skriptLinje viser de tre tyngste funksjonene, tyngst først', () => {
  const s = (n, d) => ({ sourceFunctionName: n, sourceURL: 'https://x/y/a.js', sourceCharPosition: 7, duration: d })
  expect(skriptLinje([s('a', 1), s('b', 40), s('c', 30), s('d', 20)])).toBe('b@a.js:7 40ms, c@a.js:7 30ms, d@a.js:7 20ms')
  expect(skriptLinje()).toBe('')
})

describe('gjenopptak', () => {
  let data
  beforeEach(() => {
    vi.resetModules()
    data = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('åpner ikke kartet som låste forrige økt, og skriver det i loggen', async () => {
    data.set('lende-frys-merke', JSON.stringify({ id: 'oslo', navn: 'Oslo', steg: 'parser', t: Date.now() - 60_000 }))
    const f = await import('./frysvakt.js')
    expect(f.skalIkkeGjenopptas('annet')).toBe(false)
    expect(f.skalIkkeGjenopptas('oslo')).toBe(true)
    expect(f.forrigeFrys().navn).toBe('Oslo')
    expect(data.has('lende-frys-merke')).toBe(false)
    expect(data.get('lende-perflog')).toContain('parser')
  })

  it('åpner ikke et kart som aldri ble klart sist', async () => {
    data.set('lende-boot-pending', 'oslo')
    const f = await import('./frysvakt.js')
    expect(f.skalIkkeGjenopptas('oslo')).toBe(true)
    expect(data.has('lende-boot-pending')).toBe(false)
  })
})

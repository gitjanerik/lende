import { describe, it, expect, beforeEach } from 'vitest'
import { nextTick, ref } from 'vue'
import { VALG_NOKKEL, faneForSeksjon, nesteFane, synligeFaner, useValgFaner } from './useValgFaner.js'

const lager = new Map()
globalThis.localStorage = {
  getItem: k => lager.get(k) ?? null,
  setItem: (k, v) => { lager.set(k, String(v)) },
  removeItem: k => { lager.delete(k) },
}

describe('useValgFaner', () => {
  beforeEach(() => lager.clear())

  it('har tre faner i rada, og alle de seks gamle nøklene finnes fortsatt', () => {
    const v = useValgFaner({ egetKart: () => true, rulleflate: ref(null) })
    expect(v.valgFaner.value.map(f => f.label)).toEqual(['Vis', 'Stil', 'Del'])
    expect(v.appSeksjoner.value.map(s => s.key)).toEqual(['pref', 'om', 'utvikler'])
    for (const k of ['pref', 'lag', 'kartstil', 'om', 'eksport', 'utvikler']) {
      expect(faneForSeksjon(k)).toBeTruthy()
    }
    expect(faneForSeksjon('finnes-ikke')).toBe(null)
  })

  it('åpner på Vis, og på sist brukte fane siden', () => {
    const lag = () => useValgFaner({ egetKart: () => true, rulleflate: ref(null) })
    expect(lag().valgFane.value).toBe('vis')
    lager.set(VALG_NOKKEL, 'kartstil')
    expect(lag().valgFane.value).toBe('stil')
  })

  it('åpner aldri på Preferanser, heller ikke fra en gammel lagret verdi', () => {
    for (const k of ['pref', 'om', 'utvikler']) {
      lager.set(VALG_NOKKEL, k)
      expect(useValgFaner({ egetKart: () => true, rulleflate: ref(null) }).activeTab.value).toBe('lag')
    }
  })

  it('Tilbake fører til fanen man kom fra', async () => {
    const v = useValgFaner({ egetKart: () => true, rulleflate: ref(null) })
    globalThis.document ??= { getElementById: () => null }
    v.velgFane('del')
    await nextTick()
    v.apneAppen()
    await nextTick()
    expect(v.valgIAppen.value).toBe(true)
    expect(lager.get(VALG_NOKKEL)).toBe('eksport')
    v.tilKartet()
    expect(v.valgFane.value).toBe('del')
  })

  it('skjuler Utvikler på demokart, og går til Vis når den forsvinner', async () => {
    expect(synligeFaner(false).at(-1).seksjoner.map(s => s.key)).toEqual(['pref', 'om'])
    const eget = ref(true)
    const v = useValgFaner({ egetKart: () => eget.value, rulleflate: ref(null) })
    v.activeTab.value = 'utvikler'
    eget.value = false
    await nextTick()
    expect(v.activeTab.value).toBe('lag')
  })

  it('piltastene går rundt', () => {
    const k = ['kart', 'del', 'app']
    expect(nesteFane('ArrowRight', 'app', k)).toBe('kart')
    expect(nesteFane('ArrowLeft', 'kart', k)).toBe('app')
    expect(nesteFane('End', 'kart', k)).toBe('app')
    expect(nesteFane('a', 'kart', k)).toBe(null)
  })
})

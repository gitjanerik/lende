import { describe, it, expect } from 'vitest'
import { oppslagGjelder, hentNaalInfo, kildeNavn, flettSnl, kildeKreditt } from './stedsInfo.js'

describe('stedsInfo', () => {
  it('et oppslag gjelder nåla bare når det bærer navnet', () => {
    expect(oppslagGjelder('Sylling kirke', { title: 'Sylling kirke' })).toBe(true)
    expect(oppslagGjelder('Storevannet', { title: 'Storevann' })).toBe(true)
    expect(oppslagGjelder('Bua', { title: 'Tyrifjorden' })).toBe(false)
    expect(oppslagGjelder('Hjerkinn', { title: 'Dovrebanen', secondary: { title: 'Hjerkinn' } })).toBe(true)
    expect(oppslagGjelder('Bua', null)).toBe(false)
  })

  it('typer med egne kilder slås ikke opp', async () => {
    for (const type of ['kulturminne', 'vannstasjon', 'veipunkt', 'dyp']) {
      expect(await hentNaalInfo({ name: 'Noe', type, lat: 60, lon: 10 })).toBeNull()
    }
    expect(await hentNaalInfo({ name: '', type: 'sted', lat: 60, lon: 10 })).toBeNull()
  })

  it('kilden har et navn, og ukjent leses som Wikipedia', () => {
    expect(kildeNavn('snl')).toBe('Store norske leksikon')
    expect(kildeNavn(undefined)).toBe('Wikipedia')
  })

  it('Wikipedia har forrang, og SNL fyller bare inn der teksten mangler', () => {
    const wiki = { source: 'wikipedia', title: 'Isi', extract: 'Isi er et naturreservat.', url: 'w', distanceM: 40 }
    const snl = { source: 'snl', title: 'Isi naturreservat', extract: 'SNL-tekst.', url: 's', lisens: 'CC BY-SA 3.0' }
    expect(flettSnl(wiki, snl)).toBe(wiki)
    expect(flettSnl({ ...wiki, extract: '' }, snl)).toMatchObject({ source: 'snl', extract: 'SNL-tekst.', url: 's', distanceM: 40 })
    expect(flettSnl(null, snl)).toBe(snl)
    expect(flettSnl(wiki, null)).toBe(wiki)
    expect(flettSnl(null, null)).toBeNull()
  })

  it('bare gjengitt SNL-tekst krediteres', () => {
    expect(kildeKreditt({ source: 'snl', extract: 'x', lisens: 'CC BY-SA 3.0' })).toBe('Tekst: Store norske leksikon, CC BY-SA 3.0')
    expect(kildeKreditt({ source: 'wikipedia', extract: 'x' })).toBe('')
    expect(kildeKreditt(null)).toBe('')
  })
})

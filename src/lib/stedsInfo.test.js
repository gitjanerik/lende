import { describe, it, expect } from 'vitest'
import { oppslagGjelder, hentNaalInfo, kildeNavn, flettSnl } from './stedsInfo.js'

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

  it('et SNL-treff uten tekst sletter ikke Wikipedia-ingressen', () => {
    const wiki = { source: 'wikipedia', title: 'Isi', extract: 'Isi er et naturreservat.', url: 'w' }
    const tom = flettSnl(wiki, { source: 'snl', title: 'Isi naturreservat', extract: '', url: 's' })
    expect(tom).toMatchObject({ source: 'wikipedia', extract: 'Isi er et naturreservat.', url: 'w' })
    expect(tom.ekstra).toEqual({ source: 'snl', title: 'Isi naturreservat', url: 's' })
    const full = flettSnl(wiki, { source: 'snl', title: 'Isi', extract: 'SNL-tekst.', url: 's' })
    expect(full).toMatchObject({ source: 'snl', extract: 'SNL-tekst.', url: 's' })
    expect(full.ekstra).toBeUndefined()
    expect(flettSnl(null, { source: 'snl', url: 's' })).toEqual({ source: 'snl', url: 's' })
    expect(flettSnl(wiki, null)).toBe(wiki)
  })
})

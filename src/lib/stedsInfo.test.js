import { describe, it, expect } from 'vitest'
import { oppslagGjelder, hentNaalInfo, kildeNavn } from './stedsInfo.js'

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
})

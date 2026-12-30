import { describe, it, expect } from 'vitest'
import { collectRedListed } from './redListNo.js'

describe('collectRedListed', () => {
  const rich = {
    1001: { c: 'CR', s: 'Picus canus', n: 'gråspett', g: 'Fugler' },
    1002: { c: 'EN', s: 'Bombus distinguendus', n: 'kløverhumle', g: 'Vepser' },
    1003: { c: 'EN', s: 'Some lichen', g: 'Laver' }, // uten norsk navn
  }

  it('returnerer artsliste med navn og gruppe fra beriket bundel', () => {
    const res = collectRedListed([1001, 1002, 1003, 9999], rich)
    expect(res.count).toBe(3)
    expect(res.byCategory).toEqual({ CR: 1, EN: 2, VU: 0, NT: 0 })
    expect(res.species).toContainEqual({ key: 1001, category: 'CR', sci: 'Picus canus', vern: 'gråspett', group: 'Fugler' })
    expect(res.species.find((s) => s.key === 1003).vern).toBe('') // mangler norsk navn → tom
  })

  it('teller fra gammelt flatt format men gir tom artsliste (degradering)', () => {
    const flat = { 1001: 'CR', 1002: 'EN' }
    const res = collectRedListed([1001, 1002], flat)
    expect(res.count).toBe(2)
    expect(res.species).toEqual([])
  })

  it('robust mot tomt/ugyldig input', () => {
    const tomt = { count: 0, byCategory: { CR: 0, EN: 0, VU: 0, NT: 0 }, species: [] }
    expect(collectRedListed([], rich)).toEqual(tomt)
    expect(collectRedListed(null, rich)).toEqual(tomt)
    expect(collectRedListed([1001], null)).toEqual(tomt)
  })
})

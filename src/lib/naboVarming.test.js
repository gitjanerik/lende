import { describe, it, expect } from 'vitest'
import { velgVarmeRetninger, plukkVarmeFliser, alleVarmet, bboxNokkel } from './naboVarming.js'

const b = (i) => ({ minE: i * 1000, minN: 0, maxE: i * 1000 + 1000, maxN: 1000 })

describe('velgVarmeRetninger', () => {
  it('varmer kardinale kanter som står i bildet', () => {
    expect(velgVarmeRetninger({ naere: ['N', 'NE', 'E'] })).toEqual(['N', 'E'])
  })
  it('varmer ingenting i oversikt eller når tre kanter er i bildet', () => {
    expect(velgVarmeRetninger({ naere: ['N', 'E'], oversikt: true })).toEqual([])
    expect(velgVarmeRetninger({ naere: ['N', 'E', 'S'] })).toEqual([])
  })
  it('et håndtak man holder på vinner, også et hjørne og også i oversikt', () => {
    expect(velgVarmeRetninger({ naere: ['N'], hover: 'SW', oversikt: true })).toEqual(['SW'])
  })
  it('ingen kant i bildet gir ingenting', () => {
    expect(velgVarmeRetninger({ naere: [] })).toEqual([])
    expect(velgVarmeRetninger({ naere: ['NE'] })).toEqual([])
  })
})

describe('plukkVarmeFliser', () => {
  it('hopper over kjente og holder taket', () => {
    const kjent = new Set([bboxNokkel(b(1))])
    expect(plukkVarmeFliser([b(0), b(1), b(2), b(3)], kjent, 2)).toEqual([b(0), b(2)])
  })
  it('tar ikke samme flis to ganger (hjørne i både rad og kolonne)', () => {
    expect(plukkVarmeFliser([b(0), b(0), b(1)], new Set(), 4)).toEqual([b(0), b(1)])
  })
})

describe('alleVarmet', () => {
  it('krever hver flis, og en tom liste er ikke varmet', () => {
    const varmet = new Set([bboxNokkel(b(0))])
    expect(alleVarmet([b(0)], varmet)).toBe(true)
    expect(alleVarmet([b(0), b(1)], varmet)).toBe(false)
    expect(alleVarmet([], varmet)).toBe(false)
  })
})

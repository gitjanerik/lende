import { describe, it, expect } from 'vitest'
import { velgAutoBygg, AUTO_MAKS_FLISER, AUTO_MAKS_OKT } from './autoBygg.js'

const varmet = new Set(['a', 'b', 'c', 'd', 'e'])
const k = (dir, nokler, plass = true) => ({ dir, nokler, plass })
const inn = (o = {}) => ({ pa: true, rort: true, varmet, kandidater: [k('E', ['a', 'b'])], ...o })

describe('velgAutoBygg', () => {
  it('bygger retningen når flisene er varmet og det er plass', () => {
    expect(velgAutoBygg(inn())).toBe('E')
  })
  it('bygger ingenting med preferansen av', () => {
    expect(velgAutoBygg(inn({ pa: false }))).toBeNull()
  })
  it('bygger ingenting etter et avbrudd', () => {
    expect(velgAutoBygg(inn({ pause: true }))).toBeNull()
  })
  it('bygger ikke to ganger uten at kartet er flyttet imellom', () => {
    expect(velgAutoBygg(inn({ rort: false }))).toBeNull()
  })
  it('venter til hver flis i raden er varmet', () => {
    expect(velgAutoBygg(inn({ kandidater: [k('E', ['a', 'x'])] }))).toBeNull()
  })
  it('lar en lang rad stå til pila', () => {
    const lang = ['a', 'b', 'c', 'd', 'e']
    expect(lang.length).toBeGreaterThan(AUTO_MAKS_FLISER)
    expect(velgAutoBygg(inn({ kandidater: [k('E', lang)] }))).toBeNull()
  })
  it('bygger ikke uten plass i arket', () => {
    expect(velgAutoBygg(inn({ kandidater: [k('E', ['a'], false)] }))).toBeNull()
  })
  it('stopper på taket for økta', () => {
    expect(velgAutoBygg(inn({ bygdIOkta: AUTO_MAKS_OKT - 1 }))).toBeNull()
    expect(velgAutoBygg(inn({ bygdIOkta: AUTO_MAKS_OKT - 2 }))).toBe('E')
  })
  it('tar neste retning når den første ikke kan bygges', () => {
    expect(velgAutoBygg(inn({ kandidater: [k('N', ['x']), k('E', ['a'])] }))).toBe('E')
  })
  it('hopper over en retning uten noe å bygge', () => {
    expect(velgAutoBygg(inn({ kandidater: [k('N', [])] }))).toBeNull()
  })
})

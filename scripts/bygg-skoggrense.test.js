import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { finnGrense, jevnUt } from './bygg-skoggrense.mjs'
import { skoggrenseVed } from '../src/lib/skoghoydeFetcher.js'
import { wgs84ToUtm32 } from '../src/lib/utm.js'

describe('finnGrense', () => {
  it('er høyden der skogen slipper taket', () => {
    expect(finnGrense([90, 90, 80, 50, 5, 0], [100, 100, 100, 100, 100, 100])).toBe(200)
  })
  it('gir null uten snaufjell å måle mot, og uten skog', () => {
    expect(finnGrense([90, 90, 90], [100, 100, 100])).toBeNull()
    expect(finnGrense([0, 0, 0], [100, 100, 100])).toBeNull()
  })
})

describe('jevnUt', () => {
  it('fyller hull fra naboene', () => {
    const v = jevnUt([500, null, null, null], 4, 1)
    expect(v).toEqual([500, 500, 500, 500])
  })
})

describe('skoggrense.json', () => {
  const g = JSON.parse(readFileSync(new URL('../public/data/skoghoyde/skoggrense.json', import.meta.url), 'utf8'))
  const ved = (lat, lon) => { const u = wgs84ToUtm32(lat, lon); return skoggrenseVed(g, u.e, u.n) }
  it('synker mot nord og ut mot kysten', () => {
    const jotunheimen = ved(61.5, 8.4), bergen = ved(60.39, 5.4), saltfjellet = ved(66.6, 15.2), kirkenes = ved(69.6, 30)
    expect(jotunheimen).toBeGreaterThan(950)
    expect(bergen).toBeLessThan(jotunheimen - 300)
    expect(saltfjellet).toBeLessThan(jotunheimen - 300)
    expect(kirkenes).toBeLessThan(saltfjellet - 200)
  })
})

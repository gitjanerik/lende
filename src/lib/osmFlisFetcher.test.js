import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { gzipSync } from 'node:zlib'
import { hentOsmFraFliser, nullstillOsmManifest } from './osmFlisFetcher.js'
import { fetchOsm } from './osmKilde.js'
import { OSM_FLIS_VERSJON } from './osmFlis.js'

const BASE = 'https://flis.test/osm'
const bbox = { south: 59.81, north: 59.84, west: 10.41, east: 10.44 }   // én flis: 1196_104
const vei = { type: 'way', id: 1, geometry: [{ lat: 59.82, lon: 10.42 }, { lat: 59.83, lon: 10.43 }], tags: { highway: 'path' } }
const sjo = { type: 'relation', id: 9, members: [{ type: 'way', ref: 2, role: 'outer', geometry: [{ lat: 59.815, lon: 10.415 }, { lat: 59.9, lon: 10.415 }] }], tags: { natural: 'water' } }

function svar(status, kropp) {
  return new Response(kropp == null ? null : kropp, { status })
}

function settNett(filer) {
  const kall = []
  globalThis.fetch = vi.fn(async (url) => {
    kall.push(String(url))
    const sti = String(url).slice(BASE.length + 1).split('?')[0]
    if (!(sti in filer)) return svar(404)
    const f = filer[sti]
    if (f instanceof Error) throw f
    if (typeof f === 'number') return svar(f)
    return svar(200, sti.endsWith('.gz') ? gzipSync(JSON.stringify(f)) : JSON.stringify(f))
  })
  return kall
}

const manifest = { versjon: OSM_FLIS_VERSJON, osmTid: '2026-11-13T21:22:20Z' }
const ekte = globalThis.fetch

beforeEach(() => nullstillOsmManifest())
afterEach(() => { globalThis.fetch = ekte })

describe('hentOsmFraFliser', () => {
  it('leser flisa, løser opp delte elementer og nøkler URL-en på baken', async () => {
    const kall = settNett({
      'manifest.json': manifest,
      '1196_104.json.gz': { elements: [vei], delte: ['relation/9'] },
      'delt/relation_9.json.gz': sjo,
    })
    const ut = await hentOsmFraFliser(bbox, { base: BASE })
    expect(ut.elements.map(e => `${e.type}/${e.id}`)).toEqual(['way/1', 'relation/9'])
    expect(ut.meta).toMatchObject({ kilde: 'fliser', osmTid: manifest.osmTid })
    expect(kall.find(u => u.includes('1196_104'))).toContain('?t=2026-11-13T21%3A22%3A20Z')
  })

  it('to samtidige hentinger laster hver fil ned én gang', async () => {
    const kall = settNett({
      'manifest.json': manifest,
      '1196_104.json.gz': { elements: [vei], delte: ['relation/9'] },
      'delt/relation_9.json.gz': sjo,
    })
    const [a, b] = await Promise.all([
      hentOsmFraFliser(bbox, { base: BASE }),
      hentOsmFraFliser(bbox, { base: BASE }),
    ])
    expect(a.elements).toEqual(b.elements)
    expect(kall.filter(u => u.includes('1196_104'))).toHaveLength(1)
  })

  it('den som venter på en annens nedlasting kan avbryte uten å stoppe den', async () => {
    settNett({ 'manifest.json': manifest, '1196_104.json.gz': { elements: [vei] } })
    const stopp = new AbortController()
    const forste = hentOsmFraFliser(bbox, { base: BASE })
    const andre = hentOsmFraFliser(bbox, { base: BASE, signal: stopp.signal })
    stopp.abort()
    await expect(andre).rejects.toThrow()
    expect((await forste).elements).toHaveLength(1)
  })

  it('en flis som ikke finnes er tom, ikke en feil', async () => {
    settNett({ 'manifest.json': manifest })
    expect((await hentOsmFraFliser(bbox, { base: BASE })).elements).toEqual([])
  })

  it('kaster på en flis som feiler, en manglende delt fil og en ukjent versjon', async () => {
    settNett({ 'manifest.json': manifest, '1196_104.json.gz': 500 })
    await expect(hentOsmFraFliser(bbox, { base: BASE })).rejects.toThrow(/HTTP 500/)
    nullstillOsmManifest()
    settNett({ 'manifest.json': manifest, '1196_104.json.gz': { elements: [], delte: ['relation/9'] } })
    await expect(hentOsmFraFliser(bbox, { base: BASE })).rejects.toThrow(/relation\/9/)
    nullstillOsmManifest()
    settNett({ 'manifest.json': { ...manifest, versjon: 999 } })
    await expect(hentOsmFraFliser(bbox, { base: BASE })).rejects.toThrow(/v999/)
  })
})

describe('uten nett', () => {
  afterEach(() => { delete globalThis.caches })

  it('leser manifest og fliser fra cachen når nettet er borte', async () => {
    const lager = new Map()
    globalThis.caches = { open: async () => ({
      match: async (url) => lager.get(String(url))?.clone() ?? null,
      put: async (url, res) => { lager.set(String(url), res) },
      keys: async () => [...lager.keys()].map(url => ({ url })),
      delete: async (k) => lager.delete(k.url),
    }) }
    settNett({ 'manifest.json': manifest, '1196_104.json.gz': { elements: [vei] } })
    await hentOsmFraFliser(bbox, { base: BASE })
    nullstillOsmManifest()
    globalThis.fetch = vi.fn(async () => { throw new TypeError('Failed to fetch') })
    const ut = await hentOsmFraFliser(bbox, { base: BASE })
    expect(ut.elements).toHaveLength(1)
    expect(ut.meta.osmTid).toBe(manifest.osmTid)
  })

  it('kaster uten lagret manifest', async () => {
    globalThis.caches = { open: async () => ({ match: async () => null, put: async () => {} }) }
    globalThis.fetch = vi.fn(async () => { throw new TypeError('Failed to fetch') })
    await expect(hentOsmFraFliser(bbox, { base: BASE })).rejects.toThrow(/manifest/)
  })
})

describe('fetchOsm', () => {
  it('en egen `hent` bærer alle kallene, og det globale fetch røres ikke', async () => {
    const globalt = settNett({})
    const kall = []
    const flisHent = async (url, init) => {
      kall.push(String(url))
      const sti = String(url).slice(BASE.length + 1).split('?')[0]
      if (sti === 'manifest.json') return svar(200, JSON.stringify(manifest))
      return svar(200, gzipSync(JSON.stringify({ elements: [vei] })))
    }
    const ut = await fetchOsm(bbox, { flisBase: BASE, flisHent })
    expect(ut.meta.kilde).toBe('fliser')
    expect(ut.elements).toHaveLength(1)
    expect(kall).toHaveLength(2)
    expect(globalt).toHaveLength(0)
  })

  it('bare fliser kaster når flisene ikke kan leses', async () => {
    settNett({})
    await expect(fetchOsm(bbox, { kilde: 'fliser', flisBase: BASE })).rejects.toThrow(/manifest/)
  })
})

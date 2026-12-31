import { beforeEach, describe, expect, it } from 'vitest'
import { gzipSync } from 'node:zlib'
import { nullstillFlisNokler } from './n50FlisNokkel.js'
import { hentSkoghoyde, skoggrenseVed } from './skoghoydeFetcher.js'
import { RUTE_M, SIDE, kodeFlis } from './skoghoydePakke.js'

const GRENSE = { minE: 540000, minN: 6620000, ruteM: 20000, kol: 2, moh: [900, 1000, 1100, 1200] }
const flis = (verdi) => new Uint8Array(gzipSync(kodeFlis(new Uint8Array(SIDE * SIDE).fill(verdi))))
const kilde = (filer) => async (url) => {
  const v = filer[url.replace('x/', '')]
  if (!v) return { status: 404, bytes: null }
  return { status: 200, bytes: v instanceof Uint8Array ? v : new TextEncoder().encode(JSON.stringify(v)) }
}
const MANIFEST = { versjon: 1, fliser: ['540_6620', '560_6620'] }
const BOKS = { minE: 559000, minN: 6630000, maxE: 561000, maxN: 6632000 }

beforeEach(nullstillFlisNokler)

describe('hentSkoghoyde', () => {
  it('setter sammen fliser over en skjøt, med marg rundt kartet', async () => {
    const h = await hentSkoghoyde(BOKS, { basePath: 'x/', hentBytes: kilde({
      'manifest.json': MANIFEST, 'skoggrense.json': GRENSE, '540_6620.bin': flis(3), '560_6620.bin': flis(9),
    }) })
    expect(h.minE).toBeLessThan(BOKS.minE)
    expect(h.maxN).toBeGreaterThan(BOKS.maxN)
    expect(h.byte).toHaveLength(h.kol * h.rad)
    const skjote = (560000 - h.minE) / RUTE_M
    expect([...h.byte.subarray(skjote - 1, skjote + 1)]).toEqual([3, 9])
    expect(h.byte.includes(0)).toBe(false)
    expect(h.grense[0]).toBeGreaterThan(900)
  })

  it('svarer null uten manifest og utenfor det målte området', async () => {
    expect(await hentSkoghoyde(BOKS, { basePath: 'x/', hentBytes: kilde({}) })).toBeNull()
    expect(await hentSkoghoyde(BOKS, { basePath: 'x/', hentBytes: kilde({ 'manifest.json': { versjon: 1, fliser: [] } }) })).toBeNull()
  })

  it('feiler når en flis manifestet lover, mangler', async () => {
    await expect(hentSkoghoyde(BOKS, { basePath: 'x/', hentBytes: kilde({ 'manifest.json': MANIFEST }) })).rejects.toThrow(/540_6620/)
  })
})

describe('skoggrenseVed', () => {
  it('går jevnt mellom rutene og stopper i kanten', () => {
    expect(skoggrenseVed(GRENSE, 550000, 6630000)).toBe(900)
    expect(skoggrenseVed(GRENSE, 560000, 6640000)).toBe(1050)
    expect(skoggrenseVed(GRENSE, -1e6, 9e6)).toBe(1100)
  })
})

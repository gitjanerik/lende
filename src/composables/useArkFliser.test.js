import { describe, it, expect } from 'vitest'
import { flisVersjon } from './useArkFliser.js'

describe('flisVersjon', () => {
  const rekt = { x: 4000, y: 0, w: 4000, h: 4000 }

  it('er lik for meta-raden og den fulle posten av samme flis', () => {
    const post = { svg: 'x'.repeat(1200), dem: { buffer: new ArrayBuffer(300) }, utenOsm: true }
    const meta = { sizeBytes: 1500, utenOsm: true }
    expect(flisVersjon(post, rekt)).toBe(flisVersjon(meta, rekt))
  })

  it('endres når OSM-arket erstatter N50-arket på samme plass', () => {
    const n50 = { sizeBytes: 1500, utenOsm: true }
    expect(flisVersjon({ sizeBytes: 1500 }, rekt)).not.toBe(flisVersjon(n50, rekt))
    expect(flisVersjon({ sizeBytes: 2100, utenOsm: true }, rekt)).not.toBe(flisVersjon(n50, rekt))
  })

  it('endres når flisa flytter seg', () => {
    const e = { sizeBytes: 1500 }
    expect(flisVersjon(e, { ...rekt, x: 0 })).not.toBe(flisVersjon(e, rekt))
  })
})

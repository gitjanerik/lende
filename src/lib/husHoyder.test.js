import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./demFetcher.js', () => ({ fetchWCSDtm: vi.fn() }))
vi.mock('./protectedAreaCache.js', () => ({
  cacheGet: vi.fn(async () => null), cacheSet: vi.fn(), TTL: { husHoyder: 1 },
}))
const { fetchWCSDtm } = await import('./demFetcher.js')
const { cacheGet, cacheSet } = await import('./protectedAreaCache.js')
const { hentTak, maalTak, ruterForHus } = await import('./husHoyder.js')

const firkant = (x, y, l, b) => [[x, y], [x + l, y], [x + l, y + b], [x, y + b]]
const meta = { minE: 600500, minN: 6640000, heightM: 1000 }

describe('taket på ett bygg', () => {
  it('ett flatt tak gir én høyde og ikke tårn', () => {
    expect(maalTak(firkant(0, 0, 40, 30), () => 25)).toEqual({ topp: 25, tarn: [] })
  })
  it('et høyhus på en sokkel skilles fra sokkelen', () => {
    const { topp, tarn } = maalTak(firkant(0, 0, 100, 80), (x, y) => (x > 60 && x < 90 && y > 20 && y < 50 ? 110 : 20))
    expect(topp).toBe(20)
    expect(tarn).toHaveLength(1)
    expect(tarn[0].topp).toBe(110)
    for (const [x, y] of tarn[0].ring) {
      expect(Math.min(Math.abs(x - 60), Math.abs(x - 90))).toBeLessThan(5)
      expect(Math.min(Math.abs(y - 20), Math.abs(y - 50))).toBeLessThan(5)
    }
  })
  it('to tårn på samme bygg blir to, og en pipe blir ingen', () => {
    expect(maalTak(firkant(0, 0, 120, 40), (x) => (x < 25 || x > 95 ? 90 : 20)).tarn).toHaveLength(2)
    expect(maalTak(firkant(0, 0, 100, 40), (x, y) => (x < 6 && y < 6 ? 90 : 20)).tarn).toHaveLength(0)
  })
  it('uten målinger er svaret null', () => {
    expect(maalTak(firkant(0, 0, 40, 30), () => NaN)).toBeNull()
  })
})

describe('hentingen', () => {
  beforeEach(() => { vi.clearAllMocks() })
  it('bare rutene det står hus i, de med mest bygg først', () => {
    const hus = [firkant(700, 100, 10, 10), firkant(100, 100, 10, 10), firkant(720, 100, 10, 10)]
    expect(ruterForHus(hus, meta)).toEqual([[601, 6640], [600, 6640]])
    expect(ruterForHus(hus, meta, 1)).toEqual([[601, 6640]])
  })
  it('leser rett piksel, nord øverst, og husker ruta', async () => {
    const data = new Float32Array(200 * 200).fill(10)
    for (let r = 20; r < 30; r++) for (let k = 40; k < 50; k++) data[r * 200 + k] = 87.3
    fetchWCSDtm.mockResolvedValue({ data })
    const her = firkant(700, 100, 50, 50)
    const der = firkant(700, 850, 50, 50)
    const tak = await hentTak([her, der], meta)
    expect(tak.get(her).topp).toBeCloseTo(87.3)
    expect(tak.get(der).topp).toBeCloseTo(10)
    expect(fetchWCSDtm).toHaveBeenCalledTimes(1)
    expect(cacheSet).toHaveBeenCalledTimes(1)
  })
  it('en lagret rute hentes ikke på nytt, og en som feiler, gir hus uten måling', async () => {
    const hus = firkant(700, 100, 50, 50)
    cacheGet.mockResolvedValueOnce(new Uint16Array(200 * 200).fill(300))
    expect((await hentTak([hus], meta)).get(hus).topp).toBe(30)
    expect(fetchWCSDtm).not.toHaveBeenCalled()
    fetchWCSDtm.mockRejectedValue(new Error('uten nett'))
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect((await hentTak([hus], meta)).size).toBe(0)
  })
})

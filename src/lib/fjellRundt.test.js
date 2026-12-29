import { describe, it, expect, vi, beforeEach } from 'vitest'

const hentDem = vi.fn()
vi.mock('./demTileCache.js', async (ekte) => ({ ...(await ekte()), fetchDEMWithCache: (...a) => hentDem(...a) }))
const { hentFjellRundt, rundtBbox, harHull, RUNDT_M, RUNDT_RES_M } = await import('./fjellRundt.js')

const flate = (cols, rows, h) => ({
  data: Float32Array.from({ length: cols * rows }, (_, i) => h(i % cols, Math.floor(i / cols))),
  cols, rows, noData: -9999, transform: { pixelWidth: 100, pixelHeight: 100 },
})
let nr = 0
const nyttArk = () => ({ minE: 490_037 + 1000 * nr++, minN: 6_818_012, widthM: 3000, heightM: 2000 })
const svar = (bbox) => flate((bbox.maxE - bbox.minE) / 100, (bbox.maxN - bbox.minN) / 100, () => 500)

beforeEach(() => {
  hentDem.mockReset()
  hentDem.mockImplementation(async (bbox) => svar(bbox))
  vi.stubGlobal('navigator', { onLine: true })
})

describe('hentFjellRundt', () => {
  it('dekker arket pluss rekkevidden til alle kanter, i arkets meter', async () => {
    const m = nyttArk()
    const r = await hentFjellRundt(m)
    expect(r.x0).toBeLessThanOrEqual(-RUNDT_M)
    expect(r.y0).toBeLessThanOrEqual(-RUNDT_M)
    expect(r.x0 + r.cols * r.res).toBeGreaterThanOrEqual(m.widthM + RUNDT_M)
    expect(r.y0 + r.rows * r.res).toBeGreaterThanOrEqual(m.heightM + RUNDT_M)
    expect(rundtBbox(m).minE % RUNDT_RES_M).toBe(0)
    expect(r.hull).toBe(false)
  })
  it('henter én gang per ark, også når to spør samtidig', async () => {
    const m = nyttArk()
    const [a, b] = await Promise.all([hentFjellRundt(m), hentFjellRundt({ ...m })])
    expect(a).toBe(b)
    expect(hentDem).toHaveBeenCalledTimes(1)
  })
  it('uten nett spørres bare cachen, og et nei huskes ikke', async () => {
    vi.stubGlobal('navigator', { onLine: false })
    hentDem.mockResolvedValueOnce(null)
    const m = nyttArk()
    expect(await hentFjellRundt(m)).toBeNull()
    expect(hentDem.mock.calls[0][1].bareCache).toBe(true)
    expect(await hentFjellRundt(m)).not.toBeNull()
  })
  it('en feil blir null, ikke et kast', async () => {
    hentDem.mockRejectedValueOnce(new Error('nede'))
    expect(await hentFjellRundt(nyttArk())).toBeNull()
  })
})

describe('harHull', () => {
  it('ser en grense der fjellet stuper i null', () => {
    expect(harHull(flate(200, 200, (c) => (c < 100 ? 800 : 0)))).toBe(true)
  })
  it('lar kysten være i fred', () => {
    expect(harHull(flate(200, 200, (c) => Math.max(0, (100 - c) * 60)))).toBe(false)
  })
})

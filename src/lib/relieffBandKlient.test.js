import { describe, it, expect } from 'vitest'
import { relieffJobbInfo, byggRelieffBaand, graaKanal } from './relieffBandKlient.js'
import { buildReliefBands } from './reliefBands.js'
import { relieffLoggHale } from './perfLog.js'

function shade(cols, rows) {
  const rgba = new Uint8ClampedArray(cols * rows * 4)
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const v = Math.round(127 + 120 * Math.sin(c / 7) * Math.cos(r / 5))
    const o = (r * cols + c) * 4
    rgba[o] = rgba[o + 1] = rgba[o + 2] = v
    rgba[o + 3] = 255
  }
  return { rgba, cols, rows, widthM: cols * 10, heightM: rows * 10 }
}

describe('relieffBandKlient (v9.0.28)', () => {
  const sh = shade(96, 80)
  const opts = { bands: 5, blend: 'multiply', widthM: sh.widthM, heightM: sh.heightM }

  it('grå kanal gir samme bånd som rgba', () => {
    const gra = graaKanal(sh)
    expect(gra).toHaveLength(96 * 80)
    expect(buildReliefBands({ gra, cols: sh.cols, rows: sh.rows }, opts)).toEqual(buildReliefBands(sh, opts))
  })

  it('uten Worker regnes båndene på tråden og gir samme svar', async () => {
    expect(await byggRelieffBaand(sh, opts)).toEqual(buildReliefBands(sh, opts))
  })

  it('svaret bærer hvor det ble regnet, til perf-loggen', async () => {
    const bands = await byggRelieffBaand(sh, opts)
    expect(relieffJobbInfo(bands)).toMatchObject({ sted: 'hovedtråd' })
    expect(relieffLoggHale(relieffJobbInfo(bands), 50)).toMatch(/^ \(hovedtråd \d+ ms\)$/)
    expect(relieffLoggHale({ sted: 'worker', ms: 900 }, 960)).toBe(' (worker 900 ms, hovedtråd 60 ms)')
    expect(relieffLoggHale(null, 10)).toBe('')
  })
})

import { describe, it, expect } from 'vitest'
import { pakkHus, lesHus } from './husData.js'
import { ringArea } from './buildingMass.js'
import { buildSvg } from './mapBuilder.js'

const ark = { widthM: 1000, heightM: 1000 }
const boks = (x, y, l, b, grader = 0) => {
  const c = Math.cos((grader * Math.PI) / 180), s = Math.sin((grader * Math.PI) / 180)
  const p = [[-l, -b], [l, -b], [l, b], [-l, b]].map(([u, v]) => [x + (u * c - v * s) / 2, y + (u * s + v * c) / 2])
  return [...p, p[0]]
}

describe('pakkHus / lesHus', () => {
  it('et lite hus kommer tilbake på samme sted, med samme areal og retning', () => {
    const [h] = lesHus(pakkHus([boks(300, 400, 14, 8, 30)], ark))
    expect(h).toHaveLength(4)
    expect(ringArea([...h, h[0]])).toBeCloseTo(112, 5)
    expect(h.reduce((s, p) => s + p[0], 0) / 4).toBeCloseTo(300, 5)
    expect(h.reduce((s, p) => s + p[1], 0) / 4).toBeCloseTo(400, 5)
    expect(Math.atan2(h[1][1] - h[0][1], h[1][0] - h[0][0]) * 180 / Math.PI).toBeCloseTo(30, 5)
  })

  it('et vinkelbygg får sitt eget areal, ikke boksens', () => {
    const l = [[0, 0], [20, 0], [20, 8], [8, 8], [8, 20], [0, 20], [0, 0]].map(([x, y]) => [x + 100, y + 100])
    const [h] = lesHus(pakkHus([l], ark))
    expect(Math.abs(ringArea([...h, h[0]]) - 256)).toBeLessThan(20)
  })

  it('store bygg beholder omrisset', () => {
    const l = [[0, 0], [60, 0], [60, 20], [20, 20], [20, 60], [0, 60], [0, 0]].map(([x, y]) => [x + 100, y + 100])
    const [h] = lesHus(pakkHus([l], ark))
    expect(h).toHaveLength(6)
  })

  it('et hus på flisekanten hører til én flis, og boder under 12 m² er ute', () => {
    expect(pakkHus([boks(1000, 500, 14, 8)], ark)).toBe('')
    expect(pakkHus([boks(0, 500, 14, 8)], ark)).not.toBe('')
    expect(pakkHus([boks(500, 500, 3, 3)], ark)).toBe('')
  })

  it('naboflisas hus flyttes til flisas plass, og rusk hoppes over', () => {
    const [h] = lesHus('10 10 8 6 0', { dx: 1000 })
    expect(h[0][0]).toBeCloseTo(1006)
    expect(lesHus('')).toEqual([])
    expect(lesHus(null)).toEqual([])
    expect(lesHus('1 2;a b c d e;1 2 3 4 5 6 7')).toEqual([])
  })
})

describe('bygd kart', () => {
  it('hvert hus i en tett klynge ligger på bymassen, også bygg med gårdsrom', () => {
    const LAT = 59.839, LON = 10.08
    const mLon = 111320 * Math.cos((LAT * Math.PI) / 180)
    const geo = (r) => r.map(([x, y]) => ({ lat: LAT - y / 111320, lon: LON + x / mLon }))
    const hus = Array.from({ length: 6 }, (_, i) => ({
      type: 'way', id: i + 1, tags: { building: 'house' }, geometry: geo(boks(i * 20, 0, 12, 9)),
    }))
    const gaard = {
      type: 'relation', id: 50, tags: { type: 'multipolygon', building: 'yes' },
      members: [{ type: 'way', role: 'outer', geometry: geo(boks(40, 60, 40, 30)) }],
    }
    const { svg } = buildSvg([...hus, gaard], { south: 59.83, west: 10.055, north: 59.848, east: 10.11 }, {})
    const data = svg.match(/data-iso="522" data-hus="([^"]+)"/)?.[1]
    expect(lesHus(data)).toHaveLength(7)
  })
})

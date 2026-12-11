import { describe, it, expect } from 'vitest'
import { sjoFraKystlinje } from './kystlinjeSjo.js'

const areal = (mp) => mp.reduce((s, poly) => s + poly.reduce((a, ring, i) => {
  let r = 0
  for (let j = 0; j < ring.length - 1; j++) r += ring[j][0] * ring[j + 1][1] - ring[j + 1][0] * ring[j][1]
  return a + (i === 0 ? 1 : -1) * Math.abs(r) / 2
}, 0), 0)

describe('sjoFraKystlinje', () => {
  it('kyst vest→øst har land i nord og sjø i sør', () => {
    const sjo = sjoFraKystlinje([[[-10, 40], [110, 40]]], 100, 100)
    expect(areal(sjo)).toBeCloseTo(6000, 3)
  })

  it('snudd retning snur sjøen', () => {
    const sjo = sjoFraKystlinje([[[110, 40], [-10, 40]]], 100, 100)
    expect(areal(sjo)).toBeCloseTo(4000, 3)
  })

  it('syr ways som møtes inne i kartet', () => {
    const sjo = sjoFraKystlinje([[[50, 40], [110, 40]], [[-10, 40], [50, 40]]], 100, 100)
    expect(areal(sjo)).toBeCloseTo(6000, 3)
  })

  it('fjord: to kyster gir ett sjøbelte imellom', () => {
    // Nordkysten går østover (land i nord), sørkysten vestover (land i sør).
    const sjo = sjoFraKystlinje([[[-10, 30], [110, 30]], [[110, 70], [-10, 70]]], 100, 100)
    expect(areal(sjo)).toBeCloseTo(4000, 3)
  })

  it('øy blir hull, og bare øyer gir sjø over hele arket', () => {
    // Mot klokka på skjermen = land til venstre = øy.
    const oy = [[20, 20], [20, 40], [40, 40], [40, 20], [20, 20]]
    expect(areal(sjoFraKystlinje([oy], 100, 100))).toBeCloseTo(10000 - 400, 3)
    const medKyst = sjoFraKystlinje([[[-10, 10], [110, 10]], oy], 100, 100)
    expect(areal(medKyst)).toBeCloseTo(9000 - 400, 3)
  })

  it('hjørne: kyst inn fra nord og ut i øst', () => {
    // Går sørover fra toppen, så østover: land til venstre = nordøst-hjørnet.
    const sjo = sjoFraKystlinje([[[60, -10], [60, 30], [110, 30]]], 100, 100)
    expect(areal(sjo)).toBeCloseTo(10000 - 40 * 30, 3)
  })

  it('løs ende inne i kartet gir null, det samme gjør ingen kystlinje', () => {
    expect(sjoFraKystlinje([[[-10, 40], [50, 40]]], 100, 100)).toBeNull()
    expect(sjoFraKystlinje([], 100, 100)).toBeNull()
  })
})

describe('buildSvg uten brukbart DEM', () => {
  it('tegner sjøen fra kystlinja når DEM-et er syntetisk', async () => {
    const { buildSvg } = await import('./mapBuilder.js')
    const bbox = { south: 59.70, west: 10.20, north: 59.74, east: 10.28 }
    // Kyst vest→øst midt i arket: land i nord, sjø i sør.
    const kyst = {
      type: 'way', id: 1, tags: { natural: 'coastline' },
      geometry: [{ lat: 59.72, lon: 10.10 }, { lat: 59.72, lon: 10.40 }],
    }
    const dem = { source: 'synthetic (generic)' }
    const med = buildSvg([kyst], bbox, { dem })
    expect(med.svg).toContain('data-src="dem-sea"')
    expect(med.meta.sjoKilde).toBe('kystlinje')
    // Innlands-gaten sa nei: ingen sjø, selv med kystlinje i dataene.
    const uten = buildSvg([kyst], bbox, { dem, coastal: false })
    expect(uten.svg).not.toContain('data-src="dem-sea"')
  })
})

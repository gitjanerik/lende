import { describe, it, expect, vi } from 'vitest'
import { ref } from 'vue'
import { kodStrek, lesStrek, strekParams, lesStrekQuery } from './turStrekLink.js'
import { svgToWgs84, wgs84ToSvg } from './utm.js'
import { useKartDeling } from '../composables/useKartDeling.js'

const META = { minE: 550000, minN: 6634000, widthM: 4000, heightM: 4000, equidistance: 10, bbox: { south: 59.84, north: 59.88, west: 9.9, east: 9.97 } }
const tilWgs = (x, y) => svgToWgs84(x, y, META)
const ring = (n) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (i / n) * 2 * Math.PI
  return [2000 + 1500 * Math.cos(a) + 40 * Math.sin(37 * a), 2000 + 1500 * Math.sin(a)]
})

describe('kodStrek/lesStrek', () => {
  it('tar vare på punktene, også negative og identiske', () => {
    const p = [{ lat: 59.86301, lon: 9.97645 }, { lat: 59.8619, lon: 9.976 }, { lat: 59.8619, lon: 9.976 }, { lat: -10.5, lon: -179.99999 }]
    expect(lesStrek(kodStrek(p))).toEqual(p)
  })

  it('avviser avkuttet og ugyldig tekst', () => {
    const k = kodStrek([{ lat: 59.86301, lon: 9.97645 }, { lat: 59.9, lon: 9.9 }])
    for (const t of [undefined, '', 'AB', `${k}!`, k.slice(0, -1), '_'.repeat(50)]) expect(lesStrek(t)).toBeNull()
  })
})

describe('strekParams', () => {
  it('holder lenken kort uten å flytte streken', () => {
    const sti = { navn: 'Lang tur', coordinates: ring(20_000) }
    const p = strekParams(sti, tilWgs, 'Kartet')
    expect(p.stl.length).toBeLessThan(2500)
    expect(p.stl).toMatch(/^[\w-]+$/)
    const tur = lesStrekQuery(p)
    expect(tur).toMatchObject({ navn: 'Kartet', linjer: [{ navn: 'Lang tur' }] })
    expect(tur.linjer[0].points.length).toBeLessThanOrEqual(250)
    for (const [lon, lat] of tur.linjer[0].points) {
      const q = wgs84ToSvg(lat, lon, META)
      expect(Math.min(...sti.coordinates.map(([x, y]) => Math.hypot(x - q.x, y - q.y)))).toBeLessThan(2)
    }
  })
})

describe('onShareRoundTrip', () => {
  it('deler en importert rundtur uten vendepunkter', async () => {
    const share = vi.fn(async () => {})
    vi.stubGlobal('navigator', { share })
    vi.stubGlobal('window', { location: { origin: 'https://x.no' } })
    try {
      const sti = {
        isLoop: ref(true), start: ref({ svgX: 3500, svgY: 2000 }), destination: ref({ svgX: 3500, svgY: 2000 }),
        via: ref([]), selectedRouteIdx: ref(0),
      }
      const { onShareRoundTrip } = useKartDeling({
        meta: ref(META), mapTitle: ref('Kartet'), kartId: () => 'k1', erInnebygd: () => false,
        highlightedFeature: ref(null), contextMenuInfo: ref(null), closeContextMenu() {}, sti,
        fulgtSti: () => ({ navn: 'Runden', coordinates: ring(40) }),
      })
      onShareRoundTrip()
      expect(share).toHaveBeenCalledOnce()
      const q = Object.fromEntries(new URL(share.mock.calls[0][0].url).searchParams)
      expect(lesStrekQuery(q).linjer[0].points).toHaveLength(41)
      expect(q.km).toBe('4')
    } finally { vi.unstubAllGlobals() }
  })
})

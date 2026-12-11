import { describe, it, expect } from 'vitest'
import {
  classifyBuildings, multiPolyToPath, simplifyUrbanMass, ringArea,
  URBAN_MASS_SIMPLIFY_M, URBAN_MASS_MIN_AREA_M2, rektangelUnion,
} from './buildingMass.js'
import polygonClipping from 'polygon-clipping'

// Lukket ring (første punkt == siste), slik polygon-clipping leverer dem.
const rect = (x0, y0, x1, y1) => [
  [x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0],
]

describe('ringArea', () => {
  it('regner areal uavhengig av omløpsretning', () => {
    expect(ringArea(rect(0, 0, 10, 20))).toBe(200)
    expect(ringArea([...rect(0, 0, 10, 20)].reverse())).toBe(200)
  })
  it('er 0 for degenererte ringer', () => {
    expect(ringArea([])).toBe(0)
    expect(ringArea([[0, 0], [1, 1]])).toBe(0)
    expect(ringArea(null)).toBe(0)
  })
})

describe('simplifyUrbanMass', () => {
  it('kollapser en akse-justert trappelinje', () => {
    // Dette ER formen unionen av buffer-de bygnings-bbox-er produserer: en
    // diagonal «trapp» med små trinn. Ved 1:10 000 er 2 m = 0,2 mm, altså en
    // rett strek — punktene er ren kostnad. (Målt i Oslo: 126 151 punkter i én
    // path, 1 646 KB = 31,9 % av hele SVG-en.)
    const trapp = []
    for (let i = 0; i <= 100; i++) { trapp.push([i * 2, i * 2], [i * 2 + 2, i * 2]) }
    trapp.push([202, 400], [0, 400], [0, 0])
    const [poly] = simplifyUrbanMass([[trapp]])
    expect(poly[0].length).toBeLessThan(trapp.length / 5)
    // Ringen er fortsatt lukket, og arealet er omtrent bevart.
    expect(poly[0][0]).toEqual(poly[0].at(-1))
    expect(ringArea(poly[0])).toBeGreaterThan(ringArea(trapp) * 0.9)
  })

  it('dropper polygonen når YTRE ring er under minstearealet', () => {
    expect(simplifyUrbanMass([[rect(0, 0, 5, 5)]])).toEqual([])       // 25 m²
    expect(simplifyUrbanMass([[rect(0, 0, 100, 100)]])).toHaveLength(1)
  })

  it('fyller igjen mikro-hull men beholder store hull', () => {
    const stort = [[rect(0, 0, 1000, 1000), rect(100, 100, 400, 400)]]   // hull = 90 000 m²
    expect(simplifyUrbanMass(stort)[0]).toHaveLength(2)
    const mikro = [[rect(0, 0, 1000, 1000), rect(100, 100, 105, 105)]]   // hull = 25 m²
    expect(simplifyUrbanMass(mikro)[0]).toHaveLength(1)
  })

  it('respekterer minAreaM2-parameteren (mapBuilder skalerer den med kart-arealet)', () => {
    const poly = [[rect(0, 0, 20, 20)]]   // 400 m²
    expect(simplifyUrbanMass(poly, { minAreaM2: 100 })).toHaveLength(1)
    expect(simplifyUrbanMass(poly, { minAreaM2: 1000 })).toHaveLength(0)
  })

  it('lar et rektangel være i fred (ingenting å forenkle)', () => {
    const [poly] = simplifyUrbanMass([[rect(0, 0, 500, 500)]])
    expect(ringArea(poly[0])).toBeCloseTo(250000, 0)
  })

  it('tåler tomt/ugyldig input uten å kaste', () => {
    expect(simplifyUrbanMass(null)).toEqual([])
    expect(simplifyUrbanMass([])).toEqual([])
    expect(simplifyUrbanMass([[]])).toEqual([])
    expect(simplifyUrbanMass([[[[0, 0], [1, 1]]]])).toEqual([])   // < 4 punkter
  })

  it('har defaults i den størrelsesordenen print-skalaen tilsier', () => {
    // 3 m DP = 0,3 mm @ 1:10 000 (samme som vegetasjonsgrensene);
    // 200 m² = 2 mm² på papiret.
    expect(URBAN_MASS_SIMPLIFY_M).toBeLessThanOrEqual(3)
    expect(URBAN_MASS_MIN_AREA_M2).toBeLessThanOrEqual(400)
  })
})

describe('multiPolyToPath med heltalls-koordinater', () => {
  it('skriver ingen desimaler når fmt er Math.round', () => {
    const d = multiPolyToPath([[rect(1.34, 2.67, 10.51, 20.49)]], Math.round)
    expect(d).not.toMatch(/\d\.\d/)
    expect(d.startsWith('M1,3')).toBe(true)
    expect(d.endsWith('Z')).toBe(true)
  })

  it('er kortere med heltall enn med én desimal (byte-gevinsten)', () => {
    const poly = [[Array.from({ length: 200 }, (_, i) => [i * 1.37, i * 2.83])]]
    const heltall = multiPolyToPath(poly, Math.round)
    const desimal = multiPolyToPath(poly, (n) => Number(n.toFixed(1)))
    expect(heltall.length).toBeLessThan(desimal.length)
  })
})

describe('classifyBuildings — uendret kontrakt', () => {
  it('holder spredte bygninger utenfor bymassen', () => {
    const spredt = [
      { ring: rect(0, 0, 10, 10), original: 'a' },
      { ring: rect(500, 500, 510, 510), original: 'b' },
    ]
    const { urbanMass, scattered } = classifyBuildings(spredt, { minClusterSize: 5 })
    expect(urbanMass).toEqual([])
    expect(scattered.map(b => b.original).sort()).toEqual(['a', 'b'])
  })

  it('slår sammen en tett klynge til bymasse', () => {
    const tett = Array.from({ length: 6 }, (_, i) => ({
      ring: rect(i * 18, 0, i * 18 + 10, 10), original: i,
    }))
    const { urbanMass, scattered } = classifyBuildings(tett, {
      neighborRadiusM: 15, minClusterSize: 5, bufferM: 6,
    })
    expect(urbanMass.length).toBeGreaterThan(0)
    expect(scattered).toEqual([])
  })

  it('er tom for tom input', () => {
    expect(classifyBuildings([])).toEqual({ urbanMass: [], scattered: [] })
  })
})

describe('rektangelUnion — eksakt union på komprimert gitter', () => {
  const flate = mp => mp.reduce((A, poly) => A + poly.reduce((a, r, i) => a + (i ? -1 : 1) * ringArea(r), 0), 0)
  let s = 11
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32
  const bokser = (n, tetthet) => {
    const W = Math.sqrt(n) * tetthet
    return Array.from({ length: n }, () => {
      const x = Math.round(rnd() * W), y = Math.round(rnd() * W)
      return { minX: x, minY: y, maxX: x + 12 + Math.round(rnd() * 24), maxY: y + 12 + Math.round(rnd() * 24) }
    })
  }
  const fasit = bx => polygonClipping.union(...bx.map(k => [rect(k.minX, k.minY, k.maxX, k.maxY)]))

  it('gir samme areal, antall flater og antall hull som polygon-clipping', () => {
    for (const [n, tetthet] of [[40, 14], [200, 22], [600, 30], [900, 18]]) {
      const bx = bokser(n, tetthet)
      const f = fasit(bx), r = rektangelUnion(bx)
      expect(Math.abs(flate(r) - flate(f))).toBeLessThan(1e-6 * flate(f))
      expect(r.length).toBe(f.length)
      expect(r.reduce((a, p) => a + p.length, 0)).toBe(f.reduce((a, p) => a + p.length, 0))
    }
  })

  it('en ring med hull blir én flate med ett hull, og ringene er lukket', () => {
    const r = rektangelUnion([
      { minX: 0, minY: 0, maxX: 30, maxY: 10 }, { minX: 0, minY: 20, maxX: 30, maxY: 30 },
      { minX: 0, minY: 0, maxX: 10, maxY: 30 }, { minX: 20, minY: 0, maxX: 30, maxY: 30 },
    ])
    expect(r.length).toBe(1)
    expect(r[0].length).toBe(2)
    expect(flate(r)).toBe(800)
    for (const ring of r[0]) expect(ring[0]).toEqual(ring[ring.length - 1])
  })

  it('to bokser som bare møtes i et hjørne blir to flater', () => {
    const r = rektangelUnion([{ minX: 0, minY: 0, maxX: 10, maxY: 10 }, { minX: 10, minY: 10, maxX: 20, maxY: 20 }])
    expect(r.length).toBe(2)
    expect(r.every(p => p[0].length === 5)).toBe(true)
  })

  it('over celletaket festes kantene til et jevnt gitter, og arealet holder seg innen 2 %', () => {
    const bx = bokser(900, 18)
    const f = flate(fasit(bx))
    const r = rektangelUnion(bx, 40000)
    expect(Math.abs(flate(r) - f) / f).toBeLessThan(0.02)
    expect(rektangelUnion([])).toEqual([])
  })

  it('en klynge på 12 000 bygg bygges uten å henge', () => {
    let t = 7
    const r2 = () => (t = (t * 1664525 + 1013904223) >>> 0) / 2 ** 32
    const W = Math.sqrt(12000) * 16
    const b = Array.from({ length: 12000 }, () => {
      const x = r2() * W, y = r2() * W
      return { ring: rect(x, y, x + 6 + r2() * 18, y + 6 + r2() * 18) }
    })
    const tider = {}
    const t0 = performance.now()
    const { urbanMass, scattered } = classifyBuildings(b, { neighborRadiusM: 15, minClusterSize: 5, tider })
    expect(performance.now() - t0).toBeLessThan(1500)
    expect(tider.storsteKlynge).toBeGreaterThan(8000)
    expect(urbanMass.length).toBeGreaterThan(0)
    expect(scattered.length).toBeLessThan(b.length / 10)
  })
})

describe('classifyBuildings — tider', () => {
  it('fyller ut hvor tida gikk når kalleren ber om det', () => {
    const tider = {}
    const b = Array.from({ length: 6 }, (_, i) => ({ ring: rect(i * 12, 0, i * 12 + 8, 8) }))
    classifyBuildings(b, { minClusterSize: 5, tider })
    expect(tider).toMatchObject({ antall: 6, eksaktKlynger: 1, storsteKlynge: 6 })
    expect(tider.klynging).toBeGreaterThanOrEqual(0)
  })
})

describe('rektangelUnion — hullenes eier (v9.0.27)', () => {
  const ramme = (x0, y0, x1, y1, t) => [
    { minX: x0, minY: y0, maxX: x1, maxY: y0 + t }, { minX: x0, minY: y1 - t, maxX: x1, maxY: y1 },
    { minX: x0, minY: y0, maxX: x0 + t, maxY: y1 }, { minX: x1 - t, minY: y0, maxX: x1, maxY: y1 },
  ]

  it('en ramme inne i hullet til en annen får sitt eget hull', () => {
    const r = rektangelUnion([...ramme(0, 0, 100, 100, 10), ...ramme(30, 30, 70, 70, 10)])
    expect(r).toHaveLength(2)
    for (const poly of r) expect(poly).toHaveLength(2)
    const ytterst = r.find(p => p[0].some(([x]) => x === 0))
    expect(Math.min(...ytterst[1].map(([x]) => x))).toBe(10)
    const innerst = r.find(p => p !== ytterst)
    expect(Math.min(...innerst[1].map(([x]) => x))).toBe(40)
  })

  it('to hull i samme flate, det ene vest for det andre', () => {
    const r = rektangelUnion([
      ...ramme(0, 0, 100, 50, 10), { minX: 45, minY: 0, maxX: 55, maxY: 50 },
    ])
    expect(r).toHaveLength(1)
    expect(r[0]).toHaveLength(3)
  })

  it('et hull med hakk i vestkanten havner hos riktig flate', () => {
    const r = rektangelUnion([
      ...ramme(0, 0, 100, 100, 10), { minX: 10, minY: 40, maxX: 50, maxY: 60 },
      ...ramme(200, 0, 300, 100, 10),
    ])
    expect(r).toHaveLength(2)
    for (const poly of r) expect(poly).toHaveLength(2)
  })
})

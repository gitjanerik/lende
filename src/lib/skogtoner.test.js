import { describe, expect, it } from 'vitest'
import katalog from './isomCatalog.json'
import { buildSvg } from './mapBuilder.js'
import { themeVarEntries } from './mapSettingsApply.js'
import { RUTE_M, kodeHoyde } from './skoghoydePakke.js'
import { TONER, jevnHoyder, kuttTilBoks, lagSkogtoner, tilPolygoner } from './skogtoner.js'
import { utm32ToWgs84 } from './utm.js'

const KOL = 40, MARG = 4
const SIDE_M = (KOL - 2 * MARG) * RUTE_M
const UTM = { minE: 560000, minN: 6630000, maxE: 560000 + SIDE_M, maxN: 6630000 + SIDE_M }
const kart = { minE: UTM.minE, maxN: UTM.maxN, widthM: SIDE_M, heightM: SIDE_M }

const skoghoyde = (hoyde, grense = 1000) => ({
  kol: KOL, rad: KOL, minE: UTM.minE - MARG * RUTE_M, maxN: UTM.maxN + MARG * RUTE_M,
  byte: Uint8Array.from({ length: KOL * KOL }, (_, i) => {
    const h = hoyde(i % KOL, Math.floor(i / KOL))
    return h == null ? 0 : kodeHoyde(h)
  }),
  grense: new Int16Array(KOL * KOL).fill(grense),
})
const firkant = (a, b, c, d) => `M${a},${b}L${c},${b}L${c},${d}L${a},${d}Z`
const HELE = firkant(0, 0, SIDE_M, SIDE_M)
const arealAv = (flater) => flater.reduce((sum, f) => sum + tilPolygoner(f.d).reduce((s, p) => s + p.reduce((q, r, i) => {
  let a = 0
  r.forEach(([x, y], j) => { const [u, v] = r[(j + 1) % r.length]; a += x * v - u * y })
  return q + (i ? -1 : 1) * Math.abs(a / 2)
}, 0), 0), 0)
const av = (flater, tone) => flater.filter((f) => f.tone === tone)

describe('lagSkogtoner', () => {
  it('deler skogen i høy og lav der høyden skifter', () => {
    const flater = lagSkogtoner(skoghoyde((k) => (k < KOL / 2 ? 1 : 12)), [HELE], kart)
    const halv = (SIDE_M * SIDE_M) / 2
    expect(arealAv(av(flater, 'lav')) / halv).toBeCloseTo(1, 0)
    expect(arealAv(av(flater, 'hoy')) / halv).toBeCloseTo(1, 0)
    expect(av(flater, 'fjell')).toEqual([])
  })

  it('gir mellomhøy og umålt skog ingen egen flate', () => {
    expect(lagSkogtoner(skoghoyde(() => 4), [HELE], kart)).toEqual([])
    expect(lagSkogtoner(skoghoyde(() => null), [HELE], kart)).toEqual([])
  })

  it('holder seg innenfor skogen, også rundt hull', () => {
    const skog = firkant(200, 200, 1000, 1000) + firkant(400, 400, 700, 700)
    const flater = lagSkogtoner(skoghoyde(() => 12), [skog], kart)
    expect(arealAv(flater)).toBe(800 * 800 - 300 * 300)
  })

  it('fyller helt ut til skogkanten der ruta langs kanten ikke er målt', () => {
    const skog = firkant(200, 200, 1000, 1000)
    const flater = lagSkogtoner(skoghoyde((k, r) => {
      const x = (k - MARG) * RUTE_M, y = (r - MARG) * RUTE_M
      return x >= 240 && x < 960 && y >= 240 && y < 960 ? 12 : null
    }), [skog], kart)
    expect(arealAv(flater)).toBe(800 * 800)
  })

  it('kaller bare lav skog nær skoggrensen for fjellskog', () => {
    const hoydeVed = () => 950
    expect(av(lagSkogtoner(skoghoyde(() => 2, 1000), [HELE], { ...kart, hoydeVed }), 'fjell')).toHaveLength(1)
    expect(av(lagSkogtoner(skoghoyde(() => 2, 1200), [HELE], { ...kart, hoydeVed }), 'fjell')).toEqual([])
    expect(av(lagSkogtoner(skoghoyde(() => 12, 1000), [HELE], { ...kart, hoydeVed }), 'fjell')).toEqual([])
  })

  it('tåler en skog som går langt utenfor kartet', () => {
    const flater = lagSkogtoner(skoghoyde(() => 12), [firkant(-9000, -9000, 9000, 9000)], kart)
    expect(arealAv(flater)).toBe(SIDE_M * SIDE_M)
  })
})

describe('hjelperne', () => {
  it('umålte ruter arver naboene, men bare to ruter ut', () => {
    const ut = jevnHoyder(Uint8Array.from([kodeHoyde(8), 0, 0, 0, 0]), 5, 1)
    expect([...ut].map((v) => (Number.isNaN(v) ? null : v))).toEqual([8, 8, 8, null, null])
  })

  it('kutter en ring til boksen', () => {
    const ring = kuttTilBoks([[-10, -10], [20, -10], [20, 20], [-10, 20]], { minX: 0, minY: 0, maxX: 10, maxY: 10 })
    for (const [x, y] of ring) expect(Math.min(x, y, 10 - x, 10 - y)).toBeGreaterThanOrEqual(0)
  })

  it('holder to ytterringer fra hverandre og gir hullet til den rette', () => {
    const p = tilPolygoner(firkant(0, 0, 100, 100) + firkant(200, 0, 260, 60) + firkant(210, 10, 220, 20))
    expect(p.map((x) => x.length)).toEqual([1, 2])
  })
})

describe('skogtonene i kartet', () => {
  const hjorne = (e, n) => utm32ToWgs84(e, n)
  const ring = [[UTM.minE, UTM.minN], [UTM.maxE, UTM.minN], [UTM.maxE, UTM.maxN], [UTM.minE, UTM.maxN], [UTM.minE, UTM.minN]]
    .map(([e, n]) => hjorne(e, n))
  const skog = { type: 'way', id: 1, tags: { natural: 'wood' }, geometry: ring }
  const bbox = { south: ring[0].lat, west: ring[0].lon, north: ring[2].lat, east: ring[2].lon }

  it('ligger i skoglaget rett etter 406', () => {
    const { svg } = buildSvg([skog], bbox, { utmBbox: UTM, skoghoyde: skoghoyde(() => 12) })
    expect(svg).toMatch(/data-iso="406">[\s\S]*?<\/g>\s*<g data-layer="skog" data-tone="skoghoyde">\s*<path class="skog-hoy"/)
    expect(svg).toContain('path.skog-hoy { fill: var(--skog-hoy, none); }')
  })

  it('et kart uten måling er uendret', () => {
    const { svg } = buildSvg([skog], bbox, { utmBbox: UTM })
    expect(svg).not.toMatch(/skog-hoy|data-tone/)
  })

  it('bare Turkart har toner, og den har alle', () => {
    for (const tema of Object.keys(katalog.themes)) {
      const navn = themeVarEntries(tema).map(([n]) => n).filter((n) => n.startsWith('--skog-'))
      expect(navn.sort(), tema).toEqual(tema === 'turkart' ? TONER.map((t) => `--skog-${t}`).sort() : [])
    }
  })

  it('kotene leses på alle tonene i Turkart', () => {
    const lys = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0)
    const { skogtoner, categories: k } = katalog.themes.turkart
    for (const bunn of [...Object.values(skogtoner), k['406'].fill.color, k['404'].fill.color]) {
      expect((lys(bunn) + 0.05) / (lys(k['101'].stroke.color) + 0.05), bunn).toBeGreaterThanOrEqual(3)
    }
  })
})

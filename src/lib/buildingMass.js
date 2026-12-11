// Klassifisering av bygninger til "tett bebyggelse" (ISOM 522, pattern-fyll)
// vs "spredte" (ISOM 521, individuelle).
//
// Algoritme:
//  1. Bygg R-tree spatial index over bygnings-bbox-er
//  2. Bruk Union-Find for å gruppere bygninger som er innenfor
//     `neighborRadiusM` (15m default) av hverandre — transitivt
//  3. Grupper med ≥ minClusterSize medlemmer er bymasse-kandidater
//  4. For bymasse: union av buffer'ede bbox-rektangler gir én eller
//     flere multipolygoner som dekker tette urbane områder
//  5. Spredte bygninger forblir som individuelle features

import polygonClipping from 'polygon-clipping'
import RBush from 'rbush'
import { contours } from 'd3-contour'
import { simplifyDP } from './pathUtils.js'

function bboxOf(ring) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const [x, y] of ring) {
    if (x < minX) minX = x
    if (x > maxX) maxX = x
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }
  return { minX, minY, maxX, maxY }
}

class UnionFind {
  constructor(n) {
    this.parent = new Array(n)
    this.rank = new Array(n).fill(0)
    for (let i = 0; i < n; i++) this.parent[i] = i
  }
  find(x) {
    let root = x
    while (this.parent[root] !== root) root = this.parent[root]
    // Path compression
    while (this.parent[x] !== root) {
      const next = this.parent[x]
      this.parent[x] = root
      x = next
    }
    return root
  }
  union(x, y) {
    const rx = this.find(x), ry = this.find(y)
    if (rx === ry) return
    if (this.rank[rx] < this.rank[ry]) this.parent[rx] = ry
    else if (this.rank[rx] > this.rank[ry]) this.parent[ry] = rx
    else { this.parent[ry] = rx; this.rank[rx]++ }
  }
}

/**
 * Lager en bbox-rektangel utvidet med bufferM (for union).
 */
function bufferedBboxRect(ring, bufferM) {
  const b = bboxOf(ring)
  return [[
    [b.minX - bufferM, b.minY - bufferM],
    [b.maxX + bufferM, b.minY - bufferM],
    [b.maxX + bufferM, b.maxY + bufferM],
    [b.minX - bufferM, b.maxY + bufferM],
    [b.minX - bufferM, b.minY - bufferM],
  ]]
}

// polygon-clipping feier ÉN linje over alle rektanglene i kallet, og tida
// vokser overlineært: 10 000 bygg i én klynge er 2 s, 30 000 er 16 s (og den
// kan kaste «Infinite loop …»). Store klynger rasteriseres derfor til 2 m-ruter
// og omrisset spores med d3-contour — 25–160× raskere, areal innen 0,1 %.
// Rektanglene er akse-justerte, så rasteret flytter en kant høyst én rute, og
// bymassen forenkles uansett med 3 m DP etterpå.
export const RASTER_FRA_BYGG = 300
export const RASTER_CELLE_M = 2

export function rasterUnion(bokser, celleM = RASTER_CELLE_M) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const b of bokser) {
    if (b.minX < x0) x0 = b.minX
    if (b.minY < y0) y0 = b.minY
    if (b.maxX > x1) x1 = b.maxX
    if (b.maxY > y1) y1 = b.maxY
  }
  if (!(x1 > x0) || !(y1 > y0)) return []
  x0 -= 2 * celleM
  y0 -= 2 * celleM
  const w = Math.ceil((x1 - x0) / celleM) + 3
  const h = Math.ceil((y1 - y0) / celleM) + 3
  const v = new Uint8Array(w * h)
  for (const b of bokser) {
    const i0 = Math.ceil((b.minX - x0) / celleM - 0.5)
    const i1 = Math.floor((b.maxX - x0) / celleM - 0.5)
    const j0 = Math.ceil((b.minY - y0) / celleM - 0.5)
    const j1 = Math.floor((b.maxY - y0) / celleM - 0.5)
    for (let j = j0; j <= j1; j++) v.fill(1, j * w + i0, j * w + i1 + 1)
  }
  const mp = contours().size([w, h]).thresholds([0.5])(v)[0].coordinates
  for (const poly of mp) for (const ring of poly) for (const q of ring) {
    q[0] = x0 + q[0] * celleM
    q[1] = y0 + q[1] * celleM
  }
  return mp
}

/**
 * Klassifiser bygninger.
 *
 * @param {Array<{ring: Array<[number,number]>, original?: any}>} buildings
 *        Bygninger med UTM-koordinater (i SVG-koord-system, dvs etter projeksjon).
 * @param {object} [opts]
 * @param {number} [opts.neighborRadiusM=15]   Avstand for "nabo"-deteksjon
 * @param {number} [opts.minClusterSize=3]     Min antall bygninger i en klynge
 * @param {number} [opts.bufferM=6]            Buffer-radius for union (også ISOM 522 utstrekning)
 * @returns {{
 *   urbanMass: Array<Array<Array<[number,number]>>>,  // MultiPolygon: array of polygons (each [outerRing, ...holes])
 *   scattered: Array<typeof buildings[0]>             // bygninger som ikke er i tette klynger
 * }}
 */
export function classifyBuildings(buildings, opts = {}) {
  const {
    neighborRadiusM = 15,
    minClusterSize = 3,
    bufferM = 6,
    tider = null,
  } = opts
  const naa = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())
  const t0 = naa()

  if (buildings.length === 0) return { urbanMass: [], scattered: [] }

  // 1) Spatial index på bygnings-bbox
  const tree = new RBush()
  buildings.forEach((b, i) => {
    const bb = bboxOf(b.ring)
    tree.insert({ ...bb, i })
  })

  // 2) Union-Find for transitiv gruppering
  const uf = new UnionFind(buildings.length)
  for (let i = 0; i < buildings.length; i++) {
    const bb = bboxOf(buildings[i].ring)
    const expanded = {
      minX: bb.minX - neighborRadiusM,
      minY: bb.minY - neighborRadiusM,
      maxX: bb.maxX + neighborRadiusM,
      maxY: bb.maxY + neighborRadiusM,
    }
    const neighbors = tree.search(expanded)
    for (const n of neighbors) {
      if (n.i !== i) uf.union(i, n.i)
    }
  }

  const t1 = naa()
  // 3) Gruppe-medlemskap pr root
  const groups = new Map()
  for (let i = 0; i < buildings.length; i++) {
    const root = uf.find(i)
    if (!groups.has(root)) groups.set(root, [])
    groups.get(root).push(i)
  }

  // 4 + 5) For hver gruppe, klassifiser tett vs spredt
  const urbanMass = []
  const scattered = []
  let smaaMs = 0, rasterMs = 0, smaaKlynger = 0, rasterKlynger = 0, storsteKlynge = 0
  for (const indices of groups.values()) {
    if (indices.length >= minClusterSize) {
      const bokser = () => indices.map(i => {
        const b = bboxOf(buildings[i].ring)
        return { minX: b.minX - bufferM, minY: b.minY - bufferM, maxX: b.maxX + bufferM, maxY: b.maxY + bufferM }
      })
      let merged = null
      const tk = naa()
      if (indices.length > storsteKlynge) storsteKlynge = indices.length
      if (indices.length < RASTER_FRA_BYGG) {
        try {
          merged = polygonClipping.union(...indices.map(i => bufferedBboxRect(buildings[i].ring, bufferM)))
        } catch { merged = null }
        smaaMs += naa() - tk
        smaaKlynger++
      }
      if (!merged) {
        const tr = naa()
        merged = rasterUnion(bokser())
        rasterMs += naa() - tr
        rasterKlynger++
      }
      if (merged.length) for (const poly of merged) urbanMass.push(poly)
      else for (const i of indices) scattered.push(buildings[i])
    } else {
      for (const i of indices) scattered.push(buildings[i])
    }
  }

  if (tider) {
    Object.assign(tider, {
      antall: buildings.length, klynging: t1 - t0, smaa: smaaMs, smaaKlynger, raster: rasterMs, rasterKlynger, storsteKlynge,
    })
  }
  return { urbanMass, scattered }
}

/** Absolutt areal av en ring (shoelace), i kvadratmeter. */
export function ringArea(ring) {
  if (!ring || ring.length < 3) return 0
  let a = 0
  for (let i = 0, n = ring.length; i < n; i++) {
    const j = (i + 1) % n
    a += ring[i][0] * ring[j][1] - ring[j][0] * ring[i][1]
  }
  return Math.abs(a / 2)
}

// Bymassen bygges som union av AKSE-JUSTERTE, buffer'ede bygnings-bbox-er
// (bufferedBboxRect). Unionen av tusenvis av rektangler gir en trappelinje med
// et hjørne for hver rektangel-kant som krysser en annen — målt i Oslo sentrum:
// 6 233 ringer og 126 151 punkter i ÉN path, 1 646 KB = 31,9 % av hele SVG-en.
// Vardåsen: 909 KB = 33,5 %. Trinnene er 1–15 m, altså 0,1–1,5 mm ved 1:10 000
// — de renderes som en rett strek uansett. Detaljen er ren kostnad.
//
// 3,0 m DP er samme toleranse som vegetasjonsgrensene bruker (VEG_SIMPLIFY_M i
// mapBuilder) = 0,3 mm på trykk, og bymassen er en flat fyllflate uten strek
// eller mønster, så forenklingen er usynlig. 200 m² minsteareal fjerner slivers
// og mikro-hull (2 mm² på trykk).
export const URBAN_MASS_SIMPLIFY_M = 3.0
export const URBAN_MASS_MIN_AREA_M2 = 200

/**
 * Forenkle bymasse-multipolygoner: dropp for små ringer og kjør DP på resten.
 * Ytre ring under minstearealet ⇒ hele polygonen droppes.
 *
 * @param {Array<Array<Array<[number,number]>>>} multiPoly
 * @returns {Array<Array<Array<[number,number]>>>}
 */
export function simplifyUrbanMass(multiPoly, {
  toleranceM = URBAN_MASS_SIMPLIFY_M, minAreaM2 = URBAN_MASS_MIN_AREA_M2,
} = {}) {
  const out = []
  for (const poly of multiPoly ?? []) {
    if (!poly?.length) continue
    const rings = []
    for (let i = 0; i < poly.length; i++) {
      const ring = poly[i]
      if (!ring || ring.length < 4) continue          // lukket ring = min 4 punkter
      if (ringArea(ring) < minAreaM2) {
        if (i === 0) { rings.length = 0; break }      // ytre ring for liten → dropp polygonen
        continue                                       // mikro-hull → fyll igjen
      }
      // DP bevarer første og siste punkt, så en lukket ring forblir lukket.
      const s = toleranceM > 0 && ring.length > 4 ? simplifyDP(ring, toleranceM) : ring
      if (s.length >= 4) rings.push(s)
      else if (i === 0) { rings.length = 0; break }
    }
    if (rings.length) out.push(rings)
  }
  return out
}

/**
 * Konverter en MultiPolygon (fra polygon-clipping) til SVG d-attribute.
 * Bruker fill-rule="evenodd" så hull rendres korrekt.
 *
 * @param {Array<Array<Array<[number,number]>>>} multiPoly
 * @param {(n: number) => number} [fmt]
 * @returns {string}
 */
export function multiPolyToPath(multiPoly, fmt = (n) => Number(n.toFixed(2))) {
  const parts = []
  for (const poly of multiPoly) {
    for (const ring of poly) {
      if (ring.length === 0) continue
      let d = `M${fmt(ring[0][0])},${fmt(ring[0][1])}`
      for (let i = 1; i < ring.length; i++) {
        d += `L${fmt(ring[i][0])},${fmt(ring[i][1])}`
      }
      d += 'Z'
      parts.push(d)
    }
  }
  return parts.join(' ')
}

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

import RBush from 'rbush'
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

// Unionen av akse-justerte rektangler regnes EKSAKT på et komprimert gitter:
// hver unike x og y er en gitterlinje, cellene fylles, og omrisset spores med
// fylt celle til venstre. Der to fylte celler bare møtes i et hjørne svinger
// sporet til venstre, så de blir hver sin ring. polygon-clipping brukte 5 ms
// per klynge på en telefon (2,6 s over 521 klynger i Sandvika) og vokser
// overlineært. Over EKSAKT_MAKS_CELLER festes kantene til et jevnt gitter først
// (d3-contour-rasteret som sto her var 12 s for én klynge på 11 364 bygg).
export const EKSAKT_MAKS_CELLER = 16e6

function unike(verdier) {
  const a = Float64Array.from(verdier).sort()
  let n = 0
  for (let i = 0; i < a.length; i++) if (i === 0 || a[i] !== a[n - 1]) a[n++] = a[i]
  return a.subarray(0, n)
}

function indeks(a, v) {
  let lo = 0, hi = a.length - 1
  while (lo < hi) {
    const m = (lo + hi) >> 1
    if (a[m] < v) lo = m + 1
    else hi = m
  }
  return lo
}

function signertAreal(ring) {
  let a = 0
  for (let i = 0, n = ring.length - 1; i < n; i++) a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
  return a / 2
}

function punktIRing(x, y, ring) {
  let inne = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inne = !inne
  }
  return inne
}

const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1]
const VX = [0, -1, -1, 0], VY = [0, 0, -1, -1]
const HX = [0, 0, -1, -1], HY = [-1, 0, 0, -1]

/**
 * Union av akse-justerte bokser: eksakt opp til `maksCeller` gitterceller,
 * ellers med kantene festet til et jevnt gitter.
 */
export function rektangelUnion(bokser, maksCeller = EKSAKT_MAKS_CELLER) {
  if (!bokser.length) return []
  const xs = unike(bokser.flatMap(b => [b.minX, b.maxX]))
  const ys = unike(bokser.flatMap(b => [b.minY, b.maxY]))
  const w = xs.length - 1, h = ys.length - 1
  if (w < 1 || h < 1) return []
  if (w * h > maksCeller) {
    // For mange unike koordinater: fest kantene til et jevnt gitter som akkurat
    // får plass, og regn unionen der. Kantene flytter seg høyst et halvt steg.
    const flate = (xs[w] - xs[0]) * (ys[h] - ys[0])
    const steg = Math.max(0.5, Math.ceil(Math.sqrt(flate / maksCeller) * 2.2) / 2)
    const fest = (v) => Math.round(v / steg) * steg
    return rektangelUnion(bokser.map(b => ({
      minX: fest(b.minX), minY: fest(b.minY), maxX: fest(b.maxX), maxY: fest(b.maxY),
    })), Infinity)
  }
  // Én tom celle rundt hele gitteret, så sporingen slipper grensesjekker.
  const W = w + 2
  const fylt = new Uint8Array(W * (h + 2))
  for (const b of bokser) {
    const i0 = indeks(xs, b.minX) + 1, i1 = indeks(xs, b.maxX) + 1
    const j0 = indeks(ys, b.minY) + 1, j1 = indeks(ys, b.maxY) + 1
    for (let j = j0; j < j1; j++) fylt.fill(1, j * W + i0, j * W + i1)
  }
  const steg = DX.map((dx, d) => DY[d] * W + dx)
  const venstre = VX.map((vx, d) => VY[d] * W + vx)
  const hoyre = HX.map((hx, d) => HY[d] * W + hx)
  const sett = new Uint8Array(fylt.length)
  const ytre = [], hull = []
  // Hullenes eier leses av gitteret, ikke med punkt-i-ring mot hver ytterring
  // (det var 80 % av tida for en klynge på 11 000 bygg). `vestkant` sier hvilken
  // ring som eier vestkanten av en fylt celle; fra cella rett vest for hullets
  // vestligste kant går vi vestover til første tomme celle. Ringen der er enten
  // eieren eller et hull som ligger lenger vest, og som da alt har fått sin.
  const ringer = [], vestkant = new Map()
  // Hver ring har en underkant, og en underkant ligger alltid på minY til en
  // boks — så startpunktene letes bare der, ikke over hele gitteret.
  for (const b of bokser) {
    const cj = indeks(ys, b.minY), i1 = indeks(xs, b.maxX)
    for (let ci = indeks(xs, b.minX); ci < i1; ci++) {
      const start = (cj + 1) * W + ci + 1
      if (!fylt[start] || (sett[start] & 1) || fylt[start - W]) continue
      const ring = [], id = ringer.length
      let p = start, d = 0, forrige = -1, vestKol = Infinity, vestCelle = -1
      do {
        const celle = p + venstre[d]
        sett[celle] |= 1 << d
        if (d === 3) vestkant.set(celle, id)
        else if (d === 1 && p % W < vestKol) { vestKol = p % W; vestCelle = celle }
        if (d !== forrige) ring.push([xs[p % W - 1], ys[(p / W | 0) - 1]])
        forrige = d
        p += steg[d]
        const v = (d + 1) & 3
        if (fylt[p + venstre[v]] && !fylt[p + hoyre[v]]) d = v
        else if (!(fylt[p + venstre[d]] && !fylt[p + hoyre[d]])) d = (d + 3) & 3
      } while (p !== start || d !== 0)
      ring.push([ring[0][0], ring[0][1]])
      const areal = signertAreal(ring)
      if (areal > 0) {
        const y = { ring, areal, hull: [] }
        ytre.push(y)
        ringer.push({ eier: y })
      } else {
        const hl = { ring, vestKol, vestCelle, eier: null, x: (xs[ci] + xs[ci + 1]) / 2, y: (ys[cj] + ys[cj + 1]) / 2 }
        hull.push(hl)
        ringer.push(hl)
      }
    }
  }
  hull.sort((a, b) => a.vestKol - b.vestKol)
  for (const hl of hull) {
    let c = hl.vestCelle
    while (c >= 0 && fylt[c - 1]) c--
    let eier = ringer[vestkant.get(c)]?.eier ?? null
    if (!eier) {
      for (const y of ytre) {
        if ((!eier || y.areal < eier.areal) && punktIRing(hl.x, hl.y, y.ring)) eier = y
      }
    }
    hl.eier = eier
    if (eier) eier.hull.push(hl.ring)
  }
  return ytre.map(y => [y.ring, ...y.hull])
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
  let eksaktMs = 0, eksaktKlynger = 0, storsteKlynge = 0
  for (const indices of groups.values()) {
    if (indices.length >= minClusterSize) {
      const bokser = () => indices.map(i => {
        const b = bboxOf(buildings[i].ring)
        return { minX: b.minX - bufferM, minY: b.minY - bufferM, maxX: b.maxX + bufferM, maxY: b.maxY + bufferM }
      })
      const tk = naa()
      if (indices.length > storsteKlynge) storsteKlynge = indices.length
      const bx = bokser()
      const merged = rektangelUnion(bx)
      eksaktMs += naa() - tk
      eksaktKlynger++
      if (merged.length) for (const poly of merged) urbanMass.push(poly)
      else for (const i of indices) scattered.push(buildings[i])
    } else {
      for (const i of indices) scattered.push(buildings[i])
    }
  }

  if (tider) {
    Object.assign(tider, {
      antall: buildings.length, klynging: t1 - t0, eksakt: eksaktMs, eksaktKlynger, storsteKlynge,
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
// . Unionen av tusenvis av rektangler gir en trappelinje med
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

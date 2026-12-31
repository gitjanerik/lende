// Skogtonene på kartet: lav, høy og fjellskog, tegnet oppå den vanlige skogflata.
// Skog i mellomhøyde, og skog uten måling, har ingen egen flate og beholder fargen.

import polygonClipping from 'polygon-clipping'
import { isolinjer } from './hoydekurveSpor.js'
import { parsePathSubpaths, simplifyDP } from './pathUtils.js'
import { RUTE_M, lesHoyde } from './skoghoydePakke.js'
import { bboxOfPoints } from './spatialBucket.js'

export const LAV_M = 2.5
export const HOY_M = 6
const FJELLSKOG_UNDER_M = 120
const FJELLSKOG_MAKS_M = 5
const MINSTE_M2 = 8000
const FORENKLE_M = 4
export const TONER = ['lav', 'fjell', 'hoy']

/** Snitt over naboene som er målt. Umålte ruter ved skogkanten arver naboenes høyde. Ren. */
export function jevnHoyder(byte, kol, rad, pass = 2) {
  let verdi = Float32Array.from(byte, (b) => lesHoyde(b) ?? NaN)
  for (let p = 0; p < pass; p++) {
    const ut = new Float32Array(verdi.length)
    for (let r = 0; r < rad; r++) {
      for (let k = 0; k < kol; k++) {
        const i = r * kol + k
        if (p && !Number.isNaN(verdi[i])) { ut[i] = verdi[i]; continue }
        let sum = 0, vekt = 0
        for (let y = Math.max(0, r - 1); y <= Math.min(rad - 1, r + 1); y++) {
          for (let x = Math.max(0, k - 1); x <= Math.min(kol - 1, k + 1); x++) {
            const v = verdi[y * kol + x]
            if (Number.isNaN(v)) continue
            const w = (y === r ? 2 : 1) * (x === k ? 2 : 1)
            sum += v * w
            vekt += w
          }
        }
        ut[i] = vekt ? sum / vekt : NaN
      }
    }
    verdi = ut
  }
  return verdi
}

const areal = (ring) => {
  let a = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]
  return Math.abs(a / 2)
}

function inni([x, y], ring) {
  let inne = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inne = !inne
  }
  return inne
}

/** Ringene i en path som polygoner: hver ytterring med sine egne hull. Ren. */
export function tilPolygoner(d) {
  const ringer = parsePathSubpaths(d).filter((r) => r.length > 3).sort((a, b) => areal(b) - areal(a))
  const poly = []
  for (const ring of ringer) {
    const eier = poly.find((p) => inni(ring[0], p[0]))
    if (eier) eier.push(ring)
    else poly.push([ring])
  }
  return poly
}

const heltall = (ring) => ring.map(([x, y]) => [Math.round(x), Math.round(y)])

// Biblioteket kan gi opp når to kanter nesten faller sammen. Da tas tonene én og én,
// så en vanskelig ring koster bare seg selv og ikke hele skogen.
function klipp(flate, toner) {
  try { return polygonClipping.intersection([flate], toner) } catch (e) {
    if (toner.length === 1) { console.warn(`[Skogtoner] en flate falt ut: ${e?.message ?? e}`); return [] }
  }
  return toner.flatMap((t) => klipp(flate, [t]))
}

const overlapper = (a, b) => a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY

/** Kutter en ring til boksen. Lange skoger går langt utenfor kartet. Ren. */
export function kuttTilBoks(ring, { minX, minY, maxX, maxY }) {
  let ut = ring
  for (const [akse, grense, fortegn] of [[0, minX, 1], [0, maxX, -1], [1, minY, 1], [1, maxY, -1]]) {
    const inn = ut
    ut = []
    for (let i = 0, j = inn.length - 1; i < inn.length; j = i++) {
      const a = inn[j], b = inn[i]
      const da = (a[akse] - grense) * fortegn, db = (b[akse] - grense) * fortegn
      if ((da >= 0) !== (db >= 0)) {
        const t = da / (da - db)
        ut.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
      }
      if (db >= 0) ut.push(b)
    }
  }
  return ut
}

/**
 * @param {object} skoghoyde  fra hentSkoghoyde
 * @param {string[]} skog  `d` for hver skogflate på kartet, i kartets koordinater
 * @param {{minE:number, maxN:number, widthM:number, heightM:number,
 *   hoydeVed?: (x:number, y:number) => number|null}} kart
 * @returns {Array<{tone:string, d:string, bbox:object}>}  i tegnerekkefølge
 */
export function lagSkogtoner(skoghoyde, skog, { minE, maxN, widthM, heightM, hoydeVed }) {
  const { kol, rad, byte, grense } = skoghoyde
  const ox = skoghoyde.minE - minE, oy = maxN - skoghoyde.maxN
  const snitt = jevnHoyder(byte, kol, rad)
  const felt = Object.fromEntries(TONER.map((t) => [t, new Float32Array(kol * rad).fill(-1)]))
  for (let i = 0; i < snitt.length; i++) {
    const h = snitt[i]
    if (Number.isNaN(h)) continue
    felt.lav[i] = LAV_M - h
    felt.hoy[i] = h - HOY_M
    const x = Math.max(0, Math.min(widthM, ox + ((i % kol) + 0.5) * RUTE_M))
    const y = Math.max(0, Math.min(heightM, oy + (Math.floor(i / kol) + 0.5) * RUTE_M))
    const moh = hoydeVed?.(x, y)
    if (Number.isFinite(moh)) {
      felt.fjell[i] = Math.min((moh - grense[i] + FJELLSKOG_UNDER_M) / 30, FJELLSKOG_MAKS_M - h)
    }
  }

  const ramme = { minX: 0, minY: 0, maxX: widthM, maxY: heightM }
  const flater = skog.flatMap(tilPolygoner)
    .map((p) => p.map((r) => heltall(kuttTilBoks(r, ramme))).filter((r) => r.length > 2 && areal(r) > 1))
    .filter((p) => p.length)
    .map((p) => ({ poly: p, bbox: bboxOfPoints(p[0]) }))

  const ut = []
  for (const tone of TONER) {
    const [iso] = isolinjer(felt[tone], kol, rad, [0])
    const toner = iso.coordinates
      .map((p) => p.map((r) => r.map(([x, y]) => [ox + x * RUTE_M, oy + y * RUTE_M])).filter((r) => areal(r) >= MINSTE_M2))
      .filter((p) => p.length)
      .map((p) => p.map((r) => heltall(simplifyDP(r, FORENKLE_M))))
      .map((p) => ({ poly: p, bbox: bboxOfPoints(p[0]) }))
    for (const flate of flater) {
      const treff = toner.filter((t) => overlapper(t.bbox, flate.bbox)).map((t) => t.poly)
      if (!treff.length) continue
      for (const poly of klipp(flate.poly, treff)) {
        const ringer = poly.map((r) => heltall(r.slice(0, -1)))
        if (areal(ringer[0]) < MINSTE_M2 / 8) continue
        ut.push({
          tone,
          d: ringer.map((r) => `M${r.map((p) => p.join(',')).join('L')}Z`).join(''),
          bbox: bboxOfPoints(ringer[0]),
        })
      }
    }
  }
  return ut
}

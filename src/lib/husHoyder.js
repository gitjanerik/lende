// Målte takhøyder fra Kartverkets overflatemodell (NHM DOM): bakken med alt som
// står på den. Tallene er meter over havet, som terrenget i 3D.
//
// Modellen hentes i ruter på én kilometer, bare der det står hus, og huskes per
// rute. Da gjelder den også for et nytt kart over samme sted.

import { cacheGet, cacheSet, TTL } from './protectedAreaCache.js'
import { fetchWCSDtm } from './demFetcher.js'
import { orientertRektangel } from './byggRektangel.js'

const RUTE_M = 1000
const PIKSEL_M = 5
const SIDE = RUTE_M / PIKSEL_M
// Rundt 150 kB per rute.
export const MAKS_RUTER = 64
const SAMTIDIG = 4
const PROVE_M = 2.5
const MAKS_PROVER = 400
// Et tårn stikker minst så mye opp over resten av bygget, og dekker minst så mye.
const TARN_OVER_M = 12
const TARN_MIN_M2 = 150

const DOM = {
  url: 'https://wcs.geonorge.no/skwms1/wcs.hoyde-dom-nhm-25832',
  coverage: 'NHM_DOM_25832',
  bboxCrs: 'EPSG:25832',
}

const nokkel = (e, n) => `${e}:${n}`

/** Rutene husene står i, de med mest bygg først. Ren. */
export function ruterForHus(hus, { minE, minN, heightM }, maks = MAKS_RUTER) {
  const vekt = new Map()
  for (const ring of hus) {
    for (const [x, y] of ring) {
      const k = nokkel(Math.floor((minE + x) / RUTE_M), Math.floor((minN + heightM - y) / RUTE_M))
      vekt.set(k, (vekt.get(k) ?? 0) + 1)
    }
  }
  return [...vekt].sort((a, b) => b[1] - a[1]).slice(0, maks).map(([k]) => k.split(':').map(Number))
}

async function hentRute(e, n, signal) {
  const key = `dom5:${nokkel(e, n)}`
  const lagret = await cacheGet(key)
  if (lagret) return lagret
  const minE = e * RUTE_M, minN = n * RUTE_M
  const { data } = await fetchWCSDtm({ minE, minN, maxE: minE + RUTE_M, maxN: minN + RUTE_M }, PIKSEL_M, DOM, { signal })
  // Desimeter over havet, 0 = ukjent.
  const rute = Uint16Array.from(data, (v) => (v > -100 ? Math.max(1, Math.round(v * 10)) : 0))
  cacheSet(key, rute, TTL.husHoyder)
  return rute
}

function inni(ring, x, y) {
  let inne = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inne = !inne
  }
  return inne
}

/** Punktenes konvekse omriss. */
function omriss(punkter) {
  const p = [...punkter].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const halv = (liste) => {
    const ut = []
    for (const q of liste) {
      while (ut.length > 1) {
        const [a, b] = ut.slice(-2)
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break
        ut.pop()
      }
      ut.push(q)
    }
    return ut.slice(0, -1)
  }
  return [...halv(p), ...halv(p.reverse())]
}

/** Prøvene som henger sammen, som lister. */
function samle(prover) {
  const igjen = new Map(prover.map((p) => [nokkel(p.k, p.r), p]))
  const ut = []
  for (const start of prover) {
    if (!igjen.delete(nokkel(start.k, start.r))) continue
    const del = [start]
    for (const p of del) {
      for (const [k, r] of [[p.k + 1, p.r], [p.k - 1, p.r], [p.k, p.r + 1], [p.k, p.r - 1]]) {
        const nabo = igjen.get(nokkel(k, r))
        if (nabo) { igjen.delete(nokkel(k, r)); del.push(nabo) }
      }
    }
    ut.push(del)
  }
  return ut
}

const andel = (hoyder, a) => hoyder[Math.min(hoyder.length - 1, Math.floor(hoyder.length * a))]

/**
 * Taket på ett bygg: `topp` i meter over havet, og et `tarn` for hver del som
 * rager klart over resten. null uten målinger. Ren.
 * @param {Array<[number,number]>} ring
 * @param {(x: number, y: number) => number} hoydeI  NaN der modellen mangler
 * @returns {{ topp: number, tarn: Array<{ ring: Array<[number,number]>, topp: number }> } | null}
 */
export function maalTak(ring, hoydeI) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const [x, y] of ring) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x)
    minY = Math.min(minY, y); maxY = Math.max(maxY, y)
  }
  const steg = Math.max(PROVE_M, Math.sqrt(((maxX - minX) * (maxY - minY)) / MAKS_PROVER))
  const prover = []
  for (let r = 0; minY + (r + 0.5) * steg < maxY; r++) {
    for (let k = 0; minX + (k + 0.5) * steg < maxX; k++) {
      const x = minX + (k + 0.5) * steg, y = minY + (r + 0.5) * steg
      if (!inni(ring, x, y)) continue
      const h = hoydeI(x, y)
      if (Number.isFinite(h)) prover.push({ h, x, y, k, r })
    }
  }
  if (!prover.length) return null
  const hoyder = prover.map((p) => p.h).sort((a, b) => a - b)
  const midt = andel(hoyder, 0.5)
  const tarn = samle(prover.filter((p) => p.h > midt + TARN_OVER_M))
    .filter((del) => del.length * steg * steg >= TARN_MIN_M2)
    .map((del) => {
      const s = steg / 2
      const kant = omriss(del.flatMap(({ x, y }) => [[x - s, y - s], [x + s, y - s], [x + s, y + s], [x - s, y + s]]))
      const boks = orientertRektangel(kant)
      const fyller = del.length * steg * steg > boks.bredde * boks.lengde * 0.65
      return { ring: fyller ? boks.hjorner : kant, topp: andel(del.map((p) => p.h).sort((a, b) => a - b), 0.7) }
    })
  // Kanten av taket er blandet med bakken i en så grov modell.
  return { topp: tarn.length ? midt : andel(hoyder, 0.6), tarn }
}

/**
 * Målt tak for hvert hus. Et hus uten målinger mangler i svaret.
 * @param {Array<Array<[number,number]>>} hus  i kartets meter
 * @returns {Promise<Map<Array, ReturnType<typeof maalTak>>>}
 */
export async function hentTak(hus, meta, { signal } = {}) {
  const { minE, minN, heightM } = meta
  const tak = new Map()
  if (![minE, minN, heightM].every(Number.isFinite)) return tak
  const ko = ruterForHus(hus, meta)
  const ruter = new Map()
  let feil = null
  await Promise.all(Array.from({ length: SAMTIDIG }, async () => {
    while (ko.length && !signal?.aborted) {
      const [e, n] = ko.shift()
      try { ruter.set(nokkel(e, n), await hentRute(e, n, signal)) } catch (err) { feil = err }
    }
  }))
  if (signal?.aborted) return tak
  if (feil) console.warn('[hushøyder] Noen ruter uteble:', feil?.message ?? feil)
  if (!ruter.size) return tak
  const hoydeI = (x, y) => {
    const o = minE + x, m = minN + heightM - y
    const e = Math.floor(o / RUTE_M), n = Math.floor(m / RUTE_M)
    const rute = ruter.get(nokkel(e, n))
    const v = rute?.[(SIDE - 1 - Math.floor((m - n * RUTE_M) / PIKSEL_M)) * SIDE + Math.floor((o - e * RUTE_M) / PIKSEL_M)]
    return v ? v / 10 : NaN
  }
  let pause = performance.now()
  for (const ring of hus) {
    const t = maalTak(ring, hoydeI)
    if (t) tak.set(ring, t)
    if (performance.now() - pause > 8) {
      await new Promise((ferdig) => { setTimeout(ferdig, 0) })
      if (signal?.aborted) return tak
      pause = performance.now()
    }
  }
  return tak
}

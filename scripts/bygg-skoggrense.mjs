#!/usr/bin/env node
// Regner ut skoggrensen i Norge fra N50-skogen og terrenget, og skriver den til
// public/data/skoghoyde/skoggrense.json: meter over havet per 20 km-rute i EPSG:25832.
//
// Grensen er der skogdekket faller under en tredel oppover lia, i ruter der det
// finnes snaufjell å måle mot. Ruter uten snaufjell får verdien fra naboene.
//
//   node scripts/bygg-skoggrense.mjs

import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { FLIS_M, RUTE_M, SIDE } from '../src/lib/skoghoydePakke.js'
import {
  decodePng, decodeTerrariumPixels, latToGlobalPx, lonToGlobalPx, makeSampler,
} from '../src/lib/terrariumDem.js'
import { utm32ToWgs84 } from '../src/lib/utm.js'
import { skogI } from './bygg-skoghoyde.mjs'

const PROVE_M = 200
const TRINN_M = 50
const BOKS = { minE: -80000, minN: 6440000, maxE: 1320000, maxN: 8020000 }
const ZOOM = 9
const ANDEL = 1 / 3

/**
 * Skoggrensen fra skogdekket i hvert høydetrinn, eller null uten snaufjell over. Ren.
 * @param {number[]} skog  ruter med skog per trinn, lavest først
 * @param {number[]} land  alle ruter per trinn
 */
export function finnGrense(skog, land, trinnM = TRINN_M) {
  const alt = land.reduce((a, b) => a + b, 0)
  const minst = Math.max(20, alt * 0.01)
  let over = 0, skogOver = 0
  for (let i = land.length - 1; i >= 0; i--) {
    if (land[i] >= 5 && skog[i] / land[i] >= ANDEL) {
      return over >= minst && skogOver / over < ANDEL / 2 ? (i + 1) * trinnM : null
    }
    over += land[i]
    skogOver += skog[i]
  }
  return null
}

const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1]

/** Fyller hullene utover fra kjente ruter og tar medianen av nabolaget. Ren. */
export function jevnUt(verdier, kol, rad) {
  const naboer = (v, i) => {
    const ut = []
    const k = i % kol, r = (i - k) / kol
    for (let y = Math.max(0, r - 1); y <= Math.min(rad - 1, r + 1); y++) {
      for (let x = Math.max(0, k - 1); x <= Math.min(kol - 1, k + 1); x++) if (v[y * kol + x] != null) ut.push(v[y * kol + x])
    }
    return ut
  }
  let v = verdier.map((x, i) => (x == null ? null : median(naboer(verdier, i))))
  while (v.includes(null)) {
    if (v.every((x) => x == null)) throw new Error('Ingen ruter har skoggrense')
    v = v.map((x, i) => {
      if (x != null) return x
      const n = naboer(v, i)
      return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null
    })
  }
  return v.map((x, i) => { const n = naboer(v, i); return Math.round(n.reduce((a, b) => a + b, 0) / n.length) })
}

const fliser = new Map()
async function hentFlis(x, y) {
  const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${ZOOM}/${x}/${y}.png`
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) })
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
  const p = await decodePng(new Uint8Array(await res.arrayBuffer()))
  fliser.set(`${ZOOM}/${x}/${y}`, decodeTerrariumPixels(p.pixels, p.channels, p.width * p.height))
}

async function kjor() {
  const kol = (BOKS.maxE - BOKS.minE) / FLIS_M, rad = (BOKS.maxN - BOKS.minN) / FLIS_M
  const grenser = new Array(kol * rad).fill(null)
  const hoyde = makeSampler(fliser, ZOOM)
  const sider = FLIS_M / PROVE_M
  for (let i = 0; i < grenser.length; i++) {
    const minE = BOKS.minE + (i % kol) * FLIS_M, minN = BOKS.minN + Math.floor(i / kol) * FLIS_M
    const maske = skogI(minE, minN)
    if (maske.reduce((a, b) => a + b, 0) < 200) continue
    const punkt = []
    const mangler = new Map()
    for (let r = 0; r < sider; r++) {
      for (let k = 0; k < sider; k++) {
        const p = utm32ToWgs84(minE + (k + 0.5) * PROVE_M, minN + FLIS_M - (r + 0.5) * PROVE_M)
        punkt.push(p)
        const x = Math.floor(lonToGlobalPx(p.lon, ZOOM) / 256), y = Math.floor(latToGlobalPx(p.lat, ZOOM) / 256)
        if (!fliser.has(`${ZOOM}/${x}/${y}`)) mangler.set(`${x}/${y}`, [x, y])
      }
    }
    await Promise.all([...mangler.values()].map(([x, y]) => hentFlis(x, y)))
    const skog = [], land = []
    punkt.forEach((p, q) => {
      const h = hoyde(p.lat, p.lon)
      if (!(h > 1)) return
      const t = Math.floor(h / TRINN_M)
      while (land.length <= t) { land.push(0); skog.push(0) }
      const rute = (v) => Math.floor(((v + 0.5) * PROVE_M) / RUTE_M)
      land[t]++
      skog[t] += maske[rute(Math.floor(q / sider)) * SIDE + rute(q % sider)]
    })
    grenser[i] = finnGrense(skog, land)
  }
  const malt = grenser.filter((g) => g != null).length
  console.log(`${malt} av ${grenser.length} ruter målt, ${fliser.size} høydefliser`)
  writeFileSync(fileURLToPath(new URL('../public/data/skoghoyde/skoggrense.json', import.meta.url)), JSON.stringify({
    minE: BOKS.minE, minN: BOKS.minN, ruteM: FLIS_M, kol, moh: jevnUt(grenser, kol, rad),
  }))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await kjor()

#!/usr/bin/env node
// Baker skoghøyde til public/data/skoghoyde/: Kartverkets overflatemodell minus
// terrengmodellen, der N50 sier at det er skog. Formatet står i skoghoydePakke.js.
//
//   node scripts/bygg-skoghoyde.mjs --fylke 33 --mal    måler, skriver ingenting
//   node scripts/bygg-skoghoyde.mjs --fylke 33          legger fylket til flisene
//   … --boks minE,minN,maxE,maxN [--sone33]             en boks i EPSG:25832
//
// En kjøring fyller bare rutene den har målt, så fylkene kan tas ett om gangen.

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync, gzipSync } from 'node:zlib'
import { fetchWCSDtm } from '../src/lib/demFetcher.js'
import { fliserForBbox, lesFlis as lesArealFlis } from '../src/lib/n50ArealPakke.js'
import {
  FLIS_M, RUTE_M, SIDE, fliserFor, flisNavn, kodeFlis, kodeHoyde, lesFlis,
} from '../src/lib/skoghoydePakke.js'
import { utm32ToWgs84, wgs84ToUtm32 } from '../src/lib/utm.js'

const ROT = join(dirname(fileURLToPath(import.meta.url)), '..')
const AREAL = join(ROT, 'public/data/n50-areal')
const UT = join(ROT, 'public/data/skoghoyde')
const BLOKK_M = 10000
// Hver tiende meter er nok: snittet blir uten skjevhet, og bare 2 % flere ruter bytter
// tone enn med fire ganger så mye data. Ved 20 m blir hver femte rute feil.
const PROVE_M = 10
const SAMTIDIG = 4
const FORSOK = 4
const PROVER = RUTE_M / PROVE_M
const BLOKK = BLOKK_M / RUTE_M
// Hus, master og feilmålinger skal ikke løfte snittet.
const MAKS_TRE_M = 35
// Langs riksgrensen mangler overflatemodellen mens terrenget er med, og da blir forskjellen
// dypt negativ. Det er ikke målt skog på 0 m.
const UMULIG_M = -3

// Sone 32-modellen stopper i Trøndelag. Nord for det svarer sone 33 i de samme koordinatene.
const SONE33 = new Set(['18', '55', '56'])
const MODELL = (navn, sone) => ({
  url: `https://wcs.geonorge.no/skwms1/wcs.hoyde-${navn}-nhm-258${sone}`,
  coverage: `NHM_${navn.toUpperCase()}_258${sone}`,
  bboxCrs: 'EPSG:25832',
  ...(sone === 33 ? { responseCrs: 'EPSG:25832' } : {}),
})

/** Fyller rutene med midtpunktet inni ringene (partall–oddetall). Ren. */
export function rasteriser(ringer, maske, minE, maxN, side = SIDE, rute = RUTE_M) {
  let nord = -Infinity, sor = Infinity
  for (const ring of ringer) for (const p of ring) { nord = Math.max(nord, p[1]); sor = Math.min(sor, p[1]) }
  const fra = Math.max(0, Math.floor((maxN - nord) / rute))
  const til = Math.min(side - 1, Math.ceil((maxN - sor) / rute))
  for (let r = fra; r <= til; r++) {
    const n = maxN - (r + 0.5) * rute
    const kryss = []
    for (const ring of ringer) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [e0, n0] = ring[j], [e1, n1] = ring[i]
        if ((n0 > n) !== (n1 > n)) kryss.push(e0 + ((n - n0) / (n1 - n0)) * (e1 - e0))
      }
    }
    kryss.sort((a, b) => a - b)
    for (let i = 0; i + 1 < kryss.length; i += 2) {
      const k0 = Math.max(0, Math.ceil((kryss[i] - minE) / rute - 0.5))
      const k1 = Math.min(side - 1, Math.floor((kryss[i + 1] - minE) / rute - 0.5))
      for (let k = k0; k <= k1; k++) maske[r * side + k] = 1
    }
  }
}

/** Snitthøyden i hver rute av en blokk, NaN der halvparten av prøvene mangler. Ren. */
export function snittHoyde(dom, dtm, side = BLOKK, prover = PROVER) {
  const ut = new Float32Array(side * side)
  const kol = side * prover
  for (let r = 0; r < side; r++) {
    for (let k = 0; k < side; k++) {
      let sum = 0, n = 0
      for (let j = 0; j < prover; j++) {
        for (let i = 0; i < prover; i++) {
          const q = (r * prover + j) * kol + k * prover + i
          if (dom[q] < -100 || dtm[q] < -100 || dom[q] - dtm[q] < UMULIG_M) continue
          sum += Math.min(MAKS_TRE_M, Math.max(0, dom[q] - dtm[q]))
          n++
        }
      }
      ut[r * side + k] = n * 2 >= prover * prover ? sum / n : NaN
    }
  }
  return ut
}

const arealMinne = new Map()
export function skogI(minE, minN) {
  const hjorner = []
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j <= 4; j++) hjorner.push(utm32ToWgs84(minE + (i * FLIS_M) / 4, minN + (j * FLIS_M) / 4))
  }
  const lat = hjorner.map((p) => p.lat), lon = hjorner.map((p) => p.lon)
  const bbox = { south: Math.min(...lat), north: Math.max(...lat), west: Math.min(...lon), east: Math.max(...lon) }
  const maske = new Uint8Array(SIDE * SIDE)
  for (const nokkel of fliserForBbox(bbox)) {
    if (!arealMinne.has(nokkel)) {
      const fil = join(AREAL, `${nokkel}.bin`)
      arealMinne.set(nokkel, existsSync(fil)
        ? lesArealFlis(readFileSync(fil)).filter((f) => f.type === 'skog').map((f) => {
          const ringer = f.ringer.map((ring) => ring.map((p) => { const u = wgs84ToUtm32(p.lat, p.lon); return [u.e, u.n] }))
          const e = ringer[0].map((p) => p[0]), n = ringer[0].map((p) => p[1])
          const ytter = (v) => v.reduce(([a, b], x) => [Math.min(a, x), Math.max(b, x)], [Infinity, -Infinity])
          return { ringer, e: ytter(e), n: ytter(n) }
        })
        : [])
      if (arealMinne.size > 6) arealMinne.delete(arealMinne.keys().next().value)
    }
    for (const f of arealMinne.get(nokkel) ?? []) {
      if (f.e[1] < minE || f.e[0] > minE + FLIS_M || f.n[1] < minN || f.n[0] > minN + FLIS_M) continue
      rasteriser(f.ringer, maske, minE, minN + FLIS_M)
    }
  }
  return maske
}

async function medForsok(jobb) {
  for (let i = 1; ; i++) {
    try { return await jobb() } catch (e) {
      if (i === FORSOK) throw e
      await new Promise((ferdig) => { setTimeout(ferdig, 2000 * 2 ** i) })
    }
  }
}

async function fylkeRinger(nr) {
  const res = await fetch(`https://api.kartverket.no/kommuneinfo/v1/fylker/${nr}/omrade?utkoordsys=25832`)
  if (!res.ok) throw new Error(`Fylkesgrensen: HTTP ${res.status}`)
  const { omrade } = await res.json()
  const deler = omrade.type === 'MultiPolygon' ? omrade.coordinates : [omrade.coordinates]
  return deler
}

async function kjor() {
  const arg = (navn) => { const i = process.argv.indexOf(`--${navn}`); return i > 0 ? process.argv[i + 1] : null }
  const bareMaal = process.argv.includes('--mal')
  const fylke = arg('fylke')
  const sone = SONE33.has(fylke) || process.argv.includes('--sone33') ? 33 : 32
  const boks = arg('boks')?.split(',').map(Number)
  if (!fylke && boks?.length !== 4) throw new Error('Gi --fylke <nr> eller --boks minE,minN,maxE,maxN')
  const deler = fylke ? await fylkeRinger(fylke)
    : [[[[boks[0], boks[1]], [boks[2], boks[1]], [boks[2], boks[3]], [boks[0], boks[3]]]]]
  const punkter = deler.flat(2)
  const ytter = punkter.reduce((b, [e, n]) => ({
    minE: Math.min(b.minE, e), minN: Math.min(b.minN, n), maxE: Math.max(b.maxE, e), maxN: Math.max(b.maxN, n),
  }), { minE: Infinity, minN: Infinity, maxE: -Infinity, maxN: -Infinity })

  if (!bareMaal) mkdirSync(UT, { recursive: true })
  const start = Date.now()
  const tall = { ruter: 0, blokker: 0, feilet: 0, bytes: 0, storst: 0, fliser: 0, trinn: [0, 0, 0] }
  for (const [minE, minN] of fliserFor(ytter)) {
    const inne = new Uint8Array(SIDE * SIDE)
    for (const ringer of deler) rasteriser(ringer, inne, minE, minN + FLIS_M)
    if (!inne.includes(1)) continue
    const maske = skogI(minE, minN).map((v, i) => v & inne[i])
    if (!maske.includes(1)) continue
    const fil = join(UT, `${flisNavn(minE, minN)}.bin`)
    const ruter = existsSync(fil) ? lesFlis(gunzipSync(readFileSync(fil))).slice() : new Uint8Array(SIDE * SIDE)
    const ko = []
    for (let r = 0; r < SIDE; r += BLOKK) {
      for (let k = 0; k < SIDE; k += BLOKK) {
        let skog = false
        for (let j = 0; j < BLOKK && !skog; j++) skog = maske.subarray((r + j) * SIDE + k, (r + j) * SIDE + k + BLOKK).includes(1)
        if (skog) ko.push([r, k])
      }
    }
    await Promise.all(Array.from({ length: SAMTIDIG }, async () => {
      while (ko.length) {
        const [r0, k0] = ko.shift()
        const e = minE + k0 * RUTE_M, n = minN + FLIS_M - r0 * RUTE_M - BLOKK_M
        const boksen = { minE: e, minN: n, maxE: e + BLOKK_M, maxN: n + BLOKK_M }
        tall.blokker++
        let dom, dtm
        try {
          [dom, dtm] = await Promise.all(['dom', 'dtm'].map((m) => medForsok(() => fetchWCSDtm(boksen, PROVE_M, MODELL(m, sone), { timeoutMs: 90_000 }))))
        } catch (feil) {
          tall.feilet++
          console.warn(`  blokk ${e},${n} uteble: ${feil.message}`)
          continue
        }
        const h = snittHoyde(dom.data, dtm.data)
        for (let r = 0; r < BLOKK; r++) {
          for (let k = 0; k < BLOKK; k++) {
            const i = (r0 + r) * SIDE + k0 + k
            const v = h[r * BLOKK + k]
            if (!maske[i]) continue
            ruter[i] = Number.isFinite(v) ? kodeHoyde(v) : 0
            if (!ruter[i]) continue
            tall.ruter++
            tall.trinn[v < 2.5 ? 0 : v < 6 ? 1 : 2]++
          }
        }
      }
    }))
    if (!ruter.some(Boolean)) continue
    const pakket = gzipSync(kodeFlis(ruter), { level: 9 })
    tall.fliser++
    tall.bytes += pakket.length
    tall.storst = Math.max(tall.storst, pakket.length)
    if (!bareMaal) writeFileSync(fil, pakket)
    console.log(`  ${flisNavn(minE, minN)}: ${(pakket.length / 1000).toFixed(0)} kB, ${Math.round((Date.now() - start) / 1000)} s`)
  }
  const km2 = tall.ruter * RUTE_M ** 2 / 1e6
  const pst = (n) => `${Math.round((100 * n) / tall.ruter)} %`
  console.log(`\n${Math.round(km2)} km² skog i ${tall.fliser} fliser, ${(tall.bytes / 1e6).toFixed(2)} MB (største ${(tall.storst / 1000).toFixed(0)} kB)`)
  console.log(`under 2,5 m: ${pst(tall.trinn[0])}, 2,5–6 m: ${pst(tall.trinn[1])}, over 6 m: ${pst(tall.trinn[2])}`)
  console.log(`${tall.blokker} blokker på ${Math.round((Date.now() - start) / 1000)} s, ${tall.feilet} uteble`)
  if (!tall.ruter) throw new Error('Fant ingen skog med målt høyde')
  if (tall.feilet) throw new Error(`${tall.feilet} blokker uteble. Kjør på nytt, så fylles hullene.`)
  if (bareMaal) return
  const fliser = readdirSync(UT).filter((f) => f.endsWith('.bin')).map((f) => f.slice(0, -4)).sort()
  // Manifestet er cache-nøkkelen til flisene. Uten innholdet i den ville en ny bake med de
  // samme flisene aldri nådd en telefon som har lastet dem før.
  const sum = createHash('sha256')
  for (const f of fliser) sum.update(readFileSync(join(UT, `${f}.bin`)))
  writeFileSync(join(UT, 'manifest.json'), JSON.stringify({
    versjon: 1, flisM: FLIS_M, ruteM: RUTE_M, innhold: sum.digest('hex').slice(0, 12), fliser,
  }))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await kjor()

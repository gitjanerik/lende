#!/usr/bin/env node
// Baker Turrutebasen (fotruter og skiløyper) til statiske fliser i
// public/data/turruter/.
//
// WFS-en ble spurt direkte ved hvert kart-bygg og er målt til 8–25 s; den rakk
// aldri fram innen budsjettet, men holdt kartet ett sekund hver gang. Baken
// spør den samme tjenesten rute for rute i CI.
//
// WFS-en har et tak per svar og ingen pålitelig sideblading. Et svar som når
// taket deles derfor i fire mindre utsnitt til alle er under det — en rute i
// flere utsnitt kjennes igjen på id-en.
//
//   node scripts/bygg-turruter.mjs --mal            # mål, skriv ingenting
//   node scripts/bygg-turruter.mjs --bbox 59.5,9,60.5,11
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import {
  forenkleLinje, delPaaFliser, lengdeM, FLIS_LAT, FLIS_LON,
} from '../src/lib/n50StiPakke.js'
import { kodeTurruteFlis, VERSJON } from '../src/lib/turrutePakke.js'
import {
  buildTurruteUrl, parseFotruter, parseSkiloyper, erBatStrekk,
} from '../src/lib/turrutebasenFetcher.js'

export const TAK = 1000
const MIN_GRADER = 0.02
// Samme rutenett som havmasken: fastlandet.
export const LANDET = { south: 57.5, west: 4, north: 71.5, east: 32 }

const LAG = [
  { navn: 'fotruter', type: 'app:Fotrute', teller: /<app:Fotrute\b/g, parse: parseFotruter },
  { navn: 'skiløyper', type: 'app:Skiløype', teller: /<app:Skil[^\s>]*ype\b/g, parse: parseSkiloyper },
]

export function ruterIBbox(bbox) {
  const ut = []
  const la0 = Math.floor(bbox.south / FLIS_LAT) * FLIS_LAT
  const lo0 = Math.floor(bbox.west / FLIS_LON) * FLIS_LON
  for (let la = la0; la < bbox.north; la += FLIS_LAT) {
    for (let lo = lo0; lo < bbox.east; lo += FLIS_LON) {
      ut.push({ south: la, west: lo, north: la + FLIS_LAT, east: lo + FLIS_LON })
    }
  }
  return ut
}

export function delIFire(b) {
  const la = (b.south + b.north) / 2, lo = (b.west + b.east) / 2
  return [
    { south: b.south, west: b.west, north: la, east: lo },
    { south: b.south, west: lo, north: la, east: b.east },
    { south: la, west: b.west, north: b.north, east: lo },
    { south: la, west: lo, north: b.north, east: b.east },
  ]
}

// Tjeneren kan ha et lavere tak enn det vi ber om. Oppgir svaret flere treff
// enn det leverte, er det avkortet uansett hva vi telte.
export function erAvkortet(gml, antall, tak) {
  if (antall >= tak) return true
  const hode = gml.slice(0, 2000)
  const treff = Number((hode.match(/numberMatched="(\d+)"/) ?? [])[1])
  const levert = Number((hode.match(/numberReturned="(\d+)"/) ?? [])[1])
  return Number.isFinite(treff) && Number.isFinite(levert) && treff > levert
}

/**
 * Hent alt i et utsnitt, og del utsnittet når svaret når taket.
 * @param {(bbox) => Promise<string>} hentGml
 * @returns {Promise<{ruter: object[], kall: number}>}
 */
export async function hentUtsnitt(bbox, lag, hentGml, tak = TAK) {
  const gml = await hentGml(bbox)
  const antall = (gml.match(lag.teller) ?? []).length
  if (!erAvkortet(gml, antall, tak)) return { ruter: lag.parse(gml), kall: 1 }
  if (bbox.north - bbox.south < MIN_GRADER) {
    throw new Error(`${antall} ${lag.navn} i et utsnitt på ${MIN_GRADER}° — taket kan ikke deles unna`)
  }
  const ruter = []
  let kall = 1
  for (const del of delIFire(bbox)) {
    const r = await hentUtsnitt(del, lag, hentGml, tak)
    ruter.push(...r.ruter)
    kall += r.kall
  }
  return { ruter, kall }
}

export function tilLinje(rute, lagNavn) {
  if (lagNavn === 'skiløyper') {
    return { type: 'ski', lys: rute.belysning === 'JA', navn: rute.navn ?? null, ansvarlig: null }
  }
  return {
    type: 'fot', merket: rute.merking === 'JA', bat: erBatStrekk(rute.ruteFolger),
    navn: rute.navn ?? null, ansvarlig: rute.ansvarlig ?? null,
  }
}

// delPaaFliser kjenner bare N50-feltene; resten følger med herfra.
export function fordelPaaFliser(linje, fliser) {
  for (const d of delPaaFliser({ geometry: linje.geometry })) {
    let f = fliser.get(d.nokkel)
    if (!f) fliser.set(d.nokkel, (f = []))
    f.push({ ...linje, geometry: d.geometry })
  }
}

async function hentTekst(url, forsok = 4) {
  let sist
  for (let i = 0; i < forsok; i++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(120000),
        headers: { 'User-Agent': 'turkart-bake/1.0 (statisk flis-bake)' },
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const tekst = await res.text()
      if (/ExceptionReport/i.test(tekst.slice(0, 2000))) throw new Error(`WFS-unntak: ${tekst.slice(0, 300)}`)
      return tekst
    } catch (e) {
      sist = e
      await new Promise(r => setTimeout(r, 2000 * (i + 1)))
    }
  }
  throw sist
}

if (import.meta.url === (process.argv[1] ? `file://${process.argv[1]}` : '')) {
  const args = process.argv.slice(2)
  const argVal = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null }
  const MAL = args.includes('--mal')
  const TOLERANSE = Number(argVal('--toleranse') ?? 3)
  const SAMTIDIG = Number(argVal('--samtidig') ?? 3)
  const bboxArg = argVal('--bbox')
  let omrade = LANDET
  if (bboxArg) {
    const [south, west, north, east] = bboxArg.split(',').map(Number)
    omrade = { south, west, north, east }
    if (![south, west, north, east].every(Number.isFinite)) {
      console.error('--bbox sør,vest,nord,øst')
      process.exit(1)
    }
  }
  const UT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'data', 'turruter')
  const t0 = Date.now()
  try {
    const ruter = ruterIBbox(omrade)
    console.log(`Baker Turrutebasen: ${ruter.length} ruter i rutenettet, ${TOLERANSE} m forenkling${MAL ? ' (bare måling)' : ''}`)
    const fliser = new Map()
    const stat = {}
    for (const lag of LAG) {
      const sett = new Set()
      let kall = 0, km = 0, delt = 0, neste = 0
      const hentGml = (bbox) => hentTekst(buildTurruteUrl(bbox, { count: TAK, type: lag.type }))
      const arbeider = async () => {
        while (neste < ruter.length) {
          const rute = ruter[neste++]
          const r = await hentUtsnitt(rute, lag, hentGml)
          kall += r.kall
          if (r.kall > 1) delt++
          for (const ru of r.ruter) {
            if (sett.has(ru.id)) continue
            sett.add(ru.id)
            const g = forenkleLinje(ru.geometry, TOLERANSE)
            if (g.length < 2) continue
            km += lengdeM(g) / 1000
            fordelPaaFliser({ ...tilLinje(ru, lag.navn), geometry: g }, fliser)
          }
          if (neste % 50 === 0) console.log(`  ${lag.navn}: ${neste}/${ruter.length} ruter, ${sett.size} linjer`)
        }
      }
      await Promise.all(Array.from({ length: SAMTIDIG }, arbeider))
      stat[lag.navn] = { linjer: sett.size, km: Math.round(km), kall, delt }
      console.log(`${lag.navn}: ${sett.size.toLocaleString('no')} linjer · ${Math.round(km).toLocaleString('no')} km · ${kall} kall (${delt} ruter delt)`)
    }
    // Et tomt svar for hele landet er en tjeneste som er nede, ikke et land uten ruter.
    if (!bboxArg && stat.fotruter.linjer < 1000) throw new Error(`bare ${stat.fotruter.linjer} fotruter for hele landet — skriver ingenting`)
    if (!fliser.size) throw new Error('ingen fliser å skrive')

    if (!MAL) {
      rmSync(UT, { recursive: true, force: true })
      mkdirSync(UT, { recursive: true })
    }
    let bytes = 0, gz = 0, storst = 0
    const nokler = [...fliser.keys()].sort()
    for (const nokkel of nokler) {
      const pakket = kodeTurruteFlis(fliser.get(nokkel))
      if (!MAL) writeFileSync(join(UT, `${nokkel}.bin`), pakket)
      bytes += pakket.length
      gz += gzipSync(pakket).length
      if (pakket.length > storst) storst = pakket.length
    }
    if (!MAL) {
      writeFileSync(join(UT, 'manifest.json'), JSON.stringify({
        versjon: VERSJON, toleranseM: TOLERANSE, fliser: nokler,
        fotruter: stat.fotruter.linjer, skiloyper: stat['skiløyper'].linjer,
      }))
    }
    console.log(`${nokler.length} fliser · ${(bytes / 1e6).toFixed(2)} MB (${(gz / 1e6).toFixed(2)} MB gzip) · største ${(storst / 1024).toFixed(0)} KB · ${Math.round((Date.now() - t0) / 1000)} s`)
    console.log(MAL ? '--mal: ingenting skrevet' : `→ ${UT}`)
  } catch (e) {
    console.error(`\nFEILET: ${e.message}`)
    process.exit(1)
  }
}

// FASIT-suiten: bygg ekte kart for et fast sett steder, mål dem, og sjekk
// invarianter + avvik mot lagret baseline.
//
// Dette er sikkerhetsnettet enhetstestene ikke kan være: de dyre feilene i
// kart-pipelinen oppstår når fem autoritative kilder settes sammen på ekte
// geografi. Suiten krever nett (Overpass, Kartverket WCS, N50, Sjøkart,
// Turrutebasen) og kjører derfor i CI, ikke i `npm run test`.
//
// Kjør:
//   node scripts/fasit-kart.js                    # alle steder, sjekk mot fasit
//   node scripts/fasit-kart.js vardasen gjende    # bare noen
//   node scripts/fasit-kart.js --oppdater         # skriv ny fasit (etter en
//                                                 # BEVISST endring — les diffen)
//   node scripts/fasit-kart.js --json rapport.json
//
// Exit-kode 1 = brudd på en invariant eller avvik fra fasit. Exit 2 = bygging
// feilet (nett), som IKKE er en kode-regresjon.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildMapHeadless } from '../mcp/headless.js'
import { lesKartGeometri, sjekkInvarianter, avvikMotBaseline, ikkeSammenlignbar, turrutebasenFeil } from '../src/lib/kartFasit.js'
import { harEkteDem } from './kartcache-nokkel.mjs'
import { STEDER } from './fasit/steder.js'

const NYTT_FORSOK_MS = 20_000

const __dirname = dirname(fileURLToPath(import.meta.url))
const FASIT_FIL = resolve(__dirname, 'fasit', 'baseline.json')

const argv = process.argv.slice(2)
const oppdater = argv.includes('--oppdater')
const jsonIdx = argv.indexOf('--json')
const jsonUt = jsonIdx >= 0 ? argv[jsonIdx + 1] : null
// `--osm fliser` bygger fra de bakte OSM-flisene i stedet for Overpass —
// fase 2 i docs/PLAN_OSM_UAVHENGIG.md sin verifisering: samme kart, samme fasit.
// `--osm-base <url>` peker på en bake som ikke er lastet opp (CI).
const osmIdx = argv.indexOf('--osm')
const osmKilde = osmIdx >= 0 ? argv[osmIdx + 1] : 'overpass'
const baseIdx = argv.indexOf('--osm-base')
const osmFlisBase = baseIdx >= 0 ? argv[baseIdx + 1] : undefined
// `--mot <rapport.json>`: sammenlign med en annen kjørings metrikker i stedet for
// den lagrede fasiten. Fliser mot Overpass SAMME dag måler transporten alene;
// mot baseline.json ville hver OSM-redigering siden sist sett ut som et avvik.
const motIdx = argv.indexOf('--mot')
const motFil = motIdx >= 0 ? argv[motIdx + 1] : null
const verdiIdx = new Set([jsonIdx, osmIdx, baseIdx, motIdx].filter(i => i >= 0).map(i => i + 1))
const valgte = argv.filter((a, i) => !a.startsWith('--') && !verdiIdx.has(i))
if (oppdater && osmKilde !== 'overpass') {
  console.error('--oppdater skriver fasiten, og fasiten er Overpass-pipelinen. Kjør den uten --osm.')
  process.exit(2)
}
const steder = valgte.length ? STEDER.filter(s => valgte.includes(s.id)) : STEDER

if (!steder.length) {
  console.error(`Ingen steder matchet. Gyldige: ${STEDER.map(s => s.id).join(', ')}`)
  process.exit(2)
}

const referanse = motFil
  ? Object.fromEntries(JSON.parse(readFileSync(motFil, 'utf8')).map(r => [r.id, r]))
  : null
const fasit = referanse
  ? Object.fromEntries(Object.values(referanse).filter(r => r.metrikker).map(r => [r.id, r.metrikker]))
  : lesFasit()
const rapport = []
let brudd = 0
let byggFeil = 0
let ikkeMaalt = 0

for (const sted of steder) {
  console.log(`\n${'─'.repeat(66)}\n▶ ${sted.navn}  (${sted.halfKm * 2} km)  — ${sted.hvorfor}`)
  let svg = null
  let kildefeil = null
  const t0 = Date.now()
  try {
    const bygg = () => buildMapHeadless({
      lat: sted.lat, lon: sted.lon, halfKm: sted.halfKm,
      // Fast detaljnivå: tetthets-sonderingen kan ellers justere bredden mellom
      // kjøringer, og da måler vi ikke samme kart som fasiten.
      detaljNivaa: 'full',
      tetthetAv: true,
      osmKilde,
      osmFlisBase,
    })
    let bygget = await bygg()
    kildefeil = turrutebasenFeil(bygget)
    if (kildefeil) {
      console.log(`  ${kildefeil} — prøver igjen om ${NYTT_FORSOK_MS / 1000} s`)
      await new Promise(r => setTimeout(r, NYTT_FORSOK_MS))
      bygget = await bygg().catch((e) => {
        console.log(`  andre bygging feilet (${e.message}), bruker den første`)
        return bygget
      })
      kildefeil = turrutebasenFeil(bygget)
    }
    if (osmKilde !== 'overpass') console.log(`  OSM fra ${bygget.osmKilde}`)
    svg = bygget.svg
  } catch (e) {
    console.error(`  ✗ bygging feilet: ${e.message}`)
    byggFeil++
    rapport.push({ id: sted.id, byggFeil: e.message })
    continue
  }
  const sekunder = ((Date.now() - t0) / 1000).toFixed(0)

  // Mot en annen kjøring måles transporten, og de to kjøringene henter hvert
  // sitt DEM: svarer ikke Kartverket i den ene, er forskjellen ikke OSM sin.
  const ekteDem = harEkteDem(svg)
  const uMaalt = (referanse ? ikkeSammenlignbar(referanse[sted.id], ekteDem) : null) ?? kildefeil
  if (referanse && uMaalt && !ekteDem) {
    console.log(`  bygget i ${sekunder} s · ${(svg.length / 1024).toFixed(0)} KB`)
    console.log(`  – ikke målt: ${uMaalt}`)
    ikkeMaalt++
    rapport.push({ id: sted.id, navn: sted.navn, ekteDem, ikkeMaalt: uMaalt })
    continue
  }

  const geo = lesKartGeometri(svg)
  const { brudd: invariantBrudd, advarsler, metrikker } = sjekkInvarianter(geo, sted.forvent)
  const avvik = oppdater || uMaalt ? [] : avvikMotBaseline(metrikker, fasit[sted.id])

  console.log(`  bygget i ${sekunder} s · ${(svg.length / 1024).toFixed(0)} KB`)
  console.log(`  ${formatterMetrikker(metrikker)}`)

  for (const b of invariantBrudd) console.log(`  ✗ BRUDD: ${b}`)
  for (const a of advarsler) console.log(`  ⚠ ${a}`)
  for (const a of avvik) {
    console.log(`  ✗ AVVIK ${a.felt}: fasit ${a.fasit} → nå ${a.naa} (${a.avvikPst > 0 ? '+' : ''}${a.avvikPst} %)`)
  }
  if (uMaalt) {
    console.log(`  – ikke sammenlignet${kildefeil && oppdater ? ', og fasiten er ikke endret' : ''}: ${uMaalt}`)
    ikkeMaalt++
  } else if (!invariantBrudd.length && !avvik.length) console.log('  ✓ alt innenfor fasit')

  brudd += invariantBrudd.length + avvik.length
  rapport.push({
    id: sted.id, navn: sted.navn, ekteDem, metrikker, invariantBrudd, advarsler, avvik,
    ...(uMaalt ? { ikkeMaalt: uMaalt } : {}),
    ...(kildefeil ? { kildefeil } : {}),
    sekunder: Number(sekunder),
  })
  if (oppdater && !kildefeil) fasit[sted.id] = metrikker
}

if (oppdater) {
  mkdirSync(dirname(FASIT_FIL), { recursive: true })
  writeFileSync(FASIT_FIL, `${JSON.stringify(fasit, null, 2)}\n`)
  console.log(`\nSkrev ny fasit: ${FASIT_FIL}`)
}
if (jsonUt) writeFileSync(jsonUt, `${JSON.stringify(rapport, null, 2)}\n`)

console.log(`\n${'═'.repeat(66)}`)
if (byggFeil) console.log(`${byggFeil} sted(er) kunne ikke bygges (nett?) — ikke regnet som regresjon`)
if (ikkeMaalt) console.log(`${ikkeMaalt} kart kunne ikke sammenlignes — ikke regnet som avvik`)
if (brudd) {
  console.log(`✗ ${brudd} brudd/avvik. Er endringen bevisst: les diffen, og kjør --oppdater.`)
  process.exit(1)
}
const bygget = steder.length - byggFeil
const maalt = bygget - ikkeMaalt
if (!maalt) {
  console.log(`✗ ingen av ${steder.length} kart kunne ${bygget ? 'sammenlignes' : 'bygges'} — ingenting er målt`)
  process.exit(2)
}
if (oppdater) console.log(`✓ fasit oppdatert for ${maalt} av ${steder.length} kart`)
else if (maalt < steder.length) console.log(`✓ ingen brudd eller avvik i ${maalt} av ${steder.length} kart — resten er ikke målt`)
else console.log('✓ ingen brudd, ingen avvik')
if (byggFeil) process.exit(2)

function lesFasit() {
  try {
    return JSON.parse(readFileSync(FASIT_FIL, 'utf8'))
  } catch {
    console.log('(ingen lagret fasit ennå — kjør med --oppdater for å opprette)')
    return {}
  }
}

function formatterMetrikker(m) {
  return [
    `vann ${(m.vannAndel * 100).toFixed(1)} % (${m.vannFlater} flater, ${m.vannHull} hull)`,
    `elv ${m.elvKm} km`,
    `veg ${(m.vegetasjonAndel * 100).toFixed(1)} %`,
    `kontur ${m.konturKm} km`,
    `sti ${m.stiKm} km`,
    `vei ${m.vegKm} km`,
    `broer ${m.broer}`,
  ].join(' · ')
}

// Baker landemerkene:
//   former     formene som er utledet av laserdata  → src/lib/landemerker/former.json
//   utsnitt    det lille kartet bak bygget i «Om»    → public/landemerker/<id>.json
//   attribusjon  tabellene i ATTRIBUTION.md, uten nett
// Bruk: node scripts/bak-landemerker.mjs [former|utsnitt|attribusjon|alt] [id …]
// Trenger nett mot Kartverket, og utsnittene også mot OSM-flisene.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { ShapeUtils, Vector2 } from 'three'
import { LANDEMERKER, MANGLER, GODKJENTE_LISENSER, landemerkerPaaArket } from '../src/lib/landemerker/register.js'
import { utledForm, pakkForm } from '../src/lib/landemerker/takform.js'
import { fetchWCSDtm } from '../src/lib/demFetcher.js'
import { utm32ToWgs84 } from '../src/lib/utm.js'
import { buildMapHeadless } from '../mcp/headless.js'

const FORMER = new URL('../src/lib/landemerker/former.json', import.meta.url)
const UTSNITT = new URL('../public/landemerker/', import.meta.url)
// Sone 33 dekker hele landet, men må regnes om. Sone 32 stopper sør for Nord-Norge.
const WCS = (t, sone) => ({
  url: `https://wcs.geonorge.no/skwms1/wcs.hoyde-${t}-nhm-258${sone}`, coverage: `NHM_${t.toUpperCase()}_258${sone}`,
  bboxCrs: 'EPSG:25832', ...(sone === 33 && { responseCrs: 'EPSG:25832' }),
})
const KANT = 4

const [hva, ...ider] = process.argv.slice(2)
const valgt = LANDEMERKER.filter((l) => !ider.length || ider.includes(l.id))

async function flereForsok(fn) {
  for (let i = 0; ; i++) {
    try { return await fn() } catch (e) {
      if (i === 3) throw e
      await new Promise((ferdig) => { setTimeout(ferdig, 4000 * (i + 1)) })
    }
  }
}

function inni(ring, [x, y]) {
  let inne = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inne = !inne
  }
  return inne
}

async function bakForm(l) {
  const alle = l.fot.flat()
  const u0 = Math.floor(Math.min(...alle.map((p) => p[0]))) - KANT, v0 = Math.floor(Math.min(...alle.map((p) => p[1]))) - KANT
  const b = Math.ceil(Math.max(...alle.map((p) => p[0]))) + KANT - u0, h = Math.ceil(Math.max(...alle.map((p) => p[1]))) + KANT - v0
  const c = Math.cos((l.vinkel * Math.PI) / 180), s = Math.sin((l.vinkel * Math.PI) / 180)
  const utm = (u, v) => [l.midt[0] + u * c - v * s, l.midt[1] + u * s + v * c]
  const hj = [utm(u0, v0), utm(u0 + b, v0), utm(u0, v0 + h), utm(u0 + b, v0 + h)]
  const bb = {
    minE: Math.floor(Math.min(...hj.map((p) => p[0]))), minN: Math.floor(Math.min(...hj.map((p) => p[1]))),
    maxE: Math.ceil(Math.max(...hj.map((p) => p[0]))), maxN: Math.ceil(Math.max(...hj.map((p) => p[1]))),
  }
  const B = bb.maxE - bb.minE, H = bb.maxN - bb.minN
  const [dom, dtm] = await Promise.all(['dom', 'dtm'].map((t) => flereForsok(() => fetchWCSDtm(bb, 1, WCS(t, l.midt[1] > 7.2e6 ? 33 : 32), {}))))
  const hoyde = new Float32Array(b * h).fill(NaN)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      const p = [u0 + x + 0.5, v0 + y + 0.5]
      if (!l.fot.some((r) => inni(r, p))) continue
      const [e, n] = utm(...p)
      const i = Math.min(H - 1, Math.floor(bb.maxN - n)) * B + Math.min(B - 1, Math.floor(e - bb.minE))
      if (dom.data[i] - dtm.data[i] > (l.laser.minst ?? 5)) hoyde[y * b + x] = dom.data[i]
    }
  }
  const form = utledForm({ b, h, hoyde }, { avvik: 1.2, minFlateM2: 50, tolM: 1.8, ...l.laser.valg })
  const v2 = (r) => r.map(([x, y]) => new Vector2(x, y))
  return pakkForm(form, { origo: [u0, v0], triangulate: (ytre, hull) => ShapeUtils.triangulateShape(v2(ytre), hull.map(v2)) })
}

// En innsjø følger med i hel størrelse, og Mjøsa alene er 600 kB. Ringene klippes litt utenfor arket.
function klippFlater(svg, b, h, marg = 20) {
  const kanter = [[0, -marg, 1], [0, b + marg, -1], [1, -marg, 1], [1, h + marg, -1]]
  const klipp = (ring) => kanter.reduce((r, [akse, grense, fortegn]) => r.flatMap((p, i) => {
    const q = r[(i + 1) % r.length], dp = (p[akse] - grense) * fortegn, dq = (q[akse] - grense) * fortegn
    const snitt = () => p.map((v, k) => Math.round((v + ((q[k] - v) * dp) / (dp - dq)) * 10) / 10)
    return [...(dp >= 0 ? [p] : []), ...((dp >= 0) !== (dq >= 0) ? [snitt()] : [])]
  }), ring)
  return svg.replace(/<path d="([^"]{5000,})"(?=[^>]*fill-rule="evenodd")/g, (hele, d) => {
    if (/[^MLZ\d.,\s-]/.test(d)) return hele
    const ringer = d.split('Z').map((r) => r.match(/-?[\d.]+,-?[\d.]+/g)?.map((p) => p.split(',').map(Number)))
    const ny = ringer.filter(Boolean).map(klipp).filter((r) => r.length > 2)
    return `<path d="${ny.map((r) => `M${r.map((p) => p.join(',')).join('L')}Z`).join(' ')}"`
  })
}

async function bakUtsnitt(l) {
  const [lon, lat] = (() => { const p = utm32ToWgs84(...l.midt); return [p.lon, p.lat] })()
  const r = Math.max(...l.fot.flat().map((p) => Math.hypot(...p)))
  const kart = await flereForsok(async () => {
    const k = await buildMapHeadless({ lat, lon, halfKm: Math.max(0.2, (r + 90) / 1000), osm: 'krev', osmKilde: 'auto', detaljNivaa: 'full' })
    if (/synthetic/.test(k.dem.source)) throw new Error('terrenget er syntetisk, Kartverket svarte ikke')
    return k
  })
  const { widthM, heightM, utmBbox: { minE, minN } } = kart.meta
  const meta = { minE, minN, widthM, heightM }
  if (!landemerkerPaaArket(meta).some((q) => q.id === l.id)) throw new Error('bygget får ikke plass i utsnittet')
  const { cols, rows, transform, noData, resolution, source, data } = kart.dem
  const ut = { meta, dem: { cols, rows, transform, noData, resolution, source, data: Array.from(data, (v) => Math.round(v * 10)) }, svg: klippFlater(kart.svg, widthM, heightM) }
  mkdirSync(UTSNITT, { recursive: true })
  const tekst = JSON.stringify(ut)
  writeFileSync(new URL(`${l.id}.json`, UTSNITT), tekst)
  return tekst.length
}

let feil = 0
if (hva === 'former' || hva === 'alt') {
  const former = JSON.parse(readFileSync(FORMER, 'utf8'))
  for (const l of valgt.filter((q) => q.laser)) {
    try {
      former[l.id] = await bakForm(l)
      console.log(`${l.id}: ${former[l.id].tak.length / 9} takflater, ${former[l.id].vegger.length / 8} vegger`)
    } catch (e) { feil++; console.error(`${l.id}: ${e.message}`) }
  }
  writeFileSync(FORMER, `${JSON.stringify(former)}\n`)
}
if (hva === 'utsnitt' || hva === 'alt') {
  for (const l of valgt) {
    try { console.log(`${l.id}: utsnitt ${Math.round(await bakUtsnitt(l) / 1024)} kB`) } catch (e) { feil++; console.error(`${l.id}: ${e.message}`) }
  }
}
if (hva === 'attribusjon' || hva === 'alt') {
  const fil = new URL('../ATTRIBUTION.md', import.meta.url)
  const mellom = (t, navn, rader) => t.replace(new RegExp(`(<!-- ${navn} -->\\n)[\\s\\S]*?(<!-- /${navn} -->)`), (_, a, b) => `${a}${rader.join('\n')}\n${b}`)
  let t = readFileSync(fil, 'utf8')
  t = mellom(t, 'modeller', ['| Bygg | By | Modell | Opphav | Lisens |', '|---|---|---|---|---|', ...LANDEMERKER.map((l) => {
    const lis = GODKJENTE_LISENSER[l.lisens]
    return `| ${l.navn} | ${l.by} | ${l.laser ? 'Utledet av laserdata' : 'Bygget for hånd etter mål i laserdata'} | ${l.skaper}. ${l.kilde} | [${lis.navn}](${lis.url}) |`
  })])
  t = mellom(t, 'mangler', ['| Bygg | By | Hvorfor |', '|---|---|---|', ...MANGLER.map((m) => `| ${m.navn} | ${m.by} | ${m.hvorfor} |`)])
  writeFileSync(fil, t)
}
process.exit(feil ? 1 : 0)

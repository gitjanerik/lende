#!/usr/bin/env node
// Måler det autofliser (v10.1.0, docs/PLAN_V10.md «Etter v10») må vite før noe
// bygges: hva en flis koster når den bare ligger i kartflatas indeks, og hvor
// fort lagringen vokser. Bygger ekte 8 km-fliser headless, legger 1/4/9/16 av
// dem i IndexedDB og åpner arket i mobil-Chromium.
//
//   npm run build && node scripts/probe-autofliser.mjs [--ut=<katalog>] [--steder=a,b]
//
// Krever nett til OSM-flisene (lende-proxy) og Kartverket WCS. Tallene er
// minne (PSS for renderer-prosessen, JS-heap, DOM-noder) og byte — ikke tid:
// Chromium her er uten GPU, så millisekunder sier lite om en telefon.

import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'

const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d
const UT = arg('ut', 'tmp/probe-autofliser')
const PORT = 5191
const BASE = `http://localhost:${PORT}/lende`
const ANTALL = arg('antall', '1,4,9,16').split(',').map(Number)
const STEDER = {
  vardasen: [59.813746, 10.414616],     // skog og forstad
  oslo: [59.9139, 10.7522],             // by: tyngste ark
  rondvassbu: [61.878, 9.796],          // høyfjell: letteste
  henningsvaer: [68.154, 14.201],       // skjærgård
}
const valgt = arg('steder', Object.keys(STEDER).join(',')).split(',')
const sov = (ms) => new Promise((ok) => setTimeout(ok, ms))
const mb = (b) => Math.round(b / 1e5) / 10

if (!existsSync('dist/index.html')) { console.log('dist/ mangler — kjør npm run build først'); process.exit(1) }
mkdirSync(UT, { recursive: true })

// ---------- 1) Ekte fliser ----------
const { buildMapHeadless } = await import('../mcp/headless.js')
const { pakkLagretDem } = await import('../src/lib/demSampling.js')
const stille = console.error
for (const navn of valgt) {
  const fil = join(UT, `${navn}.svg`)
  if (existsSync(fil)) continue
  const [lat, lon] = STEDER[navn]
  console.error = () => {}
  const b = await buildMapHeadless({ lat, lon, halfKm: 4, osmKilde: 'fliser', tetthetAv: true })
  console.error = stille
  const dem = pakkLagretDem(b.dem).pakketDem
  writeFileSync(fil, b.svg)
  writeFileSync(join(UT, `${navn}.dem`), Buffer.from(dem.buffer))
  writeFileSync(join(UT, `${navn}.dem.json`), JSON.stringify({ ...dem, buffer: undefined }))
}

// ---------- 2) Chromium ----------
const preview = spawn(process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--outDir', 'dist'],
  { stdio: 'ignore' })
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(`${BASE}/`)).ok) break } catch { /* ikke oppe ennå */ }
  await sov(500)
}
const browser = await chromium.launch({
  executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined,
})
const bcdp = await browser.newBrowserCDPSession()

function pss(pid) {
  try { return Number(/^Pss:\s+(\d+)/m.exec(readFileSync(`/proc/${pid}/smaps_rollup`, 'utf8'))[1]) * 1024 } catch { return 0 }
}
// Den tyngste rendereren er sida; Chromium holder også en ledig i reserve.
async function rendererPss() {
  const { processInfo } = await bcdp.send('SystemInfo.getProcessInfo')
  return Math.max(0, ...processInfo.filter((p) => p.type === 'renderer').map((p) => pss(p.id)))
}

// Flisene legges i en firkant rundt den aktive, nærmeste først.
function celler(n) {
  const alle = []
  for (let rad = -2; rad <= 2; rad++) for (let kol = -2; kol <= 2; kol++) alle.push([kol, rad])
  return alle.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)).slice(0, n)
}

async function maal(navn, n) {
  const ctx = await browser.newContext({
    viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true,
    serviceWorkers: 'block',
  })
  await ctx.route((url) => url.hostname !== 'localhost', (r) => r.abort())
  await ctx.route('**/probe-fil/*', (r) => {
    const f = join(UT, new URL(r.request().url()).pathname.split('/').pop())
    r.fulfill({ body: readFileSync(f), contentType: 'application/octet-stream' })
  })
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
  const feil = []
  page.on('pageerror', (e) => feil.push(e.message))
  await page.goto(`${BASE}/om`)
  const lagringFor = await page.evaluate(async () => (await navigator.storage.estimate()).usage)
  const ID = `probe-${navn}`
  const post = await page.evaluate(async ([base, navn, id, celler]) => {
    const ark = await (await fetch(`${base}/probe-fil/${navn}.svg`)).text()
    const buffer = await (await fetch(`${base}/probe-fil/${navn}.dem`)).arrayBuffer()
    const demHode = await (await fetch(`${base}/probe-fil/${navn}.dem.json`)).json()
    const treff = /data-meta='([^']*)'/.exec(ark)
    const meta = JSON.parse(treff[1])
    const u = meta.utmBbox, b = meta.bbox
    const bw = u.maxE - u.minE, bh = u.maxN - u.minN
    const dLon = b.east - b.west, dLat = b.north - b.south
    const db = await new Promise((ok, nei) => {
      const r = indexedDB.open('lende-maps'); r.onsuccess = () => ok(r.result); r.onerror = () => nei(r.error)
    })
    for (const [kol, rad] of celler) {
      const midt = !kol && !rad
      const utmBbox = { minE: u.minE + kol * bw, maxE: u.maxE + kol * bw, minN: u.minN + rad * bh, maxN: u.maxN + rad * bh }
      const bbox = { west: b.west + kol * dLon, east: b.east + kol * dLon, south: b.south + rad * dLat, north: b.north + rad * dLat }
      const svg = ark.replace(treff[0], `data-meta='${JSON.stringify({ ...meta, utmBbox, bbox })}'`)
      const p = {
        id: midt ? id : `${id}-${kol}-${rad}`, navn: 'Probe', svg, opprettet: Date.now(),
        dem: { ...demHode, buffer: buffer.slice(0) },
        bbox, utmBbox, center: { lat: (bbox.south + bbox.north) / 2, lon: (bbox.west + bbox.east) / 2 },
        equidistanceM: meta.equidistance, isAuto: !midt, partial: false, annotations: [], tracks: [],
      }
      await new Promise((ok, nei) => {
        const t = db.transaction(['maps', 'meta'], 'readwrite')
        t.objectStore('maps').put(p)
        const { svg: _s, dem: _d, annotations: _a, tracks: _t, ...lett } = p
        t.objectStore('meta').put({ ...lett, hasDem: true, sizeBytes: svg.length + buffer.byteLength, antallStier: 0, antallStedsmerker: 0 })
        t.oncomplete = ok; t.onerror = () => nei(t.error)
      })
    }
    db.close()
    return { svgTegn: ark.length, demByte: buffer.byteLength, breddeM: Math.round(bw) }
  }, [BASE, navn, ID, celler(n)])
  await sov(1500)
  const lagringEtter = await page.evaluate(async () => (await navigator.storage.estimate()).usage)

  const t0 = Date.now()
  await page.goto(`${BASE}/kart/${ID}`)
  await page.waitForFunction(() => !!document.querySelector('[data-kartflate]')?.kartflate, null, { timeout: 60000 })
  // Arket telles i celler: i indeksen står bare flisene nær utsnittet (v10.0.4).
  const kom = await page.waitForFunction((n) => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera
    const celler = ((k.grenser[2] - k.grenser[0]) / k.breddeM) * ((k.grenser[3] - k.grenser[1]) / k.hoydeM)
    return Math.round(celler) >= n
  }, n, { timeout: 180000 }).then(() => true, () => false)
  const innS = (Date.now() - t0) / 1000
  await sov(6000)   // relieff og navnevalg setter seg
  await cdp.send('HeapProfiler.collectGarbage')
  await sov(500)
  const heap = (await cdp.send('Runtime.getHeapUsage')).usedSize
  const dom = await cdp.send('Memory.getDOMCounters')
  const rss = await rendererPss()
  const t = await page.evaluate(() => {
    const kf = document.querySelector('[data-kartflate]').kartflate
    return { fliser: kf.fliser.length, montert: kf.tilstand.montert, totalt: kf.tilstand.totalt, s: kf.kamera.s }
  })
  await ctx.close()
  return {
    sted: navn, fliser: t.fliser, bedt: n, kom, breddeM: post.breddeM,
    svgMB: mb(post.svgTegn), demMB: mb(post.demByte),
    lagringMB: mb(lagringEtter - lagringFor),
    rendererMB: mb(rss), heapMB: mb(heap), noderIMinnet: dom.nodes, blader: t.totalt, montert: t.montert,
    innS: Math.round(innS * 10) / 10, feil: feil.length,
  }
}

const rader = []
try {
  for (const navn of valgt) for (const n of ANTALL) {
    const r = await maal(navn, n)
    rader.push(r)
    console.log(JSON.stringify(r))
  }
} finally {
  await browser.close()
  preview.kill()
}

// Per celle: stigningen fra minste til største ark. `fliser` er de som står i
// indeksen; resten av arket ligger bare i lagringen.
console.log('\nPer celle i arket utover den første:')
for (const navn of valgt) {
  const mine = rader.filter((r) => r.sted === navn && r.kom)
  if (mine.length < 2) continue
  const a = mine[0], b = mine[mine.length - 1], d = b.bedt - a.bedt
  const per = (k) => Math.round((b[k] - a[k]) / d * 10) / 10
  console.log(`  ${navn.padEnd(13)} renderer ${per('rendererMB')} MB · JS-heap ${per('heapMB')} MB · lagring ${per('lagringMB')} MB · ` +
    `${Math.round((b.noderIMinnet - a.noderIMinnet) / d)} noder i minnet · ${b.fliser} av ${b.bedt} i indeksen`)
}
writeFileSync(join(UT, 'resultat.json'), JSON.stringify(rader, null, 2))

#!/usr/bin/env node
// Paritet mellom appen og kartflata (lib/kartflate): samme kart åpnes i begge,
// appen flyttes med ekte berøring til fem utsnitt, betaen stilles på nøyaktig
// samme utsnitt, og de to bildene sammenliknes piksel for piksel. Krommet
// skjules i begge. Navnene måles for seg: de velges av to ulike regler.
//
//   node scripts/paritet-beta.mjs [--dist=dist] [--kart=<svg>] [--ut=<mappe>] [--tak=<prosent>]
//
// Kjører mot dist/ — `npm run build` først. Med `--ut` lagres bildene og et
// avviksbilde per utsnitt. Høydemodellen er syntetisk, så relieffet ikke
// avhenger av Kartverket.

import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const arg = (navn) => process.argv.find((a) => a.startsWith(`--${navn}=`))?.slice(navn.length + 3)
const DIST = arg('dist') ?? 'dist'
const KART = arg('kart') ?? `${DIST}/maps/vardasen.svg`
const UT = arg('ut') ?? null
const TAK = Number(arg('tak') ?? 1)
const PORT = 5191
const BASE = `http://localhost:${PORT}/lende`
const ID = 'paritet'
const sov = (ms) => new Promise((ok) => setTimeout(ok, ms))

if (!existsSync(`${DIST}/beta/index.html`) || !existsSync(KART)) {
  console.log(`${DIST}/beta/index.html eller ${KART} mangler — kjør npm run build først`)
  process.exit(1)
}
if (await fetch(`${BASE}/beta/`).then(() => true, () => false)) {
  console.log(`Port ${PORT} svarer allerede — stopp den gamle forhåndsvisningen først`)
  process.exit(1)
}
const preview = spawn(process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--outDir', DIST],
  { stdio: 'ignore', detached: false })
process.on('exit', () => preview.kill())
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(`${BASE}/beta/`)).ok) break } catch { /* ikke oppe ennå */ }
  await sov(500)
}

const browser = await chromium.launch({
  executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined,
})
const ctx = await browser.newContext({
  viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true,
  serviceWorkers: 'block',
})
const app = await ctx.newPage()
const beta = await ctx.newPage()
const maaler = await ctx.newPage()
const feil = []
for (const [navn, side] of [['appen', app], ['betaen', beta]]) side.on('pageerror', (e) => feil.push(`${navn}: ${e.message}`))

const SKJUL_APP = '* { outline: none !important } *:not(:has(svg.isom-map)):not(svg.isom-map):not(svg.isom-map *) { visibility: hidden !important }'
const SKJUL_BETA = '* { outline: none !important } *:not(:has(.ark)):not(.ark):not(.ark *) { visibility: hidden !important }'
const UTEN_NAVN = ' svg text { visibility: hidden !important }'

async function seed() {
  await app.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  await app.waitForFunction(async () => (await indexedDB.databases()).some((d) => d.name === 'lende-maps'), null, { timeout: 30000 })
  await app.evaluate(async ([id, svg]) => {
    const meta = JSON.parse(/data-meta='([^']*)'/.exec(svg)[1])
    const cols = Math.round(meta.widthM / 10), rows = Math.round(meta.heightM / 10)
    const hoyder = new Float32Array(cols * rows)
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      hoyder[r * cols + c] = 180 + 90 * Math.sin(c / 23) * Math.cos(r / 31) + 35 * Math.sin((c + r) / 9)
    }
    const u = meta.utmBbox
    const post = {
      id, navn: 'Paritet', svg, opprettet: Date.now(), bbox: meta.bbox, utmBbox: u,
      equidistanceM: meta.equidistance ?? 20, isAuto: false, partial: false, annotations: [], tracks: [],
      dem: {
        buffer: hoyder.buffer, cols, rows, noData: -9999,
        transform: { originX: u.minE, originY: u.maxN, pixelWidth: meta.widthM / cols, pixelHeight: -(meta.heightM / rows) },
      },
    }
    const db = await new Promise((ok, nei) => {
      const r = indexedDB.open('lende-maps'); r.onsuccess = () => ok(r.result); r.onerror = () => nei(r.error)
    })
    await new Promise((ok, nei) => {
      const t = db.transaction(['maps', 'meta'], 'readwrite')
      t.objectStore('maps').put(post)
      const { svg: _s, annotations: _a, tracks: _t, dem: _d, ...lett } = post
      t.objectStore('meta').put({ ...lett, hasDem: true, sizeBytes: svg.length, antallStier: 0, antallStedsmerker: 0 })
      t.oncomplete = ok; t.onerror = () => nei(t.error)
    })
    db.close()
  }, [ID, readFileSync(KART, 'utf8')])
}

const cdp = await ctx.newCDPSession(app)
const beror = (type, punkter) => cdp.send('Input.dispatchTouchEvent', {
  type, touchPoints: punkter.map(([x, y], i) => ({ x, y, id: i, radiusX: 4, radiusY: 4, force: 1 })),
})
async function gest(baner, steg = 24) {
  await beror('touchStart', baner.map((b) => b[0]))
  for (let i = 1; i <= steg; i++) {
    const t = i / steg
    await beror('touchMove', baner.map(([a, b]) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]))
    await sov(16)
  }
  await sov(120)
  await beror('touchEnd', [])
}
const knip = (fra, til) => gest([[[206 - fra / 2, 460], [206 - til / 2, 460]], [[206 + fra / 2, 460], [206 + til / 2, 460]]])
const dra = (fra, til) => gest([[fra, til]])

const UTSNITT = [
  ['hele arket', async () => {}],
  ['knepet inn midt på', () => knip(80, 200)],
  ['nært', () => knip(80, 240)],
  ['dyp zoom', async () => { await knip(80, 300); await knip(80, 200) }],
  ['panorert mot et hjørne', async () => { await knip(300, 110); await dra([330, 700], [60, 180]); await dra([330, 700], [60, 180]) }],
]

const appUtsnitt = () => app.evaluate(() => {
  const svg = document.querySelector('svg.isom-map')
  // Skjerm-matrisa og ikke elementets boks: SVG-en kan være større enn arket.
  const m = svg.getScreenCTM()
  return { x: m.e, y: m.f, pxPerM: Math.hypot(m.a, m.b), r: Math.atan2(m.b, m.a), klasser: svg.getAttribute('class') }
})
async function appIRo() {
  let forrige = ''
  for (let i = 0; i < 40; i++) {
    await sov(250)
    const na = JSON.stringify([await appUtsnitt(), await app.evaluate(() => {
      const s = document.querySelector('svg.isom-map')
      return [s.style.getPropertyValue('--stroke-scale'), s.querySelectorAll('[data-layer="hillshade"] path').length]
    })])
    if (na === forrige && i > 4) return
    forrige = na
  }
}

// Betaen stilles etter arkets øvre venstre hjørne på skjermen, ikke etter
// senteret: da spiller det ingen rolle om de to kartflatene er like store.
async function stillBeta(u) {
  return beta.evaluate(async (u) => {
    const { kamera: k, flate } = window.__beta
    const s = u.pxPerM / k.fit
    k.r = u.r
    k.sentrer(k.cx, k.cy, s)
    for (let i = 0; i < 3; i++) {
      const [bx, by] = flate.tilSkjerm(0, 0)
      const dx = (bx - u.x) / k.pxPerM, dy = (by - u.y) / k.pxPerM
      k.sentrer(k.cx + dx * Math.cos(k.r) + dy * Math.sin(k.r), k.cy + dy * Math.cos(k.r) - dx * Math.sin(k.r), s)
    }
    const ro = () => new Promise((ok) => {
      const sjekk = () => (k.iGest ? setTimeout(sjekk, 80) : ok())
      setTimeout(sjekk, 500)
    })
    await ro()
    flate.oppdater()
    await new Promise((ok) => setTimeout(ok, 400))
    const [bx, by] = flate.tilSkjerm(0, 0)
    return { x: bx, y: by, pxPerM: k.pxPerM, r: k.r, nord: k.nord, montert: flate.tilstand.montert, totalt: flate.tilstand.totalt }
  }, u)
}

async function sammenlikn(a, b, medBilde) {
  return maaler.evaluate(async ([a, b, medBilde]) => {
    const les = async (b64) => {
      const bilde = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob())
      const c = new OffscreenCanvas(bilde.width, bilde.height)
      const g = c.getContext('2d', { willReadFrequently: true })
      g.drawImage(bilde, 0, 0)
      return g.getImageData(0, 0, bilde.width, bilde.height)
    }
    const [A, B] = [await les(a), await les(b)]
    if (A.width !== B.width || A.height !== B.height) return { feil: 'ulik størrelse' }
    const n = A.width * A.height
    const ut = medBilde ? new ImageData(A.width, A.height) : null
    let ulike = 0, sum = 0
    for (let i = 0; i < n * 4; i += 4) {
      const d = Math.max(Math.abs(A.data[i] - B.data[i]), Math.abs(A.data[i + 1] - B.data[i + 1]), Math.abs(A.data[i + 2] - B.data[i + 2]))
      sum += d
      if (d > 32) ulike++
      if (ut) {
        const gra = 255 - (255 - (A.data[i] + A.data[i + 1] + A.data[i + 2]) / 3) * 0.25
        ut.data[i] = d > 32 ? 255 : gra
        ut.data[i + 1] = d > 32 ? 0 : gra
        ut.data[i + 2] = d > 32 ? 80 : gra
        ut.data[i + 3] = 255
      }
    }
    let bilde = null
    if (ut) {
      const c = new OffscreenCanvas(A.width, A.height)
      c.getContext('2d').putImageData(ut, 0, 0)
      const buf = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer())
      let s = ''
      for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode(...buf.subarray(i, i + 8192))
      bilde = btoa(s)
    }
    return { andel: ulike / n * 100, snitt: sum / n, bilde }
  }, [a.toString('base64'), b.toString('base64'), medBilde])
}

let verst = 0
const rader = []
try {
  await seed()
  await app.goto(`${BASE}/kart/${ID}`, { waitUntil: 'domcontentloaded' })
  await app.waitForSelector('svg.isom-map [data-layer="hillshade"] path', { state: 'attached', timeout: 60000 })
  await beta.goto(`${BASE}/beta/#/kart/${ID}`)
  await beta.waitForFunction(() => window.__beta?.apnet, null, { timeout: 30000 })
  await beta.waitForSelector('.ark [data-layer="hillshade"] path', { state: 'attached', timeout: 30000 })
  await maaler.goto('about:blank')
  if (UT) mkdirSync(UT, { recursive: true })

  for (const [i, [navn, flytt]] of UTSNITT.entries()) {
    await app.bringToFront()
    await flytt()
    await appIRo()
    const u = await appUtsnitt()
    await beta.bringToFront()
    const b = await stillBeta(u)
    const treff = Math.hypot(b.x - u.x, b.y - u.y)
    const rad = { navn, pxPerM: u.pxPerM, treff, montert: b.montert, totalt: b.totalt }
    for (const [slag, tillegg] of [['uten', UTEN_NAVN], ['med', '']]) {
      const bildeA = await app.screenshot({ style: SKJUL_APP + tillegg })
      const bildeB = await beta.screenshot({ style: SKJUL_BETA + tillegg })
      const d = await sammenlikn(bildeA, bildeB, !!UT)
      if (d.feil) throw new Error(d.feil)
      rad[slag] = d
      if (UT) {
        writeFileSync(`${UT}/${i + 1}-${slag}-app.png`, bildeA)
        writeFileSync(`${UT}/${i + 1}-${slag}-beta.png`, bildeB)
        writeFileSync(`${UT}/${i + 1}-${slag}-avvik.png`, Buffer.from(d.bilde, 'base64'))
      }
    }
    rader.push(rad)
    verst = Math.max(verst, rad.uten.andel)
    const ok = rad.uten.andel <= TAK && treff < 0.6
    console.log(`${ok ? '✓' : '✗'} ${navn} — ${u.pxPerM.toFixed(3)} px/m, ${rad.uten.andel.toFixed(3)} % av pikslene avviker ` +
      `(snitt ${rad.uten.snitt.toFixed(2)} av 255), med navn ${rad.med.andel.toFixed(2)} %, ` +
      `betaen har ${b.montert} av ${b.totalt} noder i DOM-en, hjørnet ${treff.toFixed(2)} px unna`)
    if (!ok) process.exitCode = 1
  }
  if (feil.length) { console.log(`✗ JS-feil: ${feil.join(' | ')}`); process.exitCode = 1 }
  console.log(`\nStørste avvik uten navn: ${verst.toFixed(3)} % (tak ${TAK} %)`)
} catch (e) {
  console.log(`✗ paritetsmålingen kjørte ikke til ende — ${e.message}`)
  process.exitCode = 1
} finally {
  await browser.close()
  preview.kill()
}

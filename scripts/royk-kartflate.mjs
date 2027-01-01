#!/usr/bin/env node
// Porten for kartflata (src/lib/kartflate): åpner et ark på ni fliser i appen,
// i mobil-Chromium med ekte berøring, og måler det virtualiseringen lover —
// hva som står i DOM-en, hva et drag skriver, og at gestene gjør det de skal.
// Tallene er noder og DOM-skrivinger per bilde, ikke millisekunder.
// Kjører mot dist/ (`--dist=<katalog>` overstyrer); `npm run build` først.

import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'

const DIST = process.argv.find((a) => a.startsWith('--dist='))?.slice(7) ?? 'dist'
// Egen port: N50-ark-røyken bruker 5189 og kjører rett før i samme jobb.
const PORT = 5190
const BASE = `http://localhost:${PORT}/lende`
const ID = 'royk-flate'
const sov = (ms) => new Promise((ok) => setTimeout(ok, ms))
const resultat = []
function sjekk(navn, ok, detalj) {
  resultat.push({ navn, ok: !!ok })
  console.log(`${ok ? '✓' : '✗'} ${navn}${detalj ? ` — ${detalj}` : ''}`)
}

if (!existsSync(`${DIST}/index.html`)) {
  console.log(`${DIST}/index.html mangler — kjør npm run build først`)
  process.exit(1)
}
// En forhåndsvisning som står igjen på porten ville gitt en grønn eller rød test
// av GAMMEL kode: `--strictPort` lar den nye feile stille, og sjekkene treffer den gamle.
if (await fetch(`${BASE}/`).then(() => true, () => false)) {
  console.log(`Port ${PORT} svarer allerede — stopp den gamle forhåndsvisningen først`)
  process.exit(1)
}
// Vite startes direkte og ikke gjennom npx, ellers stopper `kill()` bare npx.
const preview = spawn(process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--outDir', DIST],
  { stdio: 'ignore', detached: false })
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(`${BASE}/`)).ok) break } catch { /* ikke oppe ennå */ }
  await sov(500)
}

const browser = await chromium.launch({
  executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined,
})
const ctx = await browser.newContext({
  viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true,
  serviceWorkers: 'block',
})
// Bare appen selv: porten skal ikke avhenge av kildene kartet henter live.
await ctx.route((url) => url.hostname !== 'localhost', (r) => r.abort())
const page = await ctx.newPage()
const cdp = await ctx.newCDPSession(page)
const jsFeil = []
page.on('pageerror', (e) => jsFeil.push(e.message))

// `kf` er håndtaket useKartflate legger på kartlaget.
const tilstand = () => page.evaluate(() => {
  const kf = document.querySelector('[data-kartflate]').kartflate
  const k = kf.kamera
  return {
    cx: k.cx, cy: k.cy, s: k.s, r: k.r - k.nord, nord: k.nord,
    montert: kf.tilstand.montert, totalt: kf.tilstand.totalt, fliser: kf.fliser.length,
  }
})
const flataFinnes = () => page.waitForFunction(
  () => !!document.querySelector('[data-kartflate]')?.kartflate, null, { timeout: 30000 })
const ro = () => page.waitForFunction(
  () => !document.querySelector('[data-kartflate]').kartflate.kamera.iGest, null, { timeout: 10000 })
const sentrer = async (x, y, s) => {
  await page.evaluate(([x, y, s]) => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera
    k.sentrer(x ?? k.breddeM / 2, y ?? k.hoydeM / 2, s ?? k.s)
  }, [x, y, s])
  await sov(100)
  await ro()
}

// I `touchEnd` er punktene de fingrene som LØFTES; en tom liste løfter alle.
async function beror(type, punkter) {
  await cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: punkter.map(([x, y, id], i) => ({ x, y, id: id ?? i, radiusX: 4, radiusY: 4, force: 1 })),
  })
}
const fingerpar = ([cx, cy], avstand, vinkel) => {
  const dx = Math.cos(vinkel) * avstand / 2, dy = Math.sin(vinkel) * avstand / 2
  return [[cx - dx, cy - dy], [cx + dx, cy + dy]]
}
// Knip der avstanden og vinkelen mellom fingrene endres jevnt. `gest` drar
// fingrene i rette linjer, og da kommer det meste av vridningen i første steg.
async function knip({ midt = [206, 460], fra, til, vri = 0, steg = 30, slipp = true }) {
  await beror('touchStart', fingerpar(midt, fra, 0))
  for (let i = 1; i <= steg; i++) {
    const t = i / steg
    await beror('touchMove', fingerpar(midt, fra + (til - fra) * t, vri * t))
    await sov(16)
  }
  if (!slipp) return
  await beror('touchEnd', [])
  await sov(60)
}
// Fingrene følger hver sin bane fra start til slutt i `steg` trinn.
async function gest(baner, steg = 10) {
  await beror('touchStart', baner.map((b) => b[0]))
  for (let i = 1; i <= steg; i++) {
    const t = i / steg
    await beror('touchMove', baner.map(([a, b]) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]))
    await sov(16)
  }
  await beror('touchEnd', [])
  await sov(60)
}

try {
  // ---------- Ni fliser i IndexedDB ----------
  await page.goto(`${BASE}/kart/vardasen`)
  await flataFinnes()
  await page.evaluate(async ([base, id]) => {
    const ark = await (await fetch(`${base}/maps/vardasen.svg`)).text()
    const metaTreff = /data-meta='([^']*)'/.exec(ark)
    const meta = JSON.parse(metaTreff[1])
    // Bommen og den korte stupkanten er det oversikten skal holde ute.
    const midtX = meta.widthM * 0.5, midtY = meta.heightM * 0.5
    const tillegg = `<g data-layer="bom" data-iso="526"><g transform="translate(${midtX},${midtY})">` +
      `<use href="#iso-sym-bom" x="-0.8mm" y="-0.8mm" width="1.6mm" height="1.6mm"/></g></g>` +
      `<g data-layer="stupkant" data-iso="203"><path d="M${midtX + 40},${midtY}L${midtX + 46},${midtY + 4}"/></g></svg>`
    const u = meta.utmBbox, b = meta.bbox
    const bw = u.maxE - u.minE, bh = u.maxN - u.minN
    const dLon = b.east - b.west, dLat = b.north - b.south
    const db = await new Promise((ok, nei) => {
      const r = indexedDB.open('lende-maps'); r.onsuccess = () => ok(r.result); r.onerror = () => nei(r.error)
    })
    for (let rad = -1; rad <= 1; rad++) for (let kol = -1; kol <= 1; kol++) {
      const midt = !kol && !rad
      const utmBbox = { minE: u.minE + kol * bw, maxE: u.maxE + kol * bw, minN: u.minN + rad * bh, maxN: u.maxN + rad * bh }
      const bbox = { west: b.west + kol * dLon, east: b.east + kol * dLon, south: b.south + rad * dLat, north: b.north + rad * dLat }
      const svg = (midt ? ark.replace(/<\/svg>\s*$/, tillegg) : ark)
        .replace(metaTreff[0], `data-meta='${JSON.stringify({ ...meta, utmBbox, bbox })}'`)
      const post = {
        id: midt ? id : `${id}-${kol}-${rad}`, navn: 'Røyk kartflate', svg, opprettet: Date.now(),
        bbox, utmBbox, center: { lat: (bbox.south + bbox.north) / 2, lon: (bbox.west + bbox.east) / 2 },
        equidistanceM: 20, isAuto: !midt, partial: false, annotations: [], tracks: [],
      }
      await new Promise((ok, nei) => {
        const t = db.transaction(['maps', 'meta'], 'readwrite')
        t.objectStore('maps').put(post)
        const { svg: _svg, annotations: _a, tracks: _t, ...lett } = post
        t.objectStore('meta').put({ ...lett, hasDem: false, sizeBytes: svg.length, antallStier: 0, antallStedsmerker: 0 })
        t.oncomplete = ok; t.onerror = () => nei(t.error)
      })
    }
    db.close()
  }, [BASE, ID])

  // ---------- Åpning og virtualisering ----------
  await page.goto(`${BASE}/kart/${ID}`)
  await flataFinnes()
  // Arket er ni celler; i indeksen står bare flisene nær utsnittet.
  await page.waitForFunction(() => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera
    return Math.abs((k.grenser[2] - k.grenser[0]) / k.breddeM - 3) < 0.01
  }, null, { timeout: 30000 }).catch(() => {})
  await ro()
  // Ren kartflate: krommet (dokka, topprada, lende-pilene) tar ellers fingrene
  // som lander på det.
  await page.locator('[role="application"]').focus()
  await page.keyboard.press('h')
  await sov(500)
  let t = await tilstand()
  const celler = await page.evaluate(() => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera
    return Math.round(((k.grenser[2] - k.grenser[0]) / k.breddeM) * ((k.grenser[3] - k.grenser[1]) / k.hoydeM))
  })
  sjekk('kartet åpner med et ark på ni celler', celler === 9 && t.fliser >= 1 && t.fliser <= 9,
    `${celler} celler, ${t.fliser} fliser i indeksen, ${t.montert} av ${t.totalt} noder montert`)
  sjekk('bare en del av arket står i DOM-en', t.montert > 0 && t.montert < t.totalt)
  // Vardåsen ligger øst for sentralmeridianen: sann nord er vridd drøyt én grad
  // fra rutenettet, og arket skal hvile der — ikke i kartnord.
  sjekk('arket hviler i sann nord', Math.abs(t.nord * 180 / Math.PI - 1.22) < 0.2 && Math.abs(t.r) < 1e-6,
    `${(t.nord * 180 / Math.PI).toFixed(2)}°`)

  const orden = await page.evaluate(() => {
    const { ark, fliser } = document.querySelector('[data-kartflate]').kartflate
    let feil = 0, utenfor = 0
    for (const b of ark.montert) if (!b.el.isConnected) utenfor++
    for (const f of fliser) for (const beh of f.beholdere) {
      const rekker = [...beh.el.children].map((el) => beh.barn.find((b) => b.el === el)?.rekke)
        .filter((r) => r !== undefined)
      for (let i = 1; i < rekker.length; i++) if (rekker[i] < rekker[i - 1]) feil++
    }
    return { feil, utenfor }
  })
  sjekk('monterte blader står i arkets tegnerekkefølge', orden.feil === 0 && orden.utenfor === 0,
    `${orden.feil} ute av rekke, ${orden.utenfor} ikke i DOM-en`)

  // ---------- Berøring ----------
  const for1 = await tilstand()
  await gest([[[300, 500], [120, 420]]])
  await ro()
  t = await tilstand()
  sjekk('ett-finger-drag panorerer', t.cx > for1.cx && t.cy > for1.cy)

  const for2 = t
  await gest([[[180, 460], [100, 460]], [[230, 460], [310, 460]]])
  await ro()
  t = await tilstand()
  sjekk('knip med to fingre zoomer inn', t.s > for2.s * 1.5, `${for2.s.toFixed(2)} → ${t.s.toFixed(2)}`)
  sjekk('et rett knip vrir ikke kartet', Math.abs(t.r) < 0.001)

  const etterKnip = t
  await knip({ fra: 90, til: 270, vri: 18 * Math.PI / 180 })
  await ro()
  t = await tilstand()
  sjekk('et knip der fingrene vrir seg litt vrir ikke kartet', Math.abs(t.r) < 0.001 && t.s > etterKnip.s * 2,
    `${(t.r * 180 / Math.PI).toFixed(1)}° etter 18° vri i fingrene`)

  await knip({ fra: 150, til: 230, slipp: false })
  const forLoft = await tilstand()
  const [igjen, loftet] = fingerpar([206, 460], 230, 0)
  await beror('touchEnd', [[...loftet, 1]])
  for (let i = 1; i <= 5; i++) {
    await beror('touchMove', [[igjen[0] + 8 * i, igjen[1] + 6 * i, 0]])
    await sov(16)
  }
  await beror('touchEnd', [[igjen[0] + 40, igjen[1] + 30, 0]])
  await ro()
  t = await tilstand()
  const dratt = await page.evaluate(([a, b]) =>
    Math.hypot(a.cx - b.cx, a.cy - b.cy) * document.querySelector('[data-kartflate]').kartflate.kamera.pxPerM, [t, forLoft])
  sjekk('fingeren som blir igjen etter et knip drar ikke kartet med seg', dratt < 0.5, `${dratt.toFixed(1)} px`)

  for (let i = 0; i < 3; i++) await knip({ fra: 300, til: 50 })
  await ro()
  const ute = await page.evaluate(() => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera, [x0, y0, x1, y1] = k.grenser
    return { b: (x1 - x0) * k.pxPerM, h: (y1 - y0) * k.pxPerM, W: k.W, H: k.H }
  })
  sjekk('et knip ut viser hele arket', ute.b <= ute.W && ute.h <= ute.H,
    `arket er ${Math.round(ute.b)} × ${Math.round(ute.h)} px i en flate på ${ute.W} × ${ute.H}`)
  // Oversikten: hvert bilde der kartlaget flytter seg koster nettleseren et pass
  // over alt som står montert, så det som er for smått til å ses holdes ute.
  const smaatt = await page.evaluate(() => {
    const { ark, kamera: k } = document.querySelector('[data-kartflate]').kartflate
    const MM = 96 / 25.4
    const liten = (b) => (b.symbolMm && b.symbolMm * MM * k.s < 8 * 0.85) || b.storM * k.pxPerM < 0.75 * 0.85
    let montert = 0, ute = 0
    for (const b of ark.tre.all()) if (liten(b)) b.montert ? montert++ : ute++
    return { s: k.s, montert, ute }
  })
  sjekk('oversikten monterer ikke det som er for smått til å ses', smaatt.s < 0.5 && smaatt.montert === 0 && smaatt.ute >= 2,
    `zoom ${smaatt.s.toFixed(2)}: ${smaatt.ute} blader holdt ute, ${smaatt.montert} montert`)
  await sentrer(null, null, 2)
  const tilbake = await page.evaluate(() => {
    const { ark, kamera: k } = document.querySelector('[data-kartflate]').kartflate
    const midt = ark.tre.search({ minX: k.breddeM / 2 - 1, minY: k.hoydeM / 2 - 1, maxX: k.breddeM / 2 + 50, maxY: k.hoydeM / 2 + 5 })
    return { s: k.s, bom: midt.some((b) => b.symbolMm && b.montert), kant: midt.some((b) => b.storM < 10 && b.montert) }
  })
  sjekk('det smått kommer tilbake når man zoomer inn', tilbake.bom && tilbake.kant, `zoom ${tilbake.s.toFixed(2)}`)
  await sentrer(etterKnip.cx, etterKnip.cy, etterKnip.s)

  const for3 = await tilstand()
  await page.touchscreen.tap(206, 600)
  await sov(90)
  await page.touchscreen.tap(206, 600)
  await page.waitForFunction((s) => document.querySelector('[data-kartflate]').kartflate.kamera.s > s * 1.5,
    for3.s, { timeout: 4000 }).catch(() => {})
  await ro()
  t = await tilstand()
  sjekk('dobbelttrykk zoomer inn', t.s > for3.s * 1.5, `${for3.s.toFixed(2)} → ${t.s.toFixed(2)}`)

  // ---------- Rotasjon ----------
  await sentrer(null, null, 2.2)
  await gest([[[130, 450], [206, 350]], [[282, 450], [206, 550]]], 14)
  await ro()
  await sov(400)
  t = await tilstand()
  sjekk('to fingre i ring roterer kartet', Math.abs(t.r) > 0.5, `${(t.r * 180 / Math.PI).toFixed(0)}°`)
  const skjevhet = await page.evaluate(() => {
    const W = innerWidth, H = innerHeight
    let verst = null
    for (const tekst of document.querySelectorAll('svg.isom-map [data-layer="navn"] text')) {
      if (tekst.querySelector('textPath')) continue
      const b = tekst.getBoundingClientRect()
      if (!(b.width > 0) || b.right < 0 || b.left > W || b.bottom < 0 || b.top > H) continue
      const m = tekst.getScreenCTM()
      verst = Math.max(verst ?? 0, Math.abs(Math.atan2(m.b, m.a)))
    }
    return verst
  })
  sjekk('navnene står opp på et vridd kart', skjevhet !== null && skjevhet < 0.02,
    skjevhet === null ? 'ingen navn i bildet' : `${(skjevhet * 180 / Math.PI).toFixed(1)}° fra vannrett på det skjeveste`)
  await page.evaluate(() => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera
    k.gaTil({ r: k.nord, ms: 0 })
  })
  await sov(200)
  await ro()

  // ---------- Mosaikken ----------
  await page.evaluate(() => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera
    k.sentrer(k.grenser[2], k.grenser[3], k.s)
  })
  await sov(100)
  await ro()
  const hjorne = await page.evaluate(() => {
    const { ark, fliser, kamera: k } = document.querySelector('[data-kartflate]').kartflate
    const iBildet = new Set()
    for (const b of ark.montert) iBildet.add(b.flis)
    return { fliser: iBildet.size, alle: fliser.length, bredde: (k.grenser[2] - k.grenser[0]) / k.breddeM }
  })
  sjekk('arket er tre fliser bredt, og hjørnet monterer bare flisene der',
    Math.abs(hjorne.bredde - 3) < 0.01 && hjorne.fliser >= 1 && hjorne.fliser < hjorne.alle,
    `${hjorne.fliser} av ${hjorne.alle} fliser har noder i DOM-en`)

  // Fliser langt fra utsnittet står ikke i indeksen (lib/arkRekkevidde.js), og
  // de kommer inn igjen fra lagringen når utsnittet flytter seg dit.
  const iHjornet = async (x, y) => {
    await page.evaluate(([fx, fy]) => {
      const k = document.querySelector('[data-kartflate]').kartflate.kamera
      k.sentrer(fx ? k.grenser[2] : k.grenser[0], fy ? k.grenser[3] : k.grenser[1], k.s)
    }, [x, y])
    await sov(100)
    await ro()
    await page.waitForFunction(([fx, fy]) => {
      const { fliser, kamera: k } = document.querySelector('[data-kartflate]').kartflate
      const px = fx ? k.grenser[2] - 10 : k.grenser[0] + 10, py = fy ? k.grenser[3] - 10 : k.grenser[1] + 10
      return fliser.some((f) => f.boks[0] <= px && f.boks[2] >= px && f.boks[1] <= py && f.boks[3] >= py)
    }, [x, y], { timeout: 15000 }).catch(() => {})
    await sov(300)
    await ro()
    return page.evaluate(([fx, fy]) => {
      const { ark, fliser, kamera: k } = document.querySelector('[data-kartflate]').kartflate
      const px = fx ? k.grenser[2] - 10 : k.grenser[0] + 10, py = fy ? k.grenser[3] - 10 : k.grenser[1] + 10
      const flis = fliser.find((f) => f.boks[0] <= px && f.boks[2] >= px && f.boks[1] <= py && f.boks[3] >= py)
      let noder = 0
      for (const b of ark.montert) if (b.flis === flis?.id) noder++
      return { iIndeksen: fliser.length, noder, bredde: (k.grenser[2] - k.grenser[0]) / k.breddeM }
    }, [x, y])
  }
  const motsatt = await iHjornet(false, false)
  const hjemme = await iHjornet(true, true)
  sjekk('fliser langt fra utsnittet står ikke i indeksen, og hentes inn når utsnittet kommer dit',
    hjorne.alle < 9 && motsatt.iIndeksen < 9 && motsatt.noder > 0 && hjemme.noder > 0 &&
      Math.abs(motsatt.bredde - 3) < 0.01,
    `${hjorne.alle} av 9 i indeksen i det ene hjørnet, ${motsatt.iIndeksen} i det motsatte ` +
      `(${motsatt.noder} noder montert der), ${hjemme.noder} noder tilbake igjen`)

  // ---------- Utsnittet mot hele arket ----------
  // Virtualiseringen skal ikke kunne ses: bildet med bare utsnittet montert
  // er det samme som bildet med hele arket i DOM-en.
  await page.evaluate(() => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera
    const [x0, y0, x1, y1] = k.grenser
    k.sentrer((x0 + x1) / 2, (y0 + y1) / 2, 2.6)
  })
  await sov(100)
  await ro()
  const stille = () => page.waitForFunction(() => {
    const kf = document.querySelector('[data-kartflate]').kartflate
    return !kf.kamera.iGest && !kf.tilstand.rest
  }, null, { timeout: 10000 })
  await stille()
  await sov(300)
  const bildeUtsnitt = (await page.screenshot({ scale: 'css' })).toString('base64')
  const holdt = await page.evaluate(() => {
    const kf = document.querySelector('[data-kartflate]').kartflate
    const for_ = kf.ark.montert.size
    window.__holdt = kf.medHeleArketAsync(() => new Promise((ok) => { window.__slipp = ok }))
    return { for_, under: kf.ark.montert.size, totalt: kf.ark.totalt }
  })
  await sov(400)
  const bildeHelt = (await page.screenshot({ scale: 'css' })).toString('base64')
  await page.evaluate(async () => { window.__slipp(); await window.__holdt })
  await sov(300)
  const paritet = await page.evaluate(async ([a, b]) => {
    const les = async (b64) => {
      const img = new Image()
      await new Promise((ok, nei) => { img.onload = ok; img.onerror = nei; img.src = `data:image/png;base64,${b64}` })
      const c = document.createElement('canvas')
      c.width = img.naturalWidth; c.height = img.naturalHeight
      const g = c.getContext('2d', { willReadFrequently: true })
      g.drawImage(img, 0, 0)
      return g.getImageData(0, 0, c.width, c.height).data
    }
    const [pa, pb] = [await les(a), await les(b)]
    if (pa.length !== pb.length) return { ulike: -1, piksler: 0, farger: 0 }
    let ulike = 0
    const farger = new Set()
    for (let i = 0; i < pa.length; i += 4) {
      if (Math.abs(pa[i] - pb[i]) > 24 || Math.abs(pa[i + 1] - pb[i + 1]) > 24 || Math.abs(pa[i + 2] - pb[i + 2]) > 24) ulike++
      if (i % 388 === 0) farger.add((pa[i] << 16) | (pa[i + 1] << 8) | pa[i + 2])
    }
    return { ulike, piksler: pa.length / 4, farger: farger.size }
  }, [bildeUtsnitt, bildeHelt])
  sjekk('utsnittet er samme bilde som hele arket',
    holdt.under === holdt.totalt && holdt.for_ < holdt.totalt && paritet.farger >= 8 &&
      paritet.ulike >= 0 && paritet.ulike / paritet.piksler < 0.001,
    `${holdt.for_} mot ${holdt.under} av ${holdt.totalt} blader montert, ` +
      `${paritet.ulike} av ${paritet.piksler} piksler ulike (${paritet.farger} farger i bildet)`)

  // ---------- Ytelses-porten ----------
  // Porten teller noder og DOM-skrivinger, ikke millisekunder: et tall i ms er
  // en påstand om runnerens fart. Skrivingene telles med en MutationObserver
  // på arket, bilde for bilde, mens en finger drar.
  const maal = (start) => page.evaluate((pa) => {
    if (pa) {
      const m = (window.__maal = { bilder: 0, medBarn: 0, barn: 0, attr: 0, obs: null, raf: 0 })
      let barn = 0
      const tell = (poster) => {
        for (const p of poster) {
          if (p.type === 'childList') barn += p.addedNodes.length + p.removedNodes.length
          else m.attr++
        }
      }
      m.obs = new MutationObserver(tell)
      m.obs.observe(document.querySelector('svg.ark'), { subtree: true, childList: true, attributes: true })
      const tikk = () => {
        tell(m.obs.takeRecords())
        m.bilder++
        if (barn) m.medBarn++
        m.barn += barn
        barn = 0
        m.raf = requestAnimationFrame(tikk)
      }
      m.raf = requestAnimationFrame(tikk)
      return null
    }
    const m = window.__maal
    cancelAnimationFrame(m.raf)
    m.obs.disconnect()
    return { bilder: m.bilder, medBarn: m.medBarn, barn: m.barn, attr: m.attr }
  }, start)
  // Monteringen av margen porsjoneres over flere bilder når kartet er i ro,
  // og skal ikke telles som en skriving under draget som kommer etter.
  const dra = async (fra, til, steg) => {
    await stille()
    await beror('touchStart', [fra])
    await maal(true)
    for (let i = 1; i <= steg; i++) {
      const t = i / steg
      await beror('touchMove', [[fra[0] + (til[0] - fra[0]) * t, fra[1] + (til[1] - fra[1]) * t]])
      await sov(16)
    }
    const m = await maal(false)
    await beror('touchEnd', [])
    await sov(60)
    await ro()
    return m
  }

  const kort = await dra([230, 460], [180, 460], 20)
  sjekk('et kort drag skriver ingenting i arket', kort.barn === 0 && kort.attr === 0 && kort.bilder > 5,
    `${kort.barn} noder og ${kort.attr} attributter på ${kort.bilder} bilder`)

  const langt = await dra([390, 460], [20, 460], 40)
  sjekk('et langt drag monterer i få, store porsjoner', langt.barn > 0 && langt.medBarn <= 5 && langt.bilder > 15,
    `${langt.barn} noder i ${langt.medBarn} av ${langt.bilder} bilder, ${langt.attr} attributter`)

  for (const [fra, til] of [[[390, 300], [20, 600]], [[20, 600], [390, 300]], [[200, 800], [200, 150]]]) await dra(fra, til, 12)
  const rest = await page.evaluate(() => {
    const kf = document.querySelector('[data-kartflate]').kartflate
    const { ark, kamera: k } = kf
    const [x0, y0, x1, y1] = k.utsnitt()
    const mx = (x1 - x0) * kf.marger.ut + 1, my = (y1 - y0) * kf.marger.ut + 1
    let utenfor = 0
    for (const b of ark.montert) {
      if (b.maxX < x0 - mx || b.minX > x1 + mx || b.maxY < y0 - my || b.minY > y1 + my) utenfor++
    }
    let fremmede = 0
    for (const f of kf.fliser) for (const beh of f.beholdere) {
      const kjente = new Set(beh.barn.filter((e) => e.fast || e.montert).map((e) => e.el))
      for (const el of beh.el.children) {
        if (!kjente.has(el) && el.getAttribute('data-layer') !== 'hillshade') fremmede++
      }
    }
    return { utenfor, fremmede, montert: ark.montert.size, totalt: ark.totalt }
  })
  sjekk('ingenting står montert utenfor margen etter fem drag', rest.utenfor === 0,
    `${rest.utenfor} av ${rest.montert} blader ligger utenfor (${rest.totalt} i arket)`)
  sjekk('DOM-en har bare skjelettet og de monterte bladene', rest.fremmede === 0, `${rest.fremmede} elementer ingen kjenner`)

  // ---------- Hjulet mot en flytur ----------
  // Åpningen av et kart er en flytur. Et hjul-hakk midt i den skal vinne;
  // ellers fortsetter flyturen til målet sitt og kaster zoomen.
  const forFly = await page.evaluate(() => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera
    const s = k.s
    k.gaTil({ s: Math.min(k.tak, s * 2), ms: 900 })
    return { s, maal: Math.min(k.tak, s * 2) }
  })
  await page.waitForTimeout(150)
  await page.mouse.move(206, 500)
  await page.mouse.wheel(0, 64)
  await page.waitForTimeout(1100)
  const etterFly = await page.evaluate(() => document.querySelector('[data-kartflate]').kartflate.kamera.s)
  sjekk('et hjul-hakk avbryter en flytur', etterFly < forFly.maal * 0.9,
    `${forFly.s.toFixed(2)} → ${etterFly.toFixed(2)}, målet var ${forFly.maal.toFixed(2)}`)

  // ---------- Hele arket, også mens noe venter ----------
  // 3D-lagene og eksporten leser arket etter en `await`. Arket skal stå helt
  // til løftet er avgjort, også om kameraet flytter seg imens.
  const helt = await page.evaluate(async () => {
    const kf = document.querySelector('[data-kartflate]').kartflate
    const { ark, kamera: k } = kf
    k.sentrer(k.breddeM / 2, k.hoydeM / 2, k.tak / 2)
    await new Promise((ok) => setTimeout(ok, 400))
    const for_ = ark.montert.size
    const synk = kf.medHeleArket(() => ark.montert.size)
    const under = await kf.medHeleArketAsync(async () => {
      await new Promise((ok) => setTimeout(ok, 60))
      k.sentrer(k.breddeM / 3, k.hoydeM / 3, k.tak / 2)
      await new Promise((ok) => setTimeout(ok, 200))
      return ark.montert.size
    })
    await new Promise((ok) => setTimeout(ok, 300))
    return { for_, synk, under, etter: ark.montert.size, totalt: ark.totalt }
  })
  sjekk('arket står helt så lenge en ventende leser holder det',
    helt.synk === helt.totalt && helt.under === helt.totalt && helt.for_ < helt.totalt / 2 && helt.etter < helt.totalt / 2,
    `${helt.for_} blader montert før, ${helt.under} av ${helt.totalt} under, ${helt.etter} etter`)

  // ---------- Flis ut ----------
  const ut = await page.evaluate(() => {
    const kf = document.querySelector('[data-kartflate]').kartflate
    const { ark, fliser } = kf
    const flis = fliser.at(-1)
    const for_ = { fliser: fliser.length, totalt: ark.totalt }
    const ok = kf.fjernFlis(flis.id)
    return {
      ok, for_, fliser: fliser.length, totalt: ark.totalt, blader: flis.blader.length,
      iDom: flis.rot.isConnected, aktiv: kf.fjernFlis(fliser[0].id),
    }
  })
  sjekk('en naboflis kan tas ut av arket igjen',
    ut.ok && ut.fliser === ut.for_.fliser - 1 && ut.totalt === ut.for_.totalt - ut.blader && !ut.iDom && !ut.aktiv,
    `${ut.for_.fliser} → ${ut.fliser} fliser, ${ut.for_.totalt} → ${ut.totalt} blader`)

  // ---------- Skrått kart ----------
  const skraa = await page.evaluate(async () => {
    const kf = document.querySelector('[data-kartflate]').kartflate, k = kf.kamera
    const vent = async (klar) => {
      for (let i = 0; i < 100 && !klar(naa()); i++) await new Promise((ok) => setTimeout(ok, 100))
      return naa()
    }
    const naa = () => ({
      fliser: new Set([...kf.ark.montert].map((b) => b.flis)).size,
      ruter: document.querySelectorAll('[data-flisruter] rect').length,
    })
    k.gaTil({ x: k.breddeM, y: k.hoydeM, s: 0.6, ms: 0 })
    const flatt = await vent((n) => n.fliser > 1)
    k.vippTil(1, 0)
    const oppe = await vent((n) => n.fliser === 1 && n.ruter === 8)
    const klone = kf.medHeleArket((svg) => svg.querySelectorAll('[data-flisruter]').length)
    k.vippTil(0, 0)
    return { flatt, oppe, klone, nede: await vent((n) => n.fliser > 1 && !n.ruter) }
  })
  sjekk('skrått kart monterer bare aktiv flis, og de åtte andre står som ruter',
    skraa.flatt.fliser > 1 && !skraa.flatt.ruter && skraa.oppe.fliser === 1 && skraa.oppe.ruter === 8 &&
    skraa.klone === 0 && skraa.nede.fliser > 1 && !skraa.nede.ruter, JSON.stringify(skraa))

  const navnSkraa = () => page.evaluate(() => {
    const kf = document.querySelector('[data-kartflate]').kartflate
    const opp = [...kf.ark.montert].filter((b) => b.opp)
    return {
      antall: opp.length, r: kf.kamera.r,
      vinkler: [...new Set(opp.map((b) => b.oppGrader ?? 0))],
      lagKlipp: kf.kamera.lag.style.clipPath, klipp: kf.kamera.klipp.style.clipPath,
    }
  })
  await page.evaluate(() => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera
    k.gaTil({ x: k.breddeM / 2, y: k.hoydeM / 2, s: 1.5, ms: 0 })
    k.vippTil(1, 0)
  })
  await ro()
  await sov(300)
  const forVri = await navnSkraa()
  await knip({ fra: 220, til: 220, vri: 0.8, steg: 12, slipp: false })
  const iVri = await navnSkraa()
  await beror('touchEnd', [])
  await ro()
  await sov(300)
  const etterVri = await navnSkraa()
  sjekk('skrått står navnene stille i arket mens man vrir, og rettes opp når man slipper',
    forVri.antall > 0 && Math.abs(iVri.r - forVri.r) > 0.3 &&
    iVri.vinkler.every((v) => forVri.vinkler.includes(v)) &&
    etterVri.vinkler.length === 1 && Math.abs(etterVri.vinkler[0] - etterVri.r * 180 / Math.PI) < 1,
    JSON.stringify({ forVri: [forVri.r, ...forVri.vinkler], iVri: [iVri.r, ...iVri.vinkler], etter: [etterVri.r, ...etterVri.vinkler] }))
  sjekk('klippet til det skrå arket ligger på holderen og ikke på laget', !!etterVri.klipp && !etterVri.lagKlipp)
  await page.evaluate(() => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera
    k.vippTil(0, 0)
  })
  await ro()

  // ---------- Et annet kart ----------
  // Ruta byttes i appen, uten ny sidelasting: flata som sto skal ryddes ut.
  await page.evaluate(() => document.querySelector('#app').__vue_app__.config.globalProperties.$router.push('/kart/vardasen'))
  await page.waitForFunction(() => {
    const kf = document.querySelector('[data-kartflate]')?.kartflate
    return kf && kf.fliser.length === 1 && location.pathname.endsWith('/kart/vardasen')
  }, null, { timeout: 30000 }).catch(() => {})
  const byttet = await page.evaluate(() => ({
    ark: document.querySelectorAll('svg.ark').length,
    naboer: document.querySelectorAll('svg.ark svg[data-nabo]').length,
    fliser: document.querySelector('[data-kartflate]')?.kartflate?.fliser.length ?? 0,
  }))
  sjekk('et annet kart rydder det forrige ut av DOM-en', byttet.ark === 1 && byttet.naboer === 0 && byttet.fliser === 1,
    `${byttet.ark} ark, ${byttet.naboer} nabofliser, ${byttet.fliser} flis i flata`)

  await page.evaluate(async (id) => {
    const db = await new Promise((ok, nei) => {
      const r = indexedDB.open('lende-maps'); r.onsuccess = () => ok(r.result); r.onerror = () => nei(r.error)
    })
    await new Promise((ok) => {
      const t = db.transaction(['maps', 'meta'], 'readwrite')
      for (let rad = -1; rad <= 1; rad++) for (let kol = -1; kol <= 1; kol++) {
        const nokkel = !kol && !rad ? id : `${id}-${kol}-${rad}`
        t.objectStore('maps').delete(nokkel)
        t.objectStore('meta').delete(nokkel)
      }
      t.oncomplete = ok; t.onerror = ok
    })
    db.close()
  }, ID)

  sjekk('ingen JS-feil', jsFeil.length === 0, jsFeil.join(' | '))
} catch (feil) {
  sjekk('porten kjørte til ende', false, feil.message)
  if (jsFeil.length) console.log('JS-feil:', jsFeil.join(' | '))
} finally {
  await browser.close()
  preview.kill()
}

const rode = resultat.filter((r) => !r.ok)
console.log(`\n${resultat.length - rode.length} av ${resultat.length} sjekker grønne`)
process.exit(rode.length ? 1 : 0)

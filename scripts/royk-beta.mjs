#!/usr/bin/env node
// Røyktest for betaen (beta/): åpner et kart i mobil-Chromium med berøring og
// trykker på det betaen lover — virtualisert montering, gester, søk, lag, tema,
// posisjon og mosaikk. Kjører mot dist/ (`--dist=<katalog>` overstyrer).

import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'

const DIST = process.argv.find((a) => a.startsWith('--dist='))?.slice(7) ?? 'dist'
// Egen port: N50-ark-røyken bruker 5189 og kjører rett før i samme jobb.
const PORT = 5190
const BASE = `http://localhost:${PORT}/lende`
const sov = (ms) => new Promise((ok) => setTimeout(ok, ms))
const resultat = []
function sjekk(navn, ok, detalj) {
  resultat.push({ navn, ok: !!ok })
  console.log(`${ok ? '✓' : '✗'} ${navn}${detalj ? ` — ${detalj}` : ''}`)
}

if (!existsSync(`${DIST}/beta/index.html`)) {
  console.log(`${DIST}/beta/index.html mangler — kjør npm run build først`)
  process.exit(1)
}
// En forhåndsvisning som står igjen på porten ville gitt en grønn eller rød test
// av GAMMEL kode: `--strictPort` lar den nye feile stille, og sjekkene treffer den gamle.
if (await fetch(`${BASE}/beta/`).then(() => true, () => false)) {
  console.log(`Port ${PORT} svarer allerede — stopp den gamle forhåndsvisningen først`)
  process.exit(1)
}
// Vite startes direkte og ikke gjennom npx, ellers stopper `kill()` bare npx.
const preview = spawn(process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--outDir', DIST],
  { stdio: 'ignore', detached: false })
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(`${BASE}/beta/`)).ok) break } catch { /* ikke oppe ennå */ }
  await sov(500)
}

const browser = await chromium.launch({
  executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined,
})
const ctx = await browser.newContext({
  viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true,
  serviceWorkers: 'block', permissions: ['geolocation'],
})
const page = await ctx.newPage()
const cdp = await ctx.newCDPSession(page)
const jsFeil = []
page.on('pageerror', (e) => jsFeil.push(e.message))

const tilstand = () => page.evaluate(() => {
  const { kamera: k, sist, fliser } = window.__beta
  return { cx: k.cx, cy: k.cy, s: k.s, r: k.r - k.nord, nord: k.nord, montert: sist.montert, totalt: sist.totalt, fliser: fliser.length }
})
const ro = () => page.waitForFunction(() => window.__beta && !window.__beta.kamera.iGest, null, { timeout: 10000 })
const apne = async (id) => {
  await page.goto(`${BASE}/beta/#/kart/${id}`)
  await page.reload()
  await page.waitForFunction(() => window.__beta?.apnet, null, { timeout: 30000 })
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
  // ---------- Lista og et kart i IndexedDB ----------
  await page.goto(`${BASE}/beta/`)
  await page.waitForSelector('#kartliste li')
  sjekk('lista viser demokartet', await page.locator('#kartliste a[href="#/kart/vardasen"]').count() === 1)

  await page.evaluate(async (base) => {
    const ark = await (await fetch(`${base}/maps/vardasen.svg`)).text()
    const meta = JSON.parse(/data-meta='([^']*)'/.exec(ark)[1])
    // Demokartet i repoet er en stubb uten navn. Stedsnavn-gruppene er bakt
    // skjult (`display:none`) i ekte ark, og lag-styringen skal slå dem på.
    // Bommen og den korte stupkanten er det oversikten skal holde ute.
    const midtX = meta.widthM * 0.5, midtY = meta.heightM * 0.5
    const medNavn = ark.replace(/<\/svg>\s*$/, `<g data-layer="stedsnavn-major" style="display:none">` +
      `<text x="${meta.widthM * 0.4}" y="${meta.heightM * 0.45}" text-anchor="middle" data-label="stedsnavn" ` +
      `data-rank="major" data-score="90">Røyksted</text></g>` +
      `<g data-layer="bom" data-iso="526"><g transform="translate(${midtX},${midtY})">` +
      `<use href="#iso-sym-bom" x="-0.8mm" y="-0.8mm" width="1.6mm" height="1.6mm"/></g></g>` +
      `<g data-layer="stupkant" data-iso="203"><path d="M${midtX + 40},${midtY}L${midtX + 46},${midtY + 4}"/></g></svg>`)
    const u = meta.utmBbox
    const bw = u.maxE - u.minE, bh = u.maxN - u.minN
    // Høydemodellen er syntetisk: relieffet skal ikke avhenge av Kartverket.
    const cols = Math.round(meta.widthM / 10), rows = Math.round(meta.heightM / 10)
    const hoyder = new Float32Array(cols * rows)
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      hoyder[r * cols + c] = 180 + 90 * Math.sin(c / 23) * Math.cos(r / 31) + 35 * Math.sin((c + r) / 9)
    }
    const dem = (minE, maxN) => ({
      buffer: hoyder.buffer.slice(0), cols, rows, noData: -9999,
      transform: { originX: minE, originY: maxN, pixelWidth: meta.widthM / cols, pixelHeight: -(meta.heightM / rows) },
    })
    const db = await new Promise((ok, nei) => {
      const r = indexedDB.open('lende-maps'); r.onsuccess = () => ok(r.result); r.onerror = () => nei(r.error)
    })
    for (let rad = -1; rad <= 1; rad++) for (let kol = -1; kol <= 1; kol++) {
      const midt = !kol && !rad
      const svg = midt ? medNavn : ark
      const post = {
        id: midt ? 'royk-beta' : `royk-beta-${kol}-${rad}`, navn: 'Røyk beta', svg, opprettet: Date.now(),
        bbox: meta.bbox, equidistanceM: 20, isAuto: !midt, partial: false, annotations: [], tracks: [],
        utmBbox: { minE: u.minE + kol * bw, maxE: u.maxE + kol * bw, minN: u.minN + rad * bh, maxN: u.maxN + rad * bh },
        dem: dem(u.minE + kol * bw, u.maxN + rad * bh),
      }
      await new Promise((ok, nei) => {
        const t = db.transaction(['maps', 'meta'], 'readwrite')
        t.objectStore('maps').put(post)
        const { svg: _svg, annotations: _a, tracks: _t, dem: _d, ...lett } = post
        t.objectStore('meta').put({ ...lett, hasDem: true, sizeBytes: svg.length, antallStier: 0, antallStedsmerker: 0 })
        t.oncomplete = ok; t.onerror = () => nei(t.error)
      })
    }
    db.close()
  }, BASE)
  await page.reload()
  await page.waitForSelector('#kartliste a[href="#/kart/royk-beta"]')
  sjekk('lista viser lagrede kart, men ikke utvidelses-flisene',
    await page.locator('#kartliste a').count() === 2)

  // ---------- Åpning og virtualisering ----------
  await page.locator('#kartliste a[href="#/kart/royk-beta"]').tap()
  await page.waitForFunction(() => window.__beta?.apnet, null, { timeout: 30000 })
  await page.evaluate(() => window.__beta.naboer)
  await ro()
  let t = await tilstand()
  sjekk('kartet åpner med alle ni flisene', t.fliser === 9, `${t.montert} av ${t.totalt} noder montert`)
  sjekk('bare en del av arket står i DOM-en', t.montert > 0 && t.montert < t.totalt)
  // Vardåsen ligger øst for sentralmeridianen: sann nord er vridd drøyt én grad
  // fra rutenettet, og arket skal hvile der — ikke i kartnord.
  sjekk('arket hviler i sann nord', Math.abs(t.nord * 180 / Math.PI - 1.22) < 0.2 && Math.abs(t.r) < 1e-6,
    `${(t.nord * 180 / Math.PI).toFixed(2)}°`)

  const orden = await page.evaluate(() => {
    const { ark, fliser } = window.__beta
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

  // ---------- Relieff ----------
  const relieff = () => page.evaluate(() => {
    const noder = [...document.querySelectorAll('.ark [data-layer="hillshade"]')]
    const n = noder[0]
    return {
      antall: noder.length, navn: n?.localName ?? null, stier: n?.querySelectorAll('path').length ?? 0,
      styrke: n?.getAttribute('opacity') ?? null, href: n?.getAttribute('href')?.slice(0, 16) ?? null,
      nabo: n?.nextElementSibling?.getAttribute('data-layer') ?? null,
      montert: window.__beta.flate.relieff.montert,
    }
  })
  await page.waitForSelector('.ark [data-layer="hillshade"] path', { state: 'attached', timeout: 20000 })
  let rel = await relieff()
  sjekk('skarpt relieff tegnes som vektorbånd rett under vannet',
    rel.navn === 'g' && rel.stier >= 1 && rel.stier <= 5 && rel.nabo === 'vann' && rel.styrke === '0.35',
    `${rel.stier} bånd, styrke ${rel.styrke}, foran «${rel.nabo}»`)
  sjekk('relieffet står bare på flisene i utsnittet', rel.antall === rel.montert && rel.antall >= 1 && rel.antall < 9,
    `${rel.antall} av 9 fliser`)

  await page.locator('#kn-lag').tap()
  await page.waitForSelector('#lag-ark[open]')
  await page.locator('#relieff-valg').selectOption('mjuk')
  await page.waitForSelector('.ark image[data-layer="hillshade"]', { state: 'attached' })
  rel = await relieff()
  sjekk('mjukt relieff er ett bilde per flis', rel.navn === 'image' && /^data:image\/(webp|png)/.test(rel.href ?? '') &&
    rel.nabo === 'vann', rel.href)
  await page.locator('#relieff-styrke').fill('5')
  rel = await relieff()
  sjekk('styrken stilles uten å bygge relieffet på nytt', rel.navn === 'image' && rel.styrke === '0.72', `styrke ${rel.styrke}`)
  await page.locator('#relieff-valg').selectOption('av')
  rel = await relieff()
  sjekk('relieffet kan slås av', rel.antall === 0 && await page.locator('#relieff-styrke').isDisabled())
  await page.locator('#relieff-valg').selectOption('vektor')
  await page.locator('#relieff-styrke').fill('2')
  await page.waitForSelector('.ark g[data-layer="hillshade"] path', { state: 'attached' })
  await page.keyboard.press('Escape')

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
  const dratt = await page.evaluate(([a, b]) => Math.hypot(a.cx - b.cx, a.cy - b.cy) * window.__beta.kamera.pxPerM, [t, forLoft])
  sjekk('fingeren som blir igjen etter et knip drar ikke kartet med seg', dratt < 0.5, `${dratt.toFixed(1)} px`)

  for (let i = 0; i < 3; i++) await knip({ fra: 300, til: 50 })
  await ro()
  const ute = await page.evaluate(() => {
    const k = window.__beta.kamera, [x0, y0, x1, y1] = k.grenser
    return { b: (x1 - x0) * k.pxPerM, h: (y1 - y0) * k.pxPerM, W: k.W, H: k.H }
  })
  sjekk('et knip ut viser hele arket', ute.b <= ute.W && ute.h <= ute.H,
    `arket er ${Math.round(ute.b)} × ${Math.round(ute.h)} px i en flate på ${ute.W} × ${ute.H}`)
  // Oversikten: hvert bilde der kartlaget flytter seg koster nettleseren et pass
  // over alt som står montert, så det som er for smått til å ses holdes ute.
  const smaatt = await page.evaluate(() => {
    const { ark, kamera: k } = window.__beta
    const MM = 96 / 25.4
    const liten = (b) => (b.symbolMm && b.symbolMm * MM * k.s < 8 * 0.85) || b.storM * k.pxPerM < 0.75 * 0.85
    let montert = 0, ute = 0
    for (const b of ark.tre.all()) if (liten(b)) b.montert ? montert++ : ute++
    return { s: k.s, montert, ute }
  })
  sjekk('oversikten monterer ikke det som er for smått til å ses', smaatt.s < 0.5 && smaatt.montert === 0 && smaatt.ute >= 2,
    `zoom ${smaatt.s.toFixed(2)}: ${smaatt.ute} blader holdt ute, ${smaatt.montert} montert`)
  await page.evaluate(() => { const k = window.__beta.kamera; k.sentrer(k.breddeM / 2, k.hoydeM / 2, 2) })
  await ro()
  const tilbake = await page.evaluate(() => {
    const { ark, kamera: k } = window.__beta
    const midt = ark.tre.search({ minX: k.breddeM / 2 - 1, minY: k.hoydeM / 2 - 1, maxX: k.breddeM / 2 + 50, maxY: k.hoydeM / 2 + 5 })
    return { s: k.s, bom: midt.some((b) => b.symbolMm && b.montert), kant: midt.some((b) => b.storM < 10 && b.montert) }
  })
  sjekk('det smått kommer tilbake når man zoomer inn', tilbake.bom && tilbake.kant, `zoom ${tilbake.s.toFixed(2)}`)
  await page.evaluate(({ cx, cy, s }) => window.__beta.kamera.sentrer(cx, cy, s), etterKnip)
  await ro()
  t = await tilstand()

  const for3 = await tilstand()
  await page.touchscreen.tap(206, 600)
  await sov(90)
  await page.touchscreen.tap(206, 600)
  await page.waitForFunction((s) => window.__beta.kamera.s > s * 1.5, for3.s, { timeout: 4000 }).catch(() => {})
  await ro()
  t = await tilstand()
  sjekk('dobbelttrykk zoomer inn', t.s > for3.s * 1.5)

  await page.locator('#kn-ut').tap()
  await ro()
  sjekk('minus-knappen zoomer ut', (await tilstand()).s < t.s)

  // ---------- Søk ----------
  await page.locator('#sok-felt').fill('røyk')
  await page.waitForSelector('#sok-treff button')
  sjekk('søk finner navnet uansett store og små bokstaver',
    await page.locator('#sok-treff button', { hasText: 'Røyksted' }).count() === 1)
  await page.locator('#sok-treff button', { hasText: 'Røyksted' }).tap()
  await page.waitForSelector('.sok-ring')
  await ro()
  const midt = await page.evaluate(() => {
    const ring = document.querySelector('.sok-ring').getBoundingClientRect()
    return Math.hypot(ring.x + ring.width / 2 - innerWidth / 2, ring.y + ring.height / 2 - innerHeight / 2)
  })
  sjekk('søk flyr til treffet og ringer det inn', midt < 3, `${midt.toFixed(1)} px fra midten`)
  const navnVist = () => page.evaluate(() => {
    const el = [...document.querySelectorAll('.ark text')].find((t) => t.textContent === 'Røyksted')
    return !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0
  })
  sjekk('navnet på treffet står på kartet', await navnVist())

  // ---------- Rotasjon ----------
  await gest([[[130, 450], [206, 350]], [[282, 450], [206, 550]]], 14)
  await ro()
  t = await tilstand()
  sjekk('to fingre i ring roterer kartet', Math.abs(t.r) > 0.5, `${(t.r * 180 / Math.PI).toFixed(0)}°`)
  sjekk('nord-knappen vises når kartet er vridd', await page.locator('#kn-nord').isVisible())
  const skjevhet = await page.evaluate(() => {
    const tekst = [...document.querySelectorAll('.ark text')].find((t) => t.textContent === 'Røyksted')
    if (!tekst) return null
    const m = tekst.getScreenCTM()
    return Math.abs(Math.atan2(m.b, m.a))
  })
  sjekk('navnene står opp på et vridd kart', skjevhet !== null && skjevhet < 0.02,
    skjevhet === null ? 'navnet er ikke i DOM-en' : `${(skjevhet * 180 / Math.PI).toFixed(1)}° fra vannrett`)
  await page.locator('#kn-nord').tap()
  await page.waitForFunction(() => Math.abs(window.__beta.kamera.r - window.__beta.kamera.nord) < 1e-4)
  await ro()
  sjekk('nord-knappen vender kartet tilbake', !(await page.locator('#kn-nord').isVisible()))

  // ---------- Lag og tema ----------
  const for4 = await tilstand()
  await page.locator('#kn-lag').tap()
  await page.waitForSelector('#lag-ark[open]')
  await page.locator('#lagvalg input[value="kontur"]').uncheck()
  t = await tilstand()
  const kurver = () => page.evaluate(() => document.querySelectorAll('.ark [data-layer="kontur"] path').length)
  sjekk('et lag som slås av tas ut av DOM-en', await kurver() === 0 && t.montert < for4.montert,
    `${for4.montert} → ${t.montert} noder`)
  await page.locator('#lagvalg input[value="kontur"]').check()
  // Ikke nødvendigvis samme antall som før: blader i hysterese-randa utenfor
  // monterings-margen ble stående fra forrige utsnitt, og hentes ikke inn igjen.
  sjekk('laget kommer tilbake', await kurver() > 0)

  const bakgrunn = () => page.evaluate(() => getComputedStyle(document.getElementById('kartflate')).backgroundColor)
  const lys = await bakgrunn()
  // Rekkefølgen måles i bilder, ikke i millisekunder: paletten skal stå før
  // første bilde etter byttet, relieffet i et senere.
  const bytte = await page.evaluate(async () => {
    const flate = document.getElementById('kartflate')
    const fyll = () => document.querySelector('.ark [data-layer="hillshade"] path')?.getAttribute('fill') ?? null
    const bg0 = getComputedStyle(flate).backgroundColor, f0 = fyll()
    const valg = document.getElementById('tema-valg')
    valg.value = 'dark'
    valg.dispatchEvent(new Event('change', { bubbles: true }))
    let bgBilde = null, fyllBilde = null
    for (let i = 0; i < 240 && fyllBilde === null; i++) {
      if (bgBilde === null && getComputedStyle(flate).backgroundColor !== bg0) bgBilde = i
      const f = fyll()
      if (f && f !== f0) fyllBilde = i
      else await new Promise((ok) => requestAnimationFrame(ok))
    }
    return { bgBilde, fyllBilde, f0, f1: fyll() }
  })
  const mork = await bakgrunn()
  sjekk('stemningen bytter arkets farger', lys !== mork, `${lys} → ${mork}`)
  sjekk('tema-byttet maler paletten først og relieffet etterpå',
    bytte.bgBilde === 0 && bytte.fyllBilde >= 2 && bytte.f0 !== bytte.f1,
    `palett i bilde ${bytte.bgBilde}, relieff i bilde ${bytte.fyllBilde} (${bytte.f0} → ${bytte.f1})`)
  await page.keyboard.press('Escape')
  await page.locator('#kn-tema').tap()
  sjekk('dag/natt-knappen går tilbake til lyst kart', (await bakgrunn()) === lys)
  await page.waitForFunction((f) => document.querySelector('.ark [data-layer="hillshade"] path')?.getAttribute('fill') === f,
    bytte.f0)

  // ---------- Posisjon ----------
  const senter = await page.evaluate(() => {
    const b = window.__beta.fliser[0].meta.bbox
    return { latitude: (b.south + b.north) / 2 + 0.004, longitude: (b.west + b.east) / 2 + 0.004 }
  })
  await ctx.setGeolocation(senter)
  await page.locator('#kn-gps').tap()
  await page.waitForSelector('#gps-lag circle', { state: 'attached', timeout: 8000 })
  await sov(100)
  await ro()
  const prikk = await page.evaluate(() => {
    const r = [...document.querySelectorAll('#gps-lag circle')].at(-1).getBoundingClientRect()
    return Math.hypot(r.x + r.width / 2 - innerWidth / 2, r.y + r.height / 2 - innerHeight / 2)
  })
  sjekk('posisjons-knappen slår på og sentrerer', prikk < 4 &&
    await page.locator('#kn-gps').getAttribute('aria-pressed') === 'true', `${prikk.toFixed(1)} px fra midten`)
  await page.locator('#kn-gps').tap()
  sjekk('et trykk til på en sentrert posisjon slår av',
    await page.locator('#kn-gps').getAttribute('aria-pressed') === 'false')

  // ---------- Mosaikken ----------
  await page.evaluate(() => {
    const { kamera: k } = window.__beta
    k.sentrer(k.grenser[2], k.grenser[3], k.s)
  })
  await sov(100)
  await ro()
  const hjorne = await page.evaluate(() => {
    const { ark, fliser, kamera: k } = window.__beta
    const iBildet = new Set()
    for (const b of ark.montert) iBildet.add(b.flis)
    return { fliser: iBildet.size, alle: fliser.length, bredde: (k.grenser[2] - k.grenser[0]) / k.breddeM }
  })
  sjekk('arket er tre fliser bredt, og hjørnet monterer bare flisene der',
    Math.abs(hjorne.bredde - 3) < 0.01 && hjorne.fliser >= 1 && hjorne.fliser < hjorne.alle,
    `${hjorne.fliser} av ${hjorne.alle} fliser har noder i DOM-en`)

  // ---------- Ytelses-porten ----------
  // Porten teller noder og DOM-skrivinger, ikke millisekunder: et tall i ms er
  // en påstand om runnerens fart. Skrivingene telles med en MutationObserver
  // på arket, bilde for bilde, mens en finger drar.
  await page.evaluate(() => {
    const k = window.__beta.kamera
    const [x0, y0, x1, y1] = k.grenser
    k.sentrer((x0 + x1) / 2, (y0 + y1) / 2, 2.6)
  })
  await sov(100)
  await ro()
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
  const stille = () => page.waitForFunction(() => !window.__beta.kamera.iGest && !window.__beta.sist.rest, null, { timeout: 10000 })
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
    const { ark, kamera: k, flate } = window.__beta
    const [x0, y0, x1, y1] = k.utsnitt()
    const mx = (x1 - x0) * flate.marger.ut + 1, my = (y1 - y0) * flate.marger.ut + 1
    let utenfor = 0
    for (const b of ark.montert) {
      if (b.maxX < x0 - mx || b.minX > x1 + mx || b.maxY < y0 - my || b.minY > y1 + my) utenfor++
    }
    let fremmede = 0
    for (const f of window.__beta.fliser) for (const beh of f.beholdere) {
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

  // ---------- Flis ut ----------
  const ut = await page.evaluate(() => {
    const { flate, ark, fliser } = window.__beta
    const flis = fliser.at(-1)
    const for_ = { fliser: fliser.length, totalt: ark.totalt }
    const ok = flate.fjernFlis(flis.id)
    return {
      ok, for_, fliser: fliser.length, totalt: ark.totalt, blader: flis.blader.length,
      iDom: flis.rot.isConnected, aktiv: flate.fjernFlis(fliser[0].id),
    }
  })
  sjekk('en naboflis kan tas ut av arket igjen',
    ut.ok && ut.fliser === ut.for_.fliser - 1 && ut.totalt === ut.for_.totalt - ut.blader && !ut.iDom && !ut.aktiv,
    `${ut.for_.fliser} → ${ut.fliser} fliser, ${ut.for_.totalt} → ${ut.totalt} blader`)

  // ---------- Hjulet mot en flytur ----------
  // Åpningen av et kart er en flytur. Et hjul-hakk midt i den skal vinne;
  // ellers fortsetter flyturen til målet sitt og kaster zoomen.
  const forFly = await page.evaluate(() => {
    const k = window.__beta.kamera
    const s = k.s
    k.gaTil({ s: Math.min(k.tak, s * 2), ms: 900 })
    return { s, maal: Math.min(k.tak, s * 2) }
  })
  await page.waitForTimeout(150)
  await page.mouse.move(206, 500)
  await page.mouse.wheel(0, 64)
  await page.waitForTimeout(1100)
  const etterFly = await page.evaluate(() => window.__beta.kamera.s)
  sjekk('et hjul-hakk avbryter en flytur', etterFly < forFly.maal * 0.9,
    `${forFly.s.toFixed(2)} → ${etterFly.toFixed(2)}, målet var ${forFly.maal.toFixed(2)}`)

  // ---------- Hele arket, også mens noe venter ----------
  // 3D-lagene og eksporten leser arket etter en `await`. Arket skal stå helt
  // til løftet er avgjort, også om kameraet flytter seg imens.
  const helt = await page.evaluate(async () => {
    const { flate, ark, kamera: k } = window.__beta
    k.sentrer(k.breddeM / 2, k.hoydeM / 2, k.tak / 2)
    await new Promise((ok) => setTimeout(ok, 400))
    const for_ = ark.montert.size
    const synk = flate.medHeleArket(() => ark.montert.size)
    const under = await flate.medHeleArketAsync(async () => {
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

  // ---------- Tilbake ----------
  await page.locator('.topprad a').tap()
  await page.waitForSelector('#liste:not([hidden])')
  sjekk('tilbake-knappen rydder kartet ut av DOM-en',
    await page.evaluate(() => !window.__beta && !document.querySelector('.ark')))

  sjekk('ingen JS-feil', jsFeil.length === 0, jsFeil.join(' | '))
} catch (feil) {
  sjekk('røyktesten kjørte til ende', false, feil.message)
  if (jsFeil.length) console.log('JS-feil:', jsFeil.join(' | '))
} finally {
  await browser.close()
  preview.kill()
}

const rode = resultat.filter((r) => !r.ok)
console.log(`\n${resultat.length - rode.length} av ${resultat.length} sjekker grønne`)
process.exit(rode.length ? 1 : 0)

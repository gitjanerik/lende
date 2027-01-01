#!/usr/bin/env node
// Røyktest for RUTINGEN: hver rute, hver redirect, og boot-gjenopptaket.
//
// HVORFOR den er egen: royk-mapview.mjs monterer ÉN rute (/kart/:id) og trykker
// på domenene der. Den sier ingenting om at /about lander på /om, at
// /kart/nytt?lat=… beholder query-en, eller at beforeEach-hooken som gjenopptar
// forrige kart fortsatt returnerer en gyldig location. Alt det er
// vue-router-kontrakt, og en major-oppgradering (4 → 5, v5.22.7) er nøyaktig når
// den brytes.
//
// Feilmodusen er dessuten stille: en redirect som slutter å virke gir en blank
// side eller en URL som ser rett ut mens ingenting rendret. Derfor sjekkes BÅDE
// slutt-URL og at det faktisk står noe i DOM-en.

import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'

const PORT = 5188
const BASE = `http://localhost:${PORT}/lende`

// [gå til, forventet slutt-sti, en tekst/selektor som beviser at noe rendret]
const RUTER = [
  ['/',               '/lende/',               'body'],
  ['/nytt',           '/lende/nytt',           'body'],
  ['/tegnforklaring', '/lende/tegnforklaring',  'body'],
  ['/om',             '/lende/om',             'text=Om Lende'],
  // Redirectene. /about er den viktigste: den er den offentlige lenka utenfra.
  ['/about',          '/lende/om',             'text=Om Lende'],
  ['/kart',           '/lende/',               'body'],
  // Fritt lende (v6.5.0–v7.8.14). Modusen er slettet, og stien er en redirect
  // til forsiden — den kan stå i et bokmerke eller på en hjemskjerm, og en
  // modus som er borte skal lande et sted og ikke på ingenting.
  ['/fritt',          '/lende/',               'body'],
  // Ruteplanleggeren (til v9.0.1) er slettet på samme måte. En delt rute-lenke
  // bar ruta i query-en; den skal lande på forsiden og ikke på en tom side.
  ['/rute',           '/lende/',               'body'],
  ['/ruteplanlegger?fra=a', '/lende/',         'body'],
  // Betaen (v9.0.64–v9.0.72) var en egen side med kartet i hash-en. Adressen
  // skal lande på forsiden, uten hash-en.
  ['/beta/',          '/lende/',               'body'],
  ['/beta/#vardasen', '/lende/',               'body'],
  // Query MÅ bevares gjennom funksjons-redirecten — den er skrevet som
  // `redirect: to => ({ name, query: to.query })`, og det er den formen en
  // major-oppgradering av ruteren typisk rører.
  ['/kart/nytt?lat=59.84&lon=10.41', '/lende/nytt?lat=59.84&lon=10.41', 'body'],
  // En ukjent adresse. GitHub Pages svarer med en kopi av index.html, så uten
  // oppsamlingsruta starter appen og tegner ingenting (til v9.0.64).
  ['/finnes/ikke?x=1', '/lende/finnes/ikke?x=1', 'text=Siden finnes ikke'],
]

const sov = (ms) => new Promise((ok) => setTimeout(ok, ms))
const resultat = []
function sjekk(navn, ok, detalj) {
  resultat.push({ navn, ok })
  console.log(`${ok ? '✓' : '✗'} ${navn}${detalj ? ` — ${detalj}` : ''}`)
}

if (!existsSync('dist/index.html')) {
  console.log('dist/ mangler — kjør npm run build først')
  process.exit(1)
}
// Vite startes direkte og ikke gjennom npx, ellers stopper `kill()` bare npx.
const preview = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'],
  { stdio: 'ignore', detached: false })
for (let i = 0; i < 60; i++) {
  try { const r = await fetch(`${BASE}/`); if (r.ok) break } catch { /* ikke oppe ennå */ }
  await sov(500)
}

const browser = await chromium.launch({
  executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined,
})
const ctx = await browser.newContext({
  viewport: { width: 430, height: 900 },
  // Service workeren tar over ved første besøk, og da laster main.js siden på nytt
  // midt i en måling («Execution context was destroyed»).
  serviceWorkers: 'block',
})
const page = await ctx.newPage()
const jsFeil = []
page.on('pageerror', (e) => jsFeil.push(e.message))

try {
  for (const [fra, forventet, bevis] of RUTER) {
    // Nullstill lagret state FØR hver navigasjon. Uten dette forurenser løkka
    // seg selv: en visning som monterer skriver `lende-last-mode` (forsiden og
    // kartet gjør det), og da sender boot-hooken en senere fersk last av «/»
    // videre dit. Boot-hooken testes for seg, lenger ned.
    //
    // Å tømme rett etter `domcontentloaded` er en KAPPESTRID mot appen som
    // nettopp startet: visningen kan skrive nøkkelen ETTER at vi tømte, og da
    // overlever verdien til neste navigasjon. Vi lar derfor boot-en gjøre seg
    // ferdig først, tømmer, og VERIFISERER at det ble tomt.
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 45_000 })
    const tøm = () => page.evaluate(() => {
      try {
        localStorage.clear(); sessionStorage.clear()
        return localStorage.length
      } catch { return -1 }
    })
    for (let forsøk = 0; forsøk < 4; forsøk++) {
      await sov(250)          // la boot-hook + evt. redirect + mount fullføre
      if (await tøm() === 0) break
    }
    await page.goto(`${BASE}${fra}`, { waitUntil: 'domcontentloaded', timeout: 45_000 })
    await sov(600)
    const url = new URL(page.url())
    const faktisk = url.pathname + url.search + url.hash
    let rendret = false
    try {
      await page.locator(bevis).first().waitFor({ state: 'attached', timeout: 6000 })
      rendret = (await page.evaluate(() => document.body.innerText.trim().length)) > 0
    } catch { /* rendret = false */ }
    sjekk(`${fra} → ${forventet}`, faktisk === forventet && rendret,
      faktisk === forventet ? (rendret ? 'rendret' : 'RIKTIG URL men TOM side') : `landet på ${faktisk}`)
  }

  // Boot-gjenopptaket: beforeEach-hooken sender brukeren til forrige kart ved
  // FERSK last på «/». Den returnerer en named location med params, som er
  // formen ruteren må fortsette å godta. Hooken kjører bare én gang per
  // sidelast (bootChecked), så det MÅ være en ny page.
  const s2 = await ctx.newPage()
  s2.on('pageerror', (e) => jsFeil.push(e.message))
  await s2.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  await s2.evaluate(() => {
    localStorage.setItem('lende-last-mode', 'kart')
    localStorage.setItem('lende-last-map', 'vardasen')
    localStorage.removeItem('lende-boot-pending')
  })
  await s2.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  await sov(900)
  const bootUrl = new URL(s2.url()).pathname
  sjekk('boot-gjenopptak: «/» → forrige kart', bootUrl === '/lende/kart/vardasen',
    bootUrl === '/lende/kart/vardasen' ? 'sendt til kartet' : `ble stående på ${bootUrl}`)
  await s2.close()

  // En som sist sto i Ruteplanleggeren har `rute` liggende i lageret. Modusen
  // er slettet (v9.0.2), og verdien skal bety «forsiden» — ikke en redirect til
  // en sti som igjen redirecter, og ikke en tom side.
  const s2b = await ctx.newPage()
  s2b.on('pageerror', (e) => jsFeil.push(e.message))
  // Lageret settes fra /om: forrige sjekk etterlot et kart som siste modus, og
  // et besøk på «/» ville montert MapView, som skriver nøklene tilbake.
  await s2b.goto(`${BASE}/om`, { waitUntil: 'domcontentloaded' })
  await s2b.evaluate(() => {
    localStorage.clear()
    localStorage.setItem('lende-last-mode', 'rute')
  })
  await s2b.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  await sov(900)
  const ruteArv = new URL(s2b.url()).pathname
  sjekk('boot-gjenopptak: en lagret «rute»-modus lander på forsiden', ruteArv === '/lende/',
    `landet på ${ruteArv}`)
  await s2b.close()

  // «NYTT TURKART» I HOVEDMENYEN (v7.8.14), raden som avløste Fritt lende.
  // Tre ting måles, og alle tre er nettverksfrie — byggingen som følger etter
  // en vellykket fix er MapLibrarys og hører ikke hjemme i en ruting-røyktest.
  //
  //   1. Raden finnes og sier hva man får FØR man trykker. Meta-linja er
  //      brukerens egen standardbredde, ikke en konstant, så sjekken matcher
  //      formen («N × N km · fra din posisjon») og ikke tallet.
  //   2. En NEKTET tillatelse sier fra, RETT UNDER raden. Det var hele
  //      bestillingen: en knapp som ikke gjør noe og ikke sier hvorfor er
  //      identisk med en ødelagt knapp.
  //   3. Varselet kan X-es ut. Uten det blir boksen stående til man lukker
  //      hele menyen — og den dytter alt under seg nedover imens.
  //
  // `getCurrentPosition` overstyres i sida framfor å nekte tillatelsen i
  // konteksten: Playwright har ingen «avslå»-tilstand, bare «ikke gitt», og den
  // gir en prompt som aldri besvares i stedet for kode 1.
  const sM = await ctx.newPage()
  sM.on('pageerror', (e) => jsFeil.push(e.message))
  await sM.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  await sov(900)
  await sM.locator('button[aria-label="Åpne meny"]').click()
  await sov(500)
  // MENYEN HAR TRE VALG ØVERST (v9.0.36): «Nytt turkart» (fylt, åpner skjemaet),
  // GPS-snarveien (omriss) og «Mine kart». Sjekken måler rekkefølgen i DOM-en
  // og at bare den første er fylt.
  const meny = await sM.evaluate(() => {
    const tekst = (el) => el.innerText.replace(/\s*\n\s*/g, ' · ').trim()
    const cta = document.querySelector('.am-nytt')
    const snarvei = document.querySelector('.am-snarvei')
    const kart = document.querySelector('.am-kart')
    const forste = cta?.closest('.am-primary')?.querySelector('button')
    return {
      cta: cta ? tekst(cta) : '',
      kart: kart ? tekst(kart) : '',
      snarvei: snarvei ? tekst(snarvei) : '',
      ctaForst: !!cta && forste === cta && !!snarvei && !!kart
        && !!(cta.compareDocumentPosition(snarvei) & Node.DOCUMENT_POSITION_FOLLOWING)
        && !!(snarvei.compareDocumentPosition(kart) & Node.DOCUMENT_POSITION_FOLLOWING),
      fylt: cta ? getComputedStyle(cta).backgroundColor : '',
      snarveiFlate: snarvei ? getComputedStyle(snarvei).backgroundColor : '',
      alt: document.querySelector('.app-menu')?.innerText ?? '',
    }
  })
  sjekk('GPS-snarveien sier at den er en snarvei, krever GPS og hvor stort kartet blir',
    /^Kart der du står\s*·?\s*Snarvei · Krever GPS · bygger \d+ × \d+ km med en gang$/i.test(meny.snarvei),
    meny.snarvei || 'fant ingen snarvei')
  sjekk('«Nytt turkart» står øverst som eneste fylte knapp, foran snarveien og «Mine kart»',
    meny.ctaForst && /^Nytt turkart/.test(meny.cta) && /^Mine kart/.test(meny.kart)
      && !/rgba\(0, 0, 0, 0\)|transparent/.test(meny.fylt)
      && /rgba\(0, 0, 0, 0\)|transparent/.test(meny.snarveiFlate),
    `rekkefølge=${meny.ctaForst}, flate=${meny.fylt}, snarvei=${meny.snarveiFlate}`)
  sjekk('hovedmenyen har verken Fritt lende eller ruter igjen',
    !/Fritt lende|Mine ruter|Ny rute|Ruteplanlegger/.test(meny.alt), 'ingen slike rader')

  await sM.evaluate(() => {
    navigator.geolocation.getCurrentPosition = (_ok, feil) => feil({ code: 1, message: 'denied' })
  })
  await sM.locator('.am-snarvei').click()
  await sov(400)
  const varsel = await sM.evaluate(() => {
    const el = document.querySelector('[role="alert"]')
    if (!el) return null
    const cta = document.querySelector('.am-snarvei').getBoundingClientRect()
    const kart = document.querySelector('.am-kart').getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return {
      tekst: el.innerText.trim(),
      // Mellom knappen og neste rad: et svar et annet sted enn spørsmålet
      // leses ikke.
      underRaden: r.top >= cta.bottom - 1 && r.bottom <= kart.top + 1,
      harX: !!el.querySelector('button'),
    }
  })
  sjekk('avvist GPS gir et varsel rett under knappen, med en X',
    varsel?.tekst === 'GPS-tillatelse avvist' && varsel.underRaden && varsel.harX,
    varsel ? `«${varsel.tekst}», under=${varsel.underRaden}, X=${varsel.harX}` : 'ingen boks')

  await sM.locator('[role="alert"] button').click().catch(() => {})
  await sov(300)
  const borte = await sM.evaluate(() => !document.querySelector('[role="alert"]'))
  sjekk('X-en skjuler varselet', borte, borte ? 'borte' : 'står igjen')

  // TEKSTEN I VARSELET MÅ FØLGE TEKSTSKALAEN (v7.8.16). Boksen sto med
  // `text-[13px]`, altså en ABSOLUTT piksel-verdi, og hovedmenyen skalerer ved å
  // sette en rot-font på `16px × skalaen` og måle alt annet i `em` — så varselet
  // var det ene i menyen som IKKE vokste. Den er nå `em`, og det er nettopp den
  // typen verdi som «ryddes» tilbake til px av en som måler den i modalen, der
  // `zoom` skjuler forskjellen. Sjekken måler derfor i MENYEN, og måler
  // FORHOLDET mellom to skalaer i stedet for et tall: et tall ville vært en
  // påstand om nettleserens rot-font.
  const fontVed = async (skala) => {
    await sM.evaluate((v) => localStorage.setItem('lende-ui-text-scale', String(v)), skala)
    await sM.reload({ waitUntil: 'domcontentloaded' })
    await sov(700)
    await sM.locator('button[aria-label="Åpne meny"]').click()
    await sov(400)
    await sM.evaluate(() => {
      navigator.geolocation.getCurrentPosition = (_ok, feil) => feil({ code: 1, message: 'denied' })
    })
    await sM.locator('.am-snarvei').click()
    await sov(400)
    return sM.evaluate(() => {
      const el = document.querySelector('[role="alert"] span')
      return el ? parseFloat(getComputedStyle(el).fontSize) : 0
    })
  }
  const font100 = await fontVed(1)
  const font150 = await fontVed(1.5)
  const vekst = font100 ? font150 / font100 : 0
  sjekk('varselteksten vokser med tekstskalaen i hovedmenyen',
    font100 > 0 && Math.abs(vekst - 1.5) < 0.06,
    `${font100.toFixed(1)} px → ${font150.toFixed(1)} px (×${vekst.toFixed(2)})`)
  await sM.evaluate(() => localStorage.removeItem('lende-ui-text-scale'))
  await sM.close()

  // UTSNITTS-VELGEREN VISER SAMME BOKS (v7.8.16). Den sto igjen med den lange
  // varianten — etikett PLUSS «Trykk på låsikonet i adressefeltet …» — og uten
  // X, med den begrunnelsen at flata der har plass. Eieren ba om den korte
  // overalt. Sjekken måler nøyaktig det som var forskjellen: teksten er
  // etiketten alene, og boksen har en vei ut.
  const sV = await ctx.newPage()
  sV.on('pageerror', (e) => jsFeil.push(e.message))
  await sV.goto(`${BASE}/nytt`, { waitUntil: 'domcontentloaded' })
  await sov(900)
  await sV.evaluate(() => {
    navigator.geolocation.getCurrentPosition = (_ok, feil) => feil({ code: 1, message: 'denied' })
  })
  await sV.locator('button[aria-label*="GPS"]').first().click().catch(() => {})
  await sov(500)
  const vVarsel = await sV.evaluate(() => {
    const el = document.querySelector('[role="alert"]')
    return el ? { tekst: el.innerText.trim(), harX: !!el.querySelector('button') } : null
  })
  sjekk('utsnitts-velgeren viser etiketten alene, med X',
    vVarsel?.tekst === 'GPS-tillatelse avvist' && vVarsel.harX,
    vVarsel ? `«${vVarsel.tekst}», X=${vVarsel.harX}` : 'ingen boks')
  await sV.locator('[role="alert"] button').click().catch(() => {})
  await sov(300)
  const vBorte = await sV.evaluate(() => !document.querySelector('[role="alert"]'))
  sjekk('X-en skjuler varselet i utsnitts-velgeren', vBorte, vBorte ? 'borte' : 'står igjen')
  await sV.close()

  // Senteret i «Nytt turkart» leses av flisene i forhåndsvisningen: der brukeren
  // er når tillatelsen alt er gitt, ellers på demokartet.
  for (const [navn, tillatt, lat, lon] of [
    ['åpner på Vardåsen uten GPS-tillatelse', false, 59.813746, 10.414616],
    ['åpner der brukeren er når GPS er tillatt', true, 61.6364, 8.3125],
  ]) {
    const c = await browser.newContext({
      viewport: { width: 390, height: 844 },
      ...(tillatt ? { geolocation: { latitude: 61.6364, longitude: 8.3125 }, permissions: ['geolocation'] } : {}),
    })
    const s = await c.newPage()
    s.on('pageerror', (e) => jsFeil.push(e.message))
    await s.goto(`${BASE}/nytt`, { waitUntil: 'domcontentloaded' })
    await sov(1500)
    const treff = await s.evaluate(([lat, lon]) => {
      const src = [...document.querySelectorAll('div.aspect-square img')].map((i) => i.src)
      const osm = src.map((u) => u.match(/openstreetmap\.org\/(\d+)\/(\d+)\/(\d+)/)).filter(Boolean)
      if (!osm.length) return `ingen fliser (${src[0] ?? 'tomt'})`
      const n = 2 ** Number(osm[0][1]), r = lat * Math.PI / 180
      const x = Math.floor((lon + 180) / 360 * n)
      const y = Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n)
      const xs = osm.map((m) => +m[2]), ys = osm.map((m) => +m[3])
      const midt = (v) => (Math.min(...v) + Math.max(...v)) / 2
      return Math.abs(midt(xs) - x) <= 1 && Math.abs(midt(ys) - y) <= 1 ? 'ok' : `flisene ligger rundt ${midt(xs)}/${midt(ys)}, ventet ${x}/${y}`
    }, [lat, lon])
    sjekk(`Nytt turkart ${navn}`, treff === 'ok', treff)
    await c.close()
  }

  // /om er lukkede seksjoner med søk fra v8.0.13 (Fritt lende-fana falt i
  // v7.8.14 og Ruteplanlegger-seksjonen i v9.0.2). Sjekken trykker på en
  // overskrift og søker, fordi det er de to tingene som kan være brutt uten at
  // markupen ser annerledes ut. Nettverksfri.
  const s6 = await ctx.newPage()
  s6.on('pageerror', (e) => jsFeil.push(e.message))
  await s6.goto(`${BASE}/om`, { waitUntil: 'domcontentloaded' })
  await sov(700)
  const seksjoner = await s6.evaluate(() => [...document.querySelectorAll('[data-seksjon] > summary')]
    .map((el) => el.textContent.trim()))
  sjekk('/om har Turkart som seksjon, og verken Ruteplanlegger eller Fritt lende',
    seksjoner.includes('Turkart') && !seksjoner.includes('Ruteplanlegger') && !seksjoner.includes('Fritt lende'),
    seksjoner.join(', ') || 'fant ingen')
  const lukket = await s6.evaluate(() => [...document.querySelectorAll('[data-seksjon]')].every((d) => !d.open))
  sjekk('/om: seksjonene er lukket fra start', lukket, lukket ? 'alle lukket' : 'noen åpne')

  await s6.locator('summary', { hasText: 'Turkart' }).first().click()
  await sov(300)
  const turkartApen = await s6.evaluate(() => [...document.querySelectorAll('[data-seksjon]')]
    .some((d) => d.open && d.querySelector('summary').textContent.trim() === 'Turkart'
      && d.innerText.trim().length > 200))
  sjekk('/om: Turkart-seksjonen åpnes og forklarer seg', turkartApen, turkartApen ? 'seksjonen åpnet' : 'lukket eller tom')
  await s6.locator('summary', { hasText: 'Turkart' }).first().click()
  await sov(200)

  await s6.fill('#om-sok', 'meridian')
  await sov(300)
  const synlige = await s6.evaluate(() => [...document.querySelectorAll('[data-seksjon]')]
    .filter((d) => !d.hidden).map((d) => ({ tittel: d.querySelector('summary').textContent.trim(), open: d.open })))
  sjekk('/om: søket viser og åpner bare seksjonene med treff',
    synlige.length === 1 && synlige[0].tittel === 'To slags nord' && synlige[0].open,
    JSON.stringify(synlige))

  // Telefontastaturet holder ordet under skriving til mellomrom eller Enter.
  await s6.fill('#om-sok', '')
  await s6.focus('#om-sok')
  const ime = await s6.context().newCDPSession(s6)
  for (const text of ['s', 'sol', 'sollys']) {
    await ime.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length })
  }
  await sov(300)
  const sollys = await s6.evaluate(() => ({
    seksjoner: [...document.querySelectorAll('[data-seksjon]')].filter((d) => !d.hidden).length,
    avsnitt: [...document.querySelectorAll('[data-seksjon] h4')].filter((h) => h.offsetParent).map((h) => h.textContent.trim()),
  }))
  sjekk('/om: søket svarer mens ordet skrives på telefontastatur, og viser bare avsnittene med treff',
    sollys.seksjoner === 2 && sollys.avsnitt.join() === 'Sollys gjennom dagen', JSON.stringify(sollys))
  await s6.fill('#om-sok', '')
  await sov(200)
  const igjen = await s6.evaluate(() => document.querySelectorAll('[data-seksjon][hidden], [data-seksjon] [hidden]').length)
  sjekk('/om: alt er tilbake når søket tømmes', igjen === 0, `${igjen} skjult`)
  await s6.close()

  // TEGNFORKLARINGEN MÅ TÅLE 200 % TEKST (v6.5.43). Raden var en fast
  // 120 px-prøve med `shrink-0` og en tekstspalte som fikk resten: ved 200 % på
  // en telefon ble spalta så smal at etiketten sto som én bokstav pr linje, og
  // arket rant ut til høyre. Sjekken TRYKKER på den nye A-knappen framfor å
  // seede localStorage — det er knappen som er ny, og en seedet verdi ville
  // målt layouten uten å si om knappen virker.
  const sL = await ctx.newPage()
  sL.on('pageerror', (e) => jsFeil.push(e.message))
  await sL.setViewportSize({ width: 360, height: 780 })   // smal telefon = verste fall
  await sL.goto(`${BASE}/tegnforklaring`, { waitUntil: 'domcontentloaded' })
  await sL.evaluate(() => localStorage.removeItem('lende-ui-text-scale'))
  await sL.reload({ waitUntil: 'domcontentloaded' })
  await sov(600)
  const aKnapp = sL.locator('button[aria-label^="Tekststørrelse i grensesnittet"]').first()
  const startEtikett = await aKnapp.getAttribute('aria-label')
  // Fra 100 % til 200 %: tre trykk. Fjerde trykk skal RUNDE tilbake til 100 %.
  for (let i = 0; i < 3; i++) { await aKnapp.click(); await sov(250) }
  const paa200 = await aKnapp.getAttribute('aria-label')
  const flyt = await sL.evaluate(() => {
    const d = document.documentElement
    // Bredeste synlige element mot viewporten — samme spørsmål som
    // «renner arket ut», men det peker på HVEM som gjør det.
    let verst = null
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect()
      if (r.width === 0) continue
      const ut = Math.round(r.right - innerWidth)
      if (ut > 2 && (!verst || ut > verst.ut)) {
        verst = { ut, hvem: `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}` }
      }
    }
    return { doc: d.scrollWidth - d.clientWidth, verst }
  })
  sjekk('Tegnforklaringen renner ikke ut ved 200 % tekst',
    flyt.doc <= 1 && !flyt.verst,
    flyt.verst ? `${flyt.verst.hvem} stikker ${flyt.verst.ut} px utenfor` : `doc-overflyt ${flyt.doc} px`)
  sjekk('A-knappen i Tegnforklaringen bærer sin egen tilstand',
    /100 prosent/.test(startEtikett || '') && /200 prosent/.test(paa200 || ''),
    `${startEtikett} → ${paa200}`)
  await aKnapp.click(); await sov(250)
  const rundet = await aKnapp.getAttribute('aria-label')
  sjekk('A-knappen runder tilbake til 100 %', /100 prosent/.test(rundet || ''), rundet || '')
  // NØYTRAL TILSTAND: skalaen er global og persistert, så en sjekk som lar den
  // stå på 200 % måler neste sjekk på en helt annen layout.
  await sL.evaluate(() => localStorage.removeItem('lende-ui-text-scale'))
  await sL.close()

  // «Nytt turkart» ved 200 % tekst (v6.5.45). To ting brakk der, og begge er
  // usynlige ved 100 %: forhåndsvisningens 50 px-renne på hver side spiste den
  // halverte logiske bredden, så kartet kollapset til en 24 px firkant; og
  // «Lag turkart» var festet til bunnen i dobbel høyde og etterlot knapt plass
  // til én rad i trefflista.
  // MÅLES I MODALEN, ikke på /nytt: `zoom` settes av AppModal, mens
  // MapPickerView ikke skalerer i det hele tatt — en måling på ruta ville stått
  // grønn uansett hva koden gjorde, som den gjorde i første utgave av sjekken.
  const sN = await ctx.newPage()
  sN.on('pageerror', (e) => jsFeil.push(e.message))
  await sN.setViewportSize({ width: 360, height: 780 })   // smal telefon = verste fall
  await sN.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
  await sN.evaluate(() => localStorage.setItem('lende-ui-text-scale', '2'))
  await sN.reload({ waitUntil: 'domcontentloaded' })
  await sov(700)
  await sN.locator('button[aria-label="Åpne meny"]').click()
  await sov(400)
  await sN.locator('.am-nytt').click()
  await sov(900)
  const nytt200 = await sN.evaluate(() => {
    const rute = [...document.querySelectorAll('[role="dialog"] div.aspect-square')]
      .find((n) => n.getBoundingClientRect().width > 0)
    const knapp = [...document.querySelectorAll('[role="dialog"] button')]
      .find((n) => /Lag turkart/.test(n.textContent))
    // Format-knappene: ett ord hver, og ingen av dem skal klippes. Med tre
    // faste kolonner ble «Kvadratisk» delt midt i ordet ved stor tekst — det
    // er nettopp den overflyten `scrollWidth > clientWidth` fanger.
    const fmt = [...document.querySelectorAll('[role="dialog"] button')]
      .filter((n) => /^(Kvadratisk|Stående|Liggende)$/.test(n.textContent.trim()))
    return {
      bredde: rute ? Math.round(rute.getBoundingClientRect().width) : -1,
      festet: knapp ? getComputedStyle(knapp.parentElement).position : 'fant-ingen',
      formater: fmt.map((n) => n.textContent.trim()),
      formatSol: Math.max(0, ...fmt.map((n) => n.scrollWidth - n.clientWidth)),
    }
  })
  // Terskelen er FYSISKE piksler: `zoom: 2` gjør 120 logiske til 240 på skjermen.
  sjekk('Nytt turkart: forhåndsvisningen overlever 200 % tekst',
    nytt200.bredde >= 120, `preview ${nytt200.bredde} px`)
  sjekk('Nytt turkart: tre formater med ett ord hver',
    nytt200.formater.join(',') === 'Kvadratisk,Stående,Liggende', nytt200.formater.join(',') || 'fant ingen')
  sjekk('Nytt turkart: formatknappene klippes ikke ved 200 % tekst',
    nytt200.formatSol === 0, `overflyt ${nytt200.formatSol} px`)
  sjekk('Nytt turkart: «Lag turkart» slipper bunnen over 125 %',
    nytt200.festet === 'static', `position: ${nytt200.festet}`)

  // Tastaturet kan ikke åpnes i en hodeløs nettleser, så sjekken later som.
  // BÅDE visualViewport og innerHeight krymper, som på Android med
  // interactive-widget=resizes-content — en differanse mellom de to fins ikke.
  const tastatur = await sN.evaluate(async () => {
    const vent = () => new Promise((r) => setTimeout(r, 150))
    const bar = document.querySelector('[role="dialog"] [data-bygg-bar]')
    const ekte = Object.getOwnPropertyDescriptor(VisualViewport.prototype, 'height')
    const full = innerHeight
    Object.defineProperty(visualViewport, 'height', { get: () => full - 300, configurable: true })
    Object.defineProperty(window, 'innerHeight', { get: () => full - 300, configurable: true })
    document.getElementById('mappicker-sok').focus()
    visualViewport.dispatchEvent(new Event('resize'))
    await vent()
    const skjult = getComputedStyle(bar).display === 'none'
    Object.defineProperty(visualViewport, 'height', ekte)
    delete window.innerHeight
    visualViewport.dispatchEvent(new Event('resize'))
    await vent()
    return { skjult, tilbake: getComputedStyle(bar).display !== 'none' }
  })
  sjekk('Nytt turkart: «Lag turkart» viker mens tastaturet er oppe, og kommer tilbake',
    tastatur.skjult && tastatur.tilbake, `skjult=${tastatur.skjult}, tilbake=${tastatur.tilbake}`)
  const ekvi = await sN.evaluate(() => {
    const el = document.querySelector('[role="dialog"] [data-ekvi-skyv]')
    el.value = '0'
    el.dispatchEvent(new Event('input', { bubbles: true }))
    return { verdi: el.value, tekst: el.getAttribute('aria-valuetext') }
  })
  sjekk('Nytt turkart: høydekurve-slideren stopper på bredde-gulvet',
    ekvi.verdi === '2' && ekvi.tekst === 'hver 20 m', `indeks ${ekvi.verdi}, «${ekvi.tekst}»`)
  await sN.evaluate(() => localStorage.removeItem('lende-ui-text-scale'))
  await sN.close()

  // 404-siden: logoen kan redigeres. Punktet velges med et trykk, dras med
  // pekeren, hendlene endrer kurven, og tastaturet gjør det samme.
  const nf = await ctx.newPage()
  nf.on('pageerror', (e) => jsFeil.push(e.message))
  await nf.goto(`${BASE}/finnes/ikke`, { waitUntil: 'domcontentloaded' })
  await nf.locator('.logo__svg').waitFor({ timeout: 8000 })
  await sov(900)
  const kurver = () => nf.$$eval('.logo__kurve', (e) => e.map((k) => k.getAttribute('d')))
  const midt = (sel, n = 0) => nf.$$eval(sel, (e, i) => {
    const b = e[i].getBoundingClientRect()
    return [b.x + b.width / 2, b.y + b.height / 2]
  }, n)
  const dra = async ([x, y], dx, dy) => {
    await nf.mouse.move(x, y); await nf.mouse.down()
    await nf.mouse.move(x + dx, y + dy, { steps: 6 }); await nf.mouse.up()
    await sov(120)
  }
  const forst = await kurver()
  // Ankrene står etter toppunktet i DOM-en: nr. 2 er ytterste rings høyre punkt.
  const anker = await midt('.punkt', 2)
  await nf.mouse.click(anker[0], anker[1])
  await sov(120)
  const etterTrykk = await kurver()
  const hendler = await nf.locator('.hendel').count()
  sjekk('404: et trykk på et punkt velger det og viser to hendler, uten å flytte noe',
    hendler === 2 && await nf.locator('.punkt--valgt').count() === 1 && etterTrykk.join() === forst.join(),
    `${hendler} hendler`)
  await dra(anker, 24, -30)
  const etterPunkt = await kurver()
  sjekk('404: å dra punktet endrer bare kurven det hører til',
    etterPunkt[0] !== forst[0] && etterPunkt.slice(1).join() === forst.slice(1).join())
  await dra(await midt('.hendel', 1), -40, 20)
  const etterHendel = await kurver()
  sjekk('404: å dra en hendel endrer kurven', etterHendel[0] !== etterPunkt[0])
  await nf.locator('.punkt').nth(5).focus()
  await nf.keyboard.press('ArrowRight')
  const etterTast = await kurver()
  sjekk('404: piltastene flytter punktet som har fokus',
    etterTast[1] !== etterHendel[1] && await nf.locator('.punkt--valgt').count() === 1)
  await nf.locator('.valg button').click()
  await sov(800)
  sjekk('404: «Tilbakestill» gir logoen tilbake', (await kurver()).join() === forst.join())
  await nf.locator('.valg a').click()
  await sov(500)
  sjekk('404: «Til forsiden» lander på forsiden', new URL(nf.url()).pathname === '/lende/',
    new URL(nf.url()).pathname)
  await nf.close()

  // Deep-lenker skal IKKE røres av hooken.
  const s3 = await ctx.newPage()
  s3.on('pageerror', (e) => jsFeil.push(e.message))
  await s3.goto(`${BASE}/tegnforklaring`, { waitUntil: 'domcontentloaded' })
  await s3.evaluate(() => localStorage.setItem('lende-last-mode', 'rute'))
  await s3.goto(`${BASE}/tegnforklaring`, { waitUntil: 'domcontentloaded' })
  await sov(700)
  const deepUrl = new URL(s3.url()).pathname
  sjekk('boot-gjenopptak rører ikke deep-lenker', deepUrl === '/lende/tegnforklaring',
    `ble på ${deepUrl}`)
} finally {
  await browser.close()
  preview.kill('SIGKILL')
}

sjekk('ingen JS-feil under navigasjonen', jsFeil.length === 0,
  jsFeil.length ? jsFeil.slice(0, 3).join(' | ').slice(0, 300) : '')

const feil = resultat.filter((r) => !r.ok)
console.log(`\n── ruter-royk ──────────────────────────────`)
for (const r of resultat) console.log(`${r.ok ? '✓' : '✗'} ${r.navn}`)
console.log(feil.length ? `\n✗ ${feil.length} sjekk(er) feilet\n` : '\n✓ all ruting svarer som den skal\n')
process.exit(feil.length ? 1 : 0)

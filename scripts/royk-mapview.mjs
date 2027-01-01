#!/usr/bin/env node
// Røyktest for MapView — monterer kartet i en EKTE nettleser og trykker på
// hvert domene som er trukket ut i en composable.
//
// Hvorfor denne finnes: under v5.8.0-uttrekket oppsto tre monteringsfeil (to
// TDZ-feil på verdier sendt inn før de var deklarert, og en tekst-sletting som
// tok med seg tre ubeslektede blokker). ALLE tre passerte `npm run test`
// (1 978 tester) og `npm run build` uten en lyd — Vue-oppsettet kaster først
// når komponenten faktisk monteres, og et bygg monterer ingenting. Denne testen
// fanget alle tre på under et minutt.
//
// Regelen for nye sjekker: én sjekk per domene som er trukket ut, og sjekken
// skal TRYKKE på noe — ikke bare lete etter markup. En knapp som finnes men
// kaller en udefinert funksjon ser frisk ut i DOM-en.
//
// Bruk:
//   npm run royk                  # bygger, starter vite preview, tester
//   npm run royk -- --url=http://localhost:5173/lende   # mot kjørende dev-server
//   npm run royk -- --bilder=/tmp/royk                  # lagre skjermbilder
//   npm run royk -- --bare=dokk --hoppbygg              # bare sjekker med «dokk» i navnet
//
// Exit 1 ved enhver JS-feil i konsollen eller en feilet sjekk.

import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync } from 'node:fs'
import { dirname } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { harEkteDem } from './kartcache-nokkel.mjs'
import { appMistetWcs, kartverketNede } from './wcsProbe.mjs'

// Demokartet har ikke DEM-et lagret: appen henter det fra Kartverket når et
// relieff eller en 3D-visning trenger det (ensureDem i MapView). Er tjenesten
// nede, kan relieff-sjekkene ikke bestå, og en PR skal ikke stå rød av den
// grunn. Hoppet krever BEGGE: appens egen logg sier at hvert endepunkt feilet,
// og proben får 5xx eller ingen forbindelse nå. Ellers er det røde vårt.
class HoppetOver extends Error {}
// Appen mistet tjenesten, men proben får svar: den vakler, eller så er feilen vår.
// Et nytt forsøk skiller dem.
class HoydedataVakler extends Error {}
const konsollLinjer = []
async function hoppUtenHoydedata(hva, linjer = konsollLinjer) {
  if (!appMistetWcs(linjer)) return
  if (await kartverketNede()) {
    throw new HoppetOver(`Kartverkets høydetjeneste (WCS) svarer ikke — ${hva} kan ikke prøves uten DEM`)
  }
  throw new HoydedataVakler(`${hva}: appen fikk ikke høydedata, men Kartverkets høydetjeneste (WCS) svarer`)
}

/** Venter på noe i 3D. Kommer det ikke fordi Kartverket er nede, hoppes sjekken over. */
const ventEllerHopp = (locator, timeout, linjer) => locator.waitFor({ timeout }).catch(async (e) => {
  await hoppUtenHoydedata('3D', linjer)
  throw e
})

const args = process.argv.slice(2)
const flagg = (navn, def = null) => {
  const t = args.find((a) => a.startsWith(`--${navn}=`))
  return t ? t.slice(navn.length + 3) : (args.includes(`--${navn}`) ? true : def)
}
const EGEN_URL = flagg('url')
const BILDER = flagg('bilder')
const EKTEKART = !!flagg('ektekart')
// Sti til et lagret ekte kart. Finnes fila, brukes den i stedet for å bygge —
// se byggEkteKart. CI setter den til en actions/cache-sti.
const KARTCACHE = (() => {
  const v = flagg('kartcache')
  return typeof v === 'string' && v ? v : null
})()
// --lagkart bygger (eller henter fra --kartcache) det ekte Vardåsen-kartet og
// stopper. CI kjører den i en egen forjobb, slik at de parallelle delene kan
// dele ETT kart i stedet for å bygge hvert sitt fra Overpass samtidig.
const LAGKART = !!flagg('lagkart')
// Ett hjul-hakk: kartflata zoomer med utslaget (exp(Δ · 0,0015)), og 64 gir
// 1,1× per hakk.
const HJUL = 64
// Om dagen tegner 3D terreng, skygger og skog, og uten GPU tar et klikk fem
// ganger så lang tid som om natta. 5 s ble sprengt i CI når sola var oppe.
const KLIKK_3D_MS = 20_000
// --ikkebyggkart: bruk et cachet kart hvis det finnes, men rør ALDRI nettet.
// Delene kjører med den, så et tapt artefakt gir sju hoppede sjekker og ikke tre
// samtidige bygg mot Overpass — og delene svarer i det minste likt.
const IKKE_BYGG_KART = !!flagg('ikkebyggkart')
// --del=N/M kjører bare hver M-te sjekk med rest N-1 — CI deler røyktesten
// på M parallelle jobber. Se DEL-kommentaren over kjøre-løkka for hvorfor
// fordelingen er rundgang og ikke sammenhengende blokker.
const DEL = (() => {
  const v = flagg('del')
  if (typeof v !== 'string' || !v) return null
  const m = /^(\d+)\/(\d+)$/.exec(v)
  if (!m) throw new Error(`--del må være på formen N/M, fikk «${v}»`)
  const n = Number(m[1]); const av = Number(m[2])
  if (av < 1 || n < 1 || n > av) throw new Error(`--del=${v} er utenfor 1/1 … ${av}/${av}`)
  return { n, av }
})()
// --bare=<regex>: kjør bare sjekkene navnet matcher. Til FEILSØKING av én
// sjekk — en sjekk som bare er grønn alene, har ikke bevist at den forrige
// ryddet opp etter seg.
const BARE = (() => {
  const v = flagg('bare')
  return typeof v === 'string' && v ? new RegExp(v, 'i') : null
})()
const PREVIEW_PORT = Number(flagg('port')) || 4173
const BASE = EGEN_URL || `http://localhost:${PREVIEW_PORT}/lende`

// Nettverksfeil er ikke det vi tester. Kartet (public/maps/vardasen.svg) ligger
// i repoet, så MONTERINGEN er offline; DEM, kulturminner og vannmålestasjoner
// hentes live og har graceful fallback. Å feile på dem ville gjort røyktesten
// avhengig av at Kartverket er oppe.
// To ting til som er miljø, ikke app:
//   • `navigator.vibrate` blokkeres av Chromium til brukeren har tappet i ramma.
//   • CORS: proxy-Workeren slipper bare gjennom `https://gitjanerik.github.io`,
//     så et kall fra localhost avvises PER DESIGN. Merk hva dette betyr: en ekte
//     CORS-regresjon på produksjons-origin vil røyktesten IKKE se.
const STØY = new RegExp([
  'ERR_', 'Failed to load resource', 'Failed to fetch', 'net::', 'NetworkError',
  '429', '503', 'navigator\\.vibrate', 'blocked by CORS policy',
].join('|'), 'i')

/** En tidligere sjekk kan ha åpnet 3D og lagret ekte svar. Tømmer det med prefikset, og laster på nytt. */
async function tomLager(page, prefiks) {
  await page.evaluate(async (fra) => {
    const db = await new Promise((ok, feil) => {
      const r = indexedDB.open('lende-cache')
      r.onsuccess = () => ok(r.result)
      r.onerror = () => feil(r.error)
    })
    for (const navn of db.objectStoreNames) {
      await new Promise((ok, feil) => {
        const tx = db.transaction(navn, 'readwrite')
        tx.objectStore(navn).delete(IDBKeyRange.bound(fra, `${fra}~`))
        tx.oncomplete = ok
        tx.onerror = () => feil(tx.error)
      })
    }
    db.close()
  }, prefiks)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(1500)
}

// ---- sjekkene -------------------------------------------------------------
// Hver sjekk: { navn, domene, kjør(page) → string (hva som ble observert) }.
// Kast for å feile. `domene` peker på composable-en sjekken dekker, så det er
// synlig hvilke uttrekk som IKKE har røykdekning ennå.

async function settSkala3d(page, prosent) {
  await page.locator('[data-panelknapp="info"]').click()
  const a = page.locator('[data-panel] button[aria-label^="Tekststørrelse i grensesnittet"]')
  for (let i = 0; i < 4 && !(await a.getAttribute('aria-label')).includes(` ${prosent} prosent`); i++) await a.click()
  await page.locator('[data-panelknapp="info"]').click()
}

// 3D-turens knapper i seks skjermformater: ingen utenfor skjermen eller kortet, ingen
// under 44 px, og minst `minFritt` % av høyden fri for kart ved 100 % tekst.
async function maal3dFormater(page, navn, minFritt) {
  const foer = page.viewportSize()
  let naa = 1
  for (const [b, h, skala] of [[332, 739, 1], [320, 568, 1], [739, 332, 1], [568, 320, 1], [568, 320, 2], [332, 739, 2]]) {
    await page.setViewportSize({ width: b, height: h })
    if (skala !== naa) await settSkala3d(page, skala * 100)
    naa = skala
    await page.waitForTimeout(350)
    const m = await page.evaluate(() => {
      const synlig = [...document.querySelectorAll('[role="dialog"][aria-label="3D-visning"] :is(button, [role="slider"])')]
        .filter((e) => !e.closest('[data-toast]') && e.offsetParent && e.getBoundingClientRect().width)
      const hva = (e) => e.ariaLabel || e.innerText.replace(/\s+/g, ' ')
      const feil = []
      for (const e of synlig) {
        const r = e.getBoundingClientRect()
        if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) feil.push(`${hva(e)} er utenfor`)
        const kort = e.closest('[data-turkort]')
        if (!kort) continue
        const k = kort.getBoundingClientRect()
        if (r.height < 43.5 || r.width < 43.5) feil.push(`${hva(e)} er ${Math.round(r.width)}×${Math.round(r.height)}`)
        if (r.left < k.left || r.right > k.right) feil.push(`${hva(e)} stikker ut av kortet`)
      }
      const topp = document.querySelector('[data-panelknapp]').getBoundingClientRect().bottom
      const flater = [...document.querySelectorAll('[data-turkort]')].map((e) => e.getBoundingClientRect().top)
      return { feil, fritt: Math.round((Math.min(...flater) - topp) / innerHeight * 100) }
    })
    if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/${navn}-${b}x${h}-${skala * 100}.png` })
    if (m.feil.length) throw new Error(`${navn} ${b}×${h} ved ${skala * 100} %: ${m.feil.join(', ')}`)
    if (skala === 1 && m.fritt < minFritt) throw new Error(`${navn} ${b}×${h}: bare ${m.fritt} % av høyden er fri`)
  }
  await settSkala3d(page, 100)
  await page.setViewportSize(foer)
  await page.waitForTimeout(300)
}

const SJEKKER = [
  {
    navn: 'kartet monterer',
    domene: 'MapView',
    async kjør(page) {
      const { n, lag } = await ventPåFerdigKart(page)
      // Innebygde vardasen.svg i repoet er en symbol-demo (~400 elementer) —
      // det ekte kartet bygges i deploy-workflowen. Terskelen må derfor treffe
      // «noe er faktisk tegnet», ikke «kartet er detaljrikt».
      if (n < 50) throw new Error(`bare ${n} tegnede elementer — rendret kartet egentlig?`)
      if (lag < 5) throw new Error(`bare ${lag} lag-grupper i SVG-en`)
      return `${n} elementer i ${lag} lag`
    },
  },
  {
    // v5.25.2: de åtte lende-pilene var en periode klampet til viewportens
    // ytterkant og landet under toppbaren, modus-chip-raden, målestokken og
    // FAB-en. Enhetstesten på edgeSafeFrame kjenner bare KONSTANTENE — den kan
    // ikke se at en knapp faktisk ligger under et annet element i nettleseren.
    // Derfor måler denne mot ekte layout, og med elementFromPoint framfor egne
    // selektorer: spørsmålet er ikke «overlapper den denne boksen», men «er det
    // pila man treffer om man trykker der». Alt som ligger over — nå eller etter
    // en framtidig UI-endring — fanges av seg selv.
    navn: 'lende-pilene er faktisk trykkbare og viser pilla',
    domene: 'useMapExtend',
    async kjør(page) {
      // Deterministisk avsløring: draweren skjuler håndtakene (drawerCoversCanvas),
      // så åpne + lukke gir extendZonesVisible false → true, som er nøyaktig
      // signalet «kartet ble relevant» — samme vei som ved lasting av kart.
      try {
        await åpneDrawer(page)
        await lukkDrawer(page)
      } finally { /* måler uansett — feilet lukkingen, sier neste linje det */ }
      await page.waitForTimeout(250)
      const SEL = 'button[aria-label^="Hent kartfliser mot"]'
      const n = await page.locator(SEL).count()
      if (n === 0) throw new Error('ingen lende-piler etter avsløring — fyrte watchen på extendZonesVisible?')

      const dekket = await page.evaluate((sel) => {
        const ut = []
        for (const b of document.querySelectorAll(sel)) {
          const r = b.getBoundingClientRect()
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2
          const treff = document.elementFromPoint(cx, cy)
          if (!treff || !b.contains(treff)) {
            ut.push({
              pil: b.getAttribute('aria-label'),
              over: treff ? `${treff.tagName.toLowerCase()}.${treff.className || ''}`.slice(0, 60) : 'ingenting',
            })
          }
        }
        return ut
      }, SEL)
      if (dekket.length) {
        throw new Error(`${dekket.length} av ${n} lende-piler ligger under noe annet: ` +
          dekket.map((d) => `«${d.pil}» → ${d.over}`).join('; '))
      }

      // TRYKK på noe: hover fyrer preview-emiten, som skal vise pilla med
      // retningsnavn og kostnad. Vi HOLDER oss til hover — et ekte klikk ville
      // startet en nettverks-bygging av nye kartfliser.
      const forste = page.locator(SEL).first()
      const boks = await forste.boundingBox()
      await page.mouse.move(boks.x + boks.width / 2, boks.y + boks.height / 2)
      await page.waitForTimeout(300)
      const pille = await page.evaluate((sel) => {
        const b = document.querySelector(sel)
        const el = b?.querySelector('span:last-of-type')
        if (!el) return null
        return { tekst: el.innerText.trim(), opak: parseFloat(getComputedStyle(el).opacity) }
      }, SEL)
      if (!pille) throw new Error('fant ikke etikett-pilla i håndtaket')
      if (!(pille.opak > 0.5)) throw new Error(`pilla kom ikke fram ved hover (opacity ${pille.opak})`)
      if (!/\+\d/.test(pille.tekst)) throw new Error(`pilla mangler kostnaden «+N»: «${pille.tekst}»`)

      // NØYTRALISERING: flytt pekeren av håndtaket, ellers står pilla og
      // hovertilstanden igjen til neste sjekk.
      await page.mouse.move(4, 4)
      await page.waitForTimeout(150)
      return `${n} piler, alle trykkbare, pille «${pille.tekst}»`
    },
  },
  {
    // v6.5.32: et HOLD på en lende-pil åpnet punkt-arket i tillegg til pilla.
    // Håndtaket stopper `pointerdown` selv, så vår egen long-press-timer fyrte
    // aldri — men nettleserens EGEN long-press sender et `contextmenu` som
    // bobler opp fra knappen til kart-wrapperen, og den åpnet arket.
    //
    // Sjekken måler nøyaktig det: samme event på pila skal IKKE åpne arket, og
    // samme event på kartet skal fortsatt gjøre det. Uten den andre halvdelen
    // ville en for bred vakt sett grønn ut mens høyreklikk på kartet var dødt.
    navn: 'hold på en lende-pil åpner ikke punkt-arket',
    domene: 'useContextLookups',
    async kjør(page) {
      const ARK = 'button[aria-label="Kopier koordinater"]'
      const fyr = (sel) => page.evaluate((s2) => {
        const el = typeof s2 === 'string' ? document.querySelector(s2) : null
        const mål = el ?? document.querySelector('svg.isom-map')
        const r = mål.getBoundingClientRect()
        mål.dispatchEvent(new MouseEvent('contextmenu', {
          bubbles: true, cancelable: true,
          clientX: r.left + r.width / 2, clientY: r.top + r.height / 2,
        }))
      }, sel)

      await fyr('button[aria-label^="Hent kartfliser mot"]')
      await page.waitForTimeout(400)
      if (await page.locator(ARK).count()) {
        throw new Error('punkt-arket åpnet seg av et hold på kantpila')
      }

      await fyr(null)
      await page.waitForTimeout(600)
      if (!(await page.locator(ARK).count())) {
        throw new Error('punkt-arket åpnet seg ikke fra kartet — er vakten for bred?')
      }

      // NØYTRALISERING: arket dekker kartet og skjuler kanthåndtakene.
      await page.locator('button[aria-label="Lukk"]').first().click()
      await page.waitForTimeout(300)
      return 'pila ignorerer holdet, kartet svarer fortsatt'
    },
  },
  {
    // v6.5.32: nettleserens eget hold starter et tekstutvalg, og når vår timer
    // har åpnet punkt-arket ligger ARKET under fingeren — så koordinatlinja ble
    // markert nesten hver gang man åpnet et punkt. Teksten skal fortsatt kunne
    // markeres (opplesing), så fiksen er en vakt som varer fra holdet fyrer til
    // fingeren slippes, og ikke `user-select`/`pointer-events` på teksten.
    //
    // Sjekken måler BEGGE sider: prevented mens fingeren er nede, og ikke
    // prevented etterpå. Bare den første ville stått grønn på en vakt som aldri
    // slippes — altså et ark der ingen kan markere noe.
    navn: 'holdet som åpner punkt-arket markerer ikke teksten i det',
    domene: 'useContextLookups',
    async kjør(page) {
      const kart = await page.locator('svg.isom-map').first().boundingBox()
      const x = kart.x + kart.width / 2, y = kart.y + kart.height / 2
      const prov = () => page.evaluate(() => {
        const el = document.querySelector('button[aria-label="Kopier koordinater"]')?.closest('div')
        if (!el) return null
        const ev = new Event('selectstart', { bubbles: true, cancelable: true })
        el.dispatchEvent(ev)
        return ev.defaultPrevented
      })

      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.waitForTimeout(800)
      const under = await prov()
      await page.mouse.up()
      await page.waitForTimeout(200)
      const etter = await prov()

      if (under === null) throw new Error('punkt-arket åpnet seg ikke av holdet')
      if (!under) throw new Error('utvalget ble ikke stoppet mens fingeren var nede')
      if (etter !== false) throw new Error('vakten slippes ikke — teksten kan ikke markeres etterpå')

      await page.locator('button[aria-label="Lukk"]').first().click()
      await page.waitForTimeout(300)
      return 'stoppet under holdet, fri etterpå'
    },
  },
  {
    // v6.5.32: kroppen i punkt-arket fulgte hovedmenyens 100/125/150/200-valg,
    // men headeren gjorde det ikke — og det er koordinatene der oppe man åpner
    // arket for å lese. Sjekken leser den bundne zoomen på begge blokkene:
    // står valget på 100 % er begge «1», så en sammenlikning av VERDIENE ville
    // vært grønn uansett. Det som måles er at headeren i det hele tatt HAR
    // bindingen — det var nettopp den som manglet.
    navn: 'punkt-arkets header følger tekststørrelse-valget',
    domene: 'ContextMenuSheet',
    async kjør(page) {
      await page.evaluate(() => {
        const el = document.querySelector('svg.isom-map')
        const r = el.getBoundingClientRect()
        el.dispatchEvent(new MouseEvent('contextmenu', {
          bubbles: true, cancelable: true,
          clientX: r.left + r.width / 2, clientY: r.top + r.height / 2,
        }))
      })
      await page.waitForTimeout(500)
      const zoom = await page.evaluate(() => {
        const kopi = document.querySelector('button[aria-label="Kopier koordinater"]')
        if (!kopi) return null
        const header = kopi.closest('[style*="zoom"]')
        const kropp = [...document.querySelectorAll('[style*="zoom"]')]
          .find((el) => el !== header && el.contains(kopi) === false)
        return { header: header?.style.zoom ?? '', kropp: kropp?.style.zoom ?? '' }
      })
      if (!zoom) throw new Error('punkt-arket åpnet seg ikke')
      if (!zoom.header) throw new Error('headeren har ingen zoom-binding — den følger ikke tekststørrelsen')
      if (!zoom.kropp) throw new Error('fant ingen zoom-bundet kropp å sammenlikne med')
      if (zoom.header !== zoom.kropp) {
        throw new Error(`header og kropp står på ulik skala: ${zoom.header} mot ${zoom.kropp}`)
      }

      await page.locator('button[aria-label="Lukk"]').first().click()
      await page.waitForTimeout(300)
      return `header og kropp på samme skala (${zoom.header})`
    },
  },
  {
    // v9.0.1: mini-kartet i punkt-arket er FJERNET på bestilling. Det som sto
    // under det — målestokk, ekvidistanse og kildene — står nå sammen med
    // kartstørrelsen i «Kartdata»-rada, og det er den delen som ikke må bli
    // med ut.
    navn: 'punkt-arket har kartfakta og ikke noe minikart',
    domene: 'ContextMenuSheet',
    async kjør(page) {
      await lukkDrawer(page)
      await page.evaluate(() => {
        const el = document.querySelector('svg.isom-map')
        const r = el.getBoundingClientRect()
        el.dispatchEvent(new MouseEvent('contextmenu', {
          bubbles: true, cancelable: true,
          clientX: r.left + r.width / 2, clientY: r.top + r.height / 2,
        }))
      })
      await page.waitForTimeout(600)
      const h = await page.evaluate(() => {
        const el = [...document.querySelectorAll('.cursor-grab')]
          .find((e) => e.offsetParent && e.closest('.drawer-shell'))
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      })
      if (!h) throw new Error('punkt-arket åpnet seg ikke')
      await page.mouse.move(h.x, h.y)
      await page.mouse.down()
      for (let i = 1; i <= 10; i++) {
        await page.mouse.move(h.x, h.y - i * 40)
        await page.waitForTimeout(20)
      }
      await page.mouse.up()
      await page.waitForTimeout(700)

      const d = await page.evaluate(() => {
        const ark = [...document.querySelectorAll('.drawer-shell')].find((e) => e.offsetParent)
        const fakta = ark?.querySelector('[data-kartfakta]')
        return {
          fakta: fakta?.innerText.replace(/\s+/g, ' ').trim() ?? null,
          kart: ark ? ark.querySelectorAll('svg.isom-map, svg[viewBox] [data-layer]').length : -1,
          bryter: !!ark && /knip for zoom/.test(ark.innerText),
          krysshår: !!document.querySelector('[aria-label="Sentrer detaljkartet på punktet"]'),
        }
      })
      await page.locator('button[aria-label="Lukk"]').first().click()
      await page.waitForTimeout(400)

      if (d.kart || d.bryter || d.krysshår) {
        throw new Error('punkt-arket har fortsatt et minikart eller kontrollene til det')
      }
      if (!d.fakta) throw new Error('«Kartdata»-rada mangler i punkt-arket')
      if (!/\d+([,.]\d+)? × \d+([,.]\d+)? km/.test(d.fakta)) {
        throw new Error(`kartstørrelsen mangler i kartfakta: «${d.fakta}»`)
      }
      if (!/1:[\d\s\u00a0\u202f]+/.test(d.fakta) || !/Høydekurver/i.test(d.fakta)) {
        throw new Error(`målestokk eller ekvidistanse mangler i kartfakta: «${d.fakta}»`)
      }
      if (!/ISOM|DEM/.test(d.fakta)) {
        throw new Error(`kildelinja mangler i kartfakta: «${d.fakta}»`)
      }
      return `uten minikart; «${d.fakta}»`
    },
  },
  {
    navn: 'punkt-arket sier når sola når punktet i dag',
    domene: 'useSolHer',
    krever: 'ektekart',
    async kjør(page) {
      await lukkDrawer(page)
      await apnePunktArk(page)
      const rad = page.locator('[data-sol-her]')
      await ventEllerHopp(rad, 30_000)
      await ventEllerHopp(rad.filter({ hasText: /\S/, hasNotText: 'regner ut' }), 30_000)
      const tekst = (await rad.innerText()).replace(/\s+/g, ' ').trim()
      await page.locator('button[aria-label="Lukk"]').first().click()
      await page.waitForTimeout(300)
      if (!/Sol her fra \d\d:\d\d til \d\d:\d\d|Sol her hele døgnet|Ingen sol her i dag|Sola står ikke opp i dag/.test(tekst)) {
        throw new Error(`uventet svar om sola: «${tekst}»`)
      }
      if (!/[Ff]jell/.test(tekst)) throw new Error(`arket sier ikke om fjellene rundt er med: «${tekst}»`)
      return `«${tekst}»`
    },
  },
  {
    navn: 'høydelinja følger skyven, og ingen ting blir igjen når den lukkes',
    domene: 'useHoydelinje + HoydelinjePanel',
    async kjør(page) {
      await lukkDrawer(page)
      await apnePunktArk(page)
      const flis = page.locator('button', { hasText: /^\s*Høydelinje\s*$/ })
      const mer = page.locator('button', { hasText: /\d+ valg/ }).first()
      if (!await flis.isVisible() && await mer.isVisible()) await mer.click()
      await page.waitForTimeout(400)
      if (!await flis.isVisible()) {
        await page.locator('button[aria-label="Lukk"]').first().click()
        await page.locator('[data-dokk]').waitFor({ timeout: 5000 })
        return 'punktet har ingen høyde på dette kartet, så valget tilbys ikke'
      }
      await flis.click()
      const lesBane = () => page.evaluate(() =>
        document.querySelector('#hoydelinje-layer .hoydelinje-strek')?.getAttribute('d') ?? null)
      await page.waitForFunction(() =>
        document.querySelector('#hoydelinje-layer .hoydelinje-strek')?.getAttribute('d'), null, { timeout: 8000 })
      const foer = await lesBane()
      await page.locator('[data-hoydelinje] button[aria-label="1 meter opp"]').click()
      await page.waitForTimeout(250)
      const etter = await lesBane()
      await page.locator('[data-hoydelinje] button[aria-label="Lukk høydelinje"]').click()
      await page.waitForTimeout(300)
      if (foer === etter) throw new Error('linja sto stille da høyden ble endret')
      if (await page.locator('#hoydelinje-layer').count()) throw new Error('linja ble liggende igjen på kartet')
      if (!await page.locator('[data-dokk]').isVisible()) throw new Error('dokka kom ikke tilbake')
      return `${foer.length} tegn i banen, flyttet av ett trykk`
    },
  },
  {
    navn: 'skogtonene har farge i Turkart og er borte i andre temaer',
    domene: 'mapSettingsApply + skogtoner',
    maksMs: 120_000,
    async kjør(page) {
      return medSeedetKart(page, {
        id: 'royk-skogtoner', navn: 'Skog-arket',
        tillegg: (b, h) => '<style>.isom-map path.skog-hoy{fill:var(--skog-hoy, none)}</style>'
          + `<g data-layer="skog" data-tone="skoghoyde"><path class="skog-hoy" d="M0,0L${b},0L${b},${h}L0,${h}Z"/></g>`,
      }, async () => {
        const farge = () => page.evaluate(() => {
          const p = document.querySelector('svg.isom-map path.skog-hoy')
          return p ? getComputedStyle(p).fill : 'mangler'
        })
        const velg = async (re) => {
          await åpneDrawer(page)
          await velgValg(page, 'kartstil')
          await klikkTekst(page, re, SKUFF)
        }
        try {
          await velg(/^Turkart/)
          const turkart = await farge()
          if (turkart !== 'rgb(176, 207, 140)') throw new Error(`høy skog har fargen ${turkart} i Turkart`)
          await velg(/^Sepia/)
          const sepia = await farge()
          if (sepia !== 'none') throw new Error(`høy skog har fargen ${sepia} i Sepia`)
          return `${turkart} i Turkart, ${sepia} i Sepia`
        } finally {
          await velg(/^Turkart/)
          await lukkDrawer(page)
        }
      })
    },
  },
  {
    // v6.5.49: kroppen i punkt-arket ligger i en `zoom`-blokk, så ved 200 % er
    // den effektive bredden HALVERT — og med faste `grid-cols-2`/`grid-cols-3`
    // fikk «Del kart og sted» rundt 100 px og ble fire ord under hverandre,
    // mens annoteringene ble klippet til «Kn…». Enhetstester ser ingenting av
    // dette: markupen er den samme, det er layouten som brekker.
    navn: 'punkt-arkets knapper klippes ikke ved 200 % tekst',
    domene: 'ContextMenuSheet',
    async kjør(page) {
      const åpne = () => page.evaluate(() => {
        const el = document.querySelector('svg.isom-map')
        const r = el.getBoundingClientRect()
        el.dispatchEvent(new MouseEvent('contextmenu', {
          bubbles: true, cancelable: true,
          clientX: r.left + r.width / 2, clientY: r.top + r.height / 2,
        }))
      })
      await åpne()
      await page.waitForTimeout(500)
      const A = 'button[aria-label^="Tekststørrelse i grensesnittet"]'
      if (!(await page.locator(A).count())) throw new Error('punkt-arket åpnet seg ikke')
      // v8.0.33: knappene som måles bor bak «+ N valg». Uten dette trykket
      // måler sjekken et ark uten dem og er grønn uansett. Tallet på knappen
      // skal dessuten være antallet valg lista faktisk viser.
      const flere = page.locator('[data-flere-valg]').first()
      if (!(await flere.count())) throw new Error('fant ikke «+ N valg» øverst i punkt-arket')
      if (await page.locator('[data-flere-valg-panel]').count()) {
        throw new Error('lista bak «+ N valg» sto åpen før noen trykket')
      }
      await flere.click()
      await page.waitForTimeout(200)
      const telling = await page.evaluate(() => ({
        lovet: Number((document.querySelector('[data-flere-valg]').textContent.match(/\d+/) ?? [])[0]),
        vist: document.querySelectorAll('[data-flere-valg-panel] button:not(:disabled)').length,
        // v9.0.1: ÉN flis-stil. Handlingene var brede rader og «Nærmeste
        // herfra» fliser; nå skal hver knapp i lista ha samme bredde.
        bredder: [...document.querySelectorAll('[data-flere-valg-panel] button')]
          .map((b) => Math.round(b.getBoundingClientRect().width)),
        annotering: /Plasser annotering|Knaus|Brønn/.test(
          document.querySelector('[data-flere-valg-panel]').innerText),
        // Lista skal stå OVER infoen, ikke under den.
        over: (() => {
          const p = document.querySelector('[data-flere-valg-panel]')
          const k = document.querySelector('[data-flere-valg]')
          return !!p && !!(k.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING)
            && p.getBoundingClientRect().top >= k.getBoundingClientRect().bottom - 1
        })(),
      }))
      if (telling.lovet !== telling.vist) {
        throw new Error(`knappen lover ${telling.lovet} valg, lista viser ${telling.vist}`)
      }
      if (!telling.over) throw new Error('lista foldet seg ikke ut rett under knapperaden')
      if (Math.max(...telling.bredder) - Math.min(...telling.bredder) > 1) {
        throw new Error(`valgene har ulik bredde (${[...new Set(telling.bredder)].join(', ')} px) — de skal være like fliser`)
      }
      if (telling.annotering) throw new Error('ISOM-annoteringene står i lista igjen — bare stedsmerket skal være der')
      // 100 → 125 → 150 → 200. Knappen runder tilbake til 100 på det femte.
      let prosent = 0
      for (let i = 0; i < 4; i++) {
        await page.locator(A).first().click()
        await page.waitForTimeout(180)
        prosent = Number(await page.locator(A).first().getAttribute('aria-label')
          .then((s) => (s.match(/(\d+) prosent/) ?? [])[1]))
        if (prosent === 200) break
      }
      const feil = []
      if (prosent !== 200) feil.push(`kom bare til ${prosent} %`)
      const maalt = await page.evaluate(() => {
        const kopi = document.querySelector('button[aria-label="Kopier koordinater"]')
        const ark = kopi?.closest('.drawer-shell')
        if (!ark) return null
        // LINJETALL, ikke `scrollWidth`. Feilen var ikke at teksten ble klippet
        // — en flex-knapp bryter i stedet, og «Del kart og sted» ble til fire
        // ord under hverandre uten at én eneste piksel var i overflyt. Range
        // over tekstnoden gir ett rektangel per linje, altså det man ser.
        const linjer = (el) => {
          const r = document.createRange()
          r.selectNodeContents(el)
          return r.getClientRects().length
        }
        const brede = [...ark.querySelectorAll('button span')]
          .filter((el) => el.textContent.trim().length > 4 && el.offsetParent)
          .map((el) => ({ tekst: el.textContent.trim().slice(0, 24), n: linjer(el) }))
          .filter((x) => x.n > 2)
        // Et `truncate` som klipper bort et ord er den andre halvdelen.
        const klippet = [...ark.querySelectorAll('button span, button div')]
          .filter((el) => el.scrollWidth > el.clientWidth + 1 && el.textContent.trim())
          .map((el) => el.textContent.trim().slice(0, 24))
        // v6.5.77: tekst-kolonnen i headeren skal ha HELE bredden. A-knappen
        // og X sto i samme rad og tok ~80 px, og en kolonne som er 80 px for
        // smal ser helt normal ut i markup — det er bare linjene som brekker.
        // Kolonnen bærer `zoom`, og rektangelet er den VISUELLE bredden, altså
        // direkte sammenliknbar med forelderens.
        // Forelderens INNHOLDSBREDDE, ikke rektangelet: headeren har `px-4`,
        // og en rå sammenlikning ville meldt 32 px tap på en kolonne som
        // allerede fyller alt den kan (samme felle som værradens måling,
        // v6.3.12).
        const kolonne = kopi.closest('[style*="zoom"]')
        const vert = kolonne?.parentElement
        const cs = vert ? getComputedStyle(vert) : null
        const bredde = kolonne && vert
          ? Math.round(vert.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
                       - kolonne.getBoundingClientRect().width)
          : null
        return {
          brede: brede.slice(0, 4).map((x) => `«${x.tekst}» på ${x.n} linjer`),
          klippet: klippet.slice(0, 4),
          // Arket selv skal aldri kunne rulles sidelengs.
          sidelengs: ark.scrollWidth - ark.clientWidth,
          breddetap: bredde,
        }
      })
      if (!maalt) feil.push('fant ikke arket etter skalering')
      else {
        if (maalt.brede.length) feil.push(maalt.brede.join(', '))
        if (maalt.klippet.length) feil.push(`klippet tekst: ${maalt.klippet.join(', ')}`)
        if (maalt.sidelengs > 1) feil.push(`arket ruller ${maalt.sidelengs} px sidelengs`)
        if (maalt.breddetap == null) feil.push('fant ikke tekst-kolonnen i headeren')
        else if (maalt.breddetap > 4) {
          feil.push(`headerens tekst-kolonne er ${maalt.breddetap} px smalere enn arket`)
        }
      }

      // NØYTRAL TILSTAND: runde tilbake til 100 % og lukke arket.
      for (let i = 0; i < 4; i++) {
        const na = Number(await page.locator(A).first().getAttribute('aria-label')
          .then((s) => (s.match(/(\d+) prosent/) ?? [])[1]))
        if (na === 100) break
        await page.locator(A).first().click()
        await page.waitForTimeout(180)
      }
      await page.locator('button[aria-label="Lukk"]').first().click()
      await page.waitForTimeout(300)
      if (feil.length) throw new Error(feil.join(' | '))
      return 'full bredde i headeren, ingen klippede etiketter ved 200 %'
    },
  },
  {
    // v5.23.0: kartstil-velgeren er den ENE kontrollen som setter hele
    // uttrykket. Sjekken TRYKKER på den (ikke bare leter etter markup) og
    // verifiserer at BÅDE paletten og lagene flyttet seg — en knapp som bare
    // endret farge ville vært det gamle forhåndsvalg-problemet speilvendt.
    navn: 'kartstil bytter palett og lag',
    domene: 'useKartStil',
    async kjør(page) {
      await åpneDrawer(page)
      await velgValg(page, 'kartstil')

      // Tema-variablene settes på [data-map-inner] (mapInnerRef), ikke på
      // .isom-map — samme sted tema-sjekken lenger ned leser.
      const bg = () => page.evaluate(() => {
        const el = document.querySelector('[data-map-inner]')
        return el ? getComputedStyle(el).getPropertyValue('--bg').trim() : ''
      })

      // Lag-tilstanden måles på KNAPPENE i Kartlag-fanen, ikke på SVG-en.
      // Knappene finnes alltid (de kommer fra lag-katalogen), mens det
      // innebygde vardasen-demokartet er en innlands-symboldemo helt uten
      // marine grupper — en DOM-telling der ville målt 0 → 0 og rapportert
      // en ekte forskjell som feil.
      const paa = (etikett) => page.evaluate((navn) => {
        const b = [...document.querySelectorAll('button[aria-pressed]')].find((e) =>
          e.offsetParent !== null && e.innerText.trim().startsWith(navn))
        return b ? b.getAttribute('aria-pressed') === 'true' : null
      }, etikett)
      const lagTilstand = async () => {
        await velgValg(page, 'lag')
        const marint = await paa('Sjø & padling')
        const gjerde = await paa('Gjerde')
        await velgValg(page, 'kartstil')
        return { marint, gjerde }
      }

      try {
        await klikkTekst(page, /^Orientering/)
        const isomBg = await bg()
        const isomLag = await lagTilstand()

        await klikkTekst(page, /^Turkart/)
        const turkartBg = await bg()
        const turkartLag = await lagTilstand()

        if (!turkartBg) throw new Error('kartstil satte ingen --bg')
        if (turkartBg === isomBg) {
          throw new Error(`Turkart og Orientering ga samme bakgrunn (${turkartBg}) — paletten byttet ikke`)
        }
        // Orientering viser gjerder (ISOM-detalj); Turkart gjør det ikke.
        if (isomLag.gjerde === turkartLag.gjerde) {
          throw new Error('Orientering og Turkart har samme gjerde-tilstand — lagene byttet ikke')
        }

        await klikkTekst(page, /^Padling/)
        const padleLag = await lagTilstand()
        if (turkartLag.marint !== false || padleLag.marint !== true) {
          throw new Error(`Padling slo ikke på de marine lagene (${turkartLag.marint} → ${padleLag.marint})`)
        }

        return `bakgrunn ${isomBg} → ${turkartBg}, marine lag av→på, gjerde byttet`
      } finally {
        // NØYTRAL TILSTAND, uansett utfall: står vi igjen i Padling eller i
        // Kartstil-fanen, kjører alle senere sjekker på et annet kart enn de
        // ble skrevet for. En feilende sjekk skal koste ÉN sjekk, ikke resten.
        await klikkTekst(page, /^Turkart/).catch(() => {})
        await velgValg(page, 'lag').catch(() => {})
      }
    },
  },
  {
    navn: 'lag-toggle slår grupper av og på',
    domene: 'useLagStyring',
    async kjør(page) {
      await åpneDrawer(page)
      await velgValg(page, 'lag')
      const synlige = () => page.evaluate(() => [...document.querySelectorAll('[data-layer="sti"]')]
        .filter((g) => g.style.display !== 'none').length)
      const før = await synlige()
      if (!før) throw new Error('fant ingen synlige sti-grupper å slå av')
      // `/^Sti\b/` og ikke `/^Sti$/` (v7.8.35). Sti er ETT av de åtte lagene
      // som bevisst IKKE bærer et tall (`UTEN_TELLING`), så et anker i enden
      // ville tilfeldigvis virket i dag — men de lagene som HAR tall bærer
      // dem i `innerText`, sammen med den samme setningen som `sr-only`, og
      // en sjekk som brekker den dagen et lag får eller mister et tall er en
      // sjekk som brekker på noe annet enn den måler. `\b` holder presisjonen
      // der den betyr noe: den treffer ikke «Stiblokkering».
      await klikkTekst(page, /^Sti\b/, SKUFF)
      const av = await synlige()
      if (av !== 0) throw new Error(`Sti-laget ble ikke skjult (${før} → ${av})`)
      await klikkTekst(page, /^Sti\b/, SKUFF)
      const på = await synlige()
      if (på !== før) throw new Error(`Sti-laget kom ikke tilbake (${før} → ${av} → ${på})`)
      return `${før} → 0 → ${på} grupper`
    },
  },
  {
    navn: 'deling gir en lenke',
    domene: 'useKartDeling',
    async kjør(page) {
      await åpneDrawer(page)
      await velgValg(page, 'eksport')
      await klikkTekst(page, /Del kart/)
      await page.waitForTimeout(600)
      const url = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''))
      if (!/^https?:\/\/.+\/kart\//.test(url)) throw new Error(`utklippstavla fikk «${url}»`)
      return url.replace(/^https?:\/\/[^/]+/, '')
    },
  },
  {
    navn: 'GPS starter og gir posisjon',
    domene: 'useGpsSpor',
    async kjør(page) {
      // Drawer-raden med «Start GPS» er borte (v6.5.68); pin-knappen i
      // høyre søyle er nå den eneste veien inn i posisjonen.
      await lukkDrawer(page)
      await page.locator('button[aria-label^="Posisjon av"]').first().click()
      await page.waitForTimeout(2500)
      const prikk = await page.evaluate(() =>
        document.querySelectorAll('svg.isom-map [id*="user"], svg.isom-map [data-user-pos]').length)
      if (!prikk) throw new Error('ingen brukerposisjon i kartet etter Start GPS')
      const av = await page.locator('button[aria-label^="Posisjon på"]').count()
      if (!av) throw new Error('pin-knappen sier fortsatt «Posisjon av» etter at GPS-en er i gang')
      return `${prikk} posisjons-node(r)`
    },
  },
  {
    navn: 'zoom rører navn-LOD',
    domene: 'kartflate (navnevalget)',
    // Demo-kartet i repoet har 7 labels — navnevalget har ingenting å gjøre der.
    krever: 'ektekart',
    async kjør(page) {
      await lukkDrawer(page)
      // Geometri skal ALDRI skjules av navnevalget. Da forsvant innsjøene
      // (2026-07-21): navngitte polygoner står i søkeindeksen med selve
      // polygonet som `el`.
      const tell = () => page.evaluate(() => ({
        geometri: document.querySelectorAll(
          'svg.isom-map path.name-lod-off:not(g[data-layer="bygning"][data-iso="521"] > path)').length,
      }))
      // Kartflata monterer bare navnene den har valgt. Innzoomet utsnitt ligger
      // inne i det forrige, så et navn som er nytt der, er et navn oversikten
      // holdt tilbake.
      const navn = () => page.evaluate(() => {
        const W = innerWidth, H = innerHeight
        return [...document.querySelectorAll('svg.isom-map text[data-label]')]
          .filter((t) => {
            const r = t.getBoundingClientRect()
            return r.width > 0 && r.right > 0 && r.left < W && r.bottom > 0 && r.top < H
          })
          .map((t) => `${t.getAttribute('data-label')}|${t.textContent.trim()}|${t.getAttribute('x')},${t.getAttribute('y')}`)
      })
      const foer = new Set(await navn())
      await zoomInn(page, 6)
      const naa = await navn()
      const nye = naa.filter((n) => !foer.has(n))
      if (!nye.length) {
        throw new Error(`zoom hentet ingen nye navn fram (${foer.size} i oversikten, ${naa.length} innzoomet)`)
      }
      const geometri = (await tell()).geometri
      if (geometri) throw new Error(`${geometri} <path> fikk name-lod-off — navn-LOD toggler geometri`)
      return `${foer.size} navn i oversikten, ${nye.length} nye av ${naa.length} etter innzooming`
    },
  },
  {
    // SNARVEI-RADEN ER EN HINDRING FOR NAVN (v7.8.23).
    //
    // Eieren meldte fra felt, med skjermbilder fra Søndre Krokvannet: et stort
    // mørkt stedsnavn som glir inn under raden slår knappeteksten ut. Det er
    // KARTET som viker — raden sås inn i declutterens R-tre som en opptatt boks
    // — og alternativene (en uskarphet, eller en tettere flate) ble forkastet
    // fordi begge koster det luftige uttrykket raden nettopp fikk.
    //
    // SJEKKEN MÅ NØYTRALISERE `display: none` FOR Å MÅLE I DET HELE TATT.
    // Et skjult navn har ingen boks, så uten det er svaret alltid «ingen navn
    // under raden» — også med hindringen fjernet. Stilen tas inn, alt måles i
    // ETT pass, og stilen fjernes igjen.
    //
    // OG DEN MÅ BEVISE AT DEN MÅLTE NOE. Finner den ingen navn i radens felt i
    // det hele tatt, er «null synlige» en gratis grønn — da kaster den heller
    // enn å påstå noe. Derfor zoomes det inn først: på oversikt er
    // navnetettheten lav, og toppen av arket kan være tom.
    navn: 'snarvei-raden skyver stedsnavn unna',
    domene: 'kartflate (navnevalget) + labelDeclutter',
    krever: 'ektekart',
    async kjør(page) {
      await lukkDrawer(page)
      await apneSnarveiRad(page)   // størst mulig hindring — flere rader
      await stillUtsnitt(page, 2.14)
      await page.waitForTimeout(600)   // declutteren er debouncet 120 ms
      return stedsnavnUnderDokka(page)
    },
  },
  {
    // SAMME REGEL, ANNEN VEI (v7.8.24). Et høydetall på en navnløs topp —
    // `<text data-label="peak-ele">472</text>` — står ikke i søkeindeksen, så
    // declutteren eier det ikke og hindringen over nådde det aldri. Sjekken
    // over kan derfor per konstruksjon ikke se dette; den HOPPER eksplisitt
    // over `peak-ele`.
    //
    // Den kan heller ikke vente på at et slikt tall tilfeldigvis lander i
    // radens felt: navnløse topper er få. Derfor DRAS kartet, så et tall vi vet
    // er synlig havner under raden. Det gir samtidig motretningen gratis —
    // kandidaten må stå SYNLIG før draget, ellers måler vi ingenting.
    navn: 'snarvei-raden skjuler høydetall (moh)',
    domene: 'kartflate (navnevalget) + labelDeclutter',
    krever: 'ektekart',
    async kjør(page) {
      await lukkDrawer(page)
      await apneSnarveiRad(page)
      await stillUtsnitt(page, 1.77)
      await page.waitForTimeout(600)

      const før = await page.evaluate(() => {
        const pille = document.querySelector('.snarvei-pille')
        if (!pille) return { feil: 'fant ikke snarvei-pilla' }
        const p = pille.getBoundingClientRect()
        // BARE `<text>`: på en navngitt topp er høyden en inline <tspan> inni
        // navne-teksten, og den eies allerede av navn-LOD-en.
        const alle = [...document.querySelectorAll('svg.isom-map text[data-label="peak-ele"]')]
        if (!alle.length) return { ingen: true }
        for (const el of alle) {
          if (el.classList.contains('name-lod-off')) continue
          const r = el.getBoundingClientRect()
          if (!(r.width > 0) || !(r.height > 0)) continue
          return {
            tall: (el.textContent || '').trim(),
            dx: (p.left + p.right) / 2 - (r.left + r.right) / 2,
            dy: (p.top + p.bottom) / 2 - (r.top + r.bottom) / 2,
            antall: alle.length,
          }
        }
        return { ingenSynlige: true, antall: alle.length }
      })
      if (før.feil) throw new Error(før.feil)
      if (før.ingen || før.ingenSynlige) {
        await lukkSnarveiRad(page)
        return 'Kan ikke sjekke her: arket har ingen synlige høydetall på navnløse topper'
      }

      await draKart(page, før.dx, før.dy)
      const etter = await page.evaluate(() => {
        const pille = document.querySelector('.snarvei-pille')
        const p = pille.getBoundingClientRect()
        const k = 4   // samme krymp som HINDRING_KRYMP_PX
        const boks = { l: p.left + k, t: p.top + k, r: p.right - k, b: p.bottom - k }
        // Et skjult tall har ingen boks (display:none), så feltet må avdekkes
        // for å kunne måles i det hele tatt.
        const stil = document.createElement('style')
        stil.textContent = '.isom-map .name-lod-off { display: inline !important; }'
        document.head.appendChild(stil)
        let under = 0, synlige = 0, verste = null
        try {
          for (const el of document.querySelectorAll('svg.isom-map text[data-label="peak-ele"]')) {
            const r = el.getBoundingClientRect()
            if (!(r.width > 0) || !(r.height > 0)) continue
            if (r.left >= boks.r || r.right <= boks.l) continue
            if (r.top >= boks.b || r.bottom <= boks.t) continue
            under++
            if (!el.classList.contains('name-lod-off')) {
              synlige++
              if (!verste) verste = (el.textContent || '').trim()
            }
          }
        } finally {
          stil.remove()
        }
        return { under, synlige, verste }
      })

      await draKart(page, -før.dx, -før.dy)   // nøytral tilstand: legg kartet tilbake
      await lukkSnarveiRad(page)

      if (!etter.under) {
        throw new Error(`draget la ikke «${før.tall}» under raden — sjekken målte `
          + 'ingenting, og «null synlige» ville vært en gratis grønn')
      }
      if (etter.synlige) {
        throw new Error(`${etter.synlige} av ${etter.under} høydetall står SYNLIG under `
          + `snarvei-raden (f.eks. «${etter.verste}») — hindringen nådde ikke høyde-passet`)
      }
      return `${etter.under} av ${før.antall} høydetall dratt under raden, alle skjult`
    },
  },
  {
    navn: 'zoom-skyven og retningsrosa styrer kartet uten hjul (desktop)',
    domene: 'ZoomSkyv + RetningsRose',
    async kjør(page) {
      // HVORFOR SJEKKEN FINNES: uten scrollhjul — styreflate, mus uten hjul —
      // fantes det ingen vei inn i kartet i det hele tatt. Pinch krever
      // berøring, og dobbeltklikk zoomer bare INN. Sjekken beviser at man både
      // kommer inn OG ut igjen, og at rosa snur kartet, uten en eneste gest.
      //
      // Playwright-konteksten setter ikke `hasTouch`, så begge kontrollene står
      // bak samme port de gjør på en ekte desktop. Settes hasTouch en gang i
      // framtida, forsvinner de og sjekken skal da FEILE, ikke hoppe stille over.
      await lukkDrawer(page)
      const transform = () => page.evaluate(() => {
        const el = document.querySelector('[data-map-inner]')
        const m = new DOMMatrixReadOnly(getComputedStyle(el).transform)
        return { skala: Math.hypot(m.a, m.b), grader: Math.atan2(m.b, m.a) * 180 / Math.PI }
      })

      const skyv = page.locator('input.zoom-skyv').first()
      if (!await skyv.count()) {
        throw new Error('zoom-skyven mangler — uten scrollhjul finnes ingen vei inn i kartet')
      }
      const start = await skyv.inputValue()
      // MÅLENE ER SKYVENS EGNE ENDER, ikke faste tall i midten. Hvor skyven STÅR
      // når sjekken begynner er ikke vår å bestemme: kartets startskala følger
      // arkets størrelse (ekte Vardåsen er fire ganger demokartet), og sjekken
      // over kan ha etterlatt kartet dypt inne. Et fast «0,8» var derfor et lite
      // steg OPP fra 0,757 på det ekte arket — skyven virket, og sjekken sa den
      // ikke gjorde det. Ende mot ende beviser begge retninger uten å anta noe.
      // `fill` på en range gir et ekte input-event, som er det komponenten
      // lytter på — og hele poenget er at INGEN gest trengs.
      await skyv.fill('1')
      await page.waitForTimeout(700)
      const inne = await transform()
      await skyv.fill('0')
      await page.waitForTimeout(700)
      const ute = await transform()
      if (!(inne.skala > ute.skala * 1.5)) {
        throw new Error(`zoom-skyven flyttet ikke kartet mellom endene (${ute.skala.toFixed(2)} → ${inne.skala.toFixed(2)})`)
      }

      const rose = page.locator('input[aria-label="Roter kartet"]').first()
      if (!await rose.count()) {
        throw new Error('retningsrosa mangler — kartet kan da ikke roteres uten to fingre')
      }
      await rose.fill('45')
      await page.waitForTimeout(700)
      const rotert = await transform()
      if (Math.abs(Math.abs(rotert.grader) - 45) > 3) {
        throw new Error(`rosa roterte ikke kartet til 45° (leste ${rotert.grader.toFixed(1)}°)`)
      }

      // NØYTRAL TILSTAND: nord opp og zoomen der vi fant den. Måle-modus-fella
      // fra v5.8.1 — en sjekk som etterlater et annet bilde felles den neste.
      await rose.fill('0')
      await skyv.fill(start)
      await page.waitForTimeout(700)
      return `zoom ${ute.skala.toFixed(2)} (helt ut) → ${inne.skala.toFixed(2)} (helt inn) fra ${start}, rosa til 45°`
    },
  },
  {
    navn: 'relieff-knotten kjører mosaikk-render og relieff-passet',
    domene: 'kartflate (relieff) + useArkFliser',
    // Krever et kart med ekte DEM: applyHillshade returnerer tidlig uten, og
    // stub-kartet har ingen høydedata (samme grunn som 3D melder «ingen DEM»).
    krever: 'ektekart',
    async kjør(page) {
      await lukkDrawer(page)
      const synlig = () => page.evaluate(() => {
        const el = document.querySelector('svg.isom-map #hillshade-layer')
        if (!el) return 'borte'
        return el.tagName.toLowerCase()
      })
      const før = await synlig()
      // RELIEFFET BOR I INNSTILLINGER → KARTSTIL FRA v7.4.0. Det var en
      // gruppe-pille i snarvei-raden; nå er det en seksjon nederst i fana, med
      // av/på, styrke og stil. Styrke-slideren går gjennom hele render- +
      // relieff-pass-stien (renderGhostTiles → planleggRelieffPass), altså
      // samme kode hakket kjørte.
      await åpneDrawer(page)
      await velgValg(page, 'kartstil')
      // NULL ER AV FRA v7.8.4 — slideren er hele modellen, og trinn 0 slår
      // relieffet av. Sjekken skal kjøre render- og relieff-passet, så den må
      // dra til et EKTE nivå; 0 ville målt at laget forsvant.
      await settSkyv(page, 'Relieff-styrke for alle kart — helt til venstre er av', 4)
      await page.waitForTimeout(1200)
      await lukkDrawer(page)
      const etter = await synlig()
      if (før === etter && før === 'borte') {
        await hoppUtenHoydedata('relieff-passet')
        throw new Error('relieff-laget dukket aldri opp — kjørte applyHillshade?')
      }
      // Røyk-kartet er ÉN flis med vilje, så den spøkelses-spesifikke stien
      // (feste/løsne, inntoning på nabo) kan ikke dekkes her — å bygge en andre
      // flis krever nett, og røyktesten skal ikke avhenge av at Kartverket er
      // oppe. Den delen står på manuell verifisering.
      return `#hillshade-layer ${før} → ${etter}`
    },
  },
  {
    // STREK OG RELIEFF BLE INNSTILLINGER (v7.4.0). De sto som gruppe-piller
    // med tannhjul i snarvei-raden, med et delt bunn-ark bak seg; nå er de to
    // seksjoner nederst i Kartstil-fana. Sjekken måler at BEGGE nivåene
    // fortsatt virker derfra — den globale knotten (--stroke-scale) og
    // per-element-tuningen (override-CSS-en i kart-SVG-en) — for de har hver
    // sin kode-sti og en av dem kan dø alene uten at noe sier fra.
    navn: 'strek-seksjonen i Stil endrer --stroke-scale og per-element',
    domene: 'useKartKnotter + DrawerStyleTab',
    async kjør(page) {
      const skala = () => page.evaluate(() =>
        document.querySelector('svg.isom-map')?.style.getPropertyValue('--stroke-scale') || '')
      const override = () => page.evaluate(() =>
        document.querySelector('svg.isom-map #stroke-override-style')?.textContent || '')

      await åpneDrawer(page)
      await velgValg(page, 'kartstil')

      const førSkala = await skala()
      await settSkyv(page, 'Strektykkelse for alle kart', 0)
      await page.waitForTimeout(700)
      const etterSkala = await skala()
      if (!etterSkala || etterSkala === førSkala) {
        throw new Error(`--stroke-scale endret seg ikke ("${førSkala}" → "${etterSkala}")`)
      }
      // Hint-boblen er knottens egen tilbakemelding — den beviser at watchen
      // kjørte, og ikke bare at en computed ble lest.
      const hint = await page.evaluate(() => /Strek [\d.]+×/.test(document.body.innerText))
      if (!hint) throw new Error('ingen hint-boble etter strek-endringen — kjørte watchen?')

      // CSS-en er der fra før (kartstilene setter sin egen strek-profil), så
      // spørsmålet er om den ENDRET SEG — ikke om den vokste. En lengde-
      // sammenlikning her er en tilfeldighet: «1.20» og «2.50» er like lange.
      const førOverride = await override()
      await settSkyv(page, 'Strekbredde Høydekurver', 2.5)
      await page.waitForTimeout(700)
      const etterOverride = await override()
      if (!etterOverride) throw new Error('per-element-slideren skrev ingen override-CSS')
      if (etterOverride === førOverride) {
        throw new Error('override-CSS-en sto stille etter et per-element-drag')
      }

      // NØYTRAL TILSTAND: neste sjekk skal ikke arve en ekstrem strek.
      await klikkTekst(page, /^Nullstill strek$/)
      await page.waitForTimeout(500)
      await lukkDrawer(page)
      return `--stroke-scale ${Number(førSkala).toFixed(3)} → ${Number(etterSkala).toFixed(3)}, `
        + `override-CSS skrevet om (${etterOverride.length} tegn), hint vist`
    },
  },
  {
    // SKUFFA ER FIRE FANER OG ETT NAVN PER TING (v7.8.12). Tre endringer som
    // hver for seg er små og til sammen er hele fane-rada:
    //
    //   • «Kartlag» heter «Detaljer» og «Kartstil» heter «Stil». Prefikset bar
    //     ingen informasjon i en rad som uansett bare handler om kartet, og de
    //     to gamle navnene var like på de seks første tegnene i en rad der
    //     bredden er knapp.
    //   • «Stemning» er ikke lenger en FANE. Den var en andre fane for det
    //     samme spørsmålet Stil-fana eier — hvordan kartet skal se ut — og
    //     stemningene er flyttet inn i Stil. Skriften bor i «Utseende» i menyen.
    //     Stemningene står NEDERST der, under relieff; sjekken måler at de
    //     faktisk rendres og at et trykk slår gjennom på kart-temaet, for en
    //     seksjon bak `v-if` kan dø stille når en prop ikke kobles.
    //   • Strek-seksjonen viser FEM skyveknapper, ikke ni. Stup,
    //     naturreservat-omriss, store bygninger, idrettsbaner og båtruter er
    //     ikke borte fra `STROKE_GROUPS` (MCP-verktøyet og kartstilene bruker
    //     dem fortsatt) — de er borte fra FANA.
    //
    //     FIRE TIL v7.8.37, FEM ETTER. Skogsvegen (ISOM 504) fikk sin egen
    //     strek-gruppe da den ble skilt ut av «Liten vei», og eieren ba
    //     uttrykkelig om en egen tykkelse-skyv for den. Rekkefølgen er
    //     `STROKE_GROUPS` sin og ikke alfabetisk, så en ny gruppe havner der
    //     den er definert — listen under er den fasiten.
    //
    // Ingen av de tre finnes i en enhetstest: prosjektet monterer ikke Vue-
    // komponenter, så etiketter, fane-lista og hvilke slidere som faktisk
    // RENDRES kan bare måles i en nettleser.
    navn: 'Valg har Vis, Stil og Del, ingen Stemning, og fem strek-skyv',
    domene: 'MapView (ALL_TABS) + DrawerStyleTab',
    async kjør(page) {
      await åpneDrawer(page)
      const faner = await page.evaluate(() =>
        [...document.querySelectorAll('[role="tab"]')]
          .filter((b) => b.offsetParent !== null)
          .map((b) => b.innerText.trim()))
      if (faner.join(' ') !== 'Vis Stil Del') throw new Error(`fane-rada er «${faner.join(', ')}», ikke Vis, Stil og Del`)
      if (faner.some((f) => /STEMNING|KARTLAG|KARTSTIL/.test(f))) {
        throw new Error(`gamle fane-navn står igjen: «${faner.join(', ')}»`)
      }

      await velgValg(page, 'kartstil')
      const stil = await page.evaluate(() => {
        const seksjon = document.querySelector('[data-stil-seksjon="strek"]')
        const skyv = seksjon
          ? [...seksjon.querySelectorAll('input[type=range]')]
            .map((e) => e.getAttribute('aria-label') || '')
            .filter((n) => n.startsWith('Strekbredde '))
          : []
        const stemning = document.querySelector('[data-stil-seksjon="stemning"]')
        return {
          skyv,
          skrift: /Skrift på kart/i.test(seksjon?.closest('[role="tabpanel"]')?.textContent ?? ''),
          // textContent OG IKKE innerText: seksjons-overskriftene er
          // `uppercase` i CSS, og innerText gir teksten slik den RENDRES —
          // «Tilpass sti» kommer tilbake som «TILPASS STI».
          tilpass: /Tilpass sti/.test(document.body.textContent),
          gammelTilpass: /Tilpass — sti-farge/.test(document.body.textContent),
          stemninger: stemning && stemning.offsetParent !== null
            ? [...stemning.querySelectorAll('button')].map((b) => b.innerText.trim())
            : [],
        }
      })
      const ventet = ['Strekbredde Høydekurver', 'Strekbredde Stier',
        'Strekbredde Skogsveg', 'Strekbredde Småveg', 'Strekbredde Storveg']
      if (stil.skyv.join(' | ') !== ventet.join(' | ')) {
        throw new Error(`strek-seksjonen viser «${stil.skyv.join(', ')}», venter `
          + `«${ventet.join(', ')}»`)
      }
      if (stil.skrift) throw new Error('skriftvalget står i Stil-fana igjen — det bor i «Utseende»')
      if (!stil.tilpass) throw new Error('sti-seksjonen heter ikke «Tilpass sti»')
      if (stil.gammelTilpass) throw new Error('«Tilpass — sti-farge» står igjen')
      // STEMNINGENE MÅ VÆRE DER OG VIRKE. Seksjonen står bak en `v-if` på en
      // prop MapView sender inn: kobles den fra, forsvinner hele den monokrome
      // familien uten en feilmelding noe sted.
      if (stil.stemninger.length < 3) {
        throw new Error(`stemning-seksjonen har ${stil.stemninger.length} knapper `
          + '— den monokrome familien mangler')
      }

      const temaFør = await page.evaluate(() =>
        localStorage.getItem('lende-map-theme') || '')
      // Klikkes INNENFOR seksjonen: etiketten er katalogens egen, og en
      // uankret tekst-match kunne truffet en kartstil-knapp lenger opp.
      await klikkTekst(page, /\S/, '[data-stil-seksjon="stemning"]')
      await page.waitForTimeout(900)
      const temaEtter = await page.evaluate(() =>
        localStorage.getItem('lende-map-theme') || '')
      if (temaFør === temaEtter) {
        throw new Error(`stemning «${stil.stemninger[0]}» endret ikke `
          + `kart-temaet ("${temaFør}")`)
      }

      // NØYTRAL TILSTAND: neste sjekk skal ikke arve en monokrom stemning.
      // Kartstil-knappene har en beskrivelse under navnet — derfor uankret.
      await klikkTekst(page, /^Turkart/)
      await page.waitForTimeout(700)
      await lukkDrawer(page)
      return `faner: ${faner.join(', ')}; ${stil.skyv.length} strek-skyv, `
        + `${stil.stemninger.length} stemninger `
        + `(${temaFør} → ${temaEtter})`
    },
  },
  {
    // SORTERINGEN SKJER I RADEN (v7.7.0), og de to veiene som IKKE er et drag
    // måles her — de er akkurat de som forsvinner stille om noen «rydder» i
    // modusen senere:
    //
    //   • ETT TRYKK LØFTER, DET NESTE PLASSERER. Dette er SC 2.5.7: en
    //     dra-bevegelse skal kunne gjøres med ett enkelt trykk. Det var
    //     panelets opp/ned-knapper som bar kravet før, og et tastatur-
    //     alternativ dekker det IKKE.
    //   • PILTASTENE flytter den fokuserte cella, og FOKUS FØLGER MED. Uten
    //     det må man tabbe seg fram på nytt for hvert eneste hakk, og da er
    //     tastatur-veien teknisk til stede og praktisk ubrukelig (SC 2.1.1).
    //
    // Måles på DOM-en og ikke på pikslene: begge deler er rene rekkefølge-
    // endringer, og de har ingen egen geometri å lese av.
    navn: 'sorteringen i raden: ett trykk løfter, piltastene flytter',
    domene: 'SnarveiRad (sorterings-modus) + lib/snarveier',
    async kjør(page) {
      const ider = () => page.evaluate(() =>
        [...document.querySelectorAll('[data-snarvei-id]')].map((e) => e.getAttribute('data-snarvei-id')))

      await lukkDrawer(page)
      await lukkSnarveiRad(page)
      const start = await ider()
      if (start.length < 3) throw new Error('for få snarveier til å sortere')

      await startSortering(page)
      if (!(await page.locator('[data-sorter-footer]').count())) {
        throw new Error('sorterings-modus startet ikke — ingen footer i raden')
      }
      if (await page.locator('.snarvei-handle').count()) {
        throw new Error('håndtaket står igjen i sorterings-modus — det kan ikke dra noe der')
      }

      // OG DEN STIPLEDE KANTEN MÅ VÆRE HEL HELE VEIEN RUNDT (v7.7.4). Gitteret
      // klipper (`overflow: hidden`) og hadde ingen polstring under siste rad,
      // så den nederste streken lå under footeren. Måles som lufta mellom
      // nederste celle og gitterets klippekant — den var 0 px før fiksen.
      // Den SAMME lufta måles ved 200 % i tekstskala-sjekken over: her var den
      // grønn hele tida mens 200 % var rød (v7.7.5).
      const luft = await page.evaluate(() => {
        const g = document.querySelector('[data-snarvei-gitter]')
        const celler = [...g.querySelectorAll('[data-snarvei]')]
        const gb = g.getBoundingClientRect()
        const nederst = Math.max(...celler.map((c) => c.getBoundingClientRect().bottom))
        return Math.round((gb.bottom - nederst) * 10) / 10
      })
      if (luft < 1) {
        throw new Error(`siste rad har ${luft} px under seg i sorterings-modus — `
          + 'den stiplede kanten klippes bort av gitteret')
      }

      // ETT TRYKK, SÅ ETT TIL: løft den første og legg den på tredjeplass.
      const celle = (i) => page.locator('[data-snarvei]').nth(i)
      await celle(0).click()
      await page.waitForTimeout(200)
      const loftet = await page.locator('.shortcut-btn--valgt').count()
      if (loftet !== 1) throw new Error(`ett trykk løftet ${loftet} celler, ikke én`)
      await celle(2).click()
      await page.waitForTimeout(300)
      const etterTrykk = await ider()
      if (etterTrykk[2] !== start[0]) {
        throw new Error(`to trykk flyttet ikke ${start[0]} til plass 3: ${etterTrykk.join(',')}`)
      }
      if (await page.locator('.shortcut-btn--valgt').count()) {
        throw new Error('cella står fortsatt løftet etter at den ble plassert')
      }

      // PILTASTENE: fokuser cella som nettopp landet, og send den ett hakk
      // tilbake. Fokus skal være PÅ DEN SAMME cella etterpå.
      await celle(2).focus()
      await page.keyboard.press('ArrowLeft')
      await page.waitForTimeout(300)
      const etterPil = await ider()
      if (etterPil[1] !== start[0]) {
        throw new Error(`piltasten flyttet ikke cella: ${etterPil.join(',')}`)
      }
      const fokusId = await page.evaluate(() =>
        document.activeElement?.getAttribute('data-snarvei-id') || null)
      if (fokusId !== start[0]) {
        throw new Error(`fokus fulgte ikke cella (sto på «${fokusId}») — `
          + 'da må man tabbe seg fram på nytt for hvert hakk')
      }

      // NØYTRAL TILSTAND: standard rekkefølge tilbake, modusen av, raden sammen.
      await klikkTekst(page, /^Tilbakestill$/, '[data-sorter-footer]')
      await avsluttSortering(page)
      await page.waitForTimeout(300)
      const slutt = await ider()
      if (slutt.join(',') !== start.join(',')) {
        throw new Error(`«Tilbakestill» ga ikke standard rekkefølge: ${slutt.join(',')}`)
      }
      if (await page.locator('[data-sorter-footer]').count()) {
        throw new Error('«Ferdig» avsluttet ikke sorterings-modus')
      }
      const apen = await page.locator('.snarvei-handle').getAttribute('aria-expanded')
      if (apen !== 'false') throw new Error('«Ferdig» la ikke raden sammen igjen')
      return `to trykk og en piltast flyttet ${start[0]}, fokus fulgte med, `
        + `${luft} px luft under siste rad, Tilbakestill + Ferdig ryddet`
    },
  },
  {
    // ET ARK TAR DOKKAS PLASS (v9.0.0). Dokka står i bunnen av kartet, og hvert
    // bunn-ark kommer opp fra samme kant. Fram til v9 hang raden i toppen og
    // ble stående over arket — sammenlagt, fra v7.8.25. Nå er den BORTE mens
    // arket er åpent, og tilbake sammenlagt når det lukkes.
    //
    // Tre ting måles, og alle tre er montering (ingen enhetstest ser dem):
    //   • dokka forsvinner når punkt-arket åpnes — ellers ligger den under
    //     arkets peek-kant og tar trykk man ikke ser;
    //   • linjalen og kompasset skjules med et åpent ark, som før;
    //   • dokka kommer tilbake SAMMENLAGT, selv om den sto utfoldet da arket
    //     åpnet — en skuff som husker «åpen» over en lukking ville dekket det
    //     kartet man nettopp ba om å få tilbake.
    navn: 'et ark som åpnes fra kartet tar dokkas plass, og dokka kommer sammenlagt tilbake',
    domene: 'MapView (dokkSynlig) + SnarveiRad',
    async kjør(page) {
      const ARK = 'button[aria-label="Kopier koordinater"]'
      const dokk = () => page.locator('[data-dokk]').count()
      const utfoldet = () => page.locator('.snarvei-handle').getAttribute('aria-expanded')

      await lukkDrawer(page)
      await apneSnarveiRad(page)
      if ((await utfoldet()) !== 'true') throw new Error('fikk ikke dratt dokka ut')

      // Samme vei som et hold i kartet tar (se «hold på en lende-pil»):
      // nettleserens `contextmenu` bobler opp til kart-wrapperen og åpner arket.
      await page.evaluate(() => {
        const mål = document.querySelector('svg.isom-map')
        const r = mål.getBoundingClientRect()
        mål.dispatchEvent(new MouseEvent('contextmenu', {
          bubbles: true, cancelable: true,
          clientX: r.left + r.width / 2, clientY: r.top + r.height / 3,
        }))
      })
      await page.waitForTimeout(600)
      if (!(await page.locator(ARK).count())) {
        throw new Error('long-trykket åpnet ikke punkt-arket — sjekken måler ingenting')
      }
      if (await dokk()) throw new Error('dokka står fortsatt i DOM-en bak punkt-arket')
      if (await page.locator('[data-linjal]').count()) {
        throw new Error('linjalen står igjen bak et åpent ark')
      }

      await page.locator('button[aria-label="Lukk"]').first().click()
      await page.waitForTimeout(500)
      if (!(await dokk())) throw new Error('dokka kom ikke tilbake da arket ble lukket')
      const etter = await utfoldet()
      if (etter !== 'false') {
        throw new Error(`dokka kom tilbake utfoldet (aria-expanded=${etter})`)
      }
      if (!(await page.locator('[data-linjal]').count())) {
        throw new Error('linjalen kom ikke tilbake med dokka')
      }
      return 'punkt-arket tok dokkas plass, og dokka kom sammenlagt tilbake med linjalen'
    },
  },
  {
    // NAVNET STÅR ALLTID (v7.6.0). Draget avdekket etikettene fra v7.4.0; det
    // ble målt i felt og forkastet — gevinsten var fjorten piksler, prisen at
    // ikonene måtte bære betydningen alene. Fire ting måles, og ingen av dem
    // finnes i en enhetstest: at etiketten er SYNLIG sammenlagt, at cella ikke
    // endrer form av draget (det er nå bare flere RADER som avdekkes), at
    // navnet ligger i `aria-label` — teksten der er fyldigere enn kortformen
    // under ikonet — og at et KLIKK på håndtaket ikke gjør noe (v7.5.0).
    navn: 'snarvei-navnene står alltid, og et trykk på håndtaket åpner ett nivå',
    domene: 'SnarveiRad',
    async kjør(page) {
      await lukkDrawer(page)
      // EN SMAL SKJERM, ellers har draget ingenting å avdekke: etikettene er
      // kortformer fra v7.6.0, og på et desktop-vindu får alle snarveiene plass
      // på ÉN rad — da er sammenlagt og utfoldet like høye, og «vokste skuffa?»
      // er et spørsmål om ingenting. 360 px er der målingen har en jobb.
      const forrigeVindu = page.viewportSize()
      await page.setViewportSize({ width: 360, height: forrigeVindu.height })
      await page.waitForTimeout(600)
      await lukkSnarveiRad(page)
      const les = () => page.evaluate(() => {
        const rad = document.querySelector('.snarvei-rad')
        const k = rad?.querySelector('[data-snarvei]')
        if (!k) return null
        const navn = k.querySelector('span:last-child')
        const b = k.getBoundingClientRect()
        return {
          navnHoyde: navn ? Math.round(navn.getBoundingClientRect().height) : -1,
          navnOpasitet: navn ? Number(getComputedStyle(navn).opacity) : -1,
          navnTekst: navn ? navn.textContent.trim() : '',
          aria: k.getAttribute('aria-label') || '',
          bredde: Math.round(b.width),
          hoyde: Math.round(b.height),
          radHoyde: Math.round(rad.getBoundingClientRect().height),
          apen: document.querySelector('.snarvei-handle')?.getAttribute('aria-expanded'),
        }
      })

      const lukket = await les()
      if (!lukket) throw new Error('fant ingen snarvei-knapp')
      if (!(lukket.navnHoyde > 1) || !(lukket.navnOpasitet > 0.9)) {
        throw new Error(`den sammenlagte raden viser ingen etikett `
          + `(${lukket.navnHoyde} px, opasitet ${lukket.navnOpasitet}) — `
          + 'navnene skal stå alltid fra v7.6.0')
      }
      if (!lukket.navnTekst) throw new Error('etiketten er tom')
      if (!lukket.aria) throw new Error('snarvei-knappen har ingen aria-label')
      // 44 px er WCAG 2.5.8.
      if (lukket.bredde < 44 || lukket.hoyde < 44) {
        throw new Error(`snarvei-knappen er ${lukket.bredde}×${lukket.hoyde} px — under 44 px`)
      }

      const knotter = () => page.evaluate(() =>
        document.querySelector('[data-snarvei-knotter]')?.getBoundingClientRect().height ?? 0)
      const trykk = async () => {
        await page.locator('.snarvei-handle').click()
        await page.waitForTimeout(500)
        return { ...(await les()), knotter: await knotter() }
      }
      const t1 = await trykk()
      if (t1.apen !== 'true' || t1.knotter > 2) throw new Error('første trykk på håndtaket skal vise flere snarveier, og bare det')
      const t2 = await trykk()
      if (!(t2.knotter > 40)) throw new Error('andre trykk på håndtaket skal vise strek og relieff')
      const t3 = await trykk()
      if (t3.apen !== 'false') throw new Error('tredje trykk på håndtaket skal legge skuffa sammen')

      await apneSnarveiRad(page)
      const apen = await les()
      // CELLA ER UENDRET AV DRAGET: bredde OG høyde. Endrer noen av dem seg,
      // er etiketten blitt noe som vokser fram igjen.
      if (apen.bredde !== lukket.bredde || apen.hoyde !== lukket.hoyde) {
        throw new Error(`cella endret form med draget `
          + `(${lukket.bredde}×${lukket.hoyde} → ${apen.bredde}×${apen.hoyde} px) `
          + '— draget skal bare avdekke flere rader')
      }
      if (apen.aria !== lukket.aria) {
        throw new Error(`aria-navnet endret seg med draget: «${lukket.aria}» → «${apen.aria}»`)
      }
      if (apen.radHoyde <= lukket.radHoyde) {
        throw new Error(`skuffa vokste ikke av draget (${lukket.radHoyde} → ${apen.radHoyde} px)`)
      }

      await lukkSnarveiRad(page)
      const igjen = await les()
      if (igjen.radHoyde !== lukket.radHoyde) {
        throw new Error(`skuffa dokket ikke tilbake til samme høyde `
          + `(${lukket.radHoyde} → ${igjen.radHoyde} px)`)
      }
      await page.setViewportSize(forrigeVindu)
      await page.waitForTimeout(400)
      return `«${lukket.navnTekst}» synlig sammenlagt ved 360 px, celle `
        + `${lukket.bredde}×${lukket.hoyde} px uendret av draget, skuff `
        + `${lukket.radHoyde} → ${apen.radHoyde} px, tre trykk gikk innom begge nivåene og tilbake`
    },
  },
  {
    // EKSTERNE LENKER (v7.8.13, flyttet til Preferanse-fana i v7.8.34).
    // Bryteren styrer `target` på hver utgående lenke i appen. To ting måles,
    // og begge er kabling som ingen enhetstest ser: at bryteren finnes DER DEN
    // NÅ BOR og lagrer valget, og at en EKTE lenke i arket faktisk følger den.
    // Default er AV, altså `_self`.
    //
    // Sjekken sto i hovedmenyen til v7.8.34 og leste `button.am-bryter`. Den
    // klassen finnes ikke lenger — bryteren er en vanlig skuff-vippe — så
    // markøren er `aria-checked` inne i `#drawer-panel-pref`, altså panelet og
    // ikke et klassenavn: én bryter per innstilling i den fana, og de plukkes
    // på `aria-label`.
    navn: 'bryteren for eksterne lenker styrer target på lenkene i arket',
    domene: 'DrawerPrefsTab + useEksterneLenker',
    async kjør(page) {
      await lukkDrawer(page)
      await page.evaluate(() => localStorage.removeItem('lende-ekstern-ny-fane'))

      // En lenke som alltid står i punkt-arket: NLOD-lenka i kulturminne-arket
      // krever et treff, mens Tips-stripa ikke har noen. Vi leser i stedet ALLE
      // utgående lenker som er i DOM-en, og krever at ingen av dem er _blank.
      const targets = () => page.evaluate(() => [...document.querySelectorAll('a[href^="http"]')]
        .map((a) => a.getAttribute('target')))

      const bryter = () => page.locator(
        '#drawer-panel-pref button[role="switch"][aria-label*="eksterne lenker"]')

      await åpneDrawer(page)
      await velgValg(page, 'pref')
      await page.waitForTimeout(400)
      if (!(await bryter().count())) {
        throw new Error('fant ingen bryter for eksterne lenker i Preferanse-fana')
      }
      if ((await bryter().getAttribute('aria-checked')) !== 'false') {
        throw new Error('bryteren sto PÅ uten at noe var lagret — default skal være av')
      }
      await bryter().click()
      await page.waitForTimeout(250)
      const lagret = await page.evaluate(() => localStorage.getItem('lende-ekstern-ny-fane'))
      if (lagret !== '1') throw new Error(`valget ble ikke lagret (${lagret})`)

      await lukkDrawer(page)
      await page.waitForTimeout(300)
      const på = await targets()
      if (på.some((t) => t !== '_blank')) {
        throw new Error(`en lenke fulgte ikke bryteren PÅ: ${på.join(', ')}`)
      }
      // At `<a>`-ene følger brytera er ikke alltid MÅLT her: lenkene til NVE og
      // kulturminnesok.no står i ark som krever et treff, så på et ark uten dem
      // er lista tom. UT.no-sjekken over måler den andre halvdelen — `_self` som
      // standard — på en knapp som alltid er der, og `target`-bindingen er den
      // samme `eksternTarget` begge steder.

      // NØYTRAL TILSTAND: tilbake til av, og tilbake til standard-fana.
      await åpneDrawer(page)
      await velgValg(page, 'pref')
      await page.waitForTimeout(400)
      await bryter().click()
      await page.waitForTimeout(250)
      await velgValg(page, 'lag')
      await page.waitForTimeout(250)
      await lukkDrawer(page)
      await page.waitForTimeout(300)
      const av = await targets()
      if (av.some((t) => t === '_blank')) {
        throw new Error(`en lenke ble stående på _blank etter at bryteren ble slått av`)
      }
      return `bryteren lagrer valget, og ${av.length} lenke(r) følger den`
    },
  },
  {
    // HJELP-SNARVEIEN (v7.8.13). Tegnforklaringen lå som en rad i hovedmenyen
    // og er nå en snarvei over kartet. To ting måles, og ingen av dem finnes i
    // en enhetstest — prosjektet monterer ikke Vue-komponenter:
    //   • at snarveien faktisk åpner modalen;
    //   • at tema-velgeren står på KARTETS tema og ikke på «light». Sjekken
    //     slår på «Natt» først, nettopp fordi det er den stillingen der en
    //     fastlåst lys tegnforklaring forklarer noe annet enn det man ser.
    navn: 'Info-snarveien åpner tegnforklaringen i kartets eget tema',
    domene: 'MapView (SNARVEI_HANDLING.hjelp) + LegendContent',
    async kjør(page) {
      await lukkDrawer(page)
      const kartTema = () => page.evaluate(() => localStorage.getItem('lende-map-theme'))
      const før = await kartTema()
      await klikkSnarvei(page, 'natt')
      await page.waitForTimeout(500)
      const mørkt = await kartTema()
      if (mørkt !== 'dark') throw new Error(`«Natt» ga tema «${mørkt}», ikke dark`)

      await klikkSnarvei(page, 'hjelp')
      const velger = page.locator('select[aria-label="Tema for tegnforklaringen"]')
      if (!(await velger.count())) throw new Error('tegnforklaringen åpnet ikke')
      if (!(await page.locator('[data-info-om]').count())) {
        throw new Error('Info-panelet mangler «Om Lende»-knappen øverst')
      }
      const valgt = await velger.inputValue()
      if (valgt !== 'dark') {
        throw new Error(`tegnforklaringen sto på «${valgt}» mens kartet var mørkt`)
      }

      // NØYTRAL TILSTAND: modalen lukkes og kartet får tilbake temaet det sto i.
      await page.locator('button[aria-label="Lukk"]').last().click()
      await page.waitForTimeout(300)
      if (await velger.count()) throw new Error('modalen ble stående etter Lukk')
      if (før !== 'dark') {
        await klikkSnarvei(page, 'natt')
        await page.waitForTimeout(400)
      }
      await lukkSnarveiRad(page)
      return 'snarveien åpner tegnforklaringen, og tema-velgeren står på dark'
    },
  },
  {
    // SKUFFA HAR TRE NIVÅER (v7.8.0), og hele mekanikken er geometri i en ekte
    // nettleser: høydene er MÅLT av layouten, spennet klemmes mens fingeren er
    // nede, og dokkingen leser retningen. Ingen del av det finnes i en
    // enhetstest — `draSpenn` er testet for seg, men den sier ingenting om at
    // panelet faktisk står der eller at «Sorter snarveier» forsvinner.
    //
    // FIRE TING MÅLES:
    //   • at ETT drag ned fra sammenlagt stopper på nivå 1 selv om draget er
    //     langt. Klemmingen skjer underveis, så et sveip som holder fram skal
    //     ikke skyte forbi radene og lande i knottene;
    //   • at nivå 2 faktisk viser de to skyveknappene og hvert sitt tannhjul
    //     (Skarp/Mjuk-pilla er BORTE fra v7.8.6 — stilen velges i Kartstil);
    //   • at «Sorter snarveier» er BORTE der — den handler om raden, ikke om
    //     kartet;
    //   • at ETT sveip opp fra nivå 2 gir kartet tilbake, altså hopper over
    //     nivå 1. Det er asymmetrien hele modellen står og faller på.
    navn: 'snarvei-skuffas tredje nivå: strek og relieff bak et drag til',
    domene: 'SnarveiRad (nivå 2) + lib/snarveier.draSpenn',
    async kjør(page) {
      await lukkDrawer(page)
      await lukkSnarveiRad(page)

      const les = () => page.evaluate(() => {
        const panel = document.querySelector('[data-snarvei-knotter]')
        const skyv = [...document.querySelectorAll('[data-snarvei-knotter] input[type=range]')]
        return {
          apen: document.querySelector('.snarvei-handle')?.getAttribute('aria-expanded'),
          panelHoyde: panel ? Math.round(panel.getBoundingClientRect().height) : -1,
          skyvNavn: skyv.map((e) => {
            const id = e.getAttribute('aria-labelledby')
            return id ? (document.getElementById(id)?.textContent || '').trim() : ''
          }),
          pille: document.querySelectorAll('[data-snarvei-knotter] .knott-pille').length,
          tannhjul: [...document.querySelectorAll('[data-snarvei-knotter] .knott-tannhjul')]
            .map((b) => b.getAttribute('aria-label') || ''),
          sorter: [...document.querySelectorAll('.rad-knott')]
            .some((b) => /Sorter/.test(b.textContent)),
        }
      })

      // ETT DRAG NED, OG DET ER LANGT MED VILJE: 400 px er langt forbi det
      // nivå 1 koster, og skuffa skal likevel stoppe der.
      await draSnarveiHandle(page, 400)
      const niva1 = await les()
      if (niva1.apen !== 'true') throw new Error('draget åpnet ikke skuffa')
      if (niva1.panelHoyde > 2) {
        throw new Error(`ett langt drag ned landet i knottene (panel ${niva1.panelHoyde} px) `
          + '— ned skal åpne ETT nivå om gangen')
      }
      if (!niva1.sorter) throw new Error('«Sorter snarveier» mangler på nivå 1')

      // ETT DRAG TIL: nå skal knottene fram.
      await draSnarveiHandle(page, 400)
      const niva2 = await les()
      if (!(niva2.panelHoyde > 40)) {
        throw new Error(`det andre draget ga ingen knotter (panel ${niva2.panelHoyde} px)`)
      }
      if (niva2.skyvNavn.join(',') !== 'Strek,Relieff') {
        throw new Error(`nivå 2 viser «${niva2.skyvNavn.join(', ')}», ikke Strek + Relieff`)
      }
      // SKARP/MJUK-PILLA SKAL VÆRE BORTE (v7.8.6). Den var en tredje klasse
      // kontroll i en rad som ellers bare bærer nivåer, og den svarte med en
      // hint-boble under raden på et trykk man gjorde inne i skuffa.
      if (niva2.pille !== 0) {
        throw new Error(`Skarp/Mjuk-pilla står igjen i knott-panelet (${niva2.pille} stk)`)
      }
      if (niva2.tannhjul.length !== 2) {
        throw new Error(`fant ${niva2.tannhjul.length} tannhjul i knott-panelet, venter 2`)
      }
      if (!/Strek$/.test(niva2.tannhjul[0]) || !/Relieff$/.test(niva2.tannhjul[1])) {
        throw new Error(`tannhjulene peker på «${niva2.tannhjul.join('», «')}»`)
      }
      if (niva2.sorter) {
        throw new Error('«Sorter snarveier» står igjen under knott-panelet — '
          + 'den handler om raden, ikke om kartet')
      }
      // SKYVEKNAPPENE MÅ VÆRE TREFFBARE, ikke bare synlige: panelet er
      // `inert` når det er lukket, og et flagg som blir stående gjør hele
      // nivået til et bilde.
      const strek = page.locator('[data-snarvei-knotter] input[type=range]').first()
      await strek.focus()
      if (!(await page.evaluate(() => document.activeElement?.type === 'range'))) {
        throw new Error('strek-skyven tar ikke fokus — står panelet igjen som inert?')
      }

      // ETT SVEIP OPP, HELE VEIEN NED. Hopper over nivå 1.
      await draSnarveiHandle(page, -400)
      const slutt = await les()
      if (slutt.apen !== 'false') {
        throw new Error(`ett sveip opp fra nivå 2 endte på «${slutt.apen}» — `
          + 'opp skal minimere i ett steg')
      }
      if (slutt.panelHoyde > 2) throw new Error('knott-panelet ble stående etter sveipet opp')
      return `nivå 1 stoppet på ${niva1.panelHoyde} px panel, nivå 2 ga `
        + `${niva2.skyvNavn.join(' + ')} + 2 tannhjul og ingen stil-pille `
        + `(${niva2.panelHoyde} px), ett sveip opp la alt sammen`
    },
  },
  {
    // TANNHJULET ER EN SNARVEI TIL KARTSTIL, OG DEN MÅ LANDE PÅ SEKSJONEN
    // (v7.8.6). Skarp/Mjuk-pilla er borte fra knott-panelet; i stedet står det
    // et tannhjul ved hver av de to skyvene. Trykket gjør TRE ting — åpner
    // skuffa, velger Kartstil-fana og ruller til «Strek» eller «Relieff» — og
    // ingen av dem finnes i en enhetstest: rullingen måles mot en
    // `position: relative` rulleflate med `offsetTop`, altså ren layout.
    //
    // TRE TING MÅLES:
    //   • at Kartstil-fana faktisk er den valgte etterpå (`aria-selected`);
    //   • at seksjonen er innenfor rulleflatas synlige bånd — ikke bare at
    //     `scrollTop` flyttet seg, for et tall som bommer er like galt som null;
    //   • at de to tannhjulene lander på HVER SIN seksjon. Ett anker som treffer
    //     begge ville sett riktig ut i den ene halvdelen av sjekken.
    navn: 'tannhjulene i knott-panelet åpner Stil på riktig seksjon',
    domene: 'SnarveiRad (apne-kartstil) + MapView.apneKartstilSeksjon + DrawerStyleTab',
    async kjør(page) {
      await lukkDrawer(page)
      await lukkSnarveiRad(page)

      const maal = async (seksjon) => {
        await lukkDrawer(page)
        await lukkSnarveiRad(page)
        // To drag ned: nivå 1 er radene, nivå 2 er knottene.
        await draSnarveiHandle(page, 400)
        await draSnarveiHandle(page, 400)
        const hjul = page.locator('[data-snarvei-knotter] .knott-tannhjul')
          .nth(seksjon === 'strek' ? 0 : 1)
        if (!(await hjul.count())) throw new Error(`fant ikke tannhjulet for ${seksjon}`)
        await hjul.click()
        await page.waitForTimeout(700)
        return page.evaluate((s) => {
          const fane = document.getElementById('valg-fane-stil')
          const el = document.querySelector(`[data-stil-seksjon="${s}"]`)
          const flate = el?.closest('.overflow-y-auto')
          if (!fane) return { feil: 'ingen Kartstil-fane' }
          if (!el || !flate) return { feil: `ingen seksjon «${s}» i en rulleflate` }
          const a = el.getBoundingClientRect()
          const b = flate.getBoundingClientRect()
          return {
            valgt: fane.getAttribute('aria-selected'),
            // Positivt = under toppen av rulleflata, negativt = rullet forbi.
            avstand: Math.round(a.top - b.top),
            hoyde: Math.round(b.height),
          }
        }, seksjon)
      }

      const ut = {}
      for (const seksjon of ['strek', 'relieff']) {
        const m = await maal(seksjon)
        if (m.feil) throw new Error(m.feil)
        if (m.valgt !== 'true') {
          throw new Error(`tannhjulet for ${seksjon} åpnet ikke Kartstil-fana`)
        }
        // Seksjonen skal stå nær toppen av rulleflata — «synlig» er ikke nok:
        // står den 300 px ned, har rullingen bommet og brukeren må lete.
        if (!(m.avstand >= -4 && m.avstand < 90)) {
          throw new Error(`«${seksjon}» havnet ${m.avstand} px fra toppen av `
            + `rulleflata (${m.hoyde} px høy) — rullingen bommet`)
        }
        ut[seksjon] = m.avstand
      }
      await lukkDrawer(page)
      await lukkSnarveiRad(page)
      return `Strek landet ${ut.strek} px og Relieff ${ut.relieff} px `
        + 'fra toppen av Kartstil-fana'
    },
  },
  {
    // «STIL» ER ETT TRYKK TIL NIVÅ 2 (v7.8.10). Knottene lå bak et ANDRE drag,
    // og et drag avdekker seg selv bare for den som alt drar — knappen er den
    // synlige veien dit. Den står ved siden av «Sorter snarveier», altså på
    // nivå 1, og ingen del av dette finnes i en enhetstest: både høydene og
    // uttoningen er ekte layout.
    //
    // TRE TING MÅLES:
    //   • at knappen IKKE finnes når raden er sammenlagt — den hører til nivå
    //     1 og skal ikke ta kartflate;
    //   • at ETT trykk gir knott-panelet med begge skyvene, altså hopper over
    //     draget;
    //   • at den er borte etterpå. Den deler skjebne med «Sorter snarveier»:
    //     på nivå 2 handler skuffa om kartet, ikke om raden.
    navn: '«Stil» åpner snarvei-skuffa helt og viser strek + relieff',
    domene: 'SnarveiRad (apneKnotter) + lib/snarveier.SNARVEI_NIVAER',
    async kjør(page) {
      await lukkDrawer(page)
      await lukkSnarveiRad(page)

      const les = () => page.evaluate(() => {
        const panel = document.querySelector('[data-snarvei-knotter]')
        const stil = document.querySelector('[data-snarvei-stil]')
        return {
          stil: !!stil && stil.getBoundingClientRect().height > 0,
          panelHoyde: panel ? Math.round(panel.getBoundingClientRect().height) : -1,
          skyvNavn: [...document.querySelectorAll('[data-snarvei-knotter] input[type=range]')]
            .map((e) => {
              const id = e.getAttribute('aria-labelledby')
              return id ? (document.getElementById(id)?.textContent || '').trim() : ''
            }),
        }
      })

      const lukket = await les()
      if (lukket.stil) throw new Error('«Stil» står framme på sammenlagt rad')

      await draSnarveiHandle(page, 400)
      const niva1 = await les()
      if (!niva1.stil) throw new Error('«Stil» mangler ved siden av «Sorter snarveier»')

      await page.locator('[data-snarvei-stil]').click()
      await page.waitForTimeout(500)
      const niva2 = await les()
      if (!(niva2.panelHoyde > 40)) {
        throw new Error(`«Stil» ga ingen knotter (panel ${niva2.panelHoyde} px)`)
      }
      if (niva2.skyvNavn.join(',') !== 'Strek,Relieff') {
        throw new Error(`«Stil» viste «${niva2.skyvNavn.join(', ')}», ikke Strek + Relieff`)
      }
      if (niva2.stil) {
        throw new Error('«Stil» står igjen under knott-panelet — den hører til nivå 1')
      }

      await lukkSnarveiRad(page)
      return `«Stil» hoppet fra nivå 1 rett til ${niva2.skyvNavn.join(' + ')} `
        + `(${niva2.panelHoyde} px panel) og tonet ut selv`
    },
  },
  {
    // ET VAKLETE TRYKK ER ET TRYKK (v7.8.11). Hele pilla er gripeflate, og
    // draget tar tak etter seks piksler — men en tommel står aldri helt stille
    // på en knapp. Nettleseren leverer likevel et `click` (dens egen tapp-slop
    // er rundt femten piksler), og fram til v7.8.11 avlyste raden nettopp det
    // klikket: skuffa dokket tilbake der den sto, og snarveien gjorde ingenting
    // før man trykket en gang til.
    //
    // Dette kan ikke enhetstestes: både klikket og avlysningen er ekte
    // hendelser i en ekte nettleser. Musa brukes med vilje — Chromium sender
    // `click` etter et musedrag uansett lengde, så den er den strengeste av de
    // to pekerne her.
    navn: 'Et vaklete trykk på en snarvei utfører handlingen med én gang',
    domene: 'SnarveiRad (TAPP_PX)',
    async kjør(page) {
      await lukkDrawer(page)
      await apneSnarveiRad(page)

      const VAKL_PX = 8
      const boks = await page.locator('[data-snarvei-id="innstillinger"]').first().boundingBox()
      if (!boks) throw new Error('fant ikke snarveien «innstillinger»')
      const x = boks.x + boks.width / 2
      const y = boks.y + boks.height / 2
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x, y + VAKL_PX, { steps: 4 })
      await page.mouse.up()
      await page.waitForTimeout(500)

      if (!(await erDrawerÅpen(page))) {
        throw new Error(`et trykk med ${VAKL_PX} px vandring ble spist av draget`)
      }

      await lukkDrawer(page)
      await lukkSnarveiRad(page)
      return `snarveien svarte på FØRSTE trykk selv med ${VAKL_PX} px vandring`
    },
  },
  {
    // «NATT» ER EN VEKSEL SOM VISER HANDLINGEN, IKKE TILSTANDEN (v7.8.6).
    // Snarveien byttet ut bryteren «Turkart i mørkt tema» i hovedmenyen, og
    // etiketten er derfor «Natt» i lyst kart og «Dag» i mørkt — med sol-ikonet
    // i stedet for månen. Rekkefølgen lagres per ID, så identiteten («natt»)
    // står stille mens etiketten og ikonet snur.
    //
    // TRE TING MÅLES:
    //   • at et trykk faktisk maler KARTET om (`--bg` på kartflata);
    //   • at etiketten og `aria-label` snur med det — en veksel som ser lik ut
    //     i begge stillinger sier ingenting om hva neste trykk gjør;
    //   • at id-en IKKE endres. Den er nøkkelen i den lagrede rekkefølgen.
    navn: '«Natt» bytter kart-temaet og snur til «Dag»',
    domene: 'lib/snarveier (natt) + MapView.SNARVEI_HANDLING + useMapTheme',
    async kjør(page) {
      await lukkDrawer(page)
      // BAKGRUNNEN OG IKKE `lende-map-theme` ER FASITEN på nøytral tilstand.
      // Nøkkelen er USKREVET før første valg, og et trykk fram og tilbake
      // skriver standardtemaet EKSPLISITT — så «null → dark → turkart» er
      // nøyaktig samme kart i begge ender, men to ulike strenger. Kartflata
      // svarer på det brukeren ser.
      const les = () => page.evaluate(() => {
        const b = document.querySelector('[data-snarvei-id="natt"]')
        const inner = document.querySelector('[data-map-inner]')
        return {
          finnes: !!b,
          tekst: (b?.textContent || '').trim(),
          aria: b?.getAttribute('aria-label') || '',
          tema: localStorage.getItem('lende-map-theme'),
          bg: inner ? getComputedStyle(inner).getPropertyValue('--bg').trim() : '',
        }
      })

      await apneSnarveiRad(page)
      const før = await les()
      if (!før.finnes) throw new Error('fant ingen snarvei «natt»')

      await klikkSnarvei(page, 'natt')
      const etter = await les()
      if (etter.bg === før.bg) {
        throw new Error(`kartflata står fortsatt på «${etter.bg}» etter trykket`)
      }
      if (etter.tekst === før.tekst) {
        throw new Error(`etiketten står på «${etter.tekst}» i begge stillinger`)
      }
      if (!etter.finnes) throw new Error('snarveien forsvant — id-en må stå stille')

      // TILBAKE IGJEN: sjekken skal forlate appen i nøytral tilstand, og et
      // mørkt kart ville endret hva NESTE sjekk måler.
      await klikkSnarvei(page, 'natt')
      const slutt = await les()
      if (slutt.bg !== før.bg) {
        throw new Error(`kom ikke tilbake til «${før.bg}» (står på «${slutt.bg}»)`)
      }
      if (slutt.tekst !== før.tekst) {
        throw new Error(`etiketten kom ikke tilbake til «${før.tekst}»`)
      }
      await lukkSnarveiRad(page)
      return `«${før.tekst}» (${før.bg}) → «${etter.tekst}» (${etter.bg}, tema «${etter.tema}») og tilbake`
    },
  },
  {
    // PALETTEN MALES FØRST, RELIEFFET KOMMER ETTER ET BILDE (v7.8.7).
    //
    // Eieren meldte at «Natt» brukte 2–3 sekunder. Ingenting var tregt i seg
    // selv — alt lå bare i SAMME synkrone watch-flush, og en nettleser maler
    // ikke midt i en oppgave. Relieffet snur blend-modus på hvert lys↔mørke-
    // bytte og bygger båndene på nytt (d3-contour over hele DEM-et), så trykket
    // ga ingen kvittering før den jobben var ferdig.
    //
    // MÅLINGEN ER REKKEFØLGE I FRAMES, ikke en terskel i millisekunder: et tall
    // som «under 200 ms» ville vært en påstand om runnerens fart, mens det som
    // faktisk er rettet er at bakgrunnen skifter i FØRSTE bilde etter trykket og
    // relieffet i et SENERE. Var de i samme bilde, sto vi tilbake der vi startet.
    navn: 'tema-byttet maler paletten før relieffet bygges om',
    domene: 'useTemaBytte + kartflate (settTema)',
    krever: 'ektekart',
    async kjør(page) {
      await lukkDrawer(page)
      // RELIEFFET SLÅS PÅ AV SJEKKEN SELV. Det er tungvekteren vi måler mot, og
      // hvilken tilstand det står i når vi kommer hit avhenger av hvilken DEL av
      // den delte kjøringen vi er i — altså av noe denne sjekken ikke eier.
      await åpneDrawer(page)
      await velgValg(page, 'kartstil')
      await settSkyv(page, 'Relieff-styrke for alle kart — helt til venstre er av', 4)
      await page.waitForTimeout(1200)
      await lukkDrawer(page)
      await apneSnarveiRad(page)
      const ut = await page.evaluate(async () => {
        const inner = document.querySelector('[data-map-inner]')
        const knapp = document.querySelector('[data-snarvei-id="natt"]')
        if (!inner || !knapp) return { feil: 'fant ikke kartflata eller «natt»-snarveien' }
        const bg = () => getComputedStyle(inner).getPropertyValue('--bg').trim()
        // Signaturen må fange BEGGE relieff-stilene: vektor bytter fyllfarge med
        // blend-modusen (#000000 ↔ #ffffff), raster bytter hele data-URL-en.
        const relieff = () => {
          const el = document.querySelector('#hillshade-layer')
          if (!el) return 'borte'
          const p = el.querySelector('path')
          return `${el.tagName}|${el.childElementCount}|`
            + `${p?.getAttribute('fill') ?? String(el.getAttribute('href') ?? '').length}`
        }
        const bg0 = bg(), r0 = relieff()
        if (r0 === 'borte') return { utenRelieff: true }
        let bgFrame = 0, relieffFrame = 0
        knapp.click()
        await new Promise((ferdig) => {
          let n = 0
          const steg = () => {
            n++
            if (!bgFrame && bg() !== bg0) bgFrame = n
            if (!relieffFrame && relieff() !== r0) relieffFrame = n
            if (n >= 120 || (bgFrame && relieffFrame)) ferdig()
            else requestAnimationFrame(steg)
          }
          requestAnimationFrame(steg)
        })
        knapp.click()   // tilbake til lyst kart — sjekken forlater nøytral tilstand
        return { bg0, bg1: bg(), bgFrame, relieffFrame }
      })
      if (ut.utenRelieff) {
        await lukkSnarveiRad(page)
        await hoppUtenHoydedata('rekkefølgen mellom palett og relieff')
        throw new Error('kartet har ikke relieff — ingenting å måle rekkefølgen mot')
      }
      if (ut.feil) throw new Error(ut.feil)
      if (ut.bgFrame !== 1) {
        throw new Error(`kartbakgrunnen skiftet først i bilde ${ut.bgFrame || '>120'} `
          + '— paletten skal males i det første bildet etter trykket')
      }
      if (!ut.relieffFrame) throw new Error('relieffet ble aldri bygget om — blend-modusen snudde ikke')
      if (ut.relieffFrame <= ut.bgFrame) {
        throw new Error(`relieffet ble bygget om i samme bilde som paletten (${ut.relieffFrame}) `
          + '— da blokkerer det kvitteringen på trykket igjen')
      }
      // Ett bilde til så det lyse temaet er malt før neste sjekk måler noe.
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
      await lukkSnarveiRad(page)
      return `paletten i bilde ${ut.bgFrame}, relieffet i bilde ${ut.relieffFrame}`
    },
  },
  {
    // SKUFFA HAR ET TAK, OG HÅNDTAKET ER ALDRI UTENFOR DET (v7.8.4).
    //
    // Pilla hadde ingen max-høyde: den ble så høy som gitteret og knott-panelet
    // MÅLTE. Ved 200 % tekst på en vanlig telefon er den summen høyere enn
    // skjermen, og eieren meldte det med et skjermbilde — håndtaket, altså den
    // ene kontrollen som legger skuffa sammen igjen, lå under nederste
    // skjermkant. Pilla har nå et tak regnet av viewporten, innholdet ruller
    // inne i den, og HÅNDTAKET STÅR UTENFOR RULLEFLATA.
    //
    // TRE TING MÅLES, og alle tre er geometri ingen enhetstest ser:
    //   • hele pilla er innenfor viewporten på nivå 2 ved 200 %;
    //   • håndtaket er synlig og treffbart der — `elementFromPoint` på midten
    //     av det skal gi håndtaket selv, ikke noe som ligger over;
    //   • den ÅPNE skuffa ligger over Lende-knappen og kompassnåla. De er z-40;
    //     en skuff som havner under dem taper trykk til knapper den dekker.
    navn: 'snarvei-skuffa holder seg innenfor skjermen ved 200 % tekst',
    domene: 'SnarveiRad (taket) + MapView (z-index)',
    maksMs: 120_000,
    async kjør(page) {
      const ctx = await egenKontekst(page, {
        viewport: { width: 412, height: 780 },
        hasTouch: true,
      })
      await ctx.addInitScript(() => {
        try {
          localStorage.setItem('lende-ai-token', 'royk-token')
          localStorage.setItem('lende-ui-text-scale', '2')
        } catch { /* tom */ }
      })
      const p2 = await ctx.newPage()
      try {
        await p2.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(p2)
        await lukkSnarveiRad(p2)

        // Helt ut: to drag ned gir nivå 2, der pilla er på sitt høyeste.
        await draSnarveiHandle(p2, 400)
        await draSnarveiHandle(p2, 400)

        const m = await p2.evaluate(() => {
          const h = document.querySelector('.snarvei-handle')
          const pille = h?.parentElement
          if (!h || !pille) return null
          const pr = pille.getBoundingClientRect()
          const hr = h.getBoundingClientRect()
          const x = hr.x + hr.width / 2
          const y = hr.y + hr.height / 2
          const truffet = document.elementFromPoint(x, y)
          const fab = document.querySelector('button[aria-label="Spør Lende"]')
          // Z-INDEKSEN LESES AV DET NÆRMESTE LAGET SOM FAKTISK HAR EN, ikke av
          // elementet selv: både pilla og FAB-knappen ligger inne i bokser
          // uten `z-index`, og en `.absolute`-klasse er ingen garanti for at
          // det er DEN som stabler. Vi går oppover til et tall dukker opp.
          const zTall = (e) => {
            for (let n = e; n && n !== document.documentElement; n = n.parentElement) {
              const v = getComputedStyle(n).zIndex
              if (v !== 'auto' && Number.isFinite(Number(v))) return Number(v)
            }
            return 0
          }
          return {
            vh: window.innerHeight,
            pilleBunn: Math.round(pr.bottom),
            pilleHoyde: Math.round(pr.height),
            handleSynlig: hr.height > 0 && hr.bottom <= window.innerHeight + 1,
            handleTruffet: !!(truffet && (truffet === h || h.contains(truffet))),
            zRad: zTall(pille),
            zFab: zTall(fab),
          }
        })
        if (!m) throw new Error('fant ingen snarvei-skuff å måle')
        if (m.pilleBunn > m.vh) {
          throw new Error(`skuffa slutter ${m.pilleBunn - m.vh} px under skjermkanten `
            + `(${m.pilleHoyde} px høy i et vindu på ${m.vh}) — biter taket?`)
        }
        if (!m.handleSynlig) throw new Error('dra-håndtaket er utenfor skjermen ved 200 %')
        if (!m.handleTruffet) {
          throw new Error('noe ligger over dra-håndtaket — det skal være det man treffer')
        }
        if (!(m.zRad > m.zFab)) {
          throw new Error(`den åpne skuffa ligger på z-${m.zRad} og Lende-knappen på `
            + `z-${m.zFab} — skuffa skal ligge over både den og kompassnåla`)
        }
        return `skuffa ${m.pilleHoyde} px i et vindu på ${m.vh} px, håndtaket treffbart, `
          + `z-${m.zRad} over z-${m.zFab}`
      } finally {
        await ctx.close()
      }
    },
  },
  {
    // DE FASTE IKONENE FØLGER TEKSTSTØRRELSEN (v7.6.0). Hamburgeren, søket,
    // kompassnåla og Lende-chatten er de fire runde knappene som ikke bærer en
    // etikett, og et ikon «leses» som tekst: den som skrur opp til 200 % fordi
    // etikettene er for små, trenger også en større trykkflate.
    //
    // TRE TING MÅLES, og ingen av dem finnes i en enhetstest:
    //   • at knappene faktisk BLIR STØRRE;
    //   • at hamburgeren står der plassholderen sin står. Den er teleportert til
    //     <body> og `position: fixed` med koordinater fra plassholderens rect,
    //     mens `zoom` multipliserer nettopp de brukte verdiene — uten
    //     divisjonen havner den dobbelt så langt ned og inn;
    //   • at snarvei-raden fortsatt står UNDER knapperada. `--ovl-top` var
    //     faste 4rem, og en bar som vokser ville da fått raden oppå seg.
    navn: 'hamburger, søk og kompass vokser med tekststørrelsen',
    domene: 'AppMenuButton + MapView (topprada) + MapScaleAttribution + style.css',
    async kjør(page) {
      await lukkDrawer(page)
      await lukkSnarveiRad(page)
      const mål = () => page.evaluate(() => {
        const boks = (v) => {
          const e = document.querySelector(v)
          if (!e) return null
          const r = e.getBoundingClientRect()
          return { b: Math.round(r.width), h: Math.round(r.height),
                   x: Math.round(r.left), y: Math.round(r.top) }
        }
        const rad = document.querySelector('.snarvei-rad')
        return {
          meny: boks('[data-hovedmeny-knapp]'),
          plass: boks('[data-hovedmeny-plass]'),
          sok: boks('[data-sok-knapp]'),
          kompass: boks('[data-kompass-knapp]'),
          radTopp: rad ? Math.round(rad.getBoundingClientRect().top) : null,
          barBunn: (() => {
            const e = document.querySelector('[data-sok-knapp]')
            return e ? Math.round(e.getBoundingClientRect().bottom) : null
          })(),
        }
      })
      const sett = async (skala) => {
        await page.evaluate((v) => {
          localStorage.setItem('lende-ui-text-scale', String(v))
        }, skala)
        await page.reload({ waitUntil: 'domcontentloaded' })
        await page.waitForTimeout(2500)
        await lukkDrawer(page)
      }

      const ved100 = await mål()
      if (!ved100.meny || !ved100.sok) throw new Error('fant ikke hamburgeren eller søket')
      try {
        await sett(2)
        const ved200 = await mål()
        for (const [id, a, b] of [['hamburgeren', ved100.meny, ved200.meny],
                                  ['søket', ved100.sok, ved200.sok],
                                  ['kompasset', ved100.kompass, ved200.kompass]]) {
          if (!a || !b) continue   // kompasset finnes bare med berøring
          if (!(b.h > a.h * 1.4)) {
            throw new Error(`${id} vokste ikke med tekststørrelsen (${a.h} → ${b.h} px)`)
          }
        }
        // HAMBURGEREN ER TELEPORTERT: den skal ligge på plassholderens
        // koordinater, ikke på dem ganget med zoomen.
        if (ved200.plass && Math.abs(ved200.meny.x - ved200.plass.x) > 4) {
          throw new Error(`hamburgeren står ${ved200.meny.x} px fra venstre, `
            + `plassholderen på ${ved200.plass.x} — er koordinaten delt på skalaen?`)
        }
        if (ved200.meny.x < 0 || ved200.meny.y < 0) {
          throw new Error(`hamburgeren er utenfor skjermen ved 200 % `
            + `(${ved200.meny.x}, ${ved200.meny.y})`)
        }
        if (ved200.radTopp != null && ved200.barBunn != null
            && ved200.radTopp < ved200.barBunn) {
          throw new Error(`snarvei-raden (${ved200.radTopp}) ligger oppå knapperada `
            + `(bunn ${ved200.barBunn}) ved 200 % — følger --ovl-top skalaen?`)
        }
        return `hamburger ${ved100.meny.h} → ${ved200.meny.h} px, søk `
          + `${ved100.sok.h} → ${ved200.sok.h} px, raden fortsatt under baren`
      } finally {
        await sett(1)
        await lukkSnarveiRad(page)
      }
    },
  },
  {
    // TOASTENE OG BANNERNE PÅ KARTET FØLGER TEKSTSTØRRELSEN (v7.6.1), og de er
    // de eneste flatene der teksten ER hele innholdet. Måleboksen står modell
    // for dem alle — den har både et tekstfelt og et lukke-kryss, altså
    // nøyaktig den kombinasjonen regelen handler om. Tre ting måles, og bare
    // det første kan en enhetstest se:
    //   • tekstblokka VOKSER (zoom ligger på innholdet);
    //   • X-EN GJØR DET IKKE — zoom på boksen ville skalert polstringen og
    //     dyttet krysset ut, altså en beskjed man ikke blir kvitt ved 200 %;
    //   • boksen holder seg innenfor skjermen, fordi bredde-taket følger
    //     skalaen (`maksBredde`) med 92 % som tak.
    navn: 'måleboksens tekst vokser med tekststørrelsen, krysset blir stående',
    domene: 'MapModeChips + MapStatusOverlays (zoom på innhold, ikke på boksen)',
    async kjør(page) {
      await lukkDrawer(page)
      await lukkSnarveiRad(page)
      const mål = () => page.evaluate(() => {
        const boks = document.querySelector('[data-maal-boks]')
        if (!boks) return null
        const tekst = boks.querySelector('[data-maal-tekst]')
        const kryss = boks.querySelector('[aria-label="Avslutt måling"]')
        const r = (e) => { const q = e.getBoundingClientRect(); return { b: Math.round(q.width), h: Math.round(q.height) } }
        return {
          tekst: r(tekst), kryss: r(kryss),
          hoyre: Math.round(boks.getBoundingClientRect().right),
          vindu: window.innerWidth,
          zoom: getComputedStyle(tekst).zoom,
        }
      })
      const sett = async (skala) => {
        await page.evaluate((v) => { localStorage.setItem('lende-ui-text-scale', String(v)) }, skala)
        await page.reload({ waitUntil: 'domcontentloaded' })
        await page.waitForTimeout(2500)
        await lukkDrawer(page)
      }

      // MÅLE-MODUS SKJULER SNARVEI-RADEN (se v-if-en i MapView), så håndtaket
      // finnes ikke mens målingen står på — raden må lukkes FØR og målingen
      // avsluttes før neste gang den skal åpnes.
      const stoppMåling = async () => {
        const x = page.locator('[aria-label="Avslutt måling"]')
        if (await x.count()) { await x.first().click(); await page.waitForTimeout(300) }
      }
      await klikkSnarvei(page, 'maaling')
      const ved100 = await mål()
      if (!ved100) throw new Error('fant ikke måleboksen etter at målingen ble slått på')
      try {
        await stoppMåling()
        await sett(2)
        // Målemodus overlever ikke en reload — slå den på igjen.
        await klikkSnarvei(page, 'maaling')
        const ved200 = await mål()
        if (!ved200) throw new Error('måleboksen kom ikke tilbake ved 200 %')
        if (!(ved200.tekst.h > ved100.tekst.h * 1.4)) {
          throw new Error(`måleboksens tekst vokste ikke (${ved100.tekst.h} → ${ved200.tekst.h} px) `
            + '— følger den uiTextScale?')
        }
        if (Math.abs(ved200.kryss.b - ved100.kryss.b) > 2) {
          throw new Error(`lukke-krysset endret størrelse (${ved100.kryss.b} → ${ved200.kryss.b} px) `
            + '— ligger zoomen på boksen i stedet for på teksten?')
        }
        if (ved200.hoyre > ved200.vindu) {
          throw new Error(`måleboksen går ${ved200.hoyre - ved200.vindu} px utenfor skjermen ved 200 % `
            + '— følger bredde-taket skalaen?')
        }
        return `tekst ${ved100.tekst.h} → ${ved200.tekst.h} px (zoom ${ved200.zoom}), `
          + `krysset ${ved200.kryss.b} px, boksen innenfor ${ved200.vindu} px`
      } finally {
        // NØYTRAL TILSTAND: måle-modus bytter ut kart-flata for neste sjekk.
        await stoppMåling()
        await sett(1)
        await lukkSnarveiRad(page)
      }
    },
  },
  {
    // TOASTENE HAR HELE BREDDEN, IKKE HALVE (v7.7.2). GPS-toasten hang i
    // `left: 50%` + `-translate-x-1/2`, og et absolutt plassert element med
    // `right: auto` får da BARE avstanden fra `left` til høyrekanten som
    // tilgjengelig bredde — 180 px på en 360 px-skjerm. Transformen flytter
    // boksen etterpå og gir ingenting tilbake, så toasten brøt til fire linjer
    // med god plass på begge sider. Nøyaktig samme felle som snarvei-raden gikk
    // i (v6.6.1), og den er usynlig i enhetstester: markupen er helt riktig,
    // det er den tilgjengelige bredden som er halv.
    // Tre ting måles, og alle tre er lette å «rydde» bort igjen:
    //   1. båndet toasten sentreres i dekker hele den synlige kartflata;
    //   2. toasten står midt i det, med samme luft på begge sider;
    //   3. KRYSSET VOKSER med tekststørrelsen (v7.7.2). Det sto fast fordi en
    //      zoomet boks dytter X-en ut av skjermen — men zoomen ligger på
    //      KNAPPEN, og med båndets bredde tar et dobbelt kryss av tekstens
    //      plass og ikke av skjermens. 24 px er under 44 px-målet, og den som
    //      skrur teksten til 200 % gjør det nettopp fordi små mål er vanskelige.
    // EGEN KONTEKST MED EN STUBBET GEOLOCATION: standard-konteksten GIR
    // posisjons-tillatelsen, og en kontekst som bare lar være å gi den er ikke
    // nok — målt: uten tillatelse svarer headless Chromium hverken med posisjon
    // eller med feil, så toasten kom aldri. Stubben kaller feil-callbacken med
    // kode 1 (avslått), som er nøyaktig den tilstanden toasten finnes for, og
    // den overlever reloaden fordi den ligger i `addInitScript`.
    navn: 'GPS-toasten er midtstilt med hele bredden, og krysset følger teksten',
    domene: 'MapStatusOverlays (bånd + kryss-zoom)',
    maksMs: 120_000,
    async kjør(page) {
      const ctx = await egenKontekst(page, {
        viewport: { width: 360, height: 780 },
        hasTouch: true,
      })
      await ctx.addInitScript(() => {
        const feil = { code: 1, message: 'Posisjon avslått', PERMISSION_DENIED: 1 }
        const nekt = (_ok, err) => { if (err) setTimeout(() => err(feil), 60) }
        navigator.geolocation.getCurrentPosition = nekt
        navigator.geolocation.watchPosition = (ok, err) => { nekt(ok, err); return 1 }
        navigator.geolocation.clearWatch = () => {}
      })
      const p2 = await ctx.newPage()
      try {
        await p2.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })

        const framToasten = async () => {
          await lukkDrawer(p2)
          await klikkSnarvei(p2, 'posisjon')
          await p2.waitForFunction(
            () => !![...document.querySelectorAll('[role="alert"]')]
              .find((e) => e.querySelector('[aria-label="Lukk"]')),
            null, { timeout: 20_000 })
          await p2.waitForTimeout(250)
        }
        const mål = () => p2.evaluate(() => {
          const boks = [...document.querySelectorAll('[role="alert"]')]
            .find((e) => e.querySelector('[aria-label="Lukk"]'))
          if (!boks) return null
          const b = boks.getBoundingClientRect()
          const band = boks.parentElement.getBoundingClientRect()
          const k = boks.querySelector('[aria-label="Lukk"]').getBoundingClientRect()
          return {
            vindu: window.innerWidth,
            band: Math.round(band.width),
            venstre: Math.round(b.left),
            hoyre: Math.round(window.innerWidth - b.right),
            kryss: Math.round(k.width),
          }
        })

        await framToasten()
        const ved100 = await mål()
        if (!ved100) throw new Error('fikk ikke fram GPS-toasten etter en avvist posisjon')
        if (ved100.band < ved100.vindu - 1) {
          throw new Error(`båndet er ${ved100.band} px av ${ved100.vindu} px `
            + '— toasten måler mot halve skjermen igjen (left: 50 %-fella)')
        }
        if (Math.abs(ved100.venstre - ved100.hoyre) > 2) {
          throw new Error(`toasten står ikke midt i båndet (${ved100.venstre} px mot `
            + `${ved100.hoyre} px luft)`)
        }

        await p2.evaluate(() => { localStorage.setItem('lende-ui-text-scale', '2') })
        await p2.reload({ waitUntil: 'domcontentloaded' })
        await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await framToasten()
        const ved200 = await mål()
        if (!ved200) throw new Error('GPS-toasten kom ikke tilbake ved 200 %')
        if (!(ved200.kryss > ved100.kryss * 1.5)) {
          throw new Error(`lukke-krysset vokste ikke (${ved100.kryss} → ${ved200.kryss} px) `
            + '— mangler zoom-bindingen på knappen?')
        }
        if (ved200.hoyre < 0 || ved200.venstre < 0) {
          throw new Error('toasten går utenfor skjermen ved 200 % — følger bredde-taket skalaen?')
        }
        return `bånd ${ved100.band}/${ved100.vindu} px, luft ${ved100.venstre}/${ved100.hoyre} px, `
          + `krysset ${ved100.kryss} → ${ved200.kryss} px`
      } finally {
        await ctx.close()
      }
    },
  },
  {
    // HELE PILLA ER GRIPEFLATE (v7.6.0). Håndtaket er 44 px nederst i en boks
    // som er dobbelt så høy — man måtte sikte på den nederste tredjedelen, og
    // bommet man, trykket man på en snarvei. Sjekken drar fra MIDT PÅ EN
    // SNARVEI-KNAPP, altså nøyaktig der det gamle draget ikke tok tak, og
    // krever to ting av samme gest: at skuffa åpner seg, og at knappen man dro
    // fra IKKE ble utløst. Det siste er hele grunnen til at draget har en slop.
    navn: 'et sveip opp på en snarvei åpner skuffa uten å utløse den',
    domene: 'SnarveiRad (gripeflate + slop)',
    async kjør(page) {
      await lukkDrawer(page)
      await lukkSnarveiRad(page)
      // CELLA MÅ VÆRE SYNLIG, OG DET MÅ SJEKKES (v7.8.21). Sjekken dro fra
      // «Valg», med kommentaren «den ligger i første rad på et bredt vindu» —
      // og det stemte ikke: «Valg» er sist av ni, og på 430 px gir gitteret sju
      // kolonner, så den ligger i rad TO, som er klippet bort når skuffa er
      // sammenlagt. Sjekken traff derfor pillas tomme bunn-stripe og ikke cella
      // i det hele tatt. Den besto likevel — helt til pilla ble 14 px lavere
      // (v7.8.21) og det samme punktet havnet på kartet under. En sjekk som
      // sikter på noe den ikke kan se, måler noe annet enn den tror.
      //
      // «Mål» ligger i rad én og åpner et ark vi kan se (Info-snarveien er
      // borte fra v9.0.52); drar vi fra den og arket likevel dukker opp, har
      // slop-en sviktet. Posisjonen VERIFISERES mot gitterets klippekant, så
      // feilen ikke kan komme tilbake i stillhet.
      const ID = 'maaling'
      const boks = await page.locator(`[data-snarvei-id="${ID}"]`).boundingBox()
      if (!boks) throw new Error(`fant ingen «${ID}»-snarvei å dra fra`)
      const klipp = await page.locator('.snarvei-rad').boundingBox()
      if (boks.y + boks.height > klipp.y + klipp.height + 1) {
        throw new Error(`«${ID}» ligger i en rad som er klippet bort (celle `
          + `${Math.round(boks.y)}–${Math.round(boks.y + boks.height)}, gitteret slutter `
          + `${Math.round(klipp.y + klipp.height)}) — sjekken ville siktet på ingenting`)
      }
      const x = boks.x + boks.width / 2
      const y = boks.y + boks.height / 2

      // OPP (v9.0.0): dokka står i bunnen, og skuffa åpnes oppover.
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x, y - 140, { steps: 10 })
      await page.mouse.up()
      await page.waitForTimeout(600)

      // Punkt-arket er en `.drawer-shell` som faktisk er montert. Det finnes
      // ingen egen `aria-label` på arket å gå på — X-en heter bare «Lukk», og
      // det gjør hver eneste skuff i appen.
      const arkÅpent = () => page.evaluate(() =>
        [...document.querySelectorAll('.drawer-shell')].some((e) => e.offsetParent))
      const lukkArk = async () => {
        const avslutt = page.locator('[aria-label="Avslutt måling"]')
        if (await avslutt.count()) { await avslutt.first().click(); await page.waitForTimeout(300) }
        await page.keyboard.press('Escape').catch(() => {})
        await page.waitForTimeout(400)
        if (await arkÅpent()) {
          await page.evaluate(() => {
            const b = [...document.querySelectorAll('.drawer-shell button')]
              .find((e) => e.getAttribute('aria-label') === 'Lukk')
            b?.click()
          })
          await page.waitForTimeout(400)
        }
      }
      const etter = {
        apen: await page.locator('.snarvei-handle').getAttribute('aria-expanded'),
        ark: await arkÅpent(),
      }
      if (etter.ark) {
        await lukkArk()
        await lukkSnarveiRad(page)
        throw new Error('draget utløste snarveien det startet på — slop-en avlyser ikke trykket')
      }
      if (etter.apen !== 'true') {
        throw new Error('et sveip opp på en snarvei åpnet ikke skuffa — '
          + 'gripeflata er håndtaket alene igjen')
      }

      // OG ET TRYKK SKAL FORTSATT VÆRE ET TRYKK: uten et drag imellom må
      // knappen virke som før. Ett svakt drag under slop-en teller som trykk.
      await lukkSnarveiRad(page)
      await page.locator(`[data-snarvei-id="${ID}"]`).click()
      await page.waitForTimeout(600)
      if (!(await arkÅpent())) throw new Error(`et vanlig trykk på «${ID}» åpnet ingenting`)
      await lukkArk()
      await lukkSnarveiRad(page)
      return 'sveip fra en synlig snarvei åpner skuffa uten å utløse den, og trykket virker'
    },
  },
  {
    // SKUFFA FØLGER FINGEREN OG DOKKER (v7.5.0). Draget satte før bare en
    // av/på: raden hoppet mellom to former. Nå er høyden kontinuerlig, og på
    // slipp dokker den til nærmeste ende med appens fjærkurve. Begge deler er
    // usynlige i en enhetstest — det ene er en høyde midt i en pekersekvens,
    // det andre en `transition` som bare finnes når man IKKE drar.
    navn: 'snarvei-skuffa følger fingeren og dokker på slipp',
    domene: 'SnarveiRad + useDraggableDrawer (pickSnapTarget)',
    async kjør(page) {
      await lukkDrawer(page)
      // SMAL SKJERM, av samme grunn som sjekken over: uten en andre rad har
      // skuffa ingen høyde å følge fingeren med.
      const forrigeVindu = page.viewportSize()
      await page.setViewportSize({ width: 360, height: forrigeVindu.height })
      await page.waitForTimeout(600)
      await lukkSnarveiRad(page)
      const hoyde = () => page.evaluate(() =>
        Math.round(document.querySelector('.snarvei-rad').getBoundingClientRect().height))
      const h = await page.locator('.snarvei-handle').boundingBox()
      const x = h.x + h.width / 2
      const y = h.y + h.height / 2

      const start = await hoyde()
      await page.mouse.move(x, y)
      await page.mouse.down()
      // Opp åpner (v9.0.0): dokka står i bunnen.
      await page.mouse.move(x, y - 30, { steps: 6 })
      await page.waitForTimeout(120)
      const midt = await hoyde()
      if (!(midt > start)) {
        throw new Error(`skuffa fulgte ikke fingeren (${start} → ${midt} px) — `
          + 'da er draget bare en av/på igjen')
      }
      await page.mouse.move(x, y - 130, { steps: 8 })
      await page.mouse.up()
      await page.waitForTimeout(500)
      const dokket = await hoyde()
      if (!(dokket > midt)) {
        throw new Error(`skuffa dokket ikke til full høyde (${midt} → ${dokket} px)`)
      }

      // ET SVAKT DRAG COMMITTER. `pickSnapTarget` er retnings-basert med en
      // fjerdedels gap: man må ikke forbi midtpunktet for å bytte tilstand.
      // Uten den regelen blir en skuff man må dra hele veien hver gang.
      // HÅNDTAKET HAR FLYTTET SEG: skuffa er høyere nå, så boksen må leses på
      // nytt — et `mouse.down()` på den gamle posisjonen treffer kartet.
      const h2 = await page.locator('.snarvei-handle').boundingBox()
      const x2 = h2.x + h2.width / 2
      const y2 = h2.y + h2.height / 2
      await page.mouse.move(x2, y2)
      await page.mouse.down()
      await page.mouse.move(x2, y2 + 40, { steps: 5 })
      await page.mouse.up()
      await page.waitForTimeout(500)
      const etterSvakt = await hoyde()
      if (etterSvakt !== start) {
        throw new Error(`et svakt drag nedover dokket ikke tilbake `
          + `(${dokket} → ${etterSvakt} px, ventet ${start})`)
      }
      await page.setViewportSize(forrigeVindu)
      await page.waitForTimeout(400)
      return `${start} → ${midt} px under fingeren → ${dokket} px dokket, `
        + 'og et svakt drag tilbake committer'
    },
  },
  {
    // LUFTA RUNDT DRA-HÅNDTAKET (v7.5.0), OG DEN ENE FLATA SOM HAR FORLATT
    // REGELEN (v7.8.19).
    //
    // Regelen var at håndtaket har samme luft OVERALT, og lik over og under —
    // eieren hadde snarvei-skuffa og punkt-arket åpne samtidig og så at de
    // ikke matchet. Den gjelder fortsatt for arkene, og måles her.
    //
    // SNARVEI-RADEN ER UTE AV DEN, og det er ikke en glipp: fra v9.0.10 har
    // dokka verken ramme, bule eller flate — håndtaket er en strek med glorie
    // rett over cellene. Det som måles der er at ramma faktisk er borte, at
    // håndtaket står over pilla, midtstilt og med 44 px trykkflate, og at
    // «Sorter snarveier» / «Stil» ikke legger seg oppå det: håndtaket står
    // UTENFOR pillas boks, og flex-kolonna vet ikke om det.
    navn: 'dra-håndtaket: luft i punkt-arket, strek uten ramme over dokka',
    domene: 'SnarveiRad + ContextMenuSheet',
    async kjør(page) {
      await lukkDrawer(page)
      // DE TO MÅLES HVER FOR SEG, og det er ikke en oppdeling for ryddighetens
      // skyld: fra v7.8.25 legger et ark som åpnes raden sammen, så de to
      // tilstandene KAN ikke lenger stå samtidig. Først raden ute og alene —
      // «Sorter snarveier» og «Stil» finnes bare da, og det er de to som kan
      // legge seg oppå håndtaket, så en overlapp-sjekk mot et tomt DOM ville alltid
      // bestått. Så punkt-arket, som legger raden sammen på vei inn.
      await apneSnarveiRad(page)
      const m = await page.evaluate(() => {
        const snar = document.querySelector('.snarvei-handle')
        const pille = document.querySelector('.snarvei-pille')
        const strek = document.querySelector('.snarvei-handle__strek')
        const b = snar?.getBoundingClientRect()
        const p = pille?.getBoundingClientRect()
        const sr = strek?.getBoundingClientRect()
        const ps = pille ? getComputedStyle(pille) : null
        return {
          ramme: !!document.querySelector('.snarvei-ramme'),
          pilleFlate: ps ? ps.backgroundColor : null,
          pilleKant: ps ? parseFloat(ps.borderTopWidth) || 0 : null,
          strekB: sr ? Math.round(sr.width) : null,
          strekH: sr ? Math.round(sr.height) : null,
          handtakFlate: snar ? getComputedStyle(snar).backgroundColor : null,
          // Avviket mellom håndtakets midtpunkt og pillas.
          avvikMidt: (b && p)
            ? Math.round(Math.abs((b.left + b.right) / 2 - (p.left + p.right) / 2))
            : null,
          // Står håndtaket OVER pillas topplinje?
          handtakOver: (b && p) ? Math.round(p.top - b.top) : null,
          // Trykkflata, `::after` medregnet — WCAG 2.5.5. Flata har `top: 0`
          // og vokser BARE inn i pilla, så høyden er knappen pluss `bottom`.
          // Den sto med `* 2` til v7.8.22 og målte 66 der den ekte flata var
          // 44: med dobbelttellingen kunne en 18 px knapp «bestå» på 36.
          trykkH: snar
            ? Math.round(snar.getBoundingClientRect().height
                + Math.abs(parseFloat(getComputedStyle(snar, '::after').bottom || '0')))
            : null,
          // Står det noe oppå håndtaket? «Sorter snarveier» er den ene kandidaten,
          // og den lå der til margen kom på plass.
          radKnotter: document.querySelectorAll('.rad-knott').length,
          overlapp: (b && [...document.querySelectorAll('.rad-knott')]
            .filter((k) => k.offsetParent && k.getBoundingClientRect().height > 1)
            .some((k) => {
              const r = k.getBoundingClientRect()
              return r.top < b.bottom - 1 && r.bottom > b.top + 1
            })) || false,
        }
      })
      const gjennomsiktig = (c) => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c)
      if (m.ramme) throw new Error('dokka har fått SVG-ramma tilbake (v9.0.10: ingen ramme)')
      if (!gjennomsiktig(m.pilleFlate) || m.pilleKant) {
        throw new Error(`pilla har flate eller kant (${m.pilleFlate}, ${m.pilleKant} px)`)
      }
      if (!gjennomsiktig(m.handtakFlate)) {
        throw new Error(`håndtaket har bakgrunn (${m.handtakFlate}) — det skal være en strek alene`)
      }
      if (!(m.strekB >= 30 && m.strekH >= 4)) {
        throw new Error(`håndtak-streken er ${m.strekB} × ${m.strekH} px — for liten til å se`)
      }
      if (m.avvikMidt > 2) {
        throw new Error(`håndtaket står ${m.avvikMidt} px fra pillas midte`)
      }
      if (!(m.handtakOver > 0)) {
        throw new Error(`håndtaket ligger ${m.handtakOver} px over topplinja — `
          + 'det skal stå over pilla, ikke inne i den')
      }
      if (!(m.trykkH >= 44)) {
        throw new Error(`håndtakets trykkflate er ${m.trykkH} px høy — `
          + 'under WCAG 2.5.5, og den er eneste tastatur-inngang til skuffa')
      }
      if (!m.radKnotter) {
        throw new Error('fant ingen «Sorter snarveier» / «Stil» — sto raden ute?')
      }
      if (m.overlapp) {
        throw new Error('«Sorter snarveier» / «Stil» ligger oppå håndtaket — det står '
          + 'UTENFOR pillas boks, og layouten må holde av plassen selv')
      }

      // SÅ ARKET, som tar dokkas plass (v9.0.0). Arkets håndtak er derfor det
      // ENESTE i DOM-en nå, og luft-regelen måles på det alene.
      await page.evaluate(() => {
        const el = document.querySelector('svg.isom-map')
        const r = el.getBoundingClientRect()
        el.dispatchEvent(new MouseEvent('contextmenu', {
          bubbles: true, cancelable: true,
          clientX: r.left + r.width / 2, clientY: r.top + r.height / 2,
        }))
      })
      await page.waitForTimeout(700)
      const punktark = await page.evaluate(() => {
        const snar = document.querySelector('.snarvei-handle')
        const ark = [...document.querySelectorAll('.cursor-grab')]
          .find((e) => e.offsetParent && e !== snar && e.querySelector('.rounded-full'))
        if (!ark) return null
        const cs = getComputedStyle(ark)
        return [Math.round(parseFloat(cs.paddingTop)), Math.round(parseFloat(cs.paddingBottom))]
      })
      if (!punktark) throw new Error('fant ikke punkt-arkets håndtak')
      if (punktark[0] !== punktark[1]) {
        throw new Error(`punkt-arkets håndtak har ulik luft over og under `
          + `(${punktark.join('/')}) — da er den ikke den samme når arket snus`)
      }
      await page.locator('button[aria-label="Lukk"]').first().click().catch(() => {})
      await page.waitForTimeout(500)
      await lukkSnarveiRad(page)
      return `punkt-arket ${punktark[0]} px over og under; ingen ramme, strek `
        + `${m.strekB} × ${m.strekH} px, trykkflate ${m.trykkH} px, ingen overlapp`
    },
  },
  {
    // SNARVEIENE FØLGER TEKSTSTØRRELSE-VALGET (v7.4.0). Resten av appen har
    // gjort det lenge (skuffene, punkt-arket, headerne); raden var det ene
    // stedet der 200 % ikke slo gjennom — altså nøyaktig den flata man leser
    // mens man går. `zoom` står på hver KNAPP og ikke på raden, fordi en zoomet
    // rad også skalerer sitt eget gap og sin egen polstring, og da måles et
    // budsjett i én enhet mot knapper i en annen.
    //
    // To ting måles, og begge er usynlige for en enhetstest: at knappen
    // faktisk BLIR STØRRE, og at målingen henger med — en rad som ikke måler
    // om ved skala-bytte klipper knapper ut over skjermkanten.
    navn: 'snarveiene vokser med tekststørrelsen, og raden måler om',
    domene: 'SnarveiRad + useUiTextScale',
    async kjør(page) {
      await lukkDrawer(page)
      await lukkSnarveiRad(page)
      const mål = () => page.evaluate(() => {
        const rad = document.querySelector('.snarvei-rad')
        const knapp = rad?.querySelector('[data-snarvei]')
        if (!knapp) return null
        const b = knapp.getBoundingClientRect()
        return {
          bredde: Math.round(b.width),
          hoyde: Math.round(b.height),
          zoom: getComputedStyle(knapp).zoom,
          synlige: [...rad.querySelectorAll('[data-snarvei]')].filter((e) =>
            e.getBoundingClientRect().bottom <= rad.getBoundingClientRect().bottom + 1).length,
          hoyre: Math.round(rad.getBoundingClientRect().right),
          vindu: window.innerWidth,
        }
      })
      const sett = async (skala) => {
        await page.evaluate((v) => {
          localStorage.setItem('lende-ui-text-scale', String(v))
        }, skala)
        await page.reload({ waitUntil: 'domcontentloaded' })
        await page.waitForTimeout(2500)
      }

      const ved100 = await mål()
      if (!ved100) throw new Error('fant ingen snarvei-knapp å måle')
      try {
        await sett(2)
        const ved200 = await mål()
        if (!ved200) throw new Error('fant ingen snarvei-knapp ved 200 %')
        if (!(ved200.hoyde > ved100.hoyde * 1.4)) {
          throw new Error(`snarveien vokste ikke med tekststørrelsen `
            + `(${ved100.hoyde} → ${ved200.hoyde} px) — følger den uiTextScale?`)
        }
        if (ved200.hoyre > ved200.vindu + 1) {
          throw new Error(`raden går ${ved200.hoyre - ved200.vindu} px ut over `
            + 'skjermkanten ved 200 % — målingen tok ikke skala-byttet')
        }
        // Færre får plass, og det er meningen: resten ligger bak håndtaket.
        if (ved200.synlige > ved100.synlige) {
          throw new Error(`flere knapper synlige ved 200 % (${ved100.synlige} → `
            + `${ved200.synlige}) — da er ikke den store teksten målt`)
        }
        // OG KANTEN RUNDT CELLA MÅ VÆRE HEL VED 200 % (v7.7.5). Sjekken for
        // dette sto i sorterings-sjekken og målte BARE standard tekststørrelse,
        // og det var nøyaktig hullet: veksten som klippet den nederste streken
        // var 2 px per rad ganget med cellenes `zoom`, altså minst ved 100 % og
        // verst ved 200 %. Lufta måles derfor der den brakk.
        await startSortering(page)
        const luft200 = await page.evaluate(() => {
          const g = document.querySelector('[data-snarvei-gitter]')
          const celler = [...g.querySelectorAll('[data-snarvei]')]
          const gb = g.getBoundingClientRect()
          const nederst = Math.max(...celler.map((c) => c.getBoundingClientRect().bottom))
          return Math.round((gb.bottom - nederst) * 10) / 10
        })
        await avsluttSortering(page)
        if (luft200 < 1) {
          throw new Error(`siste rad har ${luft200} px under seg i sorterings-modus `
            + 'ved 200 % — kanten rundt cella klippes bort av gitteret')
        }
        return `knapp ${ved100.hoyde} → ${ved200.hoyde} px høy, `
          + `${ved100.synlige} → ${ved200.synlige} på linja, ingen overflyt, `
          + `${luft200} px luft under siste rad ved 200 %`
      } finally {
        // NØYTRAL TILSTAND: hele resten av suiten kjører på 100 %.
        await sett(1)
      }
    },
  },
  {
    navn: 'snarvei-raden måler seg, håndtaket står alltid, sorteringen virker',
    domene: 'SnarveiRad+lib/snarveier',
    async kjør(page) {
      await lukkDrawer(page)
      // Målingen er hele poenget med raden: den skal aldri klippe en knapp bort
      // over skjermkanten, og håndtaket skal stå der uansett — det er også
      // eneste vei til sorteringen. Fra v7.4.0 er håndtaket et SØSKEN av raden
      // og ikke en knapp inne i den, så det leses utenfor `.snarvei-rad`.
      // Fra v7.5.0 er raden et GITTER: «synlig» er ikke lenger `offsetParent`
      // (alle cellene står i DOM-en hele tida) men om cella ligger innenfor
      // gitterets klipp.
      const les = () => page.evaluate(() => {
        const r = document.querySelector('.snarvei-rad')
        if (!r) return null
        const boks = r.getBoundingClientRect()
        const alle = [...r.querySelectorAll('[data-snarvei]')]
        const synlige = alle.filter((b) => b.getBoundingClientRect().bottom <= boks.bottom + 1)
        const handle = document.querySelector('.snarvei-handle')
        return {
          ider: synlige.map((b) => b.getAttribute('data-snarvei-id')),
          totalt: alle.length,
          harHandle: !!handle && handle.offsetParent !== null,
          handleIRaden: !!r.querySelector('.snarvei-handle'),
          kolonner: getComputedStyle(r).gridTemplateColumns.split(' ').filter(Boolean).length,
          bredder: [...new Set(alle.map((b) => Math.round(b.getBoundingClientRect().width)))],
          venstre: Math.round(boks.left),
          hoyre: Math.round(boks.right),
          vindu: window.innerWidth,
        }
      })

      const forrigeVindu = page.viewportSize()
      const funn = []
      // Bred OG smal skjerm: på 360 px har målingen faktisk en jobb, og en
      // rad som bare er målt på desktop er en rad som ikke er målt.
      for (const bredde of [forrigeVindu.width, 360]) {
        await page.setViewportSize({ width: bredde, height: forrigeVindu.height })
        await page.waitForTimeout(500)
        const r = await les()
        if (!r) throw new Error(`fant ingen snarvei-rad ved ${bredde} px`)
        if (!r.harHandle) throw new Error(`håndtaket mangler ved ${bredde} px`)
        if (r.handleIRaden) {
          throw new Error(`håndtaket står inne i .snarvei-rad ved ${bredde} px `
            + '— da spiser det bredde fra knappene og er formet som en snarvei igjen')
        }
        if (!r.ider.length) throw new Error(`ingen synlige snarveier ved ${bredde} px`)
        if (r.venstre < -1 || r.hoyre > r.vindu + 1) {
          throw new Error(`raden er utenfor skjermen ved ${bredde} px: ${r.venstre}..${r.hoyre} av ${r.vindu}`)
        }
        // ALLE CELLER ER LIKE BREDE (v7.5.0). Det var de ikke da raden var en
        // flex-rad: hver knapp var så bred som ordet sitt. Ett `1fr`-gitter gir
        // det gratis, men en `min-width` eller en `flex`-regel som sniker seg
        // inn igjen tar det like gratis bort.
        if (r.bredder.length !== 1) {
          throw new Error(`snarveiene er ulikt brede ved ${bredde} px: ${r.bredder.join(', ')} px`)
        }
        funn.push(`${bredde}px → ${r.kolonner} kolonner, ${r.ider.length}/${r.totalt} i første rad`)
      }
      await page.setViewportSize(forrigeVindu)
      await page.waitForTimeout(500)

      // SORTERINGEN SKJER I SELVE RADEN (v7.7.0), og det er nettopp derfor den
      // hører hjemme i DENNE sjekken: den måler hvor mange kolonner raden får
      // og hvem som havner i første rad, og det er samme gitter man nå flytter
      // knappene i. Panelet kunne per konstruksjon ikke svare på det — det var
      // en loddrett liste uten et kolonnetall.
      //
      // TRE TING MÅLES, og ingen av dem finnes i en enhetstest:
      //   • cella man drar FØLGER FINGEREN (en `transform` skrevet fra en
      //     pekerhendelse), og et SPØKELSE holder plassen den forlot;
      //   • naboene GLIR til side, altså forhåndsvisningen av slippet;
      //   • rekkefølgen endrer seg først VED SLIPP, og raden speiler den.
      const forFor = (await les()).ider
      await startSortering(page)
      if (!(await page.locator('[data-sorter-footer]').count())) {
        throw new Error('sorterings-modus startet ikke')
      }

      const drag = await (async () => {
        const celler = page.locator('[data-snarvei]')
        const fra = await celler.nth(0).boundingBox()
        const til = await celler.nth(1).boundingBox()
        if (!fra || !til) return { feil: 'fant ikke to celler å bytte om på' }
        await page.mouse.move(fra.x + fra.width / 2, fra.y + fra.height / 2)
        await page.mouse.down()
        await page.mouse.move(fra.x + fra.width / 2 + 12, fra.y + fra.height / 2, { steps: 3 })
        await page.mouse.move(til.x + til.width / 2, til.y + til.height / 2, { steps: 8 })
        const midt = await page.evaluate(() => {
          const loftet = document.querySelector('.shortcut-btn--loftet')
          const spok = document.querySelector('.snarvei-rad > [aria-hidden="true"]')
          const nabo = document.querySelectorAll('[data-snarvei]')[1]
          const tall = (el) => {
            const m = /translate\((-?[\d.]+)px/.exec(el?.style.transform || '')
            return m ? Number(m[1]) : null
          }
          return { dx: tall(loftet), naboDx: tall(nabo), spokelse: !!spok }
        })
        await page.mouse.up()
        await page.waitForTimeout(400)
        return midt
      })()
      if (drag.feil) throw new Error(drag.feil)
      if (!(Math.abs(drag.dx ?? 0) > 20)) {
        throw new Error(`cella man drar i fulgte ikke fingeren (translate ${drag.dx}px)`)
      }
      if (!drag.spokelse) {
        throw new Error('ingen spøkelses-boks der cella lå — man ser ikke hvor den kom fra')
      }
      if (!(Math.abs(drag.naboDx ?? 0) > 20)) {
        throw new Error(`naboen gled ikke til side (translate ${drag.naboDx}px) — `
          + 'da er det ingen forhåndsvisning av hva slippet gjør')
      }

      const etterDrag = (await les()).ider
      if (etterDrag[0] === forFor[0]) {
        throw new Error(`draget flyttet ingenting: ${etterDrag.join(',')}`)
      }

      // Rydd etter seg — neste sjekk skal møte standard rekkefølge, og en
      // localStorage-nøkkel som blir liggende gjør sjekker etter denne
      // avhengige av hvilken rekkefølge DENNE endte på.
      await klikkTekst(page, /^Tilbakestill$/, '[data-sorter-footer]')
      await avsluttSortering(page)
      const slutt = (await les()).ider
      if (slutt[0] !== forFor[0]) throw new Error('tilbakestillingen ga ikke standard rekkefølge')
      return `${funn.join(', ')}; draget i raden byttet ${forFor[0]} og ${forFor[1]} `
        + `(cella ${Math.round(drag.dx)}px, naboen ${Math.round(drag.naboDx)}px), og tilbakestilte`
    },
  },
  {
    // TOPPRADA ER TILBAKE, OG PILLENE LUKKER IKKE RADEN (v7.2.0).
    //
    // v7.1.0 flyttet hamburgeren, kartnavnet, søket og innstillingene inn i
    // snarvei-raden. Felttesten svarte at raden ble fire linjer svart boks over
    // kartet, og at man måtte åpne et nedtrekk for å se hvilket kart man sto i.
    // Rada er nøyaktig den fra v6.6.5 igjen. To ting måles her, begge usynlige
    // for en enhetstest:
    //
    //   1. ALLE FIRE STÅR OVER RADEN. Ikke bare at de finnes — at de ligger
    //      HØYERE på skjermen enn snarvei-raden. En knapp som havner inni raden
    //      igjen ser helt lik ut i DOM-en.
    //   2. HÅNDTAKET ER BUNNPLASSERT OG MIDTSTILT (v7.4.0), og «Sorter
    //      snarveier» står FRISTILT under raden — ikke inne i radens boks.
    //      Begge er ren geometri: de ser identiske ut i DOM-en om de havner
    //      feil sted, og en enhetstest ser ingen av delene.
    navn: 'topprada øverst, dokka nederst, håndtaket over raden og «Sorter» over det',
    domene: 'MapView (topprada) + SnarveiRad (håndtak)',
    async kjør(page) {
      await lukkDrawer(page)
      const topp = await page.evaluate(() => {
        const rad = document.querySelector('.snarvei-rad')
        if (!rad) return { mangler: 'snarvei-raden' }
        const radTopp = rad.getBoundingClientRect().top
        const finn = (velger) => {
          const e = document.querySelector(velger)
          if (!e) return null
          const r = e.getBoundingClientRect()
          return r.width > 0 ? Math.round(r.top) : null
        }
        return {
          radTopp: Math.round(radTopp),
          meny: finn('[data-hovedmeny-knapp]'),
          // KARTNAVNET ER UTE AV TOPPRADA (v9.0.2): det står øverst i
          // søkepanelet, og skal ikke kunne snike seg tilbake som en pille.
          navnIRada: !!document.querySelector('[data-topprad] [data-kartnavn]'),
          sok: finn('button[aria-label="Søk i kart"]'),
          // TANNHJULET ER UTE AV TOPPRADA (v7.6.0) — «Valg» er en snarvei. Den
          // skal ikke kunne snike seg tilbake i god tro og gi to veier til
          // samme skuff; `[data-snarvei]` skiller den fra snarvei-cella.
          oppsett: !!document.querySelector('button[aria-label="Innstillinger"], button[aria-label="Valg"]:not([data-snarvei])'),
        }
      })
      if (topp.mangler) throw new Error(`fant ingen ${topp.mangler}`)
      if (topp.oppsett) {
        throw new Error('tannhjulet står i topprada igjen — innstillingene er snarveien «Valg»')
      }
      if (topp.navnIRada) {
        throw new Error('kartnavnet står i topprada igjen — det bor øverst i søkepanelet')
      }
      for (const [id, y] of [['hamburgeren', topp.meny], ['søket', topp.sok]]) {
        if (y == null) throw new Error(`${id} har ingen synlig boks — er den flyttet inn i raden igjen?`)
        if (y >= topp.radTopp) {
          throw new Error(`${id} står på ${y}, altså ikke over snarvei-raden på ${topp.radTopp}`)
        }
      }
      // DOKKA STÅR I BUNNEN (v9.0.0): raden skal ligge i nederste tredjedel av
      // kartflata, ikke rett under topprada der den hang til v8.
      const vinduH = page.viewportSize().height
      if (topp.radTopp < vinduH * 2 / 3) {
        throw new Error(`snarvei-raden står på ${topp.radTopp} px av ${vinduH} — `
          + 'dokka skal stå i bunnen av kartet')
      }

      // HÅNDTAKET STÅR OVER RADEN OG ER MIDTSTILT (v7.4.0; speilet i v9.0.0).
      // Det sto en gang i samme flex-rad som funksjonene, formet som en
      // snarvei — nå er det appens grå drawer-håndtak på sin egen linje, i
      // bula øverst på dokka. Målt, ikke antatt: et håndtak som glir tilbake
      // inn i raden ser likt ut i DOM-en.
      await apneSnarveiRad(page)
      const geo = await page.evaluate(() => {
        const rad = document.querySelector('.snarvei-rad')
        const handle = document.querySelector('.snarvei-handle')
        const sorter = [...document.querySelectorAll('button')]
          .find((b) => b.offsetParent && b.innerText.trim() === 'Sorter snarveier')
        if (!rad || !handle || !sorter) {
          return { mangler: !rad ? 'raden' : !handle ? 'håndtaket' : '«Sorter»' }
        }
        // KNOTTE-RADA er det midtstilte, ikke knappen. De to falt sammen igjen
        // i v7.7.6 da navne-bryteren ble slettet, men raden er fortsatt det som
        // midtstilles — kommer det en knott til, er det den som skal stemme.
        const knotter = sorter.parentElement
        const kr = knotter.getBoundingClientRect()
        const r = rad.getBoundingClientRect()
        const h = handle.getBoundingClientRect()
        const so = sorter.getBoundingClientRect()
        // Selve streken i håndtaket, ikke trykkflata: det er den man ser.
        const strek = handle.querySelector('span')?.getBoundingClientRect()
        return {
          handleOverRaden: h.bottom <= r.top + 1,
          handleMidt: Math.round(h.left + h.width / 2),
          radMidt: Math.round(r.left + r.width / 2),
          strekBredde: strek ? Math.round(strek.width) : 0,
          strekMidt: strek ? Math.round(strek.left + strek.width / 2) : 0,
          sorterOverHandtaket: so.bottom <= h.top + 1,
          sorterUtenforBoksen: !rad.parentElement.contains(sorter),
          knotterMidt: Math.round(kr.left + kr.width / 2),
          sorterHarIkon: !!sorter.querySelector('svg'),
          // NAVNE-BRYTEREN ER SLETTET (v7.7.6): navnene står alltid, og en
          // knott med et NIVÅ hørte ikke hjemme i en rad med bare funksjoner.
          harBryter: !!knotter.querySelector('[role="switch"]'),
        }
      })
      if (geo.mangler) throw new Error(`fant ingen ${geo.mangler}`)
      if (!geo.handleOverRaden) {
        throw new Error('håndtaket står ikke over raden — bula skal sitte øverst på dokka')
      }
      if (Math.abs(geo.handleMidt - geo.radMidt) > 4) {
        throw new Error(`håndtaket er ${Math.abs(geo.handleMidt - geo.radMidt)} px ` +
          'ute av radens midtlinje')
      }
      if (Math.abs(geo.strekMidt - geo.radMidt) > 4) {
        throw new Error('selve håndtaks-streken er ikke midtstilt')
      }
      if (geo.strekBredde < 24 || geo.strekBredde > 96) {
        throw new Error(`håndtaks-streken er ${geo.strekBredde} px bred — ` +
          'det er ikke appens drawer-håndtak lenger')
      }
      if (!geo.sorterOverHandtaket) {
        throw new Error('«Sorter» står ikke over håndtaket')
      }
      if (!geo.sorterUtenforBoksen) {
        throw new Error('«Sorter» ligger inne i radens boks — den skal være fristilt')
      }
      if (geo.sorterHarIkon) {
        throw new Error('«Sorter» har fått et ikon igjen — knappen er ren tekst')
      }
      if (Math.abs(geo.knotterMidt - geo.radMidt) > 4) {
        throw new Error('knotte-rada over håndtaket er ikke midtstilt over raden')
      }
      // NAVNE-BRYTEREN ER BORTE (v7.7.6) — navnene står alltid. Sjekken måler
      // fraværet fordi en bryter er lett å legge tilbake i god tro.
      if (geo.harBryter) {
        throw new Error('det står en vippebryter ved siden av «Sorter» igjen — '
          + 'navnene skal alltid stå, uten en knott som kan skru dem av')
      }
      // «Sorter» ER BORTE I SORTERINGS-MODUS: der er man allerede inne i den.
      await klikkTekst(page, /^Sorter snarveier$/)
      await page.waitForTimeout(300)
      const iModus = await page.evaluate(() => ({
        sorter: !![...document.querySelectorAll('button')]
          .find((b) => b.offsetParent && b.innerText.trim() === 'Sorter snarveier'),
      }))
      if (iModus.sorter) throw new Error('«Sorter» står igjen i sorterings-modus')
      await avsluttSortering(page)

      // NØYTRAL TILSTAND: raden skal ikke stå åpen inn i neste sjekk.
      await lukkSnarveiRad(page)
      return `topprada øverst (${topp.meny}/${topp.sok}), dokka nederst `
        + `(${topp.radTopp} av ${vinduH}), tannhjulet ute, håndtak ${geo.strekBredde} px `
        + 'midtstilt over raden, «Sorter» fristilt over håndtaket '
        + 'og borte i sorterings-modus'
    },
  },
  {
    // DE EKSTERNE KARTENE BOR ØVERST I INFOPANELET (v7.2.0). De var chips i
    // hovedmenyen til v6.6.5, snarveier bak «Mer» i v7.0.0, og er nå der de
    // hører hjemme: i panelet om DETTE punktet, som åpnes både av Info-snarveien
    // og av et lang-trykk i kartet. Det som kan brekke stille er koblingen — en
    // knapp som åpner en fane på feil sted, eller ingen fane i det hele tatt,
    // ser helt lik ut i DOM-en. Derfor måles den ekte URL-en fanen får.
    navn: 'UT.no og Google Maps åpner på punktet i infopanelet',
    domene: 'ContextMenuSheet + MapView (eksternt kart)',
    async kjør(page) {
      await lukkDrawer(page)

      // `window.open` STUBBES, og den ekte fanen åpnes ikke. Første utgave
      // ventet på en popup og leste `page.url()` — den ble
      // `chrome-error://chromewebdata/`, fordi ut.no ikke er nåbar herfra.
      // Sjekken målte da nettverket og ikke koblingen. Stubben fanger nøyaktig
      // URL-en knappen ber om, og trykket er fortsatt et ekte klikk gjennom den
      // ekte handleren.
      //
      // MÅLET ER OGSÅ HVOR DEN ÅPNES (v7.8.13): begge stillingene av bryteren
      // «Åpne eksterne lenker i ny nettleser» går gjennom `window.open`, og
      // standarden er samme fane (`_self`). Gikk av-stillingen via
      // `location.assign` i stedet, ville siden navigert, stubben forsvunnet
      // med den, og sjekken lest en undefined — som er nøyaktig det som skjedde
      // første gang.
      await page.evaluate(() => {
        localStorage.removeItem('lende-ekstern-ny-fane')
        window.__roykUrler = []
        window.open = (url, mal) => {
          window.__roykUrler.push({ url: String(url), mal: String(mal ?? '') })
          return null
        }
      })

      await apnePunktArk(page)
      await page.waitForTimeout(700)
      await page.waitForFunction(() => {
        const b = [...document.querySelectorAll('button')]
          .find((e) => e.offsetParent !== null && /^UT\.no$/.test(e.innerText.trim()))
        return !!b
      }, null, { timeout: 10_000 })
        .catch(() => { throw new Error('infopanelet viste ingen UT.no-knapp øverst') })

      const funn = []
      for (const [id, etikett, monster] of [
        ['utno', /^UT\.no$/, /ut\.no/i],
        ['gmaps', /^Google Maps$/, /google\.[a-z.]+\/maps/i],
      ]) {
        await klikkTekst(page, etikett)
        const siste = await page.evaluate(() => window.__roykUrler.at(-1) ?? null)
        if (!siste) throw new Error(`«${id}» åpnet ingenting`)
        const { url, mal } = siste
        if (!monster.test(url)) throw new Error(`«${id}» åpnet ${url}`)
        if (mal !== '_self') {
          throw new Error(`«${id}» åpnet i «${mal}» — standarden er samme fane`)
        }
        // Koordinatene skal være punktets, ikke en default et sted i Norge.
        const tall = url.match(/-?\d+\.\d+/g) || []
        if (tall.length < 2) throw new Error(`«${id}» fikk ingen koordinater: ${url}`)
        funn.push(`${id} → ${tall.slice(0, 2).join(',')} (${mal})`)
      }

      // NØYTRAL TILSTAND: punkt-arket ligger over kartet til det lukkes.
      await page.locator('button[aria-label="Lukk"]').first().click()
      await page.waitForTimeout(300)
      return funn.join('; ')
    },
  },
  {
    navn: 'måling legger vertices og regner distanse',
    domene: 'useMaaling',
    async kjør(page) {
      await lukkDrawer(page)
      await klikkSnarvei(page, 'maaling')
      await page.waitForTimeout(700)
      // Tre tapp i kartflaten = to strekk. Ekte museklikk: måle-modus lytter på
      // kart-tappen, ikke på en knapp.
      const boks = await page.locator('svg.isom-map').first().boundingBox()
      const punkter = [[-70, -60], [40, -20], [10, 70]]
      for (const [dx, dy] of punkter) {
        await page.mouse.click(boks.x + boks.width / 2 + dx, boks.y + boks.height / 2 + dy)
        await page.waitForTimeout(350)
      }
      await page.waitForTimeout(600)
      const vertices = await page.evaluate(() =>
        document.querySelectorAll('svg.isom-map #measure-layer circle, svg.isom-map [data-measure] circle').length)
      const tall = await page.evaluate(() => {
        const t = document.body.innerText
        const m = t.match(/(\d+[,.]?\d*)\s*(m|km)\b/g)
        return m ? m.slice(0, 3).join(' ') : ''
      })
      if (!vertices && !tall) throw new Error('verken vertices i kartet eller distanse i UI etter tre tapp')
      // Rydd etter seg: måle-modus bytter ut snarvei-raden, så neste sjekk fant
      // ikke 3D-knappen. En sjekk skal alltid forlate appen i nøytral tilstand.
      // Fra v6.6.0 er Måling sin EGEN skuff, så den må lukkes også — ellers
      // ligger arket over kartet når neste sjekk trykker.
      await klikkTekst(page, /^(Avslutt måling|Måling)$/)
      await page.waitForTimeout(500)
      await lukkFunksjonsSkuff(page, 'Måling')
      return `${vertices} vertices, leste «${tall}»`
    },
  },
  {
    // X-en lukket bare arket, mens kartet sto igjen og ventet på et trykk
    // (v6.6.3). Modusen har ingen annen bryter, så neste tapp i kartet
    // plasserte et symbol brukeren hadde gått bort fra. Sjekken må måle at
    // INDIKATOREN er borte — at arket er lukket var sant også før fiksen.
    //
    // Den må seede sitt eget kart: Annotering er `kunEgne`, altså skjult på
    // demokartene, og `/kart/vardasen` er det suiten ellers står i. Samme
    // seeding som «Mine kart»-sjekken over, og den rydder etter seg.
    navn: 'X-en i annoterings-arket avslutter plasserings-modusen',
    domene: 'MapView (annotering)',
    async kjør(page) {
      const ID = 'royk-annotering'
      const seed = () => evalMedTak(page, async (id) => {
        const svg = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`)
          .then((r) => r.text())
        const post = {
          id, navn: 'Annoterings-arket', svg, opprettet: Date.now(),
          bbox: { south: 59.79, north: 59.84, west: 10.37, east: 10.46 },
          equidistanceM: 20, isAuto: false, partial: false, annotations: [], tracks: [],
        }
        const db = await new Promise((ok, nei) => {
          const r = indexedDB.open('lende-maps', 3)
          r.onsuccess = () => ok(r.result)
          r.onerror = () => nei(r.error)
        })
        await new Promise((ok, nei) => {
          const t = db.transaction(['maps', 'meta'], 'readwrite')
          t.objectStore('maps').put(post)
          const { svg: _s, annotations: _a, tracks: _t, ...lett } = post
          t.objectStore('meta').put({ ...lett, hasDem: false, sizeBytes: svg.length })
          t.oncomplete = ok
          t.onerror = () => nei(t.error)
        })
        db.close()
      }, ID)

      const indikator = () => page.evaluate(() =>
        [...document.querySelectorAll('div')].some((d) =>
          d.offsetParent && /^Trykk på kartet for å plassere/.test(d.innerText.trim())))

      try {
        await seed()
        await page.goto(`${BASE}/kart/${ID}`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(page)

        // Annotering kan ligge bak håndtaket på en smal skjerm — raden viser
        // bare den første raden sammenlagt. `klikkSnarvei` drar den ut først.
        await klikkSnarvei(page, 'annotering')
        await page.waitForTimeout(600)
        await klikkTekst(page, /^Plasser stedsmerke$/)
        await page.waitForTimeout(400)
        if (!await indikator()) {
          throw new Error('slo på plassering, men kartet sier ikke at det venter på et trykk')
        }

        await lukkFunksjonsSkuff(page, 'Stedsmerker')
        if (await indikator()) {
          throw new Error('arket er lukket, men kartet venter fortsatt på et annoterings-trykk')
        }
        return 'plasserings-modus fulgte arket ut'
      } finally {
        await evalMedTak(page, async (id) => {
          const db = await new Promise((ok, nei) => {
            const r = indexedDB.open('lende-maps', 3)
            r.onsuccess = () => ok(r.result)
            r.onerror = () => nei(r.error)
          })
          await new Promise((ok) => {
            const t = db.transaction(['maps', 'meta'], 'readwrite')
            t.objectStore('maps').delete(id)
            t.objectStore('meta').delete(id)
            t.oncomplete = ok
            t.onerror = ok
          })
          db.close()
        }, ID).catch(() => {})
        await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
      }
    },
  },
  {
    // Lagrede stier (v9.0.43) og «Lagret»-arket (v9.0.45). Sjekken seeder et
    // eget kart med én lagret sti og ett stedsmerke — demokartene er innebygde
    // og kan ikke lagre — og måler hele løkka: stien tegnes, «Lagret» lister den
    // UTEN å starte et opptak, et trykk følger den (følge-pillen bærer navnet),
    // slett gir en Angre som virker, og Steder-fana gjør det samme for merket.
    navn: 'lagret: stier og steder listes, følges, eksporteres, slettes med angre',
    domene: 'useLagredeStier+TaMedValg+Lagret',
    async kjør(page) {
      const ID = 'royk-stier'
      const db = (fn, arg) => evalMedTak(page, async ([id, kode, a]) => {
        const d = await new Promise((ok, nei) => {
          const r = indexedDB.open('lende-maps', 3)
          r.onsuccess = () => ok(r.result)
          r.onerror = () => nei(r.error)
        })
        const AsyncFn = Object.getPrototypeOf(async () => {}).constructor
        const res = await new AsyncFn('d', 'id', 'a', kode)(d, id, a)
        d.close()
        return res
      }, [ID, fn, arg])
      const seed = () => evalMedTak(page, async (id) => {
        const svg = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`)
          .then((r) => r.text())
        const vb = (svg.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 2000 2000').split(/\s+/).map(Number)
        const cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2
        const sti = {
          id: 'sroyk', navn: 'Røykstien', opprettet: Date.now(), type: 'sti',
          coordinates: [[cx - 300, cy], [cx, cy - 200], [cx + 300, cy]], lengthM: 721,
          stigningM: 40, fallM: 30, gangtidMin: 14, synlig: true,
          oppskrift: { start: { svgX: cx - 300, svgY: cy }, maal: { svgX: cx + 300, svgY: cy }, via: [] },
        }
        const post = {
          id, navn: 'Stier-sjekken', svg, opprettet: Date.now(),
          bbox: { south: 59.79, north: 59.84, west: 10.37, east: 10.46 },
          equidistanceM: 20, isAuto: false, partial: false, tracks: [], stier: [sti],
          annotations: [{ id: 'aroyk', type: 'point', isomCode: '999', x: cx, y: cy + 150, label: 'Røykmerket', opprettet: Date.now() }],
        }
        const d = await new Promise((ok, nei) => {
          const r = indexedDB.open('lende-maps', 3)
          r.onsuccess = () => ok(r.result)
          r.onerror = () => nei(r.error)
        })
        await new Promise((ok, nei) => {
          const t = d.transaction(['maps', 'meta'], 'readwrite')
          t.objectStore('maps').put(post)
          const { svg: _s, annotations: _a, tracks: _t, stier: _st, ...lett } = post
          t.objectStore('meta').put({ ...lett, hasDem: false, sizeBytes: svg.length, antallStier: 1, antallStedsmerker: 1 })
          t.oncomplete = ok
          t.onerror = () => nei(t.error)
        })
        d.close()
      }, ID)
      const radTekst = () => page.evaluate(() =>
        document.querySelector('[data-lagrede-stier]')?.innerText ?? null)

      try {
        await seed()
        await page.goto(`${BASE}/kart/${ID}`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(page)
        await page.waitForFunction(() =>
          !!document.querySelector('#lagrede-stier-layer [data-sti-id="sroyk"] path'),
        null, { timeout: 10_000 }).catch(() => {
          throw new Error('den lagrede stien er ikke tegnet på kartet')
        })

        await klikkSnarvei(page, 'stier')
        await page.waitForTimeout(500)
        if (!/Røykstien/.test(await radTekst() ?? '')) throw new Error('«Lagret» viser ikke den lagrede stien')
        const opptak = await page.evaluate(() =>
          [...document.querySelectorAll('button')].some((b) => b.offsetParent && /^Stopp opptak$/.test(b.innerText.trim())))
        if (opptak) throw new Error('«Lagret»-snarveien startet et GPS-opptak')

        await page.locator('[data-lagrede-stier] button[aria-label^="Følg «Røykstien»"]').click()
        await page.waitForTimeout(600)
        const pille = await page.evaluate(() =>
          [...document.querySelectorAll('button')].some((b) => b.offsetParent && /Røykstien/.test(b.innerText)))
        if (!pille) throw new Error('følge-pillen bærer ikke stiens navn')
        // Dokka står ikke mens en rute følges — avslutt før arket åpnes igjen.
        await page.locator('button:visible', { hasText: 'Røykstien' }).first().click()
        await page.locator('button[aria-label="Avslutt rute"]:visible').click()
        await page.waitForTimeout(400)

        // «Ta med i fila»: stien er med som standard, i fila og i GPX.
        await åpneDrawer(page)
        await velgValg(page, 'eksport')
        await page.waitForTimeout(300)
        const taMed = await page.evaluate(() => document.querySelector('[data-ta-med]')?.innerText ?? '')
        if (!/Lagrede stier/.test(taMed)) throw new Error('«Ta med i fila» viser ikke de lagrede stiene')
        const lesNed = async (tekst) => {
          const last = page.waitForEvent('download', { timeout: 20_000 })
          await klikkTekst(page, tekst)
          const fil = await last
          const p = await fil.path()
          return p ? readFileSync(p, 'utf8') : ''
        }
        const svgFil = await lesNed(/Lagre \.svg/)
        if (!/id="eksport-merker"/.test(svgFil)) throw new Error('SVG-eksporten mangler den lagrede stien')
        if (!/data-sti-forklaring/.test(svgFil)) throw new Error('SVG-eksporten mangler tegnforklaringen')
        if (/id="lagrede-stier-layer"/.test(svgFil)) throw new Error('skjerm-laget for stier ble med i fila')
        await page.waitForFunction(() => ![...document.querySelectorAll('button')].some((b) => /Lagrer …/.test(b.innerText)),
          null, { timeout: 10_000 })
        const gpx = await lesNed(/Lagre \.gpx/)
        if (!/<trk>[\s\S]*Røykstien/.test(gpx)) throw new Error('GPX-en mangler stien som <trk>')
        await lukkDrawer(page)

        await klikkSnarvei(page, 'stier')
        await page.waitForTimeout(500)
        await page.locator('[data-lagrede-stier] button[aria-label^="Flere valg for «Røykstien»"]').click()
        await klikkTekst(page, /^Slett$/)
        await page.waitForTimeout(400)
        if (/Røykstien/.test(await radTekst() ?? '')) throw new Error('stien står igjen etter sletting')
        await page.locator('[data-handlings-toast] button', { hasText: 'Angre' }).click()
        await page.waitForTimeout(500)
        if (!/Røykstien/.test(await radTekst() ?? '')) throw new Error('Angre fikk ikke stien tilbake')
        const lagret = await db("const t = d.transaction('maps'); return await new Promise((ok) => { const r = t.objectStore('maps').get(id); r.onsuccess = () => ok(r.result?.stier?.length ?? -1) })")
        if (lagret !== 1) throw new Error(`IndexedDB har ${lagret} stier etter angre, ventet 1`)

        const steder = () => page.evaluate(() => document.querySelector('[data-lagrede-steder]')?.innerText ?? null)
        await page.locator('[data-lagret-fane="steder"]').click()
        await page.waitForTimeout(300)
        if (!/Røykmerket/.test(await steder() ?? '')) throw new Error('Steder-fana viser ikke stedsmerket')
        await page.locator('[data-lagrede-steder] button[aria-label^="Flere valg for «Røykmerket»"]').click()
        await klikkTekst(page, /^Slett$/)
        await page.waitForTimeout(400)
        if (/Røykmerket/.test(await steder() ?? '')) throw new Error('stedsmerket står igjen etter sletting')
        await page.locator('[data-handlings-toast] button', { hasText: 'Angre' }).click()
        await page.waitForTimeout(500)
        if (!/Røykmerket/.test(await steder() ?? '')) throw new Error('Angre fikk ikke stedsmerket tilbake')
        await page.locator('[data-lagret-fane="stjerner"]').click()
        await page.waitForTimeout(300)
        const stjerner = await page.evaluate(() => document.querySelector('#lagret-panel-stjerner')?.innerText ?? '')
        if (!/stjernemerkede|Kulturminne/i.test(stjerner)) throw new Error('Stjerner-fana viser verken liste eller tom-tekst')
        await lukkFunksjonsSkuff(page, 'Lagret')

        // Et trykk på merket eller stien i kartet åpner Lagret med raden i fokus.
        const fokusert = (liste, id) => page.evaluate(([l, i]) =>
          !!document.querySelector(`[${l}] [data-rad-id="${i}"].ring-2`), [liste, id])
        const pinne = await page.evaluate(() => {
          const r = document.querySelector('svg.isom-map > #annotation-layer [data-annot-id="aroyk"]')?.getBoundingClientRect()
          return r ? [r.left + r.width / 2, r.top + r.height / 2] : null
        })
        if (!pinne) throw new Error('stedsmerket er ikke tegnet i kartet')
        await page.mouse.click(pinne[0], pinne[1])
        await page.waitForTimeout(600)
        if (!await fokusert('data-lagrede-steder', 'aroyk')) throw new Error('trykk på stedsmerket åpnet ikke Lagret med raden i fokus')
        await lukkFunksjonsSkuff(page, 'Lagret')
        const midt = await page.evaluate(() => {
          const p = document.querySelector('#lagrede-stier-layer [data-sti-id="sroyk"] path')
          if (!p) return null
          const q = p.getPointAtLength(p.getTotalLength() * 0.25)
          const m = p.getScreenCTM()
          return [m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]
        })
        if (!midt) throw new Error('stien er ikke tegnet etter angre')
        await page.mouse.click(midt[0], midt[1])
        await page.waitForTimeout(600)
        if (!await fokusert('data-lagrede-stier', 'sroyk')) throw new Error('trykk på stien åpnet ikke Lagret med raden i fokus')

        await page.locator('[data-stier-alle]').click()
        await page.waitForTimeout(400)
        if (await page.evaluate(() => !!document.querySelector('#lagrede-stier-layer [data-sti-id]'))) {
          throw new Error('«Skjul alle» lot stien stå på kartet')
        }
        const synlig = await db("const t = d.transaction('maps'); return await new Promise((ok) => { const r = t.objectStore('maps').get(id); r.onsuccess = () => ok(r.result?.stier?.[0]?.synlig) })")
        if (synlig !== false) throw new Error('skjulingen ble ikke lagret i kartet')
        await page.locator('[data-stier-alle]').click()
        await page.waitForTimeout(400)
        if (!await page.evaluate(() => !!document.querySelector('#lagrede-stier-layer [data-sti-id]'))) {
          throw new Error('«Vis alle» fikk ikke stien tilbake')
        }
        await lukkFunksjonsSkuff(page, 'Lagret')
        return 'stier og steder listet, fulgt, eksportert, slettet og angret; trykk i kartet fokuserer raden; skjul/vis alle lagres'
      } finally {
        await db("await new Promise((ok) => { const t = d.transaction(['maps', 'meta'], 'readwrite'); t.objectStore('maps').delete(id); t.objectStore('meta').delete(id); t.oncomplete = ok; t.onerror = ok })").catch(() => {})
        await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
      }
    },
  },
  {
    navn: 'eksport bygger SVG-markup, tema-bytte maler om',
    domene: 'useKartEksport+useTemaBytte',
    async kjør(page) {
      await åpneDrawer(page)
      // Eksport: «Lagre .svg» laster ned en fil. Vi fanger nedlastingen i stedet
      // for å skrive den til disk — det som skal bevises er at markupen bygges.
      await velgValg(page, 'eksport')
      const last = page.waitForEvent('download', { timeout: 20_000 })
      await klikkTekst(page, /Lagre \.svg/)
      const fil = await last
      // Sjekk INNHOLDET, ikke filnavnet: navnet kommer fra en blob-URL og
      // rapporteres som «download» i headless Chromium (tittelen har «å» og
      // «·»). Innholdet er dessuten det som faktisk beviser at markupen ble
      // bygget — med tema bakt inn og naboflisene løftet ut.
      const sti = await fil.path()
      const tekst = sti ? readFileSync(sti, 'utf8') : ''   // hele fila: data-iso kan ligge langt inn
      if (!/<svg[\s>]/.test(tekst)) throw new Error('nedlastet fil er ikke SVG')
      if (!/data-iso=/.test(tekst)) throw new Error('SVG-en mangler ISOM-lag — tom eksport?')
      if (/\sdata-nabo[=\s>]/.test(tekst)) throw new Error('naboflisene ble med i eksporten')
      const navn = fil.suggestedFilename()
      // TEMA-BYTTET GÅR VIA «NATT»-SNARVEIEN (v7.8.12). Stemning-fana er borte,
      // og snarveien er nå den ENESTE veien til et mørkt kart fra grensesnittet
      // — altså den stien som faktisk må virke.
      await lukkDrawer(page)
      // Tema-variablene settes på [data-map-inner] (mapInnerRef). Lys tema setter
      // INGEN vars — det er default — så «tomt → farge» er det forventede
      // utfallet ved bytte til et mørkt tema, ikke et tegn på at noe mangler.
      const les = () => page.evaluate(() => {
        const el = document.querySelector('[data-map-inner]')
        if (!el) throw new Error('fant ikke [data-map-inner]')
        return getComputedStyle(el).getPropertyValue('--bg').trim()
      })
      const før = await les()
      await klikkSnarvei(page, 'natt')
      await page.waitForTimeout(900)
      const etter = await les()
      if (før === etter) throw new Error(`«Natt» endret ikke --bg ("${før}")`)
      if (!etter) throw new Error('«Natt» satte ingen --bg')
      // NØYTRAL TILSTAND: samme snarvei tilbake, og raden legges sammen.
      await klikkSnarvei(page, 'natt')
      await page.waitForTimeout(700)
      await lukkSnarveiRad(page)
      return `${(tekst.length / 1024).toFixed(0)} kB SVG (${navn}), «Natt»: --bg "${før}" → "${etter}"`
    },
  },
  {
    navn: 'offline-fil pakkes og lastes ned',
    domene: 'useKartPakke',
    async kjør(page) {
      // Datakildene (Kulturminnesøk, Geonorge-WFS, NVE) blokkeres med vilje:
      // sjekken skal bevise at VÅR pakking virker og degraderer pent, ikke at
      // tre eksterne tjenester svarer i dag. Uten blokkeringen kan detalj-
      // hentingen bruke et minutt på et kart med mange kulturminner.
      const blokker = /^https?:\/\/(?!localhost|127\.0\.0\.1)/
      await page.route(blokker, (r) => r.abort())
      try {
        await åpneDrawer(page)
        await velgValg(page, 'eksport')
        const last = page.waitForEvent('download', { timeout: 60_000 })
        await klikkTekst(page, /Del som offline-fil/)
        const fil = await last
        const sti = await fil.path()
        if (!sti) throw new Error('ingen fil på disk fra nedlastingen')
        const rå = readFileSync(sti)
        if (rå[0] !== 0x1f || rå[1] !== 0x8b) throw new Error('pakka er ikke gzip')
        const pakke = JSON.parse(gunzipSync(rå).toString('utf8'))
        if (pakke.format !== 'lende-kart') throw new Error(`feil format: ${pakke.format}`)
        if (!pakke.kart?.svg?.includes('data-meta')) throw new Error('pakka mangler kart-SVG med data-meta')
        if (!Array.isArray(pakke.cache)) throw new Error('pakka mangler cache-lista')
        await lukkDrawer(page)      // nøytral tilstand for neste sjekk
        return `${(rå.length / 1024).toFixed(0)} kB pakke, ${(pakke.kart.svg.length / 1024).toFixed(0)} kB SVG`
      } finally {
        await page.unroute(blokker)
      }
    },
  },
  {
    // TALLET PER LAG (v7.8.35), OG SJEKKEN MÅ MÅLE TRE TING.
    //
    // Fana var førti brytere uten tall, så «laget er tomt her» og «bryteren
    // virker ikke» så identiske ut. Tallet kommer fra BYGGEREN og ligger i
    // arkets `data-meta` (`meta.lagTellinger`) — ikke fra en telling av
    // elementer i SVG-en, som ville vært feil i to retninger samtidig
    // (geometri buckets, linjer tegnes to ganger). Se `lib/lagTelling.js`.
    //
    // 1. ÅTTE LAG SKAL IKKE HA TALL I DET HELE TATT (`UTEN_TELLING`). Sti,
    //    høydekurver og navn er på hvert ark i tusener, så tallet svarer ikke
    //    på noe; veinummer, GPS-spor og de tre stedsnavn-nivåene er
    //    tekst-overlegg man slår på for uttrykket. Dette er den halvdelen en
    //    enhetstest IKKE kan se: `UTEN_TELLING` er testet, men at MALEN
    //    faktisk lar merket være er bare å måle på skjermen.
    // 2. RESTEN SKAL HA ET TALL, og merket skal ha en setning for skjermleser
    //    og mus — tegnet alene («parentes åttifire parentes») sier ikke hva
    //    tallet gjelder.
    // 3. TALLET SKAL VÆRE ARKETS — lest av ARKFILA, ikke av DOM-en (se
    //    kommentaren i `evaluate`: `data-meta` står ikke på den monterte
    //    SVG-en). Sjekken brancher på om arket har feltet, og det er ikke
    //    slapphet — det er de to ekte tilstandene:
    //      • EKTE KART (alltid i CI, siden src/lib står på MAA_HA_EKTEKART):
    //        feltet finnes, flere lag må være > 0, og et merke må stemme
    //        EKSAKT med meta.
    //      • SPORET DEMO-KART, bygget før tellingen fantes: ingen felt, alle
    //        tall-lag viser «(–)», og fana forklarer tegnet. Det er
    //        fallbacken brukere med gamle kart i IndexedDB møter.
    //
    // «(0)» og «(–)» er to ULIKE svar — sett etter og fant ingenting, mot
    // ingen har sett etter — og at de ikke kollapser til ett tegn er hele
    // lærdommen fra kulturminne-laget i v4.8.6.
    navn: 'lagene i Detaljer viser antall, unntatt de åtte som ikke skal',
    domene: 'DrawerLayersTab + lib/lagTelling + mapBuilder (meta.lagTellinger)',
    async kjør(page) {
      // Eierens liste, skrevet ut her framfor importert: sjekken skal si fra
      // om `UTEN_TELLING` endres UTEN at noen mente det, og en import ville
      // fulgt endringen lydløst.
      const UTEN_TALL = ['Sti', 'Høydekurver', 'Navn', 'Veinummer', 'GPS-spor',
        'By / tettsted', 'Landsby / bydel', 'Grend / gård']
      // Lagene som mates av forelderen og ikke av arket (live-hentinger).
      const LIVE = /Kultur|arkeolog|Vannmåle/i

      await åpneDrawer(page)
      await velgValg(page, 'lag')
      await page.waitForTimeout(400)

      const f = await page.evaluate(async () => {
        const panel = document.querySelector('#drawer-panel-lag')
        if (!panel) return { mangler: 'Detaljer-panelet' }
        // TELLINGENE LESES AV FILA OG IKKE AV DOM-EN, og det er en MÅLT
        // rettelse: `data-meta` finnes IKKE på den monterte `svg.isom-map`.
        // MapView beholder bare render-attributtene (viewBox, class, width,
        // height, preserveAspectRatio, style) — meta leses én gang under
        // lasting og lever videre som et JS-objekt. Første utgave av denne
        // sjekken spurte DOM-en, fikk null på BEGGE kart, og var derfor grønn
        // lokalt av en ren tilfeldighet: det sporede demo-kartet mangler
        // tellingene, så «ingen tellinger» var riktig svar der. På det ekte
        // arket var det galt, og CI fanget det.
        //
        // Fila er dessuten den rette kilden her: `/kart/vardasen` LASTER
        // nettopp den, og i en ektekart-kjøring er `dist/maps/vardasen.svg`
        // byttet ut med det ferske arket.
        let tellinger = null
        try {
          const rot = `${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`
          const tekst = await fetch(rot).then((r) => r.text())
          const doc = new DOMParser().parseFromString(tekst, 'image/svg+xml')
          const raa = doc.documentElement.getAttribute('data-meta')
          tellinger = raa ? (JSON.parse(raa).lagTellinger ?? null) : null
        } catch { /* uleselig meta — behandles som «ingen tellinger» */ }
        // Merkene leses av KNAPPENE, så et merke uten knapp (eller omvendt)
        // faller ut av seg selv.
        const merker = []
        for (const b of panel.querySelectorAll('button[aria-pressed]:not([data-uten-telling])')) {
          const m = b.querySelector('span[aria-hidden="true"]')
          const sr = b.querySelector('span.sr-only')
          merker.push({
            etikett: b.querySelector('[data-lagnavn]')?.textContent.replace(/­/g, '').trim() ?? '',
            tekst: m ? m.textContent.trim() : null,
            tittel: m ? (m.getAttribute('title') ?? '') : '',
            srTekst: sr ? sr.textContent.trim() : null,
          })
        }
        return {
          tellinger,
          merker,
          forklaring: /antall kartobjekter/.test(panel.innerText),
          forklarerStrek: /ble bygget\s+før tellingen fantes/
            .test(panel.innerText.replace(/\s+/g, ' ')),
        }
      })
      if (f.mangler) throw new Error(`fant ikke ${f.mangler}`)
      if (!f.merker.length) throw new Error('fant ingen lag-knapper i Detaljer-fana')
      const finn = (etikett) => f.merker.find((m) => m.etikett === etikett)

      // ── 1. De åtte skal være TOMME for merke ────────────────────────────
      for (const etikett of UTEN_TALL) {
        const m = finn(etikett)
        if (!m) throw new Error(`fant ingen lag-knapp «${etikett}» — er etiketten endret?`)
        if (m.tekst !== null) {
          throw new Error(`«${etikett}» viser «${m.tekst}», men skal ikke ha noe tall `
            + '(UTEN_TELLING i lib/lagTelling.js)')
        }
      }

      // ── 2. Resten skal HA et merke, med setning ─────────────────────────
      const skalHa = f.merker.filter((m) => !UTEN_TALL.includes(m.etikett))
      const uten = skalHa.filter((m) => !m.tekst)
      if (uten.length) {
        throw new Error(`${uten.length} lag-knapp(er) mangler tallet, bl.a. `
          + `«${uten.slice(0, 3).map((m) => m.etikett).join('», «')}»`)
      }
      const utenSr = skalHa.filter((m) => !m.srTekst || !m.tittel)
      if (utenSr.length) {
        throw new Error(`${utenSr.length} merke(r) mangler setningen for skjermleser/mus, `
          + `bl.a. «${utenSr[0].etikett}»`)
      }
      if (!f.forklaring) throw new Error('fana forklarer ikke hva tallet er')

      // ── 3. Tallet skal være arkets ──────────────────────────────────────
      if (f.tellinger) {
        // EKTE KART. Et 4 km Asker-ark har innhold i flere lag; å kreve ETT
        // navngitt lag > 0 er en geografi-påstand, mens «flere enn to» er en
        // påstand om at tellingen virker.
        const positive = Object.entries(f.tellinger).filter(([, n]) => n > 0)
        if (positive.length < 3) {
          throw new Error(`bare ${positive.length} lag teller over null på et ekte ark — `
            + 'tellingen fanger nesten ingenting')
        }
        // Ett merke måles EKSAKT mot meta: det er den ene tråden fra byggeren
        // til skjermen, og den kan ikke verifiseres av en enhetstest.
        const målt = skalHa.find((m) => !LIVE.test(m.etikett) && /^\(\d+\)$/.test(m.tekst))
        if (!målt) throw new Error('fant ingen ark-basert merke med et tall å måle mot meta')
        const svar = Object.entries(f.tellinger)
          .filter(([, n]) => `(${n})` === målt.tekst)
        if (!svar.length) {
          throw new Error(`«${målt.etikett}» viser ${målt.tekst}, men ingen lag i meta `
            + 'har det tallet — merket leser ikke meta')
        }
        if (skalHa.some((m) => m.tekst === '(–)' && !LIVE.test(m.etikett))) {
          throw new Error('et lag som ligger i arket viser «(–)» selv om arket har tellinger')
        }
        await lukkDrawer(page)
        return `${UTEN_TALL.length} lag uten tall, ${skalHa.length} med, `
          + `${positive.length} over null, «${målt.etikett}» ${målt.tekst} = meta`
      }

      // SPORET DEMO-KART: bygget før tellingen fantes.
      if (!f.forklarerStrek) {
        throw new Error('arket mangler tellinger, men fana forklarer ikke «(–)»')
      }
      const strek = skalHa.filter((m) => m.tekst === '(–)')
      if (!strek.length) {
        throw new Error('arket har ingen tellinger, men ingen lag viser «(–)» — '
          + 'blir «vet ikke» vist som «tomt»?')
      }
      await lukkDrawer(page)
      return `${UTEN_TALL.length} lag uten tall, ${skalHa.length} med, `
        + `${strek.length} på «(–)» (ark bygget før tellingen)`
    },
  },
  {
    navn: 'Format-fana er kvitt flis-tallet, og bredden topper på 16 km',
    domene: 'DrawerAboutTab',
    // TO TALL SOM BLE ENDRET SAMMEN (v7.8.15), og som begge er lette å miste.
    //
    // «Maks kartfliser» sto som en ren OPPLYSNING i fana — et tall man verken
    // kunne endre eller gjøre noe med, med en undertekst om at «blir det flere,
    // kappes de som ligger lengst fra der du er». Med taket nede på ni, og
    // lende-pilene skjult når arket er fullt, beskriver den setningen en
    // oppførsel man ikke møter lenger. Linja er ute; tallet står i Utvikler-fana,
    // der det er diagnostikk.
    //
    // Bredde-slideren toppet på 20 km. Sjekken leser `max` fra selve inputen og
    // ikke fra en tekst: grensa bor i `BREDDE_MAKS_KM`, og det er attributtet som
    // avgjør hvor langt fingeren kommer.
    //
    // Demokartet duger til begge — verken fana eller slideren kjenner innholdet.
    async kjør(page) {
      await åpneDrawer(page)
      await velgValg(page, 'om')
      await page.waitForTimeout(500)
      const f = await page.evaluate(() => {
        const panel = document.querySelector('#drawer-panel-om')
        if (!panel) return null
        const slider = [...panel.querySelectorAll('input[type="range"]')]
          .find((i) => Number(i.max) > 2 && Number(i.max) <= 40)
        return {
          nevnerFliser: /kartfliser/i.test(panel.innerText),
          byggOm: /Bygg om dette/i.test(panel.innerText),
          maks: slider ? Number(slider.max) : null,
          min: slider ? Number(slider.min) : null,
        }
      })
      if (!f) throw new Error('fant ikke Format-panelet')
      if (f.byggOm) throw new Error('«Bygg om dette området» står igjen')
      if (f.nevnerFliser) throw new Error('Format-fana nevner fortsatt kartfliser')
      if (f.maks == null) throw new Error('fant ingen bredde-slider i Format-fana')
      if (f.maks !== 16) throw new Error(`bredde-slideren topper på ${f.maks} km, ikke 16`)
      await lukkDrawer(page)
      return `ingen flis-linje, slider ${f.min}–${f.maks} km`
    },
  },
  {
    navn: 'søke-overlayet holder seg innenfor skjermen ved 200 % tekst',
    domene: 'MapSearchOverlay',
    // SØKETAKET MÅLES FRA `--ovl-top` (v7.8.14), og dette er sjekken som ser
    // det. Overlayet HENGER i den sloten, som vokser med tekststørrelsen
    // (`2.5rem * var(--ui-skala) + 1.5rem + safe-top`) — mens taket sto på
    // `100dvh - 6rem - safe-top`, altså en konstant. Marginen krympet derfor
    // med hvert hakk: 2rem ved 100 %, 0,75rem ved 150 %, og ved 200 % lå
    // underkanten UNDER skjermen, så siste trefferad var utenfor.
    //
    // MÅLT PÅ `maxHeight` OG IKKE PÅ DEN FAKTISKE HØYDEN, og det er poenget:
    // med få treff er boksen kortere enn taket sitt, og en måling av
    // `getBoundingClientRect().bottom` ville stått grønn uten å si noe om
    // taket i det hele tatt. Det er taket som brekker, ikke innholdet.
    //
    // Demokartet duger: taket er ren CSS og kjenner verken treff eller lag.
    async kjør(page) {
      await lukkDrawer(page)
      const mål = async () => {
        await klikkTekst(page, /^Søk i kart$/)
        await page.waitForTimeout(500)
        const r = await page.evaluate(() => {
          const boks = document.querySelector('#mapsearch-results')?.closest('.absolute')
          if (!boks) return null
          const topp = boks.getBoundingClientRect().top
          const maks = parseFloat(getComputedStyle(boks).maxHeight)
          if (!Number.isFinite(maks)) return null
          return { topp: Math.round(topp), maks: Math.round(maks), vh: innerHeight }
        })
        await page.keyboard.press('Escape')
        await page.waitForTimeout(300)
        return r
      }
      const ut = []
      for (const skala of [1, 2]) {
        await page.evaluate((v) => { localStorage.setItem('lende-ui-text-scale', String(v)) }, skala)
        await page.reload({ waitUntil: 'domcontentloaded' })
        await page.waitForTimeout(1500)
        await lukkDrawer(page)
        const m = await mål()
        if (!m) throw new Error(`fant ikke søke-overlayet ved ${skala * 100} % tekst`)
        const stikkerUt = m.topp + m.maks - m.vh
        if (stikkerUt > 0) {
          throw new Error(`ved ${skala * 100} % tekst rekker taket ${stikkerUt} px under skjermkanten `
            + `(topp ${m.topp} + maks ${m.maks} > ${m.vh})`)
        }
        ut.push(`${skala * 100} %: ${-stikkerUt} px klaring`)
      }
      // NØYTRAL TILSTAND: skalaen er global og persistert, så en sjekk som lar
      // den stå på 200 % måler neste sjekk på en helt annen layout.
      await page.evaluate(() => { localStorage.setItem('lende-ui-text-scale', '1') })
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(1500)
      return ut.join(', ')
    },
  },
  {
    navn: 'søk highlighter et treff og panorerer dit',
    domene: 'useKartSok',
    // Demo-kartet har sju navn; et ekte kart har ~200. Vi trenger et navn å
    // søke opp, så sjekken krever ekte kart.
    krever: 'ektekart',
    async kjør(page) {
      await lukkDrawer(page)
      // Finn et navn som faktisk står i kartet, og søk på de fire første
      // bokstavene — da er sjekken uavhengig av hvilke stedsnavn Vardåsen har.
      const navn = await page.evaluate(async () => {
        // Kartflata har bare utsnittet i DOM-en, så navnene leses av arkfila.
        const fil = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`).then((r) => r.text())
        const tekster = new DOMParser().parseFromString(fil, 'image/svg+xml').querySelectorAll('text')
        const t = [...tekster]
          .map((e) => (e.textContent || '').trim())
          .filter((s) => /^[A-Za-zÆØÅæøå][A-Za-zÆØÅæøå\s-]{4,}$/.test(s))
        return t[0] || ''
      })
      if (!navn) throw new Error('fant ingen stedsnavn i kartet å søke på')
      const før = await page.evaluate(() =>
        document.querySelector('[data-map-inner]')?.style.transform || '')
      await klikkTekst(page, /^Søk i kart$/)
      await page.waitForTimeout(500)
      await page.locator('input[type="search"], input[type="text"]').first()
        .fill(navn.slice(0, 4))
      await page.waitForTimeout(900)
      // Radene skal si HVOR LANGT UNNA treffet er, aldri hvilken flis det ligger
      // i (v6.5.81). Merkelappen «i naboflis» sto på hver rad i et utbygd ark og
      // forklarte appens indre oppdeling; avstanden betyr det samme enten kartet
      // er én flis eller trettiseks. Måles her fordi den avhenger av at
      // visibleCenterSvg faktisk svarer når søket åpnes — ingen enhetstest ser det.
      const rader = await page.evaluate(() =>
        [...document.querySelectorAll('#mapsearch-results [role="option"]')]
          .map((e) => e.innerText.trim()))
      if (!rader.length) throw new Error(`ingen trefferader for «${navn.slice(0, 4)}»`)
      const flisord = rader.find((t) => /naboflis|kartflis/i.test(t))
      if (flisord) throw new Error(`trefflista nevner fliser: «${flisord}»`)
      // Radene leses med innerText, som respekterer text-transform: uppercase —
      // «930 m» kommer ut som «930 M». Derfor i-flagget.
      const medAvstand = rader.filter((t) => /·\s*\d+([,.]\d+)?\s*(m|km)\b/i.test(t)).length
      if (!medAvstand) throw new Error(`ingen avstand på radene: «${rader[0]}»`)
      // Første treff i kart-lista (ikke «Andre steder» — det bygger nytt kart).
      const traff = await page.evaluate(() => {
        const b = [...document.querySelectorAll('button, [role="option"]')]
          .filter((e) => e.offsetParent && /^[A-Za-zÆØÅæøå]/.test(e.innerText.trim()))
        const t = b.find((e) => !/Andre steder|Lag kart|Søk/i.test(e.innerText))
        if (!t) return ''
        t.click(); return t.innerText.trim().split('\n')[0]
      })
      if (!traff) throw new Error(`ingen treff-knapp for «${navn.slice(0, 4)}»`)
      await page.waitForTimeout(1600)     // pan + panToSettled-vinduet
      const ring = await page.evaluate(() =>
        document.querySelectorAll('svg.isom-map #search-highlight-layer *').length)
      const etter = await page.evaluate(() =>
        document.querySelector('[data-map-inner]')?.style.transform || '')
      if (!ring) throw new Error('ingen highlight-ring etter valgt treff')
      if (før === etter) throw new Error('kartet panorerte ikke til treffet')
      // Nøytral tilstand: highlight-chippen ERSTATTER fane-raden mens den står,
      // så neste sjekk finner ikke 3D-knappen. Fjern markeringen.
      await page.keyboard.press('Escape')
      await page.waitForTimeout(300)
      await klikkTekst(page, /^Fjern markering$/)
      await page.waitForTimeout(400)
      return `«${traff}» → ${ring} ring-noder, transform endret, `
        + `${medAvstand}/${rader.length} rader med avstand, ingen flis-ord`
    },
  },
  {
    navn: 'plassholder klippes med ellipse og blir full ved fokus',
    domene: 'style.css',
    async kjør(page) {
      await lukkDrawer(page)
      await klikkTekst(page, /^Søk i kart$/)
      await page.waitForTimeout(500)
      const felt = page.locator('input[type="search"], input[type="text"]').first()
      await felt.focus()
      await page.waitForTimeout(150)
      const m = await evalMedTak(page, () => {
        const el = document.querySelector('input[type="search"], input[type="text"]')
        if (!el) return null
        const inn = getComputedStyle(el)
        const ph = getComputedStyle(el, '::placeholder')
        const les = (c) => (c.match(/[\d.]+/g) || []).map(Number)
        return {
          klipp: inn.textOverflow,
          tekst: les(inn.color),
          plass: les(ph.color),
          op: parseFloat(ph.opacity),
        }
      })
      // Nøytral tilstand: søkeoverlegget dekker fane-raden, så neste sjekk
      // finner ikke 3D-knappen. Escape alene lukker det ikke når feltet har
      // fokus — trykk lukkeknappen, og verifiser at den er borte.
      await page.locator('button[aria-label="Lukk søk"]').first().click()
      await page.waitForTimeout(400)
      const åpent = await page.locator('button[aria-label="Lukk søk"]').count()
      if (åpent) throw new Error('søkeoverlegget ble stående åpent')
      if (!m) throw new Error('fant ikke søkefeltet')
      // 1. Ellipsen må ligge på selve inputen — en regel på ::placeholder gir
      //    hard klipping (målt i Chromium, v6.5.32).
      if (m.klipp !== 'ellipsis')
        throw new Error(`text-overflow på inputen er «${m.klipp}», ikke ellipsis`)
      // 2. Ved fokus skal plassholderen ha inputens EGEN tekstfarge i full
      //    styrke — «full hvit» på mørk flate, full blekk på lys. Sammenlikn
      //    kanalene, ikke strengen: currentColor serialiseres med alfa.
      const likeKanaler = m.tekst.slice(0, 3).every((v, i) => v === m.plass[i])
      const fullAlfa = (m.plass[3] ?? 1) >= 0.99 && m.op >= 0.99
      if (!likeKanaler || !fullAlfa)
        throw new Error(`fokusert plassholder er ${m.plass.join(',')} @${m.op}, `
          + `ikke inputens ${m.tekst.join(',')} i full styrke`)
      return `${m.klipp}, fokus → rgb(${m.plass.slice(0, 3).join(',')}) @${m.op}`
    },
  },
  {
    navn: 'eksport av rotert kart gir vannrette labels',
    domene: 'useKartEksport',
    krever: 'ektekart',
    async kjør(page) {
      // Skjermen counter-roterer labels så de står vannrett mens kartet er
      // rotert, og den counter-rotasjonen må ikke følge med ut — ellers står
      // 179 navn skjevt (rapportert etter PDF-test, rettet i v5.14.0).
      //
      // MEN fila er ikke lenger nødvendigvis rett: eksporten roterer arket til
      // sann nord, og da bærer teksten sin egen counter-rotasjon mot NØYAKTIG
      // den. Invarianten er derfor ikke «rotate(0)» men SUMMEN: tekstens
      // rotasjon pluss arkets skal være null, altså vannrett på papiret.
      await lukkDrawer(page)
      const rotert = await page.evaluate(() => {
        const sl = document.querySelector('input[aria-label*="Roter kartet"]')
        if (!sl) return false
        sl.value = '40'
        sl.dispatchEvent(new Event('input', { bubbles: true }))
        return true
      })
      if (!rotert) throw new Error('fant ingen rotasjons-slider (kjører testen i mobil-viewport?)')
      await page.waitForTimeout(1200)
      // Skjermrotasjonen er sliderens 40° pluss arkets nord-korreksjon, så
      // tallet er ikke rundt. Vi krever bare at det ligger nær −40.
      const skjermFør = await page.evaluate(() => {
        const t = [...document.querySelectorAll('svg.isom-map text[transform]')]
          .map((e) => Number(/rotate\((-?[\d.]+)/.exec(e.getAttribute('transform'))?.[1]))
          .filter((v) => Number.isFinite(v) && Math.abs(v + 40) < 2)
        return t.length
      })
      if (!skjermFør) throw new Error('labels ble ikke counter-rotert på skjermen — rotasjonen slo ikke inn')

      await åpneDrawer(page)
      await velgValg(page, 'eksport')
      const last = page.waitForEvent('download', { timeout: 20_000 })
      await klikkTekst(page, /Lagre \.svg/)
      const sti = await (await last).path()
      const fil = sti ? readFileSync(sti, 'utf8') : ''
      // Fila parses, den regexes ikke: `forHverUpright` hopper med vilje over
      // tekst i <defs> (maler, ikke tegnet tekst) og over tekst i lag som er
      // skrudd AV — de bærer en foreldet rotasjon, men de vises ikke på
      // papiret. En telling som tar dem med måler noe annet enn den påstår.
      const papir = await page.evaluate((txt) => {
        const doc = new DOMParser().parseFromString(txt, 'image/svg+xml')
        const ark = Number(doc.querySelector('[data-sann-nord]')?.getAttribute('data-sann-nord') ?? 0)
        let sett = 0
        const feil = []
        for (const t of doc.querySelectorAll('text')) {
          if (t.closest('defs')) continue
          const lag = t.closest('[data-layer]')
          if (lag && /display:\s*none/.test(lag.getAttribute('style') || '')) continue
          const r = /rotate\((-?[\d.]+)/.exec(t.getAttribute('transform') || '')
          if (!r) continue
          sett++
          if (Math.abs(Number(r[1]) + ark) > 0.05) {
            feil.push(`${r[1]}° i ${lag?.getAttribute('data-layer') || '(uten lag)'}`)
          }
        }
        return { ark, sett, feil }
      }, fil)
      const arkRot = papir.ark
      if (!Number.isFinite(arkRot)) throw new Error('data-sann-nord er ikke et tall')
      if (papir.feil.length) {
        const unike = [...new Set(papir.feil)].slice(0, 6).join(', ')
        throw new Error(`${papir.feil.length} av ${papir.sett} labels står skjevt på papiret `
          + `(ark ${arkRot}°): ${unike}`)
      }
      if (!papir.sett) throw new Error('fant ingen roterte labels i fila — målte den noe?')

      // Eksporten skal IKKE røre brukerens visning (v5.16.1): kartet står
      // fortsatt rotert, og labelene står fortsatt vannrett PÅ SKJERMEN — det er
      // bare klonen i fila som er nord-opp. Hadde gjenopprettingen glippet,
      // ville navnene stått på skrå i kartet brukeren fortsatt ser på.
      await lukkDrawer(page)
      const rotEtter = await page.evaluate(() => {
        const el = document.querySelector('[data-map-inner]')
        const m = /rotate\((-?[\d.]+)deg\)/.exec(el?.style.transform || '')
        return m ? Math.round(Number(m[1])) : 0
      })
      if (rotEtter === 0) throw new Error('eksporten nullstilte brukerens rotasjon — den skal stå urørt')
      const skjermEtter = await page.evaluate(() => [...document.querySelectorAll('svg.isom-map text[transform]')]
        .map((e) => Number(/rotate\((-?[\d.]+)/.exec(e.getAttribute('transform'))?.[1]))
        .filter((v) => Number.isFinite(v) && Math.abs(v + 40) < 2).length)
      if (!skjermEtter) throw new Error('skjermens labels ble IKKE gjenopprettet etter eksport')
      await page.evaluate(() => {
        const sl = document.querySelector('input[aria-label*="Roter kartet"]')
        sl.value = '0'; sl.dispatchEvent(new Event('input', { bubbles: true }))
      })
      await page.waitForTimeout(600)
      return `${skjermFør} vannrette på skjerm → 0 av ${papir.sett} skjeve i fil `
        + `(ark ${arkRot}°) → ${skjermEtter} urørt (rot ${rotEtter}°)`
    },
  },
  {
    navn: 'sann nord: arket står rotert i hvile, og bryteren styrer fila',
    domene: 'useKartEksport',
    krever: 'ektekart',
    async kjør(page) {
      // Kartnord (UTM-rutenettet) er ikke sann nord, og arket lastes ferdig
      // rotert så nord er nord. To ting måles her:
      //  1. NULL PÅ ROSA ER SANN NORD, ikke null på arket. Sjekken TRYKKER seg
      //     dit framfor å lese av «i hvile»: harnessen laster siden på nytt
      //     etter en rød sjekk, localStorage overlever, og en tidligere sjekk
      //     kan ha lagret en visning som gjenopprettes — da er hvile-tilstanden
      //     ikke den ferske. Skyver vi rosa til 0 SELV, måler vi invarianten
      //     uansett hva som lå lagret.
      //  2. Bryteren i Eksport-fanen styrer FILA. Av gir det rene UTM-arket.
      //     Kolofonen skriver orienteringen begge veier: et ark uten app rundt
      //     seg må si det selv.
      await lukkDrawer(page)
      // Rosas egen skyv bærer gradtallet brukeren leser, så den er entydig —
      // et span-søk ville plukket zoom-avlesningen like gjerne.
      const settRosa = (v) => page.evaluate((deg) => {
        const sl = document.querySelector('input[aria-label="Roter kartet"]')
        if (!sl) return false
        sl.value = String(deg)
        sl.dispatchEvent(new Event('input', { bubbles: true }))
        return true
      }, v)
      const lesRosa = () => page.evaluate(() => {
        const el = document.querySelector('[data-map-inner]')
        const m = /rotate\((-?[\d.]+)deg\)/.exec(el?.style.transform || '')
        const sl = document.querySelector('input[aria-label="Roter kartet"]')
        return { ark: m ? Number(m[1]) : 0, grad: sl ? Number(sl.value) : null }
      })
      if (!(await settRosa(40))) throw new Error('fant ingen rosa-skyv (kjører testen i mobil-viewport?)')
      await page.waitForTimeout(700)
      const skrå = await lesRosa()
      if (skrå.grad !== 40) throw new Error(`rosa leser ${skrå.grad}° etter et skyv til 40`)
      const avvik = skrå.ark - 40
      if (Math.abs(avvik) < 0.05) {
        throw new Error('arket står nøyaktig på rosas 40° — nord-korreksjonen slo ikke inn')
      }
      await settRosa(0)
      await page.waitForTimeout(700)
      const nord = await lesRosa()
      if (nord.grad !== 0) throw new Error(`rosa leser ${nord.grad}° etter et skyv til 0`)
      if (Math.abs(nord.ark) < 0.05) {
        throw new Error('0 på rosa ga 0° på arket — da er rosa kartnord og ikke sann nord')
      }
      if (Math.abs(nord.ark - avvik) > 0.05) {
        throw new Error(`arket står ${nord.ark}° på rosas 0, men korreksjonen målte ${avvik}°`)
      }

      await åpneDrawer(page)
      await velgValg(page, 'eksport')
      const les = async () => {
        const last = page.waitForEvent('download', { timeout: 20_000 })
        await klikkTekst(page, /Lagre \.svg/)
        const sti = await (await last).path()
        return sti ? readFileSync(sti, 'utf8') : ''
      }
      const på = await les()
      if (!/data-sann-nord/.test(på)) throw new Error('bryteren står PÅ, men fila er ikke rotert')
      if (!/Sann nord opp/.test(på)) throw new Error('kolofonen mangler «Sann nord opp»')

      await klikkTekst(page, /Eksporter uten nord-korreksjon/)
      const av = await les()
      if (/data-sann-nord/.test(av)) throw new Error('bryteren står AV, men fila er likevel rotert')
      if (!/Kartnord \(UTM 32N\) opp/.test(av)) throw new Error('kolofonen mangler kartnord-raden')

      // Nøytral tilstand: bryteren tilbake på (den er persistert i localStorage
      // og ville fulgt med inn i neste sjekk), og skuffen lukket.
      await klikkTekst(page, /Eksporter med sann nord opp/)
      await lukkDrawer(page)
      return `rosa 0° → ark ${nord.ark}° (korreksjon ${avvik.toFixed(3)}°) → fil rotert på, rett av`
    },
  },
  {
    // KOMPASSNÅLA FØLGER ARKET, OG DEN STÅR DER I HVILE.
    //
    // Fram til v6.5.66 hadde kartet TO nåler — kompass-FAB-en og zoom-søylas
    // nord-knapp — og denne sjekken målte at de pekte samme vei, fordi den ene
    // hadde fortegnet snudd fra v6.5.48 til v6.5.62. FAB-en bærer nå et
    // rewind-ikon, så det finnes bare én nål igjen, og det er ingen andre
    // avlesning å holde den opp mot. Invarianten som blir igjen er den samme
    // feilen målt direkte: nåla skal dreie MED arket, like mye og samme vei.
    // Et snudd fortegn gir dobbelt utslag med motsatt retning.
    //
    // Sjekken måler i tillegg at knappen står der på et ark i HVILE — fram til
    // v6.5.66 sto den bak `v-if="azimut"` og dukket opp først når kartet var
    // dreid. Ingen enhetstest kan se noe av dette: prosjektet enhetstester
    // ikke Vue-komponenter, og begge tallene er riktige tall som ender i hver
    // sin `transform`. Det er bare å måle på skjermen.
    //
    // EGEN KONTEKST MED `hasTouch`, fordi zoom-søyla er berøringens kontroll:
    // standard-konteksten rapporterer `pointer: fine` og får desktop-søyla i
    // stedet, så sjekken ville hoppet stille over det den finnes for.
    navn: 'kompassnåla nede til høyre står i hvile og følger arket',
    domene: 'KompassKnapp',
    krever: 'ektekart',
    maksMs: 120_000,
    async kjør(page) {
      const ctx = await egenKontekst(page, {
        viewport: { width: 430, height: 900 },
        hasTouch: true,
        isMobile: false,
      })
      const p2 = await ctx.newPage()
      try {
        await p2.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(p2)

        const les = () => p2.evaluate(() => {
          const inner = document.querySelector('[data-map-inner]')
          const mm = /rotate\((-?[\d.]+)deg\)/.exec(inner?.style.transform || '')
          const knapp = document.querySelector('button[aria-label^="Vend kartet mot nord"]')
          const nal = knapp?.querySelector('svg')
          const nm = /rotate\((-?[\d.]+)deg\)/.exec(nal?.style.transform || '')
          return {
            ark: mm ? Number(mm[1]) : 0,
            nal: nal ? (nm ? Number(nm[1]) : 0) : null,
            // Nord er RØDT og sør arver tekstfargen (v6.6.2). Sjekken måtte
            // skjerpes: fram til da leste den bare «finnes det en fylt
            // polygon», og det er sant også for en ensfarget rombe — altså en
            // nål uten retning å lese. Nå kreves BEGGE halvdelene, hver med
            // sin fyllfarge.
            rod: !!nal?.querySelector('polygon[fill="#ef4444"]')
              && !!nal?.querySelector('polygon[fill="currentColor"]'),
            synlig: !!knapp?.getBoundingClientRect().width,
          }
        })

        const hvile = await les()
        if (hvile.nal == null) {
          throw new Error('fant ingen kompassknapp på et ark i hvile — '
            + 'står den bak en port igjen?')
        }
        if (!hvile.synlig) throw new Error('kompassknappen finnes i DOM-en, men har ingen boks')
        if (!hvile.rod) throw new Error('kompassnåla mangler den røde nordspissen eller den hvite sørenden')

        // Kartet dreies med syntetiske TouchEvents, som harnesset sender videre
        // som pekerhendelser; vi slipper fingrene igjen, for her måles
        // hviletilstanden etter gesten.
        const dreid = await p2.evaluate(async () => {
          const inner = document.querySelector('[data-map-inner]')
          const el = inner?.parentElement
          if (!el) return { feil: 'fant ikke kart-wrapperen' }
          const r = el.getBoundingClientRect()
          const cx = r.left + r.width / 2
          const cy = r.top + r.height / 2
          const R = 120
          const finger = (deg, i) => {
            const a = (deg + i * 180) * Math.PI / 180
            return new Touch({
              identifier: i, target: el,
              clientX: cx + R * Math.cos(a), clientY: cy + R * Math.sin(a),
            })
          }
          const send = (type, deg) => {
            const t = deg == null ? [] : [finger(deg, 0), finger(deg, 1)]
            el.dispatchEvent(new TouchEvent(type, {
              bubbles: true, cancelable: true, touches: t, targetTouches: t, changedTouches: t,
            }))
          }
          const frame = () => new Promise((res) => requestAnimationFrame(res))
          send('touchstart', 0)
          for (let d = 6; d <= 60; d += 6) { send('touchmove', d); await frame(); await frame() }
          send('touchend', null)
          return {}
        })
        if (dreid.feil) throw new Error(dreid.feil)
        await p2.waitForTimeout(700)

        const etter = await les()
        const norm = (v) => ((((v % 360) + 540) % 360) - 180)
        const arkDelta = norm(etter.ark - hvile.ark)
        const nalDelta = norm(etter.nal - hvile.nal)
        // Et snudd fortegn er bare utvetydig når dreiningen er stor nok; en
        // gest som ikke slo inn ville ellers vært grønn med to nuller.
        if (Math.abs(arkDelta) < 20) {
          throw new Error(`to-finger-rotasjonen slo ikke inn (arket dreide ${arkDelta.toFixed(1)}°) — `
            + 'uten en dreining måler denne sjekken ingenting')
        }
        const avvik = Math.abs(norm(nalDelta - arkDelta))
        if (avvik > 1) {
          const speilet = Math.abs(norm(nalDelta + arkDelta)) <= 1
          throw new Error(`arket dreide ${arkDelta.toFixed(1)}°, nåla ${nalDelta.toFixed(1)}° `
            + `(${avvik.toFixed(1)}° fra hverandre)`
            + (speilet ? ' — de er speilvendte, altså et snudd fortegn i nåla' : ''))
        }
        return `nål i hvile ${hvile.nal}°, ark dreid ${arkDelta.toFixed(1)}° → nål ${nalDelta.toFixed(1)}°`
      } finally {
        await ctx.close()
      }
    },
  },
  {
    // KOMPASSTRYKKET HAR TO MODUSER (v7.8.34), OG STANDARDEN RØRER IKKE ZOOMEN.
    //
    // Knappen het `onResetAndRefreshGps` og gjorde det navnet sier: den vred
    // arket mot nord OG zoomet ut til dekning OG satte tekstskalaen tilbake.
    // Etiketten sier bare «Vend kartet mot nord», så den som hadde mistet
    // retningen i et nærbilde mistet nærbildet med. Standarden er nå rotasjonen
    // alene; zoom-ut er et valg i Preferanse-fana, og AV som standard.
    //
    // TO TALL FRA SAMME TRANSFORM, og det er hele poenget: rotasjonen SKAL
    // endres og skalaen SKAL stå. En sjekk som bare leste rotasjonen ville vært
    // grønn på den gamle oppførselen. Begge moduser måles, og bryteren settes
    // gjennom sin EGEN nøkkel i localStorage — ikke gjennom fana — fordi det er
    // kartets lesing av flagget som er under måling her; fana har sin egen
    // sjekk under.
    //
    // EGEN KONTEKST MED `hasTouch`: kompassknappen gis bare til berøring, så
    // standard-konteksten ville hoppet stille over sjekken.
    // OG LANG-TRYKK GJØR DET MOTSATTE (v7.8.35). Den andre oppførselen var
    // fire trykk unna — åpne skuffa, finn fana, vipp bryteren, tilbake — så
    // holdet er snarveien til den, uten å endre innstillingen. Sjekken måler
    // BEGGE veier av det motsatte, for en XOR er like lett å skrive feil som
    // riktig, og et snudd fortegn ser ut som «holdet virker ikke».
    //
    // HOLDET MÅ SPILLES MED `page.mouse` OG IKKE `.click()`: knappen er
    // peker-drevet (useLongPress), og et programmatisk klikk gjør ingenting —
    // samme felle FAB-ene har, og den står i CLAUDE.md.
    navn: 'kompasset: trykk vender mot nord, hold gjør det motsatte',
    domene: 'MapView (onResetAndRefreshGps) + KompassKnapp + useKompassNord',
    // INGEN `krever: 'ektekart'`, og det er en bevisst nedgradering: sjekken
    // måler SKALA og ROTASJON i arkets transform, ikke innhold. Det sporede
    // demo-kartet er et ekte 4,9 km ark med data-meta — det er bare tomt for
    // features — så alt her virker på det, og sjekken kjører dermed i HVER
    // kjøring i stedet for bare i de som betaler for Overpass.
    maksMs: 200_000,
    async kjør(page) {
      const ctx = await egenKontekst(page, {
        viewport: { width: 430, height: 900 },
        hasTouch: true,
        isMobile: false,
      })
      const p2 = await ctx.newPage()
      try {
        // Skala OG rotasjon fra den ENE transformen kartet faktisk bærer.
        const les = () => p2.evaluate(() => {
          const el = document.querySelector('[data-map-inner]')
          const m = new DOMMatrixReadOnly(getComputedStyle(el).transform)
          return {
            skala: Math.hypot(m.a, m.b),
            grader: Math.atan2(m.b, m.a) * 180 / Math.PI,
          }
        })
        const norm = (v) => ((((v % 360) + 540) % 360) - 180)
        // To-finger-rotasjon: kartflata lytter med { passive: false }, så en
        // syntetisk TouchEvent er den eneste veien inn. Samme koreografi som
        // nåle-sjekken over.
        const dreiArket = () => p2.evaluate(async () => {
          const inner = document.querySelector('[data-map-inner]')
          const el = inner?.parentElement
          if (!el) return { feil: 'fant ikke kart-wrapperen' }
          const r = el.getBoundingClientRect()
          const cx = r.left + r.width / 2
          const cy = r.top + r.height / 2
          const R = 120
          const finger = (deg, i) => {
            const a = (deg + i * 180) * Math.PI / 180
            return new Touch({
              identifier: i, target: el,
              clientX: cx + R * Math.cos(a), clientY: cy + R * Math.sin(a),
            })
          }
          const send = (type, deg) => {
            const t = deg == null ? [] : [finger(deg, 0), finger(deg, 1)]
            el.dispatchEvent(new TouchEvent(type, {
              bubbles: true, cancelable: true, touches: t, targetTouches: t, changedTouches: t,
            }))
          }
          const frame = () => new Promise((res) => requestAnimationFrame(res))
          send('touchstart', 0)
          for (let d = 6; d <= 60; d += 6) { send('touchmove', d); await frame(); await frame() }
          send('touchend', null)
          return {}
        })

        // ── Runde 1: standarden (ingen nøkkel lagret) ─────────────────────
        await p2.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(p2)
        const lagret = await p2.evaluate(() => localStorage.getItem('lende-kompass-nord-zoom'))
        if (lagret) throw new Error(`zoom-ut sto lagret som «${lagret}» — standarden skal være av`)

        // ROMMET SJEKKEN MÅLER I MÅ LAGES FØRST. Et nylastet ark fyller
        // skjermen, og da er dekningsskalaen omtrent den kartet alt står i:
        // et zoom-ut ville ikke flyttet tallet, og begge moduser hadde sett
        // like ut. Zoomen inn er derfor en forutsetning, ikke pynt.
        await zoomInn(p2, 4)
        await dreiArket()
        await p2.waitForTimeout(700)
        const før = await les()
        if (Math.abs(norm(før.grader)) < 15) {
          throw new Error(`arket dreide bare ${før.grader.toFixed(1)}° — `
            + 'uten en dreining måler sjekken ingenting')
        }

        const knapp = p2.locator('button[aria-label^="Vend kartet mot nord"]')
        if (!(await knapp.count())) throw new Error('fant ingen kompassknapp')
        // Lang-trykk med ekte peker-sekvens. `holdMs` er 600 i useLongPress;
        // 950 ms gir margin uten å være en påstand om runnerens fart.
        const hold = async () => {
          const b = await knapp.boundingBox()
          if (!b) throw new Error('kompassknappen har ingen boks å holde på')
          await p2.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
          await p2.mouse.down()
          await p2.waitForTimeout(950)
          await p2.mouse.up()
          await p2.waitForTimeout(900)
        }
        await knapp.click()
        await p2.waitForTimeout(900)
        const av = await les()
        if (Math.abs(norm(av.grader)) > 1.5) {
          throw new Error(`trykket vendte ikke arket mot nord (står på ${av.grader.toFixed(1)}°)`)
        }
        // Toleransen er relativ: skalaen er et desimaltall som følger arket.
        if (Math.abs(av.skala - før.skala) / før.skala > 0.02) {
          throw new Error(`standarden zoomet kartet (${før.skala.toFixed(3)} → `
            + `${av.skala.toFixed(3)}) — den skal bare rotere`)
        }

        // HOLD MED BRYTEREN AV → det motsatte, altså zoom ut. Vi må inn igjen
        // først: forrige trykk lot zoomen stå, men et hold fra dekningsskalaen
        // har ingenting å zoome ut fra.
        await zoomInn(p2, 4)
        await p2.waitForTimeout(500)
        const førHold = await les()
        await hold()
        const avHold = await les()
        if (!(avHold.skala < førHold.skala * 0.9)) {
          throw new Error(`lang-trykk med bryteren AV zoomet ikke ut `
            + `(${førHold.skala.toFixed(3)} → ${avHold.skala.toFixed(3)}) — `
            + 'gjør holdet det samme som trykket?')
        }
        if (Math.abs(norm(avHold.grader)) > 1.5) {
          throw new Error(`lang-trykk vendte ikke arket mot nord `
            + `(står på ${avHold.grader.toFixed(1)}°)`)
        }

        // ── Runde 2: bryteren PÅ ──────────────────────────────────────────
        await p2.evaluate(() => localStorage.setItem('lende-kompass-nord-zoom', '1'))
        await p2.reload({ waitUntil: 'domcontentloaded', timeout: 60_000 })
        await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(p2)
        await zoomInn(p2, 4)
        await p2.waitForTimeout(500)
        const før2 = await les()
        await p2.locator('button[aria-label^="Vend kartet mot nord"]').click()
        await p2.waitForTimeout(900)
        const på = await les()
        if (Math.abs(norm(på.grader)) > 1.5) {
          throw new Error(`trykket vendte ikke arket mot nord med bryteren på `
            + `(står på ${på.grader.toFixed(1)}°)`)
        }
        if (!(på.skala < før2.skala * 0.9)) {
          throw new Error(`bryteren PÅ zoomet ikke ut (${før2.skala.toFixed(3)} → `
            + `${på.skala.toFixed(3)})`)
        }

        // HOLD MED BRYTEREN PÅ → det motsatte, altså BARE rotasjonen. Dette er
        // retningen et snudd fortegn i XOR-en ville sluppet gjennom: uten den
        // ville «holdet zoomer alltid ut» stått grønt.
        await zoomInn(p2, 4)
        await dreiArket()
        await p2.waitForTimeout(700)
        const førHold2 = await les()
        if (Math.abs(norm(førHold2.grader)) < 15) {
          throw new Error(`arket dreide bare ${førHold2.grader.toFixed(1)}° før holdet — `
            + 'uten en dreining måler denne halvdelen ingenting')
        }
        await hold()
        const påHold = await les()
        if (Math.abs(norm(påHold.grader)) > 1.5) {
          throw new Error(`lang-trykk med bryteren PÅ vendte ikke mot nord `
            + `(står på ${påHold.grader.toFixed(1)}°)`)
        }
        if (Math.abs(påHold.skala - førHold2.skala) / førHold2.skala > 0.02) {
          throw new Error(`lang-trykk med bryteren PÅ zoomet kartet `
            + `(${førHold2.skala.toFixed(3)} → ${påHold.skala.toFixed(3)}) — `
            + 'holdet skal gjøre det MOTSATTE av trykket')
        }

        return `av: trykk ${før.skala.toFixed(2)}× uendret, hold `
          + `${førHold.skala.toFixed(2)}→${avHold.skala.toFixed(2)}×; `
          + `på: trykk ${før2.skala.toFixed(2)}→${på.skala.toFixed(2)}×, hold `
          + `${førHold2.skala.toFixed(2)}× uendret`
      } finally {
        // NØYTRAL TILSTAND er gratis her: konteksten lukkes, og med den både
        // localStorage-nøkkelen og zoomen. Det er nettopp derfor runde 2 tør å
        // skrive flagget.
        await ctx.close()
      }
    },
  },
  {
    // PREFERANSE-FANA ER FØRST, OG DEN BÆRER DE FIRE FLYTTEDE VALGENE (v7.8.34).
    //
    // Fire innstillinger som handler om BRUKEREN og ikke om arket lå fire ulike
    // steder: «Åpne i ny nettleser» i hovedmenyen, «Vis fulle navn» og
    // «Navnetetthet» i Format-fana, og himmel-tvangen bak Utvikler-fana — som
    // er `userOnly`, altså skjult på demokartet. Sjekken måler flyttingen i
    // BEGGE ender, og det er den halvdelen som er lett å miste: en kopi som
    // blir stående igjen gir to flater med hver sin mening om samme verdi.
    //
    // Ingen enhetstest kan se dette — prosjektet monterer ikke Vue-komponenter
    // — og et bygg er grønt med innstillingen på begge steder.
    //
    // FRA v7.8.35 MÅLES OGSÅ FORMEN. Vær- og nordlys-demoen flyttet hit fra
    // Utvikler-fana, og alle tre 3D-flaggene kom med DENS form: en full-bredde
    // flate med «… : PÅ» i etiketten og en forklaring som bare sto når den var
    // på. I en liste med vippebrytere leses det som noe annet enn det er, og en
    // tekst man først ser ETTER at man har trykket, kan ikke leses før man
    // bestemmer seg. Sjekken krever derfor vippebryter og en forklaring som
    // står uansett — ellers er «samme utforming» bare en konvensjon noen må
    // huske.
    //
    // Demokartet duger, og det er med vilje: fana skal finnes NETTOPP der
    // Utvikler-fana ikke gjør det.
    navn: 'Preferanser står bak egen knapp, med de flyttede valgene og samme form',
    domene: 'DrawerPrefsTab + PrefBryterRad + DrawerAboutTab + DrawerDevTab + AppMenu',
    async kjør(page) {
      await åpneDrawer(page)
      const faner = await page.evaluate(() => [...document.querySelectorAll('[role="tab"]')]
        .map((b) => b.textContent.trim()))
      if (faner.includes('Preferanser')) {
        throw new Error(`«Preferanser» står i fanerada igjen (${faner.join(' · ')})`)
      }
      await velgValg(page, 'pref')
      await page.waitForTimeout(400)
      const pref = await page.evaluate(() => {
        const p = document.querySelector('#drawer-panel-pref')
        if (!p) return null
        // ALLE PREFERANSENE HAR SAMME FORM (v7.8.35): en rad med tittel,
        // forklaring og en vippebryter. Vi leser radene som PAR av tittel og
        // bryter, så en rad som kom hit i en annen form — en full-bredde flate
        // med «… : PÅ» i etiketten, slik himmel-tvangen kom fra Utvikler-fana
        // — faller ut av seg selv.
        const rader = [...p.querySelectorAll('div.rounded-lg')].map((rad) => ({
          tittel: rad.querySelector('.font-medium')?.textContent.trim() ?? '',
          harBryter: !!rad.querySelector('button[role="switch"]'),
          // Forklaringen skal stå ALLTID, ikke bare når bryteren er på.
          forklaring: (rad.querySelector('.text-\\[11px\\]')?.textContent ?? '').trim().length,
          av: rad.querySelector('button[role="switch"]')?.getAttribute('aria-checked') === 'false',
        }))
        return {
          tekst: p.innerText,
          brytere: [...p.querySelectorAll('button[role="switch"]')].length,
          // Flate knapper i Utvikler-fanas stil: full bredde, ingen
          // switch-rolle. Ingen skal være igjen her.
          flateKnapper: [...p.querySelectorAll('button:not([role="switch"])')]
            .filter((b) => /: PÅ$|demo|himmellegemer/i.test(b.textContent))
            .map((b) => b.textContent.trim()),
          rader,
          // `/i` er ikke slurv: seksjons-overskriften er `uppercase` i CSS, og
          // Chromes `innerText` speiler `text-transform` — teksten kommer
          // tilbake som «DEMO I 3D». Samme grunn som fane-rada leses i
          // versaler ett sted og i blandet skrift et annet.
          demoSeksjon: /Demo i 3D/i.test(p.innerText),
        }
      })
      if (!pref) throw new Error('fant ikke Preferanse-panelet')
      for (const [navn, re] of [
        ['kompass-zoomen', /vender mot nord/i],
        ['«Vis fulle navn»', /Vis fulle navn/],
        ['«Navnetetthet»', /Navnetetthet/],
        ['«Åpne i ny nettleser»', /Åpne i ny nettleser/],
        ['himmel-tvangen', /Tvungne himmellegemer/],
        ['vær-demoen', /Vær-demo/],
        ['nordlys-demoen', /Nordlys-demo/],
      ]) {
        if (!re.test(pref.tekst)) throw new Error(`Preferanse-fana mangler ${navn}`)
      }
      if (!pref.demoSeksjon) throw new Error('Preferanse-fana mangler «Demo i 3D»-seksjonen')
      // INGEN FLATE «… : PÅ»-KNAPPER. Det er den formen de tre 3D-flaggene kom
      // med fra Utvikler-fana, og eieren ba om vippebryter som de andre.
      if (pref.flateKnapper.length) {
        throw new Error(`${pref.flateKnapper.length} flat(e) Utvikler-knapp(er) står igjen: `
          + `«${pref.flateKnapper.join('», «')}»`)
      }
      // De tre demo-radene: vippebryter OG en forklaring som står selv om
      // bryteren er AV. Fram til v7.8.35 var himmel-tvangens tekst gated på at
      // den var på, altså umulig å lese før man bestemte seg.
      for (const tittel of ['Tvungne himmellegemer', 'Vær-demo', 'Nordlys-demo']) {
        const rad = pref.rader.find((r) => r.tittel === tittel)
        if (!rad) throw new Error(`fant ingen rad med tittelen «${tittel}»`)
        if (!rad.harBryter) throw new Error(`«${tittel}» har ingen vippebryter`)
        if (!rad.forklaring) {
          throw new Error(`«${tittel}» mangler forklaringen — står den bare når bryteren er på?`)
        }
      }

      // Bryteren skal ikke ta en kolonne fra forklaringen, uansett tekststørrelse.
      const smale = await page.evaluate(() => {
        const rader = [...document.querySelectorAll('#drawer-panel-pref button[role="switch"]')]
          .map((b) => b.parentElement.parentElement)
        const flate = document.querySelector('#drawer-panel-pref > div')
        const foer = flate.style.zoom
        const feil = []
        for (const zoom of ['1', '1.5', '2']) {
          flate.style.zoom = zoom
          for (const rad of rader) {
            const [topp, tekst] = rad.children
            const k = topp.querySelector('button').getBoundingClientRect(), r = rad.getBoundingClientRect()
            if (tekst.getBoundingClientRect().width < topp.getBoundingClientRect().width - 1
              || k.bottom > tekst.getBoundingClientRect().top + 1 || k.right > r.right + 1) feil.push(`${topp.innerText.trim()} på ${zoom}`)
          }
        }
        flate.style.zoom = foer
        return { feil, antall: rader.length }
      })
      if (smale.antall < 8 || smale.feil.length) throw new Error(`bryteren tar plass fra forklaringen: ${JSON.stringify(smale)}`)

      // ANDRE ENDEN: ingen av dem står igjen der de kom fra.
      await velgValg(page, 'om')
      await page.waitForTimeout(400)
      const om = await page.evaluate(() =>
        document.querySelector('#drawer-panel-om')?.innerText ?? '')
      if (/Vis fulle navn/.test(om)) throw new Error('«Vis fulle navn» står fortsatt i Format-fana')
      if (/Navnetetthet/.test(om)) throw new Error('«Navnetetthet» står fortsatt i Format-fana')

      // Hovedmenyen: bryteren skal være borte, og ingen tom «Eksterne
      // lenker»-overskrift skal stå igjen.
      await velgValg(page, 'lag')
      await page.waitForTimeout(250)
      await lukkDrawer(page)
      await page.locator('[data-hovedmeny-knapp]').first().click()
      await page.waitForTimeout(500)
      const meny = await page.evaluate(() => {
        const a = document.querySelector('aside')
        return { tekst: a?.innerText ?? '', bryter: !!a?.querySelector('.am-bryter') }
      })
      if (meny.bryter) throw new Error('hovedmenyen har fortsatt en am-bryter')
      if (/ny nettleser|Eksterne lenker/i.test(meny.tekst)) {
        throw new Error('hovedmenyen nevner fortsatt eksterne lenker')
      }
      await page.keyboard.press('Escape')
      await page.waitForTimeout(400)
      return `faner: ${faner.join(' · ')}, ${pref.brytere} vippebrytere i Preferanser, `
        + `${pref.rader.length} rader, ingen flate Utvikler-knapper`
    },
  },
  {
    // UNDERLAGS-VALGET ER ØVERST I PREFERANSER, OG DET SKRIVER EN SINGLETON.
    //
    // Valget styrer hva Stifinneren og Runde FORESLÅR — og fra samme
    // localStorage-nøkkel også Lende-chatten og MCP-siden. Tre ting kan bare
    // ses i en nettleser, og alle tre er stille feil:
    //
    //   1. At det står ØVERST. Den som åpner fana fordi Stifinneren foreslo
    //      feil slags rute, skal ikke rulle forbi sju vippebrytere først.
    //   2. At et trykk FAKTISK skriver nøkkelen. Preferansen er en
    //      modul-singleton med en watch mot localStorage; en glemt watch ser
    //      helt normal ut i DOM-en og gir en bryter som glemmer seg selv ved
    //      neste last.
    //   3. At forklaringene FØLGER valget. «Strengt krav» og slakk-slideren
    //      hører til valget, og teksten under skal si hva ruteren gjør nå.
    //
    // Sjekken setter valget tilbake til «Sti» til slutt — standarden er den
    // nøytrale, og en sjekk som etterlater «Skogsveg» ville rutet hver senere
    // sjekk etter et annet underlag.
    navn: 'Underlag for Stifinner og Runde står øverst i Preferanser og lagres',
    domene: 'DrawerPrefsTab (underlag) + useRutePreferanse',
    async kjør(page) {
      await åpneDrawer(page)
      await velgValg(page, 'pref')
      await page.waitForTimeout(400)

      const plass = await page.evaluate(() => {
        const p = document.querySelector('#drawer-panel-pref')
        if (!p) return null
        const kort = [...p.querySelectorAll('div.rounded-lg')]
        const første = kort[0]?.querySelector('.font-medium')?.textContent.trim() ?? ''
        const knapper = [...p.querySelectorAll('[aria-label="Foretrukket underlag"] button')]
          .map((b) => ({ tekst: b.textContent.trim(), valgt: b.getAttribute('aria-pressed') === 'true' }))
        return { første, knapper, harSlider: !!p.querySelector('[data-rute-slakk]') }
      })
      if (!plass) throw new Error('fant ikke Preferanse-panelet')
      if (!/^Underlag for Stifinner og Runde/.test(plass.første)) {
        throw new Error(`øverste kort i Preferanser er «${plass.første}», ikke underlags-valget`)
      }
      if (plass.knapper.length !== 2) {
        throw new Error(`underlags-gruppa har ${plass.knapper.length} knapper, ventet 2`)
      }
      if (plass.knapper[0].tekst !== 'Sti' || !plass.knapper[0].valgt) {
        throw new Error('standarden er ikke «Sti» — den nøytrale skal være valgt fra start')
      }
      if (!plass.harSlider) throw new Error('slakk-slideren ([data-rute-slakk]) mangler')

      // Trykk «Skogsveg»: aria-pressed skal flytte seg, teksten under skal
      // nevne skogsveg, og nøkkelen skal ligge i localStorage.
      await page.locator('[aria-label="Foretrukket underlag"] button', { hasText: 'Skogsveg' })
        .first().click()
      await page.waitForTimeout(300)
      const etter = await page.evaluate(() => {
        const p = document.querySelector('#drawer-panel-pref')
        return {
          valgt: [...p.querySelectorAll('[aria-label="Foretrukket underlag"] button')]
            .filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent.trim()),
          tekst: p.innerText,
          lagret: localStorage.getItem('lende-rute-underlag'),
        }
      })
      if (etter.valgt.join() !== 'Skogsveg') {
        throw new Error(`etter trykket er «${etter.valgt.join(' · ')}» valgt, ikke «Skogsveg»`)
      }
      if (!/skogsveg/i.test(etter.tekst)) {
        throw new Error('forklaringen nevner ikke skogsveg etter byttet')
      }
      if (etter.lagret !== 'veg') {
        throw new Error(`valget ble ikke lagret (lende-rute-underlag = ${etter.lagret})`)
      }

      // NØYTRAL TILSTAND: tilbake til «Sti» før neste sjekk.
      await page.locator('[aria-label="Foretrukket underlag"] button', { hasText: 'Sti' })
        .first().click()
      await page.waitForTimeout(250)
      await velgValg(page, 'lag')
      await page.waitForTimeout(200)
      await lukkDrawer(page)
      return `underlag øverst, 2 valg, lagret som ${etter.lagret}, tilbakestilt til Sti`
    },
  },
  {
    // Autofliser (v10.1.0) er av til brukeren slår dem på: et autobygg bruker
    // nett og lagring uten et trykk. Selve bygget krever nett og er prøvd for
    // hånd; her måles bryteren og at den forlater standarden etter seg.
    navn: 'autofliser er av som standard, og bryteren i Preferanser lagrer valget',
    domene: 'DrawerPrefsTab + useAutofliser',
    async kjør(page) {
      await åpneDrawer(page)
      await velgValg(page, 'pref')
      await page.waitForTimeout(400)
      const bryter = page.locator('[data-autofliser] button[role="switch"]')
      if (!(await bryter.count())) throw new Error('fant ikke bryteren «Utvid kartet av seg selv»')
      const les = async () => ({
        pa: await bryter.getAttribute('aria-checked'),
        lagret: await page.evaluate(() => localStorage.getItem('lende-autofliser')),
      })
      const for_ = await les()
      if (for_.pa !== 'false' || for_.lagret) {
        throw new Error(`standarden er ikke av (aria-checked ${for_.pa}, lagret ${for_.lagret})`)
      }
      await bryter.click()
      await page.waitForTimeout(200)
      const pa = await les()
      if (pa.pa !== 'true' || pa.lagret !== '1') {
        throw new Error(`trykket slo ikke på (aria-checked ${pa.pa}, lagret ${pa.lagret})`)
      }
      await bryter.click()
      await page.waitForTimeout(200)
      const av = await les()
      if (av.pa !== 'false' || av.lagret) {
        throw new Error(`trykket slo ikke av igjen (aria-checked ${av.pa}, lagret ${av.lagret})`)
      }
      await velgValg(page, 'lag')
      await page.waitForTimeout(200)
      await lukkDrawer(page)
      return 'av som standard, på lagres som 1, av fjerner nøkkelen'
    },
  },
  {
    // ALLE SNARVEIER ER LIKEVERDIGE (v7.3.0), OG POSISJONEN BÆRER TILSTANDEN.
    //
    // Raden hadde en FAST venstregruppe — posisjon + «nord opp» — foran en
    // skillestrek. Den er borte: posisjonen er en vanlig, sorterbar snarvei
    // med plass #1 i standarden, og kompasset har flyttet ned i høyre hjørne.
    // Fire invarianter som ingen enhetstest ser:
    //
    //   1. POSISJONEN ER EN VANLIG SNARVEI — den har `data-snarvei` som de
    //      andre, og ingen `data-nav`-gruppe står igjen i raden.
    //   2. RADEN STÅR PÅ ÉN LINJE ved 360 px, den smaleste telefonen vi bryr
    //      oss om, og posisjonen er synlig innenfor skjermen.
    //   3. POSISJONEN BÆRER EN TILSTAND: på er en AKSENTFLATE med hvitt
    //      innhold, ikke en fargeforskjell i ikonet. Hvitt på flaten må bestå
    //      WCAG 1.4.11 sitt 3:1.
    //   4. KOMPASSET STÅR NEDE TIL HØYRE (v7.8.4) — ikke i raden, og ikke
    //      inne i linjal-boksen.
    //
    // EGEN KONTEKST MED `hasTouch` — kompasset gis bare til berøring, så
    // standard-konteksten ville hoppet stille over punkt 4.
    navn: 'posisjonen er en vanlig snarvei som sentrerer, og nåla står over dokka',
    domene: 'SnarveiRad',
    maksMs: 120_000,
    async kjør(page) {
      const ctx = await egenKontekst(page, {
        viewport: { width: 360, height: 780 },
        hasTouch: true,
        isMobile: false,
        permissions: ['geolocation'],
        // INNENFOR arket (v9.0.0): suitens vanlige posisjon ligger nord for
        // Vardåsen-arket, og en posisjon utenfor kartet sentreres ikke — da
        // er det «utenfor kartet»-banneret som svarer.
        geolocation: { latitude: 59.8050, longitude: 10.4000 },
      })
      const p2 = await ctx.newPage()
      try {
        await p2.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(p2)

        const raden = await p2.evaluate(() => {
          const rad = document.querySelector('.snarvei-rad')
          const gps = document.querySelector('[data-snarvei-id="posisjon"]')
          if (!rad || !gps) return { mangler: !rad ? 'raden' : 'posisjons-snarveien' }
          const r = gps.getBoundingClientRect()
          return {
            vanlig: gps.hasAttribute('data-snarvei'),
            navIgjen: rad.querySelectorAll('[data-nav]').length,
            gpsSynlig: r.width > 0 && r.left >= -1 && r.right <= window.innerWidth + 1,
            // Gitteret KLIPPER radene under den første sammenlagt (v7.5.0), så
            // «linjer» er de radene som faktisk er innenfor skuffas boks — ikke
            // alle cellene i DOM-en, som nå står der uansett tilstand.
            linjer: new Set([...rad.querySelectorAll('[data-snarvei]')]
              .filter(e => e.getBoundingClientRect().bottom <= rad.getBoundingClientRect().bottom + 1)
              .map(e => Math.round(e.getBoundingClientRect().top))).size,
          }
        })
        if (raden.mangler) throw new Error(`fant ingen ${raden.mangler} ved 360 px`)
        if (!raden.vanlig) throw new Error('posisjonen er ikke merket som en vanlig snarvei')
        if (raden.navIgjen) {
          throw new Error(`${raden.navIgjen} knapp(er) står igjen i en fast nav-gruppe `
            + '— alle snarveier skal være likeverdige')
        }
        if (!raden.gpsSynlig) throw new Error('posisjonen er klippet av skjermkanten ved 360 px')
        if (raden.linjer !== 1) {
          throw new Error(`snarvei-raden brøt til ${raden.linjer} linjer ved 360 px `
            + '— den sammenlagte raden skal stå på én')
        }

        // KOMPASSET ER FRISTILT (v7.3.2): egen rund, halvgjennomsiktig skive
        // utenfor linjal-boksen. Fra v7.8.4 står den NEDE TIL HØYRE, ikke til
        // venstre over linjalen: venstre kant bar to ting som vokser med
        // tekststørrelsen (nåla og meterangivelsen), høyre kant hadde én knapp.
        // Egenskapene er lette å miste i en opprydning, og ingen av dem gir en
        // JS-feil når de forsvinner. Kreditten måles samtidig: den skal IKKE
        // skalere, og linjalen skal fortsatt stå til venstre.
        const kompass = await p2.evaluate(() => {
          const knapp = document.querySelector('button[aria-label^="Vend kartet mot nord"]')
          if (!knapp) return { mangler: true }
          // Linjalen er den som bærer OSM-kreditten. Den har ingen boks fra
          // v9.0.0 — strek og tall står rett på arket — så den finnes på
          // `data-linjal`, ikke på en avrundet flate.
          const kreditt = document.querySelector('[data-osm-kreditt]')
          const boks = kreditt?.closest('[data-linjal]')
          const svgLinjal = boks?.querySelector('svg')
          const kr = knapp.getBoundingClientRect()
          const br = boks?.getBoundingClientRect()
          const st = getComputedStyle(knapp)
          const pille = document.querySelector('.snarvei-pille')?.getBoundingClientRect()
          const handtak = document.querySelector('.snarvei-handle')?.getBoundingClientRect()
          return {
            // DOKKA STÅR UNDER (v9.0.0): nåla og linjalen hviler over den, bula
            // medregnet, og ingen av dem ligger bak den.
            overDokka: (pille && handtak)
              ? Math.round(Math.min(pille.top, handtak.top) - kr.bottom) : null,
            linjalOverDokka: (pille && handtak && br)
              ? Math.round(Math.min(pille.top, handtak.top) - br.bottom) : null,
            linjalHarFlate: boks ? getComputedStyle(boks).backgroundColor : null,
            iRaden: !!knapp.closest('.snarvei-rad'),
            iBoksen: boks ? boks.contains(knapp) : null,
            harStrek: !!svgLinjal,
            nede: kr.top > window.innerHeight / 2,
            // HØYRE KANT: nåla skal ligge nærmere høyre skjermkant enn venstre,
            // og linjalen skal fortsatt begynne helt ute til venstre.
            tilHoyre: Math.round(window.innerWidth - kr.right),
            linjalVenstre: br ? Math.round(br.left) : null,
            bredde: Math.round(kr.width),
            rund: parseFloat(st.borderRadius) >= kr.width / 2 - 1,
            // rgba(...) med alfa < 1 — skiva skal slippe kartet gjennom.
            gjennomsiktig: /rgba\(.*,\s*0?\.\d+\)$/.test(st.backgroundColor),
            // Tallet skalerer med tekststørrelsen, kreditten ikke. `zoom`
            // rapporteres som «1» eller «normal» avhengig av motor.
            kredittZoom: kreditt ? getComputedStyle(kreditt).zoom : null,
          }
        })
        if (kompass.mangler) throw new Error('fant ingen kompassknapp på en berøringsflate')
        if (kompass.iRaden) throw new Error('kompasset står fortsatt i snarvei-raden')
        if (kompass.iBoksen === null) throw new Error('fant ingen linjal å måle mot')
        if (kompass.iBoksen) throw new Error('kompasset ligger inne i linjalen igjen')
        if (!kompass.nede) throw new Error('kompasset står ikke i nedre halvdel av skjermen')
        if (!kompass.harStrek) throw new Error('fant ingen målestokk-strek i linjalen')
        if (!(kompass.overDokka >= 0)) {
          throw new Error(`kompasset overlapper dokka med ${-kompass.overDokka} px — `
            + 'det skal hvile OVER den (restPx i useFloatAboveSheets)')
        }
        if (!(kompass.linjalOverDokka >= 0)) {
          throw new Error(`linjalen overlapper dokka med ${-kompass.linjalOverDokka} px`)
        }
        if (!/rgba\(0, 0, 0, 0\)|transparent/.test(kompass.linjalHarFlate || '')) {
          throw new Error(`linjalen har fått en flate igjen (${kompass.linjalHarFlate}) — `
            + 'streken og tallet skal stå rett på arket')
        }
        if (!(kompass.tilHoyre >= 0 && kompass.tilHoyre < 40)) {
          throw new Error(`nåla står ${kompass.tilHoyre} px fra høyre skjermkant `
            + '— den skal ligge i det nedre HØYRE hjørnet (v7.8.4)')
        }
        if (!(kompass.linjalVenstre !== null && kompass.linjalVenstre < 40)) {
          throw new Error(`linjalen står ${kompass.linjalVenstre} px fra venstrekanten `
            + '— den skal begynne helt ute til venstre')
        }
        if (!['1', 'normal'].includes(kompass.kredittZoom)) {
          throw new Error(`ODbL-kreditten er zoomet (${kompass.kredittZoom}) — `
            + 'meterangivelsen skalerer, kreditten skal stå fast')
        }
        if (!kompass.rund) throw new Error('kompass-skiva er ikke sirkelformet')
        if (!kompass.gjennomsiktig) {
          throw new Error('kompass-skiva er ugjennomsiktig — den skal slippe kartet svakt gjennom')
        }
        if (kompass.bredde < 44) {
          throw new Error(`kompassknappen er ${kompass.bredde} px bred — en knapp som står `
            + 'alene på et kart skal være minst 44')
        }

        const les = () => p2.evaluate(() => {
          const gps = document.querySelector('[data-snarvei-id="posisjon"]')
          if (!gps || !gps.getBoundingClientRect().width) return null
          const ikon = gps.querySelector('svg')
          return {
            flate: getComputedStyle(gps).backgroundColor,
            blekk: ikon ? getComputedStyle(ikon).stroke : null,
            trykt: gps.getAttribute('aria-pressed'),
          }
        })
        const av = await les()
        if (!av) throw new Error('fant ingen synlig posisjons-knapp')
        if (av.trykt !== 'false') throw new Error(`posisjonen sier aria-pressed="${av.trykt}" i hvile`)

        await p2.locator('[data-snarvei-id="posisjon"]').click()
        await p2.waitForTimeout(600)
        const pa = await les()
        if (pa.trykt !== 'true') throw new Error('et trykk på posisjonen slo den ikke på')
        if (pa.flate === av.flate) {
          throw new Error(`av og på har samme flate (${pa.flate}) — tilstanden bæres av `
            + 'aksentflaten, ikke av ikonet')
        }

        const kontrast = (a, b) => {
          const rel = (farge) => {
            const m = /(-?[\d.]+)[,\s]+(-?[\d.]+)[,\s]+(-?[\d.]+)/.exec(farge || '')
            if (!m) return null
            const k = [+m[1], +m[2], +m[3]].map((v) => {
              const c = v / 255
              return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
            })
            return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2]
          }
          const [x, y] = [rel(a), rel(b)]
          if (x == null || y == null) return null
          return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
        }
        const k = kontrast(pa.blekk, pa.flate)
        if (k != null && k < 3) {
          throw new Error(`ikonet gir ${k.toFixed(2)}:1 mot den påslåtte flaten `
            + '— WCAG 1.4.11 krever 3:1 for grafiske objekter')
        }

        // KNAPPEN SVARER PÅ «HVOR ER JEG?» (v9.0.0). Første fix sentrerer; har
        // man panorert bort, sentrerer neste trykk i stedet for å slå av; først
        // når merket står midt i bildet er trykket «av». Måles på merkets EKTE
        // skjermposisjon — at `aria-pressed` står er bare halve kontrakten.
        const avvik = () => p2.evaluate(() => {
          const prikk = document.querySelector('#user-layer [data-prikk]')
          const kart = document.querySelector('[role="application"]')
          if (!prikk || !kart) return null
          const a = prikk.getBoundingClientRect(), b = kart.getBoundingClientRect()
          return Math.round(Math.hypot((a.left + a.right) / 2 - (b.left + b.right) / 2,
            (a.top + a.bottom) / 2 - (b.top + b.bottom) / 2))
        })
        await p2.waitForFunction(() => !!document.querySelector('#user-layer [data-prikk]'),
          null, { timeout: 10_000 })
        await p2.waitForTimeout(700)
        const etterPa = await avvik()
        if (!(etterPa !== null && etterPa <= 24)) {
          throw new Error(`GPS-merket står ${etterPa} px fra midten etter første fix — `
            + 'å slå på posisjonen skal sentrere kartet på den')
        }
        if (!(await p2.locator('#user-layer .bruker-puls').count())) {
          throw new Error('ingen puls rundt GPS-merket da posisjonen ble slått på')
        }
        await p2.mouse.move(180, 330)
        await p2.mouse.down()
        await p2.mouse.move(60, 200, { steps: 6 })
        await p2.mouse.up()
        await p2.waitForTimeout(400)
        const panorert = await avvik()
        if (!(panorert > 100)) throw new Error(`fikk ikke panorert bort fra merket (${panorert} px)`)
        await p2.locator('[data-snarvei-id="posisjon"]').click()
        await p2.waitForTimeout(700)
        const sentrert = await avvik()
        if ((await les()).trykt !== 'true') {
          throw new Error('et trykk med merket ute av midten slo posisjonen AV — det skal sentrere')
        }
        if (!(sentrert <= 24)) {
          throw new Error(`trykket sentrerte ikke: merket står ${sentrert} px fra midten`)
        }
        // Nøytral tilstand: med merket i midten er trykket «av».
        await p2.locator('[data-snarvei-id="posisjon"]').click()
        await p2.waitForTimeout(300)
        if ((await les()).trykt !== 'false') {
          throw new Error('et trykk med merket i midten slo ikke posisjonen av')
        }
        return `én linje ved 360 px, nåla ${kompass.bredde} px i høyre hjørne `
          + `${kompass.overDokka} px over dokka (linjalen ${kompass.linjalOverDokka} px over, `
          + `uten boks), av→på bytter flate (${pa.flate}), ikon ${k ? k.toFixed(1) : '?'}:1; `
          + `første fix sentrerte (${etterPa} px), panorert ${panorert} px → trykk sentrerte `
          + `(${sentrert} px) → trykk slo av`
      } finally {
        await ctx.close()
      }
    },
  },
  {
    // LINJALEN OG KOMPASSNÅLA DELER BUNNLINJE (v7.7.6, ny høyrekant i v7.8.17).
    //
    // De to flytende elementene i hver sin nedre kant hadde hver sin regel:
    // FAB-en gikk gjennom useFloatAboveSheets og dokket over et minimert ark,
    // mens linjal-boksen med kompass-nåla sto på en FAST bunn og ble liggende
    // halvt bak arkets peek-kant. To ting i samme kant som svarer ulikt på
    // det samme arket leses som en feil i den ene. Nå mates begge av ÉN
    // `useFloatAboveSheets`.
    //
    // HØYREKANTEN BYTTET BEBOER I v7.8.17. Lende-FAB-en er borte fra turkartet
    // — chatten er radens siste snarvei — og kompassnåla har rykket ned i
    // hjørnet den etterlot, altså ut av løftet `over-chat` ga den i v7.8.4.
    // Sjekken måler derfor nåla der den før målte FAB-en, PLUSS at FAB-en
    // faktisk er borte: et kart med begge ville hatt to knapper oppå hverandre,
    // og det er nøyaktig det ingen enhetstest kan se.
    //
    // MÅLES VED 200 % OGSÅ, og det er der den andre halvdelen av feilen satt:
    // `zoom` lå på den PLASSERTE boksen, og zoom skalerer et elements egne
    // offsets — så den dokkede verdien (`peek + 12`) ble dobbelt så høy og
    // knappen fløt hundre piksler over arket. Zoomen bor nå på en indre boks
    // forankret i hjørnet, så plasseringen er i ekte skjermpiksler.
    //
    // Tre tilstander, og alle tre er i bestillingen: uten ark står begge
    // nederst, over et MINIMERT ark står begge like høyt over peek-kanten, og
    // med arket dratt opp er begge borte.
    navn: 'linjalen og kompassnåla deler bunnlinje, og turkartet har ingen Lende-FAB',
    domene: 'MapView (bunnlinja) + MapScaleAttribution + KompassKnapp',
    maksMs: 150_000,
    async kjør(page) {
      const resultat = []
      for (const skala of [1, 2]) {
        const ctx = await egenKontekst(page, {
          viewport: { width: 430, height: 900 },
          hasTouch: true,
        })
        // Token PÅ med vilje: det er den tilstanden der FAB-en fantes, altså
        // den eneste der en tilbakevendt knapp ville vist seg.
        await ctx.addInitScript((s) => {
          try {
            localStorage.setItem('lende-ai-token', 'royk-token')
            localStorage.setItem('lende-ui-text-scale', String(s))
          } catch { /* tom */ }
        }, skala)
        const p2 = await ctx.newPage()
        try {
          await p2.goto(`${BASE}/kart/vardasen`,
            { waitUntil: 'domcontentloaded', timeout: 60_000 })
          await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'),
            null, { timeout: 30_000 })
          await lukkDrawer(p2)

          // Bunnen måles fra VIEWPORTENS underkant, ikke fra elementets top:
          // det er avstanden ned til skjermkanten (eller opp fra arket) de to
          // skal dele, og høydene deres er ulike.
          const les = () => p2.evaluate(() => {
            const vh = innerHeight
            const nal = document.querySelector('[data-kompass-knapp]')
            const sk = document.querySelector('[data-osm-kreditt]')?.closest('div.absolute')
            const ark = [...document.querySelectorAll('.drawer-shell')]
              .filter((e) => e.offsetParent)
            const bunn = (e) => (e ? Math.round(vh - e.getBoundingClientRect().bottom) : null)
            return {
              nal: bunn(nal),
              linjal: sk ? Math.round(vh - sk.getBoundingClientRect().bottom) : null,
              // FAB-en er borte fra turkartet (v7.8.17). Aria-etiketten er
              // FabClusters egen rene chat-modus, altså nøyaktig den knappen
              // som ble slettet her.
              fab: document.querySelectorAll('button[aria-label="Spør Lende"]').length,
              arkHoyde: ark.length
                ? Math.round(vh - Math.max(...ark.map((a) => a.getBoundingClientRect().top)))
                : 0,
            }
          })
          const like = (m, hva) => {
            if (m.nal === null || m.linjal === null) {
              throw new Error(`ved ${skala * 100} %, ${hva}: `
                + `${m.nal === null ? 'nåla' : 'linjalen'} er borte — begge skal stå`)
            }
            if (Math.abs(m.nal - m.linjal) > 2) {
              throw new Error(`ved ${skala * 100} %, ${hva}: nåla står ${m.nal} px `
                + `over skjermkanten og linjalen ${m.linjal} px — de skal dele bunnlinje`)
            }
          }

          const fritt = await les()
          like(fritt, 'uten ark')
          if (fritt.fab) {
            throw new Error(`ved ${skala * 100} % står Lende-FAB-en igjen i turkartet `
              + '— chatten er en snarvei i raden, og hjørnet er nålas')
          }

          // Punkt-arket åpner MIDTSTORT av et hold i kartet; peek nås med et
          // drag ned i håndtaket. Begge tilstandene er i bestillingen.
          const kart = await p2.locator('svg.isom-map').first().boundingBox()
          await p2.mouse.move(kart.x + kart.width / 2, kart.y + kart.height * 0.55)
          await p2.mouse.down()
          await p2.waitForTimeout(800)
          await p2.mouse.up()
          await p2.waitForTimeout(1200)
          const midt = await les()
          if (!midt.arkHoyde) throw new Error('holdet åpnet ikke punkt-arket')
          if (midt.nal !== null || midt.linjal !== null) {
            throw new Error(`ved ${skala * 100} % står `
              + `${midt.nal !== null ? 'nåla' : 'linjalen'} igjen under et `
              + 'oppslått ark — begge skal være borte')
          }

          const ark = await p2.locator('.drawer-shell').first().boundingBox()
          await p2.mouse.move(ark.x + ark.width / 2, ark.y + 10)
          await p2.mouse.down()
          await p2.mouse.move(ark.x + ark.width / 2, ark.y + 330, { steps: 14 })
          await p2.mouse.up()
          await p2.waitForTimeout(700)
          const peek = await les()
          if (!(peek.arkHoyde > 0 && peek.arkHoyde < midt.arkHoyde)) {
            throw new Error(`arket ble ikke minimert (${peek.arkHoyde} px)`)
          }
          like(peek, 'over et minimert ark')
          if (!(peek.nal > peek.arkHoyde)) {
            throw new Error(`ved ${skala * 100} % ligger begge ${peek.nal} px over kanten, `
              + `men arkets peek er ${peek.arkHoyde} px — de står bak arket`)
          }
          // OG IKKE SVEVENDE HØYT OVER DET: zoom-fella ga dobbelt avstand.
          if (peek.nal > peek.arkHoyde + 40) {
            throw new Error(`ved ${skala * 100} % står de ${peek.nal - peek.arkHoyde} px `
              + 'over arkets peek-kant — skalerer zoomen plasseringen igjen?')
          }
          resultat.push(`${skala * 100} %: ${fritt.nal} px fritt, ingen FAB, `
            + `${peek.nal} px over en peek på ${peek.arkHoyde} px`)
        } finally {
          await ctx.close()
        }
      }
      return resultat.join('; ')
    },
  },
  {
    // LENDE-CHATTEN ER RADENS SISTE SNARVEI, OG PORTEN ER TOKENET (v7.8.17).
    //
    // Knappen nede til høyre er borte, og snarveien er den eneste inngangen til
    // chatten i turkartet. To ting måles, og ingen av dem finnes i en enhetstest:
    // prosjektet monterer ikke Vue-komponenter, så både katalog-porten og at
    // trykket faktisk åpner modalen kan bare ses på skjermen.
    //
    // BEGGE RETNINGER MÅLES I SAMME SJEKK. En port som slipper alle gjennom ser
    // helt normal ut for den som har token — og det er de uinviterte som ikke
    // skal se at funksjonen finnes. Konteksten uten token kjøres derfor først,
    // så en feil der ikke kan forveksles med at raden ennå ikke var målt.
    //
    // SNARVEIEN LIGGER SIST og er dermed den som først havner bak håndtaket på
    // en smal skjerm. Sjekken drar derfor raden helt ut før den leter — den vet
    // ikke hvor mange kolonner viewporten ga.
    //
    // TO LÆRDOMMER ER ARVET FRA FAB-SJEKKEN DENNE AVLØSER (v7.8.17), og begge
    // gjelder uendret nå som chatten er en snarvei:
    //
    //   • ETT TAPP MED FINGEREN, og modalen må BLI STÅENDE. Touch er ikke et
    //     strengere mus-trykk: nettleseren sender en kompatibilitets-`click`
    //     ~25 ms etter `touchend`, og fram til v7.3.3 traff den bakteppet
    //     modalen nettopp la under fingeren og lukket chatten igjen. Musa gjør
    //     ikke det, så en måling med `click()` sto grønn mens chatten i praksis
    //     ikke kunne åpnes på telefon. Derfor `touchscreen.tap` og en andre
    //     måling ETTER spøkelsesklikket.
    //   • SNAKKEBOBLA MÅ VÆRE SYMMETRISK OM 12/12 I VIEWBOXEN (v7.7.3). Den
    //     gamle glyfen lå 2,24 px for lavt (hale ned mot venstre), og en
    //     zoomet flate ganger opp skjevheten. Målt her mot SVG-ens EGEN boks,
    //     altså på glyfen og ikke på hvilken knapp som tilfeldigvis bærer den —
    //     samme ikon står i FAB-en på forsiden.
    navn: 'Lende-chatten er siste snarvei, og bare med invitasjonstoken',
    domene: 'lib/snarveier (kunChat) + MapView SNARVEI_HANDLING',
    maksMs: 120_000,
    async kjør(page) {
      const ider = async (token) => {
        const ctx = await egenKontekst(page, {
          viewport: { width: 430, height: 900 },
          hasTouch: true,
        })
        if (token) {
          await ctx.addInitScript(() => {
            try { localStorage.setItem('lende-ai-token', 'royk-token') } catch { /* tom */ }
          })
        }
        const p2 = await ctx.newPage()
        try {
          await p2.goto(`${BASE}/kart/vardasen`,
            { waitUntil: 'domcontentloaded', timeout: 60_000 })
          await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'),
            null, { timeout: 30_000 })
          await lukkDrawer(p2)
          // Raden helt ut: sammenlagt er den klippet til første rad, og chatten
          // er sist i lista.
          const h = await p2.locator('.snarvei-handle').boundingBox()
          if (h) {
            await p2.mouse.move(h.x + h.width / 2, h.y + h.height / 2)
            await p2.mouse.down()
            await p2.mouse.move(h.x + h.width / 2, h.y - 220, { steps: 12 })
            await p2.mouse.up()
            await p2.waitForTimeout(500)
          }
          const liste = await p2.evaluate(() =>
            [...document.querySelectorAll('[data-snarvei-id]')]
              .map((e) => e.getAttribute('data-snarvei-id')))
          let apnet = null
          let staarIgjen = null
          let skjev = null
          if (liste.includes('chat')) {
            const celle = p2.locator('[data-snarvei-id="chat"]').first()
            skjev = await celle.evaluate((knapp) => {
              const svg = knapp.querySelector('svg')
              const deler = [...svg.children]
              if (!deler.length) return null
              const r = deler.map((e) => e.getBoundingClientRect())
              const ink = {
                left: Math.min(...r.map((b) => b.left)),
                right: Math.max(...r.map((b) => b.right)),
                top: Math.min(...r.map((b) => b.top)),
                bottom: Math.max(...r.map((b) => b.bottom)),
              }
              const k = svg.getBoundingClientRect()
              return {
                dx: (ink.left + ink.right) / 2 - (k.left + k.right) / 2,
                dy: (ink.top + ink.bottom) / 2 - (k.top + k.bottom) / 2,
              }
            })
            const boks = await celle.boundingBox()
            await p2.touchscreen.tap(boks.x + boks.width / 2, boks.y + boks.height / 2)
            // Modalen bor i App.vue og kjennes på skrivefeltet sitt — teksten
            // i placeholderen er dens egen og finnes ikke ellers i kartet.
            const seChat = () => p2.evaluate(() =>
              [...document.querySelectorAll('textarea')]
                .some((t) => /Spør om kartet/i.test(t.placeholder || '')))
            await p2.waitForTimeout(200)
            apnet = await seChat()
            await p2.waitForTimeout(700)
            staarIgjen = await seChat()
          }
          return { liste, apnet, staarIgjen, skjev }
        } finally {
          await ctx.close()
        }
      }

      const uten = await ider(false)
      if (!uten.liste.length) throw new Error('fant ingen snarveier uten token')
      if (uten.liste.includes('chat')) {
        throw new Error('chat-snarveien vises UTEN invitasjonstoken — '
          + 'uinviterte skal ikke se at funksjonen finnes')
      }

      const med = await ider(true)
      if (!med.liste.includes('chat')) {
        throw new Error(`chat-snarveien mangler MED token — raden viser ${med.liste.join(', ')}`)
      }
      if (med.liste.at(-1) !== 'chat') {
        throw new Error(`chatten står som nr. ${med.liste.indexOf('chat') + 1} av `
          + `${med.liste.length} — den skal være helt sist`)
      }
      if (!med.apnet) throw new Error('ett finger-tapp på chat-snarveien åpnet ikke chatten')
      if (!med.staarIgjen) {
        throw new Error('chatten åpnet, men lukket seg igjen — spøkelsesklikket '
          + 'fra touchend traff bakteppet (AppModal.bakteppeKlikk)')
      }
      if (!med.skjev) throw new Error('snakkebobla har ingen tegning å måle')
      if (Math.abs(med.skjev.dx) > 1.5 || Math.abs(med.skjev.dy) > 1.5) {
        throw new Error(`snakkebobla står ${med.skjev.dx.toFixed(1)},`
          + `${med.skjev.dy.toFixed(1)} px fra ikonets midte — glyfen må være `
          + 'symmetrisk om 12/12 i viewBoxen')
      }

      return `uten token: ${uten.liste.length} snarveier uten chat; `
        + `med token: ${med.liste.length}, chatten sist, bobla `
        + `${med.skjev.dx.toFixed(1)},${med.skjev.dy.toFixed(1)} px fra midten, `
        + 'og ett finger-tapp åpnet modalen uten at den lukket seg igjen'
    },
  },
  {
    navn: 'stedsnavn står vannrett MENS kartet roteres',
    domene: 'useSymbolRenderers',
    krever: 'ektekart',
    async kjør(page) {
      // Fram til v6.5.25 hoppet counter-rotasjonen over hele gesten: navnene lå
      // på skrå så lenge fingrene var nede og snappet opp når man slapp. Denne
      // sjekken måler MIDT I GESTEN, som er det eneste øyeblikket forskjellen
      // finnes — en sjekk som leser av etterpå ville vært grønn også før.
      //
      // Gesten er syntetiske TouchEvents: FabCluster-lærdommen gjelder her også,
      // og harnesset sender dem videre som pekerhendelser til kartflatas kamera.
      // To fingre 180° fra hverandre roteres i steg på 6° — over dødsonen på
      // 1,5° som beskytter mot skjelving.
      await lukkDrawer(page)
      const m = await page.evaluate(async () => {
        const inner = document.querySelector('[data-map-inner]')
        const el = inner?.parentElement
        if (!el) return { feil: 'fant ikke kart-wrapperen' }
        const r = el.getBoundingClientRect()
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        const R = 120
        const finger = (deg, i) => {
          const a = (deg + i * 180) * Math.PI / 180
          return new Touch({
            identifier: i, target: el,
            clientX: cx + R * Math.cos(a), clientY: cy + R * Math.sin(a),
          })
        }
        const send = (type, deg) => {
          const t = deg == null ? [] : [finger(deg, 0), finger(deg, 1)]
          el.dispatchEvent(new TouchEvent(type, {
            bubbles: true, cancelable: true, touches: t, targetTouches: t, changedTouches: t,
          }))
        }
        const frame = () => new Promise((res) => requestAnimationFrame(res))
        const kartRot = () => {
          const mm = /rotate\((-?[\d.]+)deg\)/.exec(inner.style.transform || '')
          return mm ? Number(mm[1]) : 0
        }
        // Kartflata reiser bare det som står I BILDET mens gesten varer; margen
        // rundt tas når kartet er i ro.
        const iBildet = (t) => {
          const b = t.getBoundingClientRect()
          return b.right > r.left && b.left < r.right && b.bottom > r.top && b.top < r.bottom
        }
        const synligeTekster = () => [...document.querySelectorAll('svg.isom-map text')]
          .filter((t) => !t.closest('defs, .name-lod-off')
                      && t.dataset.label !== 'veinummer'
                      && t.closest('[data-layer]')?.style.display !== 'none'
                      && iBildet(t))
        const tekstRot = (t) => {
          const mm = /rotate\((-?[\d.]+)/.exec(t.getAttribute('transform') || '')
          return mm ? Number(mm[1]) : 0
        }

        const sprakk = () => {
          try {
            return JSON.parse(localStorage.getItem('lende-perflog') || '[]')
              .filter((p) => /motrotasjonen sprakk/.test(p.msg)).length
          } catch { return 0 }
        }
        const sprakkFør = sprakk()
        send('touchstart', 0)
        for (let d = 6; d <= 36; d += 6) {
          send('touchmove', d)
          await frame(); await frame()
        }
        // Måling MENS fingrene fortsatt er nede.
        const rotUnder = kartRot()
        const tekster = synligeTekster()
        const følger = tekster.filter((t) => Math.abs(tekstRot(t) + rotUnder) < 1).length
        const telling = new Map()
        for (const t of tekster) {
          const g = Math.round(-tekstRot(t))
          telling.set(g, (telling.get(g) ?? 0) + 1)
        }
        const [stoppetPå, stoppet] = [...telling].sort((a, b) => b[1] - a[1])[0] ?? [0, 0]
        send('touchend', null)
        await new Promise((res) => setTimeout(res, 500))
        const rotEtter = kartRot()
        const etter = synligeTekster()
        const følgerEtter = etter.filter((t) => Math.abs(tekstRot(t) + rotEtter) < 1).length
        return {
          rotUnder, rotEtter,
          antall: tekster.length, følger,
          antallEtter: etter.length, følgerEtter,
          stoppetPå, stoppet, sprakk: sprakk() > sprakkFør,
        }
      })
      if (m.feil) throw new Error(m.feil)
      if (Math.abs(m.rotUnder) < 20) throw new Error(`to-finger-rotasjonen slo ikke inn (kart ${m.rotUnder}°)`)
      if (!m.antall) throw new Error('ingen synlige labels å måle på')
      // Ikke «alle»: et navn kan bli cullet bort mellom snapshot og måling, og
      // sjekken skal fange at counter-rotasjonen er BORTE, ikke jage én label.
      // Kartflata måler BILDET som maler motrotasjonen (40 ms) og lar navnene
      // følge arket resten av gesten når nettleseren ikke holder følge. Uten
      // GPU sprekker det på et ekte ark. Da er beviset på at de ble reist MENS
      // kartet vred seg at de står samlet på en vinkel arket har passert — og
      // at flata sa fra om hvorfor den stoppet.
      const stoppetAvBudsjett = m.sprakk && m.stoppet >= m.antall * 0.9
        && m.stoppetPå > 3 && m.stoppetPå < m.rotUnder
      if (m.følger < m.antall * 0.9 && !stoppetAvBudsjett) {
        throw new Error(`bare ${m.følger}/${m.antall} labels stod vannrett MIDT I gesten `
                      + `(kart ${m.rotUnder.toFixed(1)}°) — myk rotasjon virker ikke`)
      }
      // Og den autoritative passeringen ved gest-slutt tar med det snapshotet
      // hoppet over.
      if (m.følgerEtter < m.antallEtter) {
        throw new Error(`${m.antallEtter - m.følgerEtter}/${m.antallEtter} labels stod skjevt ETTER gesten`)
      }
      // Etterlat appen i nøytral tilstand: neste sjekk skal ikke arve et
      // rotert kart (SJEKKER-kontrakten i denne fila).
      const nullstilt = await page.evaluate(() => {
        const sl = document.querySelector('input[aria-label*="Roter kartet"]')
        if (!sl) return false
        sl.value = '0'; sl.dispatchEvent(new Event('input', { bubbles: true }))
        return true
      })
      if (!nullstilt) throw new Error('fant ingen rotasjons-slider å nullstille med')
      await page.waitForTimeout(600)
      const under = m.følger >= m.antall * 0.9
        ? `${m.følger}/${m.antall} vannrett under gest (${m.rotUnder.toFixed(0)}°)`
        : `${m.stoppet}/${m.antall} reist til ${m.stoppetPå}° under gest (${m.rotUnder.toFixed(0)}°) før bildebudsjettet sprakk`
      return `${under}, ${m.følgerEtter}/${m.antallEtter} etter`
    },
  },
  {
    navn: '3D: sollyset flytter seg med klokka, og trærne kommer først tett på',
    domene: 'Tour3dSollys + terrengLys + kartmodell',
    krever: 'ektekart',
    maksMs: 120_000,
    async kjør(page) {
      await lukkDrawer(page)
      await klikkSnarvei(page, 'tre-d')
      const klar = page.locator('button', { hasText: /^\s*Oversikt\s*$/ })
      const knapp = page.locator(SOLMAANE_STEG.map((n) => `button[aria-label="${n}"]`).join(','))
      await ventEllerHopp(knapp.first(), 60_000)
      if (await knapp.first().getAttribute('aria-label') === 'Bytt til dag') await knapp.first().click()
      await klar.waitFor({ timeout: 20_000 })
      await page.waitForTimeout(6000)
      const kartlag = page.locator('[data-panelknapp="lag"]')
      await kartlag.click()
      const skog = page.locator('[data-lag="modell"]')
      if (await skog.getAttribute('aria-checked') !== 'true') throw new Error('skogen står ikke på ved åpning')
      await skog.click()
      if (await skog.getAttribute('aria-checked') !== 'false') throw new Error('skogen lot seg ikke skru av')
      await skog.click()
      await kartlag.click()
      const traer = async (vil) => page.waitForFunction(
        (v) => document.querySelector('[data-traer]')?.dataset.traer === v, vil, { timeout: 15_000 },
      ).catch(async () => { throw new Error(`trærne er ${await page.locator('[data-traer]').getAttribute('data-traer')} %, ventet ${vil}`) })
      await traer('0')
      if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/traer-0.png` })
      await page.mouse.move(195, 420)
      for (let i = 0; i < 60; i++) { await page.mouse.wheel(0, -240); await page.waitForTimeout(40) }
      await traer('100')
      if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/traer-100.png` })
      await klar.click()
      await traer('0')
      await page.waitForTimeout(1500)
      const valgt = async () => page.waitForFunction(
        () => Number(document.querySelector('[data-traer]')?.dataset.traer) > 0, null, { timeout: 1200 },
      ).then(() => true, () => false)
      let traff = false
      for (const [x, y] of [[166, 640], [210, 432], [157, 414], [100, 400], [236, 672], [172, 565], [30, 660], [152, 704], [120, 520], [200, 600]]) {
        await page.mouse.click(x, y)
        if ((traff = await valgt())) break
      }
      if (!traff) throw new Error('ingen nål lot seg velge, eller trærne kom ikke med den')
      await traer('100')
      const undertekst = await page.locator('[data-naal-undertekst]').innerText()
      if (await page.locator('[data-panel]').count()) throw new Error('kartlag-panelet står fortsatt når nålekortet er åpent')
      const dekket = await page.evaluate(() => {
        const kort = document.querySelector('[data-naal-undertekst]').closest('.rounded-xl').getBoundingClientRect()
        return [...document.querySelectorAll('[data-panelknapp], [aria-label="Lukk 3D-visning"]')]
          .map((b) => b.getBoundingClientRect())
          .filter((r) => r.width && r.bottom > kort.top + 1 && r.top < kort.bottom - 1 && r.right > kort.left && r.left < kort.right).length
      })
      if (dekket) throw new Error(`nålekortet dekker ${dekket} knapper`)
      if (!/\d+\smoh/.test(undertekst)) throw new Error(`nålekortet mangler høyden: «${undertekst}»`)
      if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/traer-naal.png` })
      await page.locator('button[aria-label="Lukk"]').last().click()
      await page.locator('[data-naal-undertekst]').waitFor({ state: 'detached', timeout: 5000 })
      await klar.click()
      await traer('0')
      await page.locator('[data-sollys-knapp]').click()
      await page.locator('[data-sollys] label', { hasText: '21. juni' }).click()
      const skyv = page.locator('[data-sollys] input[type="range"]')
      const lys = async (andel) => {
        await skyv.evaluate((el, a) => {
          el.value = String(Math.round(+el.min + (el.max - el.min) * a))
          el.dispatchEvent(new Event('input', { bubbles: true }))
        }, andel)
        await page.waitForTimeout(900)
        const klipp = { x: 40, y: 260, width: 300, height: 200 }
        return { tekst: await skyv.getAttribute('aria-valuetext'), bilde: (await page.screenshot({ clip: klipp })).toString('base64') }
      }
      const morgen = await lys(0.12)
      const middag = await lys(0.5)
      await page.locator('[data-sollys] button[aria-label="Lukk sollys"]').click()
      await klar.waitFor({ timeout: 5000 })
      await page.locator('button[aria-label="Lukk 3D-visning"]').click()
      await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
      if (!/øst/.test(morgen.tekst) || !/sør/.test(middag.tekst)) {
        throw new Error(`sola står feil: «${morgen.tekst}» / «${middag.tekst}»`)
      }
      if (morgen.bilde === middag.bilde) throw new Error('terrenget så likt ut morgen og middag')
      return `${morgen.tekst} → ${middag.tekst}; nålekortet sa «${undertekst}»`
    },
  },
  ...[
    ['mobil', [[328, 687, 1], [328, 687, 1.5], [328, 687, 2]]],
    ['liten og liggende', [[320, 568, 2], [733, 309, 2], [733, 309, 1]]],
  ].map(([skjerm, maal]) => ({
    navn: `3D: knappene følger tekststørrelsen, og kartet er fritt ved siden av Sollys (${skjerm})`,
    domene: 'Viewer3D + Tour3dSollys',
    maksMs: 120_000,
    async kjør(desktop) {
      // Berøring: med mus ligger navigasjonssøyla på høyre side og tar bredde.
      const ctx = await egenKontekst(desktop, { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true })
      const page = await ctx.newPage()
      const linjer = []
      page.on('console', (m) => linjer.push(m.text()))
      try {
        await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'), null, { timeout: 30_000 })
        await lukkDrawer(page)
        await klikkSnarvei(page, 'tre-d')
        const natt = page.locator(SOLMAANE_STEG.map((n) => `button[aria-label="${n}"]`).join(','))
        await ventEllerHopp(natt.first(), 60_000, linjer)
        if (await natt.first().getAttribute('aria-label') === 'Bytt til dag') await natt.first().click()
        const svar = []
        for (const [b, h, skala] of maal) {
          await page.setViewportSize({ width: b, height: h })
          await settSkala3d(page, skala * 100)
          await page.waitForTimeout(300)
          const hvor = `${b}×${h} ved ${skala * 100} %`
          const bilde = async (hva) => {
            if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/3d-${hva}-${b}-${skala * 100}.png` })
          }
          await bilde('knapper')
          const m = await page.evaluate(() => {
            const topp = [...document.querySelectorAll('[data-panelknapp], [aria-label="Lukk 3D-visning"]')].map((e) => e.getBoundingClientRect())
            const bunn = [...document.querySelectorAll('[data-funksjoner] button')].map((e) => e.getBoundingClientRect())
            return {
              topp: topp[0].height,
              overlapp: topp.at(-1).left < topp.at(-2).right,
              utenfor: [...topp, ...bunn].some((r) => r.left < 0 || r.right > innerWidth || r.bottom > innerHeight),
              rader: new Set(bunn.map((r) => Math.round(r.top))).size,
              minst: Math.min(...bunn.map((r) => r.height)),
            }
          })
          if (m.utenfor || m.overlapp) throw new Error(`${hvor}: en knapp er utenfor skjermen eller over en annen`)
          if (m.rader !== 1) throw new Error(`${hvor}: funksjonsknappene står i ${m.rader} rader`)
          if (m.minst < 44) throw new Error(`${hvor}: en knapp er ${Math.round(m.minst)} px høy`)
          if (skala > 1 && m.topp < 54) throw new Error(`${hvor}: toppknappene følger ikke teksten (${Math.round(m.topp)} px)`)
          await page.locator('[data-sollys-knapp]').click({ timeout: KLIKK_3D_MS })
          await page.waitForTimeout(300)
          await bilde('sollys')
          const p = await page.evaluate(() => {
            const el = document.querySelector('[data-sollys]')
            const r = el.getBoundingClientRect()
            const topp = document.querySelector('[data-panelknapp]').getBoundingClientRect().bottom
            const ved = (x, y) => document.elementFromPoint(x, y)?.tagName
            return {
              overTopp: r.top < topp,
              klippet: el.scrollHeight - el.clientHeight,
              hoyre: innerWidth - r.right > 40 ? ved((r.right + innerWidth) / 2, (r.top + r.bottom) / 2) : 'CANVAS',
            }
          })
          if (p.hoyre !== 'CANVAS') throw new Error(`${hvor}: kartet til høyre for Sollys tar ikke imot trykk (${p.hoyre})`)
          if (p.overTopp) throw new Error(`${hvor}: Sollys ligger over toppknappene`)
          if (b > h && p.klippet > 1) throw new Error(`${hvor}: Sollys er klippet med ${p.klippet} px`)
          await page.locator('[data-sollys] button[aria-label="Lukk sollys"]').click({ timeout: KLIKK_3D_MS })
          svar.push(`${hvor}: ${Math.round(m.topp)}/${Math.round(m.minst)} px`)
        }
        return svar.join(', ')
      } finally { await ctx.close().catch(() => {}) }
    },
  })),
  {
    navn: '3D: sollys-panelet sier om fjellene rundt kartet er med',
    domene: 'fjellRundt + Tour3dSollys',
    krever: 'ektekart',
    maksMs: 120_000,
    async kjør(page) {
      await lukkDrawer(page)
      await klikkSnarvei(page, 'tre-d')
      const knapp = page.locator(SOLMAANE_STEG.map((n) => `button[aria-label="${n}"]`).join(','))
      await ventEllerHopp(knapp.first(), 60_000)
      if (await knapp.first().getAttribute('aria-label') === 'Bytt til dag') await knapp.first().click()
      await page.locator('[data-sollys-knapp]').click({ timeout: 20_000 })
      const linje = page.locator('[data-sollys] [data-fjell]')
      if (!await linje.count()) await page.locator('[data-sollys] label', { hasText: '21. juni' }).click()
      const skyv = page.locator('[data-sollys] input[type="range"]')
      const foer = await skyv.inputValue()
      await skyv.focus()
      await page.keyboard.press('ArrowRight')
      if (await skyv.inputValue() === foer) await page.keyboard.press('ArrowLeft')
      if (await skyv.inputValue() === foer) throw new Error('klokka står fast mens fjellene hentes')
      await page.waitForFunction(() => {
        const el = document.querySelector('[data-sollys] [data-fjell]')
        return el && el.dataset.fjell !== 'henter'
      }, null, { timeout: 60_000 })
      const tekst = (await linje.innerText()).trim()
      const svar = await linje.getAttribute('data-fjell')
      await page.locator('[data-sollys] button[aria-label="Lukk sollys"]').click()
      await page.locator('button[aria-label="Lukk 3D-visning"]').click()
      await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
      if (svar === 'uten') {
        await hoppUtenHoydedata('fjellene rundt kartet')
        throw new Error(`fjellene rundt kom ikke: «${tekst}»`)
      }
      return `«${tekst}»`
    },
  },
  {
    navn: '3D: lenken under «Sol i dag» åpner Sollys med en nål på stedet',
    domene: 'ContextMenuSheet + use3dEntry + waypointMarkers',
    krever: 'ektekart',
    maksMs: 120_000,
    async kjør(page) {
      await lukkDrawer(page)
      await apnePunktArk(page)
      const lenke = page.locator('[data-sollys-3d]')
      await ventEllerHopp(lenke, 20_000)
      const boks = await lenke.boundingBox()
      if (boks.height < 44) throw new Error(`lenken er bare ${boks.height} px høy`)
      await lenke.click()
      await page.locator('[data-sollys]').waitFor({ timeout: 60_000 })
      if (await lenke.count()) throw new Error('punkt-arket står fortsatt åpent')
      await page.waitForTimeout(6000)
      if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/sollys-sted.png` })
      const flate = await page.locator('canvas').first().boundingBox()
      // Nåla står med foten midt i bildet.
      const midt = { x: flate.x + flate.width / 2, y: flate.y + flate.height / 2 }
      const kort = page.locator('[data-naal-undertekst]')
      for (const dy of [-10, -20, -30, -45, -60]) {
        await page.mouse.click(midt.x, midt.y + dy)
        if (await kort.waitFor({ timeout: 1200 }).then(() => true, () => false)) break
      }
      if (!await kort.count()) throw new Error('fant ingen nål midt i bildet')
      const tekst = (await kort.locator('xpath=ancestor::*[contains(@class,"rounded-xl")][1]').innerText()).replace(/\s+/g, ' ')
      await page.locator('button[aria-label="Lukk 3D-visning"]').click()
      await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
      return `nåla: «${tekst.slice(0, 80)}»`
    },
  },
  {
    navn: '3D: hvert hus i tettbygde strøk reiser seg, ikke bare de spredte',
    domene: 'husData + kartmodell (hus)',
    krever: 'ektekart',
    maksMs: 120_000,
    async kjør(page) {
      await lukkDrawer(page)
      const lagret = await page.evaluate(() => [...document.querySelectorAll('[data-hus]')]
        .reduce((n, g) => n + g.getAttribute('data-hus').split(';').length, 0))
      if (lagret < 1000) throw new Error(`kartet bærer bare ${lagret} hus i bymassen`)
      await klikkSnarvei(page, 'tre-d')
      await page.waitForFunction((n) => Number(document.querySelector('[data-antall-hus]')?.dataset.antallHus) >= n,
        lagret, { timeout: 90_000 }).catch(async () => {
        await hoppUtenHoydedata('husene i 3D')
        throw new Error(`3D tegnet ${await page.locator('[data-antall-hus]').getAttribute('data-antall-hus')} hus, kartet bærer ${lagret}`)
      })
      const tegnet = await page.locator('[data-antall-hus]').getAttribute('data-antall-hus')
      await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
      await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
      return `${tegnet} hus i 3D, ${lagret} av dem fra bymassen`
    },
  },
  {
    navn: '3D: husene får målt høyde, og husker den uten nett',
    domene: 'husHoyder + kartmodell (hus)',
    krever: 'ektekart',
    maksMs: 150_000,
    async kjør(page) {
      const DOM = /hoyde-dom-nhm/
      const { writeArrayBuffer } = await import('geotiff')
      const tiff = Buffer.from(await writeArrayBuffer(new Float32Array(200 * 200).fill(600), { width: 200, height: 200 }))
      let hentet = 0
      await tomLager(page, 'dom5:')
      await page.route(DOM, (r) => {
        hentet++
        return r.fulfill({ body: tiff, contentType: 'image/tiff', headers: { 'access-control-allow-origin': '*' } })
      })
      const apne = async () => {
        await klikkSnarvei(page, 'tre-d')
        await page.waitForFunction(() => {
          const d = document.querySelector('[data-antall-hus]')?.dataset
          return d && Number(d.antallHus) > 0 && d.maalteHus === d.antallHus
        }, null, { timeout: 60_000 }).catch(async () => {
          await hoppUtenHoydedata('hushøydene')
          const el = page.locator('[data-antall-hus]')
          throw new Error(`${await el.getAttribute('data-maalte-hus')} av ${await el.getAttribute('data-antall-hus')} hus er målt (${hentet} ruter hentet)`)
        })
        const antall = await page.locator('[data-antall-hus]').getAttribute('data-antall-hus')
        await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
        return antall
      }
      await lukkDrawer(page)
      const antall = await apne()
      const ruter = hentet
      if (!ruter) throw new Error('overflatemodellen ble aldri spurt')
      await page.unroute(DOM)
      await page.route(DOM, (r) => { hentet++; return r.abort() })
      await apne()
      if (hentet !== ruter) throw new Error(`andre gang ble ${hentet - ruter} ruter hentet på nytt`)
      return `${antall} hus målt fra ${ruter} ruter, og igjen uten nett`
    },
  },
  {
    navn: '3D: broene fra kartet og vegdatabanken får form, nål og kort med lenke, og huskes uten nett',
    domene: 'nvdbBruer + stibruer + bruModell + Tour3dFeatureCard',
    krever: 'ektekart',
    maksMs: 150_000,
    async kjør(page) {
      const NVDB = /nvdbapiles\.atlas\.vegvesen\.no/
      const { wgs84ToUtm32 } = await import('../src/lib/utm.js')
      const { DEMOKART_SENTER } = await import('../src/lib/demokart.js')
      const { e, n } = wgs84ToUtm32(DEMOKART_SENTER.lat, DEMOKART_SENTER.lon)
      const objekt = (id, navn, type, lengde, nord, mer = {}) => {
        const wkt = `LINESTRING Z (${e - lengde / 2} ${n + nord} 400, ${e + lengde / 2} ${n + nord} 400)`
        return {
          id,
          egenskaper: Object.entries({
            Navn: navn, Byggverkstype: type, Brukategori: 'Vegbru', Status: 'Trafikkert ', Lengde: lengde, ...mer,
          }).map(([k, verdi]) => ({ navn: k, verdi })),
          geometri: { wkt, egengeometri: false },
          lokasjon: { geometri: { wkt } },
        }
      }
      await tomLager(page, 'bruer1:')
      const objekter = [
        objekt(11, 'Røykbrua', 'Hengebru (731)', 600, 0, { 'Lengste spenn': 400, Materialtype: 'Stål', Byggeår: 1999 }),
        objekt(12, 'Småbrua', 'Platebru (211)', 12, 300),
        objekt(13, 'Kulverten', 'Kulvert, plassp (111)', 12, -300),
      ]
      let hentet = 0
      const medNett = (r) => {
        hentet++
        return r.fulfill({ json: { objekter, metadata: {} }, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } })
      }
      const utenNett = (r) => { hentet++; return r.abort() }
      const antall = () => page.locator('[data-antall-bruer]').getAttribute('data-antall-bruer').then(Number)
      const apne = async (minst) => {
        await klikkSnarvei(page, 'tre-d')
        await page.waitForFunction((n) => Number(document.querySelector('[data-antall-bruer]')?.dataset.antallBruer) >= n,
          minst, { timeout: 60_000 }).catch(async () => {
          await hoppUtenHoydedata('broene i 3D')
          throw new Error(`3D tegnet ${await antall()} broer, ventet minst ${minst}`)
        })
        return antall()
      }
      const lukk = async () => {
        await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
      }
      await lukkDrawer(page)
      await page.route(NVDB, utenNett)
      const stibroer = await apne(1)
      await lukk()
      await page.unroute(NVDB)
      await page.route(NVDB, medNett)
      const alle = await apne(stibroer + 2)
      if (alle !== stibroer + 2) throw new Error(`3D tegnet ${alle} broer, ventet ${stibroer} fra kartet og 2 fra vegdatabanken`)
      const dag = page.locator('button[aria-label="Bytt til dag"]')
      if (await dag.count()) await dag.click({ timeout: KLIKK_3D_MS })
      await page.locator('[data-panelknapp]').first().click({ timeout: KLIKK_3D_MS })
      await page.locator('[data-velg-typer]').click({ timeout: KLIKK_3D_MS })
      await page.locator('#tour3d-naaletyper button', { hasText: 'Fjern alle' }).click({ timeout: KLIKK_3D_MS })
      const type = page.locator('#tour3d-naaletyper [role="checkbox"]', { hasText: 'Broer' })
      if (!/[1-9]\d*$/.test((await type.innerText()).trim())) throw new Error(`nåletypen sier «${await type.innerText()}», ventet minst én nål`)
      await type.click({ timeout: KLIKK_3D_MS })
      await page.locator('[data-panelknapp]').first().click({ timeout: KLIKK_3D_MS })
      const kort = page.locator('[data-bru-kort]')
      const flate = await page.locator('canvas').first().boundingBox()
      const let_ = async () => {
        for (const dy of [0, -20, -40, -60, -80, -100, -130, 20, 40, 60, 90]) {
          await page.mouse.click(flate.x + flate.width / 2, flate.y + flate.height / 2 + dy)
          if (await kort.waitFor({ timeout: 900 }).then(() => true, () => false)) return
        }
        throw new Error('fant ikke broen midt i bildet')
      }
      await let_()
      const tekst = (await kort.innerText()).replace(/\s+/g, ' ')
      for (const bit of ['600 m', '400 m', 'Stål', '1999', 'Anslått', 'tårnene og kablene']) {
        if (!tekst.includes(bit)) throw new Error(`kortet mangler «${bit}»: ${tekst}`)
      }
      const undertekst = await page.locator('[data-naal-undertekst]').innerText()
      if (!undertekst.includes('Hengebro')) throw new Error(`kortet sier «${undertekst}»`)
      const lenke = kort.locator('a')
      if (await lenke.getAttribute('href') !== 'https://vegkart.atlas.vegvesen.no/#valgt:11:60') throw new Error('lenken peker feil')
      if ((await lenke.boundingBox()).height < 44) throw new Error('lenken er for lav å treffe')
      await page.waitForTimeout(2500)
      if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/bro.png` })
      await page.locator('[data-panelknapp]').first().click({ timeout: KLIKK_3D_MS })
      const bryter = page.locator('[data-lag="bruer"]')
      await bryter.click({ timeout: KLIKK_3D_MS })
      if (await bryter.getAttribute('aria-checked') !== 'false') throw new Error('broene lar seg ikke slå av')
      await bryter.click({ timeout: KLIKK_3D_MS })
      await page.locator('[data-velg-typer]').click({ timeout: KLIKK_3D_MS })
      await page.locator('#tour3d-naaletyper button', { hasText: 'Velg alle' }).click({ timeout: KLIKK_3D_MS })
      await lukk()
      await page.unroute(NVDB)
      const forste = hentet
      await page.route(NVDB, utenNett)
      await apne(stibroer + 2)
      await lukk()
      await page.unroute(NVDB)
      if (hentet !== forste) throw new Error('broene ble hentet på nytt selv om de var lagret')
      return `«${undertekst}», ${stibroer} broer fra kartet og 2 av 3 objekter fra vegdatabanken, og igjen uten nett`
    },
  },
  {
    navn: 'broen man trykker på i 2D viser vegdatabankens opplysninger, og lenken åpner den i 3D',
    domene: 'useBruHer + BruInfo + nvdbBruer',
    maksMs: 120_000,
    async kjør(page) {
      const NVDB = /nvdbapiles\.atlas\.vegvesen\.no/
      const TERRENG = /wcs\.geonorge\.no/
      const { writeArrayBuffer } = await import('geotiff')
      await tomLager(page, 'bruer1:')
      await page.waitForSelector('svg.isom-map', { timeout: 20_000 })
      const meta = JSON.parse(await page.evaluate(async (u) => {
        const tekst = await (await fetch(u)).text()
        return new DOMParser().parseFromString(tekst, 'image/svg+xml').documentElement.getAttribute('data-meta')
      }, `${BASE}/maps/vardasen.svg`))
      const e = meta.utmBbox.minE + meta.widthM / 2, n = meta.utmBbox.minN + meta.heightM / 2
      const { x, y } = await page.evaluate(() => {
        const svg = document.querySelector('svg.isom-map')
        const { width, height } = svg.viewBox.baseVal
        const p = new DOMPoint(width / 2, height / 2).matrixTransform(svg.getScreenCTM())
        return { x: p.x, y: p.y }
      })
      const wkt = `LINESTRING Z (${e - 100} ${n} 300, ${e + 100} ${n} 300)`
      const verdier = {
        Navn: 'Røykbrua', Byggverkstype: 'Fagverksbru (621)', Brukategori: 'Vegbru', Status: 'Trafikkert ',
        Lengde: 200, 'Lengste spenn': 60, Materialtype: 'Stål', Byggeår: 1913,
      }
      const objekt = {
        id: 21, egenskaper: Object.entries(verdier).map(([navn, verdi]) => ({ navn, verdi })),
        geometri: { wkt, egengeometri: false }, lokasjon: { geometri: { wkt } },
      }
      await page.route(NVDB, (r) => r.fulfill({
        json: { objekter: [objekt], metadata: {} },
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      }))
      await page.route(TERRENG, async (r) => {
        const q = new URL(r.request().url()).searchParams
        const [w, h] = [Number(q.get('WIDTH')), Number(q.get('HEIGHT'))]
        if (!w || !h) return r.abort()
        const body = Buffer.from(await writeArrayBuffer(new Float32Array(w * h).fill(290), { width: w, height: h }))
        return r.fulfill({ body, contentType: 'image/tiff', headers: { 'access-control-allow-origin': '*' } })
      })
      try {
        await lukkDrawer(page)
        const info = page.locator('[data-bru-her]')
        await page.mouse.click(x, y, { button: 'right' })
        await info.getByText('Røykbrua').waitFor({ timeout: 10_000 }).catch(() => { throw new Error('punkt-arket viser ikke broen') })
        const tekst = (await info.innerText()).replace(/\s+/g, ' ')
        for (const bit of ['Fagverksbro', '200 m', '60 m', 'Stål', '1913', 'Statens vegvesen']) {
          if (!tekst.includes(bit)) throw new Error(`broinfoen mangler «${bit}»: ${tekst}`)
        }
        if (await info.locator('a').getAttribute('href') !== 'https://vegkart.atlas.vegvesen.no/#valgt:21:60') throw new Error('lenken til Vegkart peker feil')
        const lenke = info.locator('[data-bru-3d]')
        if ((await lenke.boundingBox()).height < 44) throw new Error('lenken til 3D er for lav å treffe')
        if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/bru-2d.png` })
        await lenke.click()
        await page.waitForFunction(() => Number(document.querySelector('[data-antall-bruer]')?.dataset.antallBruer) > 0, null, { timeout: 60_000 })
        if (await page.locator('[data-sollys]').count()) throw new Error('Sollys åpnet seg, det hører til den andre lenken')
        await page.waitForTimeout(3000)
        if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/bru-3d.png` })
        await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
        return tekst
      } finally {
        await page.unroute(NVDB).catch(() => {})
        await page.unroute(TERRENG).catch(() => {})
      }
    },
  },
  {
    navn: '3D: kjente bygg står på kartet, har lenke fra 2D, kan slås av, og roterer i «Om»',
    domene: 'landemerker + LandemerkeListe',
    maksMs: 150_000,
    async kjør(page) {
      const { LANDEMERKER } = await import('../src/lib/landemerker/register.js')
      const { writeArrayBuffer } = await import('geotiff')
      const slottet = LANDEMERKER.find((l) => l.id === 'slottet')
      const KART = '**/maps/vardasen.svg*'
      const TERRENG = /wcs\.geonorge\.no/
      // Det innebygde kartet flyttes til Slottsparken, og terrenget er flatt. Da trengs ikke Kartverket.
      await page.route(KART, async (r) => {
        const svar = await r.fetch()
        const tekst = await svar.text()
        const tall = (k) => Number(tekst.match(new RegExp(`"${k}":\\s*([\\d.]+)`))[1])
        const hjorne = {
          minE: slottet.midt[0] - tall('widthM') / 2, maxE: slottet.midt[0] + tall('widthM') / 2,
          minN: slottet.midt[1] - tall('heightM') / 2, maxN: slottet.midt[1] + tall('heightM') / 2,
        }
        return r.fulfill({
          response: svar,
          body: tekst.replace(/"(minE|maxE|minN|maxN)":\s*[\d.]+/g, (_, k) => `"${k}":${hjorne[k]}`),
        })
      })
      await page.route(TERRENG, async (r) => {
        const q = new URL(r.request().url()).searchParams
        const [w, h] = [Number(q.get('WIDTH')), Number(q.get('HEIGHT'))]
        if (!w || !h) return r.abort()
        const body = Buffer.from(await writeArrayBuffer(new Float32Array(w * h).fill(34.5), { width: w, height: h }))
        return r.fulfill({ body, contentType: 'image/tiff', headers: { 'access-control-allow-origin': '*' } })
      })
      try {
        await page.reload({ waitUntil: 'domcontentloaded' })
        await page.waitForSelector('svg.isom-map', { timeout: 20_000 })
        await page.waitForTimeout(1500)
        await lukkDrawer(page)
        const [x, y] = await page.evaluate(() => {
          const svg = document.querySelector('svg.isom-map')
          const { width, height } = svg.viewBox.baseVal
          const p = new DOMPoint(width / 2, height / 2).matrixTransform(svg.getScreenCTM())
          return [p.x, p.y]
        })
        const lenke = page.locator('[data-landemerke-3d]')
        await page.mouse.click(x, y, { button: 'right' })
        await lenke.waitFor({ timeout: 8000 }).catch(() => { throw new Error(`ingen lenke til 3D ved ${Math.round(x)}, ${Math.round(y)}`) })
        await lenke.scrollIntoViewIfNeeded()
        const tekst = (await lenke.innerText()).trim()
        if (tekst !== 'Se Slottet i 3D') throw new Error(`lenken sier «${tekst}»`)
        if ((await lenke.boundingBox()).height < 44) throw new Error('lenken er for lav å treffe')
        await lenke.click()
        await page.waitForFunction(() => Number(document.querySelector('[data-landemerker]')?.dataset.landemerker) > 0, null, { timeout: 60_000 })
        const antall = await page.locator('[data-landemerker]').getAttribute('data-landemerker')
        if (await page.locator('[data-sollys]').count()) throw new Error('Sollys åpnet seg, det hører til den andre lenken')
        if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/landemerke.png` })
        await page.locator('[data-panelknapp]').first().click({ timeout: KLIKK_3D_MS })
        const bryter = page.locator('[data-lag="landemerker"]')
        if (await bryter.getAttribute('aria-checked') !== 'true') throw new Error('Kjente bygg er ikke på fra start')
        await bryter.click({ timeout: KLIKK_3D_MS })
        if (await bryter.getAttribute('aria-checked') !== 'false') throw new Error('Kjente bygg lar seg ikke slå av')
        await bryter.click({ timeout: KLIKK_3D_MS })
        await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })

        const tilbake = page.url()
        await page.goto(`${BASE}/om`, { waitUntil: 'domcontentloaded' })
        await page.locator('summary', { hasText: 'Kjente bygg i 3D' }).click()
        const liste = page.locator('[data-landemerkeliste]')
        await liste.locator('input').fill('oslo kongelige')
        if (await liste.locator('[data-bygg]').count() !== 1) throw new Error('søket på «oslo kongelige» ga ikke ett bygg')
        await liste.locator('[data-bygg="slottet"]').click()
        await liste.locator('[data-landemerke-viser="klar"]').waitFor({ timeout: 60_000 })
        await liste.getByRole('button', { name: 'Stopp rotasjonen' }).click()
        await liste.getByRole('button', { name: 'Roter bygget' }).waitFor({ timeout: 4000 })
        await page.waitForTimeout(1500)
        if (process.env.ROYK_BILDER) await liste.screenshot({ path: `${process.env.ROYK_BILDER}/landemerke-om.png` })
        await liste.locator('[data-bygg="slottet"]').click()
        if (await page.locator('canvas').count()) throw new Error('3D ble ikke ryddet da bygget ble lukket')
        await page.unroute(KART)
        await page.goto(tilbake, { waitUntil: 'domcontentloaded' })
        return `«${tekst}», ${antall} bygg på arket, av og på i Kartlag, og rotasjon med stoppknapp i «Om»`
      } finally {
        await page.unroute(KART).catch(() => {})
        await page.unroute(TERRENG).catch(() => {})
      }
    },
  },
  {
    navn: '3D: skyggene fra hus og trær kommer ved innzooming og følger sola, grovt i draget og skarpt når den står',
    domene: 'modellSkygge',
    krever: 'ektekart',
    maksMs: 120_000,
    async kjør(page) {
      const glFeil = []
      page.on('console', (m) => { if (/THREE\.WebGL(Program|Renderer|State)/.test(m.text())) glFeil.push(m.text()) })
      await lukkDrawer(page)
      await klikkSnarvei(page, 'tre-d')
      const knapp = page.locator(SOLMAANE_STEG.map((n) => `button[aria-label="${n}"]`).join(','))
      await ventEllerHopp(knapp.first(), 60_000)
      if (await knapp.first().getAttribute('aria-label') === 'Bytt til dag') await knapp.first().click({ timeout: KLIKK_3D_MS })
      const vent = (v) => page.waitForFunction(
        (x) => document.querySelector('[data-modell-skygge]')?.dataset.modellSkygge === x, v, { timeout: 60_000 },
      ).catch(async () => { throw new Error(`skyggene er «${await page.locator('[data-antall-hus]').getAttribute('data-modell-skygge')}», ventet «${v}»`) })
      await page.waitForFunction(() => Number(document.querySelector('[data-antall-hus]')?.dataset.antallHus) > 0, null, { timeout: 60_000 })
      await page.waitForTimeout(1500)
      const iOversikt = await page.locator('[data-antall-hus]').getAttribute('data-modell-skygge')
      if (iOversikt) throw new Error(`skyggene er tegnet i oversikten («${iOversikt}»), før hus og trær vises`)
      await page.mouse.move(195, 420)
      for (let i = 0; i < 60; i++) { await page.mouse.wheel(0, -240); await page.waitForTimeout(40) }
      await vent('skarp')
      await page.locator('[data-sollys-knapp]').click({ timeout: KLIKK_3D_MS })
      await page.locator('[data-sollys] label', { hasText: '21. juni' }).click({ timeout: KLIKK_3D_MS })
      // Et drag i klokka: sola flyttes oftere enn skyggene rekker å bli skarpe.
      await page.evaluate(() => {
        const el = document.querySelector('[data-sollys] input[type="range"]')
        let i = 0
        window.__dra = setInterval(() => {
          el.value = String(Math.round(+el.min + (el.max - el.min) * (0.3 + 0.004 * (i++ % 100))))
          el.dispatchEvent(new Event('input', { bubbles: true }))
        }, 60)
      })
      await vent('grov')
      await page.evaluate(() => clearInterval(window.__dra))
      await vent('skarp')
      if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/modellskygge.png` })
      await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
      await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
      if (glFeil.length) throw new Error(`WebGL-feil: ${glFeil[0].slice(0, 300)}`)
      return 'ingen i oversikten → skarp tett på → grov i draget → skarp'
    },
  },
  {
    navn: 'et kart som låste forrige økt, åpnes ikke av seg selv — forsiden sier fra og gir loggen',
    domene: 'frysvakt + router + FrysVarsel',
    async kjør(page) {
      const kart = page.url()
      const id = await page.evaluate(() => localStorage.getItem('lende-last-map'))
      const merke = () => page.evaluate(() => JSON.parse(localStorage.getItem('lende-frys-merke') ?? 'null'))
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('lende-frys-merke') ?? 'null')?.steg === 'i bruk',
        null, { timeout: 20_000 })
      if ((await merke()).id !== id) throw new Error('merket gjelder ikke kartet som står åpent')
      // En vanlig lukking skal ikke se ut som en frys. 404-siden skriver ikke noe merke.
      await page.goto(`${BASE}/finnes-ikke`, { waitUntil: 'domcontentloaded' })
      if (await merke()) throw new Error('merket sto igjen etter en vanlig lukking')
      await page.evaluate((id) => {
        localStorage.setItem('lende-last-mode', 'kart')
        localStorage.setItem('lende-last-map', id)
        localStorage.setItem('lende-frys-merke', JSON.stringify({ id, navn: 'Oslo', steg: 'leser kartfila', t: Date.now() - 60_000 }))
      }, id)
      try {
        await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
        const varsel = page.locator('[data-frysvarsel]')
        await varsel.waitFor({ state: 'visible', timeout: 15_000 })
        if (!(await varsel.innerText()).includes('«Oslo» svarte ikke sist')) throw new Error('varselet navngir ikke kartet')
        if (await page.locator('svg.isom-map').count()) throw new Error('kartet ble åpnet likevel')
        const logg = await page.evaluate(() => localStorage.getItem('lende-perflog') ?? '')
        if (!logg.includes('[frys] forrige økt svarte ikke')) throw new Error('loggen sier ikke hva som skjedde')
        if ((await varsel.innerText()).includes('ligger fortsatt i listen')) throw new Error('varselet lover et kart som ikke er lagret')
        const meta = (gjor) => page.evaluate((gjor) => new Promise((ok, nei) => {
          const r = indexedDB.open('lende-maps')
          r.onerror = () => nei(r.error)
          r.onsuccess = () => {
            const t = r.result.transaction('meta', 'readwrite')
            if (gjor === 'legg') t.objectStore('meta').put({ id: 'royk-frys', navn: 'Oslo', opprettet: 1, antallStier: 0 })
            else t.objectStore('meta').delete('royk-frys')
            t.oncomplete = () => { r.result.close(); ok() }
          }
        }), gjor)
        await meta('legg')
        try {
          await page.evaluate(() => localStorage.setItem('lende-frys-merke',
            JSON.stringify({ id: 'royk-frys', navn: 'Oslo', steg: 'i bruk', t: Date.now() - 60_000 })))
          await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' })
          await varsel.getByText('ligger fortsatt i listen').waitFor({ state: 'visible', timeout: 10_000 })
        } finally { await meta('slett') }
        await page.evaluate(() => {
          window.__tx = IDBDatabase.prototype.transaction
          IDBDatabase.prototype.transaction = () => { throw new Error('røyk: lageret svarer ikke') }
        })
        await page.locator('[data-hjem-nytt]').click()
        await page.waitForURL(/\/nytt/)
        await page.goBack()
        const feil = page.locator('[data-lista-feil]')
        await feil.waitFor({ state: 'visible', timeout: 10_000 })
        if (await page.getByText('Ingen egne kart ennå').count()) throw new Error('en lesefeil ser ut som en tom liste')
        await page.evaluate(() => { IDBDatabase.prototype.transaction = window.__tx })
        await feil.getByRole('button', { name: 'Prøv igjen' }).click()
        await feil.waitFor({ state: 'detached', timeout: 10_000 })
      } finally {
        await page.goto(kart, { waitUntil: 'domcontentloaded' })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'), null, { timeout: 30_000 })
        await lukkDrawer(page)
      }
      return 'forsiden i stedet for kartet, med varsel og logglinje; en lesefeil i lista sies fra om og kan prøves igjen'
    },
  },
  {
    navn: 'uten eget valg følger teksten nettleserens skriftstørrelse, og et eget valg går foran',
    domene: 'systemSkrift + useUiTextScale + UtseendeInnhold',
    async kjør(page) {
      const cdp = await page.context().newCDPSession(page)
      const last = async () => {
        await page.reload({ waitUntil: 'domcontentloaded' })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'), null, { timeout: 30_000 })
        await lukkDrawer(page)
      }
      const lesSkala = () => page.evaluate(() =>
        [getComputedStyle(document.documentElement).getPropertyValue('--ui-skala').trim(),
          getComputedStyle(document.documentElement).fontSize].join(' '))
      const krev = async (hva, ventet) => {
        const fikk = await lesSkala()
        if (fikk !== ventet) throw new Error(`${hva}: «${fikk}», ventet «${ventet}»`)
      }
      try {
        await page.evaluate(() => localStorage.removeItem('lende-ui-text-scale'))
        await cdp.send('Page.setFontSizes', { fontSizes: { standard: 24, fixed: 20 } })
        await last()
        await krev('nettleser på 24 px', '1.5 16px')
        await page.evaluate(() => localStorage.setItem('lende-ui-text-scale', '1.2'))
        await last()
        await krev('eget valg 120 %', '1.2 16px')
        const ark = await åpneUtseende(page)
        await ark.locator('[data-folg-system]').click({ timeout: 10_000 })
        await krev('tilbake til enhetens', '1.5 16px')
      } finally {
        await cdp.send('Page.setFontSizes', { fontSizes: { standard: 16, fixed: 13 } })
        await page.evaluate(() => localStorage.setItem('lende-ui-text-scale', '1'))
        await last()
      }
      return '24 px → 150 %, eget valg 120 % går foran, og «Følg enhetens» gir 150 %'
    },
  },
  {
    navn: '«Nytt turkart» på 200 % tekst: hele utsnittet står i minikartet, i alle formater og bredder',
    domene: 'MapPickerContent (forhåndsvisning) + AppModal',
    async kjør(page) {
      await page.evaluate(() => localStorage.setItem('lende-ui-text-scale', '2'))
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => !!document.querySelector('svg.isom-map'), null, { timeout: 30_000 })
      await lukkDrawer(page)
      await page.locator('button[aria-label="Åpne meny"]').click({ timeout: 10_000 })
      await page.locator('aside[aria-label="Hovedmeny"] .am-cta-tittel', { hasText: 'Nytt turkart' }).click({ timeout: 10_000 })
      const dialog = page.locator('[role="dialog"][aria-label="Nytt turkart"]')
      await dialog.locator('[data-utsnitt-ramme]').waitFor({ timeout: 10_000 })
      const feil = []
      let malt = 0
      for (const format of ['Kvadratisk', 'Stående', 'Liggende']) {
        await dialog.getByRole('radio', { name: format }).click()
        for (const andel of [0, 0.3, 0.6, 1]) {
          await dialog.locator('[data-bredde-skyv]').evaluate((el, a) => {
            el.value = String(+el.min + (el.max - el.min) * a)
            el.dispatchEvent(new Event('input', { bubbles: true }))
          }, andel)
          await page.waitForTimeout(300)
          const m = await dialog.evaluate((d) => {
            const r = d.querySelector('[data-utsnitt-ramme]').getBoundingClientRect()
            const k = d.querySelector('[data-utsnitt-kart]').getBoundingClientRect()
            return {
              inne: r.left > k.left && r.right < k.right && r.top > k.top && r.bottom < k.bottom,
              andel: Math.max(r.width, r.height) / k.width,
            }
          })
          malt++
          if (!m.inne || m.andel < 0.5) feil.push(`${format} ${andel}: ${Math.round(m.andel * 100)} %`)
        }
      }
      const tittel = await dialog.locator('h2').evaluate((h) => h.scrollWidth <= h.clientWidth + 1)
      if (!tittel) feil.push('tittelen er kuttet')
      await page.evaluate(() => localStorage.setItem('lende-ui-text-scale', '1'))
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => !!document.querySelector('svg.isom-map'), null, { timeout: 30_000 })
      await lukkDrawer(page)
      if (feil.length) throw new Error(feil.join('; '))
      return `${malt} utsnitt, alle hele`
    },
  },
  {
    navn: 'to fingre opp skråstiller 2D-kartet, gestene virker der, og 3D åpner bare på knappen',
    domene: 'kamera + vippBro + SkraaValg + freeRig',
    krever: 'ektekart',
    async kjør(page) {
      const ctx = await egenKontekst(page, { viewport: { width: 390, height: 780 }, hasTouch: true })
      // 3D følger klokka, og sveipet ned gjelder dagmodus.
      await ctx.addInitScript((maal) => {
        const Ekte = Date, delta = maal - Ekte.now()
        window.Date = class extends Ekte {
          constructor(...a) { super(...(a.length ? a : [Ekte.now() + delta])) }
          static now() { return Ekte.now() + delta }
        }
      }, Date.UTC(2026, 5, 15, 10, 0, 0))
      try {
        const p = await ctx.newPage()
        const linjer = []
        p.on('console', (m) => linjer.push(m.text()))
        await p.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await ventPåFerdigKart(p)
        const cdp = await ctx.newCDPSession(p)
        const bilde = (navn) => (process.env.ROYK_BILDER
          ? p.screenshot({ path: `${process.env.ROYK_BILDER}/skraa-${navn}.png` }) : null)
        const blikk = () => p.evaluate(() => {
          const k = document.querySelector('[data-kartflate]').kartflate.kamera
          return { x: k.cx, y: k.cy, m: k.pxPerM, r: k.r, vipp: k.vipp, reist: k.reist }
        })
        // Tidsstemplene settes selv: treg tegning i CI skal ikke gjøre et raskt sveip rolig.
        const spill = async (steg, { msPerSteg = 40 } = {}) => {
          let t = Date.now() / 1000
          for (const [type, punkter] of steg) {
            await cdp.send('Input.dispatchTouchEvent', {
              type, timestamp: (t += msPerSteg / 1000),
              touchPoints: punkter.map(([x, y], id) => ({ x, y, id })),
            })
            if (type === 'touchMove') await p.waitForTimeout(20)
          }
        }
        const dra = (fra, til, valg) => {
          const par = (y) => [[130, y], [260, y + 8]]
          return spill([
            ['touchStart', par(fra).slice(0, 1)], ['touchStart', par(fra)],
            ...Array.from({ length: 6 }, (_, i) => ['touchMove', par(fra + ((til - fra) * (i + 1)) / 6)]),
            ['touchEnd', []],
          ], valg)
        }
        await p.evaluate(() => {
          const k = document.querySelector('[data-kartflate]').kartflate.kamera
          k.gaTil({ x: k.breddeM * 0.45, y: k.hoydeM * 0.55, s: 2.2, r: 0.5, ms: 0 })
        })
        await p.waitForTimeout(400)
        const start = await blikk()
        const sammeSted = (b, hva) => {
          const flyttPx = Math.hypot(b.x - start.x, b.y - start.y) * start.m
          if (flyttPx > 8 || Math.abs(b.m / start.m - 1) > 0.03 || Math.abs(b.r - start.r) > 0.03) {
            throw new Error(`${hva}: ${JSON.stringify({ start, b })}`)
          }
          return flyttPx
        }

        await dra(520, 465)
        await p.waitForTimeout(500)
        if ((await blikk()).vipp !== 0) throw new Error('et kort drag skal legge kartet flatt igjen')

        await dra(520, 340)
        await p.waitForSelector('[data-skraa-valg]', { timeout: 5_000 })
        await p.waitForTimeout(700)
        const skraa = await blikk()
        if (skraa.reist !== 1) throw new Error(`kartet ble ikke stående skrått (${skraa.reist})`)
        sammeSted(skraa, 'skråstillingen flyttet kartet')
        if (await p.locator('canvas').count()) throw new Error('skrått kart åpnet 3D')
        await bilde('kart')

        // Kameraets regning og nettleserens tegning skal være enige i hele bildet,
        // og det skal stå kart helt øverst.
        const avvik = await p.evaluate(() => {
          const { kartflate } = document.querySelector('[data-kartflate]')
          const { kamera, svg } = kartflate
          const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
          c.setAttribute('r', '0.5')
          svg.append(c)
          const flate = kamera.flate.getBoundingClientRect()
          let verst = 0
          for (const [px, py] of [[20, 90], [370, 90], [195, 390], [20, 760], [370, 760]]) {
            const [x, y] = kamera.tilKart(px, py)
            c.setAttribute('cx', x)
            c.setAttribute('cy', y)
            const r = c.getBoundingClientRect()
            verst = Math.max(verst, Math.hypot(r.x + r.width / 2 - flate.x - px, r.y + r.height / 2 - flate.y - py))
          }
          c.remove()
          return verst
        })
        if (avvik > 1.5) throw new Error(`punkt på skrått kart bommer med ${avvik.toFixed(1)} px`)

        // Fingeren skal holde på samme kartpunkt, også øverst der bakken er lengst unna.
        const under = (x, y) => p.evaluate(([px, py]) => {
          const k = document.querySelector('[data-kartflate]').kartflate.kamera
          const f = k.flate.getBoundingClientRect()
          return k.tilKart(px - f.x, py - f.y)
        }, [x, y])
        const skjermAvvik = async (a, x, y) => {
          const b = await p.evaluate(([mx, my]) => {
            const k = document.querySelector('[data-kartflate]').kartflate.kamera
            const f = k.flate.getBoundingClientRect(), [sx, sy] = k.tilSkjerm(mx, my)
            return [sx + f.x, sy + f.y]
          }, a)
          return Math.hypot(b[0] - x, b[1] - y)
        }
        const grep = await under(120, 200)
        await spill([
          ['touchStart', [[120, 200]]],
          ...Array.from({ length: 8 }, (_, i) => ['touchMove', [[120 + (i + 1) * 15, 200 + (i + 1) * 20]]]),
          ['touchMove', [[240, 360]]],
        ])
        const dragAvvik = await skjermAvvik(grep, 240, 360)
        await p.waitForTimeout(120)
        await spill([['touchEnd', []]])
        await p.waitForTimeout(500)
        if (dragAvvik > 12) throw new Error(`kartet slapp fingeren under drag (${dragAvvik.toFixed(1)} px)`)

        const forKnip = await blikk()
        const midt = await under(195, 300)
        await spill([
          ['touchStart', [[165, 300]]], ['touchStart', [[165, 300], [225, 300]]],
          ...Array.from({ length: 6 }, (_, i) => ['touchMove', [[165 - (i + 1) * 10, 300], [225 + (i + 1) * 10, 300]]]),
          ['touchEnd', []],
        ])
        const knipAvvik = await skjermAvvik(midt, 195, 300)
        await p.waitForTimeout(500)
        const etterKnip = await blikk()
        if (etterKnip.m < forKnip.m * 1.5 || etterKnip.reist !== 1 || etterKnip.vipp <= forKnip.vipp || knipAvvik > 12) {
          throw new Error(`knip på skrått kart virker ikke: ${JSON.stringify({ forKnip, etterKnip, knipAvvik })}`)
        }

        // Vinkelen følger zoomen: et knip ut reiser kartet mot flatt under fingrene.
        const midtUt = await under(195, 420)
        await spill([
          ['touchStart', [[60, 420]]], ['touchStart', [[60, 420], [330, 420]]],
          ...Array.from({ length: 10 }, (_, i) => ['touchMove', [[60 + (i + 1) * 11, 420], [330 - (i + 1) * 11, 420]]]),
          ['touchEnd', []],
        ])
        const utAvvik = await skjermAvvik(midtUt, 195, 420)
        await p.waitForTimeout(500)
        const etterUt = await blikk()
        if (etterUt.reist !== 1 || etterUt.vipp >= etterKnip.vipp * 0.8 || utAvvik > 12) {
          throw new Error(`knip ut skal reise kartet: ${JSON.stringify({ etterKnip, etterUt, utAvvik })}`)
        }

        await dra(340, 520)
        await p.waitForTimeout(600)
        if ((await blikk()).vipp !== 0 || await p.locator('[data-skraa-valg]').count()) {
          throw new Error('to fingre ned la ikke kartet flatt')
        }

        // Samme vei uten gesten: tast, knapp og Escape.
        await p.locator('[role="application"]').focus()
        await p.keyboard.press('v')
        await p.waitForTimeout(500)
        if ((await blikk()).reist !== 1) throw new Error('V skråstilte ikke kartet')
        const boks = await p.locator('[data-skraa-valg] button').evaluateAll((b) => b.map((x) => x.getBoundingClientRect().height))
        if (boks.length !== 2 || boks.some((h) => h < 44)) throw new Error(`knappene er for små: ${boks}`)
        await p.getByRole('button', { name: 'Flatt kart' }).click()
        await p.waitForTimeout(500)
        if ((await blikk()).vipp !== 0) throw new Error('«Flatt kart» virket ikke')
        await p.keyboard.press('v')
        await p.keyboard.press('Escape')
        await p.waitForTimeout(500)
        if ((await blikk()).vipp !== 0) throw new Error('Escape la ikke kartet flatt')

        await p.evaluate(({ x, y, m, r }) => {
          const k = document.querySelector('[data-kartflate]').kartflate.kamera
          k.gaTil({ x, y, s: m / k.fit, r, ms: 0 })
        }, start)
        await p.waitForTimeout(400)

        // Sveipet skal gi samme sted både midt i reisningen og når kartet står.
        const flytt = []
        for (const ventMs of [900, 6000]) {
          await dra(520, 340)
          await p.getByRole('button', { name: 'Vis i 3D' }).click()
          await p.waitForSelector('button[aria-label="Lukk 3D-visning"]', { timeout: 45_000 })
          await p.waitForFunction(() => !/Reiser kartet/.test(document.body.innerText), null, { timeout: 45_000 })
          await ventEllerHopp(p.locator('canvas').first(), 15_000, linjer)
          await p.waitForTimeout(ventMs)
          await dra(300, 480, { msPerSteg: 15 })
          await p.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 15_000 })
            .catch(() => { throw new Error(`sveipet ned lukket ikke 3D (${ventMs} ms etter åpning)`) })
          await p.waitForTimeout(700)
          const slutt = await blikk()
          if (slutt.vipp !== 0) throw new Error('sveipet ned skal gi flatt kart')
          flytt.push(sammeSted(slutt, 'kartet kom ikke tilbake til samme sted'))
        }
        return `skrått uten 3D (punkt ${avvik.toFixed(2)} px, drag ${dragAvvik.toFixed(1)} px, knip ${knipAvvik.toFixed(1)} og ${utAvvik.toFixed(1)} px), `
          + `3D på knappen og tilbake (${flytt.map((v) => v.toFixed(1)).join(' og ')} px fra)`
      } finally {
        await ctx.close()
      }
    },
  },
  {
    navn: '3D-visningen åpner',
    domene: 'use3dEntry',
    maksMs: 120_000,
    async kjør(page) {
      await lukkDrawer(page)
      await klikkSnarvei(page, 'tre-d')
      // To gyldige utfall: en three.js-canvas, ELLER viserens ærlige «ingen
      // høydedata»-melding. Det siste er hva demo-kartet i repoet gir (det har
      // ingen DEM), og en røyktest skal ikke feile på manglende terrengdata —
      // den skal feile hvis INNGANGEN er ødelagt. Kjør med --ektekart for å
      // faktisk nå canvas-veien.
      const utfall = await page.waitForFunction(() => {
        const c = document.querySelector('canvas')
        if (c && c.width > 0) return `canvas ${c.width}×${c.height}`
        if (/Ingen høydedata/i.test(document.body.innerText)) return 'ingen-dem-melding'
        return false
      }, null, { timeout: 45_000 }).then((h) => h.jsonValue())
      // Nådde vi canvas, skal kartbildet FAKTISK ligge på terrenget. Feiler
      // rasteriseringen, faller motoren til gråtone-relieff — et månelandskap
      // uten kartografi — og sier fra med en melding. Den meldingen er sjekken:
      // et grønt «canvas 1080×2000» sa ingenting om hva canvas-en viste.
      if (utfall.startsWith('canvas')) {
        await page.waitForTimeout(1500)
        const klage = await page.evaluate(() =>
          /kunne ikke tegnes på terrenget/i.exec(document.body.innerText)?.input
            ?.match(/[^.\n]*kunne ikke tegnes på terrenget[^.\n]*/i)?.[0] ?? null)
        if (klage) throw new Error(`kartbildet kom ikke på terrenget: ${klage.trim()}`)
      }
      // Lukk med en EKTE peker-sekvens, ikke el.click() fra page.evaluate.
      // Forskjellen er ikke akademisk: el.click() sender hendelsen rett på
      // elementet og bryr seg ikke om noe ligger OVER det. Laste- og
      // feil-overlayene i 3D-viseren er fullskjerms lag på z-20, over topprada
      // på z-10, og lå og svelget trykket på X-en (v5.18.4) — en test som
      // klikker programmatisk ville aldri sett det. Playwright-klikket treffer
      // det som faktisk ligger øverst i punktet, og feiler hvis noe dekker det.
      const x = page.locator('button[aria-label="Lukk 3D-visning"]')
      let lukk = false
      try {
        await x.click({ timeout: KLIKK_3D_MS })
        // Viseren lukkes ved history.back() → popstate; gi den en frame.
        await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
        lukk = true
      } catch { lukk = false }
      if (!lukk) throw new Error('X-en i 3D-viseren lukket ikke visningen (dekket av et overlay?)')
      return `${utfall}, lukket med ekte trykk`
    },
  },
  {
    navn: 'sol/måne veksler mellom dag med vær og natt',
    domene: 'Viewer3D + vaerHimmel',
    // Krever ekte kart: knappene i 3D-viseren finnes bare når phase === 'ready',
    // og demo-kartet uten DEM lander på «ingen høydedata» der ingen knapp vises.
    krever: 'ektekart',
    maksMs: 180_000,
    async kjør(page) {
      await lukkDrawer(page)
      await klikkSnarvei(page, 'tre-d')
      // ÅPNINGSMODUSEN AVHENGER AV KLOKKA (v6.1.0): 3D åpner i natt når sola er
      // under horisonten der arket ligger. Vi kan derfor ikke anta hvilket steg
      // knappen står på — vi leser den, og krever at syklusen er LUKKET: to trykk
      // skal føre tilbake dit vi startet, uansett hvor det var. Det er en sterkere
      // sjekk enn en fast rekkefølge, og immun mot både klokka og husket tilstand.
      const lesSteg = () => lesSolMaaneSteg(page)

      // To gyldige utfall, som i sjekken over: knappene er der, ELLER viseren
      // melder ærlig at kartet mangler høydedata. Det siste skjer på hvert kart
      // bygd i et miljø uten tilgang til Kartverkets WCS — og en røyktest skal
      // feile på en ØDELAGT inngang, ikke på manglende terrengdata. CI har full
      // nettilgang og treffer knappe-veien.
      const klar = await page.waitForFunction((steg) => {
        if ([...document.querySelectorAll('button[aria-label]')]
          .some((b) => steg.includes(b.getAttribute('aria-label')))) return 'knapper'
        if (/Ingen høydedata/i.test(document.body.innerText)) return 'ingen-dem'
        return false
      }, SOLMAANE_STEG, { timeout: 60_000 }).then((h) => h.jsonValue())

      // La motoren bli FERDIG før vi begynner å trykke. Knappene dukker opp ved
      // phase='ready', men rett etterpå skjerper sceneCore karttekstur til 4096²
      // (upgradeTexture, via requestIdleCallback) — og den rasteriseringen
      // blokkerer hovedtråden i sekunder på en CI-runner uten GPU. page.evaluate
      // har ingen egen timeout og køer bak den; klikker vi inn i det vinduet,
      // henger sjekken framfor å feile. «Skjerper kartbildet …» er motorens egen
      // beskjed om at passet går, så vi venter til den er borte.
      await page.waitForFunction(
        () => !/Skjerper kartbildet/i.test(document.body.innerText),
        null, { timeout: 45_000 },
      ).catch(() => { /* beskjeden kan ha kommet og gått før vi så etter */ })
      await page.waitForTimeout(800)

      if (klar === 'ingen-dem') {
        const x0 = page.locator('button[aria-label="Lukk 3D-visning"]')
        await x0.click({ timeout: KLIKK_3D_MS })
        await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
        return 'ingen-dem-melding — syklusen kan ikke prøves uten terreng'
      }

      const start = await lesSteg()
      if (!start) throw new Error('fant ikke sol/måne-knappen')
      const sett = [start]
      const radStaar = () => evalMedTak(page, () =>
        /Henter værvarsel|Værvarsel ikke tilgjengelig|MET\s*Norway/i.test(document.body.innerText))
      const varselKnapp = page.locator('[data-varsel-knapp]')
      let radSett = false
      if (await radStaar()) throw new Error('værraden skal være av til man trykker «Vær»')
      for (let i = 0; i < SOLMAANE_STEG.length; i++) {
        // Ekte Playwright-klikk, så et overlay som dekker knappen gir en feil og
        // ikke en stille no-op (v5.18.4-fella).
        await page.locator(`button[aria-label="${sett[sett.length - 1]}"]`).click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(1200)
        const na = await lesSteg()
        if (!na) throw new Error(`knappen forsvant etter trykk ${i + 1}`)
        sett.push(na)
        const navn = (await varselKnapp.innerText()).trim()
        if (navn !== (na === 'Bytt til natt' ? 'Vær' : 'Nordlys')) throw new Error(`varselknappen heter «${navn}»`)
        if (na === 'Bytt til natt') {
          if (await radStaar()) throw new Error('værraden skal være av til man trykker «Vær»')
          await varselKnapp.click({ timeout: KLIKK_3D_MS })
          await page.waitForTimeout(700)
          radSett = await radStaar()
        }
      }
      if (sett[sett.length - 1] !== start) {
        throw new Error(`to trykk endte på «${sett[sett.length - 1]}», ikke tilbake på «${start}» — syklusen er ikke lukket`)
      }
      // Knappen kan være riktig mens raden er koblet feil, og da ser alt ut som
      // det virker. I dagmodus skal raden stå der i EN av sine tre tilstander:
      // varselet, «Henter …» eller den ærlige «ikke tilgjengelig». Vi krever ikke
      // ekte MET-data — api.met.no er ikke nåbart fra alle miljøer, og en
      // røyktest skal ikke feile på tredjeparts nedetid.
      if (!radSett) throw new Error('trykk på «Vær» viste ikke værraden')

      // Værraden står rett under topprada, uten å dekke knappene der.
      const dekker = await evalMedTak(page, () => {
        const topp = document.querySelector('button[aria-label^="Bytt til"]').getBoundingClientRect()
        const rad = [...document.querySelectorAll('div')].filter((d) => d.children.length
          && /MET\s*Norway|Henter værvarsel|Værvarsel ikke tilgjengelig/i.test(d.textContent)
          && !d.querySelector('[data-panelknapp]')).pop()
        return rad ? rad.getBoundingClientRect().top < topp.bottom : null
      })
      if (dekker) throw new Error('værraden ligger oppå knappene øverst')

      // VÆRRADEN SKAL IKKE RULLE (v6.3.9). Den var en rulleflate med åtte faste
      // timer, og på en 430 px-telefon fikk seks plass — to timer lå gjemt bak en
      // gest ingenting antydet. Nå fyller raden bredden og viser bare det som
      // passer. INVARIANTEN er derfor målbar: ingenting stikker utenfor.
      //
      // scrollWidth > clientWidth er nettopp «det finnes skjult innhold til
      // siden». Sjekken er streng med vilje: én piksel for mye betyr at en time
      // er delvis skjult, og det var hele feilen.
      const radOverflyt = await evalMedTak(page, () => {
        const rad = [...document.querySelectorAll('div')].find((d) =>
          /MET\s*Norway/.test(d.textContent) && d.querySelector('[data-time]'))
        if (!rad) return null
        return {
          skjult: rad.scrollWidth - rad.clientWidth,
          timer: rad.querySelectorAll('[data-time]').length,
        }
      })
      if (radOverflyt && radOverflyt.skjult > 1) {
        throw new Error(`værraden har ${radOverflyt.skjult} px skjult innhold til `
          + `siden (${radOverflyt.timer} timer) — den skal fylle bredden, ikke rulle`)
      }
      const radTimer = radOverflyt ? radOverflyt.timer : 0

      // OG DEN SKAL TÅLE STOR SYSTEMTEKST (v6.3.12). Dette er tilfellet som
      // faktisk brakk: målingen kjørte aldri (raden finnes ikke ved montering,
      // for varselet er ikke hentet enda), så antallet sto på startverdien og
      // X-en ble klippet bort av overflow-hidden. Med rot-font 16 px passet
      // startverdien tilfeldigvis, så sjekken over var grønn uten å måle noe.
      // 24 px er 150 % tekstskalering, som er valget i hovedmenyen.
      const stortTekstOverflyt = await evalMedTak(page, async () => {
        const rot = document.documentElement
        const for0 = rot.style.fontSize
        rot.style.fontSize = '24px'
        await new Promise((r) => setTimeout(r, 700))
        const rad = [...document.querySelectorAll('div')].find((d) =>
          /MET\s*Norway/.test(d.textContent) && d.querySelector('[data-time]'))
        const svar = rad
          ? { skjult: rad.scrollWidth - rad.clientWidth, timer: rad.querySelectorAll('[data-time]').length }
          : null
        // TILBAKE TIL NØYTRAL TILSTAND før neste sjekk — måle-modus-fella fra
        // v5.8.1 gjelder rot-fontstørrelsen like mye som en åpen fane.
        rot.style.fontSize = for0
        await new Promise((r) => setTimeout(r, 500))
        return svar
      })
      if (stortTekstOverflyt && stortTekstOverflyt.skjult > 1) {
        throw new Error(`med 150 % tekst har værraden ${stortTekstOverflyt.skjult} px `
          + `skjult innhold (${stortTekstOverflyt.timer} timer) — X-en blir klippet bort`)
      }

      // OG DEN SKAL TÅLE Å STÅ I ET `zoom`-LAG (v6.5.51). Raden følger nå
      // tekstvalget fra hovedmenyen, og det er `zoom` på innpakningen som gjør
      // det. Det er en felle for målingen: `getBoundingClientRect()` gir
      // VISUELLE piksler (ganget med zoomen) mens `clientWidth` gir lokale, så
      // en kolonne målt med rammen ble dobbelt så bred som den ledige plassen
      // var talt i — og raden falt til gulvet på to timer uansett skjermbredde.
      // Vi setter zoomen direkte på innpakningen framfor å gå veien om
      // hovedmenyen: verdien er den samme, og en tur ut av 3D og inn igjen ville
      // kostet en ny 4096²-tekstur.
      const zoomOverflyt = await evalMedTak(page, async () => {
        const rad = [...document.querySelectorAll('div')].find((d) =>
          /MET\s*Norway/.test(d.textContent) && d.querySelector('[data-time]'))
        if (!rad) return null
        const mor = rad.parentElement
        const for0 = mor.style.zoom
        mor.style.zoom = '2'
        await new Promise((r) => setTimeout(r, 900))
        const svar = {
          skjult: rad.scrollWidth - rad.clientWidth,
          timer: rad.querySelectorAll('[data-time]').length,
          // Zoomen MÅ ligge på en full-bredde forelder: er den flyttet til en
          // `justify-center`-boks som krymper til innholdet, måler raden en
          // forelder som følger sitt eget resultat.
          morBredde: mor.clientWidth,
        }
        // NØYTRAL TILSTAND før neste sjekk (v5.8.1-fella).
        mor.style.zoom = for0
        await new Promise((r) => setTimeout(r, 700))
        return svar
      })
      if (zoomOverflyt && zoomOverflyt.skjult > 1) {
        throw new Error(`med 200 % tekst (zoom) har værraden ${zoomOverflyt.skjult} px `
          + `skjult innhold (${zoomOverflyt.timer} timer)`)
      }
      if (zoomOverflyt && zoomOverflyt.timer < 2) {
        throw new Error('værraden falt under gulvet på to timer i zoom-laget — '
          + 'målingen blander visuelle og lokale piksler')
      }

      // X-EN I VÆRRADEN (v6.3.8) tar bort både raden og værhimmelen, og gir dem
      // tilbake med «Vær»-knappen. Den erstatter det tredje steget
      // sol/måne-knappen hadde fram til v6.1.0.
      //
      // Vi må stå i DAGMODUS for at raden skal finnes; syklusen over endte der vi
      // startet, så det er ikke gitt. Leses av knappen framfor å antas.
      if (await lesSolMaaneSteg(page) === 'Bytt til dag') {
        await page.locator('button[aria-label="Bytt til dag"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(1600)
      }
      const radFinnes = () => evalMedTak(page, () =>
        /Henter værvarsel|Værvarsel ikke tilgjengelig|MET\s*Norway/i.test(document.body.innerText))
      const lukkVaer = page.locator('button[aria-label="Skjul værvarselet og værhimmelen"]')
      let vaerXUtfall = 'X-en fantes ikke (varselet kom aldri fram)'
      if (await lukkVaer.count()) {
        if (!await radFinnes()) throw new Error('X-en finnes, men værraden gjør det ikke')
        await lukkVaer.click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(700)
        if (await radFinnes()) throw new Error('trykk på X-en fjernet ikke værraden')
        await varselKnapp.click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(700)
        if (!await radFinnes()) throw new Error('«Vær» ga ikke raden tilbake etter X-en')
        vaerXUtfall = 'X-en tok bort raden, «Vær» ga den tilbake'
      }

      // To trykk er en hel runde, så vi står der vi startet. En sjekk skal ikke
      // etterlate en 3D-visning i nattmodus for den neste.
      const x = page.locator('button[aria-label="Lukk 3D-visning"]')
      await x.click({ timeout: KLIKK_3D_MS })
      await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
      return `syklus lukket: ${sett.join(' → ')}, værrad med ${radTimer} timer `
        + `uten skjult innhold; ${vaerXUtfall}`
    },
  },
  {
    navn: 'himmelvippen løfter blikket opp i himmelen',
    domene: 'freeRig + sceneCore',
    // Krever ekte kart av samme grunn som sol/måne-sjekken: uten DEM finnes
    // ingen fri rigg å dra i.
    krever: 'ektekart',
    maksMs: 150_000,
    async kjør(page) {
      await lukkDrawer(page)
      await klikkSnarvei(page, 'tre-d')
      const klar = await page.waitForFunction(() => {
        const c = document.querySelector('canvas')
        if (c && c.width > 0) return 'canvas'
        if (/Ingen høydedata/i.test(document.body.innerText)) return 'ingen-dem'
        return false
      }, null, { timeout: 60_000 }).then((h) => h.jsonValue())
      // La tekstur-skjerpingen bli ferdig først — den blokkerer hovedtråden i
      // sekunder på en CI-runner uten GPU, og et drag inn i det vinduet henger
      // framfor å feile. Samme grunn som i sol/måne-sjekken over.
      await page.waitForFunction(
        () => !/Skjerper kartbildet/i.test(document.body.innerText),
        null, { timeout: 45_000 },
      ).catch(() => { /* meldingen kan ha kommet og gått */ })
      await page.waitForTimeout(800)

      const lukk = async () => {
        const x = page.locator('button[aria-label="Lukk 3D-visning"]')
        await x.click({ timeout: KLIKK_3D_MS })
        await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
      }
      if (klar === 'ingen-dem') {
        await lukk()
        return 'ingen-dem-melding — vippen kan ikke prøves uten terreng'
      }

      // TVING DAGMODUS FØRST. Denne sjekken leser to landemerker — himmel-hintet
      // og «Oversikt» — og BEGGE er skjult i nattmodus fra v6.1.0. Siden 3D nå
      // åpner i den modusen himmelen faktisk er i, ville sjekken feilet halve
      // døgnet uten dette. Modusen gis tilbake til slutt, som alltid.
      const startSteg = await lesSolMaaneSteg(page)
      if (startSteg === 'Bytt til dag') {
        await page.locator('button[aria-label="Bytt til dag"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(1600)
      }

      // Ekte peker-sekvens: gesten er drevet av pointerdown/move/up, og
      // OrbitControls ser aldri et programmatisk klikk (samme lærdom som
      // FAB-ene). Vi drar i mange små steg fordi både OrbitControls og
      // himmelvippen leser DELTAER — ett hopp på 1 200 px er ett delta og
      // ville rotert forbi hele veien i én frame.
      //
      // HØYRE museknapp, ikke venstre: freeRig setter
      // `mouseButtons = { LEFT: PAN, RIGHT: ROTATE }`, så et venstre-drag
      // panorerer og rører ikke polarvinkelen. Første utgave av denne sjekken
      // brukte venstre og feilet med rette.
      //
      // OPPOVER, ikke nedover: OrbitControls gjør `phi -= dy` (rotateUp), så et
      // drag oppover senker blikket mot horisonten og fortsetter derfra inn i
      // himmelen. Det var dette fortegnet sjekken avslørte i v5.27.0.
      //
      // Koordinatene tas fra VIEWPORTEN og ikke fra en canvas-locator: 3D-viseren
      // er fullskjerm, og kartflata har sine egne canvas-er (relieffet), så
      // `locator('canvas')` treffer flere og faller på strict mode.
      const vp = page.viewportSize()
      const x0 = Math.round(vp.width / 2)
      // Startpunktet følger retningen, så hele draget holder seg INNENFOR
      // viewporten: et drag som løper ut av vinduet får hendelsene klampet, og
      // da er utslaget et annet enn det testen tror den ga.
      const dra = async (retning) => {
        const y0 = Math.round(vp.height * (retning > 0 ? 0.85 : 0.15))
        await page.mouse.move(x0, y0)
        await page.mouse.down({ button: 'right' })
        for (let i = 1; i <= 60; i++) {
          await page.mouse.move(x0, y0 - retning * i * 10)
          if (i % 12 === 0) await page.waitForTimeout(60)
        }
        await page.mouse.up({ button: 'right' })
        await page.waitForTimeout(900)
      }
      await dra(1)   // oppover: forbi horisonten og inn i himmelen

      // Observasjonen: viseren melder selv at blikket er oppe. Hintet er ikke
      // bare et testkrok — uten kart i bildet er det ikke åpenbart at samme
      // drag den andre veien er veien ned.
      const oppe = await page.evaluate(() =>
        /Ser opp i himmelen/i.test(document.body.innerText))
      if (!oppe) throw new Error('draget forbi horisonten løftet ikke blikket opp i himmelen')

      // Samme finger tilbake skal lande deg i kartet igjen — vippen spises opp
      // FØR orbiten får bevege seg. Uten denne halvdelen kunne vippen vært en
      // enveisbillett og sjekken likevel stått grønn.
      await dra(-1)
      const tilbake = await page.evaluate(() =>
        /Ser opp i himmelen/i.test(document.body.innerText))
      if (tilbake) throw new Error('draget tilbake tok ikke blikket ned i kartet igjen')

      // Og «Oversikt» skal alltid gi oversikt: vippen nulles av enhver
      // programmatisk pose. Vi vipper opp én gang til for å ha noe å nullstille.
      await dra(1)
      await klikkTekst(page, /^Oversikt$/)
      await page.waitForTimeout(1400)
      const nede = await page.evaluate(() =>
        /Ser opp i himmelen/i.test(document.body.innerText))
      if (nede) throw new Error('«Oversikt» nullstilte ikke himmelvippen')

      // Dag og natt følger klokka. En vei til natta midt i dagshimmelen forvirret.
      await dra(1)
      const innganger = await page.locator('button', { hasText: 'Stjernekikker' }).count()
      if (innganger) throw new Error('«Stjernekikker» skal ikke tilbys når man ser opp om dagen')
      await klikkTekst(page, /^Oversikt$/)

      // Tilbake til modusen vi arvet, så neste sjekk står i samme bilde.
      if (startSteg === 'Bytt til dag' && await lesSolMaaneSteg(page) === 'Bytt til natt') {
        await page.locator('button[aria-label="Bytt til natt"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(1600)
      }
      await lukk()
      return 'vippet opp i himmelen, Oversikt tok blikket ned igjen'
    },
  },
  {
    navn: 'Kartlag og Info i 3D åpner under topprada, ett om gangen, innenfor skjermen',
    domene: 'Tour3dKartlag + Tour3dInfoPanel',
    // Kunne i prinsippet kjørt uten DEM, men uten terreng er 3D-overlegget en
    // «Ingen høydedata»-melding og ingen av pillene finnes. Samme port som de
    // andre 3D-sjekkene.
    krever: 'ektekart',
    maksMs: 150_000,
    async kjør(page) {
      await lukkDrawer(page)
      await klikkSnarvei(page, 'tre-d')
      const klar = await page.waitForFunction(() => {
        const c = document.querySelector('canvas')
        if (c && c.width > 0) return 'canvas'
        if (/Ingen høydedata/i.test(document.body.innerText)) return 'ingen-dem'
        return false
      }, null, { timeout: 60_000 }).then((h) => h.jsonValue())
      await page.waitForFunction(
        () => !/Skjerper kartbildet/i.test(document.body.innerText),
        null, { timeout: 45_000 },
      ).catch(() => { /* meldingen kan ha kommet og gått */ })
      await page.waitForTimeout(800)

      const lukk = async () => {
        await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
      }
      if (klar === 'ingen-dem') {
        await lukk()
        return 'ingen-dem-melding — pillene finnes ikke uten terreng'
      }

      // DAGMODUS: både Kartlag og Info er skjult i nattmodus, og 3D
      // åpner i den modusen himmelen faktisk er i. Modusen gis tilbake til slutt.
      const startSteg = await lesSolMaaneSteg(page)
      if (startSteg === 'Bytt til dag') {
        await page.locator('button[aria-label="Bytt til dag"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(1600)
      }

      const knapp = (id) => page.locator(`[data-panelknapp="${id}"]`)
      const plass = () => page.evaluate(() => [...document.querySelectorAll('[data-panelknapp], [aria-label="Lukk 3D-visning"]')]
        .map((b) => { const r = b.getBoundingClientRect(); return `${Math.round(r.x)},${Math.round(r.y)}` }).join(' '))
      const lukket = await plass()
      const maal = []
      for (const [navn, b, h] of [['stående', 332, 700], ['liggende', 700, 332]]) {
        const forrige = page.viewportSize()
        await page.setViewportSize({ width: b, height: h })
        for (const id of ['info', 'lag']) {
          await knapp(id).click({ timeout: KLIKK_3D_MS })
          const panel = page.locator('[data-panel]')
          await panel.waitFor({ timeout: KLIKK_3D_MS })
          if (await panel.count() !== 1) throw new Error('to paneler er åpne samtidig')
          const r = await panel.boundingBox()
          if (r.x < 0 || r.y < 0 || r.x + r.width > b + 1 || r.y + r.height > h + 1) {
            throw new Error(`${id}-panelet stikker utenfor skjermen i ${navn}: ${JSON.stringify(r)}`)
          }
          maal.push(`${id} ${navn} ${Math.round(r.width)}×${Math.round(r.height)}`)
          if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/panel-${id}-${navn}.png` })
        }
        await page.keyboard.press('Escape')
        if (await page.locator('[data-panel]').count()) throw new Error('Escape lukket ikke panelet')
        if (!await page.locator('canvas').count()) throw new Error('Escape lukket hele 3D-visningen, ikke bare panelet')
        await page.setViewportSize(forrige)
      }
      await page.waitForTimeout(300)
      if (await plass() !== lukket) throw new Error(`knappene øverst flyttet seg: ${lukket} → ${await plass()}`)

      if (startSteg === 'Bytt til dag' && await lesSolMaaneSteg(page) === 'Bytt til natt') {
        await page.locator('button[aria-label="Bytt til natt"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(1600)
      }
      await lukk()
      return maal.join('; ')
    },
  },
  {
    navn: 'retningsrosa løfter og snur blikket uten et drag (desktop)',
    domene: 'RetningsRose',
    krever: 'ektekart',
    maksMs: 150_000,
    async kjør(page) {
      // HVORFOR DEN SJEKKEN FINNES: himmelvippen drives av et DRAG med HØYRE
      // museknapp (venstre panorerer). På en stor skjerm uten berøring er det
      // ingenting som sier det, og stjernekikkeren er dermed utilgjengelig. Denne
      // sjekken beviser at man kommer opp i himmelen UTEN å kjenne den gesten.
      //
      // Playwright-konteksten setter ikke `hasTouch`, så Chromium rapporterer
      // `(hover: hover) and (pointer: fine)` — nøyaktig porten knappen står bak.
      // Settes hasTouch en gang i framtida, forsvinner knappen og denne sjekken
      // skal da feile og ikke hoppe stille over.
      await lukkDrawer(page)
      await klikkSnarvei(page, 'tre-d')
      const klar = await page.waitForFunction(() => {
        const c = document.querySelector('canvas')
        if (c && c.width > 0) return 'canvas'
        if (/Ingen høydedata/i.test(document.body.innerText)) return 'ingen-dem'
        return false
      }, null, { timeout: 60_000 }).then((h) => h.jsonValue())
      const lukk = async () => {
        await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForFunction(() => !document.querySelector('canvas'),
          null, { timeout: 8000 })
      }
      if (klar === 'ingen-dem') {
        await lukk()
        return 'ingen-dem-melding — blikket kan ikke løftes uten terreng'
      }
      await page.waitForFunction(
        () => !/Skjerper kartbildet/i.test(document.body.innerText),
        null, { timeout: 45_000 },
      ).catch(() => { /* meldingen kan ha kommet og gått */ })

      // Dagmodus: himmel-hintet og «Oversikt» er skjult om natta (v6.1.0), og de
      // to er landemerkene sjekken leser.
      const startSteg = await lesSolMaaneSteg(page)
      if (startSteg === 'Bytt til dag') {
        await page.locator('button[aria-label="Bytt til dag"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(1600)
      }

      const skyv = page.locator('input.blikk-skyv')
      if (!await skyv.count()) {
        throw new Error('høyde-kontrollen i retningsrosa mangler — himmelen er '
          + 'uoppnåelig uten et høyre-drag på desktop')
      }
      // Sett den til maks. `fill` på en range gir et ekte input-event, som er
      // det komponenten lytter på — og hele poenget er at INGEN gest trengs.
      const maks = await skyv.getAttribute('max')
      await skyv.fill(String(maks))
      await page.waitForTimeout(1200)

      const oppe = await evalMedTak(page, () =>
        /Ser opp i himmelen/i.test(document.body.innerText))
      if (!oppe) throw new Error('skyveknappen på maks løftet ikke blikket opp i himmelen')

      // Og ned igjen: en enveisbillett ville stått grønn på halve sjekken.
      // Minimum er nå fugleperspektivet (−85°, orbit-regimet) og ikke bare
      // horisonten — det er den andre halvdelen av «tilt» rosa skal kunne.
      await skyv.fill(String(await skyv.getAttribute('min')))
      await page.waitForTimeout(1200)
      if (await evalMedTak(page, () => /Ser opp i himmelen/i.test(document.body.innerText))) {
        throw new Error('rosa på minimum tok ikke blikket ned i kartet igjen')
      }

      // ROTASJONEN: samme luke som høyden. Uten kontrollen kan man ikke snu seg
      // med mus i det hele tatt (venstre knapp panorerer). Avlesningen kommer
      // fra MOTOREN via `blikk`-eventet, ikke fra vår egen prop — så en rose som
      // bare flyttet håndtaket sitt ville stått rød her.
      const azimut = page.locator('input[aria-label="Blikkets retning i grader fra nord"]')
      if (!await azimut.count()) {
        throw new Error('retnings-kontrollen mangler — man kan ikke snu seg med mus')
      }
      await azimut.fill('90')
      await page.waitForTimeout(1400)
      const lest = await page.locator('[role="group"][aria-label*="Blikkretning"]')
        .first().getAttribute('aria-label')
      const grader = Number((lest || '').match(/(-?\d+)\s*grader/)?.[1])
      if (!Number.isFinite(grader) || Math.abs(grader - 90) > 8) {
        throw new Error(`rosa snudde ikke blikket mot øst (motoren melder «${lest}»)`)
      }

      // NØYTRAL TILSTAND: modusen vi arvet, og 3D lukket. Måle-modus-fella fra
      // v5.8.1 — en sjekk som etterlater et annet bilde felles den neste.
      if (startSteg === 'Bytt til dag' && await lesSolMaaneSteg(page) === 'Bytt til natt') {
        await page.locator('button[aria-label="Bytt til natt"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(1600)
      }
      await lukk()
      return `rosa gikk 0 → ${maks}° → fugleperspektiv og snudde mot øst, uten en eneste gest`
    },
  },
  {
    // DELT I TO MED VILJE. Første utgave gjorde alt i én sjekk og brukte mer enn
    // takets 120 s på en runner uten GPU, der nattmodus baker en 4096²-tekstur
    // på hovedtråden. To halvparter går inn under taket hver for seg, og en feil
    // peker dessuten på HVILKEN halvdel som brakk.
    navn: 'stjernekikkeren finner, velger og forteller',
    domene: 'himmelObjekter + Tour3dHimmelSok/Kort',
    krever: 'ektekart',
    maksMs: 180_000,
    async kjør(page) {
      // HIMMELEN TVINGES OPP, og det er en RETTELSE (v6.5.28). Globe-halvdelen
      // under krevde at ett av månen/Mars/Jupiter/Saturn sto over horisonten, med
      // begrunnelsen «praktisk talt alltid ett av de fire oppe». Det er ikke
      // sant: 2026-09-03 17:39 UTC over Vardåsen sto månen 3° UNDER horisonten
      // og ingen av de tre planetene var oppe — bare Venus, som ikke har globe.
      // Sjekken var rød på klokkeslettet, ikke på koden, akkurat som den
      // tidsavhengige røden kommentaren under beskriver. Alle grønne kjøringer
      // fram til da lå mellom 06 og 15 UTC.
      //
      // Bryteren er `lende-3d-himmel-tvang` fra Utvikler-fanen, som finnes for
      // nøyaktig dette: månen er under horisonten store deler av døgnet og de
      // tre planetene store deler av året, og da kan verken globene eller
      // trykk-plukkingen prøves i det hele tatt. Alt annet ved legemet er ekte —
      // azimut, fase, lysside, avstand — så kjeden vi måler er den samme.
      // Flagget leses ved MONTERING av 3D-viseren, så reloaden er nødvendig
      // (samme mønster som nordlysdemoen under).
      await evalMedTak(page, () => {
        try { localStorage.setItem('lende-3d-himmel-tvang', '1') } catch { /* privat */ }
      })
      await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
      await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
        null, { timeout: 30_000 })
      const rydd = async () => {
        await evalMedTak(page, () => {
          try { localStorage.removeItem('lende-3d-himmel-tvang') } catch { /* privat */ }
        })
      }

      try {
        const h = await aapneNatt3d(page)
        if (h.hoppet) return h.hoppet

        // INGEN DRAG HER (v6.1.0). Nattmodus løfter blikket selv, og søkefeltet
        // står der uansett — det var hele forenklingen. At draget fortsatt virker
        // dekkes av himmelvipp-sjekken over.
        const pille = page.locator('button[aria-label="Finn et stjernebilde eller en planet"]')
        await pille.waitFor({ state: 'visible', timeout: 10_000 })
        await pille.click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(300)

        // Lista skal inneholde noe — himmelen over Vardåsen har alltid noen
        // formasjoner oppe, uansett dato. En tom liste er en ekte feil.
        //
        // SOLA HOPPES OVER, og det er en RETTELSE. Sola er `rang: 0` i
        // himmelObjekter og står derfor ALLTID først (v6.5.6), så «det første
        // elementet» sluttet å være et stjernebilde den dagen sola kom inn i
        // lista — sjekken het «stjernekikkeren finner, velger og forteller» og
        // testet i praksis sola, som har sin EGEN sjekk rett under.
        //
        // Det avslørte seg som en tidsavhengig rød: kravet «over horisonten»
        // lenger nede er sant for et stjernebilde (lista lover bare det som er
        // oppe), men sola er unntaket som også listes når den står UNDER — og da
        // sier kortet «under horisonten», helt etter planen. Alle tidligere
        // kjøringer lå mellom 07 og 15 UTC, altså høylys dag over Vardåsen, så
        // sjekken hadde aldri møtt en natt før 2026-08-31 21:27 UTC.
        //
        // GLOBE-LEGEMENE HOPPES OVER AV SAMME GRUNN (v6.5.28): `rang` i
        // himmelObjekter er sol 0, måne 1, planet 2, formasjon 3 — så med tvangen
        // over ville «det første elementet» blitt Månen, og denne halvdelen sluttet
        // å teste et stjernebilde. Globene har sin egen halvdel lenger nede.
        const forste = await evalMedTak(page, () => {
          const hopp = ['Sola', 'Månen', 'Merkur', 'Venus', 'Mars', 'Jupiter', 'Saturn']
          const b = [...document.querySelectorAll('ul[aria-label="Treff på himmelen"] li button')]
            .find((e) => !hopp.includes((e.querySelector('span.block')?.textContent ?? '').trim()))
          return b ? (b.querySelector('span.block')?.textContent ?? '').trim() : null
        })
        if (!forste) {
          throw new Error('himmellista hadde ingen stjernebilder eller stjerner — ingenting å velge')
        }
        await page.locator('ul[aria-label="Treff på himmelen"] li button')
          .filter({ hasText: forste }).first()
          .click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(1600)

        // ET VALG FRA LISTA GIR MINIMERT KORT (v6.3.10). Å plukke et navn fra
        // nedtrekkslista er NAVIGASJON — man har alt bestemt seg for hva man vil se
        // — så kortet skal ikke legge seg over halve himmelen. Vi måler på
        // «Historien», som bare finnes i det utvidede kortet.
        // CASE-INSENSITIVT: «Historien», «Verdt å vite» og «Fakta» er overskrifter
        // med `uppercase`, og `innerText` gir RENDRET tekst. Uten /i kunne ingen av
        // dem matche, og sjekken var halvblind — grønn fordi den ikke kunne feile.
        const harHistorien = () => evalMedTak(page, () => /Historien|Verdt å vite|Fakta/i
          .test(document.body.innerText))
        if (await harHistorien()) {
          throw new Error(`valgte «${forste}» fra lista, men kortet åpnet seg — `
            + 'et listevalg skal minimere')
        }
        if (!(await evalMedTak(page, () => document.body.innerText)).includes(forste)) {
          throw new Error(`valgte «${forste}», men pilla nevner den ikke`)
        }

        // «SETT I FOKUS» HØRER BARE I DEN MINIMERTE PILLA (v6.3.5). Med kortet
        // sammenlagt kan man panorere, og da er krysshåret veien tilbake; i det
        // åpne kortet har det ingen jobb. Sjekken måler BEGGE sider, for en knapp
        // er lett å legge tilbake på feil sted i god tro.
        const fokusKnapper = () => evalMedTak(page, () => document
          .querySelectorAll('button[aria-label^="Sett "][aria-label$=" i fokus"]').length)
        if (!await fokusKnapper()) {
          throw new Error('«Sett i fokus» mangler i den minimerte pilla — da finnes '
            + 'ingen vei tilbake etter panorering')
        }

        // UTVID: lesestoffet og retningslinja kommer, og krysshåret går bort.
        await page.locator(`button[aria-label="Vis mer om ${forste}"]`).click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(400)
        const kortTekst = await evalMedTak(page, () => document.body.innerText)
        if (!kortTekst.includes(forste)) {
          throw new Error(`utvidet kortet for «${forste}», men det nevner den ikke`)
        }
        if (!/over horisonten/i.test(kortTekst)) {
          throw new Error('infokortet mangler retning og høyde — det er linja man trenger')
        }
        if (await fokusKnapper()) throw new Error('«Sett i fokus» står i det ÅPNE kortet')
        if (!await harHistorien()) {
          throw new Error('det utvidede kortet mangler lesestoffet — Fakta, Verdt å '
            + 'vite og Historien var alle borte')
        }
        if (!await evalMedTak(page, () => !!document
          .querySelector('button[aria-label="Minimer infokortet"]'))) {
          throw new Error('kortet mangler minimer-knappen')
        }

        // HEADEREN HOLDER VED STOR TEKST (v6.5.54). Navnet og knappene sto på
        // samme rad: knappene `shrink-0`, navnet `flex-1 min-w-0`, altså det som
        // fikk det som ble til overs — og ved 200 % app-tekst oppå Androids egen
        // tekstskalering ble det ingenting. «Bjørnevokteren» kom ut som én
        // bokstav per linje. Det er en ren layout-feil: markupen er den samme,
        // så den kan BARE måles.
        //
        // Vi hever rot-fonten til 32 px (Androids 200 %) og krever to ting av
        // headeren: at navnet får en reell del av kortbredden, og at knappene
        // holder seg innenfor kortet — kortet er `overflow-hidden`, så en
        // knapperad som stikker ut er en lukkeknapp brukeren ikke har. Rot-fonten
        // settes tilbake etterpå, ellers arver neste sjekk den.
        const headerMaal = await evalMedTak(page, () => {
          const rot = document.documentElement
          const forrige = rot.style.fontSize
          rot.style.fontSize = '32px'
          const navn = document.querySelector('[data-himmel-navn]')
          const knapper = document.querySelector('[data-himmel-knapper]')
          const kort = navn?.closest('.rounded-md')
          const m = navn && knapper && kort
            ? {
                // PLASSEN navnet har, ikke bredden på akkurat dette navnet:
                // «Lyren» er kort uansett hvor godt headeren oppfører seg.
                navn: Math.round(navn.parentElement.getBoundingClientRect().width),
                kort: Math.round(kort.getBoundingClientRect().width),
                utenfor: Math.round(knapper.getBoundingClientRect().right
                  - kort.getBoundingClientRect().right),
              }
            : null
          rot.style.fontSize = forrige
          return m
        })
        if (!headerMaal) throw new Error('fant ikke navnet eller knappene i infokortets header')
        if (headerMaal.navn < headerMaal.kort * 0.6) {
          throw new Error(`navnelinja klemmes ved stor tekst: ${headerMaal.navn} px av `
            + `${headerMaal.kort} px kortbredde — headeren er ikke stablet`)
        }
        if (headerMaal.utenfor > 1) {
          throw new Error(`knapperaden stikker ${headerMaal.utenfor} px utenfor kortet, `
            + 'som er overflow-hidden — lukkeknappen klippes bort')
        }

        // Og sammen igjen: navnet blir stående, lesestoffet forsvinner.
        await page.locator('button[aria-label="Minimer infokortet"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(400)
        if (await harHistorien()) throw new Error('kortet ble ikke minimert')
        if (!(await evalMedTak(page, () => document.body.innerText)).includes(forste)) {
          throw new Error('navnet forsvant da kortet ble minimert — da vet man ikke hva som lyser')
        }

        // NABO-HOPP minimerer av seg selv: man hopper for å SE, ikke for å lese.
        // Kortet MÅ utvides først — snarveiene bor i det åpne kortet, og et hopp
        // fra et alt sammenlagt kort ville ikke målt noe.
        await page.locator(`button[aria-label="Vis mer om ${forste}"]`).click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(400)
        const nabo = await evalMedTak(page, () => {
          const b = [...document.querySelectorAll('button[aria-label^="Hopp til "]')][0]
          return b ? b.getAttribute('aria-label').replace(/^Hopp til /, '').split(',')[0] : null
        })
        if (nabo) {
          await page.locator('button[aria-label^="Hopp til "]').first().click({ timeout: KLIKK_3D_MS })
          await page.waitForTimeout(1600)
          if (await harHistorien()) {
            throw new Error(`hoppet til «${nabo}», men kortet ble ikke minimert`)
          }
          if (!(await evalMedTak(page, () => document.body.innerText)).includes(nabo)) {
            throw new Error(`hoppet til «${nabo}», men kortet nevner den ikke`)
          }
          // ET LISTEVALG MINIMERER (v6.3.10), også når kortet alt er sammenlagt.
          // Vi velger noe annet og krever at det fortsatt er sammenlagt — og at
          // navnet FULGTE med, ellers flyttet ingenting seg.
          await page.locator('button[aria-label^="Valgt:"]').click({ timeout: KLIKK_3D_MS })
          await page.waitForTimeout(400)
          const annet = await evalMedTak(page, (unntak) => {
            const b = [...document.querySelectorAll('ul[aria-label="Treff på himmelen"] li button')]
              .find((e) => !e.textContent.includes(unntak))
            return b ? (b.querySelector('span.block')?.textContent ?? '').trim() : null
          }, nabo)
          if (annet) {
            await page.locator('ul[aria-label="Treff på himmelen"] li button')
              .filter({ hasText: annet }).first().click({ timeout: KLIKK_3D_MS })
            await page.waitForTimeout(1600)
            if (await harHistorien()) {
              throw new Error(`byttet til «${annet}» fra lista, men kortet åpnet seg `
                + '— et listevalg skal minimere')
            }
            if (!(await evalMedTak(page, () => document.body.innerText)).includes(annet)) {
              throw new Error(`byttet til «${annet}», men pilla viser den ikke`)
            }
            // Og kortet skal fortsatt kunne åpnes — det minimeres, det låses ikke.
            await page.locator(`button[aria-label="Vis mer om ${annet}"]`).click({ timeout: KLIKK_3D_MS })
            await page.waitForTimeout(400)
            if (!await harHistorien()) {
              throw new Error('kortet lot seg ikke åpne etter et listevalg — pilla '
                + 'skal være sammenlagt, ikke låst')
            }
          }
        }

        // GLOBENE (v6.2.0): månen, Mars, Jupiter og Saturn kan åpnes som roterbare
        // kuler. Vi finner en av dem i lista og krever at et valg gir stedsnavn på
        // overflata — det er den enden av kjeden som beviser at globen faktisk
        // tegnes, og den kan ikke leses av noe annet.
        // LISTA MÅ ÅPNES PÅ NYTT FØRST. Den lukker seg når man velger, så en
        // spørring mot den her fant ingenting — og sjekken meldte «ingen
        // globe-legeme over horisonten» og testet dermed ingenting, grønt.
        // Nøyaktig den feilklassen prosjektet frykter mest, og den slapp gjennom
        // én kjøring før den ble oppdaget i loggen.
        await page.locator('button[aria-label^="Valgt:"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(400)
        const medGlobe = await evalMedTak(page, () => {
          const navn = ['Månen', 'Mars', 'Jupiter', 'Saturn']
          const b = [...document.querySelectorAll('ul[aria-label="Treff på himmelen"] li button')]
            .find((e) => navn.some((n) => e.textContent.includes(n)))
          return b ? (b.querySelector('span.block')?.textContent ?? '').trim() : null
        })
        if (!medGlobe) {
          // Himmelen over Vardåsen har praktisk talt alltid ett av de fire oppe.
          // Er den tom, er det lista som er brutt — ikke astronomien.
          throw new Error('fant verken månen, Mars, Jupiter eller Saturn i himmellista')
        }

        // GLOBE-MERKET i lista (v6.3.2): raden for et legeme med globe skal bære
        // trådkloden, og en formasjon skal IKKE. Måles som et FORHOLD og ikke som
        // et absolutt antall: hvilke legemer som er oppe avhenger av dato, men at
        // merket står på riktige rader gjør det ikke.
        const merker = await evalMedTak(page, () => {
          const rader = [...document.querySelectorAll('ul[aria-label="Treff på himmelen"] li button')]
          let medMerke = 0
          let formasjonMedMerke = 0
          for (const r of rader) {
            const harMerke = /kan åpnes som globe/.test(r.textContent)
            if (harMerke) medMerke++
            // Formasjonene har ✦ som type-ikon.
            if (harMerke && r.textContent.includes('✦')) formasjonMedMerke++
          }
          return { rader: rader.length, medMerke, formasjonMedMerke }
        })
        if (!merker.medMerke) {
          throw new Error('ingen rad i himmellista bærer globe-merket, men '
            + `«${medGlobe}» står der`)
        }
        if (merker.formasjonMedMerke) {
          throw new Error(`${merker.formasjonMedMerke} stjernebilde(r) fikk globe-merket `
            + '— et merke som lover en globe som ikke finnes')
        }
        // Fem fra v6.5.6: sola kom inn som det femte legemet med globe.
        if (merker.medMerke > 5) {
          throw new Error(`${merker.medMerke} rader bærer globe-merket, men bare fem `
            + 'legemer har globe')
        }
        await page.locator('ul[aria-label="Treff på himmelen"] li button')
          .filter({ hasText: medGlobe }).first().click({ timeout: KLIKK_3D_MS })
        // Globen vokser fram over noen frames, og labelene kommer først når den er
        // over 60 % — så vi venter på navnene framfor en fast pause.
        const trekk = await page.waitForFunction(() => {
          const n = document.querySelectorAll('div[aria-hidden="true"] span + span').length
          return n > 0 ? n : false
        }, null, { timeout: 20_000 }).then((x) => x.jsonValue()).catch(() => 0)
        if (!trekk) throw new Error(`åpnet globen for «${medGlobe}», men ingen stedsnavn kom`)

        // STEDSNAVNENE PÅ GLOBEN følger tekststørrelse-valget (v6.5.32), og taket
        // deres MÅ være i `vw`. Fella er kjent fra 3D-overlegget (v6.3.12): inne i
        // et `zoom`-lag ganges rem og px opp sammen med teksten, så en bredde i rem
        // ville vokst i takt og «Hellasbassenget» aldri brutt — mens `vw` er
        // absolutt mot viewporten og derfor et ekte tak på skjermen.
        const navnStil = await evalMedTak(page, () => {
          const el = document.querySelector('div[aria-hidden="true"] > div > span:nth-child(2)')
          if (!el) return null
          const c = getComputedStyle(el)
          return {
            px: parseFloat(c.fontSize),
            zoom: el.style.zoom,
            maks: el.style.maxWidth,
            deling: c.hyphens,
          }
        })
        if (!navnStil) throw new Error('fant ingen stedsnavn-span på globen å måle')
        if (!(navnStil.px >= 12)) {
          throw new Error(`stedsnavnet på globen er ${navnStil.px} px — for smått å lese i felt`)
        }
        if (!navnStil.zoom) throw new Error('stedsnavnet på globen følger ikke tekststørrelse-valget')
        if (!/vw$/.test(navnStil.maks || '')) {
          throw new Error(`stedsnavnets tak er «${navnStil.maks}» og ikke i vw — `
            + 'da vokser bredden med teksten og lange navn brekker aldri')
        }
        if (navnStil.deling !== 'auto') {
          throw new Error(`stedsnavnet har hyphens: ${navnStil.deling} — lange navn brytes uten bindestrek`)
        }
        const globeUtfall = `${medGlobe}-globen ga ${trekk} stedsnavn `
          + `(${navnStil.px} px, tak ${navnStil.maks}); `
          + `globe-merket på ${merker.medMerke} av ${merker.rader} rader`

        // KORTET MÅ ÅPNES FØRST. Et listevalg MINIMERER (v6.3.10), så globe-valget
        // over etterlot en sammenlagt pille — og faktablokka finnes ikke der.
        // Sjekken under skal måle INNHOLDET i kortet, ikke hvordan vi kom dit.
        const visMer = page.locator(`button[aria-label="Vis mer om ${medGlobe}"]`)
        if (await visMer.count()) {
          await visMer.click({ timeout: KLIKK_3D_MS })
          await page.waitForTimeout(400)
        }

        // TAKET BOR PÅ KORTET SELV (v6.5.32), ikke på en rullbar forelder. Er det
        // forelderen som klipper, ruller headeren bort — og da er vi tilbake i
        // nøyaktig feilen v6.3.2 rettet, med navnet og knappene ute av skjermen.
        const kortTak = await evalMedTak(page, () => {
          const knapp = document.querySelector('button[aria-label="Lukk infokortet"]')
          const kort = knapp?.closest('div[style*="max-height"]')
          if (!kort) return null
          const r = kort.getBoundingClientRect()
          return { inline: kort.style.maxHeight, andel: r.height / window.innerHeight }
        })
        if (!kortTak) throw new Error('infokortet har ikke sitt eget høydetak — da klipper forelderen')
        if (!/vh$/.test(kortTak.inline)) {
          throw new Error(`infokortets tak er «${kortTak.inline}» og ikke i vh`)
        }
        if (kortTak.andel > 0.72) {
          throw new Error(`infokortet dekker ${Math.round(kortTak.andel * 100)} % av skjermen `
            + '— det skal stå OVER en himmel man fortsatt ser')
        }

        // ASTRONOMISKE FAKTA (v6.3.0). Kortet for et legeme skal bære nøkkeltall,
        // utforskningshistorie og lenke til Wikipedia. Alt er DATA, så
        // koden kan ikke kaste — en glemt faktablokk viser seg bare som et tomt
        // panel, og det er nettopp derfor sjekken må lese teksten.
        const faktaFunn = await evalMedTak(page, () => {
          const t = document.body.innerText
          const lenke = (v) => !!document.querySelector(`a[href*="${v}"]`)
          return {
            // CASE-INSENSITIVT, OG DET ER IKKE SLURV: `innerText` er RENDRET tekst,
            // og Chromium bruker `text-transform` på den. Overskriftene i kortet
            // har `uppercase`, så «Fakta» kommer ut som «FAKTA». Første utgave av
            // denne sjekken feilet på nettopp det — og den samme fella gjorde
            // `harHistorien` under blind, se kommentaren der.
            fakta: /\bfakta\b/i.test(t),
            utforsket: /\butforsket\b/i.test(t),
            maner: /(måner|måne:|ingen måner)/i.test(t),
            wiki: lenke('wikipedia.org'),
            arstall: (t.match(/\b(1[5-9]\d\d|20[0-3]\d)\b/g) ?? []).length,
          }
        })
        if (!faktaFunn.fakta) throw new Error(`kortet for «${medGlobe}» mangler faktablokka`)
        // MÅNEN HAR INGEN MÅNELINJE, og det er riktig: den ER en måne, så
        // `manerLinje` returnerer null for den (egen test i himmelFakta.test.js).
        //
        // Dette var en DATOAVHENGIG feil i sjekken selv, lagt inn i v6.3.0: hvilket
        // globe-legeme som plukkes avhenger av hva som står oppe den natta CI
        // kjører. Tidligere kjøringer traff Venus og Jupiter og sto grønne; første
        // gang månen kom først, feilet den. En sjekk som bare virker for noen av
        // inndataene er en sjekk som venter på å bli rød.
        if (medGlobe !== 'Månen' && !faktaFunn.maner) {
          throw new Error(`kortet for «${medGlobe}» mangler månelinja`)
        }
        if (!faktaFunn.utforsket) throw new Error(`kortet for «${medGlobe}» mangler utforskningshistorien`)
        if (faktaFunn.arstall < 2) {
          throw new Error(`utforskningshistorien for «${medGlobe}» har ingen årstall`)
        }
        if (!faktaFunn.wiki) throw new Error(`kortet for «${medGlobe}» mangler lenke til Wikipedia`)
        // «alle N» skal gi HELE historien. Bare de fire nyeste vises sammenlagt,
        // og en knapp som ikke utvider noe er verre enn ingen knapp.
        const flereFor = faktaFunn.arstall
        // Samme normaliserings-felle som «Tilbake til natthimmel» under: teksten
        // står på egen linje i malen, så et ankret regex mot `textContent` traff
        // aldri — og siden knappen er valgfri, hoppet sjekken bare stille over
        // seg selv. Rollenavnet er normalisert.
        const utvid = page.getByRole('button', { name: /^alle \d+$/ }).first()
        let faktaUtfall = `fakta + ${flereFor} årstall + begge lenkene`
        if (await utvid.count()) {
          await utvid.click({ timeout: KLIKK_3D_MS })
          await page.waitForTimeout(300)
          const etter = await evalMedTak(page, () => (document.body.innerText
            .match(/\b(1[5-9]\d\d|20[0-3]\d)\b/g) ?? []).length)
          if (etter <= flereFor) throw new Error('«alle N» utvidet ikke historien')
          faktaUtfall = `fakta + ${flereFor}→${etter} årstall + begge lenkene`
        }

        // ET TRYKK LEGGER KULA TILBAKE PÅ HIMMELEN — og kortet skal LEGGES SAMMEN,
        // ikke lukkes (v6.3.5). Fram til da nullstilte exit hele valget, og kortet
        // forsvant i det man forlot nærbildet: man er fortsatt på legemet, man har
        // bare lagt kula tilbake.
        //
        // PUNKTET MÅ LIGGE UTENFOR INFOKORTET, og det er ikke en detalj: kortet er
        // to tredjedeler høyt (58 vh fra v6.3.2, 66 fra v6.5.32), så det faste
        // punktet (40, halve høyden) landet
        // OPPÅ kortet og trykket nådde aldri lerretet. Den gamle utgaven av sjekken
        // tolererte begge utfall og avslørte det derfor ikke. Vi regner nå ut et
        // ledig punkt og VERIFISERER med elementFromPoint at det er canvaset som
        // ligger der — ellers tester vi ingenting.
        const utsideKortet = await evalMedTak(page, () => {
          const kort = [...document.querySelectorAll('div')]
            .find((d) => /Lukk infokortet/.test(d.querySelector('button[aria-label]')
              ? [...d.querySelectorAll('button[aria-label]')]
                .map((b) => b.getAttribute('aria-label')).join(' ') : ''))
          const r = kort?.getBoundingClientRect()
          const kandidater = [
            [Math.round(window.innerWidth * 0.5), window.innerHeight - 40],
            [30, window.innerHeight - 40],
            [Math.round(window.innerWidth * 0.5), Math.round((r?.bottom ?? 0) + 60)],
          ]
          for (const [x, y] of kandidater) {
            if (y < 0 || y > window.innerHeight - 5) continue
            const el = document.elementFromPoint(x, y)
            if (el && el.tagName === 'CANVAS') return { x, y }
          }
          return null
        })
        if (!utsideKortet) {
          throw new Error('fant ikke et punkt på lerretet utenfor infokortet — '
            + 'et trykk her ville truffet kortet og bevist ingenting')
        }
        await page.mouse.click(utsideKortet.x, utsideKortet.y)
        await page.waitForTimeout(900)
        const etterExit = await evalMedTak(page, (navn) => ({
          harNavn: document.body.innerText.includes(navn),
          minimert: !!document.querySelector('button[aria-label="Vis hele infokortet"]'),
        }), medGlobe)
        if (!etterExit.harNavn) {
          throw new Error(`exit fra globen lukket kortet helt — «${medGlobe}» er borte`)
        }
        if (!etterExit.minimert) throw new Error('exit fra globen la ikke kortet sammen')

        // «TILBAKE TIL NATTHIMMEL» (v6.5.40). Trykket utenfor kula over er den
        // samme veien ut, men den er ikke å GJETTE på: uten en synlig utvei
        // trykket brukerne X-en oppe til høyre, som lukker hele 3D-visningen.
        // Knappen må derfor gjøre nøyaktig det trykket gjør — legge kula tilbake
        // og legge kortet SAMMEN, ikke lukke det (v6.3.5) — og den må være minst
        // 44 px høy og midtstilt under kula, ellers er den ikke affordansen den
        // skal være. Globen åpnes på nytt, for trykket over la den bort.
        await page.locator('button[aria-label^="Valgt:"]').click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(400)
        await page.locator('ul[aria-label="Treff på himmelen"] li button')
          .filter({ hasText: medGlobe }).first().click({ timeout: KLIKK_3D_MS })
        await page.waitForFunction(() => document
          .querySelectorAll('div[aria-hidden="true"] span + span').length > 0,
        null, { timeout: 20_000 })

        // MATCHET PÅ DET TILGJENGELIGE NAVNET, ikke med et regex mot rå tekst.
        // Playwrights `hasText` måler et REGEX mot elementets `textContent` slik
        // det står i DOM-en — altså med malens linjeskift og innrykk rundt
        // teksten — så `/^…$/` traff aldri, og sjekken meldte at knappen manglet
        // mens den sto der. Rollenavnet er normalisert (og er dessuten det en
        // skjermleser leser opp), så det er den ekte affordansen vi spør etter.
        const tilbake = page.getByRole('button', { name: 'Tilbake til natthimmel', exact: true })
        if (!await tilbake.count()) {
          throw new Error('globen står åpen, men «Tilbake til natthimmel» mangler — '
            + 'da er den eneste synlige utveien X-en, som lukker hele 3D')
        }
        const knappMaal = await evalMedTak(page, () => {
          const b = [...document.querySelectorAll('button')]
            .find((e) => e.textContent.trim() === 'Tilbake til natthimmel')
          const r = b.getBoundingClientRect()
          return {
            hoyde: Math.round(r.height),
            avvikPx: Math.abs((r.left + r.width / 2) - window.innerWidth / 2),
            zoom: b.style.zoom || '',
          }
        })
        if (knappMaal.hoyde < 44) {
          throw new Error(`«Tilbake til natthimmel» er ${knappMaal.hoyde} px høy — `
            + 'en finger trenger 44')
        }
        if (knappMaal.avvikPx > 8) {
          throw new Error(`«Tilbake til natthimmel» står ${Math.round(knappMaal.avvikPx)} px `
            + 'fra midten — den skal stå midtstilt under kula')
        }
        // Ingen `zoom`: en knapp er ikke lesestoff, og 44 px er 44 px (v6.1.0).
        if (knappMaal.zoom) {
          throw new Error(`«Tilbake til natthimmel» har zoom: ${knappMaal.zoom} — `
            + 'knapper skalerer ikke med tekstvalget')
        }
        await tilbake.first().click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(900)
        const etterKnapp = await evalMedTak(page, (navn) => ({
          knappBorte: ![...document.querySelectorAll('button')]
            .some((e) => e.textContent.trim() === 'Tilbake til natthimmel'),
          harNavn: document.body.innerText.includes(navn),
          minimert: !!document.querySelector('button[aria-label="Vis hele infokortet"]'),
        }), medGlobe)
        if (!etterKnapp.knappBorte) {
          throw new Error('«Tilbake til natthimmel» ble stående etter trykket — kula lukket seg ikke')
        }
        if (!etterKnapp.harNavn) {
          throw new Error(`knappen lukket kortet helt — «${medGlobe}» er borte, `
            + 'og man er fortsatt på legemet')
        }
        if (!etterKnapp.minimert) throw new Error('knappen la ikke kortet sammen')

        await page.locator('button[aria-label="Lukk infokortet"]').click({ timeout: KLIKK_3D_MS })
          .catch(() => { /* kortet kan alt være lukket */ })
        await page.waitForTimeout(400)
        await lukkNatt3d(page, h.startSteg)
        return `valgte «${forste}» (fokus bare i pilla), minimerte, utvidet`
          + `${nabo ? `, hoppet til «${nabo}»` : ''}; ${globeUtfall}; ${faktaUtfall}; `
          + 'exit og «Tilbake til natthimmel» la begge kortet sammen '
          + '(himmelen tvunget opp)'
      } finally {
        // Flagget MÅ vekk uansett utfall: localStorage overlever reloaden, og en
        // tvungen himmel som følger med inn i neste sjekk ville gjort sola-sjekken
        // under til en måling av noe annet enn den ekte lista.
        await rydd()
      }
    },
  },
  {
    // v6.5.6. SOLA er det femte legemet med globe, og det ene som er der HELE
    // DØGNET — står den ikke på himmelen, står den under terrengarket der den
    // faktisk er. Enhetstestene dekker lista, teksten og riggens vinkler hver for
    // seg; det er kjeden fra rad til kort ingen av dem ser.
    //
    // Sjekken TRYKKER, og den måler tre ting enhetstestene ikke kan:
    // at raden faktisk finnes i den ekte lista, at ikonet er SVG-en og ikke
    // ☀️-emojien, og at kortet sier hvilken side av horisonten sola er på.
    navn: 'sola er med hele døgnet, med SVG-ikon og globe',
    domene: 'himmelObjekter + Tour3dHimmelSok (sola)',
    krever: 'ektekart',
    maksMs: 180_000,
    async kjør(page) {
      const h = await aapneNatt3d(page)
      if (h.hoppet) return h.hoppet

      const pille = page.locator('button[aria-label="Finn et stjernebilde eller en planet"], '
        + 'button[aria-label^="Valgt:"]').first()
      await pille.click({ timeout: KLIKK_3D_MS })
      await page.waitForSelector('ul[aria-label="Treff på himmelen"]', { timeout: 8000 })

      // Skriv «sol» i søkefeltet: det beviser at søket treffer den, ikke bare at
      // den ligger i lista.
      const felt = page.locator('ul[aria-label="Treff på himmelen"]')
        .locator('xpath=preceding::input[1]')
      await felt.fill('sol', { timeout: 5000 }).catch(() => { /* felt kan mangle */ })
      await page.waitForTimeout(300)

      const rad = await evalMedTak(page, () => {
        const b = [...document.querySelectorAll('ul[aria-label="Treff på himmelen"] li button')]
          .find((e) => /Sola/.test(e.textContent))
        if (!b) return null
        return {
          tekst: b.innerText.replace(/\s+/g, ' ').trim(),
          // SVG OG IKKE EMOJI (v6.5.6): ☀️ tegnes av systemets font i full farge
          // og ville vært det eneste som lyste i en liste man leser i mørket.
          harSvgIkon: b.querySelectorAll('svg').length >= 2,
          harEmoji: /[☀🌞]/u.test(b.textContent),
          harGlobeMerke: /kan åpnes som globe/.test(b.textContent),
        }
      })
      if (!rad) throw new Error('sola sto ikke i himmellista — den skal være der hele døgnet')
      if (rad.harEmoji) throw new Error(`sola-raden bruker emoji: «${rad.tekst}»`)
      if (!rad.harSvgIkon) {
        throw new Error('sola-raden mangler SVG-ikonet (fant færre enn to svg-er: '
          + 'sol-ikonet og globe-merket)')
      }
      if (!rad.harGlobeMerke) throw new Error('sola-raden mangler globe-merket')
      if (!/(over|under) horisonten/.test(rad.tekst)) {
        throw new Error(`sola-raden sier ikke hvilken side av horisonten den er på: «${rad.tekst}»`)
      }
      // Ingen minus foran gradene — fortegnet bæres av ordet.
      if (/[-−]\d+°/.test(rad.tekst)) {
        throw new Error(`sola-raden har et minustegn foran gradene: «${rad.tekst}»`)
      }

      await page.locator('ul[aria-label="Treff på himmelen"] li button')
        .filter({ hasText: 'Sola' }).first().click({ timeout: KLIKK_3D_MS })
      await page.waitForTimeout(1800)

      // Kortet er sammenlagt etter et listevalg (v6.3.11). Åpne det og krev at
      // faktaene er der — det er den enden av kjeden som beviser at HIMMEL_FAKTA
      // faktisk nås for et legeme som ikke er en planet.
      await page.locator('button[aria-label="Vis mer om Sola"]').click({ timeout: KLIKK_3D_MS })
      await page.waitForTimeout(500)
      const kort = await evalMedTak(page, () => document.body.innerText)
      if (!/Sola/.test(kort)) throw new Error('kortet nevner ikke Sola etter valget')
      if (!/(over|under) horisonten/.test(kort)) {
        throw new Error('kortet sier ikke hvilken side av horisonten sola er på')
      }
      if (!/Historien|Verdt å vite|Fakta/i.test(kort)) {
        throw new Error('kortet for Sola har ingen fakta — HIMMEL_FAKTA nås ikke')
      }

      // NØYTRAL TILSTAND: kortet lukkes, og natta forlates slik neste sjekk
      // forventer å finne appen.
      await page.locator('button[aria-label="Lukk infokortet"]').click({ timeout: KLIKK_3D_MS })
        .catch(() => { /* kan alt være lukket */ })
      await page.waitForTimeout(300)
      await lukkNatt3d(page, h.startSteg)
      return `sola i lista med SVG-ikon og globe-merke: «${rad.tekst}»`
    },
  },
  {
    // v6.5.15. Nordlyset er nattas motstykke til værraden, og det er DEMOEN som
    // testes her og ikke det ekte varselet — med vilje. OVATION ga 0 % over
    // Vardåsen den natta laget ble bygget, og en sjekk som bare virker når sola
    // er urolig er en sjekk som venter på å bli grønn ved et tilfelle. Demoen er
    // deterministisk og går gjennom styrkene uansett hva NOAA melder.
    //
    // Sjekken TRYKKER: den slår på demoen i localStorage, laster på nytt, går i
    // natt, og krever at både demo-pilla og nordlyspanelet står der — og at X-en
    // tar dem bort. Det er kjeden fra flagg til gardin, som ingen enhetstest ser.
    navn: 'nordlyspanelet og gardinene kommer i nattmodus',
    domene: 'Viewer3D + nordlysGardiner',
    krever: 'ektekart',
    maksMs: 180_000,
    async kjør(page) {
      await evalMedTak(page, () => {
        try { localStorage.setItem('lende-3d-nordlysdemo', '1') } catch { /* privat */ }
      })
      // Flagget leses ved MONTERING av 3D-viseren (som vær-demoen), så en
      // reload er nødvendig — å sette det mens 3D står åpent gjør ingenting.
      await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
      await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
        null, { timeout: 30_000 })

      const rydd = async () => {
        await evalMedTak(page, () => {
          try { localStorage.setItem('lende-3d-nordlysdemo', '0') } catch { /* privat */ }
        })
      }

      try {
        const h = await aapneNatt3d(page)
        if (h.hoppet) { await rydd(); return h.hoppet }

        // Panelet: styrkeordet fra demoens første steg, og de fire tallene.
        const panel = await page.waitForFunction(() => {
          const t = document.body.innerText
          return /NORDLYS/i.test(t) && /SJANSE/i.test(t) ? t : false
        }, null, { timeout: 20_000 }).then((x) => x.jsonValue())
        for (const felt of ['KP', 'SOLVIND']) {
          if (!panel.includes(felt)) {
            throw new Error(`nordlyspanelet mangler «${felt}» — de fire tallene `
              + 'svarer på hvert sitt spørsmål, og skydekket er det som avgjør')
          }
        }
        // Demo-pilla må SI at det er en demo. Et Kp 8 fra Utvikler-fanen som
        // ser ut som et ekte varsel er verre enn ingen demo.
        if (!/DEMO/.test(panel)) {
          throw new Error('panelet sier ikke at tallene kommer fra demoen')
        }

        // X-EN OVERLEVER STOR TEKST (v6.5.54). Alle cellene var `shrink-0` og
        // pilla er `overflow-hidden`, så ved 200 % systemtekst var det
        // LUKKEKNAPPEN som ble klippet bort — panelet viste to av fire tall og
        // ingen X, og var dermed umulig å bli kvitt. Markupen er den samme ved
        // begge tekststørrelser, så dette kan BARE måles. Rot-fonten settes
        // tilbake etterpå, ellers arver neste sjekk den.
        //
        // INGEN VENTING PÅ EN MÅLING HER (v6.5.55): brytingen er ren CSS, så
        // den er på plass i samme layout-pass som fonten. Vi venter likevel én
        // runde, fordi rot-fonten settes i en egen eval.
        //
        // ALLE FIRE TALLENE SKAL STÅ IGJEN. De svarer på hvert sitt spørsmål —
        // sjanse, skyer, Kp og solvind — så et panel som løser plassmangelen
        // ved å droppe to av dem har byttet bort selve innholdet. Ved stor
        // tekst skal de i stedet ha falt ned på en EGEN linje under hodet, og
        // X-en skal stå i ro i hjørnet: hun er ute av flyten nettopp for at
        // brytingen ikke skal kunne ta henne med seg.
        // ANTALLET TELLES FØRST, VED VANLIG TEKST. Påstanden «fire tall» var min
        // egen og den er gal: SKYER-raden kommer fra MET-varselet
        // (`nordlysSkydekke`) og ikke fra demoen, så på en runner der varselet
        // ikke svarer er tre tall det RIKTIGE svaret — panelet gjetter ikke om
        // skyer. Invarianten er at stor tekst ikke skal ta noe bort: det som sto
        // der ved vanlig tekst skal stå der ved 200 %, på en linje til.
        const tallFoer = await evalMedTak(page, () =>
          document.querySelector('[data-nordlys-tall]')?.children.length ?? 0)
        if (tallFoer < 3) {
          throw new Error(`bare ${tallFoer} tall ved vanlig tekst — sjanse, Kp og `
            + 'solvind kommer alle fra demoen og skal alltid stå der')
        }
        await evalMedTak(page, () => { document.documentElement.style.fontSize = '32px' })
        await page.waitForTimeout(400)
        const nordlysMaal = await evalMedTak(page, () => {
          const rot = document.documentElement
          const knapp = document.querySelector(
            'button[aria-label="Skjul nordlysvarselet og nordlyset"]')
          const pille = knapp?.closest('.nordlys-pille')
          const tall = document.querySelector('[data-nordlys-tall]')
          const m = knapp && pille && tall
            ? {
                utenfor: Math.round(knapp.getBoundingClientRect().right
                  - pille.getBoundingClientRect().right),
                bredde: Math.round(knapp.getBoundingClientRect().width),
                flyter: Math.round(pille.scrollWidth - pille.clientWidth),
                tall: tall.children.length,
                // Stablet = tall-cella brøt til en linje under hode-cella.
                stablet: tall.offsetTop > pille.firstElementChild.offsetTop,
              }
            : null
          rot.style.fontSize = ''
          return m
        })
        await page.waitForTimeout(300)
        if (!nordlysMaal) throw new Error('fant ikke X-en i nordlyspanelet ved stor tekst')
        if (nordlysMaal.utenfor > 1 || nordlysMaal.bredde < 20) {
          throw new Error(`X-en klippes ved stor tekst: ${nordlysMaal.utenfor} px utenfor `
            + `pilla, ${nordlysMaal.bredde} px bred`)
        }
        if (nordlysMaal.flyter > 1) {
          throw new Error(`pilla flyter over med ${nordlysMaal.flyter} px ved stor tekst `
            + '— tall-cella krymper ikke (mangler `min-width: 0`?)')
        }
        if (nordlysMaal.tall < tallFoer) {
          throw new Error(`${tallFoer} tall ved vanlig tekst, ${nordlysMaal.tall} ved 200 % — `
            + 'de svarer på hvert sitt spørsmål, og skal få en linje til i stedet for å falle bort')
        }
        if (!nordlysMaal.stablet) {
          throw new Error('tallene sto fortsatt på hode-linja ved 200 % tekst — '
            + '`flex-basis: max-content` på .nordlys-tall er trolig borte')
        }

        // X-EN TAR BORT BÅDE PANELET OG GARDINENE, som i værraden (v6.3.8).
        // Vi kan ikke lese gardinene fra DOM-en, men de henger på det SAMME
        // flagget — så at panelet forsvinner er kjeden vi kan måle.
        const X = 'button[aria-label="Skjul nordlysvarselet og nordlyset"]'
        await page.locator(X).click({ timeout: KLIKK_3D_MS })
        await page.waitForTimeout(400)
        if (await evalMedTak(page, () => /SJANSE/i.test(document.body.innerText))) {
          throw new Error('X-en tok ikke bort nordlyspanelet')
        }
        await rydd()
        // NØYTRAL TILSTAND: ut av natta igjen, som de andre natt-sjekkene.
        await lukkNatt3d(page, h.startSteg)
        return `panelet kom med styrke, sjanse, Kp og solvind; X-en tok det bort`
      } catch (e) {
        await rydd()
        throw e
      }
    },
  },
  {
    // Sjekken over går inn i natta ved å trykke. Denne åpner 3D fra et skrått
    // kart etter solnedgang.
    //
    // TO TING GJØR DEN DETERMINISTISK, og begge er nødvendige:
    // 1. EGEN KONTEKST MED FORSKJØVET KLOKKE. Om 3D åpner i natt avgjøres av
    //    solas høyde over arket (v6.1.0), altså av når CI kjører — en sjekk som
    //    bare virker om kvelden er en sjekk som blir grønn ved et tilfelle. Vi
    //    flytter `Date` til en januarnatt over Vardåsen. Klokka GÅR fortsatt
    //    (bare et fast tillegg): `page.clock` ville frosset timerne som 3D-
    //    byggingen henger på. Konteksten er egen fordi et addInitScript ikke kan
    //    tas bort igjen, og den ville da fulgt hver senere sjekk.
    // 2. NOAA STUBBES. Panelet skal vises fordi hentingen ble STARTET, ikke
    //    fordi sola tilfeldigvis er urolig — OVATION ga 0 % over Vardåsen den
    //    natta laget ble bygget. Stubben gir 42 % rett over arket.
    navn: '3D fra skrått kart åpner i natt når sola er nede, og nordlyset hentes først på knappen',
    domene: 'Viewer3D (nordlys ved montering)',
    krever: 'ektekart',
    maksMs: 180_000,
    async kjør(page) {
      const nattCtx = await egenKontekst(page, {
        viewport: { width: 430, height: 900 },
        permissions: ['geolocation'],
        geolocation: { latitude: 59.8412, longitude: 10.4123 },
      })
      // Fast tillegg på Date — ikke en frossen klokke. Konstruktøren uten
      // argumenter og Date.now() forskyves; alt annet er den ekte Date.
      await nattCtx.addInitScript((maal) => {
        const Ekte = Date
        const naa = Ekte.now.bind(Ekte)
        const delta = maal - naa()
        // Subklasse og ikke Proxy: en Proxy videresender `Skjov.now = …` til
        // TARGET, altså den ekte Date.now — som da kaller seg selv i evig løkke.
        // Målt: «Maximum call stack size exceeded» ved første oppslag.
        class Skjov extends Ekte {
          constructor(...a) { super(...(a.length ? a : [naa() + delta])) }
          static now() { return naa() + delta }
        }
        window.Date = Skjov
      }, Date.UTC(2026, 0, 15, 23, 0, 0))

      const noaa = []
      await nattCtx.route('**/services.swpc.noaa.gov/**', (rute) => {
        const u = rute.request().url()
        noaa.push(u)
        const svar = (o) => rute.fulfill({ contentType: 'application/json', body: JSON.stringify(o) })
        if (/ovation_aurora_latest/.test(u)) {
          return svar({
            'Observation Time': '2026-01-15T22:50:00Z',
            'Forecast Time': '2026-01-15T23:50:00Z',
            // [lon 0–360, lat, prosent]. Tett rutenett rundt Vardåsen, pluss
            // ovalen et stykke nordover så gardinene får en høyde å stå i.
            coordinates: [
              [10, 59, 42], [10, 60, 42], [11, 59, 42], [11, 60, 42],
              [10, 66, 80], [11, 66, 80],
            ],
          })
        }
        if (/planetary_k_index_1m/.test(u)) {
          return svar([{ time_tag: '2026-01-15T22:59:00Z', estimated_kp: 5.3 }])
        }
        if (/solar-wind-speed/.test(u)) return svar({ proton_speed: 612 })
        if (/solar-wind-mag-field/.test(u)) return svar({ bt: 14, bz_gsm: -9 })
        return svar({})
      })

      const p2 = await nattCtx.newPage()
      const jsFeil = []
      p2.on('pageerror', (e) => jsFeil.push(e.message))
      try {
        await p2.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(p2)
        await ventPåFerdigKart(p2)
        await p2.locator('[role="application"]').focus()
        await p2.keyboard.press('v')
        await p2.getByRole('button', { name: 'Vis i 3D' }).click()
        const klar = await p2.waitForFunction(() => {
          const c = document.querySelector('canvas')
          if (c && c.width > 0) return 'canvas'
          if (/Ingen høydedata/i.test(document.body.innerText)) return 'ingen-dem'
          return false
        }, null, { timeout: 60_000 }).then((h) => h.jsonValue())
        if (klar === 'ingen-dem') {
          return 'ingen-dem-melding — nordlyset ved montering kan ikke prøves uten terreng'
        }
        await p2.waitForFunction(
          () => !/Skjerper kartbildet/i.test(document.body.innerText),
          null, { timeout: 45_000 },
        ).catch(() => { /* meldingen kan ha kommet og gått */ })

        // OVERLEGGET MÅ VÆRE `ready` FØR VI LESER DET. Knappene står bak
        // `v-if="phase === 'ready'"`, så et oppslag rett etter at lerretet har
        // fått bredde treffer et overlegg uten en eneste knapp — og
        // `lesSolMaaneSteg` svarer da `null`, som leses som «vi kom ikke i
        // natt». `aapneNatt3d` skjuler dette bak en fast venting på 800 ms;
        // her ventes det på det vi faktisk trenger.
        await p2.waitForFunction((steg) => [...document.querySelectorAll('button[aria-label]')]
          .some((b) => steg.includes(b.getAttribute('aria-label'))),
        SOLMAANE_STEG, { timeout: 30_000 })

        // FORUTSETNINGEN FØRST: står vi faktisk i natt uten å ha trykket? Feiler
        // klokke-skjøvet, skal sjekken si DET og ikke «nordlyset mangler».
        const steg = await lesSolMaaneSteg(p2)
        if (steg !== 'Bytt til dag') {
          throw new Error(`3D åpnet ikke i natt (sol/måne sier «${steg}») — `
            + 'klokke-skjøvet i denne sjekken virker ikke lenger')
        }

        await p2.waitForTimeout(1000)
        if (noaa.length || await p2.evaluate(() => /SJANSE/i.test(document.body.innerText))) {
          throw new Error('nordlyset skal være av til man trykker «Nordlys»')
        }
        await p2.locator('[data-varsel-knapp]').click({ timeout: KLIKK_3D_MS })
        const tekst = await p2.waitForFunction(() => {
          const t = document.body.innerText
          return /NORDLYS/i.test(t) && /SJANSE/i.test(t) ? t : false
        }, null, { timeout: 30_000 }).then((h) => h.jsonValue())
          .catch(() => null)
        if (!tekst) {
          throw new Error('nordlyspanelet kom ikke av knappen '
            + `(NOAA-kall: ${noaa.length})`)
        }
        if (!noaa.length) throw new Error('nordlyspanelet står der, men NOAA ble aldri spurt')
        if (!/42\s*%/.test(tekst)) {
          throw new Error(`sjansen fra stubben (42 %) står ikke i panelet: ${tekst.slice(0, 200)}`)
        }
        if (jsFeil.length) throw new Error(`JS-feil i natt-konteksten: ${jsFeil[0]}`)
        return `natt fra skrått kart, og «Nordlys» ga 42 % fra ${noaa.length} NOAA-kall`
      } finally {
        await nattCtx.close().catch(() => {})
      }
    },
  },
  {
    // v6.4.0. Halve himmelen er stjerner som ikke inngår i en figur vi tegner —
    // Sirius, Aldebaran, Altair, Antares — og fram til nå kunne man ikke spørre
    // hva de var. Eieren leste en skjerm med prikker uten streker som en FEIL,
    // og det er en rimelig lesning når ingenting svarer på et trykk.
    //
    // Sjekken TRYKKER: den finner en stjerne-rad i lista, velger den, åpner
    // kortet og krever at kortet forteller hvem stjerna er. Enhetstestene dekker
    // lista og teksten hver for seg; det er kjeden fra rad til kort ingen av dem
    // ser.
    navn: 'en løs stjerne kan velges og forteller hvem den er',
    domene: 'himmelObjekter + Tour3dHimmelKort (stjerner)',
    krever: 'ektekart',
    maksMs: 180_000,
    async kjør(page) {
      const h = await aapneNatt3d(page)
      if (h.hoppet) return h.hoppet

      const aapneLista = async () => {
        const pille = page.locator('button[aria-label="Finn et stjernebilde eller en planet"], '
          + 'button[aria-label^="Valgt:"]').first()
        await pille.click({ timeout: KLIKK_3D_MS })
        await page.waitForSelector('ul[aria-label="Treff på himmelen"]', { timeout: 8000 })
      }
      await aapneLista()

      // Stjerne-radene kjennes på undertittelen, som himmelUndertekst skriver.
      // Vi tar den ØVERSTE, som er den lyseste — den er lettest å se etterpå.
      const stjerne = await evalMedTak(page, () => {
        const rad = [...document.querySelectorAll('ul[aria-label="Treff på himmelen"] li button')]
          .find((b) => /^Stjerne(\s|$)/.test(
            (b.querySelectorAll('span.block')[1]?.textContent ?? '').trim(),
          ))
        return rad ? (rad.querySelector('span.block')?.textContent ?? '').trim() : null
      })
      // Minst sju løse stjerner er over horisonten fra Norge til enhver tid
      // (målt over et helt år på 61°N). Er lista tom for dem, er det lista som
      // er brutt — ikke astronomien.
      if (!stjerne) throw new Error('ingen enkeltstjerne i himmellista')

      await page.locator('ul[aria-label="Treff på himmelen"] li button')
        .filter({ hasText: stjerne }).first().click({ timeout: KLIKK_3D_MS })
      await page.waitForTimeout(900)

      // Et valg fra lista gir SAMMENLAGT kort (v6.3.11) — innholdet finnes bare
      // i det åpne, så vi må trykke det opp.
      await page.locator(`button[aria-label="Vis mer om ${stjerne}"]`).click({ timeout: KLIKK_3D_MS })
      await page.waitForTimeout(400)

      const kort = await evalMedTak(page, () => document.body.innerText)
      if (!kort.includes(stjerne)) {
        throw new Error(`valgte «${stjerne}», men kortet nevner den ikke`)
      }
      if (!/hører til/.test(kort)) {
        throw new Error(`kortet for «${stjerne}» sier ikke hvilket stjernebilde den hører til`)
      }
      // SVARET PÅ «ER DETTE EN FEIL?» skal stå i kortet og ikke bare i en
      // CHANGELOG: vi tegner ikke figuren, derfor står stjerna uten streker.
      //
      // CASE-UFØLSOMT MED VILJE: `innerText` gjengir teksten SLIK DEN VISES, og
      // seksjonsoverskriftene i kortet har `uppercase` i CSS — Chrome svarer
      // altså «UTEN STREKER». Første utgave av sjekken feilet på nettopp det,
      // med et kort som var helt riktig.
      if (!/uten streker/i.test(kort)) {
        throw new Error(`kortet for «${stjerne}» forklarer ikke hvorfor den står alene`)
      }

      await page.locator('button[aria-label="Lukk infokortet"]').click({ timeout: KLIKK_3D_MS })
        .catch(() => { /* kortet kan alt være lukket */ })
      await page.waitForTimeout(300)
      await lukkNatt3d(page, h.startSteg)
      return `valgte «${stjerne}» fra lista; kortet ga stjernebilde og forklaring`
    },
  },
  {
    navn: 'nattmodus er stjernekikkeren: alt annet er borte',
    domene: 'Viewer3D (nattsyn)',
    krever: 'ektekart',
    maksMs: 180_000,
    async kjør(page) {
      const h = await aapneNatt3d(page)
      if (h.hoppet) return h.hoppet

      // v6.1.0-bestillingen, punkt for punkt: igjen står sol/måne-knappen,
      // X-en og himmelsøket mellom dem. Alt annet er borte — også maksimer-
      // knappen, som ER fjernet: natt går rett inn i dette bildet.
      const i = await evalMedTak(page, () => {
        const labels = [...document.querySelectorAll('button[aria-label]')]
          .filter((b) => b.offsetParent !== null)
          .map((b) => b.getAttribute('aria-label'))
        return {
          labels,
          oversikt: /\bOversikt\b/.test(document.body.innerText),
          hint: /Ser opp i himmelen/i.test(document.body.innerText),
          sok: labels.some((l) => l === 'Finn et stjernebilde eller en planet'
            || (l ?? '').startsWith('Valgt:')),
          // Lag-knappene og maksimer skal ikke finnes i det hele tatt.
          naaler: labels.some((l) => /knappenåler/i.test(l ?? '')),
          stier: labels.some((l) => /stinettet/i.test(l ?? '')),
          kurver: labels.some((l) => /høydekurver/i.test(l ?? '')),
          maksimer: labels.some((l) => /Skjul alt utenom|Vis knappene igjen/i.test(l ?? '')),
        }
      })
      if (i.oversikt) throw new Error('«Oversikt» står fortsatt i nattmodus')
      if (i.hint) throw new Error('himmel-hintet står fortsatt i nattmodus')
      if (!i.sok) throw new Error('himmelsøket mangler — da er skjermen tom')
      if (i.naaler) throw new Error('nåle-knappen står fortsatt i nattmodus')
      if (i.stier) throw new Error('sti-knappen står fortsatt i nattmodus')
      if (i.kurver) throw new Error('kurve-knappen står fortsatt i nattmodus')
      if (i.maksimer) throw new Error('maksimer-knappen finnes ennå — den skulle vært fjernet')
      // NORDLYSPANELET ER ET BEVISST UNNTAK fra «alt annet er borte» (v6.5.15),
      // på linje med himmelsøket og av samme grunn: det er nettopp det man slo
      // på natta for å se. Listene over er derfor navngitte forbud og ikke en
      // telling — en telling ville gjort hvert nytt natt-element til en rød.
      

      // HIMMELKOMPASSET nede til høyre. Grafikken kan ikke leses fra en test,
      // men aria-labelen ER retningen i ord — og den er dermed også sjekken på
      // at blikk-eventet henger sammen hele veien fra kameramatrisen til SVG-en.
      // Kompasset er en KNAPP fra v6.1.1 (trykk = vend mot nord), og labelen
      // bærer retningen i ord — den er dermed også sjekken på at blikk-eventet
      // henger sammen hele veien fra kameramatrisen til SVG-en.
      const KOMPASS = 'button[aria-label^="Du ser mot"]'
      const lesKompass = () => evalMedTak(page, (sel) => document
        .querySelector(sel)?.getAttribute('aria-label') ?? null, KOMPASS)
      const forDrag = await page.waitForFunction((sel) => document
        .querySelector(sel)?.getAttribute('aria-label'),
      KOMPASS, { timeout: 15_000 }).then((x) => x.jsonValue())
      if (!forDrag) throw new Error('himmelkompasset kom ikke i nattmodus')

      // INNGANGEN TIL NATTA STILLER KAMERAET TILBAKE TIL OVERSIKTEN OG SER NORD
      // (v6.4.0). Man kommer nesten alltid hit fra dagmodus etter å ha panorert
      // rundt, og før dette lå blikket der turen tilfeldigvis endte — man visste
      // ikke hvilken vei man så, og da bærer ingen stjernebildetekst.
      //
      // DETTE ER DEN ENESTE MÅLINGEN AV DEN REGELEN. Enhetstestene ser
      // `seMot(freeRig.blikkAzimut, …)`, altså at asimuten ikke endres — de kan
      // ikke se hvilken asimut riggen faktisk sto i. Kompassets aria-label kan.
      if (!/^Du ser mot nord/.test(forDrag)) {
        throw new Error(`nattmodus åpnet med blikket mot «${forDrag}» — inngangen `
          + 'skal nullstille kameraet til oversikten, som er nordvendt')
      }

      // Snu deg, og kompasset må følge. Høyre knapp roterer (venstre panorerer),
      // og et halvt skjermbredde-drag er godt over 45°, altså minst én
      // himmelretning. Sier labelen det samme etterpå, er prikken frosset.
      const vp = page.viewportSize()
      const y = Math.round(vp.height * 0.5)
      await page.mouse.move(Math.round(vp.width * 0.2), y)
      await page.mouse.down({ button: 'right' })
      for (let k = 1; k <= 40; k++) {
        await page.mouse.move(Math.round(vp.width * 0.2) + k * 12, y)
        if (k % 10 === 0) await page.waitForTimeout(60)
      }
      await page.mouse.up({ button: 'right' })
      await page.waitForTimeout(900)
      const etterDrag = await lesKompass()
      if (etterDrag === forDrag) {
        throw new Error(`kompasset står stille: «${forDrag}» både før og etter et drag`)
      }

      // TRYKK PÅ KOMPASSET vender kameraet mot nord — den ene handlingen et
      // kompass skal ha. Vi drar oss først bort fra nord (gjort over), så kravet
      // er entydig: etterpå skal labelen si nord.
      await page.locator(KOMPASS).click({ timeout: 8000 })
      await page.waitForTimeout(1600)
      const etterNord = await lesKompass()
      if (!/^Du ser mot nord/.test(etterNord ?? '')) {
        throw new Error(`trykk på kompasset ga «${etterNord}», ikke nord`)
      }
      // Og høyden skal være beholdt: et trykk snur deg om, det drar ikke blikket
      // ned i bakken. Blikket sto på ~50° etter nattmodus' eget løft.
      const grader = Number((etterNord.match(/,\s*(-?\d+)°/) ?? [])[1])
      if (!(grader > 20)) {
        throw new Error(`kompass-trykket tok blikket ned til ${grader}° — høyden skal beholdes`)
      }

      await lukkNatt3d(page, h.startSteg)
      return `igjen sto ${i.labels.length} knapper; kompasset gikk «${forDrag}» → «${etterDrag}»`
        + `, trykk ga nord på ${grader}°`
    },
  },
  {
    // TEKSTSTØRRELSEN SETTES VED SLIPP, MEN TALLET FØLGER FINGEREN (v7.8.7).
    //
    // Slideren skrev skalaen på `input`, altså per piksel under draget — og
    // skalaen speiles som `--ui-skala` på rota, så hele appen (menyen selv
    // inkludert) reflowet mens fingeren sto på håndtaket. Eieren meldte at
    // sporet flyttet seg under tommelen og at det var forvirrende å sikte på et
    // mål som beveget seg.
    //
    // DE TO HALVDELENE MÅ MÅLES HVER FOR SEG, og bare en ekte hendelse skiller
    // dem: Playwrights `fill()` fyrer BÅDE `input` og `change`, så et drag må
    // spilles av for hånd. Uten den halvdelen ville en tilbakeføring til `input`
    // gått rett gjennom en «virker fortsatt»-test.
    navn: 'tekststørrelse-slideren viser tallet under draget og setter skalaen ved slipp',
    domene: 'UtseendeInnhold + useUiTextScale',
    async kjør(page) {
      await lukkDrawer(page)
      const ark = await åpneUtseende(page)
      const slider = ark.locator('[data-tekst-slider]')
      if (!await slider.count()) throw new Error('fant ingen tekststørrelse-slider under «Utseende»')

      const skala = () => page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--ui-skala').trim())
      const tall = async () => (await ark.locator('[data-tekst-verdi]').innerText()).trim()

      const før = await skala()
      // DRAG: bare `input`, som en finger på vei over sporet.
      await slider.evaluate((el) => {
        el.value = '160'
        el.dispatchEvent(new Event('input', { bubbles: true }))
      })
      const underDrag = await skala()
      if (underDrag !== før) {
        throw new Error(`skalaen endret seg mens fingeren sto på håndtaket (${før} → ${underDrag})`)
      }
      const visning = await tall()
      if (!visning.startsWith('160')) {
        throw new Error(`tallet over slideren fulgte ikke draget — står på «${visning}»`)
      }

      // SLIPP: `change`, som fyrer ved slipp på både berøring og mus, og med én
      // gang på piltastene.
      await slider.evaluate((el) => el.dispatchEvent(new Event('change', { bubbles: true })))
      const etter = await skala()
      if (Number(etter) !== 1.6) throw new Error(`slippet satte skalaen til «${etter}», ikke 1.6`)

      // NØYTRAL TILSTAND: 100 % igjen, ellers måler de neste sjekkene et
      // forstørret grensesnitt.
      await slider.evaluate((el) => {
        el.value = '100'
        el.dispatchEvent(new Event('input', { bubbles: true }))
        el.dispatchEvent(new Event('change', { bubbles: true }))
      })
      const slutt = await skala()
      if (Number(slutt) !== 1) throw new Error(`kom ikke tilbake til 100 % (står på «${slutt}»)`)
      await page.keyboard.press('Escape')
      await ark.waitFor({ state: 'hidden', timeout: 8000 })
      return `draget viste «${visning}» uten å røre skalaen, slippet satte ${etter}`
    },
  },
  {
    navn: 'hovedfargen velges under «Utseende», justeres i lyst tema og overlever omlasting',
    domene: 'HovedfargeValg + useHovedfarge + lib/hovedfarge',
    async kjør(page) {
      const token = (n) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), n)
      const apne = async () => {
        await åpneUtseende(page)
        await page.locator('[data-hovedfarge]').waitFor({ state: 'visible', timeout: 10_000 })
      }
      await apne()
      const foer = await token('--color-aksent-600')
      if (foer !== '#ffd84a') throw new Error(`standardfargen er ${foer}`)
      const sma = await page.locator('.hf-prove').evaluateAll((l) => l.filter((e) => e.getBoundingClientRect().width < 44).length)
      if (sma) throw new Error(`${sma} fargeprøver er under 44 px`)

      await page.locator('[data-hovedfarge]').getByRole('radio', { name: 'Fjord' }).check()
      if (await token('--color-aksent-600') !== '#2f6fe0') throw new Error('Fjord ble ikke tatt i bruk')
      if (await token('--color-on-aksent') !== '#ffffff') throw new Error('Fjord skal ha hvit tekst')

      const meny = page.getByRole('dialog', { name: 'Utseende' })
      await meny.getByRole('button', { name: 'Lys', exact: true }).click()
      await page.locator('[data-hovedfarge] input[type="color"]').fill('#ffb3c7')
      await page.waitForFunction(() => /Egen farge.*justert.*lyst/s.test(document.querySelector('.hf-status')?.textContent))
      const justert = await token('--color-aksent-600')
      if (justert === '#ffb3c7') throw new Error('lys rosa ble ikke justert på lys bunn')

      await page.reload(); await page.waitForSelector('svg.ark', { timeout: 20_000 })
      if (await token('--color-aksent-600') !== justert) throw new Error('fargen overlevde ikke omlasting')
      await apne()
      await page.locator('[data-hovedfarge]').getByRole('radio', { name: 'Soleie' }).check()
      await meny.getByRole('button', { name: 'Mørk', exact: true }).click()
      if (await token('--color-aksent-600') !== '#ffd84a') throw new Error('standardfargen kom ikke tilbake')
      await page.keyboard.press('Escape')
      await meny.waitFor({ state: 'hidden', timeout: 8000 })
      return `Fjord med hvit tekst, #ffb3c7 ble ${justert} i lyst`
    },
  },
  {
    navn: 'skriften på kartet velges under «Utseende» og slår inn på kartet som står åpent',
    domene: 'UtseendeInnhold + useLabelFonts + useKartKnotter',
    async kjør(page) {
      const landFont = () => page.evaluate(() => {
        const el = [...document.querySelectorAll('*')].find((e) => e.style?.getPropertyValue('--land-font'))
        return el?.style.getPropertyValue('--land-font') ?? ''
      })
      const ark = await åpneUtseende(page)
      const valg = ark.locator('[data-skriftvalg] input[type="radio"]')
      const antall = await valg.count()
      if (antall < 2) throw new Error(`fant ${antall} skriftvalg`)
      await valg.nth(1).check()
      await page.waitForTimeout(300)
      const etter = await landFont()
      if (!/Figtree/.test(etter)) throw new Error(`kartet fikk «${etter}», ikke Figtree`)
      await valg.nth(0).check()
      await page.waitForTimeout(300)
      await page.keyboard.press('Escape')
      await ark.waitFor({ state: 'hidden', timeout: 8000 })
      return `${antall} skriftpar, kartet fikk ${etter.split(',')[0]}`
    },
  },
  {
    navn: 'menyen har Om, Utseende og Preferanser på én rad, og Preferanser virker på kartet',
    domene: 'AppMenu (am-bunnrad) + PreferanserInnhold + useLabelDensity',
    async kjør(page) {
      await page.locator('button[aria-label^="Åpne meny"]').click({ timeout: 10_000 })
      const meny = page.locator('aside[aria-label="Hovedmeny"]')
      await meny.waitFor({ state: 'visible', timeout: 10_000 })
      const rad = await meny.locator('.am-bunn').evaluateAll((l) => l.map((e) => {
        const r = e.getBoundingClientRect()
        return { t: e.textContent.trim(), y: Math.round(r.top), h: r.height, klipp: e.scrollWidth - e.clientWidth }
      }))
      if (rad.map((r) => r.t).join() !== 'Om,Utseende,Preferanser') throw new Error(`raden er ${JSON.stringify(rad)}`)
      if (new Set(rad.map((r) => r.y)).size !== 1 || rad.some((r) => r.h < 44 || r.klipp > 0)) {
        throw new Error(`knappene står ikke på én rad med 44 px: ${JSON.stringify(rad)}`)
      }
      if (await meny.locator('input[type="color"], [data-tekst-slider]').count()) throw new Error('fargene eller tekststørrelsen står i menyen igjen')

      await meny.getByRole('button', { name: 'Preferanser' }).click()
      const ark = page.getByRole('dialog', { name: 'Preferanser' })
      const tetthet = ark.getByRole('group', { name: 'Navnetetthet' })
      await tetthet.waitFor({ state: 'visible', timeout: 10_000 })
      if (await ark.getByText('Tilbake til kartvalg').count()) throw new Error('modalen har en tilbake-knapp')
      const foer = await tetthet.locator('[aria-pressed="true"]').innerText()
      await tetthet.locator('[aria-pressed="false"]').first().click()
      const etter = await tetthet.locator('[aria-pressed="true"]').innerText()
      const iSkuffa = await page.evaluate(() => {
        const p = document.querySelector('#drawer-panel-pref')
        return p ? p.querySelector('[aria-label="Navnetetthet"] [aria-pressed="true"]')?.textContent.trim() : null
      })
      if (etter === foer || (iSkuffa && iSkuffa !== etter)) throw new Error(`valget deles ikke: ${foer} → ${etter}, skuffa ${iSkuffa}`)
      await tetthet.getByRole('button', { name: foer, exact: true }).click()
      await ark.locator('#meny-fane-om').click()
      await ark.locator('#meny-panel-om input[type="range"]').waitFor({ state: 'visible', timeout: 5000 })
      if (await ark.getByText('Bygg om dette').count()) throw new Error('«Bygg om dette området» står igjen')
      await page.keyboard.press('Escape')
      await ark.waitFor({ state: 'hidden', timeout: 8000 })
      return `én rad, tetthet ${foer} → ${etter} og tilbake`
    },
  },
  {
    // v6.6.4: «Hold skjermen våken» har verken knapp eller tekst — sliderens tall
    // og den gule ringen rundt hamburgeren ER hele grensesnittet. Ringen tegnes
    // av `ringDash`, som er enhetstestet, men INGEN enhetstest kan se at ringen
    // faktisk havner i DOM-en, at den forsvinner igjen på 0, eller at
    // nedtellingen når hamburger-knappen — den bor i et annet komponenttre,
    // teleportert til <body>, og bindes bare gjennom singletonen.
    navn: 'hold skjermen våken: slider i menyen gir ring på hamburgeren',
    domene: 'useHoldVaken + AppMenu + AppMenuButton',
    async kjør(page) {
      await page.locator('button[aria-label^="Åpne meny"]').click({ timeout: 10_000 })
      const meny = page.locator('aside[aria-label="Hovedmeny"]')
      await meny.waitFor({ state: 'visible', timeout: 10_000 })

      const slider = meny.locator('.am-wake-range')
      if (!await slider.count()) throw new Error('fant ingen «hold skjermen våken»-slider i hovedmenyen')
      const meta = meny.locator('.am-wake-meta')
      if ((await meta.innerText()).trim() !== 'Av') {
        throw new Error('nedtellingen sto PÅ før noen dro i slideren')
      }
      const ring = page.locator('[data-hovedmeny-knapp] .vaken-bue')
      if (await ring.count()) throw new Error('ringen var tegnet før nedtellingen startet')

      await slider.fill('30')
      const tekst = (await meta.innerText()).trim()
      if (tekst !== '30 minutter igjen') throw new Error(`slideren svarte «${tekst}»`)
      // Merket i hjørnet (v6.6.5): ringen sier hvor langt det er igjen, tallet
      // sier hvor mange minutter. Det bor i et annet komponenttre enn
      // slideren, så bare en ekte måling ser at de to er i takt.
      const merke = page.locator('[data-hovedmeny-knapp] .vaken-merke')
      const merketekst = (await merke.innerText()).trim()
      if (merketekst !== '30') throw new Error(`merket i hjørnet sa «${merketekst}», ikke 30`)
      await ring.waitFor({ state: 'attached', timeout: 5000 })
      const strek = await ring.evaluate((e) => getComputedStyle(e).stroke)
      if (strek !== 'rgb(255, 216, 74)') throw new Error(`ringen er ikke gul, men «${strek}»`)
      const andel = (await ring.getAttribute('stroke-dasharray')).split(' ').map(Number)
      if (andel[0] / andel[1] < 0.98) throw new Error(`ringen startet på ${andel.join('/')}, ikke full`)

      // Prikken skal stå i enden av buen, og den skal puste.
      const prikk = page.locator('[data-hovedmeny-knapp] .vaken-prikk')
      const avvik = await prikk.evaluate((e) => {
        const bue = e.closest('button').querySelector('.vaken-bue')
        const [igjen] = bue.getAttribute('stroke-dasharray').split(' ').map(Number)
        const p = bue.getPointAtLength(Math.min(igjen, bue.getTotalLength())).matrixTransform(bue.getScreenCTM())
        const r = e.getBoundingClientRect()
        return Math.hypot(r.x + r.width / 2 - p.x, r.y + r.height / 2 - p.y)
      })
      if (avvik > 1.5) throw new Error(`prikken står ${avvik.toFixed(1)} px fra enden av buen`)
      const [hvile, ute] = await prikk.evaluate((e) => {
        const a = e.getAnimations()[0]
        if (!a) return [0, 0]
        a.pause()
        const bredde = [0, 1000].map((t) => { a.currentTime = t; return e.getBoundingClientRect().width })
        a.play()
        return bredde
      })
      if (!(ute > hvile * 1.4)) throw new Error(`prikken puster ikke: ${hvile} → ${ute} px`)
      const label = await page.locator('[data-hovedmeny-knapp]').getAttribute('aria-label')
      if (!/våken i 30 minutter/.test(label ?? '')) {
        throw new Error(`hamburgerens aria-label sier ingenting om nedtellingen: «${label}»`)
      }

      // NØYTRAL TILSTAND: 0 slår av igjen, ellers står ringen og teller mens de
      // neste sjekkene måler farger og trefflater på kartet.
      await slider.fill('0')
      if ((await meta.innerText()).trim() !== 'Av') throw new Error('0 slo ikke av nedtellingen')
      if (await ring.count()) throw new Error('ringen ble stående etter at nedtellingen ble slått av')
      if (await prikk.count()) throw new Error('prikken ble stående etter at nedtellingen ble slått av')
      if (await merke.count()) throw new Error('merket ble stående etter at nedtellingen ble slått av')

      await page.keyboard.press('Escape')
      await meny.waitFor({ state: 'hidden', timeout: 8000 })
      return 'slider → 30 min ga gul ring, prikk som puster, merke «30» og aria-label; 0 ryddet dem bort'
    },
  },
  {
    // TEKSTSTØRRELSEN ER EN SLIDER (v7.8.4), og «fritt valg» er en påstand som
    // må måles. Fire knapper ble til ett spenn fra 100 til 200 %, og
    // invarianten eieren ba om er at en verdi MELLOM hakkene overlever hele
    // veien ut: menyen setter 137, og A-knappen i et ark viser 137 — ikke 125
    // eller 150. Enhetstesten dekker regnestykket (`klemTextScale`), men ikke
    // at slideren er koblet til den globale singletonen eller at panelene
    // leser den uavrundet.
    //
    // OG HAKKENE ER FORTSATT KNAPPENS: et trykk fra 137 skal gå til 150, ikke
    // tilbake til 100. Det var den gamle regelen for en «ukjent» verdi, og med
    // en fri slider ville den lest som at knappen nullstilte innstillingen.
    navn: 'tekststørrelsen er en fri slider, og A-knappen viser den nøyaktig',
    domene: 'UtseendeInnhold + useUiTextScale',
    async kjør(page) {
      await lukkDrawer(page)
      const ark = await åpneUtseende(page)

      const slider = ark.locator('[data-tekst-slider]')
      if (!(await slider.count())) {
        throw new Error('fant ingen tekststørrelse-slider under «Utseende» — '
          + 'står de fire knappene der igjen?')
      }
      const spenn = await slider.evaluate((e) => [e.min, e.max, e.step].join('/'))
      if (spenn !== '100/200/1') {
        throw new Error(`slideren spenner «${spenn}», ikke 100/200 i hele prosent`)
      }
      await slider.fill('137')
      await page.waitForTimeout(250)
      const lagret = await page.evaluate(() => localStorage.getItem('lende-ui-text-scale'))
      if (Number(lagret) !== 1.37) {
        throw new Error(`menyen lagret «${lagret}», ikke 1.37 — klemmes verdien til et hakk?`)
      }
      const verdi = (await ark.locator('[data-tekst-verdi]').innerText()).trim()
      if (!/137\s*%/.test(verdi)) throw new Error(`menyen viser «${verdi}», ikke 137 %`)

      await page.keyboard.press('Escape')
      await ark.waitFor({ state: 'hidden', timeout: 8000 })

      // A-KNAPPEN I ET ARK: viser 137, men trykker seg til 150.
      await åpneDrawer(page)
      const A = page.locator('button[aria-label^="Tekststørrelse i grensesnittet"]').first()
      if (!(await A.count())) throw new Error('fant ingen A-knapp i skuffens hode')
      const før = await A.getAttribute('aria-label')
      if (!/137 prosent/.test(før || '')) {
        throw new Error(`A-knappen viser ikke den satte prosenten: «${før}»`)
      }
      await A.click()
      await page.waitForTimeout(300)
      const etter = await A.getAttribute('aria-label')
      if (!/150 prosent/.test(etter || '')) {
        throw new Error(`et trykk fra 137 % endte på «${etter}» — det skal gå til `
          + 'FØRSTE hakk over, ikke tilbake til start')
      }

      // NØYTRAL TILSTAND: skalaen er global og persistert.
      await page.evaluate(() => { localStorage.setItem('lende-ui-text-scale', '1') })
      await page.reload({ waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
        null, { timeout: 30_000 })
      await lukkDrawer(page)
      return 'slider 100–200 % satte 1.37, A-knappen viste 137 % og trykket seg til 150 %'
    },
  },
  {
    // v6.5.50: `checkForUpdateNow()` i lib/swUpdate.js ble skrevet for en
    // «Se etter oppdatering»-knapp som ble igjen i svg-insights da Lende ble
    // skilt ut — funksjonen sto med NULL kallere, og appen hadde ingen manuell
    // vei til en ny versjon. Ingen enhetstest kan se det: en ubrukt eksport er
    // helt gyldig kode, og et manglende kallsted er nettopp ingenting. Derfor
    // måles knappen her, der den faktisk må stå og svare.
    navn: 'versjonslinja i hovedmenyen kan se etter oppdatering',
    domene: 'VersjonSjekk + swUpdate',
    async kjør(page) {
      await page.locator('button[aria-label="Åpne meny"]').click({ timeout: 10_000 })
      const meny = page.locator('aside[aria-label="Hovedmeny"]')
      await meny.waitFor({ state: 'visible', timeout: 10_000 })

      const versjon = meny.locator('.vs-rad')
      if (!await versjon.count()) throw new Error('fant ingen versjonslinje i hovedmenyen')
      const linje = (await versjon.first().innerText()).trim()
      if (!/Versjon \d+\.\d+\.\d+/.test(linje)) {
        throw new Error(`versjonslinja mangler versjonsnummeret: «${linje}»`)
      }

      const knapp = meny.locator('button.vs-knapp')
      if (!await knapp.count()) throw new Error('«Se etter oppdatering» finnes ikke i versjonslinja')
      const status = meny.locator('.vs-status')
      if ((await status.innerText()).trim()) {
        throw new Error('statuslinja hadde tekst FØR noen spurte')
      }

      await knapp.first().click({ timeout: 10_000 })
      // Utfallet avhenger av om preview-serveren rakk å registrere en SW, og
      // begge svarene er riktige — det som måles er at knappen svarer I DET HELE
      // TATT. En knapp som blir stående taus er den ene feilen som ikke synes.
      await status.filter({ hasText: /\S/ }).waitFor({ state: 'visible', timeout: 20_000 })
      const svar = (await status.innerText()).trim()
      const kjente = [
        'Ser etter ny versjon …', 'Ny versjon er klar.',
        'Du har nyeste versjon.', 'Kan ikke sjekke her.', 'Fikk ikke kontakt. Prøv igjen.',
      ]
      if (!kjente.includes(svar)) throw new Error(`ukjent svar fra versjonssjekken: «${svar}»`)

      // v7.9.15: et trykk på versjonsteksten kopierer den. Headless kan nekte
      // utklippstavla, så begge svarene godtas — det som måles er at den svarer.
      await meny.locator('button.vs-kopier').first().click({ timeout: 10_000 })
      await status.filter({ hasText: /kopier/i }).waitFor({ state: 'visible', timeout: 8000 })

      // NØYTRAL TILSTAND: menyen lukkes igjen, ellers står den over kartet og
      // neste sjekk finner ingenting å trykke på.
      await page.keyboard.press('Escape')
      await meny.waitFor({ state: 'hidden', timeout: 8000 })
      return `versjonslinja svarte «${svar}»`
    },
  },
  {
    // v6.5.39: «Mine kart» ble stående oppå kartet når man valgte kartet man
    // ALLEREDE sto i. AppMenu lukker modalen på en rute-watch, og en push til
    // gjeldende rute er en no-op — `route.fullPath` endrer seg ikke, så watchen
    // fyrer aldri. Med ETT lagret kart traff det hver gang: boot-gjenopptaket
    // sender deg rett inn i det ene kartet du har, så raden i lista ER kartet du
    // står i. Med to kart traff man vanligvis det andre og så det aldri.
    //
    // Ingen enhetstest kan se dette — det bor i AppMenu + MapLibrary + router
    // sammen — så det måles her, og med ETT kart i basen, som er tilfellet som
    // brakk. Sjekken seeder derfor IndexedDB selv og rydder etter seg.
    navn: 'Mine kart lukker seg når man velger kartet man alt står i',
    domene: 'AppMenu + MapLibrary',
    async kjør(page) {
      const ID = 'royk-ett-kart'
      const seed = () => evalMedTak(page, async (id) => {
        const svg = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`)
          .then((r) => r.text())
        const post = {
          id, navn: 'Røyk-arket', svg, opprettet: Date.now(),
          bbox: { south: 59.79, north: 59.84, west: 10.37, east: 10.46 },
          equidistanceM: 20, isAuto: false, partial: false, annotations: [], tracks: [],
        }
        const db = await new Promise((ok, nei) => {
          const r = indexedDB.open('lende-maps', 3)
          r.onsuccess = () => ok(r.result)
          r.onerror = () => nei(r.error)
        })
        await new Promise((ok, nei) => {
          const t = db.transaction(['maps', 'meta'], 'readwrite')
          t.objectStore('maps').put(post)
          const { svg: _s, annotations: _a, tracks: _t, ...lett } = post
          t.objectStore('meta').put({ ...lett, hasDem: false, sizeBytes: svg.length })
          t.oncomplete = ok
          t.onerror = () => nei(t.error)
        })
        db.close()
      }, ID)

      const rydd = async () => {
        await evalMedTak(page, async (id) => {
          const db = await new Promise((ok, nei) => {
            const r = indexedDB.open('lende-maps', 3)
            r.onsuccess = () => ok(r.result)
            r.onerror = () => nei(r.error)
          })
          await new Promise((ok) => {
            const t = db.transaction(['maps', 'meta'], 'readwrite')
            t.objectStore('maps').delete(id)
            t.objectStore('meta').delete(id)
            t.oncomplete = ok
            t.onerror = ok
          })
          db.close()
        }, ID).catch(() => {})
        await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
      }

      try {
        await seed()
        // STÅ I kartet. Det er hele forutsetningen: navigasjonen lista utløser
        // er da en no-op, og det er nettopp den rute-watchen ikke ser.
        await page.goto(`${BASE}/kart/${ID}`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })

        await page.locator('button[aria-label="Åpne meny"]').click({ timeout: 10_000 })
        await page.locator('aside[aria-label="Hovedmeny"]')
          .waitFor({ state: 'visible', timeout: 10_000 })
        await page.locator('button.am-kart')
          .click({ timeout: 10_000 })

        const modal = page.locator('[role="dialog"][aria-label="Mine kart"]')
        await modal.waitFor({ state: 'visible', timeout: 10_000 })
        // Modalen er synlig FØR lista er lest: `listMaps()` er et async
        // IndexedDB-oppslag, og `count()` venter ikke. Uten en waitFor er
        // sjekken en kappestrid mot databasen som den taper når runneren har
        // en treg dag.
        const rad = modal.locator('div.font-medium', { hasText: 'Røyk-arket' })
        await rad.first().waitFor({ state: 'visible', timeout: 10_000 }).catch(() => {})
        const antall = await rad.count()
        if (antall !== 1) throw new Error(`ventet ETT kart i lista, fant ${antall}`)

        await rad.first().click({ timeout: 10_000 })
        // Modalen skal være borte. Uten fiksen står den her for alltid.
        await modal.waitFor({ state: 'hidden', timeout: 8000 })
        return 'ett kart, samme rute — modalen lukket'
      } finally {
        await rydd().catch(() => {})
      }
    },
  },
  {
    // SLETTER MAN KARTET MAN STÅR I (v7.8.13), ble det ikke borte: SVG-en lå
    // ferdig rendret i DOM-en, og visningen oppførte seg som et kart helt til
    // neste last. Kjeden som retter det — deleteMap → onKartSlettet → MapView →
    // MapStatusOverlays — går gjennom en ekte IndexedDB og en ekte modal, så
    // ingen enhetstest ser den. Sjekken seeder sitt eget kart, står i det, og
    // sletter det fra «Mine kart» slik en bruker gjør det.
    //
    // `confirm` MÅ håndteres: MapLibrary spør før den sletter, og en dialog
    // ingen svarer på blokkerer hele sjekken.
    navn: 'sletter man kartet man står i, sier visningen fra',
    domene: 'mapStorage.onKartSlettet + MapView + MapStatusOverlays',
    async kjør(page) {
      const ID = 'royk-slettet-kart'
      const rydd = async () => {
        page.removeAllListeners('dialog')
        await evalMedTak(page, async (id) => {
          const db = await new Promise((ok, nei) => {
            const r = indexedDB.open('lende-maps', 3)
            r.onsuccess = () => ok(r.result)
            r.onerror = () => nei(r.error)
          })
          await new Promise((ok) => {
            const t = db.transaction(['maps', 'meta'], 'readwrite')
            t.objectStore('maps').delete(id)
            t.objectStore('meta').delete(id)
            t.oncomplete = ok
            t.onerror = ok
          })
          db.close()
        }, ID).catch(() => {})
        await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
      }

      try {
        await evalMedTak(page, async (id) => {
          const svg = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`)
            .then((r) => r.text())
          const post = {
            id, navn: 'Slette-arket', svg, opprettet: Date.now(),
            bbox: { south: 59.79, north: 59.84, west: 10.37, east: 10.46 },
            equidistanceM: 20, isAuto: false, partial: false, annotations: [], tracks: [],
          }
          const db = await new Promise((ok, nei) => {
            const r = indexedDB.open('lende-maps', 3)
            r.onsuccess = () => ok(r.result)
            r.onerror = () => nei(r.error)
          })
          await new Promise((ok, nei) => {
            const t = db.transaction(['maps', 'meta'], 'readwrite')
            t.objectStore('maps').put(post)
            const { svg: _s, annotations: _a, tracks: _t, ...lett } = post
            t.objectStore('meta').put({ ...lett, hasDem: false, sizeBytes: svg.length })
            t.oncomplete = ok
            t.onerror = () => nei(t.error)
          })
          db.close()
        }, ID)

        await page.goto(`${BASE}/kart/${ID}`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })

        page.on('dialog', (d) => d.accept())
        await page.locator('button[aria-label="Åpne meny"]').click({ timeout: 10_000 })
        await page.locator('aside[aria-label="Hovedmeny"]')
          .waitFor({ state: 'visible', timeout: 10_000 })
        await page.locator('button.am-kart')
          .click({ timeout: 10_000 })
        const modal = page.locator('[role="dialog"][aria-label="Mine kart"]')
        await modal.waitFor({ state: 'visible', timeout: 10_000 })
        const rad = modal.locator('div.font-medium', { hasText: 'Slette-arket' })
        await rad.first().waitFor({ state: 'visible', timeout: 10_000 })
        // EKSAKT aria-label: «Slett alle kart» står i samme modal, og en
        // prefiks-treffer ville tømt hele basen for de andre sjekkene.
        await modal.locator('button[aria-label="Slett Slette-arket"]')
          .first().click({ timeout: 10_000 })

        // Meldinga står BAK modalen — den lukkes ikke av en sletting — så vi
        // leser den direkte og ikke via synlighet.
        const andre = await evalMedTak(page, async () => {
          const db = await new Promise((ok) => { const r = indexedDB.open('lende-maps', 3); r.onsuccess = () => ok(r.result) })
          const alle = await new Promise((ok) => { const r = db.transaction('meta').objectStore('meta').getAll(); r.onsuccess = () => ok(r.result) })
          db.close()
          return alle.filter((k) => !k.isAuto && !/^fritt/.test(k.id) && k.id !== 'royk-slettet-kart').length
        })
        const melding = page.locator('[role="alert"]', { hasText: andre ? 'Kartet er slettet' : 'Du har ingen kart' })
        await melding.waitFor({ timeout: 10_000 })
          .catch(() => { throw new Error('visningen sa ikke fra at kartet var slettet') })

        // DE TO VEIENE VIDERE MÅ VÆRE DER, og «Nytt turkart» må faktisk åpne
        // menyens modal — den har ingen rute, så koblingen er hele poenget.
        for (const navn of [andre ? 'Mine kart' : 'Kart der du er', 'Nytt turkart']) {
          if (!(await melding.locator('button', { hasText: navn }).count())) {
            throw new Error(`meldinga manglet veien videre: «${navn}»`)
          }
        }
        if (await melding.locator('button').count() !== 2) throw new Error('meldinga har ikke nøyaktig to knapper')
        await page.locator('button[aria-label="Lukk"]').first().click({ timeout: 10_000 })
        await page.waitForTimeout(400)
        await melding.locator('button', { hasText: 'Nytt turkart' }).click({ timeout: 10_000 })
        const nytt = page.locator('[role="dialog"][aria-label="Nytt turkart"]')
        await nytt.waitFor({ state: 'visible', timeout: 10_000 })
          .catch(() => { throw new Error('«Nytt turkart» åpnet ingen modal') })
        await page.locator('button[aria-label="Lukk"]').first().click({ timeout: 10_000 })
        await page.waitForTimeout(300)
        return `sletting gir melding med begge veiene videre (${andre} andre kart), og «Nytt turkart» åpner`
      } finally {
        await rydd().catch(() => {})
      }
    },
  },
  {
    // v6.5.52. Stjernemerkingen bor i tre lag som ingen enhetstest ser sammen:
    // kart-recorden i IndexedDB, ringen som pipelinen tegner inn i SVG-en, og
    // pilla i «Mine kart». Sjekken seeder derfor sitt eget kart — Vardåsen har
    // ingen record, og `kanLagre` er falsk nettopp der — og legger to
    // kulturminne-markører i arket, der BARE den ene er stjernemerket. To
    // retninger er hele poenget: en `merkAlle` som ringer alt, eller ingenting,
    // ville sett like grønn ut med bare den positive halvdelen.
    navn: 'stjernemerket kulturminne får ring, og kartet får pille',
    domene: 'useStjerneminner + MapLibrary',
    async kjør(page) {
      const ID = 'royk-stjerneminne'
      const rydd = async () => {
        await evalMedTak(page, async (id) => {
          const db = await new Promise((ok, nei) => {
            const r = indexedDB.open('lende-maps', 3)
            r.onsuccess = () => ok(r.result)
            r.onerror = () => nei(r.error)
          })
          await new Promise((ok) => {
            const t = db.transaction(['maps', 'meta'], 'readwrite')
            t.objectStore('maps').delete(id)
            t.objectStore('meta').delete(id)
            t.oncomplete = ok
            t.onerror = ok
          })
          db.close()
        }, ID).catch(() => {})
        await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
      }

      try {
        await evalMedTak(page, async (id) => {
          const rå = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`)
            .then((r) => r.text())
          // To markører av samme form som useHeritageLayers bygger: en <g> med
          // data-kulturminne-id, plassert i meter-rommet.
          const markorer =
            '<g data-kulturminne-id="royk-1" transform="translate(400,400)">' +
            '<circle r="1.2" fill="#b03a2e"/></g>' +
            '<g data-kulturminne-id="royk-2" transform="translate(600,400)">' +
            '<circle r="1.2" fill="#b03a2e"/></g>'
          const svg = rå.replace(/<\/svg>\s*$/, `${markorer}</svg>`)
          const post = {
            id, navn: 'Stjerne-arket', svg, opprettet: Date.now(),
            bbox: { south: 59.79, north: 59.84, west: 10.37, east: 10.46 },
            equidistanceM: 20, isAuto: false, partial: false, annotations: [], tracks: [],
            stjerneminner: ['k:royk-1'],
          }
          const db = await new Promise((ok, nei) => {
            const r = indexedDB.open('lende-maps', 3)
            r.onsuccess = () => ok(r.result)
            r.onerror = () => nei(r.error)
          })
          await new Promise((ok, nei) => {
            const t = db.transaction(['maps', 'meta'], 'readwrite')
            t.objectStore('maps').put(post)
            const { svg: _s, annotations: _a, tracks: _t, ...lett } = post
            t.objectStore('meta').put({ ...lett, hasDem: false, sizeBytes: svg.length })
            t.oncomplete = ok
            t.onerror = () => nei(t.error)
          })
          db.close()
        }, ID)

        await page.goto(`${BASE}/kart/${ID}`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        // Kartflata har bare utsnittet i DOM-en, og markørene står utenfor
        // åpningsbildet: zoom ut til hele arket, så får den ringen der.
        await ventPåFerdigKart(page)
        await pekMidtPaaKartet(page)
        for (let i = 0; i < 12; i++) {
          await page.mouse.wheel(0, HJUL)
          await page.waitForTimeout(60)
        }
        // Ringen legges på i det markøren monteres; skjermgulvet følger når
        // zoomen har satt seg.
        await page.waitForTimeout(900)
        await page.waitForFunction(
          () => !!document.querySelector('[data-kulturminne-id="royk-1"] > .stjerne-ring'),
          null, { timeout: 15_000 })

        // Gulvet skrives når zoomen har SATT seg (140 ms debounce i MapView).
        await page.waitForFunction(
          () => document.querySelector('[data-kulturminne-id="royk-1"] > .stjerne-ring')
            ?.hasAttribute('transform'),
          null, { timeout: 10_000 })
        const ring = await evalMedTak(page, () => {
          const merket = document.querySelector('[data-kulturminne-id="royk-1"] > .stjerne-ring')
          const umerket = document.querySelector('[data-kulturminne-id="royk-2"] > .stjerne-ring')
          const cs = getComputedStyle(merket)
          return {
            umerket: !!umerket,
            farge: cs.color,
            treff: cs.pointerEvents,
            pulser: merket.querySelectorAll('.stjerne-puls').length,
            // SKJERMSTØRRELSEN HAR ET GULV (v9.0.2). Ringen er 8 mm i et rom
            // av bakke-meter, altså halvannen piksel når hele arket er i
            // bildet — den fantes, men kunne ikke ses på et gjenåpnet kart.
            bredde: Math.round(merket.querySelector('.stjerne-ring-fast').getBoundingClientRect().width),
            fast: Number(getComputedStyle(merket.querySelector('.stjerne-ring-fast')).opacity),
            flate: !!merket.querySelector('.stjerne-ring-flate'),
            // Ringen skal ligge UNDER symbolet, altså først i markøren.
            forst: merket.parentElement.firstElementChild === merket,
          }
        })
        if (ring.umerket) throw new Error('markør uten stjerne fikk ring likevel')
        // De to valørene fra stjerneRingFarge(): mørkt ark #ffd24a, lyst #8a5f00.
        const FARGER = ['rgb(255, 210, 74)', 'rgb(138, 95, 0)']
        if (!FARGER.includes(ring.farge)) throw new Error(`uventet ringfarge: ${ring.farge}`)
        if (ring.treff !== 'none') throw new Error(`ringen tar trykk (${ring.treff})`)
        if (ring.pulser !== 2) throw new Error(`ventet to pulser, fant ${ring.pulser}`)
        if (!ring.forst) throw new Error('ringen ligger over symbolet, ikke under')
        if (ring.bredde < 30) {
          throw new Error(`ringen er ${ring.bredde} px på et kart zoomet ut til hele arket — `
            + 'gulvet (stjerneRingSkala) skal holde den synlig')
        }
        if (!(ring.fast >= 0.9) || !ring.flate) {
          throw new Error(`omrisset står på ${ring.fast} og flata ${ring.flate ? 'finnes' : 'mangler'} `
            + '— markeringen skal være tydelig også når pulsene er svake')
        }

        await page.locator('button[aria-label="Åpne meny"]').click({ timeout: 10_000 })
        await page.locator('aside[aria-label="Hovedmeny"]')
          .waitFor({ state: 'visible', timeout: 10_000 })
        await page.locator('button.am-kart')
          .click({ timeout: 10_000 })
        const modal = page.locator('[role="dialog"][aria-label="Mine kart"]')
        await modal.waitFor({ state: 'visible', timeout: 10_000 })
        const pille = modal.locator('button[title*="stjernemerke"]')
        await pille.first().waitFor({ state: 'visible', timeout: 10_000 })
        const tekst = (await pille.first().innerText()).trim()
        if (!tekst.endsWith('1')) throw new Error(`ventet «1» i pilla, fant «${tekst}»`)

        // v9.0.34: pilla er en knapp som åpner kartet zoomet inn på første
        // stjernemerke. Kartet i lista ER det vi står i, så ruta endrer seg
        // ikke — nettopp tilfellet en query-basert bestilling ville mistet.
        // Avstanden mellom de to markørene (200 m i terrenget) er zoomen.
        const avstand = () => evalMedTak(page, () => {
          const midt = (id) => {
            const r = document.querySelector(`[data-kulturminne-id="${id}"] circle`).getBoundingClientRect()
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
          }
          const a = midt('royk-1'), b = midt('royk-2')
          return { px: Math.hypot(a.x - b.x, a.y - b.y), a, w: innerWidth, h: innerHeight }
        })
        const for_ = await avstand()
        await pille.first().click({ timeout: 10_000 })
        await modal.waitFor({ state: 'hidden', timeout: 10_000 })
        await page.waitForTimeout(1500)
        const etter = await avstand()
        if (!(etter.px > for_.px * 1.5)) {
          throw new Error(`stjerna zoomet ikke inn: 200 m var ${Math.round(for_.px)} px, er ${Math.round(etter.px)} px`)
        }
        if (Math.abs(etter.a.x - etter.w / 2) > etter.w * 0.3 || Math.abs(etter.a.y - etter.h / 2) > etter.h * 0.3) {
          throw new Error(`stjernemerket står ikke midt i bildet: (${Math.round(etter.a.x)}, ${Math.round(etter.a.y)}) av ${etter.w} × ${etter.h}`)
        }

        return `ring i kartet (${ring.farge}, ${ring.bredde} px), pille med 1 i Mine kart, `
          + `og et trykk zoomer inn (200 m: ${Math.round(for_.px)} → ${Math.round(etter.px)} px)`
      } finally {
        await rydd().catch(() => {})
      }
    },
  },
  {
    // v5.25.6-regresjonsvakt. Står SIST med vilje: sjekken setter kart-temaet,
    // og kart-temaet er inngangsverdi for 3D-visningens dag/natt-tilstand.
    // Første plassering var midt i lista, og da arvet sol/måne-sjekken et lyst
    // kart der den før hadde arvet Curves — dag→natt-trykket re-baket 4096²-
    // teksturen og blokkerte hovedtråden forbi klikkets timeout. Sjekken var
    // riktig, plasseringen var feil. Ligger den bakerst, kan ingen arve den.
    // Håndtakets strek er sort på lyse kart og hvit på
    // mørke, og den avgjørelsen MÅ komme fra KARTETS tema og ikke app-chromets:
    // turkart, print og padling er lyse kart som normalt vises med mørkt chrome.
    // Første utgave brukte --color-ink (app-chromet) og ga åtte nesten usynlige
    // hvite vinkler på kremgul bakgrunn. Enhetstestene kan ikke se det —
    // fargevalget bor i en CSS-klasse mot en computed. Derfor måler denne den
    // FAKTISKE luminansen av streken mot kartets --bg, i begge retninger.
    navn: 'kanthåndtakets strek kontrasterer kartet i begge temaer',
    domene: 'useMapExtend',
    async kjør(page) {
      const lum = (farge) => {
        const m = /(-?[\d.]+)[,\s]+(-?[\d.]+)[,\s]+(-?[\d.]+)/.exec(farge || '')
        if (!m) return null
        return 0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]
      }
      // Streken males i browseren, så vi leser den ut av getComputedStyle på en
      // ekte path og --bg på samme sted temaet setter den.
      const mål = () => page.evaluate(() => {
        const el = document.querySelector('[data-map-inner]')
        const p = document.querySelector('button[aria-label^="Hent kartfliser mot"] path')
        if (!el) throw new Error('fant ikke [data-map-inner]')
        if (!p) throw new Error('fant ingen kanthåndtak å måle streken på')
        const cs = getComputedStyle(p)
        // Tomt --bg = lyst standard-tema (det setter ingen vars). Da er
        // bakgrunnen katalogens egen kremgule, og vi må oppgi den selv.
        const bg = getComputedStyle(el).getPropertyValue('--bg').trim()
        return { strek: cs.stroke, bg: bg || '#fefae0' }
      })
      const somRgb = async (hex) => page.evaluate((h) => {
        if (h.startsWith('rgb')) return h
        const d = document.createElement('div')
        d.style.color = h; document.body.appendChild(d)
        const ut = getComputedStyle(d).color; d.remove(); return ut
      }, hex)

      const vurder = async (merkelapp) => {
        const { strek, bg } = await mål()
        const ls = lum(strek), lb = lum(await somRgb(bg))
        if (ls == null || lb == null) throw new Error(`kunne ikke lese farger (${merkelapp}): strek "${strek}", bg "${bg}"`)
        if (Math.abs(ls - lb) < 90) {
          throw new Error(`streken forsvinner i kartet (${merkelapp}): strek-lum ${ls.toFixed(0)} mot bg-lum ${lb.toFixed(0)} — leser fargen app-chromet i stedet for kart-temaet?`)
        }
        return `${merkelapp}: ${ls.toFixed(0)} mot ${lb.toFixed(0)}`
      }

      // Sjekken SETTER begge temaene selv i stedet for å måle det den arver.
      // Kommer vi hit fra et mørkt kart, ville «lyst kart» målt et mørkt og
      // bestått uten å ha sett den feilen den finnes for.
      // Kartstilene (Turkart, Orientering, Padling) bor i STIL-fana, og
      // knappene har en beskrivelse under navnet — derfor uankret regex.
      const settKartstil = async (re) => {
        await åpneDrawer(page)
        await velgValg(page, 'kartstil')
        await klikkTekst(page, re)
        await page.waitForTimeout(700)
        await lukkDrawer(page)
        await page.waitForTimeout(250)
      }

      await settKartstil(/^Turkart/)
      const lyst = await vurder('lyst kart (Turkart)')

      // MØRKT KART VIA «NATT»-SNARVEIEN (v7.8.12). Stemning-fana er borte, og
      // snarveien er den ene veien dit fra grensesnittet. Nå skal streken ha
      // snudd til hvit.
      await klikkSnarvei(page, 'natt')
      await page.waitForTimeout(900)
      await lukkSnarveiRad(page)
      await page.waitForTimeout(250)
      const morkResultat = await vurder('mørkt kart («Natt»)')

      // Nøytral tilstand for neste sjekk: tilbake til det lyse utgangspunktet.
      await settKartstil(/^Turkart/)
      return `${lyst}; ${morkResultat}`
    },
  },
  {
    // v6.5.43: A-knappen i infopanelenes hode. Enhetstesten dekker regelen
    // (`nesteTextScale`), men ikke at knappen sitter i skuffen, at den treffer
    // den globale singletonen, eller at skuffen tåler resultatet. Sjekken
    // TRYKKER derfor og LESER `zoom` på flata under.
    navn: 'A-knappen i skuffen skrur tekststørrelsen',
    domene: 'useUiTextScale',
    async kjør(page) {
      await åpneDrawer(page)
      const knapp = page.locator('button[aria-label^="Tekststørrelse i grensesnittet"]').first()
      if (!(await knapp.count())) throw new Error('fant ingen A-knapp i skuffens hode')
      const zoomNå = () => page.evaluate(() => {
        const el = [...document.querySelectorAll('[style*="zoom"]')]
          .find((n) => n.offsetParent && n.closest('.drawer-shell, [class*="drawer"]'))
        return el ? getComputedStyle(el).zoom : null
      })
      const før = await zoomNå()
      await knapp.click()
      await page.waitForTimeout(300)
      const etter = await zoomNå()
      const etikett = await knapp.getAttribute('aria-label')
      if (etter === før) throw new Error(`zoom sto stille på ${før} etter trykk`)
      if (!/125 prosent/.test(etikett || '')) {
        throw new Error(`knappen bærer ikke sin egen tilstand: «${etikett}»`)
      }
      // Skuffen må fortsatt kunne rulles til bunns — en tekstskala som skyver
      // fanene ut av flata er verre enn ingen knapp.
      const rull = await page.evaluate(() => {
        const el = [...document.querySelectorAll('div')]
          .find((n) => n.offsetParent && n.scrollHeight > n.clientHeight + 4 && n.querySelector('#drawer-panel-lag'))
        if (!el) return null
        el.scrollTop = el.scrollHeight
        return el.scrollTop > 0
      })
      // NØYTRAL TILSTAND: skalaen er global og persistert. Rund tilbake til
      // 100 % framfor å la neste sjekk måle en 125 %-layout.
      for (let i = 0; i < 3; i++) { await knapp.click(); await page.waitForTimeout(200) }
      const tilbake = await knapp.getAttribute('aria-label')
      await lukkDrawer(page)
      if (!/100 prosent/.test(tilbake || '')) throw new Error(`rundet ikke tilbake: «${tilbake}»`)
      return `zoom ${før} → ${etter}, skuffen ruller ${rull}, runder tilbake til 100 %`
    },
  },
  {
    // v6.5.43: manifestet låste den installerte appen til høykant. Nå roterer
    // den, og da må liggende faktisk være brukbart. Enhetstesten ser bare
    // manifest-feltet; dette måler layouten i den retningen ingen sjekk hittil
    // har sett.
    navn: 'kartet tåler liggende skjerm',
    domene: 'MapView',
    async kjør(page) {
      const mål = async () => page.evaluate(() => {
        const d = document.documentElement
        let verst = null
        for (const el of document.querySelectorAll('.kart-ui *')) {
          const r = el.getBoundingClientRect()
          if (r.width === 0 || r.height === 0) continue
          if (getComputedStyle(el).position === 'absolute' && el.tagName === 'IMG') continue
          const ut = Math.round(r.right - innerWidth)
          if (ut > 2 && (!verst || ut > verst.ut)) {
            verst = { ut, hvem: `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}` }
          }
        }
        return { doc: d.scrollWidth - d.clientWidth, verst }
      })
      const stående = await mål()
      // EN RØD SJEKK HER MÅ IKKE FORGIFTE DE NESTE (v7.1.1). Restaureringen av
      // viewporten sto SIST i kroppen, så det første kastet hoppet over den og
      // lot hele resten av suiten kjøre på 900 × 430. Chat-sjekken ved 200 %
      // tekst ble rød av nettopp det, ikke av noe i chatten. `finally` gir
      // mobil-viewporten tilbake uansett hvordan sjekken ender.
      try {
        await page.setViewportSize({ width: 900, height: 430 })
        await page.waitForTimeout(700)
        const liggende = await mål()
        // Sammenlikningen er mot STÅENDE og ikke mot null: kart-SVG-en og de
        // dokkede lende-pilene stikker utenfor i begge retninger med vilje, så en
        // absolutt terskel ville vært rød fra dag én. Spørsmålet er om ROTASJONEN
        // gjorde det verre.
        if (liggende.doc > stående.doc + 1) {
          throw new Error(`dokumentet renner ut i liggende: ${liggende.doc} px mot ${stående.doc} px stående`)
        }
        // Skuffen må åpne og lukke på 430 px høyde — det er den flata som har
        // minst å gå på når høyden halveres.
        await åpneDrawer(page)
        // Spørsmålet er om skuffen er BRUKBAR, ikke om den tilfeldigvis renner
        // over: på 900 px bredde kan innholdet få plass, og en sjekk som krever
        // en rulleflate ville da vært rød uten at noe var galt. Måler derfor at
        // fane-knappen finnes, er synlig, og ligger innenfor viewporten.
        const skuff = await page.evaluate(() => {
          const b = [...document.querySelectorAll('button')]
            .find((n) => n.offsetParent && n.id === 'valg-fane-vis')
          if (!b) return null
          const r = b.getBoundingClientRect()
          const treff = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
          return {
            innenfor: r.top >= -1 && r.bottom <= innerHeight + 1,
            trykkbar: !!treff && b.contains(treff),
            // Overlegget skal ikke kunne rulles i det hele tatt (v6.5.68) — er
            // det rullet, har noe fått fokus utenfor kanten og dratt hele
            // kart-chromet med seg.
            rullet: Math.round(document.querySelector('.kart-ui')?.scrollTop || 0),
            // Navigasjonssøyla skal holde seg innenfor skjermen og rulle i seg
            // selv når den ikke får plass — renner den ut, er de nederste
            // knappene ikke til å nå.
            søyleUt: (() => {
              const g = document.querySelector('.nav-soyle')
              return g ? Math.round(g.getBoundingClientRect().bottom - innerHeight) : null
            })(),
            // OG SØYLA SKAL IKKE TEGNE RULLEFELT (v6.5.69). Taket over gjorde
            // den rullbar, og telefonen tegnet da rullefelt oppå kartet: en grå
            // strek langs knappene og en under den nederste.
            // DENNE MÅLER DEKLARASJONEN OG IKKE PIKSLENE, og det er en målt
            // begrensning: headless Chromium bruker overleggs-rullefelt, så
            // `offsetWidth − clientWidth` er 0 enten feltet er skjult eller
            // ikke — en piksel-sjekk her kunne ALDRI blitt rød. Det som kan bli
            // rødt er at CSS-en forsvinner, og det er også slik feilen kommer
            // tilbake. Rullingen skal fortsatt finnes, så `overflow-y` måles i
            // samme åndedrag: er den borte, er liggende-fiksen borte med den.
            søyleFelt: (() => {
              const g = document.querySelector('.nav-soyle')
              if (!g) return null
              const cs = getComputedStyle(g)
              return { sbw: cs.scrollbarWidth, ovY: cs.overflowY, ovX: cs.overflowX }
            })(),
          }
        })
        if (!skuff) throw new Error('skuffen åpnet ikke i liggende')
        if (skuff.rullet) {
          throw new Error(`kart-overlegget er rullet ${skuff.rullet} px i liggende — `
            + 'en fokusert kontroll utenfor kanten har flyttet hele chromet')
        }
        if (!skuff.innenfor) throw new Error('skuffens fane-rad ligger utenfor viewporten i liggende')
        if (!skuff.trykkbar) throw new Error('skuffens fane-rad ligger under noe annet i liggende')
        if (skuff.søyleUt == null) throw new Error('fant ikke navigasjonssøyla i liggende')
        if (skuff.søyleUt > 1) {
          throw new Error(`navigasjonssøyla stikker ${skuff.søyleUt} px under skjermkanten i `
            + 'liggende — de nederste knappene er ikke til å nå')
        }
        if (!skuff.søyleFelt) throw new Error('fant ikke navigasjonssøyla å måle rullefelt på')
        if (skuff.søyleFelt.sbw !== 'none') {
          throw new Error(`navigasjonssøyla har scrollbar-width: ${skuff.søyleFelt.sbw} — `
            + 'da tegner telefonen grå rullefelt-streker oppå kartet')
        }
        // `clip` MÅLES SOM `hidden` HER, og det er spec: er én akse `clip` og
        // den andre en rulleverdi, regnes `clip` om til `hidden`. Begge tegner
        // null rullefelt, som er det sjekken finnes for; `auto` og `scroll` er
        // de to som gjør det.
        if (!/^(hidden|clip)$/.test(skuff.søyleFelt.ovX)) {
          throw new Error(`navigasjonssøyla har overflow-x: ${skuff.søyleFelt.ovX} — `
            + 'en rulleakse ingenting trenger, som kan tegne et vannrett felt')
        }
        if (!/^(auto|scroll)$/.test(skuff.søyleFelt.ovY)) {
          throw new Error(`navigasjonssøyla har overflow-y: ${skuff.søyleFelt.ovY} — `
            + 'da ruller den ikke i seg selv, og de nederste knappene forsvinner i liggende')
        }
        await lukkDrawer(page)
        return `liggende doc-overflyt ${liggende.doc} px (stående ${stående.doc}), skuffen brukbar, `
          + 'søyla innenfor uten rullefelt og overlegget urullet'
      } finally {
        await page.setViewportSize({ width: 430, height: 900 })
        await page.waitForTimeout(600)
      }
    },
  },
  {
    // LIGGENDE FORMAT ER EN EGEN LAYOUT, OG DEN ER REN GEOMETRI (v7.8.31).
    //
    // Tre regler ble innført for liggende, og ingen av dem er synlig for en
    // enhetstest: de er posisjoner i en nettleser ved en tekstskala prosjektet
    // ikke monterer Vue i. Sjekken kjører derfor i sin EGEN kontekst på
    // 891 × 411 — målene til en vanlig telefon på tvers — med tekstskalaen på
    // 200 %, som er den innstillingen alle tre reglene er strengest på.
    //
    //   • Snarvei-raden står på ÉN linje. Kolonnetallet er ikke lenger noe som
    //     regnes fram av plassen; det ER antallet snarveier, og cellene klemmes
    //     i stedet (`passSkala`). Måles som at hver celle deler `top` med den
    //     første — en rad som brøt ville gitt to ulike verdier.
    //   • Knott-boksene deler linja, og hver av dem har etikett, skyv, verdi og
    //     tannhjul på SAMME linje. Måles som to bokser med lik `top` og ulik
    //     `left`, og som at skyven ligger til HØYRE for etiketten i stedet for
    //     under den.
    //   • En skuff som åpner har ingen dra-håndtak (det finnes bare én
    //     stilling), men kroppen skal fortsatt stå der. Det siste er hele
    //     grunnen til at `isMinimized` er en computed: uten den ville en
    //     dra-vei på null lest som «minimert», og kroppen forsvunnet.
    //   • CHROMET HAR ET TAK PÅ 1,25 (v7.8.33), mens alt man LESER beholder
    //     brukerens 200 %. Måles i BEGGE retninger — knappenes rendrede høyde
    //     og `--ovl-top` mot taket, skuff-kroppens `zoom` mot brukerens verdi.
    //     Bare den ene halvdelen ville vært grønn for en fiks som skrudde
    //     tekststørrelsen av i liggende.
    //
    // EGEN KONTEKST OG IKKE `setViewportSize`, med vilje: tekstskalaen må stå i
    // localStorage FØR appen laster, og en kontekst som lukkes etterpå kan per
    // konstruksjon ikke etterlate hverken vindu eller skala til neste sjekk.
    navn: 'liggende: én snarvei-rad, knotter på linje og skuffer uten håndtak',
    domene: 'useLiggende + SnarveiRad + useDraggableDrawer',
    maksMs: 120_000,
    async kjør(page) {
      const ctx = await egenKontekst(page, {
        viewport: { width: 891, height: 411 },
        hasTouch: true,
      })
      await ctx.addInitScript(() => {
        try { localStorage.setItem('lende-ui-text-scale', '2') } catch { /* tom */ }
      })
      const p2 = await ctx.newPage()
      try {
        await p2.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(p2)

        const påSkjenen = await p2.evaluate(() =>
          document.documentElement.dataset.liggende !== undefined)
        if (!påSkjenen) {
          throw new Error('data-liggende står ikke på rota — matchMedia-regelen i '
            + 'useLiggende.js traff ikke 891 × 411')
        }

        // CHROMET HAR ET TAK I LIGGENDE (v7.8.33). Tekstskalaen står på 200 %,
        // og den skal fortsatt gjelde alt man LESER — men ikke knappene som
        // ligger oppå kartet. Ved 200 % var topprada og snarvei-raden til
        // sammen over halve skjermhøyden på en telefon på tvers.
        //
        // MÅLES I EKTE PIKSLER OG IKKE PÅ `zoom`-verdien: `zoom` er nettopp
        // det som kan settes på feil element, og en rendret høyde er svaret på
        // spørsmålet brukeren stilte («ikke så stort»).
        const chrome = await p2.evaluate(() => {
          const h = (sel) => {
            const el = document.querySelector(sel)
            return el ? Math.round(el.getBoundingClientRect().height) : null
          }
          return {
            skala: getComputedStyle(document.documentElement)
              .getPropertyValue('--ui-skala').trim(),
            lagret: localStorage.getItem('lende-ui-text-scale'),
            hamburger: h('[data-hovedmeny-knapp]'),
            sok: h('[data-sok-knapp]'),
            ovlTop: Math.round(parseFloat(getComputedStyle(document.documentElement)
              .getPropertyValue('--ovl-top'))),
          }
        })
        if (chrome.lagret !== '2') {
          throw new Error(`tekstskalaen sto på «${chrome.lagret}» og ikke 2 — `
            + 'sjekken måler ikke det den tror')
        }
        if (Number(chrome.skala) !== 1.25) {
          throw new Error(`--ui-skala er ${chrome.skala} i liggende, ventet 1.25 — `
            + 'overlay-slottene reserverer da plass til et chrome som er klemt, '
            + 'eller taket i useUiTextScale.js er ikke i bruk')
        }
        // De to faste knappene er 44 px ved 100 % (v9.0.0). Taket gir 55; 200 %
        // ville gitt 88.
        for (const [navn, px] of [['hamburgeren', chrome.hamburger], ['søket', chrome.sok]]) {
          if (px == null) throw new Error(`fant ikke ${navn} i toppraden i liggende`)
          if (px > 57) {
            throw new Error(`${navn} er ${px} px høy i liggende ved 200 % tekst — `
              + 'taket i useUiTextScale.js biter ikke')
          }
          if (px < 44) {
            throw new Error(`${navn} er ${px} px høy — taket skal KLEMME og ikke `
              + 'skru av skaleringen; under 100 % er ingen tilgjengelighets-innstilling')
          }
        }
        if (chrome.ovlTop > 80) {
          throw new Error(`--ovl-top er ${chrome.ovlTop} px i liggende — `
            + 'stabelen under toppraden følger ikke taket')
        }

        // ÉN RAD. Raden må dras ut først: sammenlagt KLIPPER gitteret alt under
        // første rad, og en måling der ville vært grønn uansett hva kolonne-
        // tallet sa.
        await apneSnarveiRad(p2)
        const rad = await p2.evaluate(() => {
          const celler = [...document.querySelectorAll('[data-snarvei]')]
          if (!celler.length) return null
          const topper = celler.map((c) => Math.round(c.getBoundingClientRect().top))
          const gitter = document.querySelector('[data-snarvei-gitter]')
          return {
            antall: celler.length,
            linjer: [...new Set(topper)].length,
            ut: Math.round(gitter.getBoundingClientRect().right - innerWidth),
          }
        })
        if (!rad) throw new Error('fant ingen snarvei-celler i liggende')
        if (rad.linjer !== 1) {
          throw new Error(`snarvei-raden brøt på ${rad.linjer} linjer i liggende ved 200 % `
            + `tekst (${rad.antall} celler) — klemmer ikke passSkala?`)
        }
        if (rad.ut > 1) {
          throw new Error(`snarvei-gitteret stikker ${rad.ut} px utenfor skjermkanten — `
            + 'én rad er ikke nok om den renner ut')
        }

        // KNOTTENE: ett drag til avdekker dem.
        await draSnarveiHandle(p2, 400)
        const knott = await p2.evaluate(() => {
          const bokser = [...document.querySelectorAll('.knott-boks')]
          if (bokser.length !== 2) return { antall: bokser.length }
          const r = bokser.map((b) => b.getBoundingClientRect())
          const del = bokser.map((b) => {
            const navn = b.querySelector('.knott-boks__navn').getBoundingClientRect()
            const skyv = b.querySelector('.knott-boks__skyv').getBoundingClientRect()
            const hjul = b.querySelector('.knott-tannhjul').getBoundingClientRect()
            return {
              // «På samme linje» måles som overlappende loddrette spenn, ikke
              // som lik `top`: en 22 px skyv og en 40 px knapp har ulik topp
              // selv når de står midtstilt på samme rad.
              påLinje: skyv.top < navn.bottom && navn.top < skyv.bottom
                && hjul.top < skyv.bottom && skyv.top < hjul.bottom,
              // Og at skyven er til HØYRE for etiketten — er den under, er vi
              // tilbake i den stående oppstillingen.
              tilHøyre: skyv.left >= navn.right - 1,
            }
          })
          return {
            antall: 2,
            sammeRad: Math.abs(r[0].top - r[1].top) <= 1 && r[1].left >= r[0].right - 1,
            del,
          }
        })
        if (knott.antall !== 2) {
          throw new Error(`fant ${knott.antall} knott-bokser, ventet 2 — `
            + 'kom ikke knott-nivået fram?')
        }
        if (!knott.sammeRad) {
          throw new Error('strek og relieff står ikke side om side i liggende — '
            + 'flex-retningen på .snarvei-knotter__rad?')
        }
        knott.del.forEach((d, i) => {
          const hvem = i === 0 ? 'Strek' : 'Relieff'
          if (!d.påLinje) {
            throw new Error(`${hvem}: etikett, skyv og tannhjul står ikke på samme linje `
              + 'i liggende — gitter-områdene i .knott-boks?')
          }
          if (!d.tilHøyre) {
            throw new Error(`${hvem}: skyven ligger under etiketten og ikke ved siden av — `
              + 'den stående oppstillingen er i bruk i liggende')
          }
        })
        await lukkSnarveiRad(p2)

        // Punkt-arket skal åpne MED innhold i liggende, der maksimert er den
        // eneste stillingen.
        await apnePunktArk(p2)
        await p2.waitForTimeout(500)
        const punkt = await p2.evaluate(() => {
          const lukk = [...document.querySelectorAll('button')].find((b) =>
            b.offsetParent && b.getAttribute('aria-label') === 'Lukk')
          if (!lukk) return null
          return { tekst: document.body.innerText.length }
        })
        if (!punkt) throw new Error('punkt-arket åpnet ikke i liggende')
        if (punkt.tekst < 200) throw new Error('punkt-arket åpnet uten innhold i liggende')
        await p2.evaluate(() => {
          [...document.querySelectorAll('button')]
            .find((b) => b.offsetParent && b.getAttribute('aria-label') === 'Lukk')?.click()
        })
        await p2.waitForTimeout(300)

        // SKUFFA: ingen håndtak, men en kropp. Måling er den letteste
        // funksjons-skuffa å åpne og lukke igjen.
        await klikkSnarvei(p2, 'maaling')
        const skuff = await p2.evaluate(() => {
          // ANKRET I MÅLE-SKUFFAS EGEN LUKKEKNAPP og ikke i første
          // `[data-skuff-topp]` i dokumentet: attributtet bæres av alle fem
          // arkene OG av innstillings-skuffa, som på 891 px bredde er et
          // sidepanel. Et treff på feil skuff ville målt riktig og svart om noe
          // annet.
          const x = [...document.querySelectorAll('button')].find((b) =>
            b.offsetParent && b.getAttribute('aria-label') === 'Lukk Måling')
          if (!x) return null
          const topp = x.closest('[data-skuff-topp]')
          if (!topp) return null
          const skall = topp.parentElement
          const håndtak = [...skall.querySelectorAll('button, div')].filter((e) =>
            /^(Minimer|Utvid) /.test(e.getAttribute('aria-label') || ''))
          const r = skall.getBoundingClientRect()
          return {
            håndtak: håndtak.length,
            høyde: Math.round(r.height),
            vh: window.innerHeight,
            // Kroppen skal stå der. `v-show="!isMinimized"` er det som slår den
            // av, og en dra-vei på null leste én gang som minimert.
            kropp: [...skall.children].some((e) =>
              e !== topp && e.getBoundingClientRect().height > 10),
            // Lufta over headeren skal være i behold selv om håndtaket er borte.
            luft: Math.round(parseFloat(getComputedStyle(topp).paddingTop)),
            // OG TEKSTEN I ARKET SKAL FORTSATT VÆRE 200 % (v7.8.33). Taket
            // gjelder chromet, ikke det man leser — klemmes begge, er
            // innstillingen i praksis borte i liggende.
            kroppZoom: (() => {
              const kropp = [...skall.children].find((e) =>
                e !== topp && e.getBoundingClientRect().height > 10)
              return kropp ? getComputedStyle(kropp).zoom : null
            })(),
          }
        })
        if (!skuff) throw new Error('måle-skuffa åpnet ikke i liggende')
        if (skuff.håndtak) {
          throw new Error(`skuffa har ${skuff.håndtak} dra-håndtak i liggende — `
            + 'det finnes bare én stilling å dra til')
        }
        if (!skuff.kropp) {
          throw new Error('skuffa åpnet uten kropp i liggende — leses en dra-vei på '
            + 'null som «minimert»?')
        }
        // OG DEN ANDRE HALVDELEN AV TAKET (v7.8.33): chromet er klemt til
        // 1,25, men det man LESER står fortsatt på brukerens 200 %. Klemmes
        // begge, er tekststørrelsen i praksis borte i liggende — og da er
        // fiksen en regresjon i tilgjengelighet.
        if (Math.abs(parseFloat(skuff.kroppZoom) - 2) > 0.01) {
          throw new Error(`skuff-kroppen har zoom ${skuff.kroppZoom} og ikke 2 — `
            + 'taket i useUiTextScale.js har tatt med seg lese-flatene')
        }
        if (skuff.luft < 8) {
          throw new Error(`headeren har ${skuff.luft} px luft over seg — håndtakets `
            + 'polstring skulle vært erstattet av data-skuff-topp-regelen')
        }
        if (skuff.høyde < skuff.vh * 0.7) {
          throw new Error(`skuffa er ${skuff.høyde} px av ${skuff.vh} — i liggende er `
            + 'maksimert den eneste stillingen')
        }
        // Å LUKKE SKUFFA AVSLUTTER IKKE MÅLINGEN, og måle-modus bytter ut
        // snarvei-raden — en sjekk etter denne ville ikke funnet håndtaket.
        await lukkFunksjonsSkuff(p2, 'Måling')
        await p2.evaluate(() => {
          [...document.querySelectorAll('[aria-label="Avslutt måling"]')][0]?.click()
        })
        await p2.waitForTimeout(300)

        return `${rad.antall} snarveier på én rad ved 200 %, knottene side om side på `
          + `hver sin linje, måle-skuffa ${skuff.høyde}/${skuff.vh} px uten håndtak, `
          + 'punkt-arket med innhold'
      } finally {
        await ctx.close()
      }
    },
  },
  {
    // v6.5.48: kartflata var en ren peker-kontroll — drag for å panorere, hjul
    // for å zoome — altså appens kjernefunksjon uten en eneste tastatur-inngang.
    // Enhetstester ser ikke dette: regnestykket i onKartKeydown er trivielt,
    // spørsmålet er om flata i det hele tatt KAN få fokus i en nettleser.
    navn: 'kartflata panorerer og zoomer fra tastatur',
    domene: 'MapView',
    async kjør(page) {
      const trans = () => page.evaluate(() =>
        getComputedStyle(document.querySelector('[data-map-inner]')).transform)
      const SEL = '[role="application"][aria-label^="Kartflate"]'
      if (!(await page.locator(SEL).count())) throw new Error('fant ingen role="application" på kartflata')
      await page.locator(SEL).focus()
      const fikkFokus = await page.evaluate((sel) => document.activeElement?.matches(sel), SEL)
      if (!fikkFokus) throw new Error('kartflata tok ikke fokus — mangler tabindex?')

      // Zoom først: et nylastet ark fyller skjermen, og da klamper clampPan
      // panoreringen bort. Zoomen lager rommet piltasten skal bevege seg i.
      const start = await trans()
      await page.keyboard.press('+')
      await page.waitForTimeout(400)
      const zoomet = await trans()
      if (zoomet === start) throw new Error(`pluss zoomet ikke (${start})`)
      await page.keyboard.press('ArrowLeft')
      await page.waitForTimeout(400)
      const panorert = await trans()
      if (panorert === zoomet) throw new Error('ArrowLeft flyttet ikke kartet')

      // NØYTRAL TILSTAND: samme vei tilbake, og slipp fokus.
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(250)
      await page.keyboard.press('-')
      await page.waitForTimeout(400)
      await page.evaluate(() => document.activeElement?.blur())
      return 'pluss zoomer, piltast panorerer, minus tilbake'
    },
  },
  {
    // v6.5.48: skuffa hadde ingen vei ut fra tastatur (X eller et drag nedover),
    // og fokus ble stående igjen ute på kartet når den åpnet. Begge halvdelene
    // måles her — en fokusflytting er per definisjon usynlig i en enhetstest.
    navn: 'innstillings-skuffa tar fokus og lukkes med Escape',
    domene: 'MapView',
    async kjør(page) {
      await åpneDrawer(page)
      await page.waitForTimeout(250)
      const inne = await page.evaluate(() => {
        const d = document.querySelector('[role="dialog"][aria-label="Valg"]')
        if (!d) return 'ingen role=dialog på skuffa'
        if (d.getAttribute('aria-modal')) return 'skuffa satte aria-modal — kartet ved siden av er betjenbart'
        return d.contains(document.activeElement) ? null : 'fokus havnet ikke i skuffa'
      })
      if (inne) { await lukkDrawer(page); throw new Error(inne) }
      // En fokusflytting kan RULLE en `overflow-hidden` rot (det gjorde den, og
      // lende-pilene forsvant ut av viewporten). Målt her fordi det er den ene
      // bivirkningen fokus-koden har utenfor seg selv.
      const rullet = await page.evaluate(() =>
        [...document.querySelectorAll('.kart-ui')].some((e) => e.scrollTop || e.scrollLeft))
      if (rullet) { await lukkDrawer(page); throw new Error('fokuseringen rullet kart-flata — mangler preventScroll?') }
      await page.keyboard.press('Escape')
      await page.waitForTimeout(450)
      if (await erDrawerÅpen(page)) { await lukkDrawer(page); throw new Error('Escape lukket ikke skuffa') }
      return 'fokus flyttes inn uten å rulle, Escape lukker, ingen aria-modal'
    },
  },
  {
    // v6.5.48: den globale :focus-visible-regelen er det ENE som gjør en
    // tastatur-tur mulig å følge med øynene. Den bor i style.css og kan brytes
    // av en hvilken som helst `outline-none`-klasse lenger ned i kaskaden —
    // altså en feil ingen enhetstest kan se.
    navn: 'fokusringen males på tastatur-fokus',
    domene: 'style.css',
    async kjør(page) {
      await page.evaluate(() => document.activeElement?.blur?.())
      await page.keyboard.press('Tab')
      const ring = await page.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body) return null
        const s = getComputedStyle(el)
        return {
          hvem: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 40),
          bredde: s.outlineWidth,
          stil: s.outlineStyle,
        }
      })
      if (!ring) throw new Error('Tab flyttet ikke fokus til noe fokuserbart')
      if (ring.stil === 'none' || !(parseFloat(ring.bredde) >= 1)) {
        throw new Error(`ingen fokusring på «${ring.hvem}» (${ring.stil} ${ring.bredde})`)
      }
      await page.evaluate(() => document.activeElement?.blur?.())
      return `fokusring ${ring.stil} ${ring.bredde} på «${ring.hvem}»`
    },
  },
  {
    // v6.5.82: de frie sti-fargevelgerne flyttet fra Strek-FAB-panelet til
    // Innstillinger → Kartstil → «Tilpass — sti-farge», der de navngitte
    // palettene alt bodde. Enhetstestene ser CSS-en (trailColors.test.js), men
    // ikke at velgeren står i den nye fanen, treffer den samme singletonen, og
    // at «Følg tema» — seksjonens ENESTE nullstilling — faktisk rydder etter
    // seg. Sjekken SETTER en farge og LESER den ut av kartet.
    navn: 'sti-fargevelgeren bor i Stil-fanen, og «Følg tema» nullstiller',
    domene: 'DrawerStyleTab',
    // KREVER ET EKTE KART (v7.1.1). Sjekken LESER fargen ut av en sti-path i
    // kart-SVG-en, og demokartet suiten ellers står i har ingen — den svarte
    // «null → null» på hver kjøring uten flagget. CI kjører med --ektekart og
    // så den derfor aldri; lokalt var den rød uten at noe var galt, altså
    // nøyaktig den støyen som gjør at man slutter å lese suiten.
    krever: 'ektekart',
    async kjør(page) {
      const strekFarge = () => page.evaluate(() => {
        const el = document.querySelector('svg.isom-map [data-iso="505"] path:not(.casing), svg.isom-map [data-iso="506"] path:not(.casing)')
        return el ? getComputedStyle(el).stroke : null
      })
      await åpneDrawer(page)
      await velgValg(page, 'kartstil')
      const velger = page.locator('input[aria-label="Egen farge på sti-strek"]')
      if (!(await velger.count())) throw new Error('fant ingen fri sti-fargevelger i Kartstil-fanen')
      const før = await strekFarge()
      // <input type="color"> tar ikke .click() — sett verdien og fyr input.
      await velger.evaluate((el) => {
        el.value = '#ff00ff'
        el.dispatchEvent(new Event('input', { bubbles: true }))
      })
      await page.waitForTimeout(400)
      const etter = await strekFarge()
      if (etter !== 'rgb(255, 0, 255)') {
        throw new Error(`fargevelgeren slo ikke gjennom på kartet (${før} → ${etter})`)
      }
      // NØYTRAL TILSTAND — og selve poenget: «Følg tema» er den ene knappen
      // som rydder. Finnes den ikke, blir kartet magenta for alle sjekkene
      // etter denne, og det er nettopp feilen vi vil se.
      await klikkTekst(page, /^Følg tema$/)
      await page.waitForTimeout(400)
      const tilbake = await strekFarge()
      await lukkDrawer(page)
      if (tilbake === 'rgb(255, 0, 255)') throw new Error('«Følg tema» nullstilte ikke sti-fargen')
      return `satt til magenta, «Følg tema» ga ${tilbake}`
    },
  },
  {
    // KNAPPENE FØLGER UI-TEMAET, IKKE KARTET (v9.0.2, bestilt). Topprada og
    // dokka fulgte arkets valør fra v7.8.18; nå er de appens knapper og ser ut
    // som appen — lyse i lyst tema, mørke i mørkt — også når kartet står i
    // motsatt valør. Sjekken måler BEGGE temaene på samme (lyse) ark, og at
    // dokka bytter til den tettere skiva i krysset: en lett mørk flate over et
    // lyst ark er der blekket taper kontrast.
    navn: 'topprada og dokka følger UI-temaet, ikke kartets valør',
    domene: 'MapView (kartFlateStil) + SnarveiRad + lib/kartFlate',
    async kjør(page) {
      const les = async (tema) => {
        await page.evaluate((t) => localStorage.setItem('lende-ui-theme', t), tema)
        await page.reload({ waitUntil: 'domcontentloaded' })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(page)
        await page.waitForFunction(() => !!document.querySelector('.snarvei-rad'),
          null, { timeout: 10_000 })
        return page.evaluate(() => {
          const sok = document.querySelector('[data-sok-knapp]')
          const meny = document.querySelector('[data-hovedmeny-knapp]')
          const rad = document.querySelector('.snarvei-rad')
          let el = rad, dokk = ''
          while (el && !dokk) { dokk = el.style?.getPropertyValue('--color-overlay') ?? ''; el = el.parentElement }
          return {
            ui: document.documentElement.dataset.theme,
            sok: getComputedStyle(sok).backgroundColor,
            sokBlekk: getComputedStyle(sok).color,
            meny: meny ? getComputedStyle(meny).backgroundColor : '',
            dokk: dokk.replace(/\s/g, ''),
          }
        })
      }
      try {
        const lys = await les('lyst')
        const mork = await les('mørkt')
        const flat = (v) => v.replace(/\s/g, '')
        if (lys.ui !== 'light' || mork.ui !== 'dark') {
          throw new Error(`temaet ble ikke satt (${lys.ui}/${mork.ui})`)
        }
        if (flat(lys.sok) !== 'rgba(255,255,255,0.82)' || flat(mork.sok) !== 'rgba(26,26,30,0.82)') {
          throw new Error(`søke-knappen følger ikke UI-temaet: lyst ${lys.sok}, mørkt ${mork.sok}`)
        }
        if (flat(lys.meny) !== flat(lys.sok) || flat(mork.meny) !== flat(mork.sok)) {
          throw new Error(`hamburgeren og søket har ulik flate: ${mork.meny} mot ${mork.sok}`)
        }
        if (lys.sokBlekk === mork.sokBlekk) throw new Error('blekket byttet ikke med temaet')
        // Vardåsen er et LYST ark: lyst UI er samme valør (0,68), mørkt er kryss (0,86).
        if (lys.dokk !== 'rgba(255,255,255,0.68)' || mork.dokk !== 'rgba(26,26,30,0.86)') {
          throw new Error(`dokka: lyst ${lys.dokk}, mørkt ${mork.dokk} — ventet lett skive i `
            + 'samme valør og den tettere i kryss')
        }
        return `lyst UI ${flat(lys.sok)}, mørkt UI ${flat(mork.sok)}; dokka ${lys.dokk} → ${mork.dokk}`
      } finally {
        await page.evaluate(() => localStorage.removeItem('lende-ui-theme')).catch(() => {})
        await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {})
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 }).catch(() => {})
      }
    },
  },
  {
    // KARTNAVNET STÅR ØVERST I SØKEPANELET (v9.0.2), med rediger-knappen ved
    // siden av, og rename-arket følger tekststørrelsen som alle andre paneler.
    //
    // Navnet var en pille midt i topprada (v7.8.1–v9.0.1). Det er noe man slår
    // opp, ikke noe man leser mens man går, og pilla lå midt over den delen av
    // kartet man ser MOT. Ingenting av dette finnes i en enhetstest: prosjektet
    // kan ikke montere en Vue-komponent i vitest.
    //
    // FEM TING MÅLES, og sjekken seeder sitt eget kart fordi demokartene er
    // BUILTIN — der kan navnet ikke endres, så blyanten finnes ikke:
    //   • topprada bærer IKKE navnet, hverken åpen eller lukket;
    //   • søkefeltet står øverst, og HELE navnet nederst i panelet;
    //   • navnet og blyanten holder seg innenfor panelet OGSÅ ved 200 %;
    //   • blyanten åpner rename-arket (og søket viker for det);
    //   • rename-arket har A-knappen, og innholdet vokser mens X-en står.
    navn: 'kartnavnet står nederst i søkepanelet, og rename-arket følger tekststørrelsen',
    domene: 'MapSearchOverlay (kartnavn) + RenameMapDialog',
    async kjør(page) {
      const ID = 'royk-kartnavn'
      const NAVN = 'Skålsjøen, Lørenskog (Skålsjøhytta) — østre løype'
      const seed = () => evalMedTak(page, async ([id, navn]) => {
        const svg = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`)
          .then((r) => r.text())
        const post = {
          id, navn, svg, opprettet: Date.now(),
          bbox: { south: 59.79, north: 59.84, west: 10.37, east: 10.46 },
          equidistanceM: 20, isAuto: false, partial: false, annotations: [], tracks: [],
        }
        const db = await new Promise((ok, nei) => {
          const r = indexedDB.open('lende-maps', 3)
          r.onsuccess = () => ok(r.result)
          r.onerror = () => nei(r.error)
        })
        await new Promise((ok, nei) => {
          const t = db.transaction(['maps', 'meta'], 'readwrite')
          t.objectStore('maps').put(post)
          const { svg: _s, annotations: _a, tracks: _t, ...lett } = post
          t.objectStore('meta').put({ ...lett, hasDem: false, sizeBytes: svg.length })
          t.oncomplete = ok
          t.onerror = () => nei(t.error)
        })
        db.close()
      }, [ID, NAVN])

      // Åpner søket, måler navneraden, og lar panelet STÅ åpent — kalleren
      // trykker på blyanten etterpå.
      const mål = async () => {
        await page.locator('[data-sok-knapp]').click()
        await page.locator('[data-kartnavn-rad]').waitFor({ state: 'visible', timeout: 10_000 })
        return page.evaluate(() => {
          const boks = (e) => {
            if (!e) return null
            const r = e.getBoundingClientRect()
            return { v: Math.round(r.left), h: Math.round(r.right),
                     t: Math.round(r.top), b: Math.round(r.bottom), y: Math.round(r.height) }
          }
          const rad = document.querySelector('[data-kartnavn-rad]')
          const navn = rad?.querySelector('[data-kartnavn]')
          return {
            iTopprada: !!document.querySelector('[data-topprad] [data-kartnavn]'),
            panel: boks(rad?.parentElement),
            sokForst: !!rad?.parentElement?.firstElementChild?.hasAttribute('data-sok-rad'),
            navnSist: rad?.parentElement?.lastElementChild === rad,
            navn: boks(navn),
            tekst: navn?.textContent.trim() ?? '',
            klippet: navn ? navn.scrollWidth > navn.clientWidth + 1 : null,
            blyant: boks(rad?.querySelector('button[aria-label="Gi kart nytt navn"]')),
            felt: boks(document.querySelector('[role="combobox"]')),
            lupe: !!document.querySelector('[data-sok-rad] > svg'),
          }
        })
      }

      const settSkala = async (v) => {
        await page.evaluate((x) => { localStorage.setItem('lende-ui-text-scale', String(x)) }, v)
        await page.reload({ waitUntil: 'domcontentloaded' })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(page)
        await lukkSnarveiRad(page)
      }

      try {
        await seed()
        await page.goto(`${BASE}/kart/${ID}`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(page)
        await lukkSnarveiRad(page)

        const lukketNavn = await page.evaluate(() => document.querySelectorAll('[data-kartnavn]').length)
        if (lukketNavn) {
          throw new Error('kartnavnet vises med søket lukket — står pilla i topprada igjen?')
        }
        const kontroller = (m, hva) => {
          if (m.iTopprada) throw new Error(`${hva}: kartnavnet står i topprada`)
          if (!m.navn || !m.felt || !m.panel) throw new Error(`${hva}: fant ikke navneraden i søkepanelet`)
          if (m.tekst !== NAVN) throw new Error(`${hva}: panelet viser «${m.tekst}», ikke hele navnet`)
          if (m.klippet) throw new Error(`${hva}: navnet er klippet i panelet`)
          if (m.navn.t < m.felt.b) throw new Error(`${hva}: navnet står ikke UNDER søkefeltet`)
          if (!m.sokForst) throw new Error(`${hva}: søkefeltet står ikke øverst i panelet`)
          if (!m.navnSist) throw new Error(`${hva}: navnet står ikke nederst i panelet`)
          if (!m.blyant) throw new Error(`${hva}: rediger-knappen mangler`)
          if (m.blyant.h > m.panel.h + 1 || m.navn.v < m.panel.v - 1) {
            throw new Error(`${hva}: navneraden renner ut av panelet`)
          }
          if (m.navn.h > m.blyant.v) throw new Error(`${hva}: navnet går inn i rediger-knappen`)
          if (m.lupe) throw new Error(`${hva}: søkefeltet har fått lupe-ikonet tilbake`)
          if (Math.abs(m.felt.v - m.navn.v) > 1) {
            throw new Error(`${hva}: søkefeltet (${m.felt.v}) flukter ikke med navnet (${m.navn.v})`)
          }
        }
        const ved100 = await mål()
        kontroller(ved100, 'ved 100 %')
        if (!(await page.locator('[data-sok-tips]').count())) {
          throw new Error('søkepanelet viser ikke et søketips når feltet er tomt')
        }
        const flere = page.locator('[data-sok-tips-flere]')
        if (await flere.count()) {
          await flere.click()
          const punkter = await page.locator('[data-sok-tips-alle] li').count()
          if (punkter < 2) throw new Error(`«Flere søkeord» viste ${punkter} punkt(er)`)
          await flere.click()
        }
        await page.locator('[role="combobox"]').fill('vann')
        await page.waitForTimeout(200)
        if (await page.locator('[data-kartnavn-rad]').count()) {
          throw new Error('kartnavnet står igjen mens man skriver — det skal bare vises med tomt felt')
        }
        await page.locator('[role="combobox"]').fill('')
        await page.locator('[data-kartnavn-rad]').waitFor({ state: 'visible', timeout: 5_000 })
        await page.locator('button[aria-label="Lukk søk"]').click()

        await settSkala(2)
        const ved200 = await mål()
        kontroller(ved200, 'ved 200 %')
        if (!(ved200.navn.y > ved100.navn.y * 1.4)) {
          throw new Error(`kartnavnet vokste ikke med tekststørrelsen `
            + `(${ved100.navn.y} → ${ved200.navn.y} px høyt)`)
        }

        // RENAME-ARKET: A-knappen står, innholdet vokser, X-en blir stående.
        await page.locator('button[aria-label="Gi kart nytt navn"]').click()
        await page.waitForTimeout(400)
        if (await page.locator('[data-kartnavn-rad]').count()) {
          throw new Error('søkepanelet står igjen bak rename-arket')
        }
        const ark = await page.evaluate(() => {
          const felt = document.querySelector('input[placeholder="Navn på kart"]')
          if (!felt) return null
          const a = [...document.querySelectorAll('button')]
            .find((b) => b.offsetParent
              && /^Tekststørrelse i grensesnittet/.test(b.getAttribute('aria-label') || ''))
          const x = [...document.querySelectorAll('button')]
            .find((b) => b.offsetParent && b.getAttribute('aria-label') === 'Lukk')
          const r = felt.getBoundingClientRect()
          return {
            feltHoyde: Math.round(r.height),
            feltHoyre: Math.round(r.right),
            harA: !!a,
            aHoyde: a ? Math.round(a.getBoundingClientRect().height) : 0,
            xHoyre: x ? Math.round(x.getBoundingClientRect().right) : 0,
            vindu: window.innerWidth,
          }
        })
        if (!ark) throw new Error('rename-arket åpnet ikke')
        if (!ark.harA) throw new Error('rename-arket mangler tekststørrelse-knappen')
        if (ark.aHoyde > 40) {
          throw new Error(`A-knappen er ${ark.aHoyde} px høy — den skal beholde sine 32 px `
            + 'og ikke vokse med sin egen effekt')
        }
        if (ark.xHoyre > ark.vindu) {
          throw new Error('X-en i rename-arket er dyttet utenfor skjermen ved 200 %')
        }
        if (ark.feltHoyre > ark.vindu + 1) {
          throw new Error('tekstfeltet renner utenfor skjermen ved 200 %')
        }
        await page.keyboard.press('Escape')
        await page.waitForTimeout(200)

        await settSkala(1)
        await page.locator('[data-sok-knapp]').click()
        await page.locator('button[aria-label="Gi kart nytt navn"]').click()
        await page.waitForTimeout(400)
        const felt100 = await page.evaluate(() => {
          const f = document.querySelector('input[placeholder="Navn på kart"]')
          return f ? Math.round(f.getBoundingClientRect().height) : 0
        })
        await page.keyboard.press('Escape')
        await page.waitForTimeout(200)
        if (!(ark.feltHoyde > felt100 * 1.4)) {
          throw new Error(`tekstfeltet fulgte ikke tekststørrelsen (${felt100} → `
            + `${ark.feltHoyde} px) — ligger zoomen på kroppen?`)
        }

        return `navnet nederst i søkepanelet, ${ved100.navn.y} → ${ved200.navn.y} px `
          + `høyt og innenfor panelet ved 200 %; rename-arket ${felt100} → ${ark.feltHoyde} px `
          + `med A-knappen i ${ark.aHoyde} px`
      } finally {
        await page.evaluate(() => { localStorage.setItem('lende-ui-text-scale', '1') }).catch(() => {})
        await evalMedTak(page, async (id) => {
          const db = await new Promise((ok, nei) => {
            const r = indexedDB.open('lende-maps', 3)
            r.onsuccess = () => ok(r.result)
            r.onerror = () => nei(r.error)
          })
          await new Promise((ok) => {
            const t = db.transaction(['maps', 'meta'], 'readwrite')
            t.objectStore('maps').delete(id)
            t.objectStore('meta').delete(id)
            t.oncomplete = ok
            t.onerror = ok
          })
          db.close()
        }, ID).catch(() => {})
        await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
          null, { timeout: 30_000 })
        await lukkDrawer(page)
        await lukkSnarveiRad(page)
      }
    },
  },
  {
    // ET ARK I FULL HØYDE LIGGER OVER HAMBURGEREN (v9.0.10). Knappen er
    // teleportert til <body> på z-205 og sto oppå bunn-arkene når de var dratt
    // helt opp. Den skal være borte (inert, usynlig) når arket når topprada, og
    // tilbake når arket står lavere.
    navn: 'hamburgeren viker for et ark i full høyde',
    domene: 'MapView (arkDekkerTopp) + AppMenuButton (skjult)',
    maksMs: 120_000,
    async kjør(page) {
      const ctx = await egenKontekst(page, { viewport: { width: 390, height: 780 }, hasTouch: true })
      const p2 = await ctx.newPage()
      try {
        await p2.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await p2.waitForFunction(() => !!document.querySelector('svg.isom-map'), null, { timeout: 30_000 })
        await åpneDrawer(p2)
        const handtak = p2.locator('button[aria-label="Minimer Valg"], button[aria-label="Utvid Valg"]').first()
        const les = () => p2.evaluate(() => {
          const m = document.querySelector('[data-hovedmeny-knapp]')
          const ark = [...document.querySelectorAll('[role="dialog"][aria-label="Valg"]')]
            .find((e) => e.offsetParent)
          return {
            inert: !!m?.hasAttribute('inert'),
            opasitet: m ? Number(getComputedStyle(m).opacity) : null,
            arkTopp: ark ? Math.round(ark.getBoundingClientRect().top) : null,
          }
        })
        await handtak.focus()
        for (let i = 0; i < 4; i++) { await p2.keyboard.press('ArrowUp'); await p2.waitForTimeout(250) }
        await p2.waitForTimeout(400)
        const hoy = await les()
        if (hoy.arkTopp === null) throw new Error('fant ikke Valg-arket')
        if (hoy.arkTopp > 64) throw new Error(`arket nådde bare ${hoy.arkTopp} px — fikk ikke maksimert det`)
        if (!hoy.inert || hoy.opasitet > 0.01) {
          throw new Error(`arket står ${hoy.arkTopp} px fra toppen, men hamburgeren er `
            + `${hoy.inert ? 'inert' : 'aktiv'} med opasitet ${hoy.opasitet} — den skal ligge under arket`)
        }
        for (let i = 0; i < 4; i++) { await p2.keyboard.press('ArrowDown'); await p2.waitForTimeout(250) }
        await p2.waitForTimeout(400)
        const lav = await les()
        if (lav.arkTopp !== null && lav.arkTopp > 200 && lav.inert) {
          throw new Error(`arket står ${lav.arkTopp} px fra toppen, og hamburgeren er fortsatt borte`)
        }
        return `ark ${hoy.arkTopp} px fra toppen → hamburgeren borte; ${lav.arkTopp} px → tilbake`
      } finally {
        await ctx.close()
      }
    },
  },
  {
    // REN KARTFLATE (v9.0.0). Ett trykk på tomt kart rydder bort alt krom, ett
    // til henter det tilbake. Fire ting måles, og ingen av dem finnes i en
    // enhetstest — det er pekerhendelser, `inert` og montering hele veien:
    //   • et DRAG er ikke et trykk: en mus-panorering ender også i `click`;
    //   • et DOBBELTTRYKK zoomer og skal ikke blinke med krommet;
    //   • hamburgeren er teleportert til <body> og følger IKKE toppradas
    //     `inert` — den må skjules for seg, ellers står én knapp igjen alene;
    //   • linjalen står: den er avlesningen man fortsatt trenger.
    navn: 'ren kartflate: ett trykk rydder krommet, ett til henter det',
    domene: 'MapView (renFlate) + AppMenuButton (skjult)',
    async kjør(page) {
      await lukkDrawer(page)
      await lukkSnarveiRad(page)
      const les = () => page.evaluate(() => {
        // Topprada selv skjules ikke lenger (v9.0.2): kompassnåla står i den og
        // skal bli stående når arket er dreid. Det er SØKET som måles.
        const topp = document.querySelector('[data-sok-knapp]')
        const dokk = document.querySelector('[data-dokk]')
        const meny = document.querySelector('[data-hovedmeny-knapp]')
        const kart = document.querySelector('svg.isom-map')
        return {
          topp: !!topp?.closest('[inert]'),
          dokk: !!dokk?.hasAttribute('inert'),
          toppOpasitet: topp ? Number(getComputedStyle(topp).opacity) : null,
          meny: !!meny?.hasAttribute('inert'),
          menyOpasitet: meny ? Number(getComputedStyle(meny).opacity) : null,
          sokInert: !!document.querySelector('[data-sok-knapp]')?.closest('[inert]'),
          linjal: !!document.querySelector('[data-linjal]'),
          piler: document.querySelectorAll('.edge-handle').length,
          hint: !!document.querySelector('[data-ren-hint]'),
          skala: kart ? kart.getBoundingClientRect().width : 0,
        }
      })
      const boks = await page.locator('[role="application"]').boundingBox()
      const x = boks.x + boks.width * 0.3
      const y = boks.y + boks.height * 0.45

      const for_ = await les()
      if (for_.topp || for_.dokk) throw new Error('krommet er skjult før noe er trykket')

      // 1) DRAG: en panorering skal ikke vippe noe.
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + 60, y + 40, { steps: 6 })
      await page.mouse.up()
      await page.waitForTimeout(600)
      if ((await les()).topp) throw new Error('en mus-panorering skjulte krommet — et drag er ikke et trykk')

      // 2) DOBBELTTRYKK: zoomer, vipper ikke.
      await page.mouse.dblclick(x, y)
      await page.waitForTimeout(800)
      const etterDobbel = await les()
      if (etterDobbel.topp) throw new Error('et dobbelttrykk skjulte krommet — det skal bare zoome')
      // «Zoomet» er begge veier: står kartet alt zoomet inn fra en tidligere
      // sjekk, nullstiller dobbelttrykket i stedet for å doble.
      if (Math.abs(etterDobbel.skala - for_.skala) < for_.skala * 0.2) {
        throw new Error('dobbelttrykket rørte ikke zoomen — sjekken måler ikke det den tror')
      }

      // 3) ETT TRYKK: alt krom ut, linjalen står.
      await page.mouse.click(x, y)
      await page.waitForTimeout(800)
      const ren = await les()
      if (!ren.topp || !ren.dokk) {
        throw new Error(`ett trykk på tomt kart skjulte ikke krommet (søk inert=${ren.topp}, dokk inert=${ren.dokk})`)
      }
      if (!ren.sokInert) throw new Error('søkeknappen kan fortsatt nås med tastatur bak den skjulte topprada')
      if (!ren.meny || ren.menyOpasitet > 0.01) {
        throw new Error(`hamburgeren står igjen alene (inert=${ren.meny}, opasitet=${ren.menyOpasitet}) — `
          + 'den er teleportert til <body> og må skjules for seg')
      }
      if (ren.toppOpasitet > 0.01) throw new Error(`søkeknappen er inert, men synlig (opasitet ${ren.toppOpasitet})`)
      if (ren.piler) throw new Error(`${ren.piler} lende-pil(er) står igjen på den rene kartflata`)
      if (!ren.linjal) throw new Error('linjalen forsvant med krommet — den skal stå')
      if (!ren.hint) throw new Error('ingen beskjed om hvordan man henter knappene tilbake')

      // 4) TASTATUR: Escape på kartflata henter krommet (SC 2.1.1).
      await page.locator('[role="application"]').focus()
      await page.keyboard.press('Escape')
      await page.waitForTimeout(500)
      if ((await les()).topp) throw new Error('Escape på kartflata hentet ikke krommet tilbake')
      await page.keyboard.press('h')
      await page.waitForTimeout(500)
      if (!(await les()).topp) throw new Error('H på kartflata skjulte ikke krommet')

      // 5) ETT TRYKK TIL: tilbake.
      await page.mouse.click(x, y)
      await page.waitForTimeout(800)
      const tilbake = await les()
      if (tilbake.topp || tilbake.dokk || tilbake.meny) {
        throw new Error('et nytt trykk hentet ikke krommet tilbake')
      }

      // NØYTRAL TILSTAND: dobbelttrykket zoomet inn.
      await page.evaluate(() => document.querySelector('[role="application"]')?.blur())
      await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
      await ventPåFerdigKart(page)
      return 'drag og dobbelttrykk vipper ikke; ett trykk skjuler topprad, dokk, hamburger og piler '
        + '(linjalen står, hint vist); Escape/H og et nytt trykk henter alt tilbake'
    },
  },
  {
    // NAVNENE SLUTTER Å VOKSE VED DYP ZOOM (v9.0.0, lib/zoomKomp.tekstZoomKomp).
    // Skriften er mm i bakke-meter, så et stedsnavn ble 80–180 px høyt når man
    // sto zoomet inn. Regnestykket er enhetstestet; DETTE måler det ingen
    // enhetstest ser:
    //   • at faktoren faktisk skrives på SVG-rota når zoomen har satt seg, og
    //     at brukerens egen verdi blir stående ved siden av (`--tekst-bruker`);
    //   • at navnet på SKJERMEN holder seg under en plakat-størrelse;
    //   • at gloria får sin faste skjermbredde (`navn-komp` + `--navn-glorie`) —
    //     den er bakt i mm og ville ellers vokst alene rundt en skrift som står;
    //   • at alt nullstilles når man zoomer ut igjen.
    // Demokartet har ingen stedsnavn, så sjekken seeder sitt eget ark.
    navn: 'stedsnavn slutter å vokse ved dyp zoom, og kommer tilbake på vei ut',
    domene: 'lib/zoomKomp (tekst) + useKartKnotter.settTekstZoomKomp',
    maksMs: 120_000,
    async kjør(page) {
      const NAVN = 'Røyknes'
      return medSeedetKart(page, {
        id: 'royk-navn', navn: 'Navne-arket',
        // STILREGELEN FØLGER MED. Det sporede demo-arket er bygd før
        // `--label-scale` fantes, så skriften i det er et fast mm-tall og svarer
        // ikke på noe. Regelen under er symbolizerens egen form (`fs()`: mm ×
        // arkets skriftskala × variabelen) for et stedsnavn av første rang —
        // det er MEKANISMEN rundt den sjekken måler, ikke katalogen.
        tillegg: (b, h) => {
          const arkSkala = Math.min(3, Math.max(1, b / 4000))
          return `<style>.isom-map text[data-label="stedsnavn"][data-rank="major"]{`
            + `font-size:calc(${(7.2 * arkSkala).toFixed(3)}mm * var(--label-scale, 1));`
            + `stroke:#fff;paint-order:stroke;stroke-width:1.2mm}</style>`
            + `<g data-layer="stedsnavn-major">`
            + `<text x="${b / 2}" y="${h / 2}" dy="-0.5mm" text-anchor="middle" `
            + `data-label="stedsnavn" data-rank="major" data-score="90">${NAVN}</text></g>`
        },
      }, async () => {
        const les = () => page.evaluate((navn) => {
          const svg = document.querySelector('svg.isom-map')
          const t = [...svg.querySelectorAll('text[data-label="stedsnavn"]')]
            .find((e) => e.textContent === navn)
          return {
            faktor: Number(svg.style.getPropertyValue('--label-scale') || '1'),
            bruker: svg.style.getPropertyValue('--tekst-bruker'),
            komp: svg.classList.contains('navn-komp'),
            glorie: svg.style.getPropertyValue('--navn-glorie'),
            skriftPx: t ? parseFloat(getComputedStyle(t).fontSize)
              * (svg.getBoundingClientRect().width / svg.viewBox.baseVal.width) : null,
            glorieStil: t ? getComputedStyle(t).strokeWidth : null,
          }
        }, NAVN)
        const hvile = await les()
        if (hvile.skriftPx == null) throw new Error('det seedede stedsnavnet står ikke i kartet')
        // I oversikten løftes skriften til en lesbar størrelse (gulvet i zoomKomp).
        if (hvile.faktor < 1 || hvile.komp || hvile.skriftPx < 12) {
          throw new Error(`skriften er ${hvile.skriftPx.toFixed(1)} px i oversikten (faktor ${hvile.faktor}) — den skal være lesbar`)
        }

        await pekMidtPaaKartet(page)
        await zoomInn(page, 34)
        await page.waitForTimeout(900)
        const dyp = await les()
        if (!(dyp.faktor < 0.5)) {
          throw new Error(`--label-scale står på ${dyp.faktor} helt inne — tekst-kompensasjonen skrives ikke`)
        }
        if (dyp.bruker !== '1') {
          throw new Error(`--tekst-bruker er «${dyp.bruker}» — brukerens egen verdi skal stå ved siden av faktoren`)
        }
        if (!(dyp.skriftPx < 48)) {
          throw new Error(`stedsnavnet er ${Math.round(dyp.skriftPx)} px høyt på skjermen ved dyp zoom — det skal ikke bli en plakat`)
        }
        if (!(dyp.skriftPx >= hvile.skriftPx)) {
          throw new Error(`skriften KRYMPET av å zoome inn (${hvile.skriftPx.toFixed(1)} → ${dyp.skriftPx.toFixed(1)} px)`)
        }
        if (!dyp.komp || !dyp.glorie || parseFloat(dyp.glorieStil) !== parseFloat(dyp.glorie)) {
          throw new Error(`gloria følger ikke med (klasse=${dyp.komp}, --navn-glorie=«${dyp.glorie}», `
            + `stroke-width=${dyp.glorieStil}) — den er bakt i mm og vokser alene uten regelen`)
        }

        // HELT UT IGJEN: den dempede skriften og klassen er borte.
        await page.locator('[role="application"]').focus()
        for (let i = 0; i < 12; i++) await page.keyboard.press('-')
        await page.waitForTimeout(900)
        const ute = await les()
        if (ute.faktor < 1 || ute.komp) {
          throw new Error(`kompensasjonen ble stående etter utzoom (faktor ${ute.faktor}, klasse=${ute.komp})`)
        }
        return `${Math.round(hvile.skriftPx * 10) / 10} px i hvile → ${Math.round(dyp.skriftPx)} px helt inne `
          + `(faktor ${dyp.faktor}, glorie ${dyp.glorie}), nullstilt på vei ut`
      })
    },
  },
  {
    // HELE RUTA I BILDET (v9.0.0). Målet bekreftes med siktet midt i skjermen,
    // så starten lå ofte utenfor og resten bak rute-panelet. Når forslagene
    // kommer, legges ruta i den FRIE flata. Måles på rutas ekte skjermboks mot
    // panelets — «ruta er i DOM-en» var sant også da halve lå utenfor.
    // 3D-pinnene i rutas ender er borte i samme slengen: de lå oppå start og
    // mål, og «Vis turen i 3D» står alt i panelet.
    // Sjekken seeder to stier mellom samme ender. Den andre går NORD for
    // startpunktet: alle forslagene skal ligge fritt, ikke bare det valgte —
    // et alternativ bak panelet var det CI fant på det ekte stinettet.
    navn: 'Stifinner legger hele ruta i den frie flata, uten 3D-pinner oppå endene',
    domene: 'MapView.visHeleRuta + use3dEntry',
    maksMs: 120_000,
    async kjør(page) {
      return medSeedetKart(page, {
        id: 'royk-rute', navn: 'Rute-arket',
        tillegg: (b, h) => {
          const p = (fx, fy) => `${Math.round(b * fx)},${Math.round(h * fy)}`
          return `<g data-layer="sti" data-iso="505"><path d="M${p(0.2, 0.12)} L${p(0.3, 0.3)} `
            + `L${p(0.5, 0.45)} L${p(0.6, 0.7)} L${p(0.8, 0.9)}" fill="none" stroke="#000" stroke-width="3"/>`
            + `<path d="M${p(0.2, 0.12)} L${p(0.45, 0.04)} L${p(0.7, 0.3)} L${p(0.8, 0.9)}" `
            + `fill="none" stroke="#000" stroke-width="3"/></g>`
        },
      }, async () => {
        // Start øverst på stien, mål nederst: panorer så hvert punkt står under
        // siktet (skjermsenter), og bekreft.
        const tilSenter = (fx, fy) => page.evaluate(([fx, fy]) => {
          const svg = document.querySelector('svg.isom-map')
          const vb = svg.viewBox.baseVal
          const pt = svg.createSVGPoint()
          pt.x = vb.width * fx; pt.y = vb.height * fy
          const s = pt.matrixTransform(svg.getScreenCTM())
          const k = document.querySelector('[role="application"]').getBoundingClientRect()
          return { dx: (k.left + k.width / 2) - s.x, dy: (k.top + k.height / 2) - s.y }
        }, [fx, fy])
        const flytt = async (fx, fy) => {
          for (let i = 0; i < 16; i++) {
            const { dx, dy } = await tilSenter(fx, fy)
            if (Math.hypot(dx, dy) < 6) return
            await draKart(page, Math.max(-300, Math.min(300, dx)), Math.max(-300, Math.min(300, dy)))
          }
          throw new Error(`fikk ikke panorert punktet (${fx}, ${fy}) inn under siktet`)
        }
        await pekMidtPaaKartet(page)
        await zoomInn(page, 6)
        await page.waitForTimeout(500)
        await klikkSnarvei(page, 'stifinner')
        await flytt(0.2, 0.12)
        await klikkTekst(page, /^Bekreft startpunkt$/)
        await page.waitForTimeout(400)
        await flytt(0.8, 0.9)
        await klikkTekst(page, /^Bekreft mål$/)
        await page.waitForFunction(() => /\d+ rute/.test(document.querySelector('[data-sti-panel]')?.innerText || ''),
          null, { timeout: 15_000 })
        await page.waitForTimeout(900)

        const m = await page.evaluate(() => {
          const panel = document.querySelector('[data-sti-panel]').getBoundingClientRect()
          const kart = document.querySelector('[role="application"]').getBoundingClientRect()
          // Den valgte ruta er den tykkeste streken i rute-laget.
          const ruter = [...document.querySelectorAll('svg.isom-map #stifinner-layer path')]
          const bokser = ruter.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 || r.height > 0)
          if (!bokser.length) return { mangler: true }
          const r = {
            left: Math.min(...bokser.map((b) => b.left)), right: Math.max(...bokser.map((b) => b.right)),
            top: Math.min(...bokser.map((b) => b.top)), bottom: Math.max(...bokser.map((b) => b.bottom)),
          }
          return {
            overPanelBunn: Math.round(panel.bottom - r.top),
            utenforV: Math.round(kart.left - r.left), utenforH: Math.round(r.right - kart.right),
            utenforBunn: Math.round(r.bottom - kart.bottom),
            pinner: [...document.querySelectorAll('button')]
              .filter((b) => b.offsetParent && b.getAttribute('aria-label') === 'Vis turen i 3D'
                && !b.closest('[data-sti-panel]')).length,
            iPanelet: !!document.querySelector('[data-sti-panel] button[aria-label="Vis turen i 3D"]'),
            marger: (() => {
              const p = document.querySelector('[data-sti-panel]')
              const bruk = [...p.querySelectorAll('button')].find((b) => /Bruk rute/.test(b.innerText))
              const kryss = p.querySelector('[data-panel-kryss]').getBoundingClientRect()
              const b = bruk.getBoundingClientRect()
              return { v: Math.round(b.left - panel.left), h: Math.round(panel.right - b.right),
                       kryssOver: Math.round(kryss.bottom - b.top) }
            })(),
          }
        })
        if (m.mangler) throw new Error('fant ingen rute-strek å måle')
        if (m.overPanelBunn > 2) {
          throw new Error(`ruta stikker ${m.overPanelBunn} px opp bak rute-panelet — den skal ligge i den frie flata under`)
        }
        if (m.utenforV > 0 || m.utenforH > 0 || m.utenforBunn > 0) {
          throw new Error(`ruta går utenfor kartflata (venstre ${m.utenforV}, høyre ${m.utenforH}, bunn ${m.utenforBunn} px)`)
        }
        if (m.pinner) throw new Error(`${m.pinner} «3D»-pinne(r) ligger på kartet igjen — inngangen er panelets knapp`)
        if (!m.iPanelet) throw new Error('«Vis turen i 3D» mangler i rute-panelet')
        if (Math.abs(m.marger.v - m.marger.h) > 1) {
          throw new Error(`rute-panelets knapper står skjevt (${m.marger.v} px til venstre, ${m.marger.h} til høyre) `
            + '— krysset tar en kolonne av panelet igjen')
        }
        if (m.marger.kryssOver > 0) throw new Error('krysset i rute-panelet ligger oppå «Bruk rute»')

        // MINIMER (v10.0.2): panelet legges sammen til en pille, og ruta får
        // flata det ga fra seg. Måles på rutas skjermboks, ikke på at pilla finnes.
        const maalRute = () => page.evaluate(() => {
          const panel = document.querySelector('[data-sti-panel]').getBoundingClientRect()
          const bokser = [...document.querySelectorAll('svg.isom-map #stifinner-layer path')]
            .map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 || r.height > 0)
          const topp = Math.min(...bokser.map((b) => b.top))
          return {
            panelH: Math.round(panel.height), panelBunn: Math.round(panel.bottom), topp: Math.round(topp),
            hoyde: Math.round(Math.max(...bokser.map((b) => b.bottom)) - topp),
            tekst: document.querySelector('[data-sti-panel]').innerText.replace(/\s+/g, ' ').trim(),
          }
        })
        const knappAvstand = await page.evaluate(() => {
          const midt = (el) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2 }
          return Math.round(midt(document.querySelector('[data-panel-kryss] button[aria-label="Avslutt stifinner"]'))
            - midt(document.querySelector('[data-sti-minimer] button')))
        })
        if (knappAvstand < 44) {
          throw new Error(`minimer-knappen står ${knappAvstand} px fra krysset — trykkflatene (44 px) overlapper`)
        }
        const apen = await maalRute()
        await page.locator('[data-sti-minimer] button').click()
        await page.waitForSelector('[data-sti-minimert]', { timeout: 5_000 })
        await page.waitForTimeout(900)
        const liten = await maalRute()
        if (!/\d+ min/.test(liten.tekst) || /Bruk rute/.test(liten.tekst)) {
          throw new Error(`den minimerte pilla skal vise valgt rute og ikke knappene: «${liten.tekst}»`)
        }
        if (liten.panelH > apen.panelH / 2) {
          throw new Error(`minimert er panelet ${liten.panelH} px høyt mot ${apen.panelH} — det ga ikke fra seg flata`)
        }
        if (liten.hoyde < apen.hoyde * 1.1) {
          throw new Error(`ruta er ${liten.hoyde} px høy minimert mot ${apen.hoyde} — den fikk ikke flata panelet ga fra seg`)
        }
        if (liten.topp < liten.panelBunn) throw new Error('ruta stikker opp bak den minimerte pilla')
        await page.locator('[data-sti-minimert] button').click()
        await page.waitForFunction(() => /Bruk rute/.test(document.querySelector('[data-sti-panel]')?.innerText || ''),
          null, { timeout: 5_000 })
        await page.waitForTimeout(900)
        const igjen = await maalRute()
        if (igjen.topp < igjen.panelBunn - 2) {
          throw new Error(`ruta stikker ${igjen.panelBunn - igjen.topp} px opp bak panelet etter at det ble slått opp igjen`)
        }

        await page.locator('[aria-label="Avslutt stifinner"]').first().click()
        await page.waitForTimeout(400)
        return `ruta ligger ${-m.overPanelBunn} px under panelet og helt innenfor kartflata; ingen 3D-pinner på kartet; `
          + `minimert: panel ${apen.panelH} → ${liten.panelH} px, rute ${apen.hoyde} → ${liten.hoyde} px`
      })
    },
  },
  {
    navn: '«Avslutt turen» finnes også når 3D følger en planlagt rute, og lar scenen stå',
    domene: 'Viewer3D + scene3d.endTrip',
    maksMs: 150_000,
    async kjør(page) {
      const mål = await evalMedTak(page, async () => {
        const svg = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`).then((r) => r.text())
        const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)
        return { b: Number(vb[1]), h: Number(vb[2]) }
      })
      const N = 101, celle = mål.b / (N - 1), rader = Math.ceil(mål.h / celle) + 1
      const dem = {
        buffer: Array.from({ length: N * rader }, (_, i) => 100 + 60 * Math.sin((i % N) / 12) * Math.cos(Math.floor(i / N) / 12)),
        cols: N, rows: rader, noData: -9999,
        transform: { originX: 0, originY: 0, pixelWidth: celle, pixelHeight: celle },
      }
      const y = mål.h / 2, x0 = mål.b * 0.2, x1 = mål.b * 0.8
      const stier = [{
        id: 'stur', navn: 'Turstien', opprettet: Date.now(), type: 'sti', synlig: true,
        coordinates: [[x0, y], [x1, y]], lengthM: x1 - x0, stigningM: 0, fallM: 0, gangtidMin: 10,
        oppskrift: { start: { svgX: x0, svgY: y }, maal: { svgX: x1, svgY: y }, via: [] },
      }]
      return medSeedetKart(page, { id: 'royk-tur3d', navn: 'Tur-arket', tillegg: () => '', felt: { stier, dem } }, async () => {
        // Som en telefon: uten mus finnes ikke kontrollsøyla til høyre.
        await page.evaluate(() => {
          const ekte = window.matchMedia.bind(window)
          window.matchMedia = (q) => (/pointer: fine/.test(q) ? ekte('not all') : ekte(q))
        })
        await klikkSnarvei(page, 'stier')
        await page.locator('[data-lagrede-stier] button[aria-label^="Følg «Turstien»"]').click()
        await page.waitForTimeout(600)
        await page.locator('button:visible', { hasText: 'Turstien' }).first().click()
        await page.waitForTimeout(400)
        await page.locator('button:visible', { hasText: 'Vis i 3D' }).first().click()
        const bryter = page.locator('button[aria-label^="Bytt til"]')
        await bryter.waitFor({ timeout: 60_000 })
        if (await bryter.getAttribute('aria-label') === 'Bytt til dag') await bryter.click()
        const avslutt = page.getByRole('button', { name: 'Avslutt turen' })
        await avslutt.waitFor({ timeout: 10_000 })
        const veier = page.locator('[data-veivalg] button')
        const start = await veier.allInnerTexts()
        if (start.length !== 2 || !/^Gå øst i lende\s+Fra start/i.test(start[0]) || !/^Gå vest i lende\s+Fra mål/i.test(start[1])) {
          throw new Error(`startvalget for en planlagt tur er ${JSON.stringify(start)}`)
        }
        if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/tur3d-start.png` })
        await maal3dFormater(page, 'foer-start', 50)
        const boble = page.locator('#lende-hjelpeboble')
        const cdp = await page.context().newCDPSession(page)
        const finger = async (knapp, ms) => {
          const { x, y, width, height } = await knapp.boundingBox()
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x + width / 2, y: y + height / 2 }] })
          await page.waitForTimeout(ms)
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        }
        await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })
        await finger(avslutt, 900)
        await page.waitForTimeout(150)
        if (!await avslutt.count()) throw new Error('et langt trykk avsluttet turen i stedet for å forklare knappen')
        if (!await boble.count() || await boble.innerText() !== 'Avslutt turen') throw new Error('et langt trykk viste ingen hjelpetekst')
        const over = await page.evaluate(() => document.querySelector('#lende-hjelpeboble').getBoundingClientRect().bottom
          <= document.querySelector('[data-avslutt]').getBoundingClientRect().top)
        if (!over) throw new Error('hjelpeteksten ligger under fingeren')
        if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/hjelpetekst.png` })
        const retur = page.locator('[data-retur]')
        await finger(veier.nth(1), 60)
        await retur.waitFor({ timeout: 3000 })
        if (await boble.count()) throw new Error('hjelpeteksten ble stående etter et trykk et annet sted')
        const hastighet = page.locator('[data-tempo]')
        await finger(hastighet, 700)
        await boble.waitFor({ timeout: 1000 })
        await finger(hastighet, 60)
        await page.waitForTimeout(700)
        if (await boble.count()) throw new Error('hjelpeteksten ble hengende etter et vanlig trykk på samme knapp')
        await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false })
        await page.waitForFunction(() => document.querySelector('[data-retur]')?.ariaDisabled === 'false', null, { timeout: 15_000 })
        await page.waitForTimeout(1500)
        await retur.click()
        await page.waitForFunction(() => /^Snu/.test(document.querySelector('[data-retur]')?.ariaLabel || ''), null, { timeout: 10_000 })
        const tempo = page.locator('[data-tempo]')
        const foerTempo = await tempo.innerText()
        await tempo.click()
        if (await tempo.innerText() === foerTempo) throw new Error('tempoknappen byttet ikke tempo')
        await page.locator('[data-spill][aria-label="Sett turen på pause"]').click()
        await maal3dFormater(page, 'under-tur', 50)
        await retur.hover()
        await boble.waitFor({ timeout: 2000 })
        if (await boble.innerText() !== 'Snu og fortsett turen') throw new Error(`hjelpeteksten ved mouseover er «${await boble.innerText()}»`)
        await page.keyboard.press('Escape')
        if (await boble.count() || !await avslutt.count()) throw new Error('Escape skal lukke hjelpeteksten og bare den')
        const gaatt = () => page.locator('[data-hud="tur"] dd').innerText()
        const foerSlutt = await gaatt()
        await avslutt.click()
        await page.getByRole('button', { name: 'Oversikt' }).waitFor({ timeout: 10_000 })
        if (await avslutt.count()) throw new Error('turen sto igjen etter «Avslutt turen»')
        if (!await page.locator('canvas').count()) throw new Error('3D-visningen forsvant sammen med turen')
        if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/tur3d-etter.png` })
        await page.locator('[data-toast] button', { hasText: 'Angre' }).click()
        await avslutt.waitFor({ timeout: 5000 })
        if (await gaatt() !== foerSlutt) throw new Error(`«Angre» ga ${await gaatt()}, turen sto på ${foerSlutt}`)
        await page.locator('[data-turkort] [role="slider"]').press('End')
        await page.locator('[data-spill][aria-label="Gå turen på nytt"]').click({ timeout: KLIKK_3D_MS })
        await page.locator('[data-spill][aria-label="Sett turen på pause"]').waitFor({ timeout: 5000 })
        await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })
        await finger(avslutt, 60)
        await page.locator('[data-toast]').waitFor({ timeout: 3000 })
        await page.locator('[data-toast]').waitFor({ state: 'detached', timeout: 12_000 })
          .catch(() => { throw new Error('«Turen er avsluttet» ble stående') })
        await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: false })
        await cdp.detach()
        await page.locator('button[aria-label="Lukk 3D-visning"]').click()
        return 'alt får plass i seks skjermformater, et langt trykk forklarer uten å utføre, og en avsluttet tur kan angres'
      })
    },
  },
  {
    navn: 'et tjern NVE ikke har, får høyden fra kartet i punkt-arket',
    domene: 'vannflateHoyde + useContextLookups + ContextMenuSheet',
    async kjør(page) {
      const mål = await evalMedTak(page, async () => {
        const svg = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`).then((r) => r.text())
        const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)
        return { b: Number(vb[1]), h: Number(vb[2]) }
      })
      const N = 101, celle = mål.b / (N - 1), rader = Math.ceil(mål.h / celle) + 1
      const r = celle * 6, cx = mål.b / 2, cy = mål.h / 2
      // Høydemodellen har et hull der tjernet er.
      const dem = {
        buffer: Array.from({ length: N * rader }, (_, i) => {
          const dx = Math.abs((i % N) * celle - cx), dy = Math.abs(Math.floor(i / N) * celle - cy)
          return dx <= r && dy <= r ? 0 : 187
        }),
        cols: N, rows: rader, noData: -9999,
        transform: { originX: 0, originY: 0, pixelWidth: celle, pixelHeight: celle },
      }
      const nve = /nve\.no\/.*identify/
      await page.route(nve, (rute) => rute.fulfill({ json: { results: [] } }))
      try {
        return await medSeedetKart(page, {
          id: 'royk-tjern', navn: 'Tjern-arket', felt: { dem },
          tillegg: () => `<g data-layer="tjern" data-iso="302"><path d="M10,10 L40,10 L40,40 L10,40 Z M${cx - r},${cy - r} `
            + `L${cx + r},${cy - r} L${cx + r},${cy + r} L${cx - r},${cy + r} Z" fill="#8cf"/></g>`,
        }, async () => {
          await apnePunktArk(page)
          const rad = page.locator('[data-vannhoyde]')
          await rad.waitFor({ timeout: 8000 })
          const tekst = (await rad.innerText()).replace(/\s+/g, ' ')
          if (!/ca\. 187 moh Lest av bakken langs vannkanten/.test(tekst)) throw new Error(`raden sier «${tekst}»`)
          if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/tjern.png` })
          return tekst
        })
      } finally { await page.unroute(nve) }
    },
  },
  {
    navn: 'en sti midt i 3D-kartet spør hvilken vei man vil gå, og «Retur» går hjem igjen',
    domene: 'turretning + scene3d + Viewer3D',
    maksMs: 120_000,
    async kjør(page) {
      const mål = await evalMedTak(page, async () => {
        const svg = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`).then((r) => r.text())
        const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)
        return { b: Number(vb[1]), h: Number(vb[2]) }
      })
      const N = 101, celle = mål.b / (N - 1), rader = Math.ceil(mål.h / celle) + 1
      const dem = {
        buffer: Array.from({ length: N * rader }, () => 100), cols: N, rows: rader, noData: -9999,
        transform: { originX: 0, originY: 0, pixelWidth: celle, pixelHeight: celle },
      }
      return medSeedetKart(page, {
        id: 'royk-veivalg', navn: 'Veivalg-arket', felt: { dem },
        // Et stort kryss midt i arket: vest–øst og nord–sør.
        tillegg: (b, h) => `<g data-layer="sti" data-iso="505"><path d="M${b * 0.1},${h / 2} L${b / 2},${h / 2} L${b * 0.62},${h / 2} L${b * 0.9},${h / 2}" fill="none" stroke="#000"/>`
          + `<path d="M${b / 2},${h * 0.1} L${b / 2},${h / 2} L${b / 2},${h * 0.9}" fill="none" stroke="#000"/>`
          + `<path d="M${b * 0.62},${h * 0.2} L${b * 0.62},${h / 2} L${b * 0.62},${h * 0.8}" fill="none" stroke="#000"/></g>`,
      }, async () => {
        await klikkSnarvei(page, 'tre-d')
        const bryter = page.locator('button[aria-label^="Bytt til"]')
        await ventEllerHopp(bryter, 60_000)
        if (await bryter.getAttribute('aria-label') === 'Bytt til dag') await bryter.click()
        await page.getByRole('button', { name: 'Oversikt' }).click()
        await page.waitForTimeout(2500)
        // Nåler vinner over stier i et trykk, og demokartet har en midt i arket.
        await page.locator('[data-panelknapp="lag"]').click()
        const naaler = page.locator('[data-lag="naaler"][aria-checked="true"]')
        if (await naaler.count()) await naaler.click()
        const sti = page.locator('[data-lag="stier"][aria-checked="false"]')
        if (await sti.count()) await sti.click()
        await page.locator('[data-lag="kryss"]').waitFor({ timeout: 3000 })
        await page.locator('[data-panelknapp="lag"]').click()
        // Oversikten ser mot arkets midte; en liten leting tåler at blikkpunktet er litt høyere.
        const flate = await page.locator('canvas').first().boundingBox()
        const panel = page.locator('[data-veivalg]')
        for (const dy of [0, 20, -20, 40, -40, 60, -60, 90, -90]) {
          await page.mouse.click(flate.x + flate.width / 2, flate.y + flate.height / 2 + dy)
          if (await panel.waitFor({ timeout: 1500 }).then(() => true, () => false)) break
          const avslutt = page.getByRole('button', { name: 'Avslutt turen' })
          if (await avslutt.count()) await avslutt.first().click()
        }
        if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/veivalg.png` })
        const valg = await panel.locator('button').allInnerTexts()
        const retninger = valg.map((v) => /^Gå (\S+) i lende/.exec(v)?.[1])
        if (valg.length < 2 || retninger.some((r) => !r) || new Set(retninger).size !== valg.length) {
          throw new Error(`veivalget er ${JSON.stringify(valg)}`)
        }
        const lav = await panel.locator('button').evaluateAll((l) => Math.min(...l.map((b) => b.getBoundingClientRect().height)))
        if (lav < 44) throw new Error(`veivalg-knappen er ${lav} px høy`)
        await panel.locator('button', { hasText: 'Gå øst' }).click()
        await page.waitForFunction(() => document.querySelector('[data-retur]')?.ariaDisabled === 'false', null, { timeout: 15_000 })
        if (/Hvilken vei/.test(await page.evaluate(() => document.body.innerText))) throw new Error('startvalget sto igjen etter valget')
        // Neste kryss: turen venter, og valget får plass sammen med turkortet.
        await panel.waitFor({ timeout: 30_000 })
        const iKryss = await panel.locator('button').count()
        if (iKryss !== 3) throw new Error(`krysset ga ${iKryss} veier, ventet 3`)
        await maal3dFormater(page, 'kryss', 30)
        await panel.locator('button').first().click()
        await panel.waitFor({ state: 'detached', timeout: 5000 })
        await page.waitForTimeout(600)
        await page.locator('[data-retur]').click()
        await page.waitForFunction(() => {
          const t = document.body.innerText.match(/([\d,]+)\/([\d,]+) km/)
          return /^Snu/.test(document.querySelector('[data-retur]')?.ariaLabel || '') && t && t[1] === t[2]
        }, null, { timeout: 30_000 })
        if (process.env.ROYK_BILDER) await page.screenshot({ path: `${process.env.ROYK_BILDER}/hjemme.png` })
        await page.setViewportSize({ width: 332, height: 739 })
        await page.waitForTimeout(400)
        const utAvKortet = await page.evaluate(() => {
          const k = document.querySelector('[data-turkort]').getBoundingClientRect()
          return [...document.querySelectorAll('[data-turkort] button')].filter((b) => {
            const r = b.getBoundingClientRect()
            return r.left < k.left || r.right > k.right
          }).map((b) => b.ariaLabel)
        })
        await page.setViewportSize({ width: 390, height: 844 })
        if (utAvKortet.length) throw new Error(`med mus på smal skjerm stikker ${utAvKortet.join(', ')} ut av turkortet`)
        await page.getByRole('button', { name: 'Avslutt turen' }).click()
        await page.locator('button[aria-label="Lukk 3D-visning"]').click()
        return `${valg.length} veier (${retninger.join(', ')}), krysset får plass i seks skjermformater, og returen gikk helt hjem`
      })
    },
  },
  {
    navn: 'høydeprofilen farger ruta, og fingeren på den flytter merket i kartet',
    domene: 'useRuteprofil + TrackElevationSheet',
    maksMs: 150_000,
    async kjør(page) {
      const mål = await evalMedTak(page, async () => {
        const svg = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`).then((r) => r.text())
        const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)
        return { b: Number(vb[1]), h: Number(vb[2]) }
      })
      // Flatt i vest, bratt i midten, flatt i øst.
      const N = 101, celle = mål.b / (N - 1), rader = Math.ceil(mål.h / celle) + 1
      const dem = (hoyde) => ({
        buffer: Array.from({ length: N * rader }, (_, i) => hoyde((i % N) * celle)),
        cols: N, rows: rader, noData: -9999,
        transform: { originX: 0, originY: 0, pixelWidth: celle, pixelHeight: celle },
      })
      const y = mål.h / 2, x0 = mål.b * 0.2, x1 = mål.b * 0.8
      const stier = [{
        id: 'sprofil', navn: 'Profilstien', opprettet: Date.now(), type: 'sti', synlig: true,
        coordinates: [[x0, y], [x1, y]], lengthM: x1 - x0, stigningM: 0, fallM: 0, gangtidMin: 10,
        oppskrift: { start: { svgX: x0, svgY: y }, maal: { svgX: x1, svgY: y }, via: [] },
      }]
      const folg = async () => {
        await klikkSnarvei(page, 'stier')
        await page.locator('[data-lagrede-stier] button[aria-label^="Følg «Profilstien»"]').click()
        await page.waitForTimeout(600)
        await page.locator('button:visible', { hasText: 'Profilstien' }).first().click()
        await page.waitForTimeout(400)
      }
      const avslutt = async () => {
        await page.locator('[aria-label="Avslutt rute"]').click()
        await page.waitForTimeout(300)
      }

      await medSeedetKart(page, {
        id: 'royk-profil-uten', navn: 'Uten høyde', tillegg: () => '', felt: { stier, dem: dem(() => -9999) },
      }, async () => {
        await folg()
        if (await page.locator('[data-vis-profil]').count()) throw new Error('profilen tilbys uten høydedata')
        await avslutt()
      })

      return medSeedetKart(page, {
        id: 'royk-profil', navn: 'Med høyde', tillegg: () => '',
        felt: { stier, dem: dem((x) => 100 + Math.max(0, Math.min(mål.b * 0.2, x - mål.b * 0.4)) * 0.4) },
      }, async () => {
        await folg()
        if (await page.locator('[data-rute-stigning]').count()) throw new Error('ruta er farget før profilen er åpnet')
        await page.locator('[data-vis-profil]').click()
        await page.waitForSelector('[data-ruteprofil]', { timeout: 5_000 })
        await page.waitForTimeout(700)
        const trinn = await page.evaluate(() =>
          [...document.querySelectorAll('[data-rute-stigning] [data-trinn]')].map((e) => e.dataset.trinn))
        if (trinn[0] !== 'slakt' || trinn.at(-1) !== 'slakt' || !trinn.includes('bratt')) {
          throw new Error(`ruta er delt i ${trinn.join(', ')} — den er flat i begge ender og bratt i midten`)
        }

        const skyver = page.locator('[role="slider"][aria-label="Sted langs ruta"]')
        const g = await skyver.boundingBox()
        // Avviket mellom merket og stedet på ruta, i skjerm-px.
        const avvik = (andel) => page.evaluate(([x, y]) => {
          const kf = document.querySelector('[data-kartflate]').kartflate
          const kart = document.querySelector('[role="application"]').getBoundingClientRect()
          const m = document.querySelector('[data-profil-merke] > div').getBoundingClientRect()
          const [sx, sy] = kf.tilSkjerm(x, y)
          return Math.hypot(m.left + m.width / 2 - kart.left - sx, m.top + m.height / 2 - kart.top - sy)
        }, [x0 + (x1 - x0) * andel, y])
        await page.mouse.move(g.x + 4, g.y + g.height / 2)
        await page.evaluate(() => {
          window.__roykSkrevet = 0
          window.__roykVakt = new MutationObserver((l) => { window.__roykSkrevet += l.length })
          window.__roykVakt.observe(document.querySelector('svg.ark'), { subtree: true, childList: true, attributes: true })
        })
        await page.mouse.down()
        await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2, { steps: 20 })
        await page.waitForTimeout(100)
        const skrevet = await page.evaluate(() => { window.__roykVakt.disconnect(); return window.__roykSkrevet })
        await page.mouse.up()
        const midt = await avvik(0.5)
        if (midt > 3) throw new Error(`merket står ${midt.toFixed(1)} px fra stedet fingeren peker på`)
        if (skrevet) throw new Error(`draget skrev ${skrevet} ganger i kart-SVG-en — hvert bilde maler arket på nytt`)
        const tale = await skyver.getAttribute('aria-valuetext')
        if (!/meter over havet, 4\d prosent opp$/.test(tale)) throw new Error(`skyveren sier «${tale}» midt i bakken`)

        // Merket hentes fram når det havner utenfor bildet.
        await page.evaluate(([x, y]) => {
          document.querySelector('[data-kartflate]').kartflate.kamera.sentrer(x, y, 12)
        }, [x0, y])
        await page.waitForTimeout(600)
        await skyver.focus()
        await page.keyboard.press('End')
        await page.waitForTimeout(900)
        const ende = await page.evaluate(() => {
          const r = (v) => document.querySelector(v).getBoundingClientRect()
          const m = r('[data-profil-merke] > div')
          return { inne: m.left >= 0 && m.right <= innerWidth && m.top >= 0 && m.bottom <= r('[data-ruteprofil]').top }
        })
        const endeAvvik = await avvik(1)
        if (!ende.inne || endeAvvik > 3) throw new Error('End flyttet ikke merket til målet i den frie flata')

        await page.keyboard.press('Escape')
        await page.waitForTimeout(400)
        if (await page.locator('[data-ruteprofil], [data-profil-merke], [data-rute-stigning]').count()) {
          throw new Error('profilen, merket eller fargene ble liggende igjen etter Escape')
        }
        await page.locator('button:visible', { hasText: 'Profilstien' }).first().click()
        await avslutt()
        return `${trinn.join(' → ')}; merket ${midt.toFixed(1)} px fra fingeren, 0 skrivinger i SVG-en; ${tale}`
      })
    },
  },
  {
    // SYSTEMAKSENTEN (v7.9.9). To ting måles, og begge er usynlige for
    // enhetstesten: at @supports-porten ikke LEKKER der nettleseren ikke kan
    // levere `AccentColor`, og at deklarasjonene bak den faktisk maler det
    // tabellen i lib/systemAksent.js sier.
    //
    // Chromium støtter ikke `AccentColor` i det hele tatt, så mekanismen kan
    // ikke prøves med brukerens egen farge her. Den prøves med en LITERAL blå i
    // aksentens sted — samme deklarasjoner, samme tall, samme relative syntaks.
    // Det er den eneste halvdelen en Chromium-runner kan se, og den er verdt å
    // se: uten den ville en skrivefeil i `oklch(from … min(c, …) h)` vært
    // usynlig helt til noen åpnet appen i Safari.
    navn: 'systemaksenten toner flatene, og porten lekker ikke',
    domene: 'systemAksent',
    async kjør(page) {
      const r = await page.evaluate(() => {
        const root = document.documentElement
        const før = root.dataset.theme
        const TOKENS = ['app', 'surface', 'surface-2', 'overlay', 'modal']
        // Tokenene er CUSTOM PROPERTIES, og de computer til sin egen tekst —
        // ikke til en farge. Vi må derfor male dem for å se hva de blir.
        const prøver = TOKENS.map((t) => {
          const d = document.createElement('div')
          d.style.cssText = 'position:fixed;left:-99px;top:-99px;width:1px;height:1px;'
            + `background:var(--color-${t})`
          document.body.append(d)
          return [t, d]
        })
        // Males flata av systemaksenten, serialiserer `backgroundColor` den i
        // sitt EGET fargerom («oklch(…)», ikke «rgb(…)»). Vi maler den derfor
        // på et lerret og leser pikselen — samme grep som useUiTheme.
        const lerret = document.createElement('canvas')
        lerret.width = 1; lerret.height = 1
        const ctx = lerret.getContext('2d')
        const piksel = (farge) => {
          ctx.clearRect(0, 0, 1, 1)
          ctx.fillStyle = '#000000'
          ctx.fillStyle = farge
          ctx.fillRect(0, 0, 1, 1)
          const d = ctx.getImageData(0, 0, 1, 1).data
          return `${d[0]},${d[1]},${d[2]}`
        }
        const les = (tema) => {
          root.dataset.theme = tema
          return Object.fromEntries(prøver.map(([t, d]) =>
            [t, piksel(getComputedStyle(d).backgroundColor)]))
        }
        const utonet = { dark: les('dark'), light: les('light') }

        const st = document.createElement('style')
        st.textContent = ':root,:root[data-theme="dark"]{'
          + '--color-app:oklch(from #0a84ff 0.1767 min(c, 0.028) h);'
          + '--color-surface:oklch(from #0a84ff 0.2103 min(c, 0.028) h);'
          + '--color-surface-2:oklch(from #0a84ff 0.2739 min(c, 0.028) h);'
          + '--color-overlay:oklch(from #0a84ff 0.1408 min(c, 0.022) h);'
          + '--color-modal:oklch(from #0a84ff 0.1408 min(c, 0.022) h)}'
          + ':root[data-theme="light"]{'
          + '--color-app:oklch(from #0a84ff 0.9382 min(c, 0.022) h);'
          + '--color-surface:oklch(from #0a84ff 0.9793 min(c, 0.008) h);'
          + '--color-modal:oklch(from #0a84ff 0.966 min(c, 0.015) h)}'
        document.head.append(st)
        const tonet = { dark: les('dark'), light: les('light') }
        st.remove()

        root.dataset.theme = før
        const bg = piksel(getComputedStyle(root).backgroundColor)
        const meta = document.querySelector('meta[name="theme-color"]')?.getAttribute('content') || ''
        for (const [, d] of prøver) d.remove()
        return { utonet, tonet, bg, meta, støtter: CSS.supports('color', 'AccentColor') }
      })

      const rgb = (s) => (s.match(/\d+/g) || []).slice(0, 3).join(',')
      const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',')
      // `r.utonet`/`r.tonet` er alt «r,g,b» fra lerretet; bare meta-taggen er rå.
      // Tonede flater sammenliknes med ÉN kanal-enhets slingring: regnestykket
      // lander av og til på en avrundingsgrense (lyst --color-modal ligger på
      // 244,5 i grønn), og en eksakt sammenlikning ville gjort sjekken avhengig
      // av hvilken vei Chromiums egen konvertering runder i dag. Er linja i
      // style.css feil, bommer den med langt mer enn én enhet.
      const nær = (a, b) => {
        const x = a.split(',').map(Number); const y = hex(b).split(',').map(Number)
        return x.every((v, i) => Math.abs(v - y[i]) <= 1)
      }

      if (!r.støtter) {
        // Porten er stengt her, så flatene skal være NØYAKTIG dagens.
        const FASIT = {
          dark: { app: '#0e1116', surface: '#18181b', 'surface-2': '#27272a', overlay: '#09090b', modal: '#09090b' },
          light: { app: '#efeae0', surface: '#faf8f3', 'surface-2': '#ffffff', overlay: '#ffffff', modal: '#f6f4ea' },
        }
        for (const [tema, flater] of Object.entries(FASIT)) {
          for (const [t, h] of Object.entries(flater)) {
            if (!nær(r.utonet[tema][t], h)) {
              throw new Error(`@supports-porten lekker: ${tema}/--color-${t} ble `
                + `${r.utonet[tema][t]}, skulle vært ${h}`)
            }
          }
        }
      }

      // Og med en farge i aksentens sted skal flatene lande der
      // lib/systemAksent.js sier. Tallene er malt i Chromium og bakt inn, av
      // samme grunn som fasiten i systemAksent.test.js.
      const TONET = {
        dark: { app: '#08111d', surface: '#101925', 'surface-2': '#1e2835', overlay: '#040a12', modal: '#040a12' },
        light: { app: '#e1ecfa', surface: '#f5f9fe', modal: '#edf4fe' },
      }
      for (const [tema, flater] of Object.entries(TONET)) {
        for (const [t, h] of Object.entries(flater)) {
          if (!nær(r.tonet[tema][t], h)) {
            throw new Error(`tonet ${tema}/--color-${t} ble ${r.tonet[tema][t]}, ventet ${h} — `
              + 'stemmer oklch-linja i style.css med tabellen i lib/systemAksent.js?')
          }
        }
      }

      // Status-baren skal følge den MALTE bakgrunnen og ikke et hardkodet hex,
      // ellers får en tonet app en status-bar i en annen farge (useUiTheme).
      if (!r.meta) throw new Error('ingen <meta name="theme-color">')
      if (rgb(r.meta) !== r.bg && hex(r.meta) !== r.bg) {
        throw new Error(`theme-color «${r.meta}» følger ikke den malte bakgrunnen «${r.bg}»`)
      }

      return `porten ${r.støtter ? 'ÅPEN (nettleseren har AccentColor)' : 'stengt i Chromium'}, `
        + `ti tonede flater malt som ventet, theme-color = ${r.meta}`
    },
  },
  {
    // Lagene som hentes mens kartet står oppe tegnes på ROTA, over flisene.
    // På kartflata er rota det eneste som ikke virtualiseres, så de skal stå
    // der, følge kameraet og svare på trykk som før.
    navn: 'overleggene tegnes på rota og svarer på trykk: kulturminne-reserven, målestasjonen, GPS-sporet og innsjø-knappen',
    domene: 'useHeritageLayers + useHydroStations + useSymbolRenderers + use3dEntry',
    maksMs: 150_000,
    async kjør(page) {
      const ctx = await egenKontekst(page, { viewport: { width: 412, height: 860 } })
      const p2 = await ctx.newPage()
      try {
        await p2.route('**/brukerminner/**', (r) => r.fulfill({
          json: {
            features: [{
              id: 'royk-live', geometry: { type: 'Point', coordinates: [10.405, 59.812] },
              properties: { tittel: 'Røykreserve' },
            }],
            links: [],
          },
        }))
        await p2.route('**/api/v1/Stations**', (r) => r.fulfill({
          json: {
            data: [{
              stationId: '12.999.0', stationName: 'Røykstasjonen', latitude: 59.822, longitude: 10.425,
              masl: 120, seriesList: [{ parameter: 1000 }],
            }],
          },
        }))
        await p2.route('**/api/v1/Observations**', (r) => r.fulfill({ json: { data: [] } }))
        const INNSJO = JSON.stringify([{ nr: 999999, navn: 'Røykvatnet', x: 1300, y: 1500, maks: 42 }])
        await p2.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
        await ventPåFerdigKart(p2)

        return await medSeedetKart(p2, {
          id: 'royk-overlegg', navn: 'Overleggene',
          // Et ark med innbakte ikoner får ikke reserve-laget.
          rens: (svg) => {
            const uten = svg.replaceAll('data-kulturminne-id=', 'data-km-av=')
            const med = uten.replace(/"innsjoVolum":(\[[^\]]*\]|null)/, `"innsjoVolum":${INNSJO}`)
            return med !== uten ? med : uten.replace("data-meta='{", `data-meta='{"innsjoVolum":${INNSJO},`)
          },
          felt: {
            tracks: [{
              id: 'royk-spor', name: 'Røykspor', startedAt: Date.now() - 60_000, endedAt: Date.now(),
              points: [{ x: 700, y: 700, t: 0 }, { x: 1100, y: 900, t: 30_000 }, { x: 1500, y: 800, t: 60_000 }],
            }],
          },
          tillegg: () => '',
        }, async () => {
          await pekMidtPaaKartet(p2)
          for (let i = 0; i < 12; i++) {
            await p2.mouse.wheel(0, HJUL)
            await p2.waitForTimeout(60)
          }
          await p2.waitForFunction(() =>
            document.querySelector('#km-fallback-layer [data-kulturminne-id]')
            && document.querySelector('#hydro-layer [data-hydro-station-id]')
            && document.querySelector('#track-layer [data-track-id="royk-spor"] path')
            && document.querySelector('[data-innsjo-pin]')?.style.visibility === 'visible',
          null, { timeout: 30_000 }).catch(() => {})
          const lag = await p2.evaluate(() => {
            const rot = document.querySelector('svg.isom-map')
            const les = (velger) => {
              const el = rot.querySelector(velger)
              if (!el) return null
              const r = el.getBoundingClientRect()
              return {
                paRota: el.closest('g[id]')?.parentElement === rot,
                x: r.left + r.width / 2, y: r.top + r.height / 2, b: r.width, h: r.height,
              }
            }
            return {
              minne: les('#km-fallback-layer [data-kulturminne-id]'),
              stasjon: les('#hydro-layer [data-hydro-station-id]'),
              spor: les('#track-layer [data-track-id="royk-spor"] path'),
              W: innerWidth, H: innerHeight,
            }
          })
          for (const [navn, l] of [['kulturminne-reserven', lag.minne], ['målestasjonen', lag.stasjon], ['GPS-sporet', lag.spor]]) {
            if (!l) throw new Error(`${navn} ble ikke tegnet`)
            if (!l.paRota) throw new Error(`${navn} ligger ikke i et lag rett under rota`)
            if (!(l.b > 0 || l.h > 0)) throw new Error(`${navn} har ingen flate på skjermen`)
            if (l.x < 0 || l.x > lag.W || l.y < 0 || l.y > lag.H) {
              throw new Error(`${navn} står utenfor skjermen med hele arket i bildet (${Math.round(l.x)}, ${Math.round(l.y)})`)
            }
          }

          const trykk = async (l, tekst, hva) => {
            await p2.mouse.click(l.x, l.y)
            await p2.waitForFunction((t) => [...document.querySelectorAll('.drawer-shell')]
              .some((d) => d.innerText.includes(t)), tekst, { timeout: 8000 })
              .catch(() => { throw new Error(`et trykk på ${hva} åpnet ikke arket med «${tekst}»`) })
            await p2.locator('.drawer-shell button[aria-label="Lukk"]').first().click()
            await p2.waitForFunction((t) => ![...document.querySelectorAll('.drawer-shell')]
              .some((d) => d.innerText.includes(t)), tekst, { timeout: 5000 })
          }
          await trykk(lag.minne, 'Røykreserve', 'kulturminnet')
          await trykk(lag.stasjon, 'Røykstasjonen', 'målestasjonen')

          // Innsjø-knappen er HTML over kartet, plassert fra kameraet. Den skal
          // stå ved punktet sitt og være det et trykk der treffer.
          const knapp = () => p2.evaluate(() => {
            const k = document.querySelector('[data-innsjo-pin]')
            if (!k) return null
            const rot = document.querySelector('svg.isom-map')
            const pt = rot.createSVGPoint()
            pt.x = 1300; pt.y = 1500
            const skjerm = pt.matrixTransform(rot.getScreenCTM())
            const r = k.getBoundingClientRect()
            const cs = getComputedStyle(k)
            return {
              synlig: k.style.visibility === 'visible',
              dx: r.left - parseFloat(cs.marginLeft) - skjerm.x,
              dy: r.top - parseFloat(cs.marginTop) - skjerm.y,
              overst: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('[data-innsjo-pin]') === k,
            }
          })
          const k1 = await knapp()
          if (!k1) throw new Error('innsjø-knappen finnes ikke, enda arkets meta har en innsjø med dybdekurver')
          if (!k1.synlig) throw new Error('innsjø-knappen er skjult med innsjøen midt i bildet')
          if (Math.hypot(k1.dx, k1.dy) > 3) {
            throw new Error(`innsjø-knappen står ${Math.round(k1.dx)}, ${Math.round(k1.dy)} px fra punktet sitt`)
          }
          if (!k1.overst) throw new Error('et trykk på innsjø-knappen treffer noe annet')

          // Lagene følger kameraet: etter en panorering står markøren like langt
          // fra der den sto som kartet ble dratt.
          await draKart(p2, 60, 40)
          await p2.waitForTimeout(500)
          const etter = await p2.evaluate(() => {
            const r = document.querySelector('#km-fallback-layer [data-kulturminne-id]').getBoundingClientRect()
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
          })
          const k2 = await knapp()
          if (!k2 || Math.hypot(k2.dx, k2.dy) > 3) {
            throw new Error(`innsjø-knappen fulgte ikke kartet (${k2 ? `${Math.round(k2.dx)}, ${Math.round(k2.dy)} px unna` : 'borte'})`)
          }
          return `tre lag på rota, begge arkene åpnet; markøren flyttet seg `
            + `${Math.round(etter.x - lag.minne.x)}, ${Math.round(etter.y - lag.minne.y)} px med kartet, innsjø-knappen med`
        })
      } finally {
        await ctx.close()
      }
    },
  },
  {
    // v9.0.71. Bare utsnittet står i DOM-en, og alt som
    // spør «hva finnes i arket?» må lese hele arket. Sjekken legger to
    // kulturminner og en parkering i hvert sitt hjørne, zoomer inn på midten så
    // ingen av dem er i bildet, og spør de fire som leste DOM-en: søket,
    // Stjerner-fana, «Nærmeste parkering» og kulturminne-reserven, som ellers
    // tegner et andre lag oppå de innbakte ikonene.
    navn: 'det som står utenfor bildet finnes fortsatt: søk, stjerner, nærmeste, kulturminne-reserven og 3D',
    domene: 'MapView + useKartSok + useHeritageLayers + use3dEntry',
    maksMs: 180_000,
    async kjør(page) {
      const RESERVE = '**/brukerminner/**'
      await page.route(RESERVE, (r) => r.fulfill({
        json: {
          features: [{
            id: 'royk-live', geometry: { type: 'Point', coordinates: [10.41, 59.815] },
            properties: { tittel: 'Røykreserve' },
          }],
          links: [],
        },
      }))
      const markor = (id, tittel, x, y) =>
        `<g data-kulturminne-id="${id}" data-tittel="${tittel}" transform="translate(${x},${y})">`
        + '<circle r="1.2" fill="#b03a2e"/></g>'
      try {
        return await medSeedetKart(page, {
          id: 'royk-heltark', navn: 'Hele arket',
          felt: { stjerneminner: ['k:royk-fjern'] },
          tillegg: (b, h) => markor('royk-naer', 'Røyknær gravhaug', b * 0.06, h * 0.06)
            + markor('royk-fjern', 'Røykfjern varde', b * 0.94, h * 0.94)
            + `<g data-layer="parkering"><g transform="translate(${b * 0.94},${h * 0.06})" data-name="Røykparkering">`
            + '<circle r="1.5" fill="#1f5d8a"/></g></g>',
        }, async () => {
          await zoomInn(page, 14)
          const montert = await page.evaluate(() => !!document.querySelector('[data-kulturminne-id="royk-fjern"]'))
          if (montert) throw new Error('markøren i hjørnet står i DOM-en etter innzoomingen — sjekken måler ikke det den skal')

          await klikkTekst(page, /^Søk i kart$/)
          await page.waitForTimeout(500)
          await page.locator('input[type="search"], input[type="text"]').first().fill('Røykfjern')
          await page.waitForTimeout(900)
          const treff = await page.evaluate(() =>
            [...document.querySelectorAll('#mapsearch-results [role="option"]')].map((e) => e.innerText.trim()))
          await page.locator('button[aria-label="Lukk søk"]').first().click()
          await page.waitForTimeout(400)
          if (!treff.some((t) => /Røykfjern varde/i.test(t))) {
            throw new Error(`søket fant ikke kulturminnet utenfor bildet (${treff.length} treff)`)
          }

          // Stjerner-fana slår på kulturminne-laget, som er det reserven venter på.
          await klikkSnarvei(page, 'stier')
          await page.locator('[data-lagret-fane="stjerner"]').click()
          await page.waitForTimeout(1800)
          const stjerner = await page.evaluate(() => document.querySelector('#lagret-panel-stjerner')?.innerText ?? '')
          await lukkFunksjonsSkuff(page, 'Lagret')
          if (!/Røykfjern varde/.test(stjerner)) throw new Error('Stjerner-fana mangler navnet på et merke utenfor bildet')
          const reserve = await page.evaluate(() => !!document.querySelector('#km-fallback-layer'))
          if (reserve) throw new Error('kulturminne-reserven ble tegnet oppå et ark som har innbakte ikoner')

          await apnePunktArk(page)
          await page.locator('[data-flere-valg]').first().click()
          await page.waitForTimeout(200)
          const flis = page.locator('[data-flere-valg-panel] button', { hasText: 'Parkering' })
          if (await flis.isDisabled()) throw new Error('«Parkering» er grået ut, men arket har en parkering utenfor bildet')
          await flis.click()
          await page.waitForTimeout(1200)
          const brikke = await page.evaluate(() =>
            document.querySelector('button[aria-label="Fjern markering"]')?.parentElement?.innerText ?? '')
          await klikkTekst(page, /^Fjern markering$/)
          await page.waitForTimeout(300)
          if (!/parkering/i.test(brikke)) throw new Error(`«Nærmeste parkering» ga ingen markering («${brikke.slice(0, 60)}»)`)

          // 3D leser arket etter en `await`. Begge kulturminnene skal bli nåler,
          // selv om ingen av dem sto i bildet da 3D ble åpnet.
          await klikkSnarvei(page, 'tre-d')
          const utfall = await page.waitForFunction(() => {
            const c = document.querySelector('canvas')
            if (c && c.width > 0 && document.querySelector('button[aria-label^="Bytt til"]')) return 'canvas'
            if (/Ingen høydedata/i.test(document.body.innerText)) return 'ingen-dem'
            return false
          }, null, { timeout: 60_000 }).then((h) => h.jsonValue())
          let naler = 'ingen høydedata, 3D ikke målt'
          if (utfall === 'canvas') {
            // Kartlag står bare i dagmodus, og 3D åpner i natt etter solnedgang.
            const dag = page.locator('button[aria-label="Bytt til dag"]')
            if (await dag.count()) await dag.first().click()
            await page.locator('[data-panelknapp="lag"]').click()
            await page.locator('[data-velg-typer]').click()
            await page.waitForTimeout(300)
            const antall = await page.evaluate(() => {
              const rad = [...document.querySelectorAll('#tour3d-naaletyper [role="checkbox"]')]
                .find((r) => /Brukerminne/.test(r.innerText))
              return rad ? Number(rad.lastElementChild.textContent.trim()) : 0
            })
            naler = `${antall} brukerminne-nåler i 3D`
            await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
            await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
            if (antall !== 2) throw new Error(`3D fikk ${antall} av 2 kulturminner — leste den bare utsnittet?`)
          } else {
            await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS }).catch(() => {})
            await page.waitForTimeout(400)
          }

          return `søk: ${treff.length} treff, Stjerner-fana har navnet, ingen reserve oppå arket, `
            + `nærmeste: «${brikke.replace(/\s+/g, ' ').trim().slice(0, 50)}», ${naler}`
        })
      } finally {
        await page.unroute(RESERVE)
      }
    },
  },
  {
    // Kartflata har bare utsnittet i DOM-en og aktiv flis som en nestet <svg>;
    // eksporten monterer hele arket og pakker flisa ut igjen. Sjekken tar fila
    // ut zoomet inn og vridd — altså med det meste av arket UTENFOR bildet — og
    // krever at den bærer alt kartfila bærer: hvert lag med samme innhold og
    // hvert navn, i filas form (SVG-navnerom, ingen nestet flis, arkets ramme).
    // Nettet er sperret, så overleggene som hentes live ikke blander seg inn.
    navn: 'eksporten bærer hele arket, også det som står utenfor bildet',
    domene: 'useKartEksport + kartflate',
    krever: 'ektekart',
    maksMs: 120_000,
    async kjør(page) {
      const ctx = await egenKontekst(page, { viewport: page.viewportSize(), acceptDownloads: true })
      await ctx.route((url) => url.hostname !== 'localhost', (r) => r.abort())
      const p = await ctx.newPage()
      let fil = ''
      let iBildet = null
      try {
        await p.goto(`${BASE}/kart/vardasen`)
        await ventPåFerdigKart(p)
        await zoomInn(p, 12)
        const vridd = await p.evaluate(() => {
          const sl = document.querySelector('input[aria-label*="Roter kartet"]')
          if (!sl) return false
          sl.value = '40'
          sl.dispatchEvent(new Event('input', { bubbles: true }))
          return true
        })
        if (!vridd) throw new Error('fant ingen rotasjons-slider')
        await p.waitForTimeout(1200)
        iBildet = await p.evaluate(() => {
          const t = document.querySelector('[data-kartflate]')?.kartflate?.tilstand
          return t ? { montert: t.montert, totalt: t.totalt } : null
        })
        await åpneDrawer(p)
        await velgValg(p, 'eksport')
        const last = p.waitForEvent('download', { timeout: 30_000 })
        await klikkTekst(p, /Lagre \.svg/)
        const sti = await (await last).path()
        fil = sti ? readFileSync(sti, 'utf8') : ''
      } finally {
        await ctx.close()
      }
      if (!fil) throw new Error('fikk ingen fil')
      if (!iBildet) throw new Error('fant ikke kartflata — målte sjekken noe?')
      if (!(iBildet.montert < iBildet.totalt / 2)) {
        throw new Error(`${iBildet.montert} av ${iBildet.totalt} elementer sto i DOM-en da fila ble tatt ut — utsnittet var ikke et utsnitt`)
      }

      const svar = await page.evaluate(async ({ fil, base }) => {
        const kilde = await fetch(`${base}/maps/vardasen.svg`).then((r) => r.text())
        const les = (txt) => new DOMParser().parseFromString(txt, 'image/svg+xml').documentElement
        const lag = (rot) => {
          const ut = new Map()
          for (const g of rot.querySelectorAll('[data-layer]')) {
            const k = g.getAttribute('data-layer')
            ut.set(k, (ut.get(k) ?? 0) + g.querySelectorAll('*').length)
          }
          return ut
        }
        const navn = (rot) => [...rot.querySelectorAll('text')].filter((t) => !t.closest('defs'))
          .map((t) => t.textContent.trim()).sort()
        const [ra, rb] = [les(kilde), les(fil)]
        // Detalj-lagene (dybdetall og -kurver) løftes ut ved lasting og følger
        // «Dybde»-laget, som er av her.
        for (const g of ra.querySelectorAll('[data-detail="1"]')) g.remove()
        const [la, lb] = [lag(ra), lag(rb)]
        const mangler = [...la.keys()].filter((k) => la.get(k) !== lb.get(k))
          .map((k) => `${k}: ${la.get(k)} i kartfila, ${lb.get(k) ?? 0} i eksporten`)
        const igjen = new Map()
        for (const n of navn(rb)) igjen.set(n, (igjen.get(n) ?? 0) + 1)
        let savnet = 0
        const na = navn(ra)
        for (const n of na) {
          const c = igjen.get(n) ?? 0
          if (c) igjen.set(n, c - 1); else savnet++
        }
        const ramme = (rot) => rot.getAttribute('viewBox').split(/[\s,]+/).map(Number)

        const B = 1000
        const [, , w, h] = rb.getAttribute('viewBox').split(/[\s,]+/).map(Number)
        const H = Math.round((B * h) / w)
        rb.setAttribute('width', String(B))
        rb.setAttribute('height', String(H))
        const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(rb)], { type: 'image/svg+xml' }))
        const img = new Image()
        const tegnet = await new Promise((ja) => { img.onload = () => ja(true); img.onerror = () => ja(false); img.src = url })
        let farger = 0
        if (tegnet) {
          const c = document.createElement('canvas')
          c.width = B; c.height = H
          const g = c.getContext('2d', { willReadFrequently: true })
          g.drawImage(img, 0, 0, B, H)
          const d = g.getImageData(0, 0, B, H).data
          const sett = new Set()
          for (let i = 0; i < d.length; i += 4 * 97) sett.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2])
          farger = sett.size
        }
        URL.revokeObjectURL(url)
        return {
          mangler, lag: la.size, navn: na.length, savnet,
          navnerom: rb.namespaceURI, nestet: rb.querySelectorAll('svg').length,
          rammeA: ramme(ra), rammeB: ramme(rb), tegnet, farger,
        }
      }, { fil, base: BASE })

      if (svar.navnerom !== 'http://www.w3.org/2000/svg') throw new Error(`rota har navnerommet «${svar.navnerom}» — fila er ikke en SVG`)
      if (svar.nestet) throw new Error(`${svar.nestet} nestede <svg> i fila — flisa er ikke pakket ut`)
      // Fila har en ramme rundt arket (kolofon og marg), så den er minst like stor.
      if (!(svar.rammeB[2] >= svar.rammeA[2] && svar.rammeB[3] >= svar.rammeA[3])) {
        throw new Error(`fila er ${svar.rammeB[2]} × ${svar.rammeB[3]} m, arket er ${svar.rammeA[2]} × ${svar.rammeA[3]} m`)
      }
      if (svar.mangler.length) {
        throw new Error(`${svar.mangler.length} av ${svar.lag} lag har annet innhold enn kartfila: ${svar.mangler.slice(0, 6).join('; ')}`)
      }
      if (svar.savnet) throw new Error(`${svar.savnet} av ${svar.navn} navn i kartfila mangler i eksporten`)
      if (!svar.tegnet) throw new Error('fila lot seg ikke tegne som bilde')
      if (svar.farger < 8) throw new Error(`bildet av fila har ${svar.farger} farger — er det tomt?`)
      return `${svar.lag} lag og ${svar.navn} navn som i kartfila, tatt ut med ${iBildet.montert} av ${iBildet.totalt} elementer i DOM-en`
    },
  },
  {
    // v9.0.72. 3D drapererer kartet over terrenget ved å tegne arkets fliser
    // hver for seg. Naboene er nestede <svg> under samme
    // rot som aktiv flis, med ett sett <defs> og stilark for hele arket: uten
    // utpakkingen fikk 3D ÉN flis, klippet til aktiv flis, og naboene manglet i
    // terrenget. Sjekken lagrer et kart med en naboflis, åpner 3D og leser
    // bildene teksturen faktisk bygges av.
    navn: '3D-teksturen får hver flis i arket som et eget bilde',
    domene: 'useKartEksport + mapTexture',
    maksMs: 240_000,
    async kjør(page) {
      const NABO = 'royk-tekstur-nabo'
      const nabo = (rydd) => evalMedTak(page, async ([id, rydd]) => {
        const db = await new Promise((ok, nei) => {
          const r = indexedDB.open('lende-maps', 3)
          r.onsuccess = () => ok(r.result)
          r.onerror = () => nei(r.error)
        })
        let ut = null
        let post = null
        if (!rydd) {
          const svg = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`).then((r) => r.text())
          const m = /data-meta='([^']*)'/.exec(svg)
          const meta = JSON.parse(m[1])
          const b = meta.utmBbox
          const w = b.maxE - b.minE
          const dLon = meta.bbox.east - meta.bbox.west
          const senter = { lat: (meta.bbox.south + meta.bbox.north) / 2, lon: (meta.bbox.west + meta.bbox.east) / 2 }
          const utmBbox = { ...b, minE: b.minE + w, maxE: b.maxE + w }
          post = {
            id, navn: 'Røyknabo', opprettet: Date.now(), isAuto: true, partial: false,
            svg: svg
              .replace(m[0], `data-meta='${JSON.stringify({ ...meta, utmBbox })}'`)
              .replace(/<\/svg>\s*$/, '<g data-layer="skog"><path data-royk-nabo="1" d="M10 10L60 60"/></g></svg>'),
            bbox: { ...meta.bbox, west: meta.bbox.west + dLon, east: meta.bbox.east + dLon },
            utmBbox, center: { lat: senter.lat, lon: senter.lon + dLon },
            equidistanceM: 20, annotations: [], tracks: [],
          }
          ut = { utmBbox: b, center: senter }
        }
        await new Promise((ok, nei) => {
          const t = db.transaction(['maps', 'meta'], 'readwrite')
          if (rydd) {
            t.objectStore('maps').delete(id)
            t.objectStore('meta').delete(id)
          } else {
            t.objectStore('maps').put(post)
            const { svg: _s, annotations: _a, tracks: _t, ...lett } = post
            t.objectStore('meta').put({ ...lett, hasDem: false, sizeBytes: post.svg.length })
          }
          t.oncomplete = ok
          t.onerror = () => (rydd ? ok() : nei(t.error))
        })
        db.close()
        return ut
      }, [NABO, rydd])

      const felt = await nabo(false)
      try {
        return await medSeedetKart(page, { id: 'royk-tekstur', navn: 'Røyktekstur', tillegg: () => '', felt }, async () => {
          await page.waitForFunction(() => {
            const rot = document.querySelector('svg.isom-map')
            return !!rot?.querySelector(':scope > svg[data-nabo]')
          }, null, { timeout: 30_000 }).catch(() => { throw new Error('naboflisa kom aldri inn i arket') })

          await page.evaluate(() => {
            const ekte = URL.createObjectURL
            window.__roykBlober = []
            URL.createObjectURL = function (b) {
              if (b instanceof Blob && /svg/.test(b.type)) window.__roykBlober.push(b)
              return ekte.call(URL, b)
            }
            window.__roykRyddBlober = () => { URL.createObjectURL = ekte; delete window.__roykBlober }
          })
          // 3D dekoder hvert bilde selv og melder fra om et som ikke lar seg tegne.
          const utegnet = []
          const lytt = (m) => { if (/lot seg ikke rasterisere|SVG-rasterisering feilet/.test(m.text())) utegnet.push(m.text()) }
          page.on('console', lytt)
          try {
            await klikkSnarvei(page, 'tre-d')
            const utfall = await page.waitForFunction(() => {
              const c = document.querySelector('canvas')
              if (c && c.width > 0 && window.__roykBlober.length) return 'canvas'
              if (/Ingen høydedata/i.test(document.body.innerText)) return 'ingen-dem'
              return false
            }, null, { timeout: 90_000 }).then((h) => h.jsonValue())
            if (utfall !== 'canvas') {
              await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS }).catch(() => {})
              return 'ingen høydedata, teksturen ikke målt'
            }
            await page.waitForFunction(
              () => !/Skjerper kartbildet/i.test(document.body.innerText), null, { timeout: 45_000 },
            ).catch(() => {})
            await page.waitForTimeout(800)

            const fliser = await evalMedTak(page, async () => {
              const ut = []
              for (const b of window.__roykBlober) {
                const txt = await b.text()
                const dok = new DOMParser().parseFromString(txt, 'image/svg+xml')
                const rot = dok.documentElement
                const ider = new Set([...dok.querySelectorAll('[id]')].map((e) => e.getAttribute('id')))
                const lose = [...dok.querySelectorAll('use')].filter((u) => {
                  const h = u.getAttribute('href') ?? u.getAttributeNS('http://www.w3.org/1999/xlink', 'href') ?? ''
                  return h.startsWith('#') && !ider.has(h.slice(1))
                }).length
                ut.push({
                  gyldig: rot.localName === 'svg' && rot.namespaceURI === 'http://www.w3.org/2000/svg'
                    && !dok.querySelector('parsererror'),
                  nestet: rot.querySelectorAll('svg').length,
                  nabo: !!rot.querySelector('[data-royk-nabo]'),
                  stil: [...rot.querySelectorAll('style')].some((st) => /\.isom-map/.test(st.textContent)),
                  figurer: rot.querySelectorAll('path, use, polygon').length,
                  lose,
                })
              }
              return ut
            }, null, 90_000)

            await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
            await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })

            const feil = fliser.map((f, i) => {
              if (!f.gyldig) return `flis ${i + 1} er ikke et SVG-dokument`
              if (f.nestet) return `flis ${i + 1} har ${f.nestet} fliser nestet i seg`
              if (!f.stil) return `flis ${i + 1} mangler arkets stilark`
              if (f.lose) return `flis ${i + 1} har ${f.lose} symboler uten <defs>`
              if (f.figurer < 50) return `flis ${i + 1} har bare ${f.figurer} figurer`
              return null
            }).filter(Boolean)
            if (feil.length) throw new Error(feil.slice(0, 4).join('; '))
            if (utegnet.length) throw new Error(`3D fikk ikke tegnet alle bildene: ${utegnet[0]}`)
            const naboer = fliser.filter((f) => f.nabo).length
            const aktive = fliser.length - naboer
            if (!naboer) throw new Error(`ingen av ${fliser.length} bilder er naboflisa — mangler den i terrenget?`)
            if (!aktive) throw new Error(`alle ${fliser.length} bilder bærer naboflisa — ble arket sendt som én flis?`)
            return `${fliser.length} bilder til teksturen: ${aktive} av aktiv flis, ${naboer} av naboen, alle tegnet`
          } finally {
            page.off('console', lytt)
            await page.evaluate(() => window.__roykRyddBlober?.())
          }
        })
      } finally {
        await nabo(true).catch(() => {})
      }
    },
  },
]

// ---- små hjelpere ---------------------------------------------------------

// Tak pr sjekk. Rundelig: den tregeste ekte sjekken (3D med tekstur-bygging på
// en CI-runner uten GPU) bruker under et halvt minutt, så to minutter rammer
// bare noe som faktisk har stoppet.
const SJEKK_TAK_MS = 120_000
// Skjermbildet er billig når siden lever og uendelig når den ikke gjør det.
const SKJERMBILDE_TAK_MS = 20_000

/**
 * Kjør en sjekk mot klokka. Løftet vi kappløper mot kan ikke avbrytes — det
 * gjenstående Playwright-kallet lever videre til nettleseren lukkes — men
 * sjekken er da alt merket feilet, og det er hele poenget: vi mister én sjekk
 * framfor hele jobben.
 */
// VENTER TIL KARTET STÅR STILLE, og den er delt fordi DELINGEN gjorde den delt.
// Terreng-først: skjelettet er i DOM-en før detalj-passet, så et `goto` som har
// svart sier ingenting om at kartet er ferdig. Ventingen bodde i den FØRSTE
// sjekken («kartet monterer»), og alle de andre arvet den gratis ved å ligge bak
// den i lista. Med --del er det ikke lenger sant: hver del starter på sin egen
// første sjekk, og del 3 startet på et halvferdig kart («Cannot read properties
// of null (reading 'getBoundingClientRect')» på noe som ennå ikke var tegnet).
// Kjøre-løkka venter derfor selv, FØR første sjekk, i både delt og udelt
// kjøring — så en del starter i nøyaktig samme tilstand som en hel kjøring.
async function ventPåFerdigKart(page) {
  await page.waitForSelector('svg.isom-map', { timeout: 60_000 })
  const tell = () => page.evaluate(() =>
    document.querySelectorAll('svg.isom-map path, svg.isom-map use, svg.isom-map polygon').length)
  let forrige = -1
  let n = await tell()
  for (let i = 0; i < 20 && n !== forrige; i++) {
    forrige = n
    await page.waitForTimeout(500)
    n = await tell()
  }
  const lag = await page.evaluate(() =>
    new Set([...document.querySelectorAll('[data-layer]')].map((g) => g.dataset.layer)).size)
  return { n, lag }
}

// SERVICE WORKEREN ER BLOKKERT I ALLE KONTEKSTER, og det er ikke en snarvei.
// `sw.js` kaller `self.clients.claim()` i activate, og `main.js` reloader på
// `controllerchange`: appen laster seg selv om igjen ett ubestemt sted mellom en
// halv og et par sekunder etter FØRSTE `goto` i en kontekst. En `evaluate` som
// havner i det vinduet dør med «Execution context was destroyed», og et element
// man nettopp ventet på er plutselig null. Begge deler er sett i felt, og begge
// ganger så det ut som en feil i sjekken.
//
// Udelt gikk det som regel bra fordi de to første sjekkene er trege nok til at
// reloaden rakk å skje i skyggen av dem. Delt er det ikke sant lenger: hver del
// starter på sin egen første sjekk, og del 3 startet rett i vinduet. Vi kan ikke
// vente oss ut av det — vi vet ikke når det kommer — så vi fjerner det.
//
// INGEN sjekk måler service workeren. Den ene som er i nærheten,
// «versjonslinja i hovedmenyen kan se etter oppdatering», måler at KNAPPEN
// svarer i det hele tatt, og godtar «Kan ikke sjekke her.» som et av fem
// gyldige svar — det står i sjekkens egen kommentar, og var sant også før
// blokkeringen (preview-serveren rakk ikke alltid å registrere noen SW).
// Kartflata tar navnene som ikke vises UT av DOM-en, så «skjult under raden»
// kan ikke leses av en klasse. Det samme måles fra den andre sida: et navn dras
// inn under raden og skal være borte — og det skal komme tilbake når raden
// ryddes vekk (H). Uten den siste halvdelen ville et navn som falt for
// budsjettet gitt en gratis grønn.
async function stedsnavnUnderDokka(page) {
  const maal = await page.evaluate(() => {
    const p = document.querySelector('.snarvei-pille').getBoundingClientRect()
    const HOPP = new Set(['kontur-tall', 'peak-ele', 'vann-tall', 'dybde-tall', 'veinummer'])
    let best = null
    for (const el of document.querySelectorAll('svg.isom-map text[data-label]')) {
      if (HOPP.has(el.getAttribute('data-label') ?? '')) continue
      const navn = (el.getAttribute('data-name-full') ?? el.textContent ?? '').trim()
      if (navn.length < 3) continue
      const r = el.getBoundingClientRect()
      if (!(r.width > 0) || !(r.height > 0)) continue
      const dx = (p.left + p.right) / 2 - (r.left + r.right) / 2
      const dy = (p.top + p.bottom) / 2 - (r.top + r.bottom) / 2
      const d = Math.hypot(dx, dy)
      if (!best || d < best.d) {
        best = { dx, dy, d, navn, boks: { l: p.left + 4, t: p.top + 4, r: p.right - 4, b: p.bottom - 4 } }
      }
    }
    return best
  })
  if (!maal) throw new Error('fant ingen synlige stedsnavn å dra inn under raden')
  const iFeltet = () => page.evaluate(([navn, boks]) => {
    let n = 0
    for (const el of document.querySelectorAll('svg.isom-map text[data-label]')) {
      if ((el.getAttribute('data-name-full') ?? el.textContent ?? '').trim() !== navn) continue
      const r = el.getBoundingClientRect()
      if (!(r.width > 0) || !(r.height > 0)) continue
      if (r.left >= boks.r || r.right <= boks.l || r.top >= boks.b || r.bottom <= boks.t) continue
      n++
    }
    return n
  }, [maal.navn, maal.boks])
  await draKart(page, maal.dx, maal.dy)
  const under = await iFeltet()
  await page.locator('[role="application"]').focus()
  await page.keyboard.press('h')
  await page.waitForTimeout(700)
  const uten = await iFeltet()
  await page.keyboard.press('h')
  await page.waitForTimeout(500)
  await draKart(page, -maal.dx, -maal.dy)
  await lukkSnarveiRad(page)
  if (under) {
    throw new Error(`«${maal.navn}» står synlig under snarvei-raden — hindringen nådde ikke navnevalget`)
  }
  if (!uten) {
    throw new Error(`«${maal.navn}» kom ikke fram da raden ble ryddet bort — det var ikke raden som `
      + 'skjulte det, og sjekken målte ingenting')
  }
  return `«${maal.navn}» er borte under raden og tilbake uten den`
}

async function egenKontekst(page, opts) {
  const ctx = await page.context().browser().newContext({ serviceWorkers: 'block', ...opts })
  await beroringSomPekere(ctx)
  return ctx
}

// Sjekkene kniper og vrir med syntetiske TouchEvents. Kartflata lytter på
// pekerhendelser, så samme koreografi sendes videre som pekere. Init-skriptet
// kjører før appen ved hver navigasjon.
async function beroringSomPekere(ctx) {
  await ctx.addInitScript(() => {
    const nede = new Map()
    const send = (type, t, maal) => maal.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, pointerId: 100 + t.identifier, pointerType: 'touch',
      isPrimary: t.identifier === 0, clientX: t.clientX, clientY: t.clientY,
      button: 0, buttons: type === 'pointerup' ? 0 : 1,
    }))
    const videre = (e) => {
      if (e.isTrusted) return
      const naa = new Map([...e.touches].map((t) => [t.identifier, t]))
      for (const [id, t] of naa) {
        send(nede.has(id) ? 'pointermove' : 'pointerdown', t, e.target)
        nede.set(id, t)
      }
      for (const [id, t] of [...nede]) {
        if (naa.has(id)) continue
        send('pointerup', t, e.target)
        nede.delete(id)
      }
    }
    for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(type, videre, true)
  })
}

function medTak(løfte, ms, navn) {
  let timer
  return Promise.race([
    løfte.finally(() => clearTimeout(timer)),
    new Promise((_, nei) => {
      timer = setTimeout(
        () => nei(new Error(`sjekken svarte ikke innen ${Math.round(ms / 1000)} s — hang den? (${navn})`)),
        ms,
      )
    }),
  ])
}

// Vi treffer knapper på TEKST og ikke på CSS-klasser med vilje: klassene i
// denne appen er Tailwind-kjeder som endres støtt, mens teksten er UI-kontrakt.
// ---- natt-3D for stjerne-sjekkene ---------------------------------------
// Delt av de to stjerne-sjekkene. Egne hjelpere og ikke kopi: begge må inn i
// SAMME tilstand (natt UTEN vær) og ut i NØYTRAL tilstand igjen, og to kopier av
// den koreografien kommer i utakt ved første endring.

// Sol/måne-knappens aria-label sier hva NESTE trykk gjør. Vær-biten huskes i
// localStorage og dag/natt-biten avledes av kart-temaet, så vi kan ikke ANTA
// noe steg — vi leser det.
const SOLMAANE_STEG = ['Bytt til natt', 'Bytt til dag']
/**
 * `page.evaluate` MED TAK. Playwright gir evaluate ingen egen timeout, så en
 * travel hovedtråd (3D baker en 4096²-tekstur ved bytte til natt) gjør et
 * uskyldig oppslag til en uendelig venting. Sjekk-taket over fanger det, men da
 * har vi brent 180 s og vet ikke hvor. Et lokalt tak sier hvilken linje.
 */
const evalMedTak = (page, fn, arg, ms = 25_000) =>
  medTak(page.evaluate(fn, arg), ms, 'page.evaluate')

const lesSolMaaneSteg = (page) => evalMedTak(page, (steg) =>
  [...document.querySelectorAll('button[aria-label]')]
    .map((b) => b.getAttribute('aria-label'))
    .find((l) => steg.includes(l)) ?? null, SOLMAANE_STEG)

/**
 * Åpne 3D og still den på NATT UTEN VÆR. Returnerer `{ startSteg }`, eller
 * `{ hoppet }` når kartet mangler høydedata — en røyktest skal feile på en
 * ødelagt inngang, ikke på manglende terrengdata.
 */
async function aapneNatt3d(page) {
  await lukkDrawer(page)
  await klikkSnarvei(page, 'tre-d')
  const klar = await page.waitForFunction(() => {
    const c = document.querySelector('canvas')
    if (c && c.width > 0) return 'canvas'
    if (/Ingen høydedata/i.test(document.body.innerText)) return 'ingen-dem'
    return false
  }, null, { timeout: 60_000 }).then((h) => h.jsonValue())
  // Tekstur-skjerpingen blokkerer hovedtråden i sekunder på en runner uten GPU,
  // og et klikk eller en page.evaluate inn i det vinduet henger framfor å feile.
  await page.waitForFunction(
    () => !/Skjerper kartbildet/i.test(document.body.innerText),
    null, { timeout: 45_000 },
  ).catch(() => { /* meldingen kan ha kommet og gått */ })
  await page.waitForTimeout(800)

  if (klar === 'ingen-dem') {
    await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
    await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
    return { hoppet: 'ingen-dem-melding — stjernehimmelen kan ikke prøves uten terreng' }
  }

  const startSteg = await lesSolMaaneSteg(page)
  if (!startSteg) throw new Error('fant ikke sol/måne-knappen')
  // «Bytt til dag» på knappen betyr at vi ALLEREDE er i natt — og siden 3D fra
  // v6.1.0 åpner i den modusen himmelen faktisk er i, kan vi være der uten å ha
  // trykket. Ett trykk er nok i alle andre tilfeller.
  let steg = startSteg
  if (steg !== 'Bytt til dag') {
    await page.locator(`button[aria-label="${steg}"]`).click({ timeout: KLIKK_3D_MS })
    await page.waitForTimeout(900)
    steg = await lesSolMaaneSteg(page)
  }
  if (steg !== 'Bytt til dag') throw new Error('kom ikke i nattmodus')
  // NATTBYTTET BAKER SIN EGEN 4096²-TEKSTUR, og på en runner uten GPU blokkerer
  // den hovedtråden i sekunder. Alt vi gjør etterpå — et klikk, et oppslag —
  // ville køet bak den. Samme grunn som ventingen ved åpning, og det er nettopp
  // denne som gjorde at fire-stegs-sjekken en gang gikk forbi klikkets timeout.
  await page.waitForFunction(
    () => !/Skjerper kartbildet/i.test(document.body.innerText),
    null, { timeout: 45_000 },
  ).catch(() => { /* meldingen kan ha kommet og gått */ })
  await page.waitForTimeout(1200)
  // NATTMODUS LØFTER BLIKKET SELV (v6.1.0), med en ease-out over 1,5 s. Vi venter
  // den ut: alt etterpå leser en skjerm der himmelen fyller bildet.
  await page.waitForTimeout(1800)
  return { startSteg }
}

/**
 * NØYTRAL TILSTAND (v5.8.1-fella): blikket ned, sol/måne tilbake på steget den
 * sto på, 3D lukket. Ellers arver neste sjekk en nattvisning med et kort i
 * bildet — og localStorage-verdien følger med inn i neste kjøring.
 */
async function lukkNatt3d(page, startSteg) {
  // INGEN «Oversikt»-knapp i nattmodus — den er skjult med resten av overlegget.
  // Veien ut er sol/måne-knappen, som også tar blikket ned i kartet igjen.
  let na = await lesSolMaaneSteg(page)
  for (let i = 0; i < 4 && na !== startSteg; i++) {
    await page.locator(`button[aria-label="${na}"]`).click({ timeout: KLIKK_3D_MS })
    await page.waitForTimeout(900)
    na = await lesSolMaaneSteg(page)
  }
  if (na !== startSteg) throw new Error(`etterlot sol/måne på «${na}», ikke «${startSteg}»`)
  await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: KLIKK_3D_MS })
  await page.waitForFunction(() => !document.querySelector('canvas'), null, { timeout: 8000 })
}

async function åpneUtseende(page) {
  await page.locator('button[aria-label^="Åpne meny"]').click({ timeout: KLIKK_3D_MS })
  await page.locator('aside[aria-label="Hovedmeny"]').getByRole('button', { name: 'Utseende' }).click()
  const ark = page.getByRole('dialog', { name: 'Utseende' })
  await ark.locator('[data-tekst-slider]').waitFor({ state: 'visible', timeout: 10_000 })
  return ark
}

async function velgValg(page, seksjon) {
  const fane = { lag: 'vis', kartstil: 'stil', eksport: 'del' }[seksjon]
  const iAppen = await page.locator('#valg-tilbake').count()
  if (fane) {
    if (iAppen) await page.locator('#valg-tilbake').click()
    await page.locator(`#valg-fane-${fane}`).click()
    return
  }
  if (!iAppen) await page.locator('#valg-til-appen').click()
  const hode = page.locator(`#drawer-fane-${seksjon}`)
  if (await hode.getAttribute('aria-expanded') === 'false') await hode.click()
}

async function klikkTekst(page, re, innenfor = null) {
  const traff = await page.evaluate((kilde) => {
    const rx = new RegExp(kilde.source, kilde.flags)
    const rot = kilde.innenfor ? document.querySelector(kilde.innenfor) : document
    if (!rot) return false
    const b = [...rot.querySelectorAll('button, [role="button"]')].find((e) =>
      e.offsetParent !== null && rx.test((e.innerText || e.getAttribute('aria-label') || '').trim()))
    if (!b) return false
    b.click()
    return true
  }, { source: re.source, flags: re.flags, innenfor })
  if (!traff) {
    throw new Error(`fant ingen synlig knapp som matcher ${re}`
      + (innenfor ? ` inne i ${innenfor}` : ''))
  }
  await page.waitForTimeout(700)
}

// SKUFFA, IKKE HELE SIDA. Snarvei-etikettene ble kortformer i v7.6.0, og «Sti»
// er nå BÅDE en snarvei i raden og et lag i Kartlag-fana — en uskopet
// tekst-klikking treffer den som står først i DOM-en, altså snarveien. Det
// koster ikke noe å si hvilken av de to man mener.
const SKUFF = '[role="dialog"][aria-label="Valg"]'

// Hjul = zoom i denne appen (kartflatas kamera zoomer med utslaget — ingen
// ctrl-tast). Små pauser fordi monteringen og navnevalget følger zoomen.
// Midt i VIEWPORTEN — ikke midt i elementets bbox. Etter en dyp zoom er SVG-ens
// bbox langt større enn skjermen, og senteret havner utenfor vinduet: musen
// flyttes dit, og hjul-eventet treffer ingenting. Kostet én feilsøkt sjekk.
async function pekMidtPaaKartet(page) {
  const vp = page.viewportSize()
  await page.mouse.move(Math.round(vp.width / 2), Math.round(vp.height / 2))
}

// Arkets midtpunkt i en fast zoom (1 = hele arkbredden i flata). Navnevalget
// har et budsjett og husker hva som sto sist, så sjekker som måler det starter
// fra samme utsnitt uansett hva som kjørte før dem.
async function stillUtsnitt(page, zoom) {
  await page.evaluate((s) => {
    const k = document.querySelector('[data-kartflate]').kartflate.kamera
    k.sentrer(k.breddeM / 2, k.hoydeM / 2, s)
  }, zoom)
  await page.waitForTimeout(900)
}

async function zoomInn(page, tikk) {
  await pekMidtPaaKartet(page)
  for (let i = 0; i < tikk; i++) {
    await page.mouse.wheel(0, -HJUL)
    await page.waitForTimeout(140)
  }
  await page.waitForTimeout(1000)
}

// Panorering med ekte peker-sekvens. Startpunktet ligger 72 % ned i vinduet:
// topprada og modus-brikkene bor øverst og dokka helt nederst (v9.0.0), og et
// drag som starter på et overlegg panorerer ingenting. Stegene er mange nok til at gesten leses
// som et drag og ikke som et tapp (som ville åpnet punkt-arket).
async function draKart(page, dx, dy) {
  const vp = page.viewportSize()
  const x0 = Math.round(vp.width / 2)
  const y0 = Math.round(vp.height * 0.72)
  await page.mouse.move(x0, y0)
  await page.mouse.down()
  for (let i = 1; i <= 12; i++) {
    await page.mouse.move(Math.round(x0 + (dx * i) / 12), Math.round(y0 + (dy * i) / 12))
    await page.waitForTimeout(16)
  }
  // Pekeren står stille før den løftes: kartflata glir videre etter et drag
  // som slippes i fart, og sjekkene måler hvor DRAGET endte.
  await page.waitForTimeout(120)
  await page.mouse.up()
  await page.waitForTimeout(700)
}

// INNGANGEN TIL SKUFFEN ER EN SNARVEI IGJEN (v7.6.0), sist i raden og under
// navnet «Valg». Tannhjulet i topprada er borte. Den kan ligge bak håndtaket på
// en smal skjerm, så raden dras ut først; `velg` legger den sammen igjen selv.
// Vi går på `data-snarvei-id` og ikke på etiketten: dialogen som åpnes har
// `aria-label="Valg"`, altså det samme som knappen.
async function åpneDrawer(page) {
  if (await erDrawerÅpen(page)) return
  await apneSnarveiRad(page)
  await page.locator('[data-snarvei-id="innstillinger"]').first().click()
  await page.waitForTimeout(500)
}

// ET EGET ARK FOR ÉN SJEKK (v9.0.0). Demokartet har verken stedsnavn eller et
// stinett, så en sjekk som trenger noe av det legger demo-SVG-en i IndexedDB
// med et TILLEGG — `tillegg(bredde, høyde)` gir markup som settes inn rett før
// `</svg>` — åpner arket, kjører `fn`, og rydder alltid opp etter seg.
async function medSeedetKart(page, { id, navn, tillegg, felt = {}, rens = (s) => s }, fn) {
  const mål = await evalMedTak(page, async () => {
    const svg = await fetch(`${location.pathname.split('/kart/')[0]}/maps/vardasen.svg`).then((r) => r.text())
    const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)
    return { svg, b: Number(vb?.[1]), h: Number(vb?.[2]) }
  })
  if (!(mål.b > 0)) throw new Error('fant ingen viewBox i demo-arket')
  const svg = rens(mål.svg).replace(/<\/svg>\s*$/, `${tillegg(mål.b, mål.h)}</svg>`)
  const db = (rydd) => evalMedTak(page, async ([id, navn, svg, rydd, felt]) => {
    const db = await new Promise((ok, nei) => {
      const r = indexedDB.open('lende-maps', 3)
      r.onsuccess = () => ok(r.result)
      r.onerror = () => nei(r.error)
    })
    await new Promise((ok, nei) => {
      const t = db.transaction(['maps', 'meta'], 'readwrite')
      if (rydd) {
        t.objectStore('maps').delete(id)
        t.objectStore('meta').delete(id)
      } else {
        const post = {
          id, navn, svg, opprettet: Date.now(),
          bbox: { south: 59.79, north: 59.84, west: 10.37, east: 10.46 },
          equidistanceM: 20, isAuto: false, partial: false, annotations: [], tracks: [],
          ...felt,
        }
        // Høydene sendes som tall: en ArrayBuffer overlever ikke veien inn i siden.
        if (felt.dem) post.dem = { ...felt.dem, buffer: new Float32Array(felt.dem.buffer).buffer }
        t.objectStore('maps').put(post)
        const { svg: _s, annotations: _a, tracks: _t, ...lett } = post
        t.objectStore('meta').put({ ...lett, hasDem: false, sizeBytes: svg.length })
      }
      t.oncomplete = ok
      t.onerror = () => (rydd ? ok() : nei(t.error))
    })
    db.close()
  }, [id, navn, svg, rydd, felt])
  try {
    await db(false)
    await page.goto(`${BASE}/kart/${id}`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
    await ventPåFerdigKart(page)
    await lukkDrawer(page)
    return await fn()
  } finally {
    await db(true).catch(() => {})
    await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
    await ventPåFerdigKart(page)
  }
}

// HÅNDTAKET DRAS, DET KLIKKES IKKE (v7.5.0). Klikk-toggelen er fjernet: et
// lite drag og et tapp gjorde helt ulike ting på samme piksel. Helperen gjør
// derfor et EKTE drag — `handle.click()` ville stått og ventet på en tilstand
// som aldri kommer. Dra-lengda må være romslig nok til å committe (skuffa
// dokker retnings-basert på en fjerdedel av gapet).
//
// `apne` ER I SKUFFAS EGEN RETNING, IKKE SKJERMENS (v9.0.0): positiv åpner,
// negativ legger sammen. Dokka står i bunnen, så «åpne» er OPP på skjermen —
// oversettelsen bor her, ett sted, og kallstedene sier hva de VIL.
async function draSnarveiHandle(page, apne) {
  const h = await page.locator('.snarvei-handle').boundingBox()
  if (!h) throw new Error('fant ikke snarvei-håndtaket')
  const x = h.x + h.width / 2
  const y = h.y + h.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y - apne, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(400)
}

// SORTERINGS-MODUS SKJULER HÅNDTAKET (v7.7.0) — footeren står der. Begge
// hjelperne under venter på `.snarvei-handle`, så en sjekk som lot modusen stå
// igjen ville hengt 30 sekunder i den NESTE sjekken i stedet for i sin egen.
async function avsluttSortering(page) {
  if (await page.locator('[data-sorter-footer]').count()) {
    await klikkTekst(page, /^Ferdig$/, '[data-sorter-footer]')
  }
}

async function startSortering(page) {
  await apneSnarveiRad(page)
  await klikkTekst(page, /^Sorter snarveier$/)
}

// «ÅPEN» BETYR NIVÅ 1, IKKE «ikke sammenlagt» (v7.8.0). Skuffa har tre
// stillinger, og `aria-expanded` er sann i begge de to øverste — så en sjekk som
// bare leste den kunne stå på nivå 2, der «Sorter snarveier» ikke finnes, og
// `startSortering` ville ventet 30 sekunder på en knapp som aldri kommer. Står
// knottene framme, minimeres det først (ett sveip opp, som i appen) og åpnes så
// ett nivå.
async function apneSnarveiRad(page) {
  await avsluttSortering(page)
  const knotterFramme = await page.evaluate(() => {
    const p = document.querySelector('[data-snarvei-knotter]')
    return !!p && p.getBoundingClientRect().height > 2
  })
  if (knotterFramme) await draSnarveiHandle(page, -400)
  const handle = page.locator('.snarvei-handle')
  if ((await handle.getAttribute('aria-expanded')) === 'false') {
    await draSnarveiHandle(page, 120)
  }
}

async function lukkSnarveiRad(page) {
  await avsluttSortering(page)
  const handle = page.locator('.snarvei-handle')
  if ((await handle.getAttribute('aria-expanded')) === 'true') {
    await draSnarveiHandle(page, -120)
  }
}

// EN SNARVEI KAN LIGGE BAK HÅNDTAKET. På en smal skjerm får ikke alle plass i
// første rad, og gitteret KLIPPER resten (v7.5.0) — en klikk rett på en celle
// i rad to treffer ingenting. Derfor dras raden ut først.
//
// ID OG IKKE ETIKETT (v7.6.0): etikettene er kortformer nå («Mål», «Merk»,
// «Spor», «GPS»), og de er valgt for å spare kolonnebredde — ikke for å være
// stabile testankere. `data-snarvei-id` er kontrakten.
// PUNKT-ARKET PÅ KARTETS SENTER. Info-snarveien gjorde dette fram til v9.0.52;
// nå går vi samme vei som et hold i kartet: `contextmenu` på kart-SVG-en.
async function apnePunktArk(page) {
  await page.evaluate(() => {
    const mål = document.querySelector('svg.isom-map')
    const r = mål.getBoundingClientRect()
    mål.dispatchEvent(new MouseEvent('contextmenu', {
      bubbles: true, cancelable: true,
      clientX: r.left + r.width / 2, clientY: r.top + r.height / 2,
    }))
  })
  await page.waitForTimeout(400)
}

async function klikkSnarvei(page, id) {
  await apneSnarveiRad(page)
  const knapp = page.locator(`[data-snarvei-id="${id}"]`)
  if (!(await knapp.count())) throw new Error(`fant ingen snarvei «${id}»`)
  await knapp.first().click()
  await page.waitForTimeout(400)
}

// SETT EN SLIDER TIL EN VERDI. `input[type=range]` reagerer ikke på et klikk
// midt på sporet (verdien blir da posisjonen man traff), og et tastatur-steg er
// ett hakk om gangen. Vi setter verdien direkte og fyrer BEGGE hendelsene:
// Vue binder på `input`, mens `change` er den nettleseren sender ved slipp — en
// sjekk som bare fyrer den ene måler halve kontrakten.
async function settSkyv(page, ariaLabel, verdi) {
  const ok = await page.evaluate(([navn, v]) => {
    const el = [...document.querySelectorAll('input[type="range"]')]
      .find((e) => e.getAttribute('aria-label') === navn && e.offsetParent !== null)
    if (!el) return false
    el.value = String(v)
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
    return true
  }, [ariaLabel, verdi])
  if (!ok) throw new Error(`fant ingen synlig slider «${ariaLabel}»`)
  await page.waitForTimeout(400)
}

async function lukkDrawer(page) {
  // Escape først (skuffen lytter på den), så ✕-knappen i hodet som reserve. Å
  // trykke «Innstillinger» på nytt virket ikke: den treffer også fane-raden, og
  // sjekken etterpå kjørte med skuffen fortsatt over FAB-ene.
  for (let i = 0; i < 3; i++) {
    if (!(await erDrawerÅpen(page))) return
    await klikkTekst(page, /^Lukk Valg$/)
    await page.waitForTimeout(350)
  }
  if (await erDrawerÅpen(page)) throw new Error('fikk ikke lukket innstillings-skuffen')
}

// Lukker en funksjons-skuff (Måling/Sporing/Annotering) via
// X-en i headeren. Ingen feil om den ikke står åpen — kallerne rydder.
async function lukkFunksjonsSkuff(page, etikett) {
  await page.evaluate((navn) => {
    const b = [...document.querySelectorAll('button')].find((e) =>
      e.offsetParent !== null && e.getAttribute('aria-label') === `Lukk ${navn}`)
    b?.click()
  }, etikett)
  await page.waitForTimeout(350)
}

function erDrawerÅpen(page) {
  return page.evaluate(() =>
    !!document.querySelector('#valg-fane-vis, #valg-tilbake')?.offsetParent)
}

function ventPå(url, maksMs = 60_000) {
  const start = Date.now()
  return new Promise((ok, nei) => {
    const prøv = async () => {
      try {
        const r = await fetch(url)
        if (r.ok) return ok()
      } catch { /* server ikke oppe ennå */ }
      if (Date.now() - start > maksMs) return nei(new Error(`${url} svarte ikke på ${maksMs} ms`))
      setTimeout(prøv, 400)
    }
    prøv()
  })
}

function kjør(kommando, argv) {
  return new Promise((ok, nei) => {
    const p = spawn(kommando, argv, { stdio: 'inherit' })
    p.on('exit', (k) => (k === 0 ? ok() : nei(new Error(`${kommando} ${argv.join(' ')} → ${k}`))))
  })
}

// `public/maps/vardasen.svg` i repoet er en symbol-demo; det ekte kartet bygges
// i deploy-workflowen. --ektekart bygger et ferskt Vardåsen-kart fra Kartverket
// + OSM (~12 s, krever nett) og legger det i dist-en vi tester mot. Det SPOREDE
// demo-kartet legges tilbake etterpå — røyktesten skal ikke etterlate en diff.
const DEMO_KART = 'public/maps/vardasen.svg'
const EKTE_KART_UT = 'dist/maps/vardasen.svg'

// Minste størrelse et ekte kart kan ha. Tallene er MÅLT og ikke gjettet: det
// sporede demo-kartet er 75 kB, og det ekte Vardåsen-arket som ligger deployet
// på gh-pages er 691 kB. Gulvet er en SANITETSSJEKK på cachen — en avbrutt jobb
// kan ha lagret en halvskrevet fil, og et trunkert kart ville gitt sju sjekker
// som feiler på noe som ikke er kodens feil. Bommer gulvet den andre veien
// (kartet krymper under 150 kB), cacher vi bare ikke, og loggen sier hvorfor.
const EKTE_KART_MIN_BYTES = 150_000

/**
 * Er dette et brukbart ekte kart? Størrelse, at det faktisk er et SVG, OG at
 * høydemodellen er ekte — hver fanger sin måte en cache kan være ødelagt på.
 * Den siste er den stille: et ark bygd mens Kartverkets WCS var nede er stort
 * nok og gyldig SVG, men har ingen høydedata (se harEkteDem).
 */
function brukbartKart(buf) {
  if (!buf || buf.length < EKTE_KART_MIN_BYTES) return false
  const tekst = buf.toString('utf8')
  return /<svg[\s>]/.test(tekst.slice(0, 4096)) && harEkteDem(tekst)
}

// Returnerer om vi FIKK et ekte kart. Feiler byggingen (kildene er nede, ingen
// nett), går vi videre med demo-kartet og hopper over sjekkene som krever ekte
// geometri — en PR skal ikke blokkeres av at Overpass har en dårlig dag.
//
// --kartcache=<sti> ER HELE GRUNNEN TIL AT DENNE ER TO VEIER (v6.5.24):
// byggingen henter Overpass + Kartverket WCS og koster ~2 av jobbens ~6
// minutter, og den er dessuten den eneste delen av røyktesten som kan feile
// fordi en tredjepart har en dårlig dag. Kartet er en REN FUNKSJON av
// kart-pipelinen og byggeskriptet, så det trenger bare bygges når en av dem
// endrer seg — og det er nøyaktig det CI-nøkkelen er hashet over. Er kartet
// hentet fra cachen, rører vi ikke nettet i det hele tatt.
async function byggEkteKart() {
  if (KARTCACHE && existsSync(KARTCACHE)) {
    const lagret = readFileSync(KARTCACHE)
    if (brukbartKart(lagret)) {
      mkdirSync(dirname(EKTE_KART_UT), { recursive: true })
      writeFileSync(EKTE_KART_UT, lagret)
      console.log(`→ ekte Vardåsen-kart fra cache (${KARTCACHE}, ${lagret.length} B) — ingen nett`)
      return true
    }
    console.log(`⚠ cachet kart i ${KARTCACHE} er ubrukelig (${lagret.length} B) — bygger på nytt`)
    // Fila må bort: forjobben leser «finnes kartfila?» som svaret, og et
    // ubrukelig kart som blir liggende ville lovt delene et ekte kart.
    rmSync(KARTCACHE, { force: true })
  }
  if (IKKE_BYGG_KART) {
    console.log('→ --ikkebyggkart: ingen brukbar kart-cache, kjører på demo-kartet')
    return false
  }
  // Byggeskriptet skriver til det SPOREDE demo-kartet, så originalen legges
  // tilbake i finally: røyktesten skal ikke etterlate en diff.
  const original = readFileSync(DEMO_KART)
  try {
    console.log('→ bygger ekte Vardåsen-kart (nett) …')
    await kjør('node', ['scripts/build-vardasen-svg.js'])
    // Byggeskriptet KASTER IKKE når WCS er nede — det faller til syntetisk DEM
    // og skriver et kart likevel. Uten denne porten ble det kartet brukt og
    // cachet som ekte, og relieff-sjekkene feilet på en tredjeparts nedetid.
    if (!harEkteDem(readFileSync(DEMO_KART, 'utf8'))) {
      console.log('⚠ kartet ble bygd uten ekte høydemodell (Kartverket WCS svarte ikke) — kjører på demo-kartet')
      return false
    }
    // dist/maps/ må lages her, ikke antas. Cache-stien over gjør det allerede;
    // byggestien gjorde det ikke, og det gikk bra så lenge røyktesten var ÉN
    // jobb som kjørte `npm run build` (og dermed lagde dist/) før kartet. Etter
    // delingen i v7.7.12 kjører forjobben `--lagkart` ALENE — ingen build, ingen
    // dist/ — så copyFileSync feilet med ENOENT og hele PR-en falt tilbake på
    // demo-kartet. Feilmodusen er den stille: byggingen lykkes, kartet er
    // riktig, og de 22 ektekart-sjekkene hoppes over med en advarsel ingen
    // leser. Den traff bare ved cache-BOM, altså nøyaktig på de PR-ene som
    // endrer kart-pipelinen og trenger sjekkene mest.
    mkdirSync(dirname(EKTE_KART_UT), { recursive: true })
    copyFileSync(DEMO_KART, EKTE_KART_UT)
    if (KARTCACHE) {
      const bygd = readFileSync(EKTE_KART_UT)
      if (brukbartKart(bygd)) {
        mkdirSync(dirname(KARTCACHE), { recursive: true })
        writeFileSync(KARTCACHE, bygd)
        console.log(`→ la kartet i ${KARTCACHE} (${bygd.length} B) for neste kjøring`)
      } else {
        // Et for lite kart er ikke verdt å cache: da ville feilen fulgt med
        // videre til hver kjøring som treffer nøkkelen.
        console.log(`⚠ bygd kart er mistenkelig lite (${bygd.length} B) — cacher det ikke`)
      }
    }
    return true
  } catch (err) {
    console.log(`⚠ klarte ikke bygge ekte kart (${err.message}) — kjører på demo-kartet`)
    return false
  } finally {
    writeFileSync(DEMO_KART, original)
  }
}

async function startPreview() {
  // Bygg ALLTID. Å gjenbruke en eksisterende dist sparer to sekunder og lyver:
  // første versjon av denne fila gjorde det, og rapporterte grønt/rødt for kode
  // som ikke lenger sto i src. En sikkerhetsnett som tester gammel kode er verre
  // enn ingen. --hoppbygg finnes for feilsøking av testen selv.
  if (!flagg('hoppbygg')) {
    console.log('→ bygger …')
    await kjør('npm', ['run', 'build'])
  } else if (!existsSync('dist/index.html')) {
    throw new Error('--hoppbygg, men dist/index.html finnes ikke')
  }
  if (EKTEKART) harEkteKart = await byggEkteKart()
  console.log(`→ starter vite preview på ${PREVIEW_PORT} …`)
  // Vite startes direkte og ikke gjennom npx, ellers stopper `kill()` bare npx.
  const p = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PREVIEW_PORT), '--strictPort'],
    { stdio: 'ignore', detached: false })
  await ventPå(`${BASE}/`)
  return p
}

// ---- kjøring --------------------------------------------------------------

let preview = null
let harEkteKart = false
let browser = null
let kode = 0

try {
  if (LAGKART) {
    // Verken bygg eller nettleser — bare kartet. Feiler byggingen, er det IKKE
    // en feil: kallerne hopper da over sjekkene som krever ekte geometri, og
    // det er om kartfila finnes etterpå de leser svaret, ikke exit-koden.
    const ok = await byggEkteKart()
    console.log(ok ? '→ kartet er på plass' : '⚠ intet ekte kart — det kjøres på demo-kartet')
    process.exit(0)
  }
  if (!EGEN_URL) preview = await startPreview()
  else await ventPå(`${BASE}/`, 10_000)

  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH
      || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined),
  })
  const ctx = await browser.newContext({
    serviceWorkers: 'block',                            // se egenKontekst()
    viewport: { width: 430, height: 900 },              // mobil — appens hjemmebane
    permissions: ['geolocation', 'clipboard-read', 'clipboard-write'],
    geolocation: { latitude: 59.8412, longitude: 10.4123 },   // Vardåsen, Asker
  })
  await beroringSomPekere(ctx)
  const page = await ctx.newPage()

  const jsFeil = []
  page.on('pageerror', (e) => jsFeil.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    const t = m.text()
    konsollLinjer.push(t.slice(0, 200))
    if (m.type() !== 'error') return
    if (!STØY.test(t)) jsFeil.push(t.slice(0, 300))
  })

  await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
  await ventPåFerdigKart(page)

  if (BILDER) mkdirSync(BILDER, { recursive: true })
  const resultat = []
  // DELINGEN ER RUNDGANG (i % M), IKKE SAMMENHENGENDE BLOKKER, og det er MÅLT.
  // Tidsstemplene i CI-loggen for kjøring 34645932028 (master, varmt kart) sier
  // at de ELLEVE 3D-sjekkene — fra «3D-visningen åpner» til «nattmodus er
  // stjernekikkeren» — sto for 282 av stegets 508 sekunder, altså 56 % av
  // kjøretida på 17 % av sjekkene. Himmelvippen alene tok 71 s, stjernekikkeren
  // 48 s, Info/POI-filteret 39 s. De ligger ETTER HVERANDRE i lista, fordi den
  // vokser kronologisk med uttrekkene. Tre sammenhengende tredjedeler ville
  // derfor lagt hele 3D-blokka i ÉN jobb, og den jobben ville vært nesten like
  // treg som dagens udelte kjøring — parallelliseringen ville sett ut som den
  // virket og spart under to minutter.
  //
  // Rundgang fordeler klyngen av seg selv (fire, fire og tre av de elleve) og
  // trenger ingen vedlikeholdt vekt-tabell når det kommer en sjekk til. Prisen
  // er at NABOSKAPET brytes: sjekk 5 følger sjekk 2 i stedet for sjekk 4. Det er
  // lov fordi kontrakten allerede sier at hver sjekk skal FORLATE APPEN I
  // NØYTRAL TILSTAND — og delingen er dermed også den første håndhevingen den
  // regelen har hatt. Ryker en sjekk bare når den kjøres delt, er det sjekken
  // FØR den som ikke ryddet opp; det er en ekte feil, ikke en delings-artefakt.
  const delt = DEL ? SJEKKER.filter((_, i) => i % DEL.av === DEL.n - 1) : SJEKKER
  const mine = BARE ? delt.filter((s) => BARE.test(s.navn)) : delt
  if (DEL) console.log(`→ del ${DEL.n}/${DEL.av}: ${mine.length} av ${SJEKKER.length} sjekker`)
  if (BARE) console.log(`→ --bare=${BARE.source}: ${mine.length} av ${delt.length} sjekker`)
  // EN TOM DEL ER EN GRØNN LØGN. Hver del rapporterer for seg, så en del som
  // velger null sjekker passerer uten et ord — og en feil i regnestykket over
  // ville da tatt bort en tredjedel av dekningen uten at noe ble rødt. Det er
  // nøyaktig den stille klassen hele denne fila finnes for å lukke.
  if (!mine.length) {
    throw new Error(BARE ? `--bare=${BARE.source} valgte ingen sjekker`
      : `del ${DEL.n}/${DEL.av} valgte ingen sjekker`)
  }
  const nullstill = (navn) => medTak((async () => {
    await page.goto(`${BASE}/kart/vardasen`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
    await page.waitForFunction(() => !!document.querySelector('svg.isom-map'),
      null, { timeout: 30_000 })
  })(), 60_000, `nullstilling etter ${navn}`)
    .catch((e) => console.log(`  ⚠ ${e.message}`))

  for (const s of mine) {
    // Legger du til en NY `krever: 'ektekart'`-sjekk: sjekk at domenets filer
    // står på MAA_HA_EKTEKART i scripts/trenger-ektekart.mjs. Den lista styrer
    // om CI i det hele tatt bygger et ekte kart for en gitt PR, og står domenet
    // ikke der, hopper sjekken din stille over på nettopp de PR-ene som endrer
    // det. (Ukjente stier faller til ekte kart, så et NYTT domene er dekket
    // automatisk — det er kjente-men-ulistede stier som er fella.)
    if (s.krever === 'ektekart' && !harEkteKart) {
      resultat.push({ ...s, hoppet: true, obs: 'krever --ektekart' })
      console.log(`⊘ ${s.navn} — hoppet over (krever --ektekart)`)
      continue
    }
    try {
      // TAK PR SJEKK. En sjekk som HENGER er verre enn en som feiler: den
      // blokkerer jobben til GitHub dreper den etter timer, uten logg og uten
      // skjermbilde, og dermed hver framtidige PR. Det skjedde 2026-08-23 —
      // fire-stegs-sjekken sto fast etter «3D-visningen åpner» og jobben måtte
      // kanselleres manuelt. Årsaken er alltid den samme klassen: page.evaluate
      // har INGEN egen timeout, så er sidas hovedtråd travel (3D bygger tekstur)
      // venter den i det uendelige. Taket gjør hengingen til en lesbar feil med
      // et skjermbilde ved siden av.
      const t0 = Date.now()
      const kjør = () => medTak(s.kjør(page), s.maksMs ?? SJEKK_TAK_MS, s.navn)
      const obs = await kjør().catch(async (err) => {
        if (!(err instanceof HoydedataVakler)) throw err
        console.log(`↻ ${s.navn} — prøver én gang til: ${err.message}`)
        await nullstill(s.navn)
        return kjør()
      })
      const ms = Date.now() - t0
      resultat.push({ ...s, ok: true, obs, ms })
      console.log(`✓ ${s.navn} — ${obs} (${(ms / 1000).toFixed(1)} s)`)
    } catch (err) {
      if (err instanceof HoppetOver) {
        resultat.push({ ...s, hoppet: true, obs: err.message })
        console.log(`⊘ ${s.navn} — hoppet over: ${err.message}`)
        if (process.env.GITHUB_ACTIONS) console.log(`::warning title=røyk-sjekk hoppet over::${s.navn}: ${err.message}`)
        // Visningen uten høydedata blir ellers stående over kartet i neste sjekk.
        await page.locator('button[aria-label="Lukk 3D-visning"]').click({ timeout: 2000 }).catch(() => {})
      } else {
        resultat.push({ ...s, ok: false, obs: err.message })
        console.log(`✗ ${s.navn} — ${err.message}`)
        kode = 1
      }
    }
    // SKJERMBILDET MÅ HA SAMME TAK SOM SJEKKEN. Det sto utenfor fram til v6.0.0,
    // og det er et hull i nettopp den beskyttelsen taket over finnes for: taket
    // gjør en hengt sjekk til en lesbar feil, men `page.screenshot` mot en
    // renderer som står fast venter i det uendelige — og da henger jobben
    // likevel, nå UTEN at noe navn er skrevet, siden loggen skrives til slutt.
    // Ingen målt hendelse bak dette; det er samme klasse feil som taket over
    // ble laget for, lukket på samme sted.
    if (BILDER) {
      await medTak(
        page.screenshot({ path: `${BILDER}/${s.domene}.png` }),
        SKJERMBILDE_TAK_MS, `skjermbilde etter ${s.navn}`,
      ).catch((e) => console.log(`  ⚠ ${e.message}`))
    }

    // EN FEILET SJEKK SKAL IKKE ØDELEGGE DEN NESTE. Hver sjekk rydder etter seg
    // selv på veien ut — men en sjekk som KASTER kommer aldri dit, og etterlater
    // appen der den døde. Det skjedde 2026-08-28: fakta-sjekken feilet med
    // månegloben åpen, og nattmodus-sjekken etter den dro i kula i stedet for
    // kameraet og rapporterte «kompasset står stille». To feil i loggen, én
    // årsak — og den andre var ren støy som kostet en runde å avskrive.
    //
    // ETTER SKJERMBILDET, ikke før: bildet er bevismaterialet for feilen.
    // localStorage overlever en reload, så sjekker som lagrer et valg er urørt.
    if (!resultat[resultat.length - 1].ok && !resultat[resultat.length - 1].hoppet) {
      await nullstill(s.navn)
    }
  }

  console.log('\n── røyktest ───────────────────────────────')
  for (const r of resultat) {
    // Tida per sjekk står her fordi den er det eneste grunnlaget en framtidig
    // omfordeling av --del har: en klynge som vokser seg tung vises her først.
    const tid = r.ms ? `${(r.ms / 1000).toFixed(1).padStart(6)} s` : ' '.repeat(8)
    console.log(`${r.hoppet ? '⊘' : r.ok ? '✓' : '✗'} ${tid}  ${r.domene.padEnd(24)} ${r.navn}`)
  }
  const hoppet = resultat.filter((r) => r.hoppet)
  if (hoppet.length) {
    // Aldri stille utelatelse: en hoppet sjekk skal være synlig, ellers leses
    // «alt grønt» som «alt dekket».
    const utenKart = hoppet.filter((r) => r.obs === 'krever --ektekart').length
    if (utenKart) console.log(`⊘ ${utenKart} sjekk(er) hoppet over — kjør med --ektekart for full dekning`)
    for (const r of hoppet) if (r.obs !== 'krever --ektekart') console.log(`⊘ ${r.navn} — ${r.obs}`)
  }

  if (jsFeil.length) {
    kode = 1
    console.log(`\n✗ ${jsFeil.length} JS-feil i konsollen:`)
    for (const f of [...new Set(jsFeil)].slice(0, 10)) console.log(`   ${f}`)
  } else {
    console.log('\n✓ ingen JS-feil')
  }
} catch (err) {
  console.error(`\n✗ røyktesten falt: ${err.message}`)
  kode = 1
} finally {
  await browser?.close().catch(() => {})
  if (preview) preview.kill('SIGTERM')
}

process.exit(kode)

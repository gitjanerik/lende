import { loadMap, listMaps } from '../src/lib/mapStorage.js'
import { tileOffset, tilesAreGridCompatible } from '../src/lib/tileCache.js'
import { STROKE_DEFAULT_IDX, STROKE_STEPS } from '../src/lib/strekSkala.js'
import { erMorktTema } from '../src/lib/mapSettingsApply.js'
import isomCatalog from '../src/lib/isomCatalog.json' with { type: 'json' }
import { LAYERS, DEFAULT_VISIBLE_LAYER_KEYS } from '../src/lib/mapLayerCatalog.js'
import { tegnBrukerPrikk } from '../src/lib/brukerPrikk.js'
import { wgs84ToSvg, punktSkalaForMeta } from '../src/lib/utm.js'
import { beregnMaalestokk } from '../src/lib/maalestokk.js'
import { logPerf } from '../src/lib/perfLog.js'
import { gpsFeilTekst } from '../src/lib/gpsFeil.js'
import { unpackDem } from '../src/lib/demSampling.js'
import { fetchDEM } from '../src/lib/demFetcher.js'
import { RELIEF_STEPS, RELIEF_DEFAULT_IDX } from '../src/lib/relieffStyrke.js'
import { apneKartflate, NAER } from '../src/lib/kartflate/kartflate.js'
import { NS } from '../src/lib/kartflate/flis.js'

const NABO_RADIUS = 3
const MAKS_NABOER = 12
const SENTRERT_PX = 24
const KURS_MIN_MS = 0.7

const TEMA_NOKKEL = 'lende-beta-tema'
const APP_TEMA_NOKKEL = 'lende-map-theme'
const STREK_NOKKEL = 'lende-mapview-stroke-step'
const TEKST_NOKKEL = 'lende-mapview-label-scale'
const RELIEFF_NOKKEL = 'lende-beta-relieff'
const APP_RELIEFF = { paa: 'lende-relief-enabled', stil: 'lende-relief-mode', trinn: 'lende-mapview-relief-step' }

const NAVNETYPE = {
  stedsnavn: 'Sted', 'vann-navn': 'Vann', peak: 'Topp', 'omrade-navn': 'Område',
  'hytte-navn': 'Hytte', 'naturreservat-navn': 'Naturreservat',
}

export const INNEBYGDE = {
  vardasen: { id: 'vardasen', navn: 'Vardåsen · turkart', fil: 'vardasen.svg' },
}

const $ = (id) => document.getElementById(id)
const tall = (n) => n.toLocaleString('nb-NO')
const ms = (n) => Math.round(n)
const nesteBilde = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
const ledig = () => new Promise((ok) => (window.requestIdleCallback ?? setTimeout)(ok, { timeout: 400 }))

function les(nokkel) {
  try { return localStorage.getItem(nokkel) } catch { return null }
}

// Betaens eget valg, ellers det appen står på.
function lesRelieff() {
  let lagret = null
  try { lagret = JSON.parse(les(RELIEFF_NOKKEL) || 'null') } catch { /* ugyldig */ }
  const trinnApp = parseInt(les(APP_RELIEFF.trinn), 10)
  const trinn = lagret?.trinn ?? (trinnApp >= 0 && trinnApp < RELIEF_STEPS.length ? trinnApp : RELIEF_DEFAULT_IDX)
  const stil = lagret?.stil ?? (les(APP_RELIEFF.paa) === '0' ? 'av' : les(APP_RELIEFF.stil) === 'mjuk' ? 'mjuk' : 'vektor')
  return {
    stil: ['av', 'vektor', 'mjuk'].includes(stil) ? stil : 'vektor',
    trinn: Math.min(RELIEF_STEPS.length - 1, Math.max(1, trinn | 0)),
  }
}

const relieffValg = ({ stil, trinn }) => ({
  paa: stil !== 'av', stil: stil === 'mjuk' ? 'mjuk' : 'vektor', styrke: RELIEF_STEPS[trinn],
})

function pakkUt(dem) {
  if (!dem) return null
  try { return unpackDem(dem) } catch { return null }
}

function rektAv(u) {
  if (!u || !Number.isFinite(u.minE) || !Number.isFinite(u.maxN)) return null
  return { minE: u.minE, minN: u.minN, maxN: u.maxN, widthM: u.maxE - u.minE, heightM: u.maxN - u.minN }
}

async function hentKart(id) {
  const innebygd = INNEBYGDE[id]
  if (!innebygd) {
    const post = await loadMap(id)
    if (!post?.svg) throw new Error('Fant ikke kartet på denne enheten.')
    return post
  }
  const svar = await fetch(`${import.meta.env.BASE_URL}maps/${innebygd.fil}`)
  if (!svar.ok) throw new Error('Kunne ikke hente demokartet.')
  return { id, navn: innebygd.navn, svg: await svar.text() }
}

/**
 * Betaens side rundt kartflata (`src/lib/kartflate`): knapper, søk, posisjon,
 * linjal og nabofliser. `alt` monterer hele arket, til måling.
 */
export async function apneKart(id, { alt = false } = {}) {
  const t0 = performance.now()
  const kart = $('kart')
  const stopp = new AbortController()
  const pa = (el, type, fn, o) => el.addEventListener(type, fn, { signal: stopp.signal, ...o })
  let lukket = false

  const post = await hentKart(id)
  const tHentet = performance.now()

  const temaer = isomCatalog.themes
  const gyldig = (t) => (t && temaer[t] ? t : null)
  let tema = gyldig(les(TEMA_NOKKEL)) ?? gyldig(les(APP_TEMA_NOKKEL)) ?? 'turkart'
  let lystTema = erMorktTema(tema) ? 'turkart' : tema
  const synlige = new Set(DEFAULT_VISIBLE_LAYER_KEYS)
  const lagretStrek = parseInt(les(STREK_NOKKEL), 10)
  const lagretTekst = parseInt(les(TEKST_NOKKEL), 10)
  const relieff = lesRelieff()

  const flate = apneKartflate({
    flate: $('kartflate'), lag: $('kartlag'), svg: post.svg, id, alt, tema, synligeLag: synlige,
    strekIdx: lagretStrek >= 0 && lagretStrek < STROKE_STEPS.length ? lagretStrek : STROKE_DEFAULT_IDX,
    tekstSkala: Math.abs(lagretTekst) <= 100 ? Math.pow(2, lagretTekst / 100) : 1,
    dem: pakkUt(post.dem), relieff: relieffValg(relieff),
  })
  const harDem = !!post.dem
  post.svg = null
  post.dem = null
  const { kamera, fliser } = flate
  const sokLag = flate.overlegg('sok-lag')
  const gpsLag = flate.overlegg('gps-lag')
  let markert = null

  $('kart-tittel').textContent = post.navn || 'Kart'
  document.title = `${post.navn || 'Kart'} · Lende beta`

  function skrivMaaler() {
    const { montert, totalt } = flate.tilstand
    $('maaler').textContent = `DOM ${tall(montert)} / ${tall(totalt)}` + (fliser.length > 1 ? ` · ${fliser.length} fliser` : '')
  }

  function skrivNal() {
    const nal = $('kn-nord')
    const vridd = kamera.r - kamera.nord
    nal.hidden = Math.abs(vridd) <= 0.005
    nal.firstElementChild.style.transform = `rotate(${vridd.toFixed(4)}rad)`
  }

  // ---------- Linjal, tema og lag ----------

  const prosj = flate.meta.utmBbox
    ? { ...flate.meta.utmBbox, widthM: flate.breddeM, heightM: flate.hoydeM }
    : null
  const punktSkala = prosj ? punktSkalaForMeta(prosj) : 1

  function skrivLinjal() {
    const m = beregnMaalestokk({
      w: kamera.W, h: kamera.H, widthM: flate.breddeM, heightM: flate.hoydeM, scale: kamera.s, punktSkala,
    })
    const linjal = $('linjal')
    linjal.style.setProperty('--linjal-px', `${m.px.toFixed(1)}px`)
    linjal.lastElementChild.textContent = m.label
  }

  function visTema(ny) {
    tema = ny
    const mork = erMorktTema(ny)
    if (!mork) lystTema = ny
    kart.style.setProperty('--linjal-blekk', mork ? '#f4f4ee' : '#14161a')
    kart.style.setProperty('--linjal-glorie', mork ? '#000' : '#fff')
    $('kn-tema').setAttribute('aria-label', mork ? 'Bytt til lyst kart' : 'Bytt til mørkt kart')
    $('tema-ikon').setAttribute('d', mork
      ? 'M12 4V2M12 22v-2M4 12H2M22 12h-2M6.3 6.3L4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'
      : 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z')
    $('tema-valg').value = ny
  }

  function settTema(ny) {
    flate.settTema(ny)
    visTema(ny)
    try { localStorage.setItem(TEMA_NOKKEL, ny) } catch { /* privat modus */ }
  }

  function settRelieff(nytt) {
    Object.assign(relieff, nytt)
    flate.settRelieff(relieffValg(relieff))
    $('relieff-styrke').disabled = relieff.stil === 'av'
    try { localStorage.setItem(RELIEFF_NOKKEL, JSON.stringify(relieff)) } catch { /* privat modus */ }
  }

  // Demokartet har ikke høydemodellen lagret. Den hentes fra Kartverket når
  // relieffet først trengs, som i appen.
  let demBedt = harDem
  async function hentDem() {
    const u = flate.meta.utmBbox
    if (demBedt || relieff.stil === 'av' || !u) return
    demBedt = true
    try {
      const dem = await fetchDEM({ minE: u.minE, maxE: u.maxE, minN: u.minN, maxN: u.maxN }, { resolutionM: 10, signal: stopp.signal })
      if (!lukket && dem && !dem.source?.startsWith('synthetic')) flate.settDem(id, dem)
    } catch { /* uten nett tegnes kartet uten relieff */ }
  }

  function fyllLagvalg() {
    const finnes = flate.lagIArket()
    $('lagvalg').replaceChildren(...LAYERS.filter((l) => finnes.has(l.key)).map((l) => {
      const etikett = document.createElement('label')
      const boks = document.createElement('input')
      boks.type = 'checkbox'
      boks.value = l.key
      boks.checked = synlige.has(l.key)
      etikett.append(boks, l.label)
      return etikett
    }))
  }

  // ---------- Søk ----------

  let sokIndeks = null

  function byggSokIndeks() {
    const ut = []
    const sett = new Map()
    for (const b of flate.navn()) {
      const lav = b.navn.tekst.toLocaleLowerCase('nb')
      const nokkel = `${lav}|${Math.round(b.navn.x / 400)}|${Math.round(b.navn.y / 400)}`
      const fra = sett.get(nokkel)
      if (fra && fra.blad.navn.score >= b.navn.score) continue
      const rad = { lav, blad: b }
      if (fra) ut[ut.indexOf(fra)] = rad
      else ut.push(rad)
      sett.set(nokkel, rad)
    }
    return ut
  }

  function sok(q) {
    sokIndeks ??= byggSokIndeks()
    const lav = q.trim().toLocaleLowerCase('nb')
    if (lav.length < 2) return null
    const treff = []
    for (const rad of sokIndeks) {
      const i = rad.lav.indexOf(lav)
      if (i < 0) continue
      const rang = i === 0 ? 0 : /\s|-/.test(rad.lav[i - 1]) ? 1 : 2
      treff.push({ rad, rang })
    }
    treff.sort((a, b) => a.rang - b.rang || b.rad.blad.navn.score - a.rad.blad.navn.score ||
      a.rad.lav.localeCompare(b.rad.lav, 'nb'))
    return treff.slice(0, 12).map((t) => t.rad.blad)
  }

  function visTreff(blader) {
    const liste = $('sok-treff')
    if (!blader) { liste.hidden = true; liste.replaceChildren(); return }
    if (!blader.length) {
      const tom = document.createElement('li')
      tom.className = 'sok__ingen'
      tom.textContent = 'Ingen navn i kartet passer.'
      liste.replaceChildren(tom)
    } else {
      liste.replaceChildren(...blader.map((b) => {
        const li = document.createElement('li')
        const knapp = document.createElement('button')
        knapp.type = 'button'
        const navn = document.createElement('span')
        navn.textContent = b.navn.tekst
        const type = document.createElement('small')
        type.textContent = NAVNETYPE[b.navn.etikett] ?? ''
        knapp.append(navn, type)
        knapp.addEventListener('click', () => gaTil(b))
        li.append(knapp)
        return li
      }))
    }
    liste.hidden = false
  }

  function tegnMarkering() {
    sokLag.replaceChildren()
    if (!markert) return
    const ring = document.createElementNS(NS, 'circle')
    ring.setAttribute('class', 'sok-ring')
    ring.setAttribute('cx', markert.navn.x)
    ring.setAttribute('cy', markert.navn.y)
    ring.setAttribute('r', 26 / kamera.pxPerM)
    ring.setAttribute('stroke-width', 3 / kamera.pxPerM)
    sokLag.append(ring)
  }

  function gaTil(b) {
    markert = b
    flate.marker(b)
    visTreff(null)
    $('sok-felt').value = b.navn.tekst
    $('sok-felt').blur()
    tegnMarkering()
    kamera.flyTil(b.navn.x, b.navn.y, kamera.fit * NAER * 1.2)
    beskjed(`Viser ${b.navn.tekst}`)
  }

  // ---------- Posisjon ----------

  const gps = { id: null, pos: null, pulsFra: 0, venterSentrering: false }

  function tegnGps() {
    if (!gps.pos) return gpsLag.replaceChildren()
    const alder = performance.now() - gps.pulsFra
    tegnBrukerPrikk(gpsLag, {
      x: gps.pos.x, y: gps.pos.y, accuracyM: gps.pos.noyaktighet,
      pxToUserUnits: (px) => px / kamera.pxPerM,
      kursDeg: gps.pos.kurs, pulsAlderMs: gps.pulsFra ? alder : null,
    })
  }

  function innenforArket(p) {
    const [x0, y0, x1, y1] = kamera.grenser
    return p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1
  }

  function sentrerPaGps() {
    if (!innenforArket(gps.pos)) return beskjed('Du står utenfor kartet.')
    gps.pulsFra = performance.now()
    kamera.flyTil(gps.pos.x, gps.pos.y)
    tegnGps()
  }

  function stoppGps() {
    if (gps.id != null) navigator.geolocation.clearWatch(gps.id)
    gps.id = gps.pos = null
    gpsLag.replaceChildren()
    $('kn-gps').setAttribute('aria-pressed', 'false')
  }

  function gpsKnapp() {
    if (!prosj || !navigator.geolocation) return beskjed('Posisjon er ikke tilgjengelig for dette kartet.')
    if (gps.id == null) {
      gps.venterSentrering = true
      $('kn-gps').setAttribute('aria-pressed', 'true')
      gps.id = navigator.geolocation.watchPosition((p) => {
        const { x, y } = wgs84ToSvg(p.coords.latitude, p.coords.longitude, prosj)
        const iFart = p.coords.speed >= KURS_MIN_MS && Number.isFinite(p.coords.heading)
        gps.pos = { x, y, noyaktighet: p.coords.accuracy, kurs: iFart ? p.coords.heading : null }
        if (gps.venterSentrering) { gps.venterSentrering = false; sentrerPaGps() } else tegnGps()
      }, (feil) => {
        beskjed(gpsFeilTekst(feil.code))
        stoppGps()
      }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 })
      return
    }
    if (!gps.pos) return
    const [sx, sy] = kamera.tilSkjerm(gps.pos.x, gps.pos.y)
    if (Math.hypot(sx - kamera.W / 2, sy - kamera.H / 2) <= SENTRERT_PX || !innenforArket(gps.pos)) stoppGps()
    else sentrerPaGps()
  }

  // ---------- Beskjeder ----------

  let beskjedTimer = 0
  function beskjed(tekst) {
    const el = $('beskjed')
    el.textContent = tekst
    el.classList.add('er-vist')
    clearTimeout(beskjedTimer)
    beskjedTimer = setTimeout(() => el.classList.remove('er-vist'), 4000)
  }

  // ---------- Kobling ----------

  flate.pa('montert', skrivMaaler)
  flate.pa('endring', skrivNal)
  flate.pa('ro', () => {
    skrivLinjal()
    tegnMarkering()
    tegnGps()
  })
  flate.pa('trykk', () => {
    if (!markert) return
    markert = null
    tegnMarkering()
    flate.marker(null)
  })

  pa($('kn-inn'), 'click', () => kamera.zoomSteg(1.6))
  pa($('kn-ut'), 'click', () => kamera.zoomSteg(1 / 1.6))
  pa($('kn-nord'), 'click', () => kamera.roterTil(kamera.nord))
  pa($('kn-gps'), 'click', gpsKnapp)
  pa($('kn-tema'), 'click', () => settTema(erMorktTema(tema) ? lystTema : 'dark'))
  pa($('kn-lag'), 'click', () => { fyllLagvalg(); $('lag-ark').showModal() })
  pa($('lag-ark'), 'click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close() })
  pa($('lagvalg'), 'change', (e) => {
    if (e.target.checked) synlige.add(e.target.value)
    else synlige.delete(e.target.value)
    flate.settLag(synlige)
  })
  pa($('tema-valg'), 'change', (e) => settTema(e.target.value))
  pa($('relieff-valg'), 'change', (e) => { settRelieff({ stil: e.target.value }); hentDem() })
  pa($('relieff-styrke'), 'change', (e) => settRelieff({ trinn: Number(e.target.value) }))
  pa($('sok-felt'), 'input', (e) => visTreff(sok(e.target.value)))
  pa($('sok-felt'), 'focus', (e) => visTreff(sok(e.target.value)))
  pa($('sok'), 'submit', (e) => {
    e.preventDefault()
    const forste = sok($('sok-felt').value)?.[0]
    if (forste) gaTil(forste)
  })
  pa($('sok'), 'keydown', (e) => {
    if (e.key === 'Escape') { visTreff(null); $('sok-felt').blur() }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const knapper = [...$('sok-treff').querySelectorAll('button')]
    if (!knapper.length) return
    e.preventDefault()
    const i = knapper.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)
    if (i < 0) $('sok-felt').focus()
    else knapper[Math.min(i, knapper.length - 1)].focus()
  })
  pa($('sok'), 'focusout', (e) => { if (!$('sok').contains(e.relatedTarget)) visTreff(null) })

  $('tema-valg').replaceChildren(...Object.entries(temaer).map(([nokkel, t]) => {
    const valg = document.createElement('option')
    valg.value = nokkel
    valg.textContent = t.label ?? nokkel
    return valg
  }))

  // ---------- Første bilde ----------

  visTema(tema)
  $('relieff-valg').value = relieff.stil
  $('relieff-styrke').value = String(relieff.trinn)
  $('relieff-styrke').max = String(RELIEF_STEPS.length - 1)
  $('relieff-styrke').disabled = relieff.stil === 'av'
  skrivMaaler()
  skrivLinjal()
  $('laster').hidden = true
  await nesteBilde()
  const tBilde = performance.now()
  const { indeksert, montert } = flate.tider
  const apnet = {
    totalMs: ms(tBilde - t0), hentMs: ms(tHentet - t0), parseMs: ms(indeksert - tHentet),
    monterMs: ms(montert - indeksert), bildeMs: ms(tBilde - montert),
    montert: flate.tilstand.montert, totalt: flate.tilstand.totalt,
  }
  logPerf(`[perf] beta åpne ${id}${alt ? ' (alt montert)' : ''}: ${apnet.totalMs} ms ` +
    `(hent ${apnet.hentMs} · parse+indeks ${apnet.parseMs} · montering ${apnet.monterMs} · første bilde ${apnet.bildeMs}) ` +
    `· DOM ${apnet.montert}/${apnet.totalt}`)

  // ---------- Etter første bilde: marg og nabofliser ----------

  const roVent = async () => { while (kamera.iGest && !lukket) await new Promise((ok) => setTimeout(ok, 120)) }

  async function lastNaboer() {
    const aktiv = rektAv(flate.meta.utmBbox)
    if (!aktiv) return
    const celler = new Map()
    for (const m of await listMaps()) {
      const r = rektAv(m.utmBbox)
      if (m.id === id || !r || !tilesAreGridCompatible(aktiv, r)) continue
      const kol = Math.round((r.minE - aktiv.minE) / aktiv.widthM)
      const rad = Math.round((r.minN - aktiv.minN) / aktiv.heightM)
      const avstand = Math.max(Math.abs(kol), Math.abs(rad))
      if (!avstand || avstand > NABO_RADIUS) continue
      const fra = celler.get(`${kol},${rad}`)
      if (!fra || (m.opprettet ?? 0) > (fra.m.opprettet ?? 0)) celler.set(`${kol},${rad}`, { m, r, avstand: Math.hypot(kol, rad) })
    }
    const ko = [...celler.values()].sort((a, b) => a.avstand - b.avstand).slice(0, MAKS_NABOER)
    for (const { m, r } of ko) {
      await roVent()
      await ledig()
      if (lukket) return
      try {
        const nabo = await loadMap(m.id)
        if (lukket || !nabo?.svg) continue
        const { dx, dy } = tileOffset(aktiv, r)
        const t = performance.now()
        flate.leggTilFlis(nabo.svg, { id: m.id, dx, dy, dem: pakkUt(nabo.dem) })
        sokIndeks = null
        logPerf(`[perf] beta naboflis ${m.id}: ${ms(performance.now() - t)} ms`)
      } catch (feil) {
        console.warn('Naboflis hoppet over', m.id, feil)
      }
    }
  }

  const naboer = (async () => {
    await ledig()
    if (lukket) return
    if (!kamera.iGest) flate.oppdater()
    hentDem()
    await lastNaboer()
  })()

  window.__beta = { flate, ark: flate.ark, kamera, fliser, apnet, alt, naboer, get sist() { return flate.tilstand } }

  return {
    lukk() {
      lukket = true
      stopp.abort()
      stoppGps()
      clearTimeout(beskjedTimer)
      $('lag-ark').close()
      visTreff(null)
      $('sok-felt').value = ''
      $('kn-nord').hidden = true
      flate.lukk()
      delete window.__beta
    },
  }
}

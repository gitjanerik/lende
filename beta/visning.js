import { VirtuellArk, TRINN } from '../src/lib/virtuellArk.js'
import { loadMap, listMaps } from '../src/lib/mapStorage.js'
import { tileOffset, tilesAreGridCompatible } from '../src/lib/tileCache.js'
import { declutter, makeMinZoomOf } from '../src/lib/labelDeclutter.js'
import { strekSkala, STROKE_DEFAULT_IDX, STROKE_STEPS } from '../src/lib/strekSkala.js'
import { strekZoomKomp, tekstZoomKomp, TEKST_GLORIE_PX } from '../src/lib/zoomKomp.js'
import { themeVarEntries, allThemeVarNames, erMorktTema } from '../src/lib/mapSettingsApply.js'
import isomCatalog from '../src/lib/isomCatalog.json' with { type: 'json' }
import { LAYERS, DEFAULT_VISIBLE_LAYER_KEYS, ALL_LAYER_KEYS } from '../src/lib/mapLayerCatalog.js'
import { tegnBrukerPrikk } from '../src/lib/brukerPrikk.js'
import { wgs84ToSvg, punktSkalaForMeta } from '../src/lib/utm.js'
import { beregnMaalestokk } from '../src/lib/maalestokk.js'
import { logPerf } from '../src/lib/perfLog.js'
import { gpsFeilTekst } from '../src/lib/gpsFeil.js'
import { Kamera } from './kamera.js'
import { byggFlis, StilSamler, NS } from './flis.js'

const MELLOM = 1.3
const NAER = 2.5
const NAVNE_BUDSJETT = [60, 130, 250]
// Det som står montert rundt utsnittet, som andel av utsnittets egen størrelse.
// Avstanden mellom de to er hysteresen: et blad må forbi UT før det tas ut.
const INN_MARG = 0.3
const UT_MARG = 0.6
const NABO_RADIUS = 3
const MAKS_NABOER = 12
const SENTRERT_PX = 24
// Blader per bilde utenfor skjermen når kartet er i RO. Under en gest monteres
// alt i ett: hvert bilde med en endring koster en maling over alt som står
// montert, så få store porsjoner er billigere enn mange små.
const MAKS_INN = 600
// Navnene motroteres for hvert bilde under en vri. Selve skrivingen er billig;
// det som koster er layout og maling etterpå, så budsjettet måles på tida
// MELLOM bildene. Sprekker det tre ganger på rad, følger navnene arket til
// gesten er over — som appens `mykRotasjon`.
const OPP_BUDSJETT_MS = 40
const KURS_MIN_MS = 0.7
const MM = 96 / 25.4
const HELE = [-Infinity, -Infinity, Infinity, Infinity]

const TEMA_NOKKEL = 'lende-beta-tema'
const APP_TEMA_NOKKEL = 'lende-map-theme'
const STREK_NOKKEL = 'lende-mapview-stroke-step'
const TEKST_NOKKEL = 'lende-mapview-label-scale'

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
const lengde = (v) => (v ? parseFloat(v) * (v.endsWith('mm') ? MM : 1) || 0 : 0)
const nesteBilde = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
const ledig = () => new Promise((ok) => (window.requestIdleCallback ?? setTimeout)(ok, { timeout: 400 }))

function les(nokkel) {
  try { return localStorage.getItem(nokkel) } catch { return null }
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
 * Åpner et kart i den virtualiserte visningen.
 * `alt` monterer hele arket — samme tegning uten virtualisering, til måling.
 */
export async function apneKart(id, { alt = false } = {}) {
  const t0 = performance.now()
  const kart = $('kart'), flate = $('kartflate'), lag = $('kartlag')
  const stopp = new AbortController()
  const pa = (el, type, fn, o) => el.addEventListener(type, fn, { signal: stopp.signal, ...o })
  let lukket = false

  const post = await hentKart(id)
  const tHentet = performance.now()
  const prim = byggFlis(post.svg, { id })
  post.svg = null
  const tIndeksert = performance.now()

  $('kart-tittel').textContent = post.navn || 'Kart'
  document.title = `${post.navn || 'Kart'} · Lende beta`

  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('class', 'ark')
  svg.setAttribute('viewBox', `0 0 ${prim.breddeM} ${prim.hoydeM}`)
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  svg.setAttribute('aria-hidden', 'true')
  const stil = new StilSamler(svg)
  const brukerLag = document.createElementNS(NS, 'g')
  brukerLag.setAttribute('id', 'user-layer')
  const sokLag = document.createElementNS(NS, 'g')
  const gpsLag = document.createElementNS(NS, 'g')
  gpsLag.setAttribute('id', 'gps-lag')
  brukerLag.append(sokLag, gpsLag)
  svg.append(brukerLag)

  const ark = new VirtuellArk()
  const fliser = []
  let trinn = TRINN.fjern

  function settTrinnKlasser(flis) {
    flis.rot.classList.toggle('zoomed-in', trinn >= TRINN.mellom)
    flis.rot.classList.toggle('zoom-near', trinn === TRINN.naer)
  }

  function leggTilFlis(flis) {
    stil.taInn(flis)
    settTrinnKlasser(flis)
    svg.insertBefore(flis.rot, brukerLag)
    ark.leggTil(flis)
    fliser.push(flis)
  }

  leggTilFlis(prim)
  lag.replaceChildren(svg)
  const kamera = new Kamera(flate, lag, { breddeM: prim.breddeM, hoydeM: prim.hoydeM })

  // ---------- Zoom-trinn, strek og skrift ----------

  const lagretStrek = parseInt(les(STREK_NOKKEL), 10)
  const strekIdx = lagretStrek >= 0 && lagretStrek < STROKE_STEPS.length ? lagretStrek : STROKE_DEFAULT_IDX
  const lagretTekst = parseInt(les(TEKST_NOKKEL), 10)
  const tekstBruker = Math.abs(lagretTekst) <= 100 ? Math.pow(2, lagretTekst / 100) : 1
  let tekstFaktor = tekstBruker
  const skrevet = new Map()

  function settVar(navn, verdi) {
    if (skrevet.get(navn) === verdi) return
    skrevet.set(navn, verdi)
    if (verdi == null) svg.style.removeProperty(navn)
    else svg.style.setProperty(navn, verdi)
  }

  const trinnAv = (s) => (s >= NAER ? TRINN.naer : s >= MELLOM ? TRINN.mellom : TRINN.fjern)

  function skrivTrinn() {
    const ny = trinnAv(kamera.s)
    if (ny !== trinn) {
      trinn = ny
      fliser.forEach(settTrinnKlasser)
    }
    const k = kamera.pxPerM
    settVar('--stroke-scale', (strekSkala(strekIdx, prim.breddeM) * strekZoomKomp(k)).toFixed(4))
    const tk = tekstZoomKomp(k, prim.breddeM)
    tekstFaktor = tekstBruker * tk
    settVar('--label-scale', tekstFaktor.toFixed(4))
    svg.classList.toggle('navn-komp', tk < 1)
    settVar('--navn-glorie', tk < 1 ? `${(TEKST_GLORIE_PX / k).toFixed(3)}px` : null)
  }

  // ---------- Navn ----------

  const minZoomOf = makeMinZoomOf(NAER)
  let vist = new Set()
  let vistIder = new Set()
  let navnS = 0
  let markert = null

  function velgNavn(kandidater) {
    const k = kamera.pxPerM
    const liste = []
    for (const b of kandidater) {
      const n = b.navn
      n.venstre ??= n.iGruppe || n.tekstEl.getAttribute('text-anchor') === 'start'
      const h = n.hoydeM * tekstFaktor * k
      const halfW = Math.max(8, n.tekst.length * h * (n.etikett === 'omrade-navn' ? 0.42 : 0.29))
      const [sx, sy] = kamera.tilSkjerm(n.x, n.y)
      liste.push({
        id: n.id, blad: b, score: n.score, group: n.gruppe, forced: b === markert,
        sx: n.venstre ? sx + halfW : sx, sy, halfW, halfH: h * 0.62,
      })
    }
    vistIder = declutter(liste, {
      scale: kamera.s, minZoomOf, prevShown: vistIder, maxVisible: NAVNE_BUDSJETT[trinn] * 2,
    })
    vist = new Set()
    for (const c of liste) if (vistIder.has(c.id)) vist.add(c.blad)
    navnS = kamera.s
    return vist
  }

  // ---------- Montering ----------

  let indre = null
  let sist = { montert: 0, totalt: 0 }
  let sisteValg = null
  let restBedt = 0

  function margBoks(marg) {
    const [x0, y0, x1, y1] = kamera.utsnitt()
    const mx = (x1 - x0) * marg, my = (y1 - y0) * marg
    return [x0 - mx, y0 - my, x1 + mx, y1 + my]
  }

  // Den akse-rette boksen rundt et vridd utsnitt er opptil 2,3 ganger skjermen.
  // Bladets boks legges i skjermrommet og prøves mot skjermen pluss marg.
  function iVriddUtsnitt(marg) {
    const c = Math.cos(kamera.r), s = Math.sin(kamera.r), k = kamera.pxPerM
    const hw = kamera.W * (0.5 + marg), hh = kamera.H * (0.5 + marg)
    const { cx, cy } = kamera
    return (b) => {
      const mx = (b.minX + b.maxX) / 2 - cx, my = (b.minY + b.maxY) / 2 - cy
      const bw = (b.maxX - b.minX) / 2, bh = (b.maxY - b.minY) / 2
      const ac = Math.abs(c), as = Math.abs(s)
      return Math.abs(mx * c - my * s) * k <= hw + (bw * ac + bh * as) * k &&
        Math.abs(mx * s + my * c) * k <= hh + (bw * as + bh * ac) * k
    }
  }

  function oppdater({ ro, marg = INN_MARG }) {
    indre = alt ? HELE : margBoks(marg)
    // Under en knipe-zoom står navnevalget stille: boksene endrer størrelse for
    // hvert bilde, og et nytt valg per bilde ville fått navnene til å blinke.
    const zoomer = !ro && Math.abs(kamera.s / navnS - 1) > 0.02
    sisteValg = {
      indre,
      ytre: alt ? HELE : margBoks(Math.max(UT_MARG, marg)),
      navnBoks: margBoks(marg),
      trinn: ro ? trinn : Math.min(trinn, trinnAv(kamera.s)),
      maksInn: alt || !ro ? Infinity : MAKS_INN,
      innenfor: alt || Math.abs(kamera.r) < 0.02 ? null : iVriddUtsnitt(marg),
    }
    kjor(zoomer ? () => vist : velgNavn)
  }

  function kjor(velger) {
    const { nye, ...resultat } = ark.oppdater({ ...sisteValg, kjerne: kamera.utsnitt(), velgNavn: velger })
    sist = resultat
    tattInn(nye)
    $('maaler').textContent =
      `DOM ${tall(sist.montert)} / ${tall(sist.totalt)}` + (fliser.length > 1 ? ` · ${fliser.length} fliser` : '')
    cancelAnimationFrame(restBedt)
    if (sist.rest) restBedt = requestAnimationFrame(() => kjor(() => vist))
  }

  // ---------- Rotasjon: navn og symboler står opp ----------

  const oppreiste = new Set()
  let harRotert = false
  let reistGrader = 0
  let oppLive = true
  let oppSprekk = 0
  let oppSist = 0

  const grader = () => Math.round((kamera.r * 180) / Math.PI * 10) / 10

  function skiltGrader(bakt, g) {
    const eff = ((bakt + g) % 360 + 540) % 360 - 180
    return eff > 90 || eff <= -90 ? bakt + 180 : bakt
  }

  function oppreistAv(b) {
    if (b.opp !== undefined) return b.opp
    const ut = []
    const tekst = (t) => {
      if (t.getAttribute('data-label') === 'veinummer') return
      ut.push({ el: t, type: 'tekst', x: lengde(t.getAttribute('x')), y: lengde(t.getAttribute('y')) })
    }
    if (b.el.localName === 'text') tekst(b.el)
    else if (b.el.localName === 'g') {
      const tr = b.el.getAttribute('transform') ?? ''
      const flytt = /translate\([^)]+\)/.exec(tr)?.[0] ?? ''
      if (b.beholder.lag === 'veinummer') {
        const bakt = Number(/rotate\((-?[\d.]+)/.exec(tr)?.[1] ?? 0)
        ut.push({ el: b.el, type: 'skilt', flytt, bakt })
        // Appen snur et skilt som er bakt opp ned, også på et kart som står mot nord.
        b.oppVedNord = skiltGrader(bakt, 0) !== bakt
      } else if (b.el.getAttribute('data-upright') === '1') {
        ut.push({ el: b.el, type: 'gruppe', flytt })
      } else {
        for (const t of b.el.querySelectorAll('text')) tekst(t)
      }
    }
    return (b.opp = ut.length ? ut : null)
  }

  function reisBlad(b, g) {
    for (const o of b.opp) {
      if (o.type === 'tekst') o.el.setAttribute('transform', `rotate(${-g} ${o.x} ${o.y})`)
      else if (o.type === 'gruppe') o.el.setAttribute('transform', `${o.flytt} rotate(${-g})`)
      else o.el.setAttribute('transform', `${o.flytt} rotate(${skiltGrader(o.bakt, g)})`)
    }
    b.oppGrader = g
  }

  function tattInn(nye) {
    const g = harRotert ? reistGrader : 0
    for (const b of nye) {
      if (!oppreistAv(b)) continue
      oppreiste.add(b)
      if (b.oppGrader === undefined ? g !== 0 || b.oppVedNord : b.oppGrader !== g) reisBlad(b, g)
    }
  }

  // Under en gest reises bare det som står i bildet; resten tas når kartet er i ro.
  function reisOpp(utsnitt = null) {
    const g = grader()
    for (const b of oppreiste) {
      if (!b.montert) { oppreiste.delete(b); continue }
      if (b.oppGrader === g || (b.oppGrader === undefined && g === 0 && !b.oppVedNord)) continue
      if (utsnitt && (b.maxX < utsnitt[0] || b.minX > utsnitt[2] || b.maxY < utsnitt[1] || b.minY > utsnitt[3])) continue
      reisBlad(b, g)
    }
    reistGrader = g
  }

  function folgRotasjon() {
    const nal = $('kn-nord')
    const vridd = Math.abs(kamera.r) > 0.005
    if (vridd) harRotert = true
    nal.hidden = !vridd
    nal.firstElementChild.style.transform = `rotate(${kamera.r.toFixed(4)}rad)`
    if (!harRotert || !oppLive || Math.abs(grader() - reistGrader) < 0.5) return
    const na = performance.now()
    const siden = na - oppSist
    oppSist = na
    reisOpp(kamera.utsnitt())
    if (siden < 250) oppSprekk = siden > OPP_BUDSJETT_MS ? oppSprekk + 1 : 0
    if (oppSprekk >= 3) {
      oppLive = false
      logPerf('[perf] beta: navnene følger arket til gesten er over (motrotasjonen sprakk bildebudsjettet)')
    }
  }

  // ---------- Linjal, tema og lag ----------

  const prosj = prim.meta.utmBbox
    ? { ...prim.meta.utmBbox, widthM: prim.breddeM, heightM: prim.hoydeM }
    : null
  const punktSkala = prosj ? punktSkalaForMeta(prosj) : 1

  function skrivLinjal() {
    const m = beregnMaalestokk({
      w: kamera.W, h: kamera.H, widthM: prim.breddeM, heightM: prim.hoydeM, scale: kamera.s, punktSkala,
    })
    const linjal = $('linjal')
    linjal.style.setProperty('--linjal-px', `${m.px.toFixed(1)}px`)
    linjal.lastElementChild.textContent = m.label
  }

  const temaer = isomCatalog.themes
  const gyldig = (t) => (t && temaer[t] ? t : null)
  let tema = gyldig(les(TEMA_NOKKEL)) ?? gyldig(les(APP_TEMA_NOKKEL)) ?? 'turkart'
  let lystTema = erMorktTema(tema) ? 'turkart' : tema

  function settTema(ny, { lagre = true } = {}) {
    tema = ny
    for (const navn of allThemeVarNames()) lag.style.removeProperty(navn)
    for (const [navn, verdi] of themeVarEntries(ny)) lag.style.setProperty(navn, verdi)
    flate.style.background = temaer[ny].background ?? isomCatalog.background?.color ?? '#fefae0'
    const mork = erMorktTema(ny)
    if (!mork) lystTema = ny
    kart.style.setProperty('--linjal-blekk', mork ? '#f4f4ee' : '#14161a')
    kart.style.setProperty('--linjal-glorie', mork ? '#000' : '#fff')
    $('kn-tema').setAttribute('aria-label', mork ? 'Bytt til lyst kart' : 'Bytt til mørkt kart')
    $('tema-ikon').setAttribute('d', mork
      ? 'M12 4V2M12 22v-2M4 12H2M22 12h-2M6.3 6.3L4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'
      : 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z')
    $('tema-valg').value = ny
    if (lagre) try { localStorage.setItem(TEMA_NOKKEL, ny) } catch { /* privat modus */ }
  }

  const synlige = new Set(DEFAULT_VISIBLE_LAYER_KEYS)

  function fyllLagvalg() {
    const finnes = new Set(['navn'])
    for (const f of fliser) for (const b of f.beholdere) if (b.egetLag) finnes.add(b.egetLag)
    const rutenett = $('lagvalg')
    rutenett.replaceChildren(...LAYERS.filter((l) => finnes.has(l.key)).map((l) => {
      const etikett = document.createElement('label')
      const boks = document.createElement('input')
      boks.type = 'checkbox'
      boks.value = l.key
      boks.checked = synlige.has(l.key)
      etikett.append(boks, l.label)
      return etikett
    }))
  }

  function brukLag() {
    ark.settLag(synlige, ALL_LAYER_KEYS)
  }

  // ---------- Søk ----------

  let sokIndeks = null

  function byggSokIndeks() {
    const ut = []
    const sett = new Map()
    for (const f of fliser) {
      for (const b of f.blader) {
        if (!b.navn) continue
        const lav = b.navn.tekst.toLocaleLowerCase('nb')
        const nokkel = `${lav}|${Math.round(b.navn.x / 400)}|${Math.round(b.navn.y / 400)}`
        const fra = sett.get(nokkel)
        if (fra && fra.blad.navn.score >= b.navn.score) continue
        const rad = { lav, blad: b }
        if (fra) ut[ut.indexOf(fra)] = rad
        else ut.push(rad)
        sett.set(nokkel, rad)
      }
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

  kamera.paEndring = () => {
    folgRotasjon()
    if (alt || !indre) return
    const u = kamera.utsnitt()
    if (u[0] < indre[0] || u[1] < indre[1] || u[2] > indre[2] || u[3] > indre[3]) oppdater({ ro: false })
  }
  kamera.paAnker = () => { if (!alt) oppdater({ ro: false }) }
  kamera.paRo = () => {
    skrivTrinn()
    oppdater({ ro: true })
    oppLive = true
    oppSprekk = 0
    if (harRotert) reisOpp()
    skrivLinjal()
    tegnMarkering()
    tegnGps()
  }
  kamera.paTrykk = () => {
    if (!markert) return
    markert = null
    tegnMarkering()
    oppdater({ ro: true })
  }

  pa($('kn-inn'), 'click', () => kamera.zoomSteg(1.6))
  pa($('kn-ut'), 'click', () => kamera.zoomSteg(1 / 1.6))
  pa($('kn-nord'), 'click', () => kamera.roterTil(0))
  pa($('kn-gps'), 'click', gpsKnapp)
  pa($('kn-tema'), 'click', () => settTema(erMorktTema(tema) ? lystTema : 'dark'))
  pa($('kn-lag'), 'click', () => { fyllLagvalg(); $('lag-ark').showModal() })
  pa($('lag-ark'), 'click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close() })
  pa($('lagvalg'), 'change', (e) => {
    if (e.target.checked) synlige.add(e.target.value)
    else synlige.delete(e.target.value)
    brukLag()
    oppdater({ ro: true })
  })
  pa($('tema-valg'), 'change', (e) => settTema(e.target.value))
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

  settTema(tema, { lagre: false })
  skrivTrinn()
  brukLag()
  skrivLinjal()
  oppdater({ ro: true, marg: 0 })
  const tMontert = performance.now()
  $('laster').hidden = true
  await nesteBilde()
  const tBilde = performance.now()
  const apnet = {
    totalMs: ms(tBilde - t0), hentMs: ms(tHentet - t0), parseMs: ms(tIndeksert - tHentet),
    monterMs: ms(tMontert - tIndeksert), bildeMs: ms(tBilde - tMontert),
    montert: sist.montert, totalt: sist.totalt,
  }
  logPerf(`[perf] beta åpne ${id}${alt ? ' (alt montert)' : ''}: ${apnet.totalMs} ms ` +
    `(hent ${apnet.hentMs} · parse+indeks ${apnet.parseMs} · montering ${apnet.monterMs} · første bilde ${apnet.bildeMs}) ` +
    `· DOM ${apnet.montert}/${apnet.totalt}`)

  // ---------- Etter første bilde: marg og nabofliser ----------

  const roVent = async () => { while (kamera.iGest && !lukket) await new Promise((ok) => setTimeout(ok, 120)) }

  async function lastNaboer() {
    const aktiv = rektAv(prim.meta.utmBbox)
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
        leggTilFlis(byggFlis(nabo.svg, { id: m.id, dx, dy }))
        sokIndeks = null
        brukLag()
        kamera.settGrenser(fliser.reduce((g, f) => [
          Math.min(g[0], f.boks[0]), Math.min(g[1], f.boks[1]), Math.max(g[2], f.boks[2]), Math.max(g[3], f.boks[3]),
        ], [Infinity, Infinity, -Infinity, -Infinity]))
        oppdater({ ro: true })
        logPerf(`[perf] beta naboflis ${m.id}: ${ms(performance.now() - t)} ms`)
      } catch (feil) {
        console.warn('Naboflis hoppet over', m.id, feil)
      }
    }
  }

  const naboer = (async () => {
    await ledig()
    if (lukket) return
    if (!kamera.iGest) oppdater({ ro: true })
    await lastNaboer()
  })()

  window.__beta = { ark, kamera, fliser, apnet, alt, naboer, get sist() { return sist } }

  return {
    lukk() {
      lukket = true
      cancelAnimationFrame(restBedt)
      stopp.abort()
      kamera.avslutt()
      stoppGps()
      clearTimeout(beskjedTimer)
      $('lag-ark').close()
      visTreff(null)
      $('sok-felt').value = ''
      $('kn-nord').hidden = true
      lag.replaceChildren()
      lag.removeAttribute('style')
      delete window.__beta
    },
  }
}

import { VirtuellArk, TRINN } from './virtuellArk.js'
import { declutter, makeMinZoomOf } from '../labelDeclutter.js'
import { strekSkala, STROKE_DEFAULT_IDX } from '../strekSkala.js'
import { strekZoomKomp, tekstZoomKomp, TEKST_GLORIE_PX } from '../zoomKomp.js'
import { themeVarEntries, allThemeVarNames, erMorktTema, relieffBlanding } from '../mapSettingsApply.js'
import isomCatalog from '../isomCatalog.json' with { type: 'json' }
import { ALL_LAYER_KEYS } from '../mapLayerCatalog.js'
import { logPerf } from '../perfLog.js'
import { sannNordRotasjonForMeta } from '../utm.js'
import { etterMaling } from '../etterMaling.js'
import { LOD_DEFAULTS, NAVN_RAND_PX, DENSITY_PRESETS, DEFAULT_DENSITY } from '../navneLod.js'
import { Kamera } from './kamera.js'
import { byggFlis, StilSamler, NS } from './flis.js'
import { lagRelieff } from './relieff.js'

export const MELLOM = 1.3
export const NAER = LOD_DEFAULTS.near
const NAVNE_BUDSJETT = [LOD_DEFAULTS.budgetFar, LOD_DEFAULTS.budgetMid, LOD_DEFAULTS.budgetNear]
const TETTHET = DENSITY_PRESETS.find((p) => p.id === DEFAULT_DENSITY)
// Det som står montert rundt utsnittet, som andel av utsnittets egen størrelse.
// Avstanden mellom de to er hysteresen: et blad må forbi UT før det tas ut.
const INN_MARG = 0.3
const UT_MARG = 0.6
// Blader per bilde utenfor skjermen når kartet er i RO. Under en gest monteres
// alt i ett: hvert bilde med en endring koster en maling over alt som står
// montert, så få store porsjoner er billigere enn mange små.
const MAKS_INN = 600
// Navnene motroteres for hvert bilde under en vri. Selve skrivingen er billig;
// det som koster er layout og maling etterpå, så budsjettet måles på tida
// MELLOM bildene. Sprekker det tre ganger på rad, følger navnene arket til
// gesten er over — som appens `mykRotasjon`.
const OPP_BUDSJETT_MS = 40
const MM = 96 / 25.4
// Oversikten: under denne zoomen (mer enn to flisbredder i bildet, altså bare
// på en mosaikk) monteres ikke punktsymboler under SYMBOL_PX, og heller ikke
// streker og flater som er kortere enn STREK_PX på skjermen. Hvert bilde der
// kartlaget flytter seg koster nettleseren et pass over alt som står montert,
// også når DOM-en står stille, og i oversikten står alt i bildet.
const OVERSIKT_S = 0.5
const OVERSIKT_SYMBOL_PX = 8
const OVERSIKT_STREK_PX = 0.75
// Et tett ark viser bare hovedtrekkene til en skjermbredde på telefonen dekker
// rundt 2 km. Avstanden mellom tallene hindrer blinking på grensa.
const DETALJ_INN_PX_PER_M = 0.2
const DETALJ_UT_PX_PER_M = 0.16
// Luft rundt og hjørner på en rute, som andel av flisas bredde.
const RUTE_LUFT = 0.02
const RUTE_RUNDING = 0.03
const HELE = [-Infinity, -Infinity, Infinity, Infinity]
const HENDELSER = ['endring', 'ro', 'trykk', 'montert', 'relieff']

const lengde = (v) => (v ? parseFloat(v) * (v.endsWith('mm') ? MM : 1) || 0 : 0)

function skiltGrader(bakt, g) {
  const eff = ((bakt + g) % 360 + 540) % 360 - 180
  return eff > 90 || eff <= -90 ? bakt + 180 : bakt
}

/**
 * Kartflata: et virtualisert ark i `lag`, med kamera og gester på `flate`.
 * Bare det som ligger i utsnittet står i DOM-en. Modulen rører ingenting
 * utenfor de to elementene den får.
 *
 * @param {{
 *   flate: HTMLElement, lag: HTMLElement, svg: string | SVGSVGElement, id: string,
 *   alt?: boolean,        monter hele arket (samme tegning uten virtualisering, til måling)
 *   tema?: string,        temaet arket åpner i
 *   synligeLag?: Iterable<string>,  lag-nøklene som er på; uten den gjelder arkets egne
 *   strekIdx?: number,    brukerens strek-trinn (lib/strekSkala.js)
 *   tekstSkala?: number,  brukerens tekstskala, 1 = som bakt
 *   dem?: object,         arkets høydemodell (utpakket); uten den tegnes ikke relieff
 *   navn?: { budsjett?: number[], cellPx?: number, K?: number, naer?: number },  navne-LOD, appens tall som standard
 *   relieff?: { paa?: boolean, stil?: 'vektor'|'mjuk', styrke?: number },
 *   taster?: boolean,     false lar verten eie tastaturet på flata
 *   hindringer?: () => Array<{minX:number,minY:number,maxX:number,maxY:number}>,
 *                         overlegg navn ikke skal stå under, i flatas piksler
 * }} o
 */
export function apneKartflate({
  flate, lag, svg: tekst, id, alt = false, tema = null, synligeLag = null,
  strekIdx = STROKE_DEFAULT_IDX, tekstSkala = 1, dem = null, relieff: relieffValg = null, navn: navneValg = {},
  taster = true, hindringer = null,
}) {
  const navneLod = { budsjett: NAVNE_BUDSJETT, cellPx: TETTHET.cellPx, K: TETTHET.K, naer: NAER, ...navneValg }
  const dok = flate.ownerDocument
  const lyttere = Object.fromEntries(HENDELSER.map((h) => [h, new Set()]))
  const si = (type, data) => { for (const fn of lyttere[type]) fn(data) }

  let prim = byggFlis(tekst, { id })
  prim.hoved = true
  const tIndeksert = performance.now()
  const svg = dok.createElementNS(NS, 'svg')
  // Rota bærer `isom-map` som flisene: det som tegnes over arket (ruter,
  // merker) hører til samme stilark.
  svg.setAttribute('class', 'ark isom-map')
  svg.setAttribute('viewBox', `0 0 ${prim.breddeM} ${prim.hoydeM}`)
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  svg.setAttribute('aria-hidden', 'true')
  const stil = new StilSamler(svg)
  const overleggRot = dok.createElementNS(NS, 'g')
  overleggRot.setAttribute('id', 'user-layer')
  svg.append(overleggRot)

  const ark = new VirtuellArk()
  const fliser = []
  let holdtHel = 0
  let trinn = TRINN.fjern
  let temaNavn = tema
  const relieff = lagRelieff({
    blanding: () => relieffBlanding(temaNavn),
    meld: (info) => si('relieff', info),
  })
  // Skyggen regnes først når første bilde er malt.
  let relieffKlar = false
  let avbrytRelieff = () => {}

  function settTrinnKlasser(flis) {
    for (const el of [flis.rot, flis.navnRot]) {
      el?.classList.toggle('zoomed-in', trinn >= TRINN.mellom)
      el?.classList.toggle('zoom-near', trinn === TRINN.naer)
    }
  }

  function settAlleTrinnKlasser() {
    settTrinnKlasser({ rot: svg })
    fliser.forEach(settTrinnKlasser)
  }

  function taInn(flis) {
    stil.taInn(flis)
    settTrinnKlasser(flis)
    // Navnelagene står samlet etter alle flisene, så de males over dem.
    svg.insertBefore(flis.rot, fliser[0]?.navnRot ?? overleggRot)
    svg.insertBefore(flis.navnRot, overleggRot)
    ark.leggTil(flis)
    fliser.push(flis)
  }

  taInn(prim)
  const arkholder = dok.createElement('div')
  arkholder.style.cssText = 'position:absolute;inset:0;transform-origin:0 0'
  arkholder.append(svg)
  // Klippet til et skrått ark ligger på en egen holder, og prikken står utenfor den. Deler alt
  // i laget samme klipp, løfter Chrome det ut og tegner hele laget via et mellombilde, og det
  // tok over halvparten av tida i hvert bilde.
  const klipp = dok.createElement('div')
  klipp.style.cssText = 'position:absolute;inset:0'
  klipp.append(arkholder)
  const prikk = dok.createElement('div')
  prikk.style.cssText = 'position:absolute;left:50%;top:50%;width:1px;height:1px;background:rgba(0,0,0,.01)'
  lag.replaceChildren(klipp, prikk)
  // Rutenettet peker mot kartnord. Arket hviler i sann nord, som i appen.
  const kamera = new Kamera(flate, lag, {
    breddeM: prim.breddeM, hoydeM: prim.hoydeM, taster,
    nord: (sannNordRotasjonForMeta({ ...prim.meta.utmBbox, widthM: prim.breddeM, heightM: prim.hoydeM }) * Math.PI) / 180,
  })

  // ---------- Zoom-trinn, strek og skrift ----------

  let tekstFaktor = tekstSkala
  const skrevet = new Map()

  function settVar(navn, verdi) {
    if (skrevet.get(navn) === verdi) return
    skrevet.set(navn, verdi)
    if (verdi == null) svg.style.removeProperty(navn)
    else svg.style.setProperty(navn, verdi)
  }

  const trinnAv = (s) => (s >= navneLod.naer ? TRINN.naer : s >= MELLOM ? TRINN.mellom : TRINN.fjern)

  function skrivTrinn() {
    const ny = trinnAv(kamera.s)
    if (ny !== trinn) {
      trinn = ny
      settAlleTrinnKlasser()
    }
    const k = kamera.pxPerM
    // Brukerens egne verdier står ved siden av de kompenserte: det som kloner
    // arket (eksport, 3D-tekstur) nullstiller til dem med nullstillZoomKomp.
    const strek = strekSkala(strekIdx, prim.breddeM)
    settVar('--strek-bruker', String(strek))
    settVar('--stroke-scale', (strek * strekZoomKomp(k)).toFixed(4))
    const tk = tekstZoomKomp(k, prim.breddeM)
    tekstFaktor = tekstSkala * tk
    settVar('--tekst-bruker', String(tekstSkala))
    settVar('--label-scale', tekstFaktor.toFixed(4))
    svg.classList.toggle('navn-komp', tk < 1)
    settVar('--navn-glorie', tk < 1 ? `${(TEKST_GLORIE_PX / k).toFixed(3)}px` : null)
  }

  // ---------- Navn ----------

  let minZoomOf = makeMinZoomOf(navneLod.naer)
  let vist = new Set()
  let vistIder = new Set()
  let navnS = 0
  let markert = null

  // Budsjettet gjelder navnene på skjermen, som i appen. Navnene i margen
  // rundt velges for seg, bak de som alt står, så de er klare når man drar.
  function velgNavn(kandidater) {
    const k = kamera.pxPerM
    const liste = [], rand = []
    const W = kamera.W + NAVN_RAND_PX, H = kamera.H + NAVN_RAND_PX
    for (const b of kandidater) {
      const n = b.navn
      n.venstre ??= n.iGruppe || n.tekstEl.getAttribute('text-anchor') === 'start'
      const h = n.hoydeM * tekstFaktor * k
      const halfW = Math.max(8, n.tekst.length * h * (n.etikett === 'omrade-navn' ? 0.42 : 0.29))
      const [sx, sy] = kamera.tilSkjerm(n.x, n.y)
      const inne = sx >= -NAVN_RAND_PX && sx <= W && sy >= -NAVN_RAND_PX && sy <= H
      ;(inne ? liste : rand).push({
        id: n.id, blad: b, score: n.score, group: n.gruppe, forced: b === markert,
        sx: n.venstre ? sx + halfW : sx, sy, halfW, halfH: h * 0.62,
      })
    }
    const overlegg = hindringer?.() ?? []
    const valg = {
      scale: kamera.s, minZoomOf, prevShown: vistIder, maxVisible: navneLod.budsjett[trinn],
      cellPx: navneLod.cellPx, K: navneLod.K, hindringer: overlegg,
    }
    const inne = declutter(liste, valg)
    const opptatt = [...overlegg]
    for (const c of liste) {
      if (inne.has(c.id) && !c.forced) opptatt.push({ minX: c.sx - c.halfW, minY: c.sy - c.halfH, maxX: c.sx + c.halfW, maxY: c.sy + c.halfH })
    }
    const ute = declutter(rand, { ...valg, hindringer: opptatt })
    vistIder = inne
    vist = new Set()
    for (const c of liste) if (inne.has(c.id)) vist.add(c.blad)
    for (const c of rand) {
      if (!ute.has(c.id)) continue
      vistIder.add(c.id)
      vist.add(c.blad)
    }
    navnS = kamera.s
    return vist
  }

  // Samme krymp som navnevalget gir overleggene: kanten av raden er luft.
  const HINDRING_KRYMP_PX = 4

  function dekketAv(overlegg) {
    if (!overlegg.length) return null
    const k = kamera.pxPerM
    const c = Math.abs(Math.cos(kamera.r)), s = Math.abs(Math.sin(kamera.r))
    return (blad) => {
      const v = blad.viker
      const f = (v.tekst ? tekstFaktor : 1) * k / 2
      const hw = v.tekst ? v.bw * f : (v.bw * c + v.bh * s) * f
      const hh = v.tekst ? v.bh * f : (v.bw * s + v.bh * c) * f
      const [sx, sy] = kamera.tilSkjerm(v.x, v.y)
      for (const o of overlegg) {
        const l = o.minX + HINDRING_KRYMP_PX, t = o.minY + HINDRING_KRYMP_PX
        const r = o.maxX - HINDRING_KRYMP_PX, b = o.maxY - HINDRING_KRYMP_PX
        if (v.helt ? sx - hw >= l && sx + hw <= r && sy - hh >= t && sy + hh <= b
          : sx + hw > l && sx - hw < r && sy + hh > t && sy - hh < b) return true
      }
      return false
    }
  }

  // ---------- Montering ----------

  let indre = null
  let monterR = 0
  let sist = { montert: 0, totalt: 0 }
  let sisteValg = null
  let oversikt = null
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
    const { y, hw: rw, hh: rh } = kamera.ramme
    const hw = rw * (1 + 2 * marg), hh = rh * (1 + 2 * marg)
    const { cx, cy } = kamera
    return (b) => {
      const mx = (b.minX + b.maxX) / 2 - cx, my = (b.minY + b.maxY) / 2 - cy
      const bw = (b.maxX - b.minX) / 2, bh = (b.maxY - b.minY) / 2
      const ac = Math.abs(c), as = Math.abs(s)
      return Math.abs(mx * c - my * s) * k <= hw + (bw * ac + bh * as) * k &&
        Math.abs((mx * s + my * c) * k - y) <= hh + (bw * as + bh * ac) * k
    }
  }

  // Detaljene settes inn i ro, der `maksInn` porsjonerer dem.
  function erOversikt(ro) {
    if (!ark.tett) { oversikt = null; return false }
    const k = kamera.pxPerM
    if (oversikt == null) oversikt = k < DETALJ_INN_PX_PER_M
    else if (k < DETALJ_UT_PX_PER_M) oversikt = true
    else if (ro && k >= DETALJ_INN_PX_PER_M) oversikt = false
    return oversikt
  }

  function minstNaa(ro) {
    if (alt) return undefined
    const smaatt = kamera.s < OVERSIKT_S
      ? { symbolMm: OVERSIKT_SYMBOL_PX / (MM * kamera.s), storM: OVERSIKT_STREK_PX / kamera.pxPerM }
      : undefined
    return erOversikt(ro) ? { ...smaatt, oversikt: true } : smaatt
  }

  function oppdater({ ro, marg = INN_MARG }) {
    if (holdtHel) return
    ark.bareFlis = bareAktiv ? prim.id : null
    indre = alt ? HELE : margBoks(marg)
    monterR = kamera.r
    // Under en knipe-zoom står navnevalget stille: boksene endrer størrelse for
    // hvert bilde, og et nytt valg per bilde ville fått navnene til å blinke.
    const zoomer = !ro && Math.abs(kamera.s / navnS - 1) > 0.02
    sisteValg = {
      bareFlis: ark.bareFlis,
      indre,
      ytre: alt ? HELE : margBoks(Math.max(UT_MARG, marg)),
      navnBoks: margBoks(marg),
      trinn: ro ? trinn : Math.min(trinn, trinnAv(kamera.s)),
      maksInn: alt || !ro ? Infinity : MAKS_INN,
      innenfor: alt || Math.abs(kamera.r) < 0.02 ? null : iVriddUtsnitt(marg),
      minst: minstNaa(ro),
      dekket: dekketAv(hindringer?.() ?? []),
    }
    kjor(zoomer ? () => vist : velgNavn)
    if (relieffKlar) relieff.folg(sisteValg, { bygg: ro })
  }

  function relieffEtterMaling() {
    avbrytRelieff()
    avbrytRelieff = etterMaling(() => {
      relieffKlar = true
      if (sisteValg) relieff.folg(sisteValg)
    })
  }

  function kjor(velger) {
    const { nye, ...resultat } = ark.oppdater({ ...sisteValg, kjerne: kamera.utsnitt(), velgNavn: velger })
    sist = resultat
    tattInn(nye)
    si('montert', { ...sist, nye })
    cancelAnimationFrame(restBedt)
    if (sist.rest) restBedt = requestAnimationFrame(() => kjor(() => vist))
  }

  // ---------- Skrått kart: bare aktiv flis er kart ----------

  let bareAktiv = false
  let ruter = null

  // Naboflisene er store å tegne i perspektiv. De står som ruter til man går inn
  // på dem og de blir aktiv flis.
  function tegnRuter() {
    ruter?.remove()
    ruter = null
    if (!bareAktiv) return
    const bokser = new Map([...plasser, ...fliser.slice(1).map((f) => f.boks)].map((b) => [`${b[0]},${b[1]}`, b]))
    if (!bokser.size) return
    ruter = dok.createElementNS(NS, 'g')
    ruter.setAttribute('data-flisruter', '')
    const luft = prim.breddeM * RUTE_LUFT
    for (const [x0, y0, x1, y1] of bokser.values()) {
      const r = dok.createElementNS(NS, 'rect')
      const maal = { x: x0 + luft, y: y0 + luft, width: x1 - x0 - 2 * luft, height: y1 - y0 - 2 * luft, rx: prim.breddeM * RUTE_RUNDING }
      for (const [n, v] of Object.entries(maal)) r.setAttribute(n, v)
      ruter.append(r)
    }
    svg.insertBefore(ruter, prim.rot)
  }

  function folgSkraa() {
    const skal = kamera.vippMaal > 0 || kamera.reist > 0
    if (skal === bareAktiv) return
    bareAktiv = skal
    if (holdtHel) return
    tegnRuter()
    oppdater({ ro: !skal })
  }

  // ---------- Rotasjon: navn og symboler står opp ----------

  const oppreiste = new Set()
  let harRotert = false
  let reistGrader = 0
  let oppLive = true
  let oppSprekk = 0
  let oppMaaler = false

  const grader = () => Math.round((kamera.r * 180) / Math.PI * 10) / 10

  function oppreistAv(b) {
    if (b.opp !== undefined) return b.opp
    const ut = []
    const tekstEl = (t) => {
      if (t.getAttribute('data-label') === 'veinummer') return
      ut.push({ el: t, type: 'tekst', x: lengde(t.getAttribute('x')), y: lengde(t.getAttribute('y')) })
    }
    if (b.el.localName === 'text') tekstEl(b.el)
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
        for (const t of b.el.querySelectorAll('text')) tekstEl(t)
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

  // Skrått følger navnene arket til gesten er over: å snu dem tegner hele laget på nytt.
  function folgRotasjon() {
    if (Math.abs(kamera.r) > 0.005) harRotert = true
    if (!harRotert || !oppLive || kamera.reist > 0 || kamera.vippMaal > 0 || Math.abs(grader() - reistGrader) < 0.5) return
    reisOpp(kamera.utsnitt())
    maalBildet()
  }

  // Budsjettet gjelder BILDET som maler skrivingen, ikke tida mellom to
  // skrivinger: den følger fingerens fart, og en langsom vridning ville da
  // sprukket budsjettet uten at noe var tregt. Skrivingen males enten i bildet
  // den kom i (pekerhendelse) eller i det neste (rAF); det lengste av de to
  // intervallene er bildet som bar den.
  function maalBildet() {
    if (oppMaaler) return
    oppMaaler = true
    const t0 = performance.now()
    requestAnimationFrame((t1) => requestAnimationFrame((t2) => {
      oppMaaler = false
      const ms = Math.max(t1 - t0, t2 - t1)
      oppSprekk = ms > OPP_BUDSJETT_MS ? oppSprekk + 1 : 0
      if (oppSprekk >= 3 && oppLive) {
        oppLive = false
        logPerf('[perf] kartflate: navnene følger arket til gesten er over (motrotasjonen sprakk bildebudsjettet)')
      }
    }))
  }

  // ---------- Kobling til kameraet ----------

  kamera.paEndring = () => {
    folgSkraa()
    folgRotasjon()
    if (!alt && indre) {
      const u = kamera.utsnitt()
      // Hjørnene øverst i et skrått utsnitt sveiper langt, og margen holder for åtte grader.
      const vridd = kamera.vippMaal > 0 && Math.abs(kamera.r - monterR) > 0.14
      if (vridd || u[0] < indre[0] || u[1] < indre[1] || u[2] > indre[2] || u[3] > indre[3]) oppdater({ ro: false })
    }
    si('endring')
  }
  kamera.paAnker = () => { if (!alt) oppdater({ ro: false }) }
  kamera.paRo = () => {
    folgSkraa()
    skrivTrinn()
    oppdater({ ro: true })
    oppLive = true
    oppSprekk = 0
    if (harRotert) reisOpp()
    si('ro')
  }
  kamera.paTrykk = (p) => {
    const [x, y] = kamera.tilKart(p.x, p.y)
    si('trykk', { x, y, skjermX: p.x, skjermY: p.y })
  }

  const synlige = new Set(synligeLag ?? [])
  let lagSatt = synligeLag != null

  // Paletten settes med en gang; relieffet tones om etter at bildet er malt.
  function settTema(navn) {
    for (const v of allThemeVarNames()) lag.style.removeProperty(v)
    for (const [v, verdi] of themeVarEntries(navn)) lag.style.setProperty(v, verdi)
    flate.style.background = isomCatalog.themes[navn]?.background ?? isomCatalog.background?.color ?? '#fefae0'
    const bytter = relieffBlanding(navn) !== relieffBlanding(temaNavn)
    temaNavn = navn
    if (bytter && relieffKlar) relieffEtterMaling()
    return erMorktTema(navn)
  }

  // Arket er større enn flisene som står i indeksen: `plasser` er cellene til
  // fliser som er tatt ut (eller ikke hentet inn ennå), og de holder grensene.
  let plasser = []
  function grenser() {
    return [...fliser.map((f) => f.boks), ...plasser].reduce((g, b) => [
      Math.min(g[0], b[0]), Math.min(g[1], b[1]), Math.max(g[2], b[2]), Math.max(g[3], b[3]),
    ], [Infinity, Infinity, -Infinity, -Infinity])
  }

  function nyttArk() {
    if (lagSatt) ark.settLag(synlige, ALL_LAYER_KEYS)
    kamera.settGrenser(grenser())
    if (bareAktiv && !holdtHel) tegnRuter()
    oppdater({ ro: true })
  }

  if (tema) settTema(tema)
  skrivTrinn()
  if (lagSatt) ark.settLag(synlige, ALL_LAYER_KEYS)
  if (relieffValg) relieff.sett(relieffValg)
  if (dem) relieff.settDem(prim, dem)
  // Første bilde monterer bare det som står i utsnittet; margen kommer med
  // neste `oppdater`.
  oppdater({ ro: true, marg: 0 })
  relieffEtterMaling()

  // Monterer alt, uten navnevalg og oversikts-kutt, kjører `fn` mot en DOM som
  // er hel, og tar så utsnittet på nytt. Til det som må lese eller klone HELE
  // arket (eksport, 3D-tekstur).
  function monterAlt() {
    ruter?.remove()
    ruter = null
    cancelAnimationFrame(restBedt)
    const { nye } = ark.oppdater({ indre: HELE, helt: true })
    tattInn(nye)
    if (nye.length) si('montert', { nye })
  }

  function slippAlt() {
    ark.slippHelt()
    tegnRuter()
    oppdater({ ro: true })
  }

  function reisAlle(g) {
    for (const b of oppreiste) {
      if (!b.montert || b.oppGrader === g || (b.oppGrader === undefined && g === 0 && !b.oppVedNord)) continue
      reisBlad(b, g)
    }
  }

  // Med `grader` står navnene reist mot den vinkelen mens `fn` kjører (0 = som
  // i kartfila), og mot skjermens igjen etterpå: en klone skal ikke arve
  // hvordan brukeren har vridd kartet.
  function medHeleArket(fn, { grader: g = null } = {}) {
    monterAlt()
    holdtHel++
    if (g != null) reisAlle(g)
    try { return fn(svg) } finally {
      if (!--holdtHel) slippAlt()
      if (g != null) reisAlle(harRotert ? reistGrader : 0)
    }
  }

  // Samme for en `fn` som venter underveis (3D-lagene, eksporten). Arket holdes
  // helt til løftet er avgjort: kameraet kan flytte seg imens, men ingenting
  // tas ut.
  async function medHeleArketAsync(fn) {
    monterAlt()
    holdtHel++
    try { return await fn(svg) } finally {
      if (!--holdtHel) slippAlt()
    }
  }

  return {
    kamera, ark, fliser, svg, alt,
    get meta() { return prim.meta },
    get breddeM() { return prim.breddeM },
    get hoydeM() { return prim.hoydeM },
    get aktiv() { return prim },
    tider: { indeksert: tIndeksert, montert: performance.now() },
    marger: { inn: INN_MARG, ut: UT_MARG },
    tilSkjerm: (x, y) => kamera.tilSkjerm(x, y),
    tilKart: (px, py) => kamera.tilKart(px, py),
    get tilstand() { return sist },
    get trinn() { return trinn },
    /** Skrått kart: bare aktiv flis er montert, naboene står som ruter. */
    get bareAktiv() { return bareAktiv },
    get pxPerM() { return kamera.pxPerM },

    /**
     * Lytter på 'endring' (hvert bilde i en gest), 'ro', 'montert' eller 'trykk'
     * (med punktet i arkets meter og i flatas piksler). Returnerer avmelding.
     */
    pa(type, fn) {
      lyttere[type].add(fn)
      return () => lyttere[type].delete(fn)
    },

    /** Tar utsnittet på nytt, med margen rundt. */
    oppdater: () => oppdater({ ro: true }),

    /** En naboflis på sin plass i arkets meter (dx, dy fra aktiv flis' hjørne). */
    leggTilFlis(svgTekst, { id: flisId, dx, dy, dem: flisDem = null }) {
      const flis = byggFlis(svgTekst, { id: flisId, dx, dy })
      flis.rot.setAttribute('data-nabo', '')
      flis.navnRot.setAttribute('data-nabo', '')
      taInn(flis)
      if (flisDem) relieff.settDem(flis, flisDem)
      nyttArk()
      return flis
    },

    /**
     * Bytter ut AKTIV flis med en ny utgave av samme kart (terreng → fullt ark).
     * Kameraet, naboflisene og overleggene står.
     */
    byttArk(kilde, { dem: nyDem = null } = {}) {
      const gammel = prim
      const ny = byggFlis(kilde, { id })
      ark.fjern(gammel.id)
      relieff.fjern(gammel.id)
      for (const b of gammel.blader) oppreiste.delete(b)
      vist = new Set()
      vistIder = new Set()
      markert = null
      ny.hoved = true
      prim = ny
      fliser[0] = ny
      stil.byttForste(ny, fliser.slice(1))
      settTrinnKlasser(ny)
      gammel.rot.replaceWith(ny.rot)
      gammel.navnRot.replaceWith(ny.navnRot)
      ark.leggTil(ny)
      if (nyDem) relieff.settDem(ny, nyDem)
      skrivTrinn()
      nyttArk()
      return ny
    },

    medHeleArket,
    medHeleArketAsync,

    /** Brukerens strek-trinn (lib/strekSkala.js). */
    settStrek(idx) {
      strekIdx = idx
      skrevet.delete('--stroke-scale')
      skrivTrinn()
    },

    /** Brukerens tekstskala, 1 = som bakt. */
    settTekstSkala(x) {
      tekstSkala = x
      skrevet.delete('--label-scale')
      skrevet.delete('--navn-glorie')
      skrivTrinn()
      oppdater({ ro: true })
    },

    /** Navne-LOD: budsjett per zoom-trinn, tetthet og terskelen for nær-trinnet. */
    settNavneLod(nytt) {
      Object.assign(navneLod, nytt)
      minZoomOf = makeMinZoomOf(navneLod.naer)
      skrivTrinn()
      oppdater({ ro: true })
    },

    /** Høydemodellen til en flis som alt står i arket (hentet i ettertid). */
    settDem(flisId, flisDem) {
      const flis = fliser.find((f) => f.id === flisId)
      if (!flis) return false
      relieff.settDem(flis, flisDem)
      if (relieffKlar && sisteValg) relieff.folg(sisteValg)
      return true
    },

    /** Relieffet av og på, stilen ('vektor' eller 'mjuk') og styrken (0–1). */
    settRelieff(nytt) {
      relieff.sett(nytt)
    },

    get relieff() { return { ...relieff.valg, montert: relieff.montert } },

    /** Cellene arket dekker utover flisene i indeksen, som [x0, y0, x1, y1]. */
    settPlasser(bokser) {
      plasser = bokser
      kamera.settGrenser(grenser())
      if (bareAktiv && !holdtHel) tegnRuter()
    },

    /** Tar en naboflis ut. Aktiv flis kan ikke fjernes. */
    fjernFlis(flisId) {
      const i = fliser.findIndex((f) => f.id === flisId)
      if (i < 1) return false
      const [flis] = fliser.splice(i, 1)
      ark.fjern(flisId)
      relieff.fjern(flisId)
      flis.rot.remove()
      flis.navnRot.remove()
      nyttArk()
      return true
    },

    /** Lag-nøklene (mapLayerCatalog) som finnes i arket. */
    lagIArket() {
      const finnes = new Set(['navn'])
      for (const f of fliser) for (const b of f.beholdere) if (b.egetLag) finnes.add(b.egetLag)
      return finnes
    },

    settLag(nokler) {
      synlige.clear()
      for (const n of nokler) synlige.add(n)
      lagSatt = true
      ark.settLag(synlige, ALL_LAYER_KEYS)
      oppdater({ ro: true })
    },

    /** Setter temaets farger på laget og flata. Svarer om temaet er mørkt. */
    settTema,

    /** Et eget tegnelag over arket, i arkets meter. Senere lag ligger øverst. */
    overlegg(navn) {
      const g = dok.createElementNS(NS, 'g')
      g.setAttribute('id', navn)
      overleggRot.append(g)
      return g
    },

    /** Høydemodellen til hver flis i indeksen, med flisas plass i arkets meter. */
    *hoydedata() {
      for (const f of fliser) {
        const flisDem = relieff.demFor(f.id)
        if (flisDem) yield { dem: flisDem, dx: f.boks[0], dy: f.boks[1] }
      }
    },

    /** Hvert blad i hele arket, montert eller ikke. */
    *blader() {
      for (const f of fliser) yield* f.blader
    },

    /** Alle blader med navn, i hele arket — også de som ikke står i DOM-en. */
    *navn() {
      for (const f of fliser) for (const b of f.blader) if (b.navn) yield b
    },

    /** Tvinger ett navn fram forbi navne-LOD-en; null slipper det igjen. */
    marker(blad) {
      if (markert === blad) return
      markert = blad
      oppdater({ ro: true })
    },

    lukk() {
      cancelAnimationFrame(restBedt)
      avbrytRelieff()
      kamera.avslutt()
      for (const sett of Object.values(lyttere)) sett.clear()
      lag.replaceChildren()
      lag.removeAttribute('style')
    },
  }
}

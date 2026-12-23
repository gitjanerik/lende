// Stifinner — rutenavigasjon på kartets sti-/vei-lag.
//
// Snarvei-inngangen lar brukeren sikte inn punktene i naturlig rekkefølge med
// et midt-kikkertsikte: FØRST startpunktet (A), så målet (B). Long-press-
// inngangen («Naviger hit» fra info-arket) er mål-forankret — det trykkede
// punktet ER målet (B), og brukeren sikter deretter inn startpunktet (A). Når
// ruten vises kan hun legge til inntil 3 valgfrie via-punkter (samme sikte,
// gult) — ruten reberegnes A → via… → B. Vi leser sti-geometrien tilbake fra
// den rendrede kart-SVG-en (kun `<path d>` er tilgjengelig på view-tid), bygger
// en routing-graf og foreslår 1–3 alternative ruter.
//
// Modus-maskin:  idle → pickingStart → pickingDest → showing ⇄ pickingVia
//                (snarvei: start FØR mål; long-press hopper rett til showing
//                 fordi målet alt er satt)      (X-knapp → idle)
//                showing ⇄ following   («Bruk rute» / «Til forslag»)
//
// 'following' («Bruk rute»): valgt rute beholdes tegnet på kartet, men kartet
// slipper fri — long-press, POI-tapp og måling virker igjen. Guards i MapView/
// useContextLookups skal derfor sjekke `blocking` (interaktiv plukk/visning),
// ikke `active` (som også er sann under following og styrer banner/rendering).
//
// All DOM-tilgang skjer i featuresFromSvg(svgElement); parsing/graf/k-ruter er
// ren, testet lib (routing.js + pathUtils.parsePathSubpaths).

import { ref, computed } from 'vue'
import {
  buildRoutingGraph, planRoutesThrough, planLoop, medEndepunktSlakk,
  MAX_SNAP_M, FAR_SNAP_M, RUTE_GRAF_OPTS, ROUTABLE_CODES, BARRIER_CODES,
} from '../lib/routing.js'
import { parsePathSubpaths } from '../lib/pathUtils.js'
// Nabofliser er nestede <svg x y> med flis-lokale koordinater — se
// lib/svgNestedOffset.js for hvorfor det er en delt fil og ikke tre kopier.
import { nestedSvgOffset } from '../lib/svgNestedOffset.js'
import { realElevationAt } from '../lib/demSampling.js'
import { useRutePreferanse } from './useRutePreferanse.js'

// Snap-tersklene bor i routing.js (delt med chattens forhåndsberegning):
//  ≤ MAX_SNAP_M  — stille treff (punktet ligger praktisk talt på stien).
//  ≤ FAR_SNAP_M  — godtas MED merknad. Et mål plukket fra kartets egne navn er
//                  ofte en flate-sentroide: «Stordammen» lander midt på vannet,
//                  en topp uten sti på selve varden. Å svare «ingen sti i
//                  nærheten av målet» er teknisk riktig men praktisk ubrukelig
//                  — turen brukeren mener er «fram til Stordammen», altså dit
//                  stien kommer nærmest. Vi ruter dit og SIER at siste stykket
//                  mangler sti (connector-streken viser gapet).
//  > FAR_SNAP_M  — ærlig feil: målet er utenfor stinettet.

// Maks antall via-punkter (A + inntil 3 via + B = 5 punkter totalt).
const MAX_VIA = 3

// Antatt ganghastighet for estimert tid (m/min ≈ 4 km/t).
const WALK_M_PER_MIN = 4000 / 60
// Naismith-tillegg: +1 min per 10 høydemeter stigning (600 m/t vertikalt).
const ASCENT_M_PER_MIN = 10
// Mildt tillegg for nedstigning — bratt utfor koster også tid, men langt
// mindre enn stigning: +1 min per 30 høydemeter fall.
const DESCENT_M_PER_MIN = 30

/**
 * @param {{ dem?: () => object|null }} [opts]
 *   `dem` er en getter for kartets unpackede DEM (MapView eier den og henter den
 *   asynkront). Den gjør hull-broingen terrengbevisst: et hull over et stup
 *   broes ikke. Uten getter — eller før DEM-en har landet — ruter vi som før,
 *   og grafen bygges på nytt når DEM-en kommer (se graphFor).
 */
export function useStifinner(opts = {}) {
  const demGetter = typeof opts.dem === 'function' ? opts.dem : () => null
  // Bare utsnittet står i kart-SVG-en (kartflata monterer det som vises).
  // featuresFromSvg leser stinettet rett ut av den levende DOM-en, så det som
  // ikke er montert ville vært usynlig for ruteren — og Stifinneren ville rutet
  // rundt, eller ikke funnet vei i det hele tatt. Braketten monterer hele arket
  // midlertidig og gjenoppretter etterpå.
  // Default er identitet, så composablen er fortsatt brukbar frittstående.
  const medAlleFliser = typeof opts.medAlleFliser === 'function'
    ? opts.medAlleFliser
    : (fn) => fn()
  const elevationAtFor = (dem) => (dem ? realElevationAt(dem) : undefined)
  // v7.9.6: GETTER og ikke verdi — arket byttes under en åpen Stifinner-økt
  // (naboflis, nytt kart), og punktskalaen følger arkets senter. Den gjør at
  // rutelengdene her leser bakkemeter, altså det samme som linjalen.
  const punktSkalaFor = typeof opts.punktSkala === 'function' ? opts.punktSkala : () => 1
  // Arket slik det står i kartflatas indeks. Grafen bygges av flisene som er
  // der, så den må bygges om når flere har kommet inn.
  const arkNokkel = typeof opts.arkNokkel === 'function' ? opts.arkNokkel : () => 0

  // Snarvei-inngangen (beginPickStart) sikter inn startpunktet FØRST og målet
  // (B) etterpå — begge med kikkertsikte. Long-press-inngangen (begin/beginLoop)
  // har alt satt B/origo fra selve long-press-punktet. 'pickingOrigin' er
  // rundtur-snarveiens origo-plukk.
  const mode = ref('idle')          // 'idle' | 'pickingStart' | 'pickingDest' | 'pickingOrigin' | 'showing' | 'pickingVia' | 'following'
  const isLoop = ref(false)         // rundtur (origo = start = mål); via = vendepunkt(er)
  const destination = ref(null)     // { svgX, svgY } — B (== start når isLoop)
  const start = ref(null)           // { svgX, svgY } — A
  const via = ref([])               // [{ svgX, svgY }] — 0–3 via-punkter, i rekkefølge
  const routes = ref([])            // [{ coordinates, lengthM, costM }]
  const selectedRouteIdx = ref(0)
  const error = ref('')             // brukervendt feilmelding
  // Merknad (ikke feil): ruten ble funnet, men minst ett punkt lå lenger enn
  // MAX_SNAP_M fra stinettet — f.eks. et mål midt i en innsjø.
  const snapNote = ref('')
  // Diagnose-streng (kun satt ved feil): antall data-iso-grupper, routbare
  // grupper, features og graf-noder/kanter + snap-avstand. Vises i modus-chipen
  // så feilsøking kan skje PÅ enheten (iPhone/Safari uten devtools).
  const diag = ref('')
  // Fylles av featuresFromSvg/graphFor for diag-strengen.
  let lastGraphStats = null         // { grupper, routbare, features, noder, kanter }
  // Snappede graf-noder (for connector-strek fra valgt punkt til stien).
  const startSnap = ref(null)       // { x, y } i SVG-rom
  const destSnap = ref(null)
  const viaSnaps = ref([])          // [{ x, y }] parallelt til via

  // Cache av routing-grafen for sist brukte SVG-element, så gjentatte via-
  // redigeringer ikke bygger grafen på nytt hver gang. DEM-en er del av nøkkelen:
  // den hentes asynkront, og en graf bygget før den landet mangler terreng-
  // regelen i hull-broingen.
  let cachedRg = null
  let cachedSvg = null
  let cachedDem = null
  // Preferansen inngår i cache-nøkkelen: vektene er BAKT inn i grafen, så uten
  // den ville en bryter i Preferanser ikke slått gjennom før kartet ble lastet
  // på nytt — og brukeren ville lest det som at bryteren ikke virker.
  let cachedPrefNokkel = null
  let cachedSkala = 1
  let cachedArk = 0
  const { pref: rutePref, kostnad: ruteKostnad, nokkel: ruteNokkel, noytral: ruteNoytral } =
    useRutePreferanse()
  // Sist brukte SVG-element, så recompute() kan reberegne når via endres.
  let lastSvg = null

  const active = computed(() => mode.value !== 'idle')
  // Eier Stifinner tap-/long-press-eventene? Under 'following' er svaret nei.
  const blocking = computed(() => mode.value !== 'idle' && mode.value !== 'following')
  const canAddVia = computed(() =>
    (mode.value === 'showing' || mode.value === 'pickingVia') &&
    !!start.value && via.value.length < MAX_VIA)

  // Luftlinje (rett strek) A→B i meter. SVG-rommet er i meter (viewBox), så
  // dette er ekte avstand. Tilgjengelig så snart både start og mål er satt —
  // også når ingen sammenhengende rute finnes, så brukeren alltid ser den
  // faktiske A→B-avstanden.
  const directDistanceM = computed(() => {
    if (isLoop.value) return null       // origo == mål → luftlinje er meningsløs
    const a = start.value, b = destination.value
    if (!a || !b) return null
    return Math.hypot(a.svgX - b.svgX, a.svgY - b.svgY)
  })

  function begin(dest) {
    isLoop.value = false
    destination.value = { svgX: dest.svgX, svgY: dest.svgY }
    start.value = null
    via.value = []
    routes.value = []
    selectedRouteIdx.value = 0
    error.value = ''
    snapNote.value = ''
    startSnap.value = null
    destSnap.value = null
    viaSnaps.value = []
    mode.value = 'pickingStart'
  }

  // Rundtur: origo (long-press-punktet) er BÅDE start og mål. Brukeren sikter
  // deretter inn ett vendepunkt (via) — ruten blir origo → via → origo, der
  // hjemveien unngår utturen (planLoop) så det blir en ekte sløyfe. Går rett
  // til via-plukk siden en runde trenger minst ett vendepunkt.
  function beginLoop(origin) {
    isLoop.value = true
    destination.value = { svgX: origin.svgX, svgY: origin.svgY }
    start.value = { svgX: origin.svgX, svgY: origin.svgY }
    via.value = []
    routes.value = []
    selectedRouteIdx.value = 0
    error.value = ''
    snapNote.value = ''
    startSnap.value = null
    destSnap.value = null
    viaSnaps.value = []
    mode.value = 'pickingVia'
  }

  // Snarvei-inngang for A→B: sikt inn startpunktet (A) med kikkertsikte FØRST.
  // Verken start eller mål er satt ennå — confirmStart setter A og går videre
  // til mål-plukk (pickingDest), confirmDest setter B og beregner ruten.
  function beginPickStart() {
    isLoop.value = false
    destination.value = null
    start.value = null
    via.value = []
    routes.value = []
    selectedRouteIdx.value = 0
    error.value = ''
    snapNote.value = ''
    startSnap.value = null
    destSnap.value = null
    viaSnaps.value = []
    mode.value = 'pickingStart'
  }

  // Bekreft mål (B). Er startpunktet alt satt (snarvei-inngangen, som plukker
  // start FØR mål) → beregn ruter og vis. Ellers (uventet rekkefølge) → be om
  // startpunkt.
  function confirmDest(svgPoint) {
    destination.value = { svgX: svgPoint.x, svgY: svgPoint.y }
    if (start.value) {
      mode.value = 'showing'
      recompute()
      return
    }
    mode.value = 'pickingStart'
  }

  // Snarvei-inngang for rundtur: velg origo (= start = mål) med kikkertsikte,
  // deretter vendepunkt (pickingVia), som beginLoop.
  function beginPickLoop() {
    isLoop.value = true
    destination.value = null
    start.value = null
    via.value = []
    routes.value = []
    selectedRouteIdx.value = 0
    error.value = ''
    snapNote.value = ''
    startSnap.value = null
    destSnap.value = null
    viaSnaps.value = []
    mode.value = 'pickingOrigin'
  }

  function confirmLoopOrigin(svgPoint) {
    destination.value = { svgX: svgPoint.x, svgY: svgPoint.y }
    start.value = { svgX: svgPoint.x, svgY: svgPoint.y }
    mode.value = 'pickingVia'
  }

  function cancel() {
    mode.value = 'idle'
    isLoop.value = false
    destination.value = null
    start.value = null
    via.value = []
    routes.value = []
    selectedRouteIdx.value = 0
    error.value = ''
    snapNote.value = ''
    startSnap.value = null
    destSnap.value = null
    viaSnaps.value = []
    cachedRg = null
    cachedSvg = null
    cachedDem = null
    cachedPrefNokkel = null
    lastSvg = null
  }

  // Les routbare sti-/vei-paths OG barriere-geometri fra SVG-en (aktiv flis +
  // spøkelsesfliser, løftet til aktiv-flisas koordinatrom) i ÉN gjennomgang.
  // Barrierene er det hull-broingen trenger for å nekte å bro over hovedvei,
  // jernbane, bygning, vann og upassérbart stup — og de MÅ gjennom samme
  // nestedSvgOffset som stiene, ellers ligger naboflisenes barrierer feil og
  // blokkerer hull midt i aktiv flis.
  function featuresFromSvg(svgElement) {
    const features = []
    const barriers = []
    const groups = svgElement.querySelectorAll('[data-iso]')
    let routableGroups = 0
    for (const g of groups) {
      const code = g.getAttribute('data-iso')
      const routbar = ROUTABLE_CODES.has(code)
      const barriere = BARRIER_CODES[code] != null
      if (!routbar && !barriere) continue
      if (routbar) routableGroups++
      const { dx, dy } = nestedSvgOffset(g, svgElement)
      const paths = g.tagName.toLowerCase() === 'path' ? [g] : g.querySelectorAll('path')
      for (const p of paths) {
        const d = p.getAttribute('d')
        if (!d) continue
        for (const sub of parsePathSubpaths(d)) {
          if (sub.length < 2) continue
          const coordinates = (dx || dy) ? sub.map(([x, y]) => [x + dx, y + dy]) : sub
          if (routbar) features.push({ coordinates, isomCode: code })
          if (barriere) barriers.push({ coordinates, isomCode: code })
        }
      }
    }
    lastGraphStats = {
      grupper: groups.length, routbare: routableGroups, features: features.length,
      noder: 0, kanter: 0,
    }
    return { features, barriers }
  }

  // Bygg (eller gjenbruk cachet) routing-graf for et SVG-element.
  // RUTE_GRAF_OPTS (lib/routing.js) er delt med MCP, chatten og 3D-utforskeren:
  // componentBridgeM kobler frakoblede fragmenter til hovednettet, gapBridgeM
  // broer hull der nettet er brutt i praksis. Stinett-diagnosen
  // (lib/stinettBrudd.js) bygger samme graf, så det den rapporterer er det
  // Stifinneren faktisk ser.
  // Opsjonene begge planleggerne kjører med. `vektAttr` er det ene som ikke er
  // opplagt: prefiks-leddene i `planRoutesThrough` og utturs-leddene i
  // `planLoop` ruter på REN LENGDE som default, så et via-punkt ville i
  // stillhet ignorert underlaget brukeren nettopp valgte. Med den nøytrale
  // preferansen holder vi 'lengthNoMw' — da er `costNoMw` ekvivalent, men
  // ren lengde er den etablerte og billigste veien.
  function ruteOpts() {
    return ruteNoytral.value ? { k: 3 } : { k: 3, vektAttr: 'costNoMw' }
  }

  function graphFor(svgElement) {
    const dem = demGetter()
    const prefNokkel = ruteNokkel.value
    const k = punktSkalaFor()
    const arkNaa = arkNokkel()
    if (cachedRg && cachedSvg === svgElement && cachedDem === dem
        && cachedPrefNokkel === prefNokkel && cachedSkala === k && cachedArk === arkNaa) return cachedRg
    const { features, barriers } = medAlleFliser(() => featuresFromSvg(svgElement))
    if (!features.length) return null
    cachedRg = buildRoutingGraph(features, {
      ...RUTE_GRAF_OPTS, elevationAt: elevationAtFor(dem), barriers,
      kostnad: ruteKostnad.value,
      punktSkala: k,
    })
    cachedSkala = k
    cachedArk = arkNaa
    cachedPrefNokkel = prefNokkel
    if (lastGraphStats) {
      lastGraphStats.noder = cachedRg.nodes
      lastGraphStats.kanter = cachedRg.edges
    }
    cachedDem = dem
    cachedSvg = svgElement
    return cachedRg
  }

  // Snap en punktliste til grafen etter to-trinns-regelen (se FAR_SNAP_M).
  // `navnFor(i)` gir punktets norske navn til feil-/merknadstekst.
  // → { snapped } | { feil, verste }
  function snapAll(rg, pts, navnFor) {
    const snapped = []
    const fjerne = []
    for (let i = 0; i < pts.length; i++) {
      const n = rg.nearestNode([pts[i].svgX, pts[i].svgY])
      if (!n || n.distM > FAR_SNAP_M) {
        return { feil: `Ingen sti eller vei i nærheten av ${navnFor(i)}`, verste: n }
      }
      if (n.distM > MAX_SNAP_M) fjerne.push(`${navnFor(i)} ${Math.round(n.distM)} m`)
      snapped.push(n)
    }
    if (fjerne.length) {
      snapNote.value = `Ruten går så nær som stinettet kommer — ${fjerne.join(', ')} fra nærmeste sti.`
    }
    return { snapped }
  }

  // Reberegn ruter gjennom [start, ...via, mål] mot cachet graf. Setter routes/
  // snaps/error. Kalles av confirmStart og alle via-endringer.
  function recompute() {
    if (mode.value === 'following') return   // ruta i bruk skal aldri endres under føttene
    error.value = ''
    snapNote.value = ''
    diag.value = ''
    routes.value = []
    selectedRouteIdx.value = 0
    startSnap.value = null
    destSnap.value = null
    viaSnaps.value = []

    if (!lastSvg || !start.value || !destination.value) {
      error.value = 'Mangler kartdata'
      return
    }
    const rg = graphFor(lastSvg)
    const s = lastGraphStats
    if (s) diag.value = `grupper ${s.grupper} · routbare ${s.routbare} · features ${s.features} · noder ${s.noder} · kanter ${s.kanter}`
    if (!rg) {
      error.value = 'Fant ingen sti eller vei på kartet'
      return
    }

    // Rundtur: origo (start == mål) + vendepunkt(er). Ellers A → via… → B.
    if (isLoop.value) {
      if (!via.value.length) return   // trenger minst ett vendepunkt (venter på plukk)
      const pts = [start.value, ...via.value]
      const res = snapAll(rg, pts, (i) => (i === 0 ? 'startpunktet' : `vendepunkt ${i}`))
      if (res.feil) {
        error.value = res.feil
        diag.value += ` · nærmeste ${res.verste ? Math.round(res.verste.distM) : '∞'} m (maks ${FAR_SNAP_M})`
        return
      }
      const snapped = res.snapped
      startSnap.value = { x: snapped[0].pos[0], y: snapped[0].pos[1] }
      destSnap.value = { x: snapped[0].pos[0], y: snapped[0].pos[1] }
      viaSnaps.value = snapped.slice(1).map(n => ({ x: n.pos[0], y: n.pos[1] }))

      const found = medEndepunktSlakk(
        rg, snapped.map(n => n.id), rutePref.value.slakkM,
        () => planLoop(rg, snapped[0].id, snapped.slice(1).map(n => n.id), ruteOpts()),
      )
      if (!found.length) {
        error.value = 'Fant ingen rundtur innom vendepunktet'
        return
      }
      routes.value = found
      return
    }

    const pts = [start.value, ...via.value, destination.value]
    const res = snapAll(rg, pts, (i) => (
      i === 0 ? 'startpunktet' : i === pts.length - 1 ? 'målet' : `via-punkt ${i}`
    ))
    if (res.feil) {
      error.value = res.feil
      diag.value += ` · nærmeste ${res.verste ? Math.round(res.verste.distM) : '∞'} m (maks ${FAR_SNAP_M})`
      return
    }
    const snapped = res.snapped

    startSnap.value = { x: snapped[0].pos[0], y: snapped[0].pos[1] }
    destSnap.value = { x: snapped[snapped.length - 1].pos[0], y: snapped[snapped.length - 1].pos[1] }
    viaSnaps.value = snapped.slice(1, -1).map(n => ({ x: n.pos[0], y: n.pos[1] }))

    const found = medEndepunktSlakk(
      rg, snapped.map(n => n.id), rutePref.value.slakkM,
      () => planRoutesThrough(rg, snapped.map(n => n.id), ruteOpts()),
    )
    if (!found.length) {
      error.value = 'Fant ingen rute mellom punktene'
      return
    }
    routes.value = found
  }

  /**
   * Bekreft startpunkt (A). Er målet alt satt (long-press-inngangen) → beregn
   * ruter A→B og gå til 'showing'. Er målet ikke satt (snarvei-inngangen, som
   * plukker start FØR mål) → gå videre til mål-plukk (pickingDest).
   * @param {{x:number,y:number}} svgPoint
   * @param {SVGElement} svgElement
   * @param {{startOnWater?:boolean}} opts
   */
  function confirmStart(svgPoint, svgElement, opts = {}) {
    error.value = ''
    routes.value = []
    selectedRouteIdx.value = 0
    startSnap.value = null
    destSnap.value = null
    viaSnaps.value = []
    via.value = []

    // Startpunkt i vann → ingen rute, og ikke sett start (så ingen villedende
    // markør tegnes midt i vannet). Caller avgjør vann-treff (DOM-avhengig).
    if (opts.startOnWater) {
      start.value = null
      error.value = 'Fant ingen rute – startpunktet er i vann'
      mode.value = 'showing'
      return
    }

    start.value = { svgX: svgPoint.x, svgY: svgPoint.y }
    if (svgElement) lastSvg = svgElement

    // Snarvei-inngang: målet er ikke satt ennå → sikt det inn nå.
    if (!destination.value) {
      mode.value = 'pickingDest'
      return
    }

    // Long-press-inngang: målet er alt satt → beregn og vis.
    mode.value = 'showing'
    if (!lastSvg || !destination.value) {
      error.value = 'Mangler kartdata'
      return
    }
    recompute()
  }

  // Gå til via-plukk-modus (crosshair). Kalles av «+ Via»-knappen.
  function beginAddVia() {
    if (!canAddVia.value) return
    mode.value = 'pickingVia'
  }

  // Bekreft et via-punkt (skjermsenteret). Legges til i rekkefølge og ruten
  // reberegnes. Går tilbake til 'showing'.
  function confirmVia(svgPoint, svgElement) {
    mode.value = 'showing'
    if (via.value.length >= MAX_VIA) return
    if (svgElement) lastSvg = svgElement
    via.value = [...via.value, { svgX: svgPoint.x, svgY: svgPoint.y }]
    recompute()
  }

  function removeVia(index) {
    if (index < 0 || index >= via.value.length) return
    via.value = via.value.filter((_, i) => i !== index)
    recompute()
  }

  function clearVia() {
    if (!via.value.length) return
    via.value = []
    recompute()
  }

  function selectRoute(idx) {
    if (idx >= 0 && idx < routes.value.length) selectedRouteIdx.value = idx
  }

  // «Bruk rute»: gå til following-modus med valgt rute. Ruteforslag/via/snaps
  // beholdes urørt så «Til forslag» (stopFollowing) er gratis.
  function follow() {
    if (mode.value !== 'showing' || !routes.value.length || error.value) return
    mode.value = 'following'
  }

  // En lagret sti følges uten å regnes ut på nytt: geometrien ER stien. Start,
  // mål og via settes fra oppskriften, så deling, 3D og chatten leser den som
  // enhver annen rute i følge-modus.
  function brukLagret({ coordinates, lengthM, isLoop: loop = false, start: a = null, maal = null, via: v = [] }) {
    if (!coordinates?.length) return
    cancel()
    const fra = a ?? { svgX: coordinates[0][0], svgY: coordinates[0][1] }
    const til = loop ? fra : (maal ?? { svgX: coordinates.at(-1)[0], svgY: coordinates.at(-1)[1] })
    isLoop.value = !!loop
    start.value = fra
    destination.value = til
    via.value = v ?? []
    routes.value = [{ coordinates, lengthM, costM: lengthM }]
    selectedRouteIdx.value = 0
    mode.value = 'following'
  }

  function stopFollowing() {
    if (mode.value !== 'following') return
    mode.value = 'showing'
  }

  // Estimert gangtid. Basis er flat gange 4 km/t; med høydeprofil (DEM-sampla
  // ascent/descent langs ruta) legges Naismith-tillegg på, så 1,5 km med 450
  // stigningsmeter estimeres ~67 min i stedet for urealistiske 22. Uten profil
  // (kart uten DEM) faller vi tilbake til ren distanse som før.
  function estWalkMinutes(lengthM, climb = null) {
    let min = lengthM / WALK_M_PER_MIN
    if (climb) {
      min += (climb.ascent || 0) / ASCENT_M_PER_MIN
      min += (climb.descent || 0) / DESCENT_M_PER_MIN
    }
    return Math.max(1, Math.round(min))
  }

  return {
    mode, active, blocking, isLoop, destination, start, via, routes, selectedRouteIdx, error, diag,
    snapNote,
    startSnap, destSnap, viaSnaps, directDistanceM, canAddVia, MAX_VIA,
    begin, beginLoop, beginPickStart, confirmDest, beginPickLoop, confirmLoopOrigin,
    cancel, confirmStart, beginAddVia, confirmVia, removeVia, clearVia,
    selectRoute, follow, stopFollowing, brukLagret, estWalkMinutes,
    // Eksponert for MapView: DEM-en kan komme etter at ruta er beregnet, og
    // grafen må da bygges på nytt med terreng-regelen.
    recompute,
  }
}

<script setup>
// Skjemaet for «Nytt turkart»: søk/GPS, senter, bredde, ekvidistanse, format og
// mini-forhåndsvisning — pluss del-kart-banneret. Trukket ut av MapPickerView
// (v2.4.16) fordi hovedmenyens «+» nå åpner det samme skjemaet som modal.
// Ruten /nytt består: den er inngangen for delte kart-lenker (?share=…).
//
// Verten eier ramme og scroll; her ligger innholdet. «Lag turkart» navigerer til
// det nye kartet, og verten rives ned av rute-endringen.
import { ryddForeldreloseFliser } from '../lib/tileCache.js'
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useNominatim } from '../composables/useNominatim.js'
import { useSpeechInput } from '../composables/useSpeechInput.js'
import { useUiTextScale } from '../composables/useUiTextScale.js'
import { useSearchKeyboard } from '../composables/useSearchKeyboard.js'
import { bboxFromCenter, PRINT_ASPECT } from '../lib/kartUtsnitt.js'
import { buildMapFromCenter, forhaandshentKartdata } from '../lib/byggKart.js'
import { lesStrekQuery } from '../lib/turStrekLink.js'
import { turTilBrukerdata } from '../lib/gpxImport.js'
import { bestillArk } from '../composables/useLagredeStier.js'
import { varmKartNett } from '../lib/varmNett.js'
import { minEquidistanceForWidthKm, EQUIDISTANSE_VALG, EQUIDISTANSE_M, breddeHintFor } from '../lib/equidistanceRules.js'
import { probeDensityCached } from '../lib/densityProbe.js'
import { tetthetsBeslutning, tetthetsBegrunnelse, BREDDE_MIN_KM, BREDDE_MAKS_KM } from '../lib/mapDensityRules.js'
import { DEFAULT_MAP_WIDTH_KM } from '../composables/useMapSizePreference.js'
import { reverseGeocode } from '../lib/geocode.js'
import { tileMosaic, zoomForKm, metersPerPixel } from '../lib/tileBackground.js'
import { usePwaInstall } from '../composables/usePwaInstall.js'
import { t } from '../lib/i18n.js'
import { DEMOKART_SENTER } from '../lib/demokart.js'
import { kjentPosisjon } from '../lib/kjentPosisjon.js'
import { gpsFeilTekst, GPS_IKKE_STOTTET } from '../lib/gpsFeil.js'
import { mikrofonFeilForklaring } from '../lib/mikrofonFeil.js'
import GpsFeilVarsel from './GpsFeilVarsel.vue'

const router = useRouter()
const route = useRoute()
const { uiTextScale } = useUiTextScale()

// v9.1.x: PWA-install fra del-kart-banneret. Hvis mottakeren ikke alt
// kjører appen i standalone-modus tilbyr vi å installere den når de
// genererer det delte kartet — gir fullskjerm + offline.
const { canInstall, isStandalone, promptInstall } = usePwaInstall()
const installRequested = ref(false)   // checkbox i del-kart-banneret
const showInstallInfo = ref(false)    // info-tooltip toggle

// Brukes når posisjonen ikke er kjent (se `startDerDuEr`).
const DEFAULT_CENTER = DEMOKART_SENTER

const center = ref({ ...DEFAULT_CENTER })
// Halv-bredde av bbox i km (E/V). Kart blir 2*halfKm bredt. Spennet er
// BREDDE_MIN_KM–BREDDE_MAKS_KM = 2–16 km, altså halfKm 1–8 — pinch og hjul
// klampes til de samme endene som slideren.
const HALV_MIN = BREDDE_MIN_KM / 2
const HALV_MAKS = BREDDE_MAKS_KM / 2
const halfKm = ref(DEFAULT_MAP_WIDTH_KM / 2)
// Høydekurve-intervall, 5/10/20/25/50 m. Startverdien utledes av standard-bredden
// framfor å stå som et tall her: skrevet av hånd ble den stående på 20 m da
// standarden ble 10 km, og watch(minEquidistance) fyrer bare når minimumet
// ENDRES — altså aldri, ved mount.
const equidistanceM = ref(minEquidistanceForWidthKm(DEFAULT_MAP_WIDTH_KM))
const customName = ref('')

// Format-velger (trippel toggle). Styrer utsnittets høyde/bredde-forhold;
// bredden styres uansett av slideren, høyden utledes av valgt aspekt.
//   'square'   → kvadrat (aspect = 1) — default
//   'staaende' → stående A-format (√2 ≈ 1,4142)
//   'liggende' → liggende A-format (1/√2 ≈ 0,7071)
// Lista er den samme som i useMapSizePreference (MAP_FORMAT_OPTIONS) — se
// v6.5.46-merknaden der for hvorfor skjerm-aspektet og undertekstene falt bort.
const FORMAT_OPTIONS = [
  { value: 'square',   label: 'Kvadratisk', b: 22, h: 22, kurver: 'M1 14c4-5 7 2 10-2s6-6 10-3M5 21c2-3 5-4 8-3' },
  { value: 'staaende', label: 'Stående',    b: 18, h: 25, kurver: 'M1 15c3-5 6 2 8-2s5-5 8-3M4 24c2-3 4-4 7-3' },
  { value: 'liggende', label: 'Liggende',   b: 25, h: 18, kurver: 'M1 11c5-5 8 2 12-2s7-5 11-3M6 17c2-3 6-4 9-3' },
]
const format = ref('square')
// «Del kart og sted»-invitasjoner bærer avsenderens aspekt (?asp=) så
// mottakeren bygger samme utsnitt-FORM — ikke sitt eget skjermaspekt, som på
// mobil (~2.1) kunne doble arealet og fryse byggingen. Nullstilles hvis
// brukeren aktivt velger et annet format.
const inviteAspect = ref(null)
watch(format, () => { inviteAspect.value = null })
const effectiveAspect = computed(() => {
  if (inviteAspect.value) return inviteAspect.value
  if (format.value === 'staaende') return PRINT_ASPECT
  if (format.value === 'liggende') return 1 / PRINT_ASPECT
  return 1
})

// v8.5.1: Sentrer på GPS. Forhindrer at brukeren ender med et kart sentrert
// på Nominatim-koordinaten for stedsnavnet (som kan ligge en stund vekk fra
// hvor brukeren faktisk står), og dermed får GPS-prikken utenfor sitt eget
// kart når de bruker det. Ingen watcher — én engangs hent på request.
const gpsState = ref({ status: 'idle', error: null })  // idle | locating | ok | error
// Når GPS-oppslaget ikke finner et navngitt sted skjuler vi «Sentrum av kart»-
// boksen helt: kartet får uansett navn («Min posisjon») + dato fra byggeflyten,
// og et tomt navnefelt gir bare støy. Settes tilbake så snart et navn finnes
// (GPS med treff, eller et valgt søketreff).
const nameHidden = ref(false)

async function onCenterOnMe() {
  if (controlsLocked.value) return
  if (!navigator.geolocation) {
    gpsState.value = { status: 'error', error: GPS_IKKE_STOTTET }
    return
  }
  gpsState.value = { status: 'locating', error: null }
  let pos
  try {
    pos = await new Promise((resolve, reject) =>
      navigator.geolocation.getCurrentPosition(resolve, reject,
        { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }))
  } catch (err) {
    gpsState.value = { status: 'error', error: gpsFeilTekst(err.code) }
    return
  }
  const lat = pos.coords.latitude
  const lon = pos.coords.longitude
  // Slå opp nærmeste stedsnavn så kartet får et gjenkjennelig navn (samme flyt
  // som forsidens «Lag kart der jeg er»). Best-effort: feiler oppslaget eller
  // finnes ingen navngitt plass, skjuler vi navnefeltet.
  let placeName = null
  try {
    const rev = await reverseGeocode(lat, lon)
    if (rev?.placeLabel) placeName = rev.placeLabel
  } catch { /* behold null → skjul feltet */ }
  if (placeName) {
    customName.value = placeName
    center.value = { lat, lon, name: placeName }
    nameHidden.value = false
  } else {
    customName.value = ''
    center.value = { lat, lon, name: 'Min posisjon' }
    nameHidden.value = true
  }
  gpsState.value = { status: 'ok', error: null }
}

// Er GPS alt tillatt, åpner skjemaet der brukeren er. Kalles bare når det ikke
// utløser et tillatelsesspørsmål, og en feil er stille: ingen har trykket.
async function startDerDuEr() {
  const urort = () => center.value.lat === DEFAULT_CENTER.lat && center.value.lon === DEFAULT_CENTER.lon
    && !customName.value && !bygger.value
  const pos = await kjentPosisjon(() => { gpsState.value = { status: 'locating', error: null } })
  if (gpsState.value.status === 'locating') gpsState.value = { status: 'idle', error: null }
  if (!pos || !urort()) return
  center.value = { ...pos, name: 'Min posisjon' }
  nameHidden.value = true
  const her = center.value
  const sted = await reverseGeocode(pos.lat, pos.lon).catch(() => null)
  if (!sted?.placeLabel || center.value !== her || bygger.value) return
  her.name = sted.placeLabel
  customName.value = sted.placeLabel
  nameHidden.value = false
}

const shareInvite = ref(null) // { hl } — del-flyt fra delingslenke

// Et delt kart (shareInvite) låser alle utsnitt-valg (sted, navn, størrelse,
// ekvidistanse, preview drag/pinch). Poenget med deling er at mottakeren ser
// nøyaktig det samme som senderen — «se det jeg ser» — så bbox, størrelse og
// ekvidistanse skal ikke kunne endres.
const controlsLocked = computed(() => shareInvite.value !== null)

// Forhåndsvisningen er en gest-flate midt i et skjema man ruller gjennom. AV (standard)
// er den et bilde (`touch-auto`, siden ruller); PÅ fanger den gesten.
const justerUtsnitt = ref(false)
// Delte kart låser utsnittet uansett — der skal bryteren ikke engang stå.
const previewLaast = computed(() => controlsLocked.value || !justerUtsnitt.value)

const lockedSearchPlaceholder = computed(() => t('picker.searchLockedPlaceholderShared'))
const lockedPreviewHint = computed(() => t('picker.previewLockedHintShared'))

function dismissShareInvite() {
  shareInvite.value = null
  installRequested.value = false
  showInstallInfo.value = false
  router.replace({ name: 'kart-nytt', query: {} })
}

// Del-flyt: URL har ?lat=&lon= (+ optional km/eq/hl). Pre-populerer feltene
// og returnerer en "shareInvite" struct som rendrer et beskjedent banner.
// Returner { hl } slik at generateMap kan forwarde highlight til MapView.
function parseShareInvite() {
  const q = route.query
  if (!q || !q.lat || !q.lon) return null
  const lat = parseFloat(q.lat)
  const lon = parseFloat(q.lon)
  const km = parseFloat(q.km)
  const eq = parseFloat(q.eq)
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
  center.value = { lat, lon, name: q.hl ? String(q.hl).slice(0, 60) : '' }
  // Eldre delte lenker kan bære en bredde utenfor dagens spenn — klamp til det.
  if (Number.isFinite(km) && km > 0 && km <= 40) {
    halfKm.value = Math.min(Math.max(km, BREDDE_MIN_KM), BREDDE_MAKS_KM) / 2
  }
  // Klamp mot bredde-regelen HER — watch(minEquidistance) fyrer bare når
  // minimumet ENDRES, og ved mount står det allerede på standard-breddens
  // verdi. En lenke med en fin ekvidistanse og en stor bredde slapp derfor
  // gjennom og ga tette kurver + knauser på mottakerens store kart.
  if (Number.isFinite(eq) && EQUIDISTANSE_M.includes(eq)) {
    equidistanceM.value = Math.max(eq, minEquidistanceForWidthKm(halfKm.value * 2))
  }
  // Avsenderens aspekt (clampet til fornuftig spenn). Format-KNAPPEN settes
  // etter formen i lenka: et liggende ark skal ikke lyse opp «Stående», selv om
  // det er inviteAspect som faktisk bestemmer utsnittet. Rekkefølgen er
  // bevisst — format-watchen nullstiller inviteAspect, så den må settes sist.
  const asp = parseFloat(q.asp)
  format.value = Number.isFinite(asp) && asp < 1 ? 'liggende' : 'staaende'
  if (Number.isFinite(asp) && asp >= 0.3 && asp <= 3) {
    nextTick(() => { inviteAspect.value = asp })
  }
  if (q.hl) customName.value = String(q.hl).slice(0, 60)
  // «Del kart og sted»: slat/slon er stedets eksakte koordinater. Forwardes
  // til MapView så mottakeren får en rosa markering på nøyaktig samme punkt.
  const slat = parseFloat(q.slat)
  const slon = parseFloat(q.slon)
  const hasPlace = Number.isFinite(slat) && Number.isFinite(slon)
  // «Del rundtur» / 3D-turlenke (MCP-ens tur3dUrl): olat/olon (origo) +
  // rtv (vendepunkt/via) og/eller dlat/dlon (A→B-mål) + ri (valgt rute) +
  // v3d=1 (åpne 3D automatisk). Forwardes til MapView som gjenskaper turen.
  const olat = parseFloat(q.olat)
  const olon = parseFloat(q.olon)
  const dlat = parseFloat(q.dlat)
  const dlon = parseFloat(q.dlon)
  const hasDest = Number.isFinite(dlat) && Number.isFinite(dlon)
  const hasRoundTrip = Number.isFinite(olat) && Number.isFinite(olon) && (!!q.rtv || hasDest)
  // tn = turnavn fra tur-lenken (MCP / «Del rundtur»): kartet bygges med dette
  // navnet i stedet for «Uten navn». hl (delt sted) vinner hvis begge finnes.
  if (hasRoundTrip && !q.hl && typeof q.tn === 'string' && q.tn.trim()) {
    customName.value = q.tn.trim().slice(0, 60)
  }
  // En delt lagret tur bærer selve streken (lib/turStrekLink.js).
  const strek = lesStrekQuery(q)
  if (strek) customName.value = strek.navn
  // Navnebasert tur fra Lende-chat (lag_kart med turFraNavn/turTilNavn):
  // kartet finnes ikke ennå, så NAVNENE følger med gjennom byggingen og løses
  // mot kartets egen søkeindeks i MapView når stiene er på plass.
  const tfn = typeof q.tfn === 'string' ? q.tfn.trim().slice(0, 60) : ''
  const ttn = typeof q.ttn === 'string' ? q.ttn.trim().slice(0, 60) : ''
  const hasNameTour = !!tfn && !!ttn
  return {
    hl: q.hl ? String(q.hl).slice(0, 60) : null,
    strek,
    hasNameTour,
    tfn: hasNameTour ? tfn : null,
    ttn: hasNameTour ? ttn : null,
    slat: hasPlace ? slat : null,
    slon: hasPlace ? slon : null,
    hasPlace,
    hasRoundTrip,
    olat: hasRoundTrip ? olat : null,
    olon: hasRoundTrip ? olon : null,
    rtv: hasRoundTrip && q.rtv ? String(q.rtv) : null,
    ri: hasRoundTrip && q.ri != null ? String(q.ri) : null,
    dlat: hasRoundTrip && hasDest ? dlat : null,
    dlon: hasRoundTrip && hasDest ? dlon : null,
    v3d: hasRoundTrip && String(q.v3d) === '1' ? '1' : null,
  }
}

const EQUIDISTANCE_OPTIONS = EQUIDISTANSE_VALG

// v10.1.x: minste tillatte ekvidistanse skaleres med bbox-bredde. Tett
// kontur-rendering er meningsløst på store kart (overlappende streker, rotete
// kart uten lesbarhet). Tabellen — og teksten som forklarer hvorfor et valg er
// grået ut — deles med Innstillinger og MCP-serverens bygg_kart
// (lib/equidistanceRules).
const minEquidistance = computed(() => minEquidistanceForWidthKm(halfKm.value * 2))
const widthHintFor = breddeHintFor

// Slideren holder INDEKSEN i lista; en verdi under bredde-gulvet klemmes opp,
// så håndtaket stopper der gulvet går i stedet for å love en verdi som ikke
// bygges.
const ekviIndeks = computed({
  get: () => Math.max(0, EQUIDISTANCE_OPTIONS.findIndex((o) => o.value === equidistanceM.value)),
  set: (i) => {
    const v = EQUIDISTANCE_OPTIONS[i]?.value ?? equidistanceM.value
    equidistanceM.value = Math.max(v, minEquidistance.value)
  },
})
// Ikke v-model: klemmes verdien tilbake til den den alt hadde, endres ingen
// reaktiv verdi, og håndtaket ville blitt stående under gulvet.
function settEkvi(e) {
  ekviIndeks.value = Number(e.target.value)
  e.target.value = ekviIndeks.value
}
const ekviHint = computed(() => {
  const sperret = EQUIDISTANCE_OPTIONS.filter((o) => o.value < minEquidistance.value)
  if (!sperret.length) return ''
  const v = sperret[sperret.length - 1].value
  return widthHintFor(v).replace(/^Krever/, `${v} m krever`)
})

// Med tastaturet oppe er det bare en stripe igjen av skjemaet, og en fast
// bunnknapp tar halvparten av den. index.html ber om
// interactive-widget=resizes-content, så innerHeight krymper SAMMEN med
// visualViewport og differansen mellom dem er null på Android. Vi måler
// derfor mot den største høyden sett på denne bredden.
const tastaturOppe = ref(false)
let fullHoyde = 0
let fullBredde = 0
function maalTastatur() {
  const vv = window.visualViewport
  const h = vv ? vv.height : window.innerHeight
  if (window.innerWidth !== fullBredde) { fullBredde = window.innerWidth; fullHoyde = 0 }
  fullHoyde = Math.max(fullHoyde, h, window.innerHeight)
  const el = document.activeElement
  const skriver = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')
    && !['range', 'checkbox', 'radio', 'button'].includes(el.type)
  tastaturOppe.value = skriver && fullHoyde - h > 140
}
onMounted(() => {
  maalTastatur()
  window.visualViewport?.addEventListener('resize', maalTastatur)
  window.addEventListener('resize', maalTastatur)
  document.addEventListener('focusin', maalTastatur)
  document.addEventListener('focusout', maalTastatur)
})
onBeforeUnmount(() => {
  previewMaaler?.disconnect()
  window.visualViewport?.removeEventListener('resize', maalTastatur)
  window.removeEventListener('resize', maalTastatur)
  document.removeEventListener('focusin', maalTastatur)
  document.removeEventListener('focusout', maalTastatur)
})

// Auto-bump ekvidistanse n&aring;r bredde &oslash;kes forbi en grense og
// gjeldende valg blir ulovlig.
watch(minEquidistance, (minEq) => {
  if (equidistanceM.value < minEq) {
    equidistanceM.value = minEq
  }
})

// ── Datatetthet: rådgivende bredde-tak ─────────────────────────────────────
// Samme innstilling gir 448 KB i Lierne og 5,2 MB i Oslo sentrum. Vi sonderer
// datamengden i utsnittet (billig Overpass-telling, ingen geometri) og viser
// hva som er anbefalt her. Taket er RÅDGIVENDE: brukeren kan dra forbi, og da
// bygges kartet i den bredden hen ba om — samme holdning som ekvidistanse-
// reglene, der et lagret valg beholdes og bare klampes når det må.
const tetthetProbe = ref(null)      // { counts, arealKm2, perKm2 } | null
const tetthetLaster = ref(false)
let tetthetToken = 0

const tetthetBeslutning = computed(() => tetthetsBeslutning(tetthetProbe.value, {
  breddeKm: halfKm.value * 2,
  aspect: effectiveAspect.value,
}))
const anbefaltMaksKm = computed(() => tetthetBeslutning.value?.maksBreddeKm ?? null)
const overAnbefalt = computed(() =>
  anbefaltMaksKm.value != null && halfKm.value * 2 > anbefaltMaksKm.value)
// Hvor stor del av slider-sporet som ligger OVER det anbefalte taket, i prosent
// fra høyre. Regnes av bredde-spennet og ikke av faste tall — sonen bommet på
// grensa den skulle vise første gang endene flyttet seg.
const amberAndel = computed(() => {
  const maks = anbefaltMaksKm.value
  if (maks == null) return 0
  const andel = (maks - BREDDE_MIN_KM) / (BREDDE_MAKS_KM - BREDDE_MIN_KM)
  return Math.min(100, Math.max(0, 100 - andel * 100))
})
const tetthetTekst = computed(() => {
  const b = tetthetBeslutning.value
  if (!b) return ''
  return tetthetsBegrunnelse(b.indeks, b.maksBreddeKm)
})

// Sonder når SENTERET flyttes — ikke når slideren dras. Tettheten er per km²
// og endrer seg lite med utsnittet, så én måling per sted er nok.
watch([() => center.value.lat, () => center.value.lon], async ([lat, lon]) => {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return
  const token = ++tetthetToken
  tetthetProbe.value = null
  tetthetLaster.value = true
  try {
    // Sonder på STANDARD-bredden, ikke gjeldende slider-verdi, så indeksen
    // (per km²) er sammenlignbar uansett hvor slideren står.
    const bbox = bboxFromCenter(lat, lon, DEFAULT_MAP_WIDTH_KM / 2, 1)
    const p = await probeDensityCached(bbox)
    if (token === tetthetToken) tetthetProbe.value = p
  } finally {
    if (token === tetthetToken) tetthetLaster.value = false
  }
}, { immediate: true })

const { query, results, isSearching, error: searchError } = useNominatim()

// Tale-til-tekst for stedssøket (skjules der nettleseren ikke støtter det).
const { isSupported: micSupported, isListening: micListening, error: micError, toggle: toggleMic } =
  useSpeechInput({ onResult: (t) => { query.value = t; micError.value = null } })

// GPS-snarveien er nå en grønn pin integrert i søkefeltet (samme som forsiden),
// ikke lenger en egen full-bredde-knapp under feltet. Høyre-padding + spinner-
// plassering avhenger av hvor mange kontroll-knapper som faktisk vises.
const supportsGeolocation = typeof navigator !== 'undefined' && !!navigator.geolocation
const rightControlCount = computed(() =>
  controlsLocked.value ? 0 : (supportsGeolocation ? 1 : 0) + (micSupported.value ? 1 : 0))
// v6.5.45: den grønne knappen er 36 px, altså lik mikrofonen. To knapper måler
// 36 + 4 + 36 + 6 = 82 px, én måler 42 px.
const searchRightPad = computed(() =>
  rightControlCount.value === 2 ? 'pr-22' : rightControlCount.value === 1 ? 'pr-13' : 'pr-3')
const spinnerRight = computed(() =>
  rightControlCount.value === 2 ? 'right-[5.5rem]' : rightControlCount.value === 1 ? 'right-[3rem]' : 'right-3')

const showResults = computed(() =>
  query.value.trim().length >= 2 && (results.value.length > 0 || isSearching.value)
)

function selectResult(r) {
  center.value = { lat: r.lat, lon: r.lon, name: r.shortName }
  customName.value = r.shortName
  nameHidden.value = false
  query.value = ''
  results.value = []
}

// Tastaturnavigasjon (desktop): pil ned/opp markerer, Enter velger, Escape
// nullstiller søkefeltet. Fokus blir i input-en så Escape alltid virker.
const { activeIndex: searchActiveIndex, onKeydown: onSearchKeydown } = useSearchKeyboard(results, {
  onSelect: selectResult,
  onClear: () => { query.value = ''; results.value = [] },
  optionId: (i) => `mappicker-opt-${i}`,
})

const sizeKm = computed(() => (halfKm.value * 2).toFixed(1))
// Høyde i km (N/S-strekk) for label-en — bredde × høyde, ikke kvadrat lenger.
const sizeHeightKm = computed(() => (halfKm.value * 2 * effectiveAspect.value).toFixed(1))

// 'idle' | 'fetching' | 'building' | 'saving' | 'error'
const buildState = ref('idle')
const buildError = ref(null)
const buildProgress = ref('')
const bygger = computed(() => buildState.value !== 'idle' && buildState.value !== 'error')

// Når utsnittet har stått stille et par sekunder, hentes OSM-flisene og
// probe-DEM-et inn i cachene bygget leser fra. Standardsenteret varmes ikke —
// det er der skjemaet åpner, ikke noe brukeren har valgt.
const FORHAAND_RO_MS = 2000
let forhaandTimer = null
let forhaandStopp = null
// `slipp`: bygget har startet og deler de pågående hentingene (se `underveis`
// i osmFlisFetcher og demTileCache) — da skal de få gå ferdig.
function stoppForhaand({ slipp = false } = {}) {
  clearTimeout(forhaandTimer)
  if (!slipp) forhaandStopp?.abort()
  forhaandStopp = null
}
function planleggForhaand() {
  stoppForhaand()
  if (bygger.value || navigator.connection?.saveData || navigator.onLine === false) return
  const c = center.value
  if (c.lat === DEFAULT_CENTER.lat && c.lon === DEFAULT_CENTER.lon) return
  forhaandTimer = setTimeout(() => {
    forhaandStopp = new AbortController()
    forhaandshentKartdata({
      center: { lat: c.lat, lon: c.lon },
      halfKm: halfKm.value,
      aspect: effectiveAspect.value,
      signal: forhaandStopp.signal,
    }).catch(() => {})
  }, FORHAAND_RO_MS)
}
watch([() => center.value.lat, () => center.value.lon, halfKm, effectiveAspect], () => planleggForhaand())
onMounted(varmKartNett)
onBeforeUnmount(() => stoppForhaand())

async function generateMap() {
  stoppForhaand({ slipp: true })

  // v9.1.x: Hvis mottakeren har huket av «Installer kartappen» i del-kart-
  // banneret, trigg install-prompten først (best-effort). Vi venter på
  // brukerens valg og bygger kartet uansett utfall — på iOS/uten støtte er
  // canInstall false og vi går rett videre.
  if (installRequested.value && canInstall.value) {
    try { await promptInstall() } catch { /* avvist / utilgjengelig — bygg likevel */ }
  }

  buildState.value = 'fetching'
  buildError.value = null
  buildProgress.value = `Henter kartdata for ${sizeKm.value} × ${sizeKm.value} km …`

  try {
    await ryddForeldreloseFliser()
    const navn = customName.value.trim() || center.value.name || 'Uten navn'
    const strek = shareInvite.value?.strek
    const strekData = strek ? turTilBrukerdata(strek) : null
    const { id } = await buildMapFromCenter({
      center: center.value,
      halfKm: halfKm.value,
      aspect: effectiveAspect.value,   // følg previewen (A-format når «tilpass til utskrift» er på)
      equidistanceM: equidistanceM.value,
      navn,
      terrainFirst: true,   // vis terreng straks, fyll inn OSM i bakgrunnen
      // Sonderingen er allerede gjort (slider-taket) — send den med så vi ikke
      // måler to ganger. `klampBredde: false`: her HAR brukeren sett taket og
      // valgt bredde selv, og det valget skal respekteres. Detaljnivået justeres
      // fortsatt, så kartet holder seg responsivt.
      probe: tetthetProbe.value,
      klampBredde: false,
      // Chattens egne bestillinger bruker samme lenkeform, men er ikke delt.
      ...(shareInvite.value && !autoBuild.value
        ? { brukerdata: (ark) => ({ ...strekData?.(ark), importertFra: { type: 'lenke' } }) } : {}),
      onProgress: (msg) => {
        buildProgress.value = msg
        // Heuristikk for state-overgang basert på status-tekst — beholder
        // tidligere oppførsel der buildState gikk fetching → building → saving.
        if (msg.startsWith('Bygger')) buildState.value = 'building'
        else if (msg.startsWith('Lagrer')) buildState.value = 'saving'
      },
    })
    // v8.10.0: Forwarde delings-highlight slik at mottaker ser samme markering
    // som sender hadde valgt. Brukes når shareInvite er aktiv (ikke
    // utfordrings-share).
    const nav = { name: 'kart-vis', params: { id } }
    const inv = shareInvite.value
    if (strek) bestillArk(id, 'folg')
    if (inv?.hl || inv?.hasPlace || inv?.hasRoundTrip || inv?.hasNameTour) {
      nav.query = {}
      if (inv.hl) nav.query.hl = inv.hl
      if (inv.hasNameTour) {
        nav.query.tfn = inv.tfn
        nav.query.ttn = inv.ttn
        if (String(route.query.v3d) === '1') nav.query.v3d = '1'
      }
      if (inv.hasPlace) { nav.query.slat = String(inv.slat); nav.query.slon = String(inv.slon) }
      if (inv.hasRoundTrip) {
        nav.query.olat = String(inv.olat)
        nav.query.olon = String(inv.olon)
        if (inv.rtv) nav.query.rtv = inv.rtv
        if (inv.ri != null) nav.query.ri = inv.ri
        if (inv.dlat != null) { nav.query.dlat = String(inv.dlat); nav.query.dlon = String(inv.dlon) }
        if (inv.v3d) nav.query.v3d = inv.v3d
      }
    }
    router.push(nav)
  } catch (e) {
    buildState.value = 'error'
    buildError.value = e.message ?? 'Bygging feilet'
    if (autoBuild.value) {
      autoBuild.value = false
      shareInvite.value = null
    }
  }
}

// ── Preview med ekte Kartverket-tiler som bakgrunn ─────────────────────────
const previewRef = ref(null)
const previewSize = ref({ w: 0, h: 0 })
// Zoom-en må romme den STØRSTE aksen (høyden ved portrett-aspekt) i den
// kvadratiske previewen, ellers stikker bbox-rammen utenfor toppen/bunnen.
const previewZoom = computed(() => zoomForKm(halfKm.value * 2 * effectiveAspect.value + 2))

// `clientWidth` og ikke `getBoundingClientRect`: modalen forstørrer teksten med
// `zoom`, og boksen måles da i skjermpiksler mens rammen plasseres i lagets egne.
function measurePreview() {
  const el = previewRef.value
  if (el) previewSize.value = { w: el.clientWidth, h: el.clientHeight }
}
let previewMaaler = null
const trang = computed(() => uiTextScale.value > 1.25)

// Flis-zoomen er trinnvis, så rammen i flisenes egne piksler er alt fra halve
// til dobbel previewbredde (14,5 km på z11 er 380 px — bredere enn hele
// previewen på en telefon, og rammen lå da utenfor bildet). Flislaget skaleres
// derfor så rammen alltid fyller RAMME_ANDEL av previewen.
const RAMME_ANDEL = 0.82
const rammeRaaPx = computed(() => {
  const mPerPx = metersPerPixel(center.value.lat, previewZoom.value)
  const widthM = halfKm.value * 2 * 1000
  return { w: widthM / mPerPx, h: widthM * effectiveAspect.value / mPerPx }
})
const previewSkala = computed(() => {
  const { w, h } = previewSize.value
  if (!w) return 1
  const storst = Math.max(rammeRaaPx.value.w, rammeRaaPx.value.h)
  return Math.max(0.15, Math.min(2.5, RAMME_ANDEL * Math.min(w, h) / storst))
})
const flislagPx = computed(() => ({
  w: previewSize.value.w / previewSkala.value,
  h: previewSize.value.h / previewSkala.value,
}))

const tiles = computed(() => {
  if (!previewSize.value.w) return []
  return tileMosaic(
    center.value.lat, center.value.lon,
    previewZoom.value, flislagPx.value
  )
})

// Kartverket-topo dekker bare Norge. Feiler en flis (utenfor dekning), skjul
// den så OSM-underlaget viser gjennom — slik blir svensk side ikke blank.
function onTopoTileError(e) {
  e.target.style.display = 'none'
}

// Pixel-størrelse av bbox-overlegget innen preview-en
const bboxOverlayPx = computed(() => {
  if (!previewSize.value.w) return { w: 0, h: 0 }
  return {
    w: rammeRaaPx.value.w * previewSkala.value,
    h: rammeRaaPx.value.h * previewSkala.value,
  }
})

// Pan + pinch på preview-en. Bruker drar kartet under den faste rammen.
// 1-touch (eller mus) = pan kartet (oppdaterer center.lat/lon). 2-touch
// = pinch-zoom (oppdaterer halfKm).
let lastDist = 0
let pinching = false
let panning = false
let panStart = null

function panShiftToCenter(dxPx, dyPx) {
  // Når kartet flyttes høyre med dxPx skal sentrum-punktet flyttes
  // VENSTRE i geografisk rom (kartet under flyttes til venstre).
  // I tile-rom: y øker nedover = lat synker.
  const el = previewRef.value
  const zoom = el?.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1
  const mPerPx = metersPerPixel(center.value.lat, previewZoom.value) / previewSkala.value / zoom
  const dLat = (dyPx * mPerPx) / 111111
  const dLon = -(dxPx * mPerPx) / (111111 * Math.cos(center.value.lat * Math.PI / 180))
  return { dLat, dLon }
}

function onPreviewTouchStart(e) {
  if (previewLaast.value) return
  if (e.touches.length === 2) {
    pinching = true
    panning = false
    lastDist = touchDist(e)
    e.preventDefault()
  } else if (e.touches.length === 1) {
    panning = true
    pinching = false
    panStart = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      lat: center.value.lat,
      lon: center.value.lon,
    }
  }
}
function onPreviewTouchMove(e) {
  if (previewLaast.value) return
  if (pinching && e.touches.length === 2) {
    e.preventDefault()
    const d = touchDist(e)
    const ratio = d / lastDist
    const next = halfKm.value / ratio
    halfKm.value = Math.max(HALV_MIN, Math.min(HALV_MAKS, next))
    lastDist = d
  } else if (panning && e.touches.length === 1 && panStart) {
    e.preventDefault()
    const dxPx = e.touches[0].clientX - panStart.x
    const dyPx = e.touches[0].clientY - panStart.y
    const { dLat, dLon } = panShiftToCenter(dxPx, dyPx)
    center.value = { ...center.value, lat: panStart.lat + dLat, lon: panStart.lon + dLon }
  }
}
function onPreviewTouchEnd(e) {
  if (e.touches.length < 2) pinching = false
  if (e.touches.length < 1) { panning = false; panStart = null }
}
function touchDist(e) {
  const dx = e.touches[0].clientX - e.touches[1].clientX
  const dy = e.touches[0].clientY - e.touches[1].clientY
  return Math.sqrt(dx * dx + dy * dy)
}

// Desktop: musedrag = pan
function onPreviewMouseDown(e) {
  if (previewLaast.value) return
  if (e.button !== 0) return
  panning = true
  panStart = {
    x: e.clientX, y: e.clientY,
    lat: center.value.lat, lon: center.value.lon,
  }
  e.preventDefault()
}
function onPreviewMouseMove(e) {
  if (previewLaast.value) return
  if (!panning || !panStart) return
  e.preventDefault()
  const dxPx = e.clientX - panStart.x
  const dyPx = e.clientY - panStart.y
  const { dLat, dLon } = panShiftToCenter(dxPx, dyPx)
  center.value = { ...center.value, lat: panStart.lat + dLat, lon: panStart.lon + dLon }
}
function onPreviewMouseUp() {
  panning = false
  panStart = null
}
// Desktop: scroll-hjul = zoom (pinch-ekvivalent)
function onPreviewWheel(e) {
  if (previewLaast.value) return
  e.preventDefault()
  const delta = e.deltaY > 0 ? 1.1 : 0.9
  const next = halfKm.value * delta
  halfKm.value = Math.max(HALV_MIN, Math.min(HALV_MAKS, next))
}

// Chat-bygging (lag_kart i Lende-chat): ?auto=1 sammen med utfylte felter
// starter byggingen direkte — samme progress-UI og videresending (hl/tur) som
// del-lenker, men uten invitasjonsbanner (dette er brukerens egen bestilling,
// ikke en delt lenke). Ved byggefeil slippes låsen så feltene kan justeres.
const autoBuild = ref(false)

onMounted(() => {
  shareInvite.value = parseShareInvite()
  if (shareInvite.value && String(route.query.auto) === '1') {
    autoBuild.value = true
    nextTick(() => generateMap())
  }
  if (!shareInvite.value) void startDerDuEr()
  previewMaaler = new ResizeObserver(measurePreview)
  previewMaaler.observe(previewRef.value)
})
</script>

<template>
<div class="flex flex-col">
  <!-- v8.10.0: Banner ved «Del kart»-lenke (uten utfordring). v9.1.x:
       utsnitt/størrelse/ekvidistanse er nå låst (controlsLocked) slik at
       mottakeren får en nøyaktig kopi — «se det jeg ser». ?hl=<navn>
       forwardes til MapView etter generering. Hvis appen ikke kjører i
       standalone-modus tilbys installasjon via checkbox under teksten. -->
  <div v-if="shareInvite && !autoBuild"
       class="relative mx-4 mt-4 rounded-xl border border-sky-300/40 bg-sky-500/10 px-4 py-3">
    <button @click="dismissShareInvite"
            :aria-label="t('share.invite.cancel')"
            class="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center
                   text-sky-200/70 hover:text-sky-100 hover:bg-sky-400/15
                   active:scale-95 transition">
      <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    </button>
    <div class="flex items-center gap-3 pr-8">
      <div class="shrink-0 w-10 h-10 rounded-full bg-sky-400/20 border border-sky-300/40
                  flex items-center justify-center text-sky-200">
        <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="18" cy="5" r="3"/>
          <circle cx="6" cy="12" r="3"/>
          <circle cx="18" cy="19" r="3"/>
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
        </svg>
      </div>
      <div class="flex-1 min-w-0">
        <div class="text-[13px] font-semibold text-sky-100">
          {{ shareInvite.hasRoundTrip || shareInvite.strek ? t('share.invite.titleRoundTrip')
             : shareInvite.hasPlace ? t('share.invite.titlePlace')
             : t('share.invite.title') }}
        </div>
        <div v-if="shareInvite.hl" class="text-[11px] text-sky-100/75 truncate">
          {{ t('share.invite.marking', { name: shareInvite.hl }) }}
        </div>
      </div>
    </div>
    <div class="mt-2 text-[11px] text-ink-2 leading-relaxed">
      {{ shareInvite.hasRoundTrip || shareInvite.strek ? t('share.invite.bodyRoundTrip')
         : shareInvite.hasPlace ? t('share.invite.bodyPlace')
         : t('share.invite.body') }}
    </div>

    <!-- v9.1.x: Install-hint. Vises kun når appen IKKE alt kjører som PWA
         (standalone). Checkbox endrer CTA til «Installer som app og lag
         kart»; info-knappen forklarer kort hva installasjon innebærer. -->
    <div v-if="!isStandalone" class="mt-3 pt-3 border-t border-sky-300/15">
      <label class="flex items-start gap-2.5 cursor-pointer">
        <input type="checkbox" v-model="installRequested"
               class="mt-0.5 w-4 h-4 shrink-0 accent-sky-400 cursor-pointer" />
        <span class="flex-1 text-[11px] text-sky-100/85 leading-relaxed">
          {{ t('share.invite.installCheckbox') }}
          <button type="button" @click.prevent="showInstallInfo = !showInstallInfo"
                  :aria-label="t('share.invite.installInfoLabel')"
                  :aria-expanded="showInstallInfo"
                  class="inline-flex items-center justify-center align-middle ml-1
                         w-4 h-4 rounded-full border border-sky-300/50 text-sky-200/90
                         text-[9px] font-bold leading-none active:scale-90 transition">
            i
          </button>
        </span>
      </label>
      <Transition name="fade">
        <div v-if="showInstallInfo"
             class="mt-2 ml-[26px] text-[10px] text-sky-100/60 leading-relaxed">
          {{ t('share.invite.installInfo') }}
        </div>
      </Transition>
    </div>
  </div>


  <!-- Søkefelt. v9.1.x: skjult i delingsmodus — mottakeren skal bare se og
       lage det delte kartet, ikke søke/velge sted. -->
  <div v-if="!shareInvite" class="pt-4 pb-3 relative z-20 hyphens-none" :class="trang ? 'px-2' : 'px-4'">
    <label for="mappicker-sok" class="text-ink-3 text-[11px] uppercase tracking-wide block mb-2">Sted, postnummer eller adresse</label>
    <div class="relative">
      <svg v-if="!trang" viewBox="0 0 24 24" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-4"
           fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.65" y2="16.65"/>
      </svg>
      <input id="mappicker-sok" :value="query" @input="query = $event.target.value" type="search" autocomplete="off" autocorrect="off"
             :readonly="controlsLocked" :disabled="controlsLocked"
             @keydown="onSearchKeydown"
             role="combobox" aria-autocomplete="list" :aria-expanded="showResults"
             aria-controls="mappicker-results"
             :aria-activedescendant="searchActiveIndex >= 0 ? `mappicker-opt-${searchActiveIndex}` : undefined"
             :placeholder="controlsLocked ? lockedSearchPlaceholder : trang ? 'Søk' : 'f.eks. Sognsvann, 0855, Vardåsen Asker'"
             :class="[trang ? 'pl-3' : 'pl-10', 'w-full py-3 rounded-xl bg-ink/[0.06] border border-ink/15',
                      'text-[14px] placeholder-ink/30 focus:bg-ink/12',
                      'focus:border-slate-300/50 transition disabled:opacity-50 disabled:cursor-not-allowed',
                      searchRightPad]" />
      <div v-if="isSearching"
           :class="['absolute top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-ink/15',
                    'border-t-ink/70 rounded-full animate-spin', spinnerRight]" />
      <!-- Kontroll-knapper: mikrofon (diktér søk) + GPS (sentrer på meg).
           Samme mønster som forsidens søkefelt — den grønne pinnen ligger
           ytterst til høyre. -->
      <div v-if="!controlsLocked" class="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
        <button v-if="micSupported" type="button" @click="toggleMic"
                :aria-label="micListening ? 'Stopp diktering' : 'Diktér søk (tale til tekst)'"
                :aria-pressed="micListening"
                :class="['w-9 h-9 rounded-lg flex items-center justify-center transition active:scale-95',
                         micListening ? 'bg-red-500/90 text-ink animate-pulse' : 'bg-ink/10 text-ink-2']">
          <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/>
            <path d="M19 10v1a7 7 0 0 1-14 0v-1"/><line x1="12" y1="19" x2="12" y2="22"/>
          </svg>
        </button>
        <button v-if="supportsGeolocation"
                @click="onCenterOnMe"
                :disabled="gpsState.status === 'locating'"
                aria-label="Sentrer kartet på min posisjon (GPS)"
                class="w-9 h-9 rounded-lg bg-aksent-700 text-on-aksent flex items-center justify-center
                       shadow-md active:scale-95 transition disabled:opacity-60">
          <svg v-if="gpsState.status === 'locating'"
               viewBox="0 0 24 24" class="w-5 h-5 animate-spin" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round">
            <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="10" r="3"/>
            <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Søkeresultater -->
    <!-- Treff-telling som live-region (v6.5.48). Lista er en listbox, og en
         listbox annonserer bare det som er MARKERT — så en skjermleser-bruker
         som skrev og ventet fikk ingen beskjed om at det kom fem treff, eller
         ingen. Teksten er sr-only; tallet står ikke i UI-et fra før. -->
    <div class="sr-only" role="status" aria-live="polite">
      <template v-if="isSearching">Søker …</template>
      <template v-else-if="showResults">{{ results.length }} treff</template>
    </div>
    <Transition name="fade">
      <div v-if="showResults" id="mappicker-results" role="listbox"
           :class="trang ? 'inset-x-2' : 'inset-x-4'" :style="{ maxHeight: `${50 / uiTextScale}dvh` }"
           class="absolute mt-1 rounded-xl bg-surface/98 backdrop-blur
                  border border-ink/10 shadow-2xl overflow-y-auto z-40">
        <div v-if="results.length === 0 && !isSearching"
             class="px-4 py-3 text-[13px] text-ink-4">Ingen treff</div>
        <button v-for="(r, index) in results" :key="r.id"
                :id="`mappicker-opt-${index}`" role="option"
                :aria-selected="index === searchActiveIndex"
                @click="selectResult(r)"
                @mousemove="searchActiveIndex = index"
                class="w-full text-left px-4 py-2.5 transition border-b
                       border-ink/8 last:border-0"
                :class="index === searchActiveIndex ? 'bg-ink/12' : 'active:bg-ink/10'">
          <div class="text-[13px] font-medium text-ink truncate">{{ r.shortName }}</div>
          <div class="text-[11px] text-ink-4 truncate">{{ r.name }}</div>
        </button>
      </div>
    </Transition>

    <div v-if="searchError" class="mt-2 text-[11px] text-slate-300">{{ searchError }}</div>

    <!-- En nektet eller mislykket posisjon MÅ sies: uten den står skjemaet igjen med Vardåsen som
         senter uten å si hvorfor. Teksten kommer fra `lib/gpsFeil.js` og
         `lib/mikrofonFeil.js`, delt med «Mine kart». -->
    <GpsFeilVarsel v-if="gpsState.error" :tekst="gpsState.error" class="mt-2"
                   @lukk="gpsState = { status: 'idle', error: null }" />
    <div v-if="micError"
         role="alert"
         class="mt-2 px-3 py-2.5 rounded-lg bg-orange-500/[0.12] border border-orange-400/35
                text-orange-100 text-[13px] leading-snug">{{ mikrofonFeilForklaring(micError) }}</div>
  </div>

  <!-- Kartets navn. Skjult i delingsmodus (navnet er låst til det delte kartet) og når GPS
       ikke fant et navngitt sted (nameHidden) — da får kartet navn + dato fra byggeflyten. -->
  <div v-if="!shareInvite && !nameHidden" class="pb-2" :class="trang ? 'px-2' : 'px-4'">
    <div class="rounded-xl bg-ink/[0.04] border border-ink/10 py-3" :class="trang ? 'px-3' : 'px-4'">
      <div class="text-[11px] text-ink-4 uppercase tracking-wide mb-1">Navn på kart</div>
      <input id="mappicker-navn" v-model="customName"
             type="text" placeholder="Hvor i lende?" aria-label="Navn på kartet"
             :readonly="controlsLocked"
             class="w-full bg-transparent text-[15px] font-semibold
                    placeholder-ink/25 read-only:opacity-70" />
    </div>
  </div>

  <!-- Skjemaets nedre halvdel. v6.5.28: forhåndsvisningen ligger ØVERST her,
       rett under navnet — utsnittet er hovedvalget, og de tre seksjonene under
       (Bredde, Høydekurver, Format) justerer det man allerede ser. Fram til nå
       lå den nederst, etter tre seksjoner man måtte scrolle forbi for å se hva
       de gjorde med kartet. -->
  <div class="pb-3 flex flex-col gap-3 hyphens-none" :class="trang ? 'px-2' : 'px-4'">
    <!-- Forhåndsvisningen står rett under navnet fordi den er det man faktisk bestemmer her;
         bredde, høydekurver og format er finjustering og følger etter. -->
    <div v-if="!shareInvite" class="text-ink-3 text-[11px] uppercase tracking-wide">
      <template v-if="controlsLocked">{{ lockedPreviewHint }}</template>
      <template v-else>Forhåndsvisning</template>
    </div>

    <!-- Porten for gest-flaten. AV som standard: previewen er en stor flate
         midt i et skjema man scroller gjennom, og på mobil traff hvert drag
         forbi den kartet i stedet for siden. Skjult ved delt kart — der er
         utsnittet låst uansett, og en bryter som ikke kan slås på er støy. -->
    <label v-if="!controlsLocked"
           class="-mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 cursor-pointer select-none">
      <input type="checkbox" v-model="justerUtsnitt" class="sr-only peer" />
      <span class="relative shrink-0 w-10 h-6 rounded-full bg-ink/15 border border-ink/20
                   transition-colors peer-checked:bg-aksent-500 peer-checked:border-aksent-400
                   peer-focus-visible:ring-2 peer-focus-visible:ring-aksent-400/50
                   after:content-[''] after:absolute after:top-1/2 after:-translate-y-1/2
                   after:left-[3px] after:w-[18px] after:h-[18px] after:rounded-full
                   after:bg-white peer-checked:after:bg-on-aksent after:shadow-md after:transition-transform
                   peer-checked:after:translate-x-[15px]"></span>
      <span class="flex-1 basis-32 text-[12px] text-ink-3 leading-snug">
        Flytt og zoom utsnittet direkte i kartet
      </span>
    </label>

    <!-- v8.2.2: preview-containeren er et kvadrat; netto-rammen (ROI) inni
         viser det FAKTISKE utsnittet — kvadrat, portrett eller A-format alt
         etter Format-valget (bboxOverlayPx følger effectiveAspect).
         Bruttokartet (tile-mosaikken) fyller hele kvadratet på 100% opacity —
         ingen lysegrå semitransparent maskering rundt netto-rammen. Netto-
         rammen er bare en stiplet kontur med subtilt fokus (drop-shadow +
         indre kant). -->
    <!-- Er utsnittet låst (`previewLaast`: delt kart ELLER bryteren av), skal touch/scroll
         over kartet rulle siden — derfor `touch-auto` ved lås og `touch-none` ellers.
         Touch-/wheel-handlerne early-returner på det samme. Previewen går ut til seksjonens
         kanter; med bryteren på ruller man siden fra seksjonene over og under. -->
    <div ref="previewRef" data-utsnitt-kart
         class="aspect-square rounded-xl bg-surface-2 border border-ink/10 overflow-hidden
                relative"
         :class="previewLaast
                 ? (controlsLocked ? 'cursor-not-allowed opacity-90 touch-auto' : 'touch-auto')
                 : 'cursor-move touch-none ring-2 ring-aksent-400/40'"
         @touchstart="onPreviewTouchStart"
         @touchmove="onPreviewTouchMove"
         @touchend="onPreviewTouchEnd"
         @touchcancel="onPreviewTouchEnd"
         @mousedown="onPreviewMouseDown"
         @mousemove="onPreviewMouseMove"
         @mouseup="onPreviewMouseUp"
         @mouseleave="onPreviewMouseUp"
         @wheel="onPreviewWheel">
      <!-- `max-w-none` er IKKE pynt: Tailwinds preflight setter
           `img { max-width: 100% }`, og flisene er absolutt plassert 256 px fra
           hverandre. Er containeren smalere enn 256 klemmes
           HVER flis inn til containerbredden mens posisjonene blir stående, så
           det står en svart renne mellom hver flisekolonne. Høyden er inline og
           uberørt, derfor er båndene loddrette og bare loddrette. -->
      <div class="absolute left-1/2 top-1/2 pointer-events-none"
           :style="{ width: flislagPx.w + 'px', height: flislagPx.h + 'px',
                     transform: `translate(-50%, -50%) scale(${previewSkala})` }">
      <!-- OSM-underlag: dekker globalt (også Sverige) så grensenære utsnitt
           ikke blir blanke der Kartverket-topo mangler. -->
      <img v-for="t in tiles" :key="'osm-' + t.url"
           :src="t.osmUrl" alt=""
           class="absolute max-w-none pointer-events-none select-none"
           :style="{ left: t.leftPx + 'px', top: t.topPx + 'px', width: '256px', height: '256px' }"
           draggable="false" />
      <!-- Ekte Kartverket-tiler OVER OSM. Tiles flyttes når bruker drar
           (center oppdateres → tile-mosaikken regenereres rundt ny lat/lon).
           Skjules ved feil (utenfor norsk dekning) → OSM-underlaget viser. -->
      <img v-for="t in tiles" :key="t.url"
           :src="t.url" alt=""
           class="absolute max-w-none pointer-events-none select-none"
           :style="{ left: t.leftPx + 'px', top: t.topPx + 'px', width: '256px', height: '256px' }"
           draggable="false" @error="onTopoTileError" />
      </div>

      <!-- Netto-frame fast i sentrum (portrett — følger skjerm-formatet så
           kartet fyller fullskjerm). Brukeren drar kartet UNDER rammen for å
           velge utsnitt. Pinch / scroll endrer størrelse. Ingen dark-mask
           rundt — bruttokartet skal være synlig på 100% opacity. -->
      <div data-utsnitt-ramme class="absolute pointer-events-none border-2 border-white rounded-sm
                  shadow-[0_0_0_2px_rgba(0,0,0,0.5)]"
           :style="{
             width:  bboxOverlayPx.w + 'px',
             height: bboxOverlayPx.h + 'px',
             left:   (previewSize.w - bboxOverlayPx.w) / 2 + 'px',
             top:    (previewSize.h - bboxOverlayPx.h) / 2 + 'px',
             transition: 'width 200ms cubic-bezier(0.2,0.8,0.2,1), height 200ms cubic-bezier(0.2,0.8,0.2,1)',
           }">
        <!-- Senter-kryss -->
        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none">
          <div class="absolute top-1/2 left-0 right-0 h-0.5 bg-ink/85 -translate-y-1/2 shadow-[0_0_2px_rgba(0,0,0,0.7)]"></div>
          <div class="absolute left-1/2 top-0 bottom-0 w-0.5 bg-ink/85 -translate-x-1/2 shadow-[0_0_2px_rgba(0,0,0,0.7)]"></div>
        </div>
      </div>

      <div v-if="!trang" class="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-surface text-[11px]
                  text-ink border border-ink/30 font-medium shadow-lg z-10 whitespace-nowrap">
        {{ sizeKm }} × {{ sizeHeightKm }} km
      </div>
      <div v-if="!trang" class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-surface/85 text-ink-2 text-[8px]
                  text-ink-2 border border-ink/15 leading-tight pointer-events-none whitespace-nowrap">
        © Kartverket
      </div>
    </div>
    <!-- Med stor tekst dekket merkene et hjørne av utsnittet, så de står under. -->
    <div v-if="trang" class="-mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
      <span class="text-[13px] text-ink font-medium whitespace-nowrap">{{ sizeKm }} × {{ sizeHeightKm }} km</span>
      <span class="text-[8px] text-ink-3 whitespace-nowrap">© Kartverket</span>
    </div>

    <!-- Slider for størrelse -->
    <div class="rounded-xl bg-ink/[0.04] border border-ink/10 py-3" :class="trang ? 'px-3' : 'px-4'">
      <div class="flex flex-wrap items-baseline justify-between gap-x-3 mb-2">
        <div id="mappicker-bredde-etikett"
             class="text-[11px] text-ink-4 uppercase tracking-wide">Bredde</div>
        <div class="text-[13px] font-medium tabular-nums whitespace-nowrap"
             :class="overAnbefalt ? 'text-orange-300' : ''">{{ sizeKm }} km</div>
      </div>
      <!-- Anbefalt-tak fra tetthets-sonderingen: sonen over taket tones ned så
           det er synlig HVOR grensen går, men slideren er ikke sperret — drar du
           forbi, bygges bredden du ba om. -->
      <div class="relative">
        <div v-if="anbefaltMaksKm != null && anbefaltMaksKm < BREDDE_MAKS_KM"
             class="absolute top-1/2 -translate-y-1/2 right-0 h-1.5 rounded-r bg-orange-400/25
                    border-r border-orange-300/40 pointer-events-none"
             :style="{ width: `${amberAndel}%` }"></div>
        <!-- aria-valuetext fordi input-en holder HALVBREDDEN mens skjermen viser
             hele: uten den leser skjermleseren «5» der det står «10 km». -->
        <input type="range" :min="HALV_MIN" :max="HALV_MAKS" step="0.25" v-model.number="halfKm" data-bredde-skyv
               aria-labelledby="mappicker-bredde-etikett"
               :aria-valuetext="`${sizeKm} km`"
               :disabled="controlsLocked"
               class="relative block w-full accent-slate-400 disabled:opacity-50 disabled:cursor-not-allowed" />
      </div>
      <div class="flex justify-between text-[10px] text-ink-4 mt-1 whitespace-nowrap">
        <span>{{ BREDDE_MIN_KM }} km</span><span>{{ (BREDDE_MIN_KM + BREDDE_MAKS_KM) / 2 }} km</span><span>{{ BREDDE_MAKS_KM }} km</span>
      </div>
      <div v-if="tetthetTekst" class="text-[10px] mt-1.5"
           :class="overAnbefalt ? 'text-orange-300/90' : 'text-ink-4'">
        {{ tetthetTekst }}<template v-if="overAnbefalt"> — bygges enklere for å holde seg responsivt</template>
      </div>
      <div v-else-if="tetthetLaster" class="text-[10px] text-ink-4 mt-1.5">Måler datamengden …</div>
    </div>

    <!-- Ekvidistanse-velger -->
    <div class="rounded-xl bg-ink/[0.04] border border-ink/10 py-3" :class="trang ? 'px-3' : 'px-4'">
      <div class="flex flex-wrap items-baseline justify-between gap-x-3 mb-2">
        <div id="mappicker-ekvi-etikett"
             class="text-[11px] text-ink-4 uppercase tracking-wide">Høydekurver</div>
        <div class="text-[13px] font-medium tabular-nums whitespace-nowrap">{{ trang ? '' : 'hver ' }}{{ equidistanceM }} m</div>
      </div>
      <input type="range" min="0" :max="EQUIDISTANCE_OPTIONS.length - 1" step="1"
             :value="ekviIndeks" @input="settEkvi" data-ekvi-skyv
             aria-labelledby="mappicker-ekvi-etikett"
             :aria-valuetext="`hver ${equidistanceM} m`"
             :disabled="controlsLocked"
             class="w-full accent-slate-400 disabled:opacity-50 disabled:cursor-not-allowed" />
      <!-- Stegene står under håndtakets stopp: sporet er smalere enn raden med
           en halv håndtaksbredde i hver ende, derav polstringen. -->
      <div class="flex justify-between px-[2px] text-[11px] tabular-nums mt-1" aria-hidden="true">
        <span v-for="opt in EQUIDISTANCE_OPTIONS" :key="opt.value"
              class="flex-1 max-w-8 text-center first:text-left last:text-right"
              :class="opt.value === equidistanceM ? 'text-aksent-100 font-semibold'
                      : opt.value < minEquidistance ? 'text-ink-4 opacity-40' : 'text-ink-4'">{{ opt.value }}</span>
      </div>
      <div class="text-[10px] text-ink-4 mt-1.5">
        {{ EQUIDISTANCE_OPTIONS.find(o => o.value === equidistanceM)?.desc }}<template v-if="ekviHint"> · {{ ekviHint }}</template>
      </div>
    </div>

    <!-- Format-velger (trippel toggle). Styrer utsnittets høyde/bredde-forhold:
         Kvadratisk (default), Portrett (mobilskjerm) eller Utskrift (stående
         A-format √2 for ren utskrift / PDF / SVG). Previewen og det genererte
         kartet følger valget. -->
    <div class="rounded-xl bg-ink/[0.04] border border-ink/10 py-3" :class="trang ? 'px-3' : 'px-4'">
      <div id="mappicker-format-etikett"
           class="text-[11px] text-ink-4 uppercase tracking-wide mb-2">Format</div>
      <!-- Flex-wrap og ikke `grid-cols-3`: ved 150–200 % tekst får ikke tre
           kolonner plass, og et rutenett løser det med orddeling («Kvad-
           ratisk»). Med `min-w` bryter raden i stedet, og hvert ord står helt. -->
      <div class="flex flex-wrap gap-1.5" role="radiogroup" aria-labelledby="mappicker-format-etikett">
        <button v-for="opt in FORMAT_OPTIONS" :key="opt.value"
                role="radio" :aria-checked="format === opt.value"
                :disabled="controlsLocked"
                @click="format = opt.value"
                class="flex-1 min-w-[4.9rem] px-1 pt-3 pb-2 rounded-lg border text-[13px] font-medium
                       flex flex-col items-center gap-1.5
                       active:scale-95 transition text-center
                       disabled:cursor-not-allowed disabled:opacity-40"
                :class="format === opt.value
                        ? 'bg-aksent-500/15 border-aksent-400/70 text-aksent-100'
                        : 'bg-ink/5 border-ink/10 text-ink-3'">
          <!-- Et lite kartark i riktig form, med to høydekurver: uten dem
               leses omrisset som en avkrysningsboks. -->
          <span class="h-[1.9em] flex items-center" aria-hidden="true">
          <svg :viewBox="`0 0 ${opt.b} ${opt.h}`"
               :style="{ width: `${opt.b / 13}em`, height: `${opt.h / 13}em` }"
               fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"
               stroke-linejoin="round" aria-hidden="true">
            <rect x="1" y="1" :width="opt.b - 2" :height="opt.h - 2" rx="2.5"
                  :fill="format === opt.value ? 'currentColor' : 'none'" fill-opacity="0.18" />
            <path :d="opt.kurver" stroke-width="1.3" />
          </svg>
          </span>
          <span>{{ opt.label }}</span>
        </button>
      </div>
    </div>

  </div>

  <!-- Bygg-knapp. v6.5.45: den er festet til bunnen BARE opp til 125 % tekst.
       Over det er baren dobbelt så høy som den er tegnet for, og på en telefon
       spiste den nesten hele den synlige delen av skjemaet — det var knapt plass
       til én rad i trefflista over den. Da er en fast knapp ikke lenger en
       snarvei, den er en vegg. Ved 150/200 % ruller den med som siste rad, der
       den uansett er ett drag unna, og trefflista (z-40) maler over den så en
       rad alltid er synlig mens man skriver. -->
  <div v-show="!tastaturOppe" data-bygg-bar
       class="p-4 pb-4 bg-surface/95 backdrop-blur border-t border-ink/10"
       :class="uiTextScale <= 1.25 ? 'sticky bottom-0 z-30' : ''">
    <button @click="generateMap" :disabled="bygger" :aria-busy="bygger"
            class="w-full py-4 rounded-xl text-on-aksent font-semibold flex items-center justify-center gap-2
                   active:scale-[0.99] transition disabled:opacity-60
                   bg-aksent-500 hover:brightness-95">
      <div v-if="bygger"
           class="w-4 h-4 border-2 border-on-aksent/30 border-t-on-aksent rounded-full animate-spin"/>
      <template v-else>
        <!-- v9.1.x: når mottakeren har huket av install i del-kart-banneret
             bytter CTA-en til «Installer som app og lag kart» med last-ned-ikon. -->
        <svg v-if="installRequested" viewBox="0 0 24 24" class="w-4 h-4" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/>
          <rect x="3" y="17" width="18" height="4" rx="1"/>
        </svg>
      </template>
      <span>{{ installRequested ? t('picker.makeMapInstall') : t('picker.makeMap') }}</span>
    </button>
    <!-- Fremdriften står UNDER knappen, som en strek og én linje tekst.
         Knappens egen tekst står fast: en etikett som bytter seg ut med
         «Kystnært kart — henter DEM …» brøt over to linjer og flyttet baren. -->
    <div v-if="bygger" data-bygg-status class="mt-2.5">
      <div class="bygg-strek h-1 rounded-full bg-ink/10 overflow-hidden" aria-hidden="true"></div>
      <p role="status" aria-live="polite"
         class="mt-1.5 text-[11px] leading-snug text-ink-3 text-center truncate">{{ buildProgress }}</p>
    </div>
    <div v-if="buildError"
         class="mt-3 px-3 py-2 rounded-lg bg-slate-500/20 border border-slate-300/30
                text-slate-100 text-[11px]">
      {{ buildError }}
    </div>
    <div class="mt-3 text-[10px] text-ink-4 text-center">
      Kartdata fra Kartverket og OpenStreetMap (ODbL).
      <span class="text-ink-4">·</span>
      <button @click="router.push({ name: 'kart-vis', params: { id: 'vardasen' } })"
              class="underline decoration-dotted underline-offset-2 hover:text-ink-2 transition">
        Åpne innebygd kart
      </button>
    </div>
  </div>
</div>
</template>

<style scoped>
.bygg-strek { position: relative; }
.bygg-strek::after {
  content: ''; position: absolute; inset-block: 0; left: 0; width: 40%;
  border-radius: inherit; background: color-mix(in oklab, var(--color-ink) 60%, transparent);
  animation: bygg-strek 1.4s ease-in-out infinite;
}
@keyframes bygg-strek {
  from { transform: translateX(-100%); }
  to   { transform: translateX(250%); }
}
@media (prefers-reduced-motion: reduce) {
  .bygg-strek::after { animation: none; width: 100%; opacity: 0.6; }
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.15s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

input[type="range"]::-webkit-slider-runnable-track {
  height: 4px; border-radius: 999px;
  background: color-mix(in oklab, var(--color-ink) 15%, transparent);
}
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px; height: 18px; border-radius: 999px;
  background: #a78bfa; margin-top: -7px;
  border: 2px solid #fff;
  box-shadow: 0 2px 8px rgba(167,139,250,0.5);
}
</style>

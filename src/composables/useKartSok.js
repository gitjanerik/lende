// Søk i kartet: fritekst-treff, highlight-ringen, og å sentrere treffet
// robust — også når mobil-tastaturet står i veien.
//
// Trukket ut av MapView.vue i v5.13.0. Indeksen og treff-matchingen bor i
// useMapSearch; her er UI-tilstanden, valget av et treff, og `panToSettled`.
//
// Den siste er verdt å lese før du rører den. Med
// `interactive-widget=resizes-content` (v12.1.25) er layout-viewporten KRYMPET
// mens søke-tastaturet står oppe, så et panTo som måler wrapperen da legger
// treffet nederst i utsnittet idet tastaturet lukkes. Forsøk nr. 1 (v12.1.29)
// gatet på `document.activeElement`, men på Android blurres søkefeltet allerede
// av TAP-et på resultatknappen — før click-handleren kjører — så gaten slo aldri
// inn. Løsningen er timing-uavhengig: pan straks (responsivt), og RE-pan til
// samme mål hver gang wrapper-størrelsen faktisk endrer seg (ResizeObserver =
// tastaturet lukket seg), debounced til ro, avbrutt hvis brukeren gestikulerer,
// og auto-stoppet etter 1,5 s. Uten tastatur skjer ingen resize → ingen ekstra pan.
//
// Det GLOBALE stedssøket (Kartverket SSR + Nominatim) blir i MapView med vilje:
// å velge et globalt treff BYGGER ET NYTT KART, og hører til bygge-domenet, ikke
// til søket. Herfra kalles bare `hooks.clearGlobalSearch()`.
//
// ── Hele arket, ikke bare midtflisa (v5.19.x) ───────────────────────────────
// Brukeren bygger ut arket bare ved å panorere, og et søk som stoppet ved aktiv
// flis fant ikke stedet de nettopp så på skjermen. Den øvrige indeksen bygges
// derfor av navnelabelene i naboflisene (useMapSearch.rebuildNabo).
//
// FRA v6.5.81 SIER LISTA IKKE HVILKEN FLIS ET TREFF LIGGER I. Merkelappen «i
// naboflis» sto på hver eneste rad i et utbygd ark og forklarte kartets indre
// oppdeling — et begrep brukeren aldri har bedt om — i stedet for å svare på
// det som avgjør valget: hvor langt unna er det. Avstanden fra utsnittet
// (`sokSenter` under) betyr det samme enten arket er én flis eller trettiseks,
// og den sorterer også lista. Legger du merkelappen tilbake, forklar først hva
// brukeren skal GJØRE med den.
//
// To ting styrer NÅR den bygges, og begge er valgt for ytelse:
//   1. Ikke i `scheduleDeferredMapPasses`. Det passet eier første-paint-budsjettet,
//      og fire til tolv fliser til der er akkurat den regningen ingen vil ha.
//      Nabo-indeksen trengs først når noen søker — så den bygges ved ÅPNING.
//   2. Inne i `medAlleFliser` (useArkFliser.medAlleSpokelserFestet). En flis
//      kan være DEMONTERT fra DOM-en (v5.19.0); uten dette vinduet ville søket
//      bare funnet det som tilfeldigvis var festet i utsnittet. Den SYNKRONE
//      varianten er valgt med vilje — den asynkrone parser fliser fra IndexedDB
//      på nytt (multi-MB DOMParser per flis), og det er for dyrt for en handling
//      som skal føles umiddelbar. Fliser utenfor node-taket kommer med neste
//      gang de er parset.

import { ref, shallowRef, computed, onUnmounted } from 'vue'
import { useMapSearch, tilgjengeligeTips, velgTips } from './useMapSearch.js'
import { loadNasjonalparker } from '../lib/nasjonalparkData.js'
import { hentVerneomraderIBbox } from '../lib/verneFetcher.js'
import { wgs84BboxFromMeta, wgs84ToSvg } from '../lib/utm.js'
import { stasjonerForBbox, sisteMaalinger } from '../lib/hydroMaaling.js'
import { PARAM_WATER_TEMP } from '../lib/nveHydApi.js'
import { velgVannStasjon, tempTekst } from '../lib/strandSok.js'

const TIPS_NOKKEL = 'lende-sok-tips-sist'
import { useSearchKeyboard } from './useSearchKeyboard.js'
import { logPerf } from '../lib/perfLog.js'

/**
 * @param {{
 *   svgHostRef: import('vue').Ref, wrapperRef: import('vue').Ref,
 *   meta: import('vue').Ref, scale: import('vue').Ref,
 *   isGesturing: import('vue').Ref, zoomNearThreshold: import('vue').Ref,
 *   panTo: (x: number, y: number, opts?: object) => void,
 *   medAlleFliser?: (fn: Function) => any,  // wrapper: eies av useArkFliser (deklareres senere)
 *   visibleCenterSvg?: () => { x: number, y: number } | null,  // getter: eies av useMapExtend
 *   hooks: {
 *     renderHighlight: () => void, closeDrawer: () => void,
 *     clearGlobalSearch: () => void,
 *   },
 * }} deps
 */
export function useKartSok({
  svgHostRef, wrapperRef, meta, scale, isGesturing, zoomNearThreshold,
  panTo, medAlleFliser, arkNavn, visibleCenterSvg, hooks,
  lesSvg = null,
}) {

  // Utsnittets midtpunkt da søket ble åpnet — det trefflista måler avstand fra.
  // Et ØYEBLIKKSBILDE og ikke en live-lesing: `results` er en computed, og en
  // avstand som leses av transform-tilstanden ville sortert lista på nytt for
  // hver frame brukeren panorerer bak overlegget. Nullstilles ikke ved lukking;
  // neste åpning skriver den.
  const sokSenter = ref(null)

  // Søk i kart — bygger indeks etter map-load, viser dropdown med treff og
  // sentrerer på valgte stedsnavn. Highlight-ringen sitter til brukeren tømmer
  // søket eller scroller bort.
  const mapSearch = useMapSearch({ senter: sokSenter })
  // Destrukturér refs så template auto-unwrapper dem (Vue auto-unwrapper kun
  // top-level setup-refs, ikke properties på ett objekt).
  const searchQuery = mapSearch.query
  // Vanntemperaturen for strendene hentes når søket åpnes (strandTemp under)
  // og legges på radene her, så indeksen selv forblir en ren lesing av arket.
  const strandTemp = shallowRef(new Map())
  const searchResults = computed(() => {
    const temp = strandTemp.value
    const treff = mapSearch.results.value
    return temp.size ? treff.map(r => (temp.has(r.id) ? { ...r, temp: temp.get(r.id) } : r)) : treff
  })
  const searchIndex = mapSearch.index
  // Hele arket (aktiv flis + nabofliser). Det er DENNE trefflista filtreres mot;
  // `searchIndex` er fortsatt aktiv flis alene, fordi navn-LOD-en bruker den som
  // tetthets-budsjett og aldri skal se nestede spøkelses-elementer.
  const arkIndex = mapSearch.arkIndex
  const searchOpen = ref(false)
  const highlightedFeature = ref(null)   // { name, x, y, kind } eller null

  // Indekser naboflisene. Synkron DOM-lesing (ingen getBBox, bare attributter),
  // så den koster ikke noe nær et layout-pass — men den MÅ kjøre inne i
  // gjenfestings-vinduet, ellers ser den bare de festede flisene.
  // HELE ARKET FRA v8.0.6: `arkNavn` (useArkFliser.alleArkNavn) leser også
  // fliser som ikke har en node, og svarer i deler — det som var billig først,
  // så én flis om gangen. Lista oppdaterer seg mens brukeren skriver. Generasjon-
  // stelleren kaster svar fra en åpning som alt er erstattet.
  let naboGen = 0
  function rebuildNaboIndeks() {
    const svg = svgHostRef.value?.querySelector('svg')
    if (!svg) return 0
    if (typeof arkNavn === 'function') {
      const gen = ++naboGen
      const t0 = performance.now()
      let antall = 0
      Promise.resolve(arkNavn((navn) => {
        if (gen === naboGen) antall = mapSearch.rebuildNaboFraNavn(navn)
      })).then(() => {
        if (gen === naboGen) logPerf(`[søk] naboindeks (hele arket): ${Math.round(performance.now() - t0)} ms, ${antall} navn`)
      }).catch(() => {})
      return antall
    }
    const t0 = performance.now()
    const kjor = () => mapSearch.rebuildNabo(svg)
    const antall = typeof medAlleFliser === 'function' ? medAlleFliser(kjor) : kjor()
    logPerf(`[søk] naboindeks: ${Math.round(performance.now() - t0)} ms, ${antall} navn`)
    return antall
  }

  // Lagene (kulturminner, målestasjoner, nasjonalparker) leses ved hver
  // åpning: markørene tegnes etter at kartet er lastet, og et lag som er slått
  // på siden sist skal kunne finnes. Tipset velges av det som FINNES i kartet.
  const sokTips = ref(null)
  const sokTipsAlle = ref([])
  let lagGen = 0
  function velgSokTips() {
    let sist = null
    try { sist = localStorage.getItem(TIPS_NOKKEL) } catch { /* privat modus */ }
    const alle = tilgjengeligeTips(arkIndex.value)
    const tips = velgTips(alle, sist)
    sokTips.value = tips
    sokTipsAlle.value = alle
    if (tips) try { localStorage.setItem(TIPS_NOKKEL, tips.ord) } catch { /* privat modus */ }
  }
  function oppdaterLagOgTips() {
    const svg = svgHostRef.value?.querySelector('svg')
    const gen = ++lagGen
    sokTips.value = null
    sokTipsAlle.value = []
    if (!svg) return
    const m = meta.value
    mapSearch.rebuildLag(svg, [], m, [], lesSvg?.())
    let bbox = null
    try { bbox = m?.widthM ? wgs84BboxFromMeta(m) : null } catch { bbox = null }
    let parker = []
    loadNasjonalparker().then((p) => {
      if (gen !== lagGen || !searchOpen.value) return
      parker = p
      if (parker.length) mapSearch.rebuildLag(svg, parker, m, [], lesSvg?.())
    }).catch(() => {}).finally(() => {
      if (gen !== lagGen || !searchOpen.value) return
      velgSokTips()
      // Naturbase kan bruke sekunder. Tipset venter ikke på den; lista og
      // «Flere søkeord» får verneområdene når de kommer.
      if (!bbox) return
      hentVerneomraderIBbox(bbox).then((verneomrader) => {
        if (gen !== lagGen || !searchOpen.value || !verneomrader.length) return
        mapSearch.rebuildLag(svg, parker, m, verneomrader, lesSvg?.())
        sokTipsAlle.value = tilgjengeligeTips(arkIndex.value)
        if (!sokTips.value) velgSokTips()
      }).catch(() => {})
    })
  }

  // Strender ved et vann med en NVE-stasjon som måler vanntemperatur får
  // tallet på raden. Stasjonslista og målingene deler cache med
  // målestasjons-laget, så dette virker også uten at laget er slått på.
  let tempGen = 0
  async function hentStrandTemp() {
    const gen = ++tempGen
    strandTemp.value = new Map()
    const m = meta.value
    const strender = mapSearch.index.value.filter(r => r.vannflate)
    if (!strender.length || !m?.widthM) return
    try {
      const apiKey = import.meta.env.VITE_NVE_HYDAPI_KEY ?? ''
      const stasjoner = (await stasjonerForBbox(wgs84BboxFromMeta(m), apiKey))
        .filter(st => st?.stationId && st.seriesList?.some(s => Number(s?.parameter) === PARAM_WATER_TEMP))
        .map(st => ({ ...wgs84ToSvg(Number(st.latitude), Number(st.longitude), m), stationId: st.stationId }))
      if (!stasjoner.length || gen !== tempGen) return
      const perFlate = new Map()
      for (const r of strender) {
        if (!perFlate.has(r.vannflate)) perFlate.set(r.vannflate, velgVannStasjon(stasjoner, r.vannflate))
      }
      const ider = [...new Set([...perFlate.values()].filter(Boolean).map(st => st.stationId))]
      const tekst = new Map()
      await Promise.all(ider.map(async (id) => {
        const t = tempTekst((await sisteMaalinger(id, apiKey))?.waterTemp)
        if (t) tekst.set(id, t)
      }))
      if (gen !== tempGen || !tekst.size) return
      const ut = new Map()
      for (const r of strender) {
        const t = tekst.get(perFlate.get(r.vannflate)?.stationId)
        if (t) ut.set(r.id, t)
      }
      strandTemp.value = ut
    } catch { /* uten nett står radene uten temperatur */ }
  }

  function openSearch() {
    searchOpen.value = true
    hooks.closeDrawer()
    oppdaterLagOgTips()
    hentStrandTemp()
    // Nabo-indeksen kan ha kommet til siden sist (brukeren har bygd ut arket),
    // så den bygges ved hver åpning — ikke ved kart-lasting.
    rebuildNaboIndeks()
    // Avstandene i lista måles fra der brukeren ser NÅ, ikke fra der kartet ble
    // åpnet. Feiler målingen (ingen wrapper ennå), står lista alfabetisk — som
    // før — i stedet for å måle fra et punkt vi ikke har.
    try { sokSenter.value = visibleCenterSvg?.() ?? null } catch { sokSenter.value = null }
    // Fokus håndteres av MapSearchOverlay når open blir true.
  }
  function closeSearch() {
    searchOpen.value = false
    mapSearch.clear()
    hooks.clearGlobalSearch()
  }
  function clearHighlight() {
    highlightedFeature.value = null
    hooks.renderHighlight()
  }
  // Sentrer et søketreff robust mot tastatur-resize (v12.1.30). Med viewport-
  // metaen interactive-widget=resizes-content (v12.1.25) er layout-viewporten
  // KRYMPET mens søke-tastaturet står oppe — panTo som måler wrapperen da,
  // legger treffet nederst i utsnittet idet tastaturet lukkes. Forrige forsøk
  // (v12.1.29) gatet på document.activeElement, men på Android blurres søke-
  // feltet allerede av TAP-et på resultatknappen (før click-handleren kjører),
  // så gaten slo aldri inn. Nå timing-uavhengig: pan straks (responsivt), og
  // RE-pan til samme mål hver gang wrapper-størrelsen faktisk endrer seg
  // (ResizeObserver = tastaturet lukkes), debounced til ro. Avbrytes hvis
  // brukeren gestikulerer; auto-stopp etter 1,5 s. Uten tastatur skjer ingen
  // resize → ingen ekstra pan.
  let settleObserver = null
  let settleTimer = null
  let settleStopTimer = null
  function stopPanSettle() {
    settleObserver?.disconnect()
    settleObserver = null
    if (settleTimer) { clearTimeout(settleTimer); settleTimer = null }
    if (settleStopTimer) { clearTimeout(settleStopTimer); settleStopTimer = null }
  }
  function panToSettled(x, y, opts) {
    stopPanSettle()
    panTo(x, y, opts)
    const el = wrapperRef.value
    if (!el || typeof ResizeObserver === 'undefined') return
    let lastH = el.getBoundingClientRect().height
    settleObserver = new ResizeObserver(() => {
      const h = el.getBoundingClientRect().height
      if (Math.abs(h - lastH) < 1) return      // initial-notify / uendret
      lastH = h
      if (settleTimer) clearTimeout(settleTimer)
      settleTimer = setTimeout(() => {
        if (!isGesturing.value) panTo(x, y, opts)
      }, 120)
    })
    settleObserver.observe(el)
    settleStopTimer = setTimeout(stopPanSettle, 1500)
  }

  function selectSearchResult(r) {
    highlightedFeature.value = {
      name: r.name, x: r.x, y: r.y, kind: r.kind,
      ...(r.kind === 'strand' && r.lengde
        ? { sub: `Strand · ${r.lengde} lang${r.temp ? ` · ${r.temp} i vannet` : ''}` } : {}),
    }
    // Navnet som velges tvinges fram av kartflata (`marker`), som følger
    // `highlightedFeature`.
    if (meta.value) {
      panToSettled(r.x, r.y, { vbWidth: meta.value.widthM, vbHeight: meta.value.heightM, targetScale: Math.max(scale.value, zoomNearThreshold.value) })
    }
    searchOpen.value = false
    mapSearch.clear()
    hooks.clearGlobalSearch()
    hooks.renderHighlight()
  }

  // Globalt treff valgt (utenfor dette kartet) → bygg et nytt kart sentrert der.
  // Tastaturnavigasjon (desktop): pil ned/opp markerer, Enter velger, Escape
  // nullstiller søkebegrepet. Fokus blir i input-en så Escape alltid virker.
  const { activeIndex: searchActiveIndex, onKeydown: onSearchKeydown } = useSearchKeyboard(searchResults, {
    onSelect: selectSearchResult,
    onClear: () => mapSearch.clear(),
    optionId: (i) => `mapsearch-opt-${i}`,
  })
  onUnmounted(stopPanSettle)

  return {
    mapSearch, searchQuery, searchResults, searchIndex, arkIndex,
    searchOpen, highlightedFeature, sokSenter, sokTips, sokTipsAlle,
    openSearch, closeSearch, clearHighlight, rebuildNaboIndeks,
    panToSettled, stopPanSettle, selectSearchResult,
    searchActiveIndex, onSearchKeydown,
  }
}

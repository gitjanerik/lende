<script setup>
// ─────────────────────────────────────────────────────────────────────────────
// MapView — kartvisningen (/kart/:id). 3 150 linjer, og det er med vilje at
// dette kartet står øverst: du leser aldri hele fila, og uten en oversikt
// begynner hver økt med å famle.
//
// HVA SOM BOR HER (og altså IKKE i en composable):
//   • Montering og livssyklus — onMounted/onUnmounted, resize-observere,
//     body-scroll-lås, wake lock.
//   • KOMPOSISJONEN: 50 composable-kall i en rekkefølge som betyr noe. Flere
//     kall MÅ stå der de står; når det er tilfellet står HVORFOR på kallstedet.
//     Les TDZ- og hoisting-reglene i CLAUDE.md før du flytter et kall.
//   • KARTFLATAS KROM (v9.0.0): dokka i bunnen (`dokkSynlig`), «ren
//     kartflate» (`renFlate`), kart-skiva alt krom deler (`kartFlateStil`),
//     posisjons-knappen og `visHeleRuta`. Se «kartflata i v9» i CLAUDE.md.
//   • Modus-glue-en: Stifinner-handlerne, snarvei-raden og PUNKT-arkets
//     handlinger (~212 linjer, L1490–1700). Hver handler rører fire domener —
//     måling, annotering, sti, kontekstmeny — og et uttrekk ville trengt 23
//     avhengigheter. Det er ikke en søm, det er et kryss. Se CLAUDE.md.
//   • Malen (~840 linjer): stort sett prop-kabling til ferdig uttrukne
//     komponenter (MapModeChips, SnarveiRad, ContextMenuSheet,
//     Drawer*Tab). MERK skillet fra v6.6.0: innstillings-skuffen bærer BARE
//     innstillinger, og alt man GJØR er en snarvei — tre av dem (Måling,
//     Sporing, Annotering) i hver sin FunksjonDrawer. Se CLAUDE.md.
//
// HVA SOM ER FLYTTET UT (v5.8.0–v5.15.0) — rør domenet i composable-en, ikke her:
//   3D-inngangen ......... use3dEntry            Deling (ut) ...... useKartDeling
//   Delt tur (inn) ....... useDeltTur            Lag/presets ...... useLagStyring
//   GPS + sporing ........ useGpsSpor            GPS-tips/toasts .. useGpsTips
//   Navne-declutter ...... useNavnLod            Viewport-culling . useViewportCull
//   Knotter + FAB-panel .. useKartKnotter        Måling ........... useMaaling
//   Nærhetsvarsel ........ useNaerhetsvarsel     Eksport/print .... useKartEksport
//   Offline-fil (ut) ..... useKartPakke
//   Tema + diagnose ...... useTemaBytte          Kartsøk .......... useKartSok
//   Gest-perf + jank ..... useGestPerf           Pan/zoom-grenser . usePanGrenser
//   Rendering ............ useSymbolRenderers    Lasting .......... useMapLoadPipeline
//   Mosaikk/utvidelse .... useMapExtend          Spøkelsesfliser .. useGhostTiles
//   Relieff .............. useReliefRender       Long-press-oppslag useContextLookups
//
// FØR DU ENDRER NOE HER: `npm run royk` (14 sjekker i ekte nettleser) og
// `npm run navnediff`. Verken enhetstestene eller byggetestene fanger en
// monteringsfeil i denne fila — det har kostet fem feilsøkte runder å lære.
// ─────────────────────────────────────────────────────────────────────────────
import { ref, computed, onMounted, onUnmounted, watch, nextTick, unref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { etterMaling } from '../lib/etterMaling.js'
import { logPerf, relieffLoggHale } from '../lib/perfLog.js'
import { usePinchZoom } from '../composables/usePinchZoom.js'
import { useKartflate, nyKartflateValgt } from '../composables/useKartflate.js'
import { STI_SELEKTOR } from '../lib/kartVert.js'
import { useArkFliser } from '../composables/useArkFliser.js'
import { dekningsSkala } from '../lib/viewFit.js'
import { zoomBroek, zoomFraBroek } from '../lib/navKontroller.js'
import { sporingFokus, sporingSkala } from '../lib/sporingSenter.js'
import ZoomSkyv from '../components/kontroller/ZoomSkyv.vue'
import RetningsRose from '../components/kontroller/RetningsRose.vue'
import { useUserPosition } from '../composables/useUserPosition.js'
import { useProximityAlert } from '../composables/useProximityAlert.js'
import { useCompass } from '../composables/useCompass.js'
import { useDraggableDrawer } from '../composables/useDraggableDrawer.js'
import { useResizablePanel } from '../composables/useResizablePanel.js'
import { useMapAnnotations, ANNOTATION_SYMBOLS } from '../composables/useMapAnnotations.js'
import { useStjerneminner, stjerneFokus } from '../composables/useStjerneminner.js'
import { KILDE_BRUKER, KILDE_FREDET, minneNokkel, lagForNokkel } from '../lib/stjerneminner.js'
import { useStifinner } from '../composables/useStifinner.js'
import { findByName } from '../composables/useMapSearch.js'
import { useNominatim } from '../composables/useNominatim.js'
import { useMapSizePreference, effectiveEquidistanceForWidthKm, aspectForFormat, DEFAULT_MAP_WIDTH_KM } from '../composables/useMapSizePreference.js'
import { useLodTuning } from '../composables/useLodTuning.js'
import { useLabelFonts } from '../composables/useLabelFonts.js'
import { useLabelDensity } from '../composables/useLabelDensity.js'
import { useStrokeTuning } from '../composables/useStrokeTuning.js'
import { useTrailColors } from '../composables/useTrailColors.js'
import { useReliefSettings } from '../composables/useReliefSettings.js'
import { useHeritageLayers } from '../composables/useHeritageLayers.js'
import { useHydroStations } from '../composables/useHydroStations.js'
import { useReliefRender } from '../composables/useReliefRender.js'
import { useGhostTiles } from '../composables/useGhostTiles.js'
import { useMapExtend } from '../composables/useMapExtend.js'
import { use3dEntry } from '../composables/use3dEntry.js'
import { useKartDeling } from '../composables/useKartDeling.js'
import { useDeltTur } from '../composables/useDeltTur.js'
import { useLagStyring } from '../composables/useLagStyring.js'
import { useKartStil } from '../composables/useKartStil.js'
import { useNavnLod } from '../composables/useNavnLod.js'
import { useViewportCull } from '../composables/useViewportCull.js'
import { useKartKnotter } from '../composables/useKartKnotter.js'
import { strekZoomKomp, tekstZoomKomp, TEKST_GLORIE_PX } from '../lib/zoomKomp.js'
import { useMaaling } from '../composables/useMaaling.js'
import { useNaerhetsvarsel } from '../composables/useNaerhetsvarsel.js'
import { useKartEksport } from '../composables/useKartEksport.js'
import { useKartPakke } from '../composables/useKartPakke.js'
import { useTemaBytte } from '../composables/useTemaBytte.js'
import { useGpsTips } from '../composables/useGpsTips.js'
import { useKartSok } from '../composables/useKartSok.js'
import { usePanGrenser } from '../composables/usePanGrenser.js'
import { kartdataTekst } from '../lib/kartStorrelse.js'
import { useGestPerf } from '../composables/useGestPerf.js'
import { useGpsSpor } from '../composables/useGpsSpor.js'
import { useLagredeStier, arkBestilling } from '../composables/useLagredeStier.js'
import { stierForChat, autoStiNavn, stiNaerPunkt } from '../lib/lagredeStier.js'
import { downloadRouteGpx, downloadKartGpx } from '../lib/gpxExport.js'
import { lesTaMed, lagreTaMed, valgteStier, erStedsmerke, normaliserTaMed } from '../lib/taMed.js'
import { useSymbolRenderers } from '../composables/useSymbolRenderers.js'
import { useContextLookups } from '../composables/useContextLookups.js'
import { useMapTheme } from '../composables/useMapTheme.js'
import { useMapHighlight, publiserMerkeKlar } from '../composables/useMapHighlight.js'
import { loadNasjonalparker, parksForBbox, samePark } from '../lib/nasjonalparkData.js'
import { useMapLoadPipeline } from '../composables/useMapLoadPipeline.js'
import { buildStrokeOverrideCss } from '../lib/strokeOverrides.js'
import { buildTrailColorCss, normalizeHex } from '../lib/trailColors.js'
import { DEFAULT_VISIBLE_LAYER_KEYS } from '../lib/mapLayerCatalog.js'
import { listThemes, erMorktTema } from '../lib/mapSettingsApply.js'
import { SNARVEI_REKKEFOLGE_KEY, STANDARD_REKKEFOLGE, normaliserRekkefolge,
         flettSynligRekkefolge, snarveierIRekkefolge } from '../lib/snarveier.js'
import { norwegianName } from '../lib/placeName.js'
import { useEksterneLenker } from '../composables/useEksterneLenker.js'
import { useKompassNord } from '../composables/useKompassNord.js'
import TrackElevationSheet from '../components/TrackElevationSheet.vue'
import PerfLogModal from '../components/PerfLogModal.vue'
import AppModal from '../components/AppModal.vue'
import LegendContent from '../components/LegendContent.vue'
import RenameMapDialog from '../components/RenameMapDialog.vue'
import MapSearchOverlay from '../components/MapSearchOverlay.vue'
import MapEdgeHandles from '../components/MapEdgeHandles.vue'
import MapStatusOverlays from '../components/MapStatusOverlays.vue'
import MapScaleAttribution from '../components/MapScaleAttribution.vue'
import KompassKnapp from '../components/KompassKnapp.vue'
import KulturminneSheet from '../components/KulturminneSheet.vue'
import TekstStorrelseKnapp from '../components/TekstStorrelseKnapp.vue'
import HydroStationSheet from '../components/HydroStationSheet.vue'
import MapModeChips from '../components/MapModeChips.vue'
import HandlingsToast from '../components/HandlingsToast.vue'
import DrawerStierSeksjon from '../components/drawer/DrawerStierSeksjon.vue'
import SnarveiRad from '../components/SnarveiRad.vue'
import FunksjonDrawer from '../components/FunksjonDrawer.vue'
import FlisIkon from '../components/FlisIkon.vue'
import DrawerLayersTab from '../components/drawer/DrawerLayersTab.vue'
import DrawerStyleTab from '../components/drawer/DrawerStyleTab.vue'
import DrawerAnnotateTab from '../components/drawer/DrawerAnnotateTab.vue'
import LagretFaner from '../components/drawer/LagretFaner.vue'
import DrawerStedsmerkerListe from '../components/drawer/DrawerStedsmerkerListe.vue'
import DrawerStjernerListe from '../components/drawer/DrawerStjernerListe.vue'
import { LAGRET_FANER, startFane, stedsmerkeRader, stjerneRader } from '../lib/lagret.js'
import DrawerMeasureTab from '../components/drawer/DrawerMeasureTab.vue'
import DrawerTracksTab from '../components/drawer/DrawerTracksTab.vue'
import DrawerExportTab from '../components/drawer/DrawerExportTab.vue'
import DrawerPrefsTab from '../components/drawer/DrawerPrefsTab.vue'
import DrawerAboutTab from '../components/drawer/DrawerAboutTab.vue'
import DrawerDevTab from '../components/drawer/DrawerDevTab.vue'
import ContextMenuSheet from '../components/context-menu/ContextMenuSheet.vue'
import AppMenuButton from '../components/AppMenuButton.vue'
import { useLendeChat } from '../composables/useLendeChat.js'
import { hasAiToken } from '../lib/lendeAi.js'
import { isomCatalog, buildPointSymbolDef } from '../lib/symbolizer.js'
import { formatDenom } from '../lib/mapColophon.js'
import { kartSkive, kartBlekk } from '../lib/kartFlate.js'
import { useUiTheme } from '../composables/useUiTheme.js'
import { lagTappVakt, DOBBEL_VENT_MS } from '../lib/rentTapp.js'
import { nullstillSideZoom } from '../lib/sideZoom.js'
import { ruteUtsnitt } from '../lib/ruteUtsnitt.js'
import { sampleProfile } from '../lib/elevationProfile.js'
import { fetchDEM } from '../lib/demFetcher.js'
import { buildMapFromCenter } from '../lib/createMapFlow.js'
import { setBuildBusy } from '../lib/swUpdate.js'
import { countAutoTiles, flisTakForAreal } from '../lib/tileCache.js'
import { renameMap, onKartSlettet } from '../lib/mapStorage.js'
import { useAppMenu } from '../composables/useAppMenu.js'
import { svgToWgs84, wgs84ToSvg, nordavvikForMeta, sannNordRotasjonForMeta, punktSkalaForMeta } from '../lib/utm.js'
import { naermesteMarkor, MARKOR_TREFF_PX } from '../lib/markorTreff.js'
import { utNoZoomForMPerPx, UTNO_DEFAULT_ZOOM, buildUtNoUrl } from '../lib/utNoLink.js'
import { gmapsUrl } from '../lib/externalMapLinks.js'
import { useUiTextScale } from '../composables/useUiTextScale.js'
import { useFloatAboveSheets } from '../composables/useFloatAboveSheets.js'
import { fetchKulturminneById } from '../lib/kulturminneFetcher.js'
import { polylineToPath } from '../lib/pathUtils.js'
import { sampleElevation } from '../lib/demSampling.js'
import { findNearestPlace, stedsmerkerForChat } from '../lib/mapContext.js'
import { routeProgress } from '../lib/routeProgress.js'
import { cacheGet, cacheSet, kulturminneIdKey, TTL } from '../lib/protectedAreaCache.js'
import {
  STEDSMERKE_KEY_TIMES, STEDSMERKE_DUR, STEDSMERKE_SHADOW_OPACITY,
  PIN_SCALE_VALUES, SHADOW_SCALE_VALUES,
  pinTranslateValues, randomBegin, pinPath,
} from '../lib/stedsmerkeAnimation.js'
import { useNettStatus } from '../composables/useNettStatus.js'
import { beregnMaalestokk } from '../lib/maalestokk.js'

const router = useRouter()
const route = useRoute()
const wrapperRef = ref(null)
const svgHostRef = ref(null)
// Felles transform-wrapper rundt kart-SVG-en (svgHostRef). Tema-CSS-variabler
// (--iso-*, --bg, --label-*) settes her, ikke på SVG-en, så de arves ned via
// CSS custom property-arv.
const mapInnerRef = ref(null)
// KARTFLATA (docs/PLAN_V10.md): med bryteren på eies kartflata av
// lib/kartflate — ett element er både transform-laget og verten, og bare det
// som står i utsnittet ligger i DOM-en. Valget leses ÉN gang per montering.
// Under står hver composable som bare tjener den gamle flata bak `nyFlate ?`.
const nyFlate = nyKartflateValgt()
const flate = nyFlate ? useKartflate({ wrapperRef, lagRef: svgHostRef }) : null
function settKartlag(el) {
  svgHostRef.value = el
  mapInnerRef.value = el
}
// Wrapper-mål (brukes av pxToUserUnits i useSymbolRenderers + skalabaren).
const wrapperSize = ref({ w: 0, h: 0 })
function measureWrapper() {
  const r = wrapperRef.value?.getBoundingClientRect()
  if (r) wrapperSize.value = { w: r.width, h: r.height }
}


const loading = ref(true)
const loadError = ref(null)
const meta = ref(null)
// v11.0.52: forsinket «laster»-pille når et kart ALLEREDE vises. Ved zoom/pan nær
// randsonen kan en frisk-bygget eller cachet nabo-flis lastes på <½ sekund —
// da skal ingen loader blinke. Pillen vises kun hvis lastingen faktisk varer
// (>450 ms). Førstegangs-last (uten meta) bruker fullskjerm-skjelettet umiddelbart.
const loadPillVisible = ref(false)
let loadPillTimer = null
// Fullskjerm-skjelettet er også forsinket (300 ms): et allerede-bygget kart
// åpner typisk på under det (IDB-les + parse), og da skal ingen skjelett-
// skjerm blinke. Kun genuint trege førstegangs-laster får skjelettet.
const skeletonVisible = ref(false)
let skeletonTimer = null
watch(loading, (v) => {
  if (loadPillTimer) { clearTimeout(loadPillTimer); loadPillTimer = null }
  if (skeletonTimer) { clearTimeout(skeletonTimer); skeletonTimer = null }
  if (v && meta.value) {
    loadPillTimer = setTimeout(() => { loadPillVisible.value = true }, 450)
  } else {
    loadPillVisible.value = false
  }
  if (v && !meta.value) {
    skeletonTimer = setTimeout(() => { skeletonVisible.value = true }, 300)
  } else {
    skeletonVisible.value = false
  }
})
const mapTitle = ref('Turkart')

// Sjøkart-WFS-utfall for Utvikler-fanen: hentingen feiler stille (timeout/
// CORS/tom respons), og uten dette var det umulig å se på mobil hvorfor
// dybdetall og kai/brygge/molo manglet på et kystkart.
const sjokartStatusText = computed(() => {
  const s = meta.value?.sjokartStatus
  if (!s) return null
  // COUNT=5000 per typename uten paginering kan kutte stille i tette
  // havneområder — da er «OK — N features» en halv sannhet, og trunkeringen
  // skal stå i statusen så tallet ikke leses som fullstendig.
  const trunk = (s.trunkert ?? []).length
    ? ` · TRUNKERT: ${s.trunkert.map(t => `${t.typeName} ${t.returned}/${t.matched}`).join(', ')}`
    : ''
  switch (s.state) {
    case 'ok': return `OK — ${s.features} features (${s.source?.replace('https://wfs.geonorge.no/skwms1/', '') ?? 'ukjent kilde'})${trunk}`
    case 'innlands': return 'hoppet over (innlandskart)'
    case 'timeout': return `timeout etter ${Math.round((s.timeoutMs ?? 0) / 1000)} s — regenerer kartet for å prøve igjen`
    case 'feil': return 'nettverks-/CORS-feil — dybdetall og kaier mangler'
    default: return '0 features (utenfor dekning eller endret tjeneste)'
  }
})

// NVE-innsjø-utfall (Utvikler-fanen): innsjøene hentes live fra NVE
// Innsjødatabasen ved bygging — feiler den stille på mobil, er dette
// eneste sporet av HVORFOR innsjøer mangler (innsjøer borte-saken).
const nveInnsjoStatusText = computed(() => {
  if (!meta.value) return null
  const s = meta.value.nveInnsjoStatus
  // Kart bygd før v1.0.45 har ingen status — si det EKSPLISITT i stedet for å
  // skjule raden (en usynlig rad var umulig å skille fra «alt ok»).
  if (!s) return `ingen status — kartet er bygd med ${meta.value.appVersion ? 'v' + meta.value.appVersion : 'app eldre enn v1.0.45'}; bygg kartet på nytt`
  if (s.state === 'ok') {
    return `OK — ${s.features} innsjøer${s.retried ? ' (etter retry)' : ''}` +
      (s.truncated ? ' (AVKUTTET — noen kan mangle)' : '')
  }
  return `FEILET: ${s.message ?? 'ukjent feil'} — innsjøer mangler; bygg kartet på nytt`
})

// Turrutebasen-utfall (Utvikler-fanen). «nye» er tallet som betyr noe: hvor
// mange rutestrekk som faktisk kom i tillegg til OSM etter uttynningen —
// 0 nye av mange ruter betyr at OSM allerede dekket området, ikke en feil.
const turruteStatusText = computed(() => {
  if (!meta.value) return null
  const s = meta.value.turruteStatus
  if (!s) return 'ingen status — kartet er bygd før v5.0.2; bygg kartet på nytt'
  if (s.state === 'ok') {
    return `OK — ${s.ruter} merkede ruter${s.kilde === 'fliser' ? ' fra bakte fliser' : ''}, ${s.nye ?? 0} nye strekk (resten dekkes av OSM)`
  }
  return `FEILET: ${s.message ?? 'ukjent feil'} — merkede ruter mangler`
})

// N50-sti-utfall (Utvikler-fanen). «nye» er tallet som betyr noe: hvor mange
// strekk som kom i tillegg til OSM og Turrutebasen etter uttynningen.
const n50StiStatusText = computed(() => {
  if (!meta.value) return null
  const s = meta.value.n50StiStatus
  if (!s) return 'ingen status — kartet er bygd før v5.0.14; bygg kartet på nytt'
  if (s.state === 'ok') {
    if (!s.fliser) return 'ingen fliser her (utenfor N50-dekning)'
    return `OK — ${s.fliser} flis(er), ${s.linjer} linjer, ${s.nye ?? 0} nye strekk`
  }
  return `FEILET: ${s.message ?? 'ukjent feil'} — N50-stier mangler`
})

// Kyst-gaten (Utvikler-fanen, v7.9.3). Et kystark uten sjø ser identisk ut
// uansett hvilken av de to halvdelene som sa nei, og gaten styrer TRE ting på
// en gang: DEM-sjøen, Sjøkart-WFS og 5/10 m-oppgraderingen. Raden sier hvilken
// halvdel som svarte hva, så spørsmålet kan besvares fra telefonen i stedet for
// med en CI-kjøring (Hamningberg-saken, v7.9.2).
//
// `minM` er tallet som betyr noe: terskelen er 0,5 m, og en DEM som bommer med
// to centimeter er en helt annen sak enn en som ligger tretti meter over.
const kystStatusText = computed(() => {
  if (!meta.value) return null
  const s = meta.value.kystStatus
  if (!s) {
    return meta.value.coastal == null
      ? 'ingen status — kartet er bygd før v7.9.3; bygg kartet på nytt'
      : `${meta.value.coastal ? 'kyst' : 'innland'} — kartet er bygd før v7.9.3, så halvdelene mangler`
  }
  // Syntetisk probe-DEM betyr at WCS feilet, og da er både havflate-svaret og
  // konklusjonen oppdiktet. Det er hele diagnosen — si det først.
  const syntetisk = (s.demKilde ?? '').startsWith('synthetic')
  const dem = s.laveCeller ? 'havflate JA' : 'havflate NEI'
  const min = Number.isFinite(s.minM) ? `${s.minM.toFixed(2)} m lavest` : 'ingen celler'
  const salt = s.saltvann == null
    ? 'saltvann ikke spurt (DEM sa nei)'
    : `${s.saltvann ? 'saltvann JA' : 'saltvann NEI'}${s.saltvannKilde ? ` (${s.saltvannKilde})` : ''}`
  const konklusjon = s.kyst ? 'KYST' : 'INNLAND — ingen DEM-sjø, ingen Sjøkart'
  const advarsel = syntetisk
    ? ` · SYNTETISK probe-DEM (${s.demKilde}) — WCS feilet, svaret over er oppdiktet`
    : ''
  return `${konklusjon} · ${dem} (${min}, terskel 0,50) · ${salt}${advarsel}`
})

// Nasjonalparker som dekker kartet helt eller delvis. Slås opp lokalt mot det
// bundlede park-datasettet (ingen nettverk, virker offline) — derfor gjelder
// faktaboksen også kart som allerede er bygget. Parken tegnes aldri i kartet.
const nasjonalparker = ref([])
watch(() => meta.value?.bbox, async (bbox) => {
  if (!bbox) { nasjonalparker.value = []; return }
  const parker = await loadNasjonalparker()
  if (meta.value?.bbox !== bbox) return
  nasjonalparker.value = parksForBbox(parker, bbox)
}, { immediate: true })

const storedDem = ref(null)             // unpacked DEM, eller null hvis ikke tilgjengelig


const BUILTIN = {
  vardasen: { navn: 'Vardåsen · turkart', file: 'vardasen.svg' },
}

// Lag-styringen (synlige lag, presets, nullstill, dybde-lag og DOM-arbeidet)
// bor i useLagStyring.js. Lag-katalogen er delt med MCP-serveren — se
// lib/mapLayerCatalog.js. Tilbakekallene under er domener lag-bytte drar med
// seg; de eies av andre composables lenger ned i fila, og kalles først etter
// at oppsettet er ferdig.
const lagStyring = useLagStyring({
  svgHostRef,
  flataEierEtiketter: nyFlate,
  // Getter, ikke verdien: lista deklareres lenger ned i fila (TDZ ved oppsett)
  // OG re-tilordnes ved hvert kartbytte.
  detachedDetailLayers: () => detachedDetailLayers,
  hooks: {
    applyUprightLabels: () => applyUprightLabels(),
    scheduleNameLOD: () => scheduleNameLOD(),
    applyFredetKulturminneLayer: () => applyFredetKulturminneLayer(),
    applyKulturminneFallback: () => applyKulturminneFallback(),
    applyHydroStationLayer: () => applyHydroStationLayer(),
  },
})
const {
  visibleLayers, landLayerButtons, marineLayerButtons,
  layersDirty,
  resetLayers, toggleLayer, toggleDepth,
  applyDepthLayer,
} = lagStyring
const applyLayerVisibility = nyFlate
  ? () => { flate.kf.value?.settLag([...visibleLayers.value]); lagStyring.applyLayerVisibility() }
  : lagStyring.applyLayerVisibility
if (nyFlate) watch(visibleLayers, () => flate.kf.value?.settLag([...visibleLayers.value]), { flush: 'post' })

// Tema: 'turkart' (default), 'light' (ISOM), 'padling', 'natt'/'dark', 'print'
// + den monokrome familien, som fra v7.8.12 ikke har noen egen fane: den bor
// som en seksjon NEDERST i Stil, under strek og relieff. Rekkefølgen er
// skuffas vanlige grovest-først — kartstilen er valget man tar, stemningen er
// finpussen på det — og mørkt kart nås fortsatt raskest med «Natt»-snarveien.
// isDark er derivert for steder som styrer UI-farger (toppbar, drawer-bg).
// Tilstanden bor i useMapTheme (delt singleton, lagret i localStorage) så
// alle inngangene styrer det samme — og valget overlever at appen lukkes.
const { mapTheme: currentTheme, setMapTheme, setDarkMap } = useMapTheme()
// v5.23.0: 'light' er ikke lenger det eneste lyse temaet — turkart, padling
// og print er også lyse. Avled av temaets egen bakgrunn i stedet for å liste
// nøkler, ellers ville hvert nye lyse tema måttet huskes her.
const isDark = computed(() => erMorktTema(currentTheme.value, isomCatalog))
// Stemningene i Stil-fana. Lista er katalogens egen, og DrawerStyleTab
// filtrerer bort «kartstil»-gruppa: de temaene ER kartstiler og velges øverst
// i samme fane, så to kontroller for samme utseende ville vært nøyaktig
// forvirringen kartstil-begrepet ble innført for å fjerne.
const THEMES = computed(() => listThemes(isomCatalog))
function onThemeTap(key) { setMapTheme(key) }
const diagnose = ref(false)

// Terreng-først: kartet ble vist med konturer+relieff straks, og OSM/detaljer
// fylles inn i bakgrunnen. Chip vises mens vi venter på full-byggingen.
const fillingInDetails = ref(false)
// Settes hvis bakgrunns-byggingen (Overpass) feilet → vis banner med «Prøv på
// nytt»-knapp i stedet for en teknisk, overflytende toast.
const detailsFailed = ref(false)
// Satt fra lagret entry (stored.partial): kartet ble aldri ferdig bygd (bygging
// avbrutt av reload/app-lukking) → viser bare terreng. MapView tilbyr «Fullfør» (B).
const mapIsPartial = ref(false)
// Offline-tilstand (reaktiv) — «Fullfør»/«Reparer» krever nett; knappene gråes ut.
// Lytterne bor i useNettStatus fra v6.5.0.
const { erOffline: isOffline } = useNettStatus()
let componentAlive = true

// Datamengde lastet for kartet (SVG + lagret DEM). Vises i drawer-ens Debug og
// i long-press-info-arket så man ser hvor «tungt» kartet er.
const mapDataSize = ref({ svgBytes: 0, demBytes: 0 })
// Antall auto-fliser i tile-cachen (debug-readout). Oppdateres ved last + prune.
const autoTileCount = ref(0)
async function refreshAutoTileCount() {
  try { autoTileCount.value = await countAutoTiles() } catch { autoTileCount.value = 0 }
}

// Mosaikk / spøkelses-fliser — flyttet til useGhostTiles (kalles opp lenger
// nede, etter at deps er deklarert — se useGhostTiles-kallet).
function formatBytes(n) {
  if (!n || n < 0) return '0'
  if (n >= 1024 * 1024) return (n / 1048576).toFixed(2).replace('.', ',') + ' MB'
  if (n >= 1024) return Math.round(n / 1024) + ' KB'
  return n + ' B'
}
const mapDataLabel = computed(() => {
  const s = mapDataSize.value
  const parts = []
  if (s.svgBytes) parts.push(`${formatBytes(s.svgBytes)} SVG`)
  if (s.demBytes) parts.push(`${formatBytes(s.demBytes)} DEM`)
  return parts.join(' · ')
})

// Perf-logg-modal (byggetider) — se PerfLogModal.vue. Forelderen eier bare
// synligheten; åpnes fra Utvikler-fanen.
const showPerfLog = ref(false)
const showControls = ref(false)

// Drawer-faner — BARE INNSTILLINGER (v6.6.0). Fram til nå sto Annotering,
// Måling og Sporing i samme fane-rad som Detaljer og Eksport, og det er to helt
// ulike ting: en fane som STILLER INN kartet, og en fane som GJØR noe med det.
// Skillet er nå ryddet — alt man gjør er en snarvei over kartet (se
// `lib/snarveier.js`), og denne skuffen er bare innstillinger. Rekkefølgen går
// fra det groveste valget til det smaleste: Detaljer og Stil setter hva som
// vises og hvordan, Format finjusterer, Eksport tar det ut.
// «Utvikler» (v11.0.32) er en debug-fane lengst til høyre.
// Aktiv fane huskes i localStorage så drawer åpner tilbake i samme kontekst.
//
// NAVNENE SIER HVA FANA GJØR (v7.8.12). «Kartlag» og «Kartstil» begynte begge
// på samme ord i en rad som uansett bare handler om kartet, så prefikset bar
// ingen informasjon og spiste den knappe bredden i fane-rada; «Detaljer» og
// «Stil» skiller seg dessuten fra hverandre på FØRSTE tegn.
//
// «STEMNING» ER IKKE LENGER EN FANE (v7.8.12). Den var en andre fane for det
// samme spørsmålet Stil-fana alt eier — hvordan kartet skal se ut — og begge
// tingene i den er flyttet dit: font-nedtrekket over Strek, den monokrome
// familien nederst, under relieff. Rekkefølgen er skuffas vanlige
// grovest-først. Mørkt kart nås fortsatt raskest med «Natt»-snarveien.
// «PREFERANSER» ER FØRST, OG DEN BRYTER IKKE grovest-først-regelen — den
// fortsetter den. De fire andre fanene er alle ARK-faner: Detaljer velger
// lagene, Stil uttrykket, Format neste kart, Eksport utgangen. Preferanser er
// et hakk GROVERE enn dem alle: den gjelder appen og ikke arket. Den samler det
// som hadde havnet der det tilfeldigvis var plass — «Åpne i ny nettleser» i
// hovedmenyen, «Vis fulle navn» og «Navnetetthet» i Format, himmel-tvangen bak
// den `userOnly`-skjulte Utvikler-fana — pluss kompass-zoomen, som er ny.
//
// MEN STANDARD-FANA ER FORTSATT `lag`, og det er med vilje: man åpner skuffa
// for å gjøre noe med kartet man ser på, og å lande på en fane med valg man
// setter én gang ville kostet et trykk hver gang. Preferanser er FØRST i rada,
// ikke først i bruk.
const ACTIVE_TAB_KEY = 'lende-mapview-active-tab'
const ALL_TABS = [
  { key: 'pref',     label: 'Preferanser' },
  { key: 'lag',      label: 'Detaljer' },
  { key: 'kartstil', label: 'Stil' },
  { key: 'om',       label: 'Format' },
  { key: 'eksport',  label: 'Eksport' },
  // userOnly: Utvikler-fanen er LOD-terskler, vær-demo og himmel-tvang —
  // knotter for det man bygger selv. På demokartet sto den som niende fane hos
  // alle som åpnet appen for første gang.
  { key: 'utvikler', label: 'Utvikler', userOnly: true },
]
const activeTab = ref('lag')
try {
  const saved = localStorage.getItem(ACTIVE_TAB_KEY)
  if (saved && ALL_TABS.some(t => t.key === saved)) activeTab.value = saved
} catch { /* private mode / quota — ignore */ }
const visibleTabs = computed(() => {
  const isBuiltin = (route.params.id ?? 'vardasen').startsWith('vardasen')
  return ALL_TABS.filter(t => !t.userOnly || !isBuiltin)
})
watch(activeTab, (v) => {
  try { localStorage.setItem(ACTIVE_TAB_KEY, v) } catch { /* noop */ }
})
// Piltaster bytter fane (APG). Lista er `visibleTabs` og ikke `ALL_TABS`, så
// piltasten aldri lander på en fane som er filtrert bort.
function onDrawerTabKeydown(e) {
  const keys = visibleTabs.value.map(t => t.key)
  const i = keys.indexOf(activeTab.value)
  let neste = null
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') neste = keys[(i + 1) % keys.length]
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') neste = keys[(i - 1 + keys.length) % keys.length]
  else if (e.key === 'Home') neste = keys[0]
  else if (e.key === 'End') neste = keys[keys.length - 1]
  if (!neste) return
  e.preventDefault()
  activeTab.value = neste
  nextTick(() => document.getElementById(`drawer-fane-${neste}`)?.focus({ preventScroll: true }))
}
// Hvis fanen ble usynlig (f.eks. åpnet et Vardåsen-kart med Sporing aktiv),
// fall tilbake til Lag som er garantert alltid synlig.
watch(visibleTabs, (tabs) => {
  if (!tabs.some(t => t.key === activeTab.value)) activeTab.value = 'lag'
}, { immediate: true })

// Tab-bar scroll-piler (v9.3.6) — faneraden overflower på smale skjermer
// (7 faner). Pil venstre/høyre står permanent foran/etter raden som hint om
// at det finnes flere faner, og disables når man er scrollet helt til
// respektive ende. Native implementasjon (Tailwind-prosjekt, ingen Vuetify).
const tabScroller = ref(null)
const canScrollTabsLeft = ref(false)
const canScrollTabsRight = ref(false)
let tabResizeObs = null
let wrapperResizeObs = null

function updateTabScroll() {
  const el = tabScroller.value
  if (!el) { canScrollTabsLeft.value = canScrollTabsRight.value = false; return }
  const max = el.scrollWidth - el.clientWidth
  canScrollTabsLeft.value = el.scrollLeft > 1
  canScrollTabsRight.value = el.scrollLeft < max - 1
}

function scrollTabs(dir) {
  const el = tabScroller.value
  if (!el) return
  el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.6, 120), behavior: 'smooth' })
}

// Drawer-en er v-if, så scroller-elementet finnes først når den er åpen.
// Sett opp ResizeObserver + recompute når den vises eller fanesettet endres.
watch([showControls, visibleTabs], () => {
  nextTick(() => {
    const el = tabScroller.value
    tabResizeObs?.disconnect()
    if (el && typeof ResizeObserver !== 'undefined') {
      tabResizeObs = new ResizeObserver(() => updateTabScroll())
      tabResizeObs.observe(el)
    }
    updateTabScroll()
  })
})

// Maks-visning lar en tynn kart-stripe stå igjen i toppen (100dvh − denne) så
// bruker ser at det ligger et kart under: 32px header-knapp + 12px lik marg over/under.
const MAX_DRAWER_TOP_GAP_PX = 56
// «Minimert» peek for hovedmeny-skuffen: høy nok til at håndtak + tittel er
// synlig (v11.0.61) — før viste 32 px bare håndtaket, som forsvant bak
// nav-baren. Fane-innholdet renderes da under skjermkanten. Tallet er skrudd
// ned fra 138 i v6.5.68: det bar hurtigvalg-raden (Tegnforklaring/GPS/Kompass),
// og med den borte sto peeken igjen med en tom stripe under tittelen.
const MAIN_DRAWER_PEEK_PX = 84
// Kontekst-skuffens minimerte peek: håndtak + koordinat-header synlig.
const CONTEXT_DRAWER_PEEK_PX = 76
const drawer = useDraggableDrawer({ expandedHeight: 0.45, minimizedPeek: MAIN_DRAWER_PEEK_PX, maxTopGapPx: MAX_DRAWER_TOP_GAP_PX })
// Long-press kontekstmeny: nå SAMME UX som hovedmenyen — maksimer / standard /
// minimer (v11.0.61). Minimert viser håndtak + koordinat-header; resten (info
// og valg) skjules under skjermkanten. Lukkes fortsatt helt med X.
const contextDrawer = useDraggableDrawer({ expandedHeight: 0.45, minimizedPeek: CONTEXT_DRAWER_PEEK_PX, maxTopGapPx: MAX_DRAWER_TOP_GAP_PX, allowMinimize: true })
// ── FUNKSJONS-SKUFFENE (v6.6.0) ───────────────────────────────────────────
// Måling, Sporing og Annotering var faner i innstillings-skuffen. Nå har hver
// av dem sitt eget ark, med SAMME form som punkt-arket: 45 dvh starthøyde,
// dra-håndtak med maksimer/minimer, tekststørrelse og lukk i headeren. Skallet
// bor i FunksjonDrawer.vue — kommer det en fjerde funksjon som trenger et
// panel, er den en instans her og ikke en ny komponent.
const FUNKSJON_DRAWER_PEEK_PX = 76
function funksjonDrawer(expandedHeight = 0.45) {
  return useDraggableDrawer({
    expandedHeight,
    minimizedPeek: FUNKSJON_DRAWER_PEEK_PX,
    maxTopGapPx: MAX_DRAWER_TOP_GAP_PX,
    allowMinimize: true,
  })
}
// Måling er lavere enn de andre (v9.0.0): arbeidet skjer PÅ kartet, og arket
// bærer bare et tall og tre knapper.
const maalingDrawer = funksjonDrawer(0.3)
const sporingDrawer = funksjonDrawer()
const annoteringDrawer = funksjonDrawer()
const lagretDrawer = funksjonDrawer()
const maalingOpen = ref(false)
const sporingOpen = ref(false)
const annoteringOpen = ref(false)
const lagretOpen = ref(false)
const lagretFane = ref('stier')
// { fane, id } — raden et trykk i kartet åpnet arket for (v9.0.46).
const lagretFokus = ref(null)
watch(lagretOpen, (apen) => { if (!apen) lagretFokus.value = null })
// Ett sted å lukke alle fra: hver modus-inngang må rydde de andre, og en liste
// med tre kall per kallsted blir to kall neste gang noen legger til en.
// SORTERINGEN STÅR IKKE I LISTA LENGER (v7.7.0): den er ikke et ark, den er en
// modus i snarvei-raden — og raden skjules uansett av hver av modusene her.
function lukkFunksjonsSkuffer() {
  maalingOpen.value = false
  sporingOpen.value = false
  lagretOpen.value = false
  avsluttAnnotering()
}
// Å lukke annoterings-arket avslutter OGSÅ plasserings-modusen (v6.6.3).
// Arket er det eneste stedet modusen kan ses eller slås av: velger man
// «Knaus» og trykker X, ble arket borte mens kartet sto igjen og ventet på et
// trykk, med den lilla ringen rundt symbolene som eneste spor. Neste tapp
// plasserte da et symbol man for lengst hadde gått bort fra. Regelen bor her
// og ikke i `@lukk`-handleren, fordi hver modus-inngang går gjennom
// `lukkFunksjonsSkuffer` og alle skal rydde det samme.
function avsluttAnnotering() {
  annoteringOpen.value = false
  annot.isAnnotateMode.value = false
  annot.selectedSymbol.value = null
}

// Kulturminne-detalj-skuff (Kulturminnesøk brukerminner). Åpnes ved tapp på et
// kulturminne-ikon i kartet. Tittel/kategori er allerede i SVG-en (data-*), mens
// beskrivelse/sted/bilde hentes lazy via fetchKulturminneById (cachet) og fylles
// inn når svaret kommer.
const KULTURMINNE_DRAWER_PEEK_PX = 76
const kulturminneDrawer = useDraggableDrawer({ expandedHeight: 0.45, minimizedPeek: KULTURMINNE_DRAWER_PEEK_PX, maxTopGapPx: MAX_DRAWER_TOP_GAP_PX, allowMinimize: true })
const kulturminneOpen = ref(false)
const kulturminneLoading = ref(false)
// Antall kulturminne-ikoner i det innlastede kartet (settes i setupHostSvg).
// Vises på «Kulturminner»-toggelen. null = vet ikke ennå (ingen innbakte ikoner,
// runtime-fallbacken har ikke svart); 0 = tjenesten svarte og området er tomt.
// Skillet kom i v4.8.6 — før var begge «(0)», og det leste brukeren som at
// funksjonen var borte.
const kulturminneCount = ref(null)
const kulturminneDetail = ref(null)     // { id, kategori, tittel, beskrivelse, kommune, fylke, opprettetAv, link, bilder }
let kulturminneReqId = 0
async function openKulturminneDetail(el) {
  const id = el?.getAttribute('data-kulturminne-id')
  if (!id) return
  const kategori = el.getAttribute('data-kat') || 'annet'
  const tittel = el.getAttribute('data-tittel') || 'Kulturminne'
  // Vis tittel/kategori straks fra SVG-attributtene; hent resten.
  kulturminneDetail.value = {
    id, kategori, tittel, beskrivelse: '', kommune: null, fylke: null, opprettetAv: null, link: null, bilder: [],
    // Nøkkelen bæres av DETALJEN og ikke av skuffen, fordi de to kildene har
    // hvert sitt id-rom (se lib/stjerneminner.js) og skuffen ikke vet hvilken
    // den viser. `full` fra fetchKulturminneById har ikke feltet, så spreaden
    // under beholder den.
    stjerneNokkel: minneNokkel(KILDE_BRUKER, id),
  }
  kulturminneOpen.value = true
  kulturminneDrawer.reset()
  const reqId = ++kulturminneReqId
  kulturminneLoading.value = true
  try {
    const key = kulturminneIdKey(id)
    let full = await cacheGet(key)
    if (!full) {
      full = await fetchKulturminneById(id)
      if (full) cacheSet(key, full, TTL.kulturminne)
    }
    if (reqId !== kulturminneReqId) return  // et nyere klikk vant
    if (full) kulturminneDetail.value = { ...kulturminneDetail.value, ...full, tittel: full.tittel || tittel, kategori }
  } finally {
    if (reqId === kulturminneReqId) kulturminneLoading.value = false
  }
}

// Ringen i kartet må skrives om i det stjerna endres, og merkAlle() gjør begge
// veier — den fjerner like gjerne som den legger til.
function onVeksleStjerne(nokkel) {
  stjerne.veksle(nokkel)
}

function closeKulturminneDetail() {
  kulturminneOpen.value = false
  kulturminneReqId++          // kanseller evt. pågående henting
  kulturminneLoading.value = false
}


// Tekststørrelse i appen (drawer + info-ark): global, styres fra hovedmenyens
// «Tekststørrelse»-knapp (useUiTextScale). CSS `zoom` skalerer hele blokken —
// nødvendig fordi UI bruker faste Tailwind-px-størrelser som ikke arver
// container-font-size.
//
// TO SKALAER, OG SKILLET ER «LESER MAN DET, ELLER LIGGER DET OPPÅ KARTET?»
// (v7.8.33). `uiTextScale` er brukerens egen og går til det man LESER —
// skuff-kroppen, fane-raden, punkt-arket, søkelista. `overleggSkala` går til
// CHROMET: topprada, snarvei-raden, chipene, bannerne, linjalen og kompasset.
// De to er samme tall i portrett; i liggende har overlegget et tak, fordi en
// 411 px høy skjerm ikke har 216 px å gi til knapper. Se useUiTextScale.js.
const { uiTextScale, overleggSkala } = useUiTextScale()
// Desktop: drawer er et høyrestilt side-panel med dra-bar venstrekant
// (min 360px, maks 50vw, bredde lagret i localStorage per spor).
const panel = useResizablePanel('map-panel-width')
// Bredden side-panelet stjeler fra kartet på desktop. Kompass + FAB skyves
// til venstre for panelet, og kart-wrapperen krympes tilsvarende så «Sentrer»
// (reset av pinch/zoom) fyller den synlige flaten, ikke hele viewporten.
const panelOffsetPx = computed(() =>
  isDesktop.value && showControls.value ? panel.width.value : 0
)
// Horisontal midtstilling for midtstilte overlays (tittel-badge, toasts,
// highlight-chip): sentrer i den SYNLIGE kart-flaten, ikke hele viewporten,
// så de ikke drifter til venstre når side-panelet er åpent/endrer bredde.
// Brukes sammen med `-translate-x-1/2` (sentrerer elementet om denne left-en).
// Høyre-offset for kompassnåla: rett til venstre for panelet på desktop.
const floatRightStyle = computed(() => ({
  right: (panelOffsetPx.value > 0 ? panelOffsetPx.value + 12 : 12) + 'px',
}))
const mapCenterStyle = computed(() => ({
  left: panelOffsetPx.value > 0 ? `calc(50% - ${panelOffsetPx.value / 2}px)` : '50%',
}))

// Snarvei-raden sentreres i den SAMME flaten, men kan ikke bruke stilen over:
// et absolutt plassert element med `left: 50%` får bare halve viewporten som
// tilgjengelig bredde, og en rad med `flex-wrap: wrap` bryter da til to linjer
// lenge før den er for bred (målt: 180 px budsjett på en 360 px-skjerm).
// Full bredde + `justify-center` gir samme midtpunkt og hele bredden.
// FRA v7.7.2 DELES BÅNDET MED TOASTENE (MapStatusOverlays) OG DETALJ-CHIPEN
// (MapModeChips): de gikk i nøyaktig samme felle — GPS-toasten brøt til fire
// linjer på en telefon med god plass på begge sider. Chipene som IKKE bryter
// kan gjerne bli i `mapCenterStyle`; en boks som bryter, kan ikke.
const snarveiRadStyle = computed(() => ({ right: `${panelOffsetPx.value}px` }))

// Lukk en åpen info-drawer (kontekstmeny) først — ellers ville begge skuffene
// vært åpne samtidig, med Innstillinger usynlig bak info-draweren.
// Ett ark om gangen: innstillinger legger seg ellers oppå en åpen funksjons-
// skuff, og begge har samme z-40 — den som kom sist vinner, uten at noe sier
// hvorfor.
function openDrawer() {
  closeContextMenu()
  lukkFunksjonsSkuffer()
  showControls.value = true
  drawer.reset()
}
function closeDrawer() { showControls.value = false }

// TANNHJULET VED SNARVEI-KNOTTENE (v7.8.6). Raden bærer grov-knottene for strek
// og relieff; alt annet om kartets uttrykk bor i Kartstil-fana, og dette er
// veien dit — åpnet på riktig fane og rullet til riktig seksjon, så man ikke
// lander øverst i en fane og må lete etter det man nettopp sto i.
//
// RULLINGEN GÅR PÅ SKUFFAS EGEN RULLEFLATE og ikke via `scrollIntoView`:
// MapViews rot er `overflow-hidden`, og en slik boks kan fortsatt rulles
// PROGRAMMATISK — det var nettopp det som dro de åtte lende-pilene ut av
// viewporten da skuffa fokuserte sin første knapp (se `drawerRef`).
// `offsetTop` mot rulleflata er dessuten immun mot `zoom`-laget rundt
// innholdet, i motsetning til en differanse av to `getBoundingClientRect`.
const drawerBodyRef = ref(null)
function apneKartstilSeksjon(seksjon) {
  openDrawer()
  activeTab.value = 'kartstil'
  nextTick(() => {
    const flate = drawerBodyRef.value
    const el = flate?.querySelector(`[data-stil-seksjon="${seksjon}"]`)
    if (!flate || !el) return
    flate.scrollTo({ top: Math.max(0, el.offsetTop - 8), behavior: 'smooth' })
  })
}

// Skuffa er en `role="dialog"`, men BEVISST uten `aria-modal` (v6.5.48): på
// desktop er den et sidepanel uten bakteppe, og kartet ved siden av er fullt
// betjenbart. `aria-modal="true"` ville skjult nettopp det kartet for
// skjermlesere mens brukeren fortsatt kan panorere det med musa. Vi flytter
// fokus INN når den åpnes og TILBAKE når den lukkes, og lar Tab gå videre.
//
// `preventScroll: true` er IKKE valgfritt: MapViews rot er `overflow-hidden`,
// og en `overflow-hidden` boks kan fortsatt RULLES programmatisk. Uten flagget
// dro fokuseringen av skuffas første knapp rota 465 px opp, og de åtte
// lende-pilene havnet utenfor viewporten — de er dokket mot arkkanten, ikke mot
// vinduet. Røyktesten fanget det; ingen enhetstest kan se det.
const drawerRef = ref(null)
let forrigeFokusForSkuff = null
watch(showControls, (paa) => {
  if (paa) {
    forrigeFokusForSkuff = document.activeElement
    requestAnimationFrame(() => drawerRef.value?.querySelector('button')?.focus({ preventScroll: true }))
    return
  }
  if (forrigeFokusForSkuff?.isConnected) forrigeFokusForSkuff.focus({ preventScroll: true })
  forrigeFokusForSkuff = null
})

// Escape lukker skuffa. Den fantes bare som X og som et drag nedover — altså
// ingen vei ut fra tastatur.
function onSkuffKey(e) {
  if (e.key !== 'Escape' || !showControls.value) return
  e.stopPropagation()
  closeDrawer()
}

// Kartstil-styringen: ett trykk setter tema, lag, strek og sti-farger.
// Må stå ETTER useLagStyring, som eier visibleLayers og applyLayerVisibility.
const {
  aktivStil, bruksKartStil, aktivStiPalett, velgStiPalett,
} = useKartStil({ visibleLayers, applyLayerVisibility })

// Lazy DEM-henting for features som trenger høydedata etter at kartet er
// lastet (hill-shading, høydeprofil).
async function ensureDem() {
  if (storedDem.value || !meta.value) return !!storedDem.value
  try {
    const m = meta.value
    const utmBbox = { minE: m.minE, maxE: m.maxE, minN: m.minN, maxN: m.maxN }
    const dem = await fetchDEM(utmBbox, { resolutionM: 10 })
    if (dem && !dem.source?.startsWith('synthetic')) {
      storedDem.value = dem
    }
  } catch { /* nettverksfeil — kall-sites håndterer manglende DEM */ }
  return !!storedDem.value
}

// «STANDARD ZOOM-NIVÅ» ER FJERNET (v7.0.0). Slideren bodde i «Zoom og
// kartutsnitt», som var ett av tre paneler bak et lang-trykk på Lende-knappen
// — altså bak en gest ingenting på skjermen fortalte om. Den er ikke flyttet:
// tallet den satte var et GULV under dekningsskalaen, og dekningen er den som
// faktisk svarer på «fyller kartet skjermen?». Et gulv over den ville dessuten
// zoomet forbi arket på en liten skjerm.

// Kompassnålas modus (v7.8.34). Modulnivå-singleton, så Preferanse-fana og
// kartet leser SAMME tilstand uten en prop-kjede gjennom MapView.
const { zoomUt: kompassZoomUt } = useKompassNord()

// Trykk på kompassnåla. BEGGE moduser tvinger en fersk GPS-fix hvis GPS er
// aktivert (v8.5.2): på toget kan watchPosition henge på en cached koordinat,
// og getCurrentPosition med maximumAge=0 gir alltid ny måling.
//
// `motsatt` KOMMER FRA ET LANG-TRYKK (v7.8.35) og snur valget for dette ene
// trykket, uten å endre innstillingen. Knappen vet ikke hva de to oppførslene
// ER — den sier bare om trykket var det vanlige eller det motsatte — så
// regelen for hva «motsatt» betyr bor HER, ved siden av innstillingen den
// snur. En XOR i knappen ville vært et andre sted å holde den i takt.
function onResetAndRefreshGps({ motsatt = false } = {}) {
  // Kompass-FØLGE roterer kartet etter enhetens retning — å «nullstille til
  // nord» mens den er på gir ingen mening, så den slås av først (samme
  // semantikk som den gamle kompass-FAB-en, som denne knappen har absorbert).
  if (compass.isActive) compass.stop()

  // KNAPPEN HAR TO MODUSER FRA v7.8.34, OG STANDARDEN ER BARE ROTASJONEN.
  // Nåla er et kompass: den viser hvor nord ligger, og trykket vender arket
  // dit. Alt annet under her — dekning, tekstskala, kanthåndtak — er
  // «nullstill visningen», altså en ANDRE handling på samme piksel, og den
  // kostet nærbildet til den som bare hadde mistet retningen. Se
  // useKompassNord for hele begrunnelsen og for hvor bryteren bor.
  //
  // `rotateTo` og ikke `reset`/`panTo`: den vrir rundt VIEWPORT-SENTER og lar
  // skala og forskyvning stå, så det man leste blir stående på skjermen mens
  // det retter seg opp. `nordRotasjon` og ikke 0 — arkets hvilevinkel er sann
  // nord og ikke kartnord (se avsnittet over nordRotasjon).
  const zoomUtNaa = motsatt ? !kompassZoomUt.value : kompassZoomUt.value
  if (!zoomUtNaa) {
    rotateTo(nordRotasjon.value, { animer: true })
    if (userPos.isWatching) userPos.refresh()
    return
  }

  const m = meta.value
  // Skalaen er den STØRSTE av brukerens standard-zoom og DEKNING (v6.5.46).
  // `reset()` alene er meet-tilpasningen: hele arket i letterbox. Det er samme
  // tomrom åpningen ble kvitt i v5.19.2 — og med liggende ark på en høy
  // telefonskjerm er letterboxen nå to kremgule felt over halve skjermen.
  // Regelen «kartet fyller skjermen med god margin» gjelder derfor også her.
  const wrap = wrapperRef.value?.getBoundingClientRect()
  const dekning = dekningsSkala({
    w: wrap?.width, h: wrap?.height, widthM: m?.widthM, heightM: m?.heightM,
  })
  const z = dekning
  if (z > 1 && m?.widthM && m?.heightM) {
    const gpsOk = userPos.isWatching && userPos.svgX != null && !userPos.isOutsideMap
    panTo(gpsOk ? userPos.svgX : m.widthM / 2, gpsOk ? userPos.svgY : m.heightM / 2,
          { vbWidth: m.widthM, vbHeight: m.heightM, targetScale: z })
  } else {
    reset()
  }
  // v9.1.19: «Nullstill zoom» rører KUN zoom/pan/rotasjon — IKKE strek- og
  // relieff-knottene. Brukeren vil beholde sine valgte strek-/relieff-nivåer
  // når de bare vil sentrere/uvri kartet.
  // Tekststørrelse-sliden nullstilles derimot til normal (eksplisitt ønsket):
  // FAB-en er den naturlige «tilbake til standard»-handlingen for visningen.
  labelScaleSlider.value = 0   // watch → applyLabelScale + persist
  if (userPos.isWatching) userPos.refresh()
  // «Sentrer» viser mesteparten av arket — det er det naturlige øyeblikket for
  // kanthåndtakene å presentere seg. De som ikke ligger på en synlig arkkant er
  // ellers skjult (se avslør-notatet i useMapExtend).
  avslorHandtak()
}

// Stjernemerkede kulturminner — brukerens egne markeringer på DETTE kartet.
// Må stå FØR useHeritageLayers: den får `stjerne.merkAlle` inn, og `stjerne` er
// en const (ikke hoistet, se TDZ-regelen i CLAUDE.md). Hooken der er likevel en
// pilfunksjon, så rekkefølgen er belte og seler.
const stjerne = useStjerneminner({
  svgHostRef, mapId: () => mapId.value, isDark,
  lesSvg: nyFlate ? () => flate.lesedok.value : null,
})
// Et kulturminne som er bakt i arket står i DOM-en først når det kommer i
// utsnittet; ringen legges på da.
if (nyFlate) {
  flate.pa('montert', ({ nye }) => {
    if (stjerne.antall.value && nye.some((b) => b.el.hasAttribute?.('data-kulturminne-id'))) stjerne.merkAlle()
  })
}
// Ringen har to valører (lys/mørkt ark), så den må skrives om ved temabytte —
// ellers står en mørk gulltone igjen på et natt-tema der den ikke er å se.
watch(isDark, () => stjerne.merkAlle())

// Stjerna i «Mine kart» åpner kartet zoomet inn på første stjernemerke.
// Bestillingen venter til lasten har satt utsnittet (`stjerneFokusKlarFor`) —
// en panorering før det overskrives av tilpasningen til arket — og til laget
// merket hører til er bygget; de to kulturminne-lagene kommer asynkront.
let stjerneFokusKlarFor = null
// Bakke-meter over skjermens korteste side når stjerna åpner kartet.
const STJERNE_UTSNITT_M = 600
function provStjerneFokus() {
  const b = stjerneFokus.value
  if (!b || b.id !== mapId.value || stjerneFokusKlarFor !== mapId.value || !meta.value) return
  const lag = lagForNokkel(stjerne.stjerner.value[0])
  if (lag && !visibleLayers.value.has(lag)) toggleLayer(lag)
  const maal = stjerne.forsteIKartet()
  if (maal === undefined) return
  stjerneFokus.value = null
  if (!maal) return
  const w = wrapperRef.value, m = meta.value
  const fit = w?.clientWidth ? Math.min(w.clientWidth / m.widthM, w.clientHeight / m.heightM) : 0
  const naer = fit ? Math.min(w.clientWidth, w.clientHeight) / STJERNE_UTSNITT_M / fit : 0
  panToSettled(maal.x, maal.y, {
    vbWidth: m.widthM, vbHeight: m.heightM,
    targetScale: Math.max(scale.value, zoomNearThreshold.value, naer),
  })
}
watch(stjerneFokus, () => provStjerneFokus())

// Stier- og merke-tellerne i «Mine kart» åpner kartet med arket sitt oppe.
// Venter på samme klarsignal som stjerna, så lasten ikke lukker arket igjen.
function provArkBestilling() {
  const b = arkBestilling.value
  if (!b || b.id !== mapId.value || stjerneFokusKlarFor !== mapId.value) return
  arkBestilling.value = null
  if (b.ark === 'stier') apneLagret('stier')
  else if (b.ark === 'stedsmerker') apneLagret('steder')
}
watch(arkBestilling, () => provArkBestilling())

// Fredet-kulturminne-lag + brukerminne-fallback — flyttet til
// useHeritageLayers; meta-watchen under blir her.
const {
  fredetCount, fredetShown, fredetTruncated, fredetLoading, kulturminneStatus,
  applyFredetKulturminneLayer, applyKulturminneFallback,
  openFredetDetailFromEl, refreshFredetCount,
} = useHeritageLayers({
  svgHostRef, visibleLayers, meta,
  lesSvg: nyFlate ? () => flate.lesedok.value : null,
  merkStjerneminner: () => { stjerne.merkAlle(); provStjerneFokus() },
  // Lazy wrapper: applyUprightLabels destruktureres fra useSymbolRenderers
  // lenger nede — direkte referanse her ville truffet TDZ ved setup.
  applyUprightLabels: (...a) => applyUprightLabels(...a),
  kulturminneCount,
  kulturminneDetail, kulturminneLoading, kulturminneOpen, kulturminneDrawer,
})
// Nytt kart lastet → nullstill og hent antall for badgen (liten WFS hits-spørring).
watch(meta, (m) => { fredetCount.value = null; fredetShown.value = null; refreshFredetCount(m) })
// Toast «mange arkeologiske kulturminner» — kun når laget er på og vi kappet.
const showFredetToast = computed(() =>
  fredetTruncated.value && visibleLayers.value.has('fredet-kulturminne'))

// Hydrologiske målestasjoner (NVE HydAPI) — eget togglebart lag (blå dråper).
const hydroOpen = ref(false)
const hydroLoading = ref(false)
const hydroDetail = ref(null)
const HYDRO_DRAWER_PEEK_PX = 76
const hydroDrawer = useDraggableDrawer({ expandedHeight: 0.45, minimizedPeek: HYDRO_DRAWER_PEEK_PX, maxTopGapPx: MAX_DRAWER_TOP_GAP_PX, allowMinimize: true })
const {
  hydroCount, hydroLoadingLayer,
  applyHydroStationLayer, openHydroDetailFromEl, refreshHydroCount,
} = useHydroStations({
  svgHostRef, visibleLayers, meta,
  applyUprightLabels: (...a) => applyUprightLabels(...a),
  hydroDetail, hydroLoading, hydroOpen, hydroDrawer,
})
watch(meta, (m) => { hydroCount.value = null; refreshHydroCount(m) })

// Navne-labels som kan være flerspråklige (norsk - samisk - finsk). Tall-labels
// (kontur-tall, dybde-tall osv.) er ikke med.
const NAME_LABEL_KINDS = new Set([
  'stedsnavn', 'omrade-navn', 'vann-navn', 'peak', 'hytte-navn', 'naturreservat-navn',
])

// Vis kun det norske leddet (default) eller hele det flerspråklige navnet.
// Det fulle navnet lagres i data-name-full ved første kjøring slik at vi kan
// veksle frem og tilbake uten å miste de øvrige språkene — og slik at
// søkeindeksen (useMapSearch) finner alle språk uansett hva som vises.
function applyNameLanguage() {
  if (nyFlate) {
    // Bladene står løsrevet når de ikke er i utsnittet: ta hvert av dem, og
    // lesedokumentet søket leser.
    navnesprakI(flate.lesedok.value)
    for (const b of flate.kf.value?.blader() ?? []) navnesprakI(b.el)
    return
  }
  navnesprakI(svgHostRef.value?.querySelector('svg'))
}
function navnesprakI(root) {
  if (!root) return
  const tekster = root.localName === 'text' && root.hasAttribute('data-label')
    ? [root] : root.querySelectorAll('text[data-label]')
  for (const t of tekster) {
    if (!NAME_LABEL_KINDS.has(t.getAttribute('data-label'))) continue
    // Topp-labels (v12.0.7+) har høyden som inline <tspan data-label=
    // "peak-ele"> INNI navne-teksten. textContent-basert lesing/skriving
    // (v12.1.28 og eldre) (1) forurenset data-name-full med tallet
    // («Vardåsen349» i søket) og (2) SLETTET tspan-en ved tilbakeskriving,
    // så høyde-tallet forsvant fra kartet. Les/skriv derfor kun tekst-nodene
    // når en inline høyde-tspan finnes.
    const inline = t.querySelector('[data-label="peak-ele"]')
    let current
    if (inline) {
      let own = ''
      for (const n of t.childNodes) if (n.nodeType === 3) own += n.textContent
      current = own.trim()
    } else {
      current = (t.textContent || '').trim()
    }
    let full = t.getAttribute('data-name-full')
    if (full == null) {
      if (!current) continue
      full = current
      t.setAttribute('data-name-full', full)
    } else if (inline) {
      // Reparér data-name-full som en tidligere versjon rakk å forurense
      // med høyde-tallet («Vardåsen349» → «Vardåsen»).
      const eleText = (inline.textContent ?? '').trim()
      if (eleText && full !== eleText && full.endsWith(eleText)) {
        full = full.slice(0, -eleText.length).trim()
        t.setAttribute('data-name-full', full)
      }
    }
    const next = showFullNames.value ? full : norwegianName(full)
    if (current === next) continue
    if (inline) {
      for (const n of [...t.childNodes]) if (n.nodeType === 3) t.removeChild(n)
      t.insertBefore(document.createTextNode(next), t.firstChild)
    } else {
      t.textContent = next
    }
  }
}

// Pinch/pan/rotate fryses kun mens aller første last pågår (ingen kart-DOM
// ennå). Mens et ferskt kart fyller inn stier og detaljer (terreng-først)
// ELLER mens et nytt kart bygges on-the-fly, lar vi brukeren pan/zoome/rotere
// fritt: ingenting bygges uten at brukeren har trykket en lende-pil, så en gest
// kan ikke starte en konkurrerende bygging. Når detaljene lander, byttes SVG-en inn via en silent re-render som beholder
// gjeldende transform, så stier/detaljer dukker opp sømløst i brukerens utsnitt.
const pinchEnabled = computed(() => !loading.value)
// panAtRest: la kartet dras også ved nullstilt zoom (se clampPan for canvas-rom).
const {
  scale, translateX, translateY, rotation, reset, panTo, rotateTo, animating, isGesturing,
  zoomTil, zoomGrenser,
} = nyFlate ? flate : usePinchZoom(wrapperRef, {
  enabled: pinchEnabled, panAtRest: true, minScale: () => mosaicMinScale(),
  // Getter: meta finnes ikke ved oppsett (TDZ/livssyklus), og et kart kan byttes.
  nordRotasjon: () => nordRotasjon.value,
})

// ── Sann nord opp ──────────────────────────────────────────────────────────
// `rotation` er og blir SKJERMROTASJONEN av arket. Kartnord (UTM-rutenettet) er
// ikke sann nord, så et ark i hvile står i `nordRotasjon` og ikke i 0 — da peker
// sann nord opp, og to ting som ligger rett nord-sør i terrenget gjør det også
// på skjermen.
//
// AT `rotation` FORTSATT ER SKJERMROTASJONEN ER POENGET: alt som regner på
// skjerm-geometri (upright-labels, pan-clamp, spøkelsesfliser, kontekstnåla)
// leser den og er uendret. Det som er BRUKERENS vinkel — rosa, gradtallet,
// kompassnåla — trekker `nordRotasjon` fra og er den ENE tingen som ble flyttet.
const nordRotasjon = computed(() => sannNordRotasjonForMeta(meta.value))
const nordavvik = computed(() => nordavvikForMeta(meta.value))

// Konvergensens tvillingpris: punktskalaen. Nordavviket over fjernes ved å DREIE
// arket; denne fjernes ved å DELE, og bare i tallene vi viser — geometrien må bli
// liggende i rutemeter fordi den deler rom med DEM-rasteret fra WCS. Ett tall for
// hele arket, av samme grunn som nordavviket er det (se utm.js).
//
// Den bor her og ikke i hver forbruker fordi det er MapView som eier `meta`, og
// fordi et kryss mellom domener er lettere å se når det står samlet i det
// sentrale viewet (CLAUDE.md, v5.16.0).
const punktSkala = computed(() => punktSkalaForMeta(meta.value))

// Desktop uten touch: vis en rotasjons-slider (touch bruker to-finger-rotasjon).
// Detekteres på mount (touch-evner endrer seg ikke i en sesjon i praksis).
const hasTouch = ref(false)
// Desktop-bredde (≥768px): drawer vises som høyrestilt side-panel (som i
// illustrasjons-sporet) i stedet for bunn-ark. Følges med matchMedia.
const isDesktop = ref(false)
let desktopMq = null
function updateIsDesktop() { isDesktop.value = !!desktopMq?.matches }
// Slider-verdi i [-180, 180]. rotation.value akkumulerer fritt; vi normaliserer
// for visning og setter absolutt vinkel via rotateTo ved drag.
const rotationSliderDeg = computed(() => {
  const r = (((rotation.value - nordRotasjon.value) % 360) + 540) % 360 - 180
  return Math.round(r)
})

// ---- Desktop-navigasjon: zoom-skyv og retningsrose ------------------------
// HVORFOR ZOOM-SKYVEN FINNES: uten scrollhjul — styreflate, mus uten hjul —
// er det ingen enkel vei inn i kartet i det hele tatt. Pinch finnes bare på
// berøring, og dobbeltklikk zoomer bare INN. Samme klasse luke som blikk-skyven
// i 3D lukket: en gest som ikke finnes på maskinen du sitter ved.
//
// GRENSENE LESES AV ZOOMEN (zoomGrenser) og skrives ikke av: gulvet er
// mosaikk-avhengig, så en skyv med et påskrevet område ville stått stille i den
// ene enden på et utvidet kart.
//
// ROSA AVLØSER ROTASJONS-SLIDEREN. Tre skyver langs kanten er et instrumentbord;
// en kompass-skive er dessuten den formen en retning HAR. Nåla peker mot nord,
// som på «Sentrer»-knappen, og skiva snurrer med kartet.
const zoomBroekNaa = computed(() => {
  const g = zoomGrenser()
  return zoomBroek(scale.value, g.min, g.maks)
})
const zoomAvlest = computed(() => {
  const s = scale.value || 1
  return s >= 10 ? `${Math.round(s)}×` : `${s.toFixed(1).replace('.', ',')}×`
})
function settZoom(broek) {
  const g = zoomGrenser()
  zoomTil(zoomFraBroek(broek, g.min, g.maks))
}

// KARTFLATA FRA TASTATUR (v6.5.48). Panorering fantes bare som drag og zoom bare
// som hjul/pinch — altså et kart uten en eneste tastatur-inngang, midt i appen.
// Piltastene panorerer, Shift tar tre steg, pluss/minus zoomer. Vi skriver rett
// på translate-refene: watchen på [scale, translateX, translateY, rotation]
// kaller clampPan uansett, så grensene er de samme som for draget. Translate
// ligger UTENFOR rotasjonen i transformen (T ∘ R ∘ S), så «venstre» er venstre
// på skjermen og ikke vestover i terrenget — det er skjermen fingeren drar i.
const KART_PAN_PX = 64
function onKartKeydown(e) {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const steg = e.shiftKey ? KART_PAN_PX * 3 : KART_PAN_PX
  switch (e.key) {
    case 'ArrowLeft': translateX.value += steg; break
    case 'ArrowRight': translateX.value -= steg; break
    case 'ArrowUp': translateY.value += steg; break
    case 'ArrowDown': translateY.value -= steg; break
    case '+': case '=': settZoom(Math.min(1, zoomBroekNaa.value + 0.12)); break
    case '-': settZoom(Math.max(0, zoomBroekNaa.value - 0.12)); break
    case 'h': case 'H':
      if (!(dokkSynlig.value || renFlate.value)) return
      settRenFlate(!renFlate.value); break
    case 'Escape':
      if (!renFlate.value) return
      settRenFlate(false); break
    default: return
  }
  e.preventDefault()
}

// Tekststørrelsen er en INNSTILLING, ikke navigasjon: den settes én gang og
// står. Bak en knapp fordi tre skyver samtidig på et kart er et instrumentbord.
// Tilstanden lagres bevisst ikke — knappen er ett klikk unna, og en skyv som
// står åpen fra forrige økt er tilbake til utgangspunktet.
const labelScaleOpen = ref(false)

// SØYLA STÅR INNENFOR LENDE-PILENES BÅND. De åtte pilene dokker på rammens
// ytterkant (EDGE_FRAME_CHROME.side = 16 px) med et ~26 px bredt knott-hode,
// altså et bånd langs høyre viewportkant — og nordøst-dokka ligger nøyaktig der
// søyla begynner. Søyla er høy nok til å dekke den, så på desktop skyves hele
// kolonnen innenfor båndet. Pilene er transiente og kan ikke flyttes; søyla står
// alltid. Røyktesten måler det med elementFromPoint og ikke med selektorer, så en
// framtidig kollisjon fanges av seg selv.
const NAV_KANTBAND_PX = 34
const navRightStyle = computed(() => ({
  right: (panelOffsetPx.value > 0 ? panelOffsetPx.value + 12 : 12) + NAV_KANTBAND_PX + 'px',
}))

// Pan- og zoom-grensene (hvor langt kartet kan dras, hvor langt ut det kan
// zoomes) bor i usePanGrenser.js. Begge spør mosaikken om utstrekningen, og
// useMapExtend opprettes lenger ned — derfor tilbakekall.
const { mosaicMinScale, clampPan } = nyFlate ? flate : usePanGrenser({
  meta, wrapperRef, wrapperSize, scale, rotation, translateX, translateY,
  ghostRects: () => ghostRects,
  hooks: {
    extendZonesBounds: () => extendZonesBounds(),
    visibleCenterSvg: () => visibleCenterSvg(),
  },
})
watch([scale, translateX, translateY, rotation], clampPan)


// Gest-perf (hva vi slår av under pan/pinch/rotasjon) og jank-måleren bor i
// useGestPerf.js. Hvert tiltak der er et MÅLT tiltak mot hakking på mobil-GPU —
// les toppkommentaren før du fjerner noe som ser overflødig ut.
if (!nyFlate) useGestPerf({ svgHostRef, meta, isGesturing })


// v8.10.4 / v11.0.34: zoom-trappet detalj-LOD via klasser på SVG-host. CSS i
// symbolizer.js gjør selve skjulingen. Tre trinn:
//   • far  (scale < MID)        — oversikt: terreng, vann, kurver, hovednavn
//   • mid  (.zoomed-in, ≥ 1.3)  — + mellomnivå-detaljer (uendret fra før)
//   • near (.zoom-near, ≥ 2.5)  — «nesten helt inn»: høyde-tall (kontur + innsjø-
//                                 moh), bekke-navn, små stedsnavn — alle detaljer
// Fine labels er uleselig små (og dyre å text-shape) ved utzoom, så de holdes
// igjen til brukeren faktisk kan lese dem. NEAR-terskelen er live-justerbar i
// Utvikler-fanen (useLodTuning) og matcher zoom-målet når et søketreff velges
// (selectSearchResult), så et valgt navn alltid blir synlig.
const ZOOMED_IN_THRESHOLD = 1.3
const {
  zoomNearThreshold, nameBudgetFar, nameBudgetMid, nameBudgetNear, resetLodTuning,
} = useLodTuning()
// Brukervalgbart font-par for kart-navn (Innstillinger-fanen). Settes som
// --land-font / --water-font på SVG-host-en → live bytte uten re-render.
const { fontPairId, landFont, waterFont, FONT_PAIRS } = useLabelFonts()
// Navnetetthet (rutenett-kvote for tetthets-budsjettet) — brukervalg i Innstillinger.
// applyToAll PÅ = global tetthet; AV = per-kart-overstyring for kartet du ser på.
const { densityId, applyToAll: densityApplyToAll, cellPx: nameCellPx, K: nameK, DENSITY_PRESETS, setCurrentMap: setDensityMap } = useLabelDensity()
function applyZoomTierClasses(svg, s) {
  if (!svg || nyFlate) return
  svg.classList.toggle('zoomed-in', s >= ZOOMED_IN_THRESHOLD)
  svg.classList.toggle('zoom-near', s >= zoomNearThreshold.value)
}
// Perf: watcheren fyrer på hver pinch-frame, men trinnene endrer seg maks to
// ganger under en zoom. Hopp over querySelector + toggle når verken .zoomed-in
// eller .zoom-near krysser terskelen sin. Direkte kall (SVG-bytte i
// useMapLoadPipeline) applikerer fortsatt klassene på fersk SVG uavhengig.
let prevZoomTier = { zoomedIn: null, near: null }
watch(scale, (s) => {
  const zoomedIn = s >= ZOOMED_IN_THRESHOLD
  const near = s >= zoomNearThreshold.value
  if (zoomedIn === prevZoomTier.zoomedIn && near === prevZoomTier.near) return
  prevZoomTier = { zoomedIn, near }
  applyZoomTierClasses(svgHostRef.value?.querySelector('svg'), s)
}, { immediate: true })
// Gjeldende zoom-trinn (debug-indikator i Utvikler-fanen).
const zoomTier = computed(() => {
  const s = scale.value || 1
  if (s >= zoomNearThreshold.value) return 'near'
  if (s >= ZOOMED_IN_THRESHOLD) return 'mid'
  return 'far'
})
// Live-justering av tuning-knottene → re-applikér klasser + navn-LOD straks.
watch(zoomNearThreshold, () => {
  applyZoomTierClasses(svgHostRef.value?.querySelector('svg'), scale.value)
  scheduleNameLOD()
})
watch([nameBudgetFar, nameBudgetMid, nameBudgetNear], () => scheduleNameLOD())
// Navne-LOD-en bor i kartflata; tallene er de samme bryterne.
const navneLodValg = () => ({
  budsjett: [nameBudgetFar.value, nameBudgetMid.value, nameBudgetNear.value],
  cellPx: nameCellPx.value, K: nameK.value, naer: zoomNearThreshold.value,
})
if (nyFlate) {
  watch([zoomNearThreshold, nameBudgetFar, nameBudgetMid, nameBudgetNear, nameCellPx, nameK],
    () => flate.kf.value?.settNavneLod(navneLodValg()))
}

// Kart-knottene (strek, relieff, tekst-skala, font) og FAB-panelene deres bor
// i useKartKnotter.js. Tre lag som ikke er det samme: knotten er global og
// persistert, panelet er per kart, og temaet kan slå relieffet av uten å lagre
// noe. `reliefActive` er det render-koden skal se på.
const knotter = useKartKnotter({
  svgHostRef, meta, currentTheme,
  fontPairId, landFont, waterFont,
  // Gettere/tilbakekall: alt dette eies av composables som opprettes lenger ned
  // i fila (useNavnLod, useReliefRender, useGhostTiles) — TDZ-regelen.
  labelBoxCache: () => labelBoxCache,
  hooks: {
    applyHillshade: () => applyHillshade(),
    updateGhostReliefOpacity: () => updateGhostReliefOpacity(),
    renderGhostTiles: () => renderGhostTiles(),
    invalidateReliefBands: () => invalidateReliefBands(),
    scheduleNameLOD: () => scheduleNameLOD(),
  },
})
const {
  bindKartId,
  strokeStepIndex, reliefStepIndex, strokeScale, reliefOpacity,
  labelScaleSlider, userLabelScale, labelScalePct,
  LABEL_SCALE_MIN, LABEL_SCALE_MAX, STROKE_STEPS, RELIEF_STEPS, RELIEF_BANDS,
  FRESH_RELIEF_MIN_IDX, RELIEF_LS_KEY, RELIEF_DEFAULT_IDX,
  knobHint, flashKnobHint,
  reliefEnabled, reliefMode, reliefActive, reliefAutoOff,
  globalReliefEnabled, globalReliefMode, clearReliefAutoOff,
  strokeTuning, strokeEffective, trailColors, trailColorsEffective,
  trailColorSwatches,
  strokePanelSaveDefault, strokePanelReset,
  reliefPanelSaveDefault, reliefPanelReset,
  settStrekZoomKomp, settTekstZoomKomp, applyStrokeOverrides, applyTrailColors,
  applyLabelFonts,
} = knotter
// Strek og skrift: kartflata regner zoom-kompensasjonen selv og skriver
// variablene. Watchen er `post`, så den kommer etter knottenes egen skriving.
const applyStrokeScale = nyFlate ? () => flate.kf.value?.settStrek(strokeStepIndex.value) : knotter.applyStrokeScale
const applyLabelScale = nyFlate ? () => flate.kf.value?.settTekstSkala(userLabelScale.value) : knotter.applyLabelScale
if (nyFlate) {
  watch(strokeStepIndex, applyStrokeScale, { flush: 'post' })
  watch(userLabelScale, applyLabelScale, { flush: 'post' })
}

// Strek-kompensasjon ved dyp zoom (lib/zoomKomp.js). Skrives når zoomen har
// SATT seg, ikke per frame: variabelen står på SVG-rota, og en skriving der
// rasteriserer hele arket på nytt — under en gest er kartet et composited lag
// nettopp for å slippe det (samme kontrakt som zoom-trinn-klassene over).
let strekKompTimer = null
function oppdaterStrekZoomKomp() {
  strekKompTimer = null
  if (isGesturing.value || animating.value) return   // slutten trigger watchen på nytt
  const m = meta.value, w = wrapperRef.value
  if (!m?.widthM || !w?.clientWidth) return
  const fit = Math.min(w.clientWidth / m.widthM, w.clientHeight / m.heightM)
  const pxPerM = fit * (scale.value || 1)
  if (!nyFlate) {
    settStrekZoomKomp(strekZoomKomp(pxPerM))
    settTekstZoomKomp(tekstZoomKomp(pxPerM, m.widthM), TEKST_GLORIE_PX / pxPerM)
  }
  stjerne.settZoom(pxPerM)
}
watch([scale, meta, isGesturing, animating], () => {
  if (strekKompTimer) clearTimeout(strekKompTimer)
  strekKompTimer = setTimeout(oppdaterStrekZoomKomp, 140)
})
onUnmounted(() => { if (strekKompTimer) clearTimeout(strekKompTimer) })

// Standarder for NYE kart (forsidens søk/GPS-flyt): bredde-slider + format- og
// ekvidistanse-knapper i «Innstillinger»-fanen. null-bredde = DEFAULT_MAP_WIDTH_KM.
// Endrer ikke kartet som vises nå — kun neste nye kart.
const { mapSizeKm, mapFormat } = useMapSizePreference()
// Slider-binding: viser 10 km når intet er valgt; lagrer null når brukeren
// står på default (så en framtidig default-endring slår gjennom), ellers tallet.
const mapSizeSlider = computed({
  get: () => mapSizeKm.value ?? DEFAULT_MAP_WIDTH_KM,
  set: (v) => { mapSizeKm.value = (v === DEFAULT_MAP_WIDTH_KM ? null : v) },
})

// «Bygg om dette området i valgt størrelse» (Innstillinger-fanen): rebygger
// samme senter på nytt med valgt størrelse/format/ekvidistanse, så man kan
// teste samme sted uten å gå tilbake til forsiden. Lager et NYTT kart (ny id)
// og navigerer dit. «Nullstill» = DEFAULT_MAP_WIDTH_KM-kvadrat med auto-ekvidistanse.
async function rebuildAtChosenSize(km = mapSizeKm.value) {
  const m = meta.value
  if (!m?.bbox || buildingOnTheFly.value) return
  const lat = (m.bbox.south + m.bbox.north) / 2
  const lon = (m.bbox.west + m.bbox.east) / 2
  const dims = {
    halfKm: (km ?? DEFAULT_MAP_WIDTH_KM) / 2,
    aspect: aspectForFormat(mapFormat.value),
  }
  closeDrawer()
  buildingOnTheFly.value = true
  buildingProgress.value = 'Bygger om i valgt størrelse …'
  try {
    // Behold kartets navn (stedsnavn + dato, f.eks. «Mjøsa 19. juli») ved
    // ombygging. Navnet ligger i mapTitle (fra lagringen), IKKE i meta —
    // meta.navn er undefined, så det gamle `m.navn ?? 'Kart'` ga alltid «Kart».
    const keepName = mapTitle.value?.trim() || 'Kart'
    const { id } = await buildMapFromCenter({
      center: { lat, lon, name: keepName },
      ...dims,
      equidistanceM: effectiveEquidistanceForWidthKm(km),
      navn: keepName,
      terrainFirst: true,
      onProgress: (msg) => { buildingProgress.value = msg },
    })
    router.push({ name: 'kart-vis', params: { id } })
  } catch (e) {
    console.error('Bygg-om feilet:', e)
    buildingOnTheFly.value = false
    buildingProgress.value = ''
    showAutoMapToast('Kunne ikke bygge om kartet')
  }
}

// ARKETS TAK ER ET AREAL FRA v8.0.6: 32 × 32 km, omregnet til fliser av
// aktiv flis' størrelse (flisTakForAreal i tileCache.js — der står hvorfor).
// Fram til nå var det et fast antall: en slider til v7.0.0, så 25, så 9 fra
// v7.8.15 da byggingen tok et halvt minutt per flis.
//
// Taket er ARKETS, og ikke lenger cachens: pruneAutoTiles telte auto-fliser i
// HELE lagringen og slettet de fjerneste over grensa — altså kanten av et annet
// ark man hadde bygd et annet sted. Porten (plassIArket) hindrer at et ark
// vokser forbi taket, og flisene er bygd på bestilling, så det finnes ingen
// cache å kappe. Kappingen er tatt ut av useMapExtend.
//
// Merk at `useGhostTiles`' node-tak er max(MAX_GHOST_NODER = 12, maxTiles), så
// modellen rekker minst like langt som arket: den skal aldri være det som
// begrenser. Tallet står i Utvikler-fana som `autoTileCount / maxTiles`.
const maxTiles = computed(() => flisTakForAreal(meta.value?.widthM, meta.value?.heightM))

// Flerspråklige navn (norsk - samisk - finsk) i Nord-Norge. Default AV = vis
// kun det norske leddet for et renere kart; PÅ = vis hele det flerspråklige
// navnet slik OSM lagrer det. Søk treffer alltid alle språk (useMapSearch
// leser data-name-full uavhengig av hva som vises).
const SHOW_FULL_NAMES_LS_KEY = 'lende-show-full-names'
const showFullNames = ref((() => {
  try { return localStorage.getItem(SHOW_FULL_NAMES_LS_KEY) === '1' } catch { return false }
})())
// MERK: watch-en MÅ stå etter showFullNames-deklarasjonen — watch() kjøres ved
// setup, og en watch plassert før ref-en traff TDZ («Cannot access … before
// initialization») som krasjet hele MapView til sort skjerm.
watch(showFullNames, () => {
  try { localStorage.setItem(SHOW_FULL_NAMES_LS_KEY, showFullNames.value ? '1' : '0') } catch { /* noop */ }
  applyNameLanguage()
  // Navnene endret bredde → la navn-LOD revurdere hvilke som får plass.
  scheduleNameLOD()
})

watch([densityId, densityApplyToAll], () => scheduleNameLOD())

// ── LENDE-KNAPPEN ER BORTE (v7.0.0) ─────────────────────────────────────
// Ankeret nede til høyre bar tre knotter bak en toggle, hver med et panel bak
// et lang-trykk på 600 ms. Det var appens siste sted der en funksjon bare
// fantes for den som gjettet en gest — og gesten sa ingenting om hva den
// gjorde. Knottene «Strek» og «Relieff» er nå snarveier med et tannhjul
// (se SNARVEI_HANDLING), «Sentrer» er absorbert av «Nord opp» i nav-gruppen,
// og «Zoom og kartutsnitt» er slettet: alt den bar sto allerede i
// Innstillinger, eller er nå et fast tall.
//
// Chatten er en snarvei helt sist, gatet på invitasjonstoken som før — og fra
// v7.8.17 er det igjen bokstavelig sant: den runde chat-knappen nede til høyre
// er borte, og `lendeChatEnabled` gater nå SNARVEIEN (`chat` inn i
// `snarveierIRekkefolge`). Logo-URL-en gikk med knappen: raden tegner sin egen
// snakkeboble fra SnarveiIkon.
const lendeChatEnabled = hasAiToken()

// Unified transform: translate ∘ rotate ∘ scale med transform-origin 0 0.
// Én enkelt transform-matrise lar oss rotere rundt vilkårlig pivot (finger-
// senter) ved å oppdatere translate samtidig — to nested transformer ville
// låst rotasjonen til element-senter (v8.9.2).
const mapTransformStyle = computed(() => {
  // v8.10.4 — Perf: will-change: transform under aktiv gest/anim hinter til
  // browseren at en composited layer skal opprettes for kart-divet, så
  // transform-oppdateringer skjer på GPU uten å trigge layout/paint av
  // SVG-content. Settes tilbake til 'auto' i hvile så vi ikke holder
  // GPU-memory unødvendig i bakgrunnen.
  const active = (isGesturing && isGesturing.value) || animating.value
  return {
    transform: `translate(${translateX.value}px, ${translateY.value}px) `
             + `rotate(${rotation.value}deg) scale(${scale.value})`,
    transformOrigin: '0 0',
    transition: animating.value ? 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
    willChange: active ? 'transform' : 'auto',
  }
})

// «Utenfor kartet» måles mot HELE arket (aktiv flis ∪ nabofliser), ikke mot
// aktiv flis alene — ellers varsler vi om at brukeren er utenfor et kart hen
// står midt i. extendZonesBounds eies av useMapExtend lenger ned; derfor getter.
const userPos = useUserPosition(() => meta.value, () => extendZonesBounds())
const proximity = useProximityAlert(() => userPos, () => punktSkala.value)
const compass = useCompass()

// Kompass-FAB-en (pointNorth) er fjernet (v1.0.77): «Sentrer»-knappen i FAB-
// stacken nullstiller allerede zoom OG rotasjon, og bærer nå kompassnåla som
// ikon. Kompass-FØLGE (heading-modus) toggles fortsatt via «Kompass»-knappen i
// Innstillinger-skuffen.

// Annoteringsmodus — point-symboler over auto-generert kart
const mapId = computed(() => route.params.id ?? 'vardasen')

// ── Gi kart nytt navn ─────────────────────────────────────────────────────
// Innebygde kart (Vardåsen) ligger ikke i lagringen og kan ikke gis nytt navn.
const canRenameMap = computed(() => !BUILTIN[mapId.value])

// ── Kartet ble slettet under føttene på oss (v7.8.13) ───────────────────────
// «Mine kart» kan slette det kartet man STÅR i, og fram til nå skjedde det
// ingenting på skjermen: SVG-en var alt rendret, spøkelsesflisene lå rundt, og
// visningen oppførte seg som et kart helt til neste last. Eieren meldte det som
// at «Lende har kartet i minnet fortsatt», og det er en presis beskrivelse.
//
// VI NAVIGERER IKKE BORT AV OSS SELV. Et kart som forsvinner og en visning som
// samtidig hopper et annet sted er to ting på én gang, og den som nettopp
// ryddet i lista skal få se hva som skjedde. Overlayet dekker flata og bærer de
// to veiene videre.
//
// Innebygde demokart kan ikke slettes, så de trenger ingen sjekk — men `null`
// (Slett alle) tar med seg alt som IKKE er innebygd, og det er nettopp det
// `BUILTIN`-porten her sier.
const kartSlettet = ref(false)
const { openMenuSheet, byggNyttTurkartHer } = useAppMenu()
const stoppSlettLytter = onKartSlettet((id) => {
  if (BUILTIN[mapId.value]) return
  if (id === null || id === mapId.value) kartSlettet.value = true
})
onUnmounted(() => stoppSlettLytter())
// En navigasjon til et annet kart rydder meldinga: `mapId` er ruta, så et bytte
// er per definisjon et annet kart enn det som ble slettet.
watch(mapId, () => { kartSlettet.value = false })
const renameOpen = ref(false)
function openRename() {
  if (canRenameMap.value) renameOpen.value = true
}
async function onRenameSave(navn) {
  const saved = await renameMap(mapId.value, navn)
  if (saved) mapTitle.value = saved
}
// Bind per-kart-overstyringene (navnetetthet, strek-tuning, relieff) til
// kartet som vises.
watch(mapId, (id) => {
  setDensityMap(id)
  bindKartId(id)          // strek-tuning + sti-farger + relieff (useKartKnotter)
}, { immediate: true })
const annot = useMapAnnotations(mapId.value)
// Stifinner — rutenavigasjon A→B på sti-laget. Egen modus-maskin (idle →
// pickingStart → showing); gjensidig utelukkende med måling/annotering.
// `dem`-getteren gjør hull-broingen i grafen terrengbevisst: et hull mellom to
// stier broes ikke når terrenget over det er for bratt å krysse (v5.6.0).
// storedDem hentes asynkront — useStifinner bygger grafen på nytt når den
// lander, og watchen under reberegner en rute som alt vises.
// medAlleFliser sendes som en WRAPPER, ikke som verdien: useGhostTiles opprettes
// ~300 linjer lenger ned, og en direkte referanse ville truffet TDZ. Pilfunksjonen
// slår opp navnet først når Stifinneren faktisk bygger grafen. Se CLAUDE.md.
const sti = useStifinner({
  dem: () => storedDem.value,
  medAlleFliser: (fn) => medAlleSpokelserFestet(fn),
  punktSkala: () => punktSkala.value,
})
// Settes ved setupHostSvg: har kartet routbare sti-/vei-lag? Styrer om
// «Naviger hit» vises.
const mapHasTrails = ref(false)
const showSymbolPalette = ref(false)
// Søk i kartet (treff, highlight-ring, sentrering) bor i useKartSok.js.
// panToSettled der løser mobil-tastatur-resizen; les kommentaren i fila før du
// endrer sentreringen. Det GLOBALE stedssøket blir her nede — å velge et
// globalt treff bygger et nytt kart, og det er bygge-domenet.
const {
  mapSearch, searchQuery, searchResults, searchIndex, arkIndex,
  searchOpen, highlightedFeature, sokTips, sokTipsAlle,
  openSearch, closeSearch, clearHighlight,
  panToSettled, stopPanSettle, selectSearchResult,
  searchActiveIndex, onSearchKeydown,
} = useKartSok({
  svgHostRef, wrapperRef, meta, scale, isGesturing, zoomNearThreshold,
  panTo,
  // Getter: settet eies av useNavnLod, som opprettes lenger ned i fila.
  forcedVisibleNameEls: () => forcedVisibleNameEls,
  // WRAPPER, ikke verdien: useGhostTiles opprettes ~270 linjer lenger ned, og en
  // direkte referanse ville truffet TDZ (samme grunn som `sti` over). Søket
  // bruker den til å lese navn i nabofliser som er demontert fra DOM-en.
  medAlleFliser: (fn) => medAlleSpokelserFestet(fn),
  arkNavn: (vedDel) => alleArkNavn(vedDel),
  lesSvg: nyFlate ? () => flate.lesedok.value : null,
  // Samme grunn — useMapExtend opprettes lenger ned. Søket måler avstanden fra
  // utsnittet med den, så trefflista kan si «1,2 km» i stedet for hvilken flis
  // treffet tilfeldigvis ligger i (v6.5.81).
  visibleCenterSvg: () => visibleCenterSvg(),
  hooks: {
    renderHighlight: () => renderHighlight(),
    closeDrawer: () => closeDrawer(),
    clearGlobalSearch: () => { placeSearch.query.value = '' },
  },
})

// Globalt stedssøk (Kartverket SSR + Nominatim) PARALLELT med kart-søket:
// kart-søket ser bare navn i det rendrede SVG-et, så globale forslag vises
// alltid i tillegg («Andre steder») — velges ett, bygges et nytt kart der.
// At søkeordet også finnes i kartet er uviktig; det nye kartet får uansett
// navn etter treffet. Debounce/abort ligger i composablen.
const placeSearch = useNominatim({ debounceMs: 350 })
const globalResults = placeSearch.results
const globalSearching = placeSearch.isSearching
watch(searchQuery, (q) => {
  placeSearch.query.value = (q ?? '').trim().length >= 2 ? q : ''
})

// Gjenbruker buildMapFromCenter (samme flyt som on-the-fly-bygging og
// rebuildAtChosenSize) med brukerens standarder (størrelse/format/ekvidistanse).
async function onSelectGlobalPlace(hit) {
  if (buildingOnTheFly.value) return
  searchOpen.value = false
  mapSearch.clear()
  placeSearch.query.value = ''
  const widthKm = mapSizeKm.value ?? DEFAULT_MAP_WIDTH_KM
  const dims = { halfKm: widthKm / 2, aspect: aspectForFormat(mapFormat.value) }
  buildingOnTheFly.value = true
  buildingProgress.value = `Bygger kart ved ${hit.shortName} …`
  try {
    const { id } = await buildMapFromCenter({
      center: { lat: hit.lat, lon: hit.lon, name: hit.shortName },
      ...dims,
      equidistanceM: effectiveEquidistanceForWidthKm(widthKm),
      navn: hit.shortName,
      terrainFirst: true,
      onProgress: (msg) => { buildingProgress.value = msg },
    })
    router.push({ name: 'kart-vis', params: { id } })
  } catch (e) {
    console.error('Bygg fra søk feilet:', e)
    buildingOnTheFly.value = false
    buildingProgress.value = ''
    showAutoMapToast('Kunne ikke bygge kart her')
  }
}


// ── «Nærmeste …»-snarveier (parkering / toalett / holdeplass) ─────────────
// Highlighter samme rosa puls-ring som et fritekstsøk-treff, men finner
// nærmeste POI av en gitt type RELATIVT til long-press-punktet (PUNKT-arket).
// Et generelt søk gir ikke mening her — «nærmeste» må ha et referansepunkt.
const POI_KINDS = {
  parkering:  { label: 'Nærmeste parkering',  selector: '[data-layer="parkering"] g[transform]' },
  toalett:    { label: 'Nærmeste toalett',    selector: '[data-layer="sjo-poi"] g[data-iso="554"]' },
  holdeplass: { label: 'Nærmeste holdeplass', selector: '[data-layer="holdeplass"] g[transform]' },
}

// Antall POI pr type i det lastede kartet — styrer om snarvei-knappen er
// aktiv eller grået ut. Beregnes når SVG-en er lastet (kartet endrer seg ikke
// etterpå utenom highlight/spor-overlays).
const poiCounts = ref({ parkering: 0, toalett: 0, holdeplass: 0 })
// Aktiv flis som HELT ark. På den nye flata står bare utsnittet i DOM-en, så
// det som skal telle eller lete i hele arket leser lesedokumentet.
const heltArk = () => (nyFlate ? flate.lesedok.value : svgHostRef.value?.querySelector('svg'))
function computePoiAvailability() {
  const svg = heltArk()
  const next = { parkering: 0, toalett: 0, holdeplass: 0 }
  if (svg) {
    for (const kind of Object.keys(POI_KINDS)) {
      next[kind] = svg.querySelectorAll(POI_KINDS[kind].selector).length
    }
  }
  poiCounts.value = next
}

function fmtDist(m) {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`
}

// Finn + highlight nærmeste POI av `kind` relativt til (ox, oy) i viewBox-meter.
function nearestPoi(kind, ox, oy) {
  const cfg = POI_KINDS[kind]
  const svg = heltArk()
  if (!cfg || !svg || !meta.value || ox == null || oy == null) return

  let best = null, bestD2 = Infinity
  for (const el of svg.querySelectorAll(cfg.selector)) {
    const m = (el.getAttribute('transform') || '').match(/translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/)
    if (!m) continue
    const x = parseFloat(m[1]), y = parseFloat(m[2])
    const d2 = (x - ox) ** 2 + (y - oy) ** 2
    if (d2 < bestD2) { bestD2 = d2; best = { x, y, el } }
  }
  if (!best) return   // knappen er uansett grået ut når kartet mangler typen

  const name = best.el.getAttribute('data-name')
  const distLabel = fmtDist(Math.sqrt(bestD2))
  // To-linjers chip: stedsnavnet (om det finnes) på linje 1, type + avstand
  // fra markert punkt på linje 2. Uten navn løftes typen til linje 1.
  highlightedFeature.value = name
    ? { name, sub: `${cfg.label} · ${distLabel}`, x: best.x, y: best.y, kind }
    : { name: cfg.label, sub: `${distLabel} fra punktet`, x: best.x, y: best.y, kind }
  panTo(best.x, best.y, { vbWidth: meta.value.widthM, vbHeight: meta.value.heightM, targetScale: Math.max(scale.value, zoomNearThreshold.value) })
  renderHighlight()
}

// Fra PUNKT-arket: nærmeste relativt til long-press-punktet, så lukk arket.
function nearestPoiFromPoint(kind) {
  const p = contextMenuPoint.value
  if (!p || !poiCounts.value[kind]) return
  nearestPoi(kind, p.svgX, p.svgY)
  closeContextMenu()
}

// Navn-LOD (hvilke stedsnavn som får plass) — flyttet til useNavnLod.js.
// Kontrakten: alle navn forblir søkbare, geometri toggles aldri, og skjulingen
// bruker klassen `name-lod-off` (CSS nederst i denne fila) så eksport/print
// alltid viser alt.
const {
  forcedVisibleNameEls, labelBoxCache,
  resetPrevShownNames, applyNameLOD, scheduleNameLOD,
} = nyFlate ? {
  forcedVisibleNameEls: new Set(), labelBoxCache: new Map(),
  resetPrevShownNames: () => {}, applyNameLOD: () => {},
  scheduleNameLOD: () => flate.kf.value?.oppdater({ ro: true }),
} : useNavnLod({
  svgHostRef, wrapperRef, meta,
  scale, rotation, translateX, translateY,
  // Getter: mapSearch-indeksen bygges om ved hvert kartbytte.
  searchIndex: () => mapSearch.index.value,
  zoomNearThreshold, zoomedInThreshold: ZOOMED_IN_THRESHOLD,
  nameBudgetFar, nameBudgetMid, nameBudgetNear,
  nameCellPx, nameK,
  // SNARVEI-RADEN ER EN HINDRING FOR NAVN (v7.8.23). Den er arkets største
  // overlegg, og et stort mørkt stedsnavn under den slår knappeteksten ut.
  // Boksen er PILLA og ikke innpakningen rundt: innpakningen er full bredde med
  // `justify-center`, så den ville ryddet hele toppen av arket. Se punkt 4 i
  // useNavnLod. Står raden i en modus som skjuler den, finner selektoren
  // ingenting, og hindringen forsvinner av seg selv.
  hindringSelektorer: ['[data-dokk]:not([inert]) .snarvei-pille'],
})

// Viewport-culling (skjul vektorer utenfor utsnittet) — flyttet til
// useViewportCull.js. Klassen `vp-cull` har samme eksport-kontrakt som
// `name-lod-off`; kill switch i Utvikler-fanen via toggleCull.
const {
  cullStats, cullDisabled, toggleCull,
  buildCullDomIndex, applyViewportCull, resetViewportCull,
} = nyFlate ? {
  cullStats: ref({ indexed: 0, culled: 0, ms: 0 }), cullDisabled: ref(false), toggleCull: () => {},
  buildCullDomIndex: () => {}, applyViewportCull: () => {}, resetViewportCull: () => {},
} : useViewportCull({
  svgHostRef, wrapperRef, meta,
  scale, rotation, translateX, translateY, isGesturing,
})

// Hold ringen på konstant skjerm-størrelse ved zoom.
watch(scale, () => { if (highlightedFeature.value) renderHighlight() })


watch(() => proximity.active.value, () => renderProximityTarget(), { deep: true })
watch(scale, () => { if (proximity.active.value) renderProximityTarget() })

// ── Share-flow ────────────────────────────────────────────────────────────
// Bygger URL som tar mottaker til samme kart-utsnitt. Built-in kart pekes
// direkte på /kart/:id; brukers egne kart deles som /kart/nytt?lat=&km=&eq=
// så mottaker selv kan generere sin lokale kopi (SVG-en bor i IndexedDB
// hos sender).
//
// «Del kart» (uten `place`) deler kun utsnittet. «Del kart og sted» sender med
// et markert sted som eksakte koordinater (slat/slon) + navn (hl): mottakeren
// får en rosa puls-markering på NØYAKTIG samme punkt — robust uavhengig av om
// navnet finnes i deres ferske søkeindeks, så stedet ikke går tapt.
// Lende-chat-konteksten settes lenger ned (etter stiSelectedClimb) — watcheren
// trenger klatretallene, og en referanse hit oppe ga TDZ-krasj ved mount
// (v4.2.5-regresjonen: svart skjerm + tilbake til forsiden).
const { setChatContext, openChat, chatOpen } = useLendeChat()
onUnmounted(() => setChatContext(null))

function maybeHighlightFromQuery() {
  const hl = route.query.hl
  const slat = parseFloat(route.query.slat)
  const slon = parseFloat(route.query.slon)
  const svg = svgHostRef.value?.querySelector('svg')
  if (!svg) return
  stjerneFokusKlarFor = mapId.value
  provStjerneFokus()
  provArkBestilling()

  // «Del kart og sted»: eksakte koordinater → samme rosa markering som om
  // mottakeren selv hadde søkt i utsnittet. Koordinat-basert er robust;
  // navne-oppslaget under er bare fallback for eldre lenker (kun ?hl=).
  if (Number.isFinite(slat) && Number.isFinite(slon) && meta.value) {
    const { x, y } = wgs84ToSvg(slat, slon, meta.value)
    highlightedFeature.value = { name: hl ? String(hl) : 'Delt sted', x, y, kind: 'delt-sted' }
    panTo(x, y, { vbWidth: meta.value.widthM, vbHeight: meta.value.heightM, targetScale: zoomNearThreshold.value })
    renderHighlight()
    return
  }

  if (!hl) return
  const match = findByName(mapSearch.index.value, String(hl))
  if (!match) return
  highlightedFeature.value = { name: match.name, x: match.x, y: match.y, kind: match.kind }
  if (meta.value) {
    panTo(match.x, match.y, { vbWidth: meta.value.widthM, vbHeight: meta.value.heightM, targetScale: zoomNearThreshold.value })
  }
  renderHighlight()
}

// Lende-chat ber om en markering («kan du merke det»). Finner vi navnet i
// kartets egen søkeindeks, går vi gjennom selectSearchResult — da er resultatet
// per definisjon identisk med at brukeren valgte treffet i søket selv (navne-
// LOD-en låses opp, utsnittet panner dit, puls-ringen tegnes). Ellers merkes
// koordinatene direkte, som en delt sted-lenke.
const { kommando: merkeKommando } = useMapHighlight()
// Markering krever et lastet kart med ferdig søkeindeks — chatten spør om
// dette før den påstår at noe er merket.
watch(searchIndex, (idx) => publiserMerkeKlar((idx?.length ?? 0) > 0), { immediate: true })
onUnmounted(() => publiserMerkeKlar(false))
watch(merkeKommando, (cmd) => {
  if (!cmd) return
  if (cmd.fjern) { clearHighlight(); return }
  // `punkt`: koordinatene ER svaret (en peker fra chatten). Et navneoppslag
  // ville truffet en navnebror — stasjonen «Stordammen» er ikke vannet.
  const match = cmd.navn && !cmd.punkt ? findByName(mapSearch.index.value, String(cmd.navn)) : null
  if (match) { selectSearchResult(match); return }
  if (!meta.value || !Number.isFinite(cmd.lat) || !Number.isFinite(cmd.lon)) return
  const { x, y } = wgs84ToSvg(cmd.lat, cmd.lon, meta.value)
  highlightedFeature.value = {
    name: cmd.navn || 'Markert sted', sub: cmd.sub, x, y, kind: 'chat-merke',
  }
  panToSettled(x, y, {
    vbWidth: meta.value.widthM,
    vbHeight: meta.value.heightM,
    targetScale: Math.max(scale.value, zoomNearThreshold.value),
  })
  renderHighlight()
})

// Mottaker-side: en delt tur-lenke gjenskapes av useDeltTur, som eier
// TIMINGEN (rendret SVG, ferdig detalj-pass, tegnede spøkelsesfliser). Selve
// turen legges her, av den ekte modus-maskinen — resultatet skal være identisk
// med manuell inntasting. ?v3d=1 åpner 3D-visningen når ruta står.
function gjenskapTur(tour, svg) {
  const toSvg = (ll) => wgs84ToSvg(ll.lat, ll.lon, meta.value)
  if (tour.dest) {
    const d = toSvg(tour.dest)
    sti.begin({ svgX: d.x, svgY: d.y })
    const o = toSvg(tour.origin)
    sti.confirmStart({ x: o.x, y: o.y }, svg, { startOnWater: pointOnWater(o.x, o.y) })
    for (const v of tour.via.slice(0, sti.MAX_VIA)) {
      const p = toSvg(v)
      sti.beginAddVia()
      sti.confirmVia({ x: p.x, y: p.y }, svg)
    }
  } else {
    const o = toSvg(tour.origin)
    sti.beginLoop({ svgX: o.x, svgY: o.y })
    for (const v of tour.via.slice(0, sti.MAX_VIA)) {
      const p = toSvg(v)
      sti.confirmVia({ x: p.x, y: p.y }, svg)
    }
  }
  sti.selectRoute(tour.routeIdx)
  sti.follow()   // no-op hvis ruting feilet — banneret viser da feilen
  renderRoutes()
  if (tour.open3d && sti.routes.value.length) openTour3d()
}

// GPS og sporing (posisjonering, opptak, live-stats, høydeprofil, eksport) bor
// i useGpsSpor.js. Tegningen ligger i useSymbolRenderers, som trenger `tracker`
// herfra — derfor opprettes denne FØRST, og får renderTracks som et lat
// tilbakekall (det kalles bare når spor endres, altså etter oppsettet).
const {
  tracker,
  startPositioning, stopPositioning, onRetryGps, gpsNow,
  liveTrackStats, onToggleRecording, startSporing, onDeleteTrack, onExportTrackGpx,
  expandedTrackId, expandedTrack, profileFor,
} = useGpsSpor({
  mapId, meta, mapTitle, storedDem, userPos, compass,
  renderTracks: () => renderTracks(),
})

// Relieff-rendering — flyttet til useReliefRender; watchene blir her.
const { applyHillshade, reliefBlendMode, invalidateReliefBands, sisteRelieffInfo } = nyFlate ? {
  applyHillshade: flateRelieff, reliefBlendMode: null, invalidateReliefBands: () => {}, sisteRelieffInfo: () => null,
} : useReliefRender({
  svgHostRef, meta, storedDem, ensureDem, currentTheme,
  reliefEnabled: reliefActive, reliefMode, reliefOpacity, RELIEF_BANDS,
})
// Kartflata tegner relieffet selv, for alle flisene. Høydemodellen til et
// innebygd kart hentes først når relieffet trenger den.
const flateRelieffValg = () => ({ paa: reliefActive.value, stil: reliefMode.value, styrke: reliefOpacity.value })
async function flateRelieff() {
  flate.kf.value?.settRelieff(flateRelieffValg())
  if (reliefActive.value && !storedDem.value) await ensureDem()
}
if (nyFlate) {
  watch([reliefActive, reliefMode, reliefOpacity], () => flate.kf.value?.settRelieff(flateRelieffValg()))
  watch(storedDem, (dem) => { if (dem) flate.kf.value?.settDem(mapId.value, dem) })
}

// Spøkelses-fliser — flyttet til useGhostTiles.
const {
  ghostRects, GHOST_TRIGGER_SUPPRESS_FRAC, mosaikkStats,
  renderGhostTiles, updateGhostReliefOpacity, retoneGhostRelieff,
  leggTilSpokelse, scheduleGhostFeste, anvendGhostFeste,
  medAlleSpokelserFestet, medAlleSpokelserFestetAsync, alleArkNavn, teardownGhostTiles,
} = nyFlate ? useArkFliser({
  kf: flate.kf, meta, mapId, isAlive: () => componentAlive, maxTiles,
}) : useGhostTiles({
  svgHostRef, wrapperRef, meta, mapId, isAlive: () => componentAlive, isGesturing,
  scale, rotation, translateX, translateY,
  reliefEnabled: reliefActive, reliefMode, reliefOpacity, reliefBlendMode, RELIEF_BANDS,
  applyLayerVisibility, clampPan, maxTiles,
  // Spøkelses-cullingen må vite når feste-settet endrer seg (v6.5.73). Wrapper,
  // ikke verdien: kallet står etter useViewportCull, men wrapperen holder
  // koblingen uavhengig av rekkefølgen om noen flytter på kallene.
  onFesteEndret: () => applyViewportCull(true),
})

// Re-render relieffet når DEM-en lastes. Tema-byttet endrer også blend-modusen,
// men står IKKE her lenger (v7.8.7): useTemaBytte kaller applyHillshade ETTER at
// den nye paletten er malt, så knappen kvitterer med det samme. Nivå-endringer
// håndteres av reliefStepIndex-watchen.
if (!nyFlate) watch(storedDem, () => { relieffEtterMaling() })

// Ved lasting bygges relieffet ETTER at arket er malt og navnene er på plass
// (v9.0.20). Båndene er d3-contour over hele DEM-et — 3 s på en telefon — og
// både watchen over og lastingen kjørte dem før første bilde. To runder av
// etterMaling: den første er bildet de utsatte indeks-passene venter på.
let avbrytRelieff = null
function relieffEtterMaling() {
  if (nyFlate) return void flateRelieff()
  avbrytRelieff?.()
  let indre = null
  const ytre = etterMaling(() => {
    indre = etterMaling(() => {
      const t0 = performance.now()
      Promise.resolve(applyHillshade()).then(() => {
        const ms = performance.now() - t0
        if (ms >= 20) logPerf(`[perf] relieff ${Math.round(ms)}ms etter første bilde${relieffLoggHale(sisteRelieffInfo(), ms)}`)
      }, () => {})
    })
  })
  avbrytRelieff = () => { ytre(); indre?.() }
}
onUnmounted(() => avbrytRelieff?.())

// Må stå ETTER useGhostTiles: restore-timingen venter på at spøkelsesflisene
// dekker turens punkter, og leser `ghostRects` derfra.
const { maybeRestoreRoundTripFromQuery } = useDeltTur({
  route, meta, searchIndex, svgHostRef, ghostRects, fillingInDetails,
  sti, findByName, gjenskapTur,
})

// Måleverktøyet (distanse + areal) bor i useMaaling.js. Opprettes FØR
// useSymbolRenderers, som trenger vertices-refene; renderMeasure/renderRoutes
// kommer tilbake som late tilbakekall.
const {
  measureMode, measureVertices, measureClosed, measureStats,
  startMeasure, stopMeasure, clearMeasure, closeMeasure, undoMeasureVertex,
} = useMaaling({
  scale, annot, sti,
  dem: () => storedDem.value,
  punktSkala: () => punktSkala.value,
  hooks: {
    renderMeasure: () => renderMeasure(),
    renderRoutes: () => renderRoutes(),
    ensureDem: () => ensureDem(),
  },
})


// Symbol-/overlay-rendererne — flyttet til useSymbolRenderers; watchene
// som kaller dem blir her.
const {
  pxToUserUnits, renderHighlight, renderProximityTarget, renderMeasure,
  renderRoutes, renderAnnotations,
  applyUprightLabels, renderTracks, updateUserDot,
  mykRotasjonTikk, stoppMykRotasjon, nullstillMykRotasjon,
} = useSymbolRenderers({
  svgHostRef, wrapperRef, wrapperSize, scale, rotation,
  highlightedFeature, proximity,
  measureVertices, measureClosed,
  sti, onSelectRoute, annot, tracker, userPos, compass,
  brukerKurs: () => brukerKursIKart.value,
  brukerPulsStart: () => posPulsStart.value,
  iFlis: nyFlate ? (el) => !!el.ownerSVGElement?.ownerSVGElement : null,
})

// Lagrede stier (v9.0.43) — lagring, tegning og toast i useLagredeStier. Å
// FØLGE en går gjennom Stifinner (`sti.brukLagret`), så følge-pillen, delingen,
// 3D og chattens aktivTur virker uten egen modus. Glue-en mot Stifinner, arket
// og chatten står her.
const lagredeStier = useLagredeStier({
  mapId: mapId.value, svgHostRef, scale, pxToUserUnits,
  stifinnerAktiv: () => sti.mode.value === 'showing' || sti.mode.value === 'pickingVia',
})
const valgtRute = computed(() =>
  (sti.mode.value === 'showing' || sti.mode.value === 'following')
    ? sti.routes.value[sti.selectedRouteIdx.value] ?? null : null)
const stiErLagret = computed(() => !!lagredeStier.finnLagret(valgtRute.value))
// En lagret sti følges bare så lenge følge-modusen står.
watch(() => sti.mode.value, (m) => { if (m !== 'following') lagredeStier.fulgtId.value = null })
watch([lagredeStier.stier, lagredeStier.fulgtId, () => sti.mode.value], () => lagredeStier.render())

function stedVed(p) {
  if (!p) return null
  return findNearestPlace(mapSearch.index.value, p.svgX, p.svgY)?.name ?? null
}
async function onLagreSti() {
  const r = valgtRute.value
  if (!r || stiErLagret.value) return
  const loop = sti.isLoop.value
  await lagredeStier.lagre(r, {
    isLoop: loop,
    start: sti.start.value, maal: sti.destination.value, via: sti.via.value,
    climb: stiSelectedClimb.value,
    gangtidMin: sti.estWalkMinutes(r.lengthM, stiSelectedClimb.value),
    navn: autoStiNavn({
      isLoop: loop, lengdeM: r.lengthM,
      startSted: stedVed(sti.start.value),
      maalSted: loop ? null : stedVed(sti.destination.value),
    }),
  }, { onGiNavn: (id) => apneLagret('stier', id) })
}
function onVelgSti(id) {
  const s = lagredeStier.stier.value.find((x) => x.id === id)
  if (!s) return
  sti.brukLagret({
    coordinates: s.coordinates, lengthM: s.lengthM, isLoop: s.type === 'rundtur',
    start: s.oppskrift?.start, maal: s.oppskrift?.maal, via: s.oppskrift?.via,
  })
  lagredeStier.fulgtId.value = id
  lagretOpen.value = false
  renderRoutes()
  visHeleRuta()
}
function onGpxSti(id) {
  const s = lagredeStier.stier.value.find((x) => x.id === id)
  if (!s || !meta.value) return
  const dem = storedDem.value
  downloadRouteGpx({
    navn: s.navn, opprettet: s.opprettet,
    points: s.coordinates.map(([x, y]) => {
      const { lat, lon } = svgToWgs84(x, y, meta.value)
      const ele = dem ? sampleElevation(dem, x, y) : NaN
      return [lon, lat, ele]
    }),
  })
}

// ── «LAGRET» (v9.0.45) ──────────────────────────────────────────────────────
// Arkivet: stier, stedsmerker, spor og stjerner i ett ark med faner. Snarveiene
// som LAGER dem (Rute, Runde, Merk, Spor) åpner sine egne ark. Fanene og radene
// er rene (lib/lagret.js); her er limet mot kartet.
const lagretAntall = computed(() => ({
  stier: lagredeStier.stier.value.length,
  steder: stedsmerkerIKartet.value.length,
  spor: tracker.tracks.value.length,
  stjerner: stjerne.antall.value,
}))
const lagretTom = Object.fromEntries(LAGRET_FANER.map((f) => [f.id, f.tom]))
function apneLagret(fane = null, redigerId = null, fokusId = null) {
  closeDrawer()
  lukkFunksjonsSkuffer()
  lagretDrawer.reset()
  lagretFane.value = startFane(lagretAntall.value, fane)
  lagretOpen.value = true
  lagredeStier.redigerId.value = redigerId
  lagretFokus.value = fokusId ? { fane: lagretFane.value, id: fokusId } : null
}
const lagretFokusId = computed(() =>
  (lagretFokus.value?.fane === lagretFane.value ? lagretFokus.value.id : null))
// Stjerne-radene leser navnene av markørene, så lagene merkene hører til slås
// på når fana åpnes (samme grep som stjerna i «Mine kart»).
watch([lagretOpen, lagretFane], ([apen, fane]) => {
  if (!apen || fane !== 'stjerner') return
  for (const n of stjerne.stjerner.value) {
    const lag = lagForNokkel(n)
    if (lag && !visibleLayers.value.has(lag)) toggleLayer(lag)
  }
})

const stedsmerkeListe = computed(() => {
  const dem = storedDem.value
  return stedsmerkeRader(stedsmerkerIKartet.value, {
    hoydeVed: dem ? (x, y) => sampleElevation(dem, x, y) : null,
    naermeste: (x, y) => findNearestPlace(mapSearch.index.value, x, y),
  })
})
const stjerneListe = computed(() => {
  void stjerne.tegnet.value
  return stjerneRader(stjerne.stjerner.value, stjerneOppslag)
})

// «Vis i kartet»: arket legges ned så punktet ikke står bak det.
const VIS_UTSNITT_M = 500
function visPunktIKartet(x, y) {
  const w = wrapperRef.value, m = meta.value
  if (!m || !Number.isFinite(x) || !Number.isFinite(y)) return
  lagretDrawer.setMinimized(true)
  const fit = w?.clientWidth ? Math.min(w.clientWidth / m.widthM, w.clientHeight / m.heightM) : 0
  const naer = fit ? Math.min(w.clientWidth, w.clientHeight) / VIS_UTSNITT_M / fit : 0
  panToSettled(x, y, {
    vbWidth: m.widthM, vbHeight: m.heightM,
    targetScale: Math.max(scale.value, zoomNearThreshold.value, naer),
  })
}
function onVisStedsmerke(id) {
  const r = stedsmerkeListe.value.find((x) => x.id === id)
  if (r) visPunktIKartet(r.x, r.y)
}
function onVisStjerne(nokkel) {
  const r = stjerneListe.value.find((x) => x.nokkel === nokkel)
  if (r?.iKartet) visPunktIKartet(r.x, r.y)
}
async function onNavnStedsmerke(id, navn) {
  annot.giNavn(id, navn)
  await annot.persist()
}
async function onSlettStedsmerke(id) {
  const liste = annot.annotations.value
  const indeks = liste.findIndex((a) => a.id === id)
  if (indeks < 0) return
  const merke = liste[indeks]
  const navn = stedsmerkeListe.value.find((r) => r.id === id)?.navn ?? 'Stedsmerke'
  annot.remove(id)
  await annot.persist()
  lagredeStier.visToast({
    tekst: `Slettet «${navn}»`, handling: 'Angre',
    kjor: async () => {
      lagredeStier.lukkToast()
      annot.gjenopprett(merke, indeks)
      await annot.persist()
    },
  })
}
function stjerneElement(nokkel) {
  const svg = svgHostRef.value?.querySelector('svg')
  const [kilde, ...rest] = String(nokkel).split(':')
  const attr = kilde === 'f' ? 'data-fredet-id' : 'data-kulturminne-id'
  const velger = `[${attr}="${CSS.escape(rest.join(':'))}"]`
  return svg?.querySelector(velger) ?? (nyFlate ? flate.lesedok.value?.querySelector(velger) : null) ?? null
}
function onInfoStjerne(nokkel) {
  const el = stjerneElement(nokkel)
  if (!el) return
  lagretOpen.value = false
  if (el.hasAttribute('data-fredet-id')) openFredetDetailFromEl(el)
  else openKulturminneDetail(el)
}
async function onFjernStjerne(nokkel) {
  const navn = stjerneListe.value.find((r) => r.nokkel === nokkel)?.navn ?? 'Kulturminne'
  await stjerne.veksle(nokkel)
  lagredeStier.visToast({
    tekst: `Fjernet stjerna på «${navn}»`, handling: 'Angre',
    kjor: async () => {
      lagredeStier.lukkToast()
      if (!stjerne.erStjernet(nokkel)) await stjerne.veksle(nokkel)
    },
  })
}

// ── «TA MED I FILA» (v9.0.44) ───────────────────────────────────────────────
// Ett valg per kart (lib/taMed.js), delt av bildefilene, GPX og offline-fila.
const taMedValg = ref(lesTaMed(mapId.value))
watch(mapId, (id) => { taMedValg.value = lesTaMed(id) })
function settTaMed(v) {
  taMedValg.value = normaliserTaMed(v)
  lagreTaMed(mapId.value, taMedValg.value)
}
const stedsmerkerIKartet = computed(() => (annot.annotations.value ?? []).filter(erStedsmerke))

function eksportInnhold() {
  const v = taMedValg.value
  return {
    stier: valgteStier(lagredeStier.stier.value, v),
    merker: v.stedsmerker
      ? stedsmerkerIKartet.value.map((a) => ({ x: a.x, y: a.y, label: a.label }))
      : [],
    stjerner: v.stjerner,
  }
}

// Stjernemerkene har ingen egen posisjon: de peker på et kulturminne, og
// posisjonen står bare på markøren i kartet. Merker i et lag som ikke er
// lastet kommer derfor ikke med.
function stjerneOppslag(nokkel) {
  const el = stjerneElement(nokkel)
  const m = /translate\(\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/.exec(el?.getAttribute('transform') || '')
  if (!m) return null
  return { x: +m[1], y: +m[2], navn: el.getAttribute('data-navn') || el.getAttribute('data-tittel') || '' }
}
function stjernePunkter() {
  return stjerne.stjerner.value.map(stjerneOppslag).filter(Boolean)
    .map((p) => ({ ...p, navn: p.navn || 'Kulturminne' }))
}

const kanGpx = computed(() => {
  const v = taMedValg.value
  return valgteStier(lagredeStier.stier.value, v).length > 0
    || (v.stedsmerker && stedsmerkerIKartet.value.length > 0)
    || (v.stjerner && stjerne.antall.value > 0)
    || (v.spor && tracker.tracks.value.length > 0)
})

function onExportGpx() {
  const m = meta.value
  if (!m) return
  const v = taMedValg.value
  const dem = storedDem.value
  const hoyde = (x, y) => (dem ? sampleElevation(dem, x, y) : NaN)
  const punkt = (x, y, navn, type) => ({ ...svgToWgs84(x, y, m), ele: hoyde(x, y), navn, type })
  const punkter = [
    ...(v.stedsmerker ? stedsmerkerIKartet.value.map((a) => punkt(a.x, a.y, a.label || 'Stedsmerke', 'Stedsmerke')) : []),
    ...(v.stjerner ? stjernePunkter().map((p) => punkt(p.x, p.y, p.navn, 'Kulturminne')) : []),
  ]
  downloadKartGpx({
    navn: mapTitle.value || 'Lende',
    punkter,
    stier: valgteStier(lagredeStier.stier.value, v).map((s) => ({
      navn: s.navn,
      points: s.coordinates.map(([x, y]) => {
        const { lat, lon } = svgToWgs84(x, y, m)
        return [lon, lat, hoyde(x, y)]
      }),
    })),
    spor: v.spor ? tracker.tracks.value.map((t) => ({
      navn: t.navn || 'GPS-spor',
      points: (t.points ?? []).map((p) => ({ ...svgToWgs84(p.x, p.y, m), t: p.t })),
    })) : [],
  })
}

// ── GPS-MERKET (v9.0.0) ─────────────────────────────────────────────────────
// Kurs-nesa: GPS-kursen er sann nord, arket er kartnord — forskjellen er
// arkets hvilevinkel. Under gangfart har kursen ingen mening og tegnes ikke.
const KURS_MIN_MS = 0.7
const brukerKursIKart = computed(() => {
  if (!(userPos.speedMs >= KURS_MIN_MS) || !Number.isFinite(userPos.headingDeg)) return null
  return userPos.headingDeg - nordRotasjon.value
})
const kompassFeilSynlig = ref(false)
let kompassFeilTimer = null
watch(() => compass.error, (feil) => {
  clearTimeout(kompassFeilTimer)
  kompassFeilSynlig.value = !!feil
  if (feil) kompassFeilTimer = setTimeout(() => { kompassFeilSynlig.value = false }, 5000)
})
const posPulsStart = ref(null)
function pulsPosisjon() {
  posPulsStart.value = performance.now()
  updateUserDot()
}

// POSISJONS-KNAPPEN SVARER PÅ «HVOR ER JEG?». Første trykk slår på og
// sentrerer; står man et annet sted i kartet, sentrerer neste trykk i stedet
// for å slå av. Bare når merket alt står midt i bildet er trykket «av».
const SENTRERT_PX = 64
const sentrerPosVenter = ref(false)
function posisjonPaaSkjerm() {
  if (userPos.svgX == null || userPos.isOutsideMap) return null
  const p = svgToClient(userPos.svgX, userPos.svgY)
  const r = wrapperRef.value?.getBoundingClientRect()
  if (!p || !r) return null
  return { dx: p.x - (r.left + r.width / 2), dy: p.y - (r.top + r.height / 2) }
}
function sentrerPaaPosisjon() {
  const m = meta.value
  if (!m || userPos.svgX == null || userPos.isOutsideMap) return false
  const p = posisjonPaaSkjerm()
  if (!p || Math.hypot(p.dx, p.dy) > SENTRERT_PX) {
    panTo(userPos.svgX, userPos.svgY, {
      vbWidth: m.widthM, vbHeight: m.heightM, keepRotation: true,
    })
  }
  pulsPosisjon()
  return true
}
function onSnarveiPosisjon() {
  if (!userPos.isWatching) {
    startPositioning()
    sentrerPosVenter.value = !sentrerPaaPosisjon()
    return
  }
  const p = posisjonPaaSkjerm()
  if (p && Math.hypot(p.dx, p.dy) > SENTRERT_PX) { sentrerPaaPosisjon(); return }
  sentrerPosVenter.value = false
  stopPositioning()
}
watch(() => [userPos.svgX, userPos.svgY], () => {
  if (sentrerPosVenter.value && sentrerPaaPosisjon()) sentrerPosVenter.value = false
})
watch(() => userPos.isWatching, (pa) => { if (!pa) { sentrerPosVenter.value = false; posPulsStart.value = null } })

// DEM-en kan komme ETTER at Stifinneren har regnet ut ruta (ensureDem er et
// nettverkskall). Da må grafen bygges på nytt med terreng-regelen og ruta
// reberegnes — ellers viser vi en rute som krysser et stup fordi høydedataene
// ikke hadde landet ennå. recompute() er en no-op under 'following'.
watch(storedDem, (dem) => {
  if (!dem || sti.mode.value !== 'showing') return
  sti.recompute()
  renderRoutes()
})
// Mosaikk + manuell utvidelse — flyttet til useMapExtend; watchene blir her.
const {
  buildingOnTheFly, buildingProgress, byggerFlisRetning, avbrytUtvidelse, autoMapToast, currentMapIsAuto,
  drawerCoversCanvas, extendZonesVisible, activatableTile, mosaicGapCount,
  edgeHandles, hoveredDir, previewExtend, clearExtendPreview, avslorHandtak,
  showAutoMapToast,
  visibleCenterSvg, clientToSvg, svgToClient, scheduleActivatableCheck, autoMapModeBusy,
  autoMapBuildOpts, promoteTile, extendMap, armAutoMap,
  extendZonesBounds, arkRutenett, teardownMapExtend,
  refreshMosaicGaps, repairMosaicGaps,
  firkantAntall, firkantNokkel, gjorArketFirkantet,
} = useMapExtend({
  wrapperRef, wrapperSize, meta, mapId, router,
  scale, rotation, translateX, translateY, isGesturing, panTo,
  loading, loadError, fillingInDetails,
  annot, measureMode, sti, searchOpen, showControls, drawer,
  ghostRects, GHOST_TRIGGER_SUPPRESS_FRAC, renderGhostTiles,
  currentTheme, visibleLayers, userPos, maxTiles, refreshAutoTileCount,
  closeDrawer, closeSearch,
  rammeChrome: () => kantRamme.value,
})

// Mosaikken endret seg (ny flis bygd / scroll-tilbake) → re-tell hull (C) så
// «Reparer»-banneret dukker opp/forsvinner i takt. Kanthåndtakene re-ankrer seg
// selv (edgeHandles er en computed over ghostRects + transform-tilstanden).
// Mosaikken endret seg: hull-tellingen skal oppdateres, og «utenfor kartet»
// måles mot arkets yttergrense — en nybygd naboflis kan nettopp ha gjort
// posisjonen innenfor, og da skal varselet forsvinne med en gang og ikke først
// ved neste GPS-poll.
watch(ghostRects, () => { refreshMosaicGaps(); userPos.recompute() }, { deep: true })

// «Kartdata» i info-arket: arkets mål og datamengde (v6.5.72). Står her og ikke
// oppe ved mapDataLabel fordi den leser mosaikk-modellen — ghostRects og
// extendZonesBounds eies av composables som opprettes lenger opp i fila.
//
// Tallene gjelder HELE arket, aktiv flis pluss naboene, av samme grunn som i
// «Mine kart»: det er arket brukeren opplever som «kartet sitt», og et MB-tall
// for midtflisa alene ville stått stille mens arket vokste. Computed over
// ghostRects, så begge tallene følger en utvidelse uten et eget oppdaterings-
// kall — «live», som var bestillingen. Debug-fanen beholder sin egen SVG/DEM-
// oppdeling (mapDataLabel): den svarer på et annet spørsmål.
const kartdataLabel = computed(() => {
  const m = meta.value
  if (!m) return ''
  const b = extendZonesBounds()
  const d = mapDataSize.value
  const naboer = ghostRects.value
  const bytes = (d.svgBytes || 0) + (d.demBytes || 0) +
    naboer.reduce((sum, g) => sum + (g.bytes || 0), 0)
  return kartdataTekst({
    widthM: b.maxX - b.minX,
    heightM: b.maxY - b.minY,
    bytes,
    fliser: 1 + naboer.length,
  })
})
watch([scale, translateX, translateY, rotation], scheduleActivatableCheck)
// Feste-passet: hvilke nabofliser som skal ligge i DOM. Egen watch ved siden av
// de to andre fordi den har sin egen debounce og sin egen hysterese — og fordi
// den ALDRI skal kjøre midt i en gest. Gest-slutt tas av watchen under, samme
// mønster som viewport-culleren.
watch([scale, translateX, translateY, rotation], scheduleGhostFeste)
watch(isGesturing, (g) => { if (!g) anvendGhostFeste() })
// Starter brukeren en egen gest (wheel-zoom, pinch, pan) mens pilla står åpen,
// er den ikke lenger relevant — de ser på noe annet nå.
watch(isGesturing, (g) => { if (g && hoveredDir.value) clearExtendPreview() })
watch(extendZonesVisible, (v) => { if (!v && hoveredDir.value) clearExtendPreview() })
// Bygge-lås for SW-oppdatering: mens en flis bygges/utvides eller detaljer fylles
// inn, skal en «Oppdater»-reload vente (ellers etterlater den et hull i den
// halvbygde mosaikken). Blir byggingen ferdig med en oppdatering på vent, utfører
// setBuildBusy(false) reloaden da.
watch([buildingOnTheFly, fillingInDetails], ([b, f]) => setBuildBusy(b || f), { immediate: true })
onUnmounted(() => setBuildBusy(false))

// ── Gjenoppta-ved-app-start (v1.0.12) ────────────────────────────────────
// Husk sist brukte modus/kart + utsnitt (senter/zoom/rotasjon), så router.js
// kan gjenopprette nøyaktig visning når appen startes på nytt etter
// inaktivitet. Debounced — skriver først når visningen har roet seg.
let viewSaveTimer = null
function scheduleViewSave() {
  if (viewSaveTimer) clearTimeout(viewSaveTimer)
  viewSaveTimer = setTimeout(() => {
    viewSaveTimer = null
    if (!meta.value) return
    const c = visibleCenterSvg()
    if (!c) return
    try {
      localStorage.setItem(`lende-view:${mapId.value}`, JSON.stringify({
        x: +c.x.toFixed(1), y: +c.y.toFixed(1),
        scale: +(scale.value || 1).toFixed(3),
        rotation: +(rotation.value || 0).toFixed(1),
        isAuto: currentMapIsAuto.value,
      }))
    } catch { /* noop */ }
  }, 800)
}
watch([scale, translateX, translateY, rotation], scheduleViewSave)

// ── UTSNITTET OVERLEVER EN TUR UT AV APPEN (v8.0.5) ─────────────────────────
// Eksterne lenker åpnes i SAMME fane som standard (useEksterneLenker), så en
// tur til ut.no laster siden ut, og tilbake-knappen laster `/kart/:id` på nytt.
// Gjenopptaket i router.js gjelder bare en kald start på «/», så kartet kom
// tilbake på hel dekning. `pagehide` legger utsnittet som en promoteView i
// sessionStorage — samme engangs-nyttelast som mosaikk-promoteringen — og
// gjelder dermed hver måte å forlate siden på, ikke bare de lenkene vi kjenner.
// sessionStorage hører til fanen, så det ryddes av seg selv når den lukkes.
function huskUtsnittForRetur() {
  if (!meta.value || !mapId.value) return
  const c = visibleCenterSvg()
  if (!c) return
  try {
    sessionStorage.setItem(`mapview-init-prefs:${mapId.value}`, JSON.stringify({
      promoteView: {
        x: c.x, y: c.y,
        scale: scale.value || 1,
        rotation: rotation.value || 0,
      },
      isAutoMap: currentMapIsAuto.value,
    }))
  } catch { /* noop */ }
}
// Kom siden tilbake fra bfcache, ble den aldri lastet ut — nyttelasten må bort,
// ellers åpner neste last av dette kartet på et gammelt utsnitt.
function glemUtsnittVedBfcache(e) {
  if (!e.persisted || !mapId.value) return
  try { sessionStorage.removeItem(`mapview-init-prefs:${mapId.value}`) } catch { /* noop */ }
}
window.addEventListener('pagehide', huskUtsnittForRetur)
window.addEventListener('pageshow', glemUtsnittVedBfcache)
onUnmounted(() => {
  window.removeEventListener('pagehide', huskUtsnittForRetur)
  window.removeEventListener('pageshow', glemUtsnittVedBfcache)
})
watch(mapId, (id) => {
  try {
    localStorage.setItem('lende-last-mode', 'kart')
    localStorage.setItem('lende-last-map', id)
  } catch { /* noop */ }
}, { immediate: true })

// ── Long-press kontekstmeny — flyttet til useContextLookups ─────────────
// De detachede detalj-lagene blir her (setupHostSvg re-tilordner dem).
const contextSheetRef = ref(null)      // bottom-sheet-elementet (for into-focus)
// Detalj-lag (data-detail="1") løftet UT av hovedkartets DOM i setupHostSvg
// (perf — de er usynlige der men kostet parse/recalc/clone). «Dybde»-laget
// kloner inn herfra. Erstattes ved hver setupHostSvg (nytt kart = nye noder).
let detachedDetailLayers = []

// Deklarert FØR useContextLookups-kallet (closeContextMenu lukker panelet).
const proximityPanelOpen = ref(false)

const {
  contextMenuOpen, contextMenuPoint, contextMenuInfo,
  lakeQuery, verneQuery, naturtypeQuery, placeWikiCard, vaerQuery, expandedRedCat,
  clearLongPress, clientToSvgPoint, openContextMenuAt, closeContextMenu,
  onPointerDownLongPress, onPointerMoveLongPress, onPointerUpLongPress,
  onContextMenuEvent,
  pointOnFreshwater, pointOnWater, findWaterFeatureAtPoint,
  sourceLabel, naturtypeVerdiClass, formatVernedato, formatCount,
  redListCats, redListGroups, toggleRedCat, formatAreaKm2, formatVolum,
  contextActionState, flashContextAction,
} = useContextLookups({
  svgHostRef, wrapperRef, meta, storedDem, ensureDem, userPos, searchIndex,
  buildingOnTheFly, searchOpen, fillingInDetails, sti, scale, mapSearch,
  contextDrawer, mapId, closeDrawer, proximityPanelOpen, clientToSvg,
})

// Utgående deling (kart, sted, tur) — plassert HER fordi den trenger
// kontekstmenyens punkt-info, som deklareres rett over. Se useKartDeling.js.
const {
  shareInfo, shareState,
  buildShareUrl, performShare,
  onShareMap, onShareMapWithPlace, onShareMapWithContextPlace, onShareRoundTrip,
} = useKartDeling({
  meta, mapTitle,
  kartId: () => route.params.id ?? 'vardasen',
  erInnebygd: (id) => !!BUILTIN[id],
  highlightedFeature, contextMenuInfo, closeContextMenu, sti,
})


// ── BUNNLINJA (v4.8.2, gjenopprettet i v7.2.0, delt med kompasset i v7.7.6) ──
// Ett flytende element nederst til høyre (Lende-FAB-en) og ett nederst til
// venstre (linjalen; kompassnåla flyttet til topprada i v9.0.2) står fast nederst, dokker rett over en
// minimert peek-kant, og forsvinner når et ark er dratt opp. ALLE arkene mates
// inn, også hjelpe-arkene: de deler z-40 med FAB-en, og et ark senere i DOM-en
// ville dekket den stille. Deklarert her fordi contextMenuOpen kommer fra
// useContextLookups over.
//
// DE TO DELER ÉN REGEL, OG DET ER HELE POENGET (v7.7.6). Fram til nå hadde
// linjalen ingen: den sto på sin egen faste bunn og ble liggende HALVT BAK et
// minimert ark, mens FAB-en på samme bunnlinje lå pent over det. To knapper i
// samme kant som svarer ulikt på det samme arket leses som en feil i den ene.
// Én `useFloatAboveSheets` og ikke to: to instanser med hver sine tall er
// nøyaktig det som kan komme i utakt uten at noen test ser det, og bredde-
// unntaket (`roomy`) er symmetrisk — arket er midtstilt, så det er like mye
// kart igjen på hver side.
// Flata alt krom PÅ arket deler. Den følger UI-TEMAET fra v9.0.2 (bestilt):
// knappene er appens og skal se ut som appen, også når kartet står i «Natt».
// Linjalen tegnes derimot rett på arket og følger fortsatt `isDark`.
const { resolved: uiTema } = useUiTheme()
const uiMork = computed(() => uiTema.value === 'dark')
const kartFlateStil = computed(() => ({
  background: kartSkive(uiMork.value),
  color: kartBlekk(uiMork.value).ink,
  boxShadow: '0 1px 3px rgba(0,0,0,0.35)',
  '--color-focus-ring': kartBlekk(uiMork.value).ink,
}))
const dokkHoyde = ref(0)
const dokkBredde = ref(0)
const renFlate = ref(false)
// Står dokka i veien for linjalen? Ikke når det er plass til den ved SIDEN av
// dokka — da hviler den på bunnlinja, og dokka koster ingen høyde.
const DOKK_SIDEROM_PX = 200
const dokkLofter = computed(() => {
  if (!(dokkSynlig.value && !renFlate.value && dokkHoyde.value)) return false
  const w = wrapperSize.value.w
  return !(w && dokkBredde.value && (w - dokkBredde.value) / 2 >= DOKK_SIDEROM_PX)
})
// Den frie flata lende-pilene holder seg innenfor: under topprada, over dokka
// og linjal-raden.
const kantRamme = computed(() => {
  const z = overleggSkala.value || 1
  const dokk = dokkSynlig.value && dokkHoyde.value ? dokkHoyde.value + 8 : 0
  return {
    top: 40 + 44 * z,
    bottom: 12 + dokk + (dokkLofter.value || !dokk ? 48 * z + 12 : 12),
    side: 16,
  }
})
// Første ledige høyde over det som står i bunnen: linjal-raden (som selv
// hviler over dokka eller et ark på peek), eller dokka alene når linjalen
// står ved SIDEN av den.
const dokkFri = computed(() => {
  const staar = dokkSynlig.value && !renFlate.value && dokkHoyde.value
  if (staar && !dokkLofter.value) {
    return `calc(env(safe-area-inset-bottom, 0px) + ${12 + dokkHoyde.value + 8}px)`
  }
  return `calc(${bunnFloat.bottomStyle.value} + ${3.5 * (overleggSkala.value || 1)}rem)`
})
const bunnArk = () => [
  { open: showControls, drawer },
  { open: contextMenuOpen, drawer: contextDrawer },
  { open: kulturminneOpen, drawer: kulturminneDrawer },
  { open: hydroOpen, drawer: hydroDrawer },
  { open: maalingOpen, drawer: maalingDrawer },
  { open: sporingOpen, drawer: sporingDrawer },
  { open: annoteringOpen, drawer: annoteringDrawer },
  { open: lagretOpen, drawer: lagretDrawer },
]
const bunnFloat = useFloatAboveSheets(
  bunnArk,
  {
    mapWidthPx: () => wrapperSize.value.w,
    // På desktop er Innstillinger et sidepanel, ikke et ark: FAB-en beholder
    // bunnen, og nåla skyves til venstre for panelet (floatRightStyle).
    panelMode: () => isDesktop.value && showControls.value,
    // Linjalen og kompasset hviler OVER dokka, ikke bak den.
    restPx: () => (dokkLofter.value ? dokkHoyde.value + 8 : 0),
  }
)
// ET ARK I FULL HØYDE LEGGER SEG OVER HAMBURGEREN (v9.0.10). Knappen er
// teleportert til `body` på z-205 for å stå over hovedmenyens skuff, og havnet
// dermed også OPPÅ bunn-arkene når de ble dratt helt opp. Den skjules når et
// ark når opp i topprada — det er det samme som at arket ligger over den.
const arkDekkerTopp = computed(() => {
  const h = wrapperSize.value.h
  if (!h || bunnFloat.roomy.value) return false
  const topp = 64 * (overleggSkala.value || 1)
  return bunnArk().some((a) => {
    // På desktop er Valg et sidepanel og ikke et ark.
    if (a.drawer === drawer && isDesktop.value) return false
    return unref(a.open) && (unref(a.drawer.visibleHeightPx) || 0) > h - topp
  })
})
// Søke-overlayet er også z-40 og ville stacket med FAB-en; høydeprofil-modalen
// har eget scrim over den. Begge fjerner den helt — og linjalen med, fra
// v7.7.6: treff-lista dekker den venstre kanten, og en avlesning under et
// scrim er en avlesning man ikke kan bruke.
const bunnSkjult = computed(() =>
  bunnFloat.hidden.value || searchOpen.value || !!expandedTrack.value
  // Den åpne dokka er en ramme uten fyll: det som står bak, skinner gjennom.
  || snarveiApen.value
)

// Hvilke parker faktaboksen faktisk skal vise. Trykker du INNE i en
// nasjonalpark, svarer Naturbase-oppslaget med samme park — og det kortet er
// rikere (rødlistearter, leksikon-lenke). Da hadde vi to grønne bokser med
// samme innhold; parken lukes derfor bort her. Faktaboksen står igjen for det
// den er til: kartet dekker en park, men punktet du trykket på ligger utenfor
// den — eller Naturbase er utilgjengelig (offline på tur), der det lokale
// datasettet er eneste kilde.
//
// Under selve oppslaget ('loading') holdes boksen igjen: å vise den og så
// bytte den ut med Naturbase-kortet et sekund senere leser som en glitch.
const nasjonalparkerVist = computed(() => {
  const q = verneQuery.value
  if (q?.status === 'loading') return []
  const area = q?.status === 'done' ? q.area : null
  if (!area) return nasjonalparker.value
  return nasjonalparker.value.filter(p => !samePark(p, area))
})


// Nærhetsvarsel («si fra når jeg er 10 m fra dette punktet») — inngangen fra
// PUNKT-arket bor i useNaerhetsvarsel.js; selve alarmen i useProximityAlert.
const {
  proximityCfg, toggleProximityPanel, armProximityAlert,
  ctxDistFromUser, ctxTooFarToArm, restoreProximityAlert,
} = useNaerhetsvarsel({
  meta, mapId, userPos, proximity,
  contextMenuPoint, contextMenuInfo, proximityPanelOpen, closeContextMenu,
  startPositioning: () => startPositioning(),
})

// gmapsUrl/streetViewUrl bor i lib/externalMapLinks.js.

async function onCopyCoords() {
  const info = contextMenuInfo.value
  if (!info) return
  const text = `${info.lat.toFixed(6)}, ${info.lon.toFixed(6)}`
  try {
    await navigator.clipboard.writeText(text)
    flashContextAction('copied')
  } catch { flashContextAction('failed') }
}
function onStartMeasureHere() {
  const p = contextMenuPoint.value
  if (!p) return
  // Åpne måle-arket så brukeren ser hva som skjer videre, og legg første
  // vertex på long-press-punktet. Samme ark snarveien åpner — én måling, ett
  // sted å styre den fra, uansett hvilken vei man kom inn.
  startMeasure()
  measureVertices.value = [{ x: p.svgX, y: p.svgY }]
  closeContextMenu()
  closeDrawer()
  lukkFunksjonsSkuffer()
  maalingDrawer.reset()
  maalingOpen.value = true
}
// Start Stifinner mot long-press-punktet (B). Lukk arket; brukeren velger
// startpunkt (A) via midt-siktet. Måling/annotering tvinges av.
function onNavigateHere() {
  const p = contextMenuPoint.value
  if (!p) return
  measureMode.value = false
  avsluttAnnotering()
  renderMeasure()
  void ensureDem()
  sti.begin({ svgX: p.svgX, svgY: p.svgY })
  closeContextMenu()
  closeDrawer()
}
// Start Stifinner som RUNDTUR fra long-press-punktet (origo = start = mål).
// Brukeren sikter deretter inn et vendepunkt (via) — ruten blir en sløyfe.
function onRoundTripHere() {
  const p = contextMenuPoint.value
  if (!p) return
  measureMode.value = false
  avsluttAnnotering()
  renderMeasure()
  void ensureDem()
  sti.beginLoop({ svgX: p.svgX, svgY: p.svgY })
  closeContextMenu()
  closeDrawer()
}
// Bekreft startpunkt = skjermsenteret (der siktet står) → beregn ruter.
function onConfirmStart() {
  const c = visibleCenterSvg()
  const svg = svgHostRef.value?.querySelector('svg')
  if (!c || !svg) return
  sti.confirmStart(c, svg, { startOnWater: pointOnWater(c.x, c.y) })
  renderRoutes()
}
function onCancelStifinner() {
  sti.cancel()
  renderRoutes()
}
// «Bruk rute»: gå til following-modus (kartet slippes fri, boksen blir pill).
// GPS startes i samme bruker-gest så fremdriften langs ruta vises straks —
// startPositioning er idempotent og feil håndteres av eksisterende GPS-toast.
function onFollowRoute() {
  sti.follow()
  startPositioning()
  renderRoutes()
}
function onStopFollowing() {
  sti.stopFollowing()
  renderRoutes()
}
function onSelectRoute(idx) {
  sti.selectRoute(idx)
  renderRoutes()
}

// ── HELE RUTA I BILDET (v9.0.0) ─────────────────────────────────────────────
// Målet bekreftes med siktet midt i skjermen, så starten ligger ofte utenfor
// og resten bak rute-panelet. Når forslagene kommer, legges ruta i den FRIE
// flata — under panelet, over linjalen. Kartet zoomes bare UT: en kort
// rute skal ikke kaste brukeren inn i et nærbilde hen ikke ba om, og ei rute
// som alt ligger fritt, flytter ingenting.
const RUTE_LUFT_PX = 28
const RUTE_BUNN_PX = 96
function visHeleRuta() {
  const m = meta.value, el = wrapperRef.value
  // ALLE forslagene, ikke bare det valgte: et alternativ som går nord for
  // startpunktet lå ellers bak panelet man velger det fra.
  const koord = sti.routes.value.flatMap((r) => r?.coordinates || [])
  if (!m?.widthM || !el || !koord.length) return
  const wr = el.getBoundingClientRect()
  const panel = document.querySelector('[data-sti-panel]')?.getBoundingClientRect()
  const topp = Math.max(84, panel ? panel.bottom - wr.top + 12 : 0)
  const friW = wr.width - 2 * RUTE_LUFT_PX
  const friH = wr.height - topp - RUTE_BUNN_PX
  if (friW < 80 || friH < 80) return
  // Ligger hele ruta alt i den frie flata, flyttes ingenting.
  const inne = koord.every((c) => {
    const p = svgToClient(Array.isArray(c) ? c[0] : c.x, Array.isArray(c) ? c[1] : c.y)
    return !!p && p.x >= wr.left + RUTE_LUFT_PX && p.x <= wr.right - RUTE_LUFT_PX
      && p.y >= wr.top + topp && p.y <= wr.bottom - RUTE_BUNN_PX
  })
  if (inne) return
  const u = ruteUtsnitt({
    koord, rotDeg: rotation.value, friW, friH, skala: scale.value,
    fit: Math.min(wr.width / m.widthM, wr.height / m.heightM),
  })
  if (!u) return
  panTo(u.x, u.y, {
    vbWidth: m.widthM, vbHeight: m.heightM, keepRotation: true,
    targetScale: u.targetScale,
    focusX: RUTE_LUFT_PX + friW / 2, focusY: topp + friH / 2,
  })
}
// PANELET VOKSER ETTER FØRSTE BILDE: høydemeter-radene kommer når DEM-et har
// svart, og da ligger rutas øverste ende bak panelet igjen. Vakta legger ruta
// på nytt når panelets høyde endrer seg — i et kort vindu, og aldri etter at
// brukeren selv har tatt i kartet.
const RUTE_VAKT_MS = 2500
let ruteVakt = null, ruteVaktTimer = null
function stoppRuteVakt() {
  ruteVakt?.disconnect()
  ruteVakt = null
  clearTimeout(ruteVaktTimer)
}
function startRuteVakt() {
  stoppRuteVakt()
  const panel = document.querySelector('[data-sti-panel]')
  if (!panel || typeof ResizeObserver === 'undefined') return
  let hoyde = panel.offsetHeight
  ruteVakt = new ResizeObserver(() => {
    if (panel.offsetHeight === hoyde) return
    hoyde = panel.offsetHeight
    visHeleRuta()
  })
  ruteVakt.observe(panel)
  ruteVaktTimer = setTimeout(stoppRuteVakt, RUTE_VAKT_MS)
}
watch(() => [sti.mode.value, sti.routes.value], ([modus, ruter], [forrigeModus, forrigeRuter] = []) => {
  if (modus !== 'showing' || !ruter?.length) { stoppRuteVakt(); return }
  if (forrigeModus === 'showing' && forrigeRuter === ruter) return
  // Panelet må ha fått sin endelige høyde før den frie flata kan måles.
  nextTick(() => requestAnimationFrame(() => { visHeleRuta(); startRuteVakt() }))
})
watch(isGesturing, (g) => { if (g) stoppRuteVakt() })
onUnmounted(stoppRuteVakt)
// «+ Via» → gå til via-plukk (gult sikte). Bekreft via = skjermsenteret.
function onBeginAddVia() {
  sti.beginAddVia()
}
function onConfirmVia() {
  const c = visibleCenterSvg()
  const svg = svgHostRef.value?.querySelector('svg')
  if (!c || !svg) return
  sti.confirmVia(c, svg)
  renderRoutes()
}

// ── Snarvei-rad (mest brukte funksjoner) ──────────────────────────────────
// Stifinner/rundtur fra snarveien: sikt inn punktene med kikkertsiktet — FØRST
// startpunktet, så målet (B/origo) — i motsetning til long-press-inngangen.
// Måling/annotering av.
function stifinnerReset() {
  void ensureDem()          // terreng-regelen i hull-broingen trenger DEM
  measureMode.value = false
  avsluttAnnotering()
  renderMeasure()
  closeContextMenu()
  closeDrawer()
  lukkFunksjonsSkuffer()
}
function onShortcutStifinner() {
  stifinnerReset()
  sti.beginPickStart()
}
function onShortcutRoundTrip() {
  stifinnerReset()
  sti.beginPickLoop()
}
// Bekreft mål (B) = skjermsenteret. Startpunktet er alt valgt (snarvei-
// inngangen plukker start FØR mål) → ruter beregnes og tegnes nå.
function onConfirmDest() {
  const c = visibleCenterSvg()
  if (!c) return
  sti.confirmDest(c)
  renderRoutes()
}
// Bekreft rundtur-origo = skjermsenteret → videre til vendepunkt-plukk.
function onConfirmLoopOrigin() {
  const c = visibleCenterSvg()
  if (!c) return
  sti.confirmLoopOrigin(c)
}
function onShortcutMeasure() {
  closeDrawer()
  lukkFunksjonsSkuffer()
  measureMode.value || startMeasure()
  maalingDrawer.reset()
  maalingOpen.value = true
}
// Sporing var en snarvei til v5.1.0, ble en fane i innstillinger, og er nå en
// snarvei igjen (v6.6.0) — den hører hjemme sammen med det man GJØR.
// Sporing sentrerer kartet på brukeren, over skuffa. Første fix kan komme
// sekunder etter trykket, så ønsket huskes til posisjonen finnes.
const sentrerPaaMegVenter = ref(false)
function sentrerPaaMeg() {
  const m = meta.value
  const r = wrapperRef.value?.getBoundingClientRect()
  if (!m || !r || userPos.svgX == null || userPos.isOutsideMap) return false
  const f = sporingFokus(r.width, r.height)
  panTo(userPos.svgX, userPos.svgY, {
    vbWidth: m.widthM, vbHeight: m.heightM,
    targetScale: sporingSkala(scale.value), focusX: f.x, focusY: f.y,
  })
  return true
}
watch(() => [userPos.svgX, userPos.svgY], () => {
  if (sentrerPaaMegVenter.value && sentrerPaaMeg()) sentrerPaaMegVenter.value = false
})
watch(sporingOpen, (apen) => { if (!apen) sentrerPaaMegVenter.value = false })
function onShortcutSporing() {
  startSporing()
  sentrerPaaMegVenter.value = !sentrerPaaMeg()
  closeDrawer()
  lukkFunksjonsSkuffer()
  sporingDrawer.reset()
  sporingOpen.value = true
}
// Annotering slår IKKE på plasserings-modus av seg selv: arket er der man
// velger symbol, og et kart som venter på et trykk før man har valgt hva som
// skal plasseres er en modus man ikke ba om.
function onShortcutAnnotering() {
  closeDrawer()
  lukkFunksjonsSkuffer()
  annoteringDrawer.reset()
  annoteringOpen.value = true
}
function onShortcut3d() {
  openExplore3d()
}
// ── Snarvei-rekkefølgen ───────────────────────────────────────────────────
// Brukerens egen sortering, persistert. Den betyr noe: raden viser så mange
// funksjoner som får plass på skjermen og legger resten bak nedtrekket, så
// rekkefølgen avgjør hva som er ett trykk unna på en smal telefon.
const snarveiRekkefolge = ref([...STANDARD_REKKEFOLGE])
try {
  const lagret = localStorage.getItem(SNARVEI_REKKEFOLGE_KEY)
  if (lagret) snarveiRekkefolge.value = normaliserRekkefolge(JSON.parse(lagret))
} catch { /* privat modus / ugyldig JSON — standarden er den trygge siden */ }
function settSnarveiRekkefolge(ny) {
  snarveiRekkefolge.value = normaliserRekkefolge(ny)
  try {
    localStorage.setItem(SNARVEI_REKKEFOLGE_KEY, JSON.stringify(snarveiRekkefolge.value))
  } catch { /* noop */ }
}
// Samme port som fanene hadde: på de innebygde demokartene finnes verken egne
// markeringer eller GPS-spor, så Annotering og Sporing står ikke i raden.
const egetKart = computed(() => !(route.params.id ?? 'vardasen').startsWith('vardasen'))
const synligeSnarveier = computed(() =>
  snarveierIRekkefolge(snarveiRekkefolge.value,
    { egetKart: egetKart.value, chat: lendeChatEnabled })
    .map(s => {
      if (s.id === 'posisjon') {
        return { ...s, aktiv: userPos.isWatching,
                 ariaTekst: userPos.isWatching
                   ? 'Posisjon på. Trykk for å sentrere, eller slå av når den står midt i kartet.'
                   : 'Posisjon av. Slå på.' }
      }
      // NATT VISER HANDLINGEN, IKKE TILSTANDEN (v7.8.6). Cella heter «Natt»
      // med en måne på et lyst kart og «Dag» med en sol på et mørkt — altså
      // det trykket GJØR. Den har derfor ingen `aktiv`: en grønn på-flate ved
      // siden av et ikon som allerede har snudd sier det samme to ganger, og
      // med motsatt fortegn.
      if (s.id === 'natt') {
        return isDark.value
          ? { ...s, label: 'Dag', ikon: 'dag', aria: 'Lyst turkart',
              ariaTekst: 'Mørkt turkart på. Bytt til lyst.' }
          : { ...s, ikon: 'natt', ariaTekst: 'Mørkt turkart av. Bytt til mørkt.' }
      }
      return s
    }))

// `skjulteSnarveiIder` gikk ut med panelet (v7.7.0): sorteringen skjer i raden,
// og raden kan bare flytte det den viser. På et demokart står Annotering og
// Sporing derfor utenfor sorteringen — men de beholder plassen sin i den
// lagrede rekkefølgen, se `flettSynligRekkefolge`.

// ÉN inngang for alle snarveiene. Raden vet bare id-en; hva den gjør bor her,
// der de fire domenene den rører (måling, annotering, sti, kontekstmeny)
// allerede møtes.
const SNARVEI_HANDLING = {
  // POSISJONEN ER EN VANLIG SNARVEI (v7.3.0) — den eneste som bærer en av/på,
  // og den eneste grunnen til at raden fortsatt kjenner `aktiv`. AV slår også
  // av kompass-følgingen, som `stopPositioning` gjør.
  posisjon: () => onSnarveiPosisjon(),
  stifinner: () => onShortcutStifinner(),
  runde: () => onShortcutRoundTrip(),
  maaling: () => onShortcutMeasure(),
  'tre-d': () => onShortcut3d(),
  annotering: () => onShortcutAnnotering(),
  sporing: () => onShortcutSporing(),
  stier: () => apneLagret(),
  // DEN ENE SNARVEIEN SOM IKKE ÅPNER EN FUNKSJON (v7.6.0). Skillet mellom
  // funksjon og innstilling står fortsatt — skuffen bærer bare innstillinger —
  // men VEIEN dit er nå raden og ikke et tannhjul i topprada. `openDrawer`
  // lukker kontekstmenyen og funksjons-skuffene først, som før.
  innstillinger: () => openDrawer(),
  // SAMME TILSTAND SOM STEMNING-FANA, og den eneste veien til den utenfor
  // skuffa (v7.8.6). Bryteren «Turkart i mørkt tema» i hovedmenyen er borte:
  // den gjaldt kartflaten og ikke appen, og en kart-innstilling hører hjemme
  // over kartet. `setDarkMap(false)` gir kartets standardpalett tilbake — også
  // fra et monokrom-tema — nøyaktig som bryteren gjorde.
  natt: () => setDarkMap(!isDark.value),
  // TEGNFORKLARINGEN (v7.8.13). Den lå i hovedmenyen, altså bak hamburgeren og
  // vekk fra kartet den forklarer. Samme modal-skall som menyen brukte, åpnet
  // her — innholdet (`LegendContent`) er uendret, og ruta /tegnforklaring
  // består for deep-lenker.
  hjelp: () => { closeContextMenu(); lukkFunksjonsSkuffer(); visTegnforklaring.value = true },
  // LENDE-CHATTEN (v7.8.17). Den lå bak en egen rund knapp nede til høyre
  // (v7.2.0–v7.8.16) og er nå raden sin siste snarvei. Ingen `lukkFunksjonsSkuffer`
  // her: chat-modalen bor i App.vue og legger seg over alt uansett, og en modus
  // brukeren står i skal ikke ryke av at hen stilte et spørsmål om kartet.
  // Snarveien FINNES ikke uten invitasjonstoken — porten står i katalogen
  // (`kunChat`), så handleren trenger ingen egen sjekk.
  chat: () => openChat(),
}

// Tegnforklaringen som modal over kartet. Escape lukker den: AppModal har en
// fokusfelle, så uten en tast er X-en den eneste veien ut for et tastatur.
const visTegnforklaring = ref(false)
function onTegnforklaringKey(e) {
  if (e.key === 'Escape' && visTegnforklaring.value) {
    e.stopPropagation()
    visTegnforklaring.value = false
  }
}
onMounted(() => window.addEventListener('keydown', onTegnforklaringKey))
onUnmounted(() => window.removeEventListener('keydown', onTegnforklaringKey))

// DE EKSTERNE KARTENE BOR I INFOPANELET (v7.2.0). De var chips i hovedmenyen
// (til v6.6.5) og så snarveier (v6.6.5–v7.1.1), og begge stedene var feil av
// samme grunn: de svarer på «vis MEG DETTE STEDET hos noen andre», og det
// stedet er nettopp det infopanelet allerede handler om. Long-press-punktet er
// dessuten mer presist enn kartsenteret snarveien måtte bruke.
//
// Bommer punktet — et kart uten meta, eller et ark uten åpen kontekstmeny —
// gjør knappen INGENTING framfor å åpne tjenesten et vilkårlig sted. En fane
// som spretter opp på Oslo S er verre enn en knapp som ikke svarte.
function eksternPunktFraContext() {
  const info = contextMenuInfo.value
  if (!info || !Number.isFinite(info.lat) || !Number.isFinite(info.lon)) return null
  return { lat: info.lat, lon: info.lon, zoom: currentViewWebZoom(info.lat) }
}
const EKSTERNT_KART = {
  utno: buildUtNoUrl,
  gmaps: (p) => gmapsUrl(p.lat, p.lon),
}
// Bryteren «Åpne eksterne lenker i ny fane» (hovedmenyen). Default er samme
// fane — se useEksterneLenker for hvorfor.
const { apneEkstern } = useEksterneLenker()
function onApneEksterntKart(id) {
  const p = eksternPunktFraContext()
  const byggUrl = EKSTERNT_KART[id]
  if (!p || !byggUrl) return
  const url = byggUrl(p)
  if (url) apneEkstern(url)
}
function onSnarvei(id) { SNARVEI_HANDLING[id]?.() }

// Løftet over linjalen mens dokka er åpen — se malen.
const snarveiApen = ref(false)

// ── DOKKA OG «REN KARTFLATE» (v9.0.0) ───────────────────────────────────────
// Dokka står bare når kartet er i RO. Et bunn-ark kommer opp fra samme kant og
// tar plassen; på desktop er Valg et sidepanel og kolliderer ikke.
const arkOverDokka = computed(() =>
  contextMenuOpen.value || kulturminneOpen.value || hydroOpen.value
  || maalingOpen.value || sporingOpen.value || annoteringOpen.value || lagretOpen.value
  || (showControls.value && !isDesktop.value) || !!expandedTrack.value)
const dokkSynlig = computed(() =>
  !sti.active.value && !measureMode.value && !searchOpen.value
  && !annot.isAnnotateMode.value && !buildingOnTheFly.value && !fillingInDetails.value
  && !arkOverDokka.value)

// Ett trykk på tomt kart rydder bort alt krom; ett til henter det tilbake.
// Tilstanden lagres ikke: man skal aldri åpne et kart uten knapper.
const REN_HINT_KEY = 'lende-ren-flate-hint'
const renHint = ref(false)
let renHintTimer = null
function settRenFlate(pa) {
  if (renFlate.value === pa) return
  renFlate.value = pa
  clearTimeout(renHintTimer)
  renHint.value = false
  if (!pa) return
  snarveiRadRef.value?.leggSammen()
  let sett = 0
  try { sett = Number(localStorage.getItem(REN_HINT_KEY)) || 0 } catch { /* noop */ }
  if (sett >= 3) return
  try { localStorage.setItem(REN_HINT_KEY, String(sett + 1)) } catch { /* noop */ }
  renHint.value = true
  renHintTimer = setTimeout(() => { renHint.value = false }, 3200)
}
// Alt som krever krommet, henter det tilbake. Og dokka avmonteres uten å si
// fra at den ikke lenger er åpen — uten nullstillingen her blir linjalen
// stående skjult etter et ark som åpnet over en utfoldet dokk.
watch(dokkSynlig, (synlig) => {
  if (synlig) { nullstillSideZoom(); return }
  settRenFlate(false)
  snarveiApen.value = false
})
// Sidezoom (nettleserens knipe-zoom) fra et panel blir stående når panelet
// lukkes, og kartflata er `touch-none` — man kan ikke knipe seg ut igjen der.
watch(chatOpen, (apen) => { if (!apen) nullstillSideZoom() })
// Dokka kom eller gikk → navnene under den skal vike eller komme tilbake.
// ResizeObserveren i useNavnLod ser at pilla endrer STØRRELSE, ikke at den
// forsvinner.
watch([dokkSynlig, renFlate], () => scheduleNameLOD(), { flush: 'post' })

// Et TRYKK, ikke slutten på et drag eller halve av et dobbelttrykk — reglene
// bor i lib/rentTapp.js. Vippen venter ut dobbelttrykk-vinduet, så første
// halvdel av et dobbelttrykk rekker å bli avlyst av den andre.
const tappVakt = lagTappVakt()
let renTimer = null
function merkTappStart(e) {
  clearTimeout(renTimer)
  tappVakt.ned(e.clientX, e.clientY, performance.now())
}
function vippRenFlate(e) {
  if (!(dokkSynlig.value || renFlate.value)
      || !tappVakt.erRent(e.clientX, e.clientY, performance.now())) return
  clearTimeout(renTimer)
  renTimer = setTimeout(() => settRenFlate(!renFlate.value), DOBBEL_VENT_MS)
}
onUnmounted(() => { clearTimeout(renTimer); clearTimeout(renHintTimer); clearTimeout(kompassFeilTimer) })

// ── ET ARK SOM ÅPNES LEGGER SNARVEI-RADEN SAMMEN (v7.8.25) ──────────────────
// Raden svever i `--ovl-top`-sloten midt over kartet, og utfoldet er den flere
// linjer høy. Et ark som åpnes DEKKER den nedenfra: overlappet ble meldt fra
// felt med PUNKT-arket, der koordinat-headeren og snarvei-gitteret sto oppå
// hverandre og begge var uleselige.
//
// Halve regelen fantes alt, men bodde i RADEN: et trykk på en snarvei eller på
// et tannhjul legger den sammen, fordi begge fører bort fra raden. Arkene som
// åpnes fra KARTET — long-trykk, et kulturminne, en målestasjon — går aldri
// gjennom raden, og for dem fantes ingen regel. Den bor nå her, ETT sted for
// alle arkene, av samme grunn som `bunnFloat`: en liste over arkene inne i
// raden ville vært en andre kopi som kommer i utakt første gang noen legger til
// et ark.
//
// LISTA ER ÅPNINGER, IKKE TILSTAND: watchen fyrer bare på falsk → sann, så et
// ark som lukkes lar raden være der brukeren etterlot den, og et ark som
// minimeres eller maksimeres rører den ikke.
const snarveiRadRef = ref(null)
const apneArk = computed(() => [
  showControls.value, contextMenuOpen.value, kulturminneOpen.value,
  hydroOpen.value, maalingOpen.value, sporingOpen.value, annoteringOpen.value,
  lagretOpen.value, visTegnforklaring.value, !!expandedTrack.value,
])
watch(apneArk, (na, for_) => {
  if (na.some((v, i) => v && !for_[i])) snarveiRadRef.value?.leggSammen()
})

// ── Snarvei-radens nivå 2: strek og relieff (v7.8.0) ────────────────────────
// Raden har fått et tredje dra-nivå med de to knottene man rører mens man går.
// Den er en SNARVEI til Kartstil-fana og ikke en andre bolig for den: strek er
// samme globale trinn begge steder, og fana eier fortsatt per-element-strek,
// «angi som standard» og forklaringene.
//
// RELIEFF ER TO TILSTANDER OG ÉN SLIDER, og sammenhengen bor HER og ikke i
// komponenten. Av/på lagres PER KART, styrken er GLOBAL — to ulike ting på to
// ulike steder — men brukeren stiller dem med ÉN skyveknapp, der «0» betyr av.
// Slideren SKRIVER derfor begge: trinnet, og av/på som `trinn > 0`.
//
// OG NÅ GJELDER DET BEGGE FLATENE (v7.8.4). Fram til nå hadde Kartstil-fana en
// egen av/på-bryter ved siden av styrke-slideren, mens raden hadde bare
// slideren. To flater med hver sin modell for det samme spørsmålet er én for
// mye: den som skrudde relieffet av i fana og siden dro radens knott opp, fikk
// ingenting å se. Fana bruker nå samme setter, og bryteren er borte.
// Temaets auto-av ryddes av samme grunn — en knott man rører er en uttalelse
// om relieffet, og den skal vinne over et monokromt tema (samme regel som
// av/på-bryteren i fana har hatt siden v7.4.0).
const snarveiReliefTrinn = computed(() => (reliefEnabled.value ? reliefStepIndex.value : 0))
const snarveiReliefProsent = computed(() =>
  Math.round(RELIEF_STEPS[snarveiReliefTrinn.value] * 100))
function settSnarveiRelieff(i) {
  reliefStepIndex.value = i
  if (i > 0) clearReliefAutoOff()
  if (reliefEnabled.value !== (i > 0)) reliefEnabled.value = i > 0
}

// KNOTT-HINTET ER TILBAKE TIL ÉN BOBLE (v7.4.0). Den pekte på pilla den gjaldt
// så lenge strek og relieff sto i raden; nå kommer alle hint fra knotter i
// skuffen (strek, relieff, tekststørrelse, font), og bobla står midtstilt under
// raden slik den gjorde før pillene fantes.
// SORTERINGEN SKJER I RADEN (v7.7.0). Raden sorterer bare det den VISER, så
// den nye rekkefølgen flettes inn i den lagrede: på et demokart står Annotering
// og Sporing utenfor raden (`kunEgne`) og skal ikke miste plassen sin av at man
// sorterte et kart der de ikke finnes. Regelen er ren og testet.
function onSnarveiFlytt(synligNy) {
  settSnarveiRekkefolge(flettSynligRekkefolge(snarveiRekkefolge.value, synligNy))
}

function onMapPointerDownLongPress(e) {
  merkTappStart(e)
  onPointerDownLongPress(e)
}
function onMapContextMenuEvent(e) {
  onContextMenuEvent(e)
}
function onRemoveVia(i) {
  sti.removeVia(i)
  renderRoutes()
}
// Siktet tegnes PÅ kartet og beholder grønt for start: gult forsvinner mot
// et kremgult ark.
const stiPickColor = computed(() => (sti.mode.value === 'pickingVia' ? '#c2410c' : '#16a34a'))

// Høydemeter A→B: ren høydeforskjell mellom start- og målpunktet (DEM-sampla
// i samme svg-meter-rom som rutene). Rute-uavhengig — som luftlinja — så den
// vises på samme bunn-linje uansett hvilken rute som er valgt. null når kartet
// mangler DEM (ingen WCS) eller et av punktene faller på noData.
const stiElevationDiffM = computed(() => {
  if (sti.isLoop.value) return null   // origo == mål → høydediff er 0, irrelevant
  const a = sti.start.value, b = sti.destination.value
  const dem = storedDem.value
  if (!a || !b || !dem) return null
  const ea = sampleElevation(dem, a.svgX, a.svgY)
  const eb = sampleElevation(dem, b.svgX, b.svgY)
  if (!Number.isFinite(ea) || !Number.isFinite(eb)) return null
  return eb - ea
})

// Samlet stigning/fall langs HVER rute (parallelt array til sti.routes, til
// forskjell fra netto-diffen over). sampleProfile sampler DEM jevnt langs
// rute-geometrien og summerer opp- og nedstigninger (5-punkts glatting demper
// DEM-støy). Brukes både av tidsestimatet (Naismith-tillegg i estWalkMinutes)
// og «Valgt rute»-linja. Tomt array / null-innslag når DEM mangler.
const stiRouteClimbs = computed(() => {
  const dem = storedDem.value
  if ((sti.mode.value !== 'showing' && sti.mode.value !== 'following') || !dem) return []
  return sti.routes.value.map((r) => {
    if (!r?.coordinates?.length) return null
    const prof = sampleProfile({ points: r.coordinates.map(c => ({ x: c[0], y: c[1] })) }, dem, punktSkala.value)
    return prof ? { ascent: prof.totalAscent, descent: prof.totalDescent } : null
  })
})
const stiSelectedClimb = computed(() => stiRouteClimbs.value[sti.selectedRouteIdx.value] ?? null)

// Computed og ikke i watchen under: den kjøres på hver GPS-fix, og profilen og
// stedsoppslagene skal bare regnes når stiene, valget eller DEM-et endres.
const lagredeStierForChat = computed(() => {
  if (!meta.value || !lagredeStier.stier.value.length) return null
  const dem = storedDem.value, m = meta.value, k = punktSkala.value
  return stierForChat(lagredeStier.stier.value, {
    tilWgs: (x, y) => svgToWgs84(x, y, m),
    naermeste: (x, y) => findNearestPlace(mapSearch.index.value, x, y),
    valgtId: lagredeStier.fulgtId.value,
    profilFor: dem ? (st) => sampleProfile({ points: st.coordinates.map(([x, y]) => ({ x, y })) }, dem, k) : null,
  })
})

// Lende-chat (KI): fortell assistenten hvilket kart brukeren ser på — pluss
// den aktive Stifinner-/Runde-ruta (aktivTur), så oppfølgingsspørsmål («hvor
// mange høydemeter?») besvares fra data i stedet for nye verktøykall. Flettes
// inn i system-prompten ved hvert send (useLendeChat). MÅ stå etter
// stiSelectedClimb (immediate-watch — TDZ ellers).
watch([shareInfo, mapTitle, () => sti.mode.value, () => sti.routes.value,
       () => sti.selectedRouteIdx.value, stiSelectedClimb,
       () => userPos.latRaw, () => userPos.lonRaw,
       highlightedFeature, contextMenuOpen, contextMenuInfo,
       measureMode, measureStats, measureVertices, measureClosed,
       () => annot.annotations.value, storedDem, () => mapSearch.index.value,
       lagredeStierForChat], ([s, tittel]) => {
  const ctx = s ? {
    visning: 'turkart',
    kartId: route.params.id ?? null,
    kartnavn: tittel || 'Uten navn',
    senter: { lat: +s.lat.toFixed(5), lon: +s.lon.toFixed(5) },
    stoerrelseKm: s.sizeKm,
    ekvidistanseM: s.equidistanceM,
  } : null
  // Brukerens GPS-punkt (blå prikk) — gjør «fra min posisjon» mulig i chatten.
  if (ctx && Number.isFinite(userPos.latRaw) && Number.isFinite(userPos.lonRaw)) {
    ctx.brukerPosisjon = { lat: +userPos.latRaw.toFixed(6), lon: +userPos.lonRaw.toFixed(6) }
  }
  const rute = ctx && (sti.mode.value === 'showing' || sti.mode.value === 'following')
    ? sti.routes.value[sti.selectedRouteIdx.value] : null
  if (rute) {
    const climb = stiSelectedClimb.value
    ctx.aktivTur = {
      type: sti.isLoop.value ? 'rundtur' : 'fottur',
      lengdeM: Math.round(rute.lengthM),
      stigningM: climb ? Math.round(climb.ascent) : null,
      fallM: climb ? Math.round(climb.descent) : null,
      estimertGangtidMin: sti.estWalkMinutes(rute.lengthM, climb),
    }
  }
  // «Spør Lende» står også ved den rosa markeringen, i punkt-arket og i
  // måleboksen — der snarvei-raden er skjult. Uten stedet i konteksten ville
  // «hva er dette?» ikke hatt noe «dette» å svare om.
  const tilLatLon = (x, y) => {
    const { lat, lon } = svgToWgs84(x, y, meta.value)
    return { lat: +lat.toFixed(6), lon: +lon.toFixed(6) }
  }
  const hf = highlightedFeature.value
  if (ctx && meta.value && hf && Number.isFinite(hf.x) && Number.isFinite(hf.y)) {
    ctx.markertSted = { navn: hf.name, ...(hf.sub ? { beskrivelse: hf.sub } : {}), ...tilLatLon(hf.x, hf.y) }
  }
  const ci = contextMenuOpen.value ? contextMenuInfo.value : null
  if (ctx && ci?.inside) {
    ctx.valgtPunkt = {
      lat: +ci.lat.toFixed(6), lon: +ci.lon.toFixed(6),
      hoydeM: Number.isFinite(ci.elevationM) ? Math.round(ci.elevationM) : null,
      vann: ci.isWater || undefined,
      naermesteSted: ci.place?.name ?? undefined,
    }
  }
  const mv = measureVertices.value
  if (ctx && meta.value && measureMode.value && mv.length >= 2) {
    const ms = measureStats.value
    ctx.maaling = {
      lengdeM: Math.round(ms.distM),
      ...(measureClosed.value ? { arealM2: Math.round(ms.areaM2) } : {}),
      punkter: mv.length,
      fra: tilLatLon(mv[0].x, mv[0].y),
      til: tilLatLon(mv[mv.length - 1].x, mv[mv.length - 1].y),
      ...(Number.isFinite(ms.eleDiffM) ? { hoydeforskjellM: Math.round(ms.eleDiffM) } : {}),
    }
  }
  // Brukerens egne stedsmerker (røde dråper) — «hvilke steder har jeg merket?»
  // og «hvor høyt ligger de?» besvares herfra, uten verktøykall.
  if (ctx && meta.value && annot.annotations.value.length) {
    const dem = storedDem.value
    ctx.stedsmerker = stedsmerkerForChat(annot.annotations.value, {
      tilWgs: (x, y) => svgToWgs84(x, y, meta.value),
      hoydeVed: dem ? (x, y) => sampleElevation(dem, x, y) : null,
      naermeste: (x, y) => findNearestPlace(mapSearch.index.value, x, y),
    })
  }
  // Lagrede stier: «hvilken av stiene mine er kortest?» besvares herfra, og
  // stien som følges får høydeprofil («hvor er den bratteste bakken?»).
  if (ctx && lagredeStierForChat.value) ctx.lagredeStier = lagredeStierForChat.value
  setChatContext(ctx)
}, { immediate: true })

// Fremdrift langs fulgt rute (following-modus): GPS-posisjonen prosjekteres på
// rute-polylinjen. Monotont anker (stiPrevAlongM) løser rundtur-tvetydigheten
// der start == mål — seedes til 0 ved følge-start så turen begynner på 0 m,
// og oppdateres kun når brukeren faktisk er på ruta (≤100 m unna).
const stiProgress = ref(null)
let stiPrevAlongM = null
watch([() => userPos.svgX, () => userPos.svgY, () => sti.mode.value,
       () => sti.selectedRouteIdx.value], () => {
  if (sti.mode.value !== 'following') {
    stiProgress.value = null
    stiPrevAlongM = null
    return
  }
  const r = sti.routes.value[sti.selectedRouteIdx.value]
  if (!r?.coordinates?.length || userPos.svgX == null || userPos.isOutsideMap) {
    stiProgress.value = null
    return
  }
  const p = routeProgress(r.coordinates, userPos.svgX, userPos.svgY,
    { prevAlongM: stiPrevAlongM ?? 0 })
  stiProgress.value = p
  if (p && p.offRouteM <= 100) stiPrevAlongM = p.alongM
})

// Web-zoom som matcher gjeldende visnings bakkeoppløsning (SVG-viewBox-meter
// pr rendret px, inkl. pinch-zoom via getBoundingClientRect) — så eksterne
// kart (UT.no, Google Maps fra infopanelet) åpner på omtrent samme utsnitt.
function currentViewWebZoom(lat) {
  try {
    const svg = svgHostRef.value?.querySelector('svg')
    const vb = svg?.viewBox?.baseVal
    const rect = svg?.getBoundingClientRect()
    if (vb?.width && rect?.width) return utNoZoomForMPerPx(vb.width / rect.width, lat)
  } catch { /* fall tilbake til default-zoom */ }
  return UTNO_DEFAULT_ZOOM
}
function onPlaceAnnotationFromContext(symbolKey) {
  const p = contextMenuPoint.value
  const sym = ANNOTATION_SYMBOLS.find(s => s.symbolKey === symbolKey)
  if (!p || !sym) return
  annot.addPoint(sym.code, p.svgX, p.svgY)
  annot.persist()
  closeContextMenu()
}

// Tilgjengelighet pr handling. Sporing eller måling pågår → noen valg er
// blokkert (Start måling her, Plasser annotering — disse ville kollidere
// med den pågående modusen).
const ctxBusy = computed(() => measureMode.value || tracker.isRecording.value || sti.blocking.value)
const ctxCanMeasure = computed(() => !ctxBusy.value)
const ctxCanAnnotate = computed(() => {
  const isBuiltin = (route.params.id ?? 'vardasen').startsWith('vardasen')
  return !isBuiltin && !ctxBusy.value
})
// Long-press-punktet på en vannflate? Da gir ikke navigasjon mening (mål-
// markøren ville lagt seg midt i vannet). Re-evalueres når punktet/menyen endres.
const ctxPointOnWater = computed(() => {
  const p = contextMenuPoint.value
  if (!p || !contextMenuOpen.value) return false
  return pointOnWater(p.svgX, p.svgY)
})

// «Naviger hit» tilgjengelig når ingen annen modus er aktiv, kartet faktisk
// har sti-/vei-lag å rute langs, og punktet ikke ligger i vann.
const ctxCanNavigate = computed(() =>
  !ctxBusy.value && mapHasTrails.value && !ctxPointOnWater.value)

// Long-press-markøren (rødt sikte) er et HTML-overlay UTENFOR pinch-transformen
// (barn av wrapperRef, søsken av det transformerte mapInnerRef) — IKKE et SVG-lag
// inne i kartet. Det er hele poenget: alt som ligger inne i den pinch-skalerte
// SVG-en skaleres med transformen, og hver «skjerm-konstant»-utregning (pxToUser
// Units / getScreenCTM / viewBox-brøk) kunne komme i utakt med den faktiske
// skalaen → markøren ballong-blåste. Som et HTML-element har den en LITERAL
// CSS-piksel-størrelse (se template) som FYSISK ikke kan blåses opp uansett zoom.
// Vi flytter den bare i posisjon: long-press-punktets skjerm-koordinat via
// svgToClient (ren forover-matte, browser-uavhengig — matcher clientToSvg som
// fanget punktet), oversatt til wrapperRef-rommet.
const contextPinElRef = ref(null)
function positionContextPin() {
  const el = contextPinElRef.value
  if (!el) return
  const p = contextMenuPoint.value
  // Gaten står FØR rekt-lesningen med vilje (v6.5.72): getBoundingClientRect()
  // tvinger layout, og denne kalles fra transform-watcheren — altså hvert
  // touchmove, også når kontekstmenyen er lukket og vi uansett returnerer.
  if (!p || !contextMenuOpen.value) return
  const scr = svgToClient(p.svgX, p.svgY)   // viewport (skjerm)-koordinat
  if (!scr) return
  const wrap = wrapperRef.value?.getBoundingClientRect()
  if (!wrap) return
  el.style.left = (scr.x - wrap.left) + 'px'
  el.style.top = (scr.y - wrap.top) + 'px'
}
// Hold markøren limt til punktet gjennom pinch (scale/translate oppdateres live)
// OG gjennom CSS-transition-animasjoner (animating): under en transition er
// scale-ref-en allerede på mål, men den faktiske transformen glir over 200ms, så
// vi rAF-løkker posisjonen til animasjonen er ferdig. Størrelsen røres aldri.
let contextPinRaf = 0
function contextPinRafLoop() {
  positionContextPin()
  if (animating.value && contextMenuOpen.value) {
    contextPinRaf = requestAnimationFrame(contextPinRafLoop)
  } else {
    contextPinRaf = 0
  }
}
watch([contextMenuOpen, contextMenuPoint, scale, translateX, translateY, rotation], positionContextPin)
watch(animating, (v) => {
  if (v && contextMenuOpen.value && !contextPinRaf) contextPinRaf = requestAnimationFrame(contextPinRafLoop)
})

// ── 3D-visning ──────────────────────────────────────────────────────────
// Hele domenet — pin-ene, dataklargjøringen (inkl. utvidet utsnitt for turer
// utenfor aktiv flis) og viewerens livssyklus — bor i use3dEntry.js.
const {
  view3dOpen, view3dLoading, view3dComp, view3dData, tour3dError,
  gpsFor3d, tour3dEstWalk,
  openTour3d, openExplore3d, openInnsjo3d, close3d,
  innsjoPinner, settInnsjoPinEl,
} = use3dEntry({
  meta, storedDem, searchIndex, svgHostRef, wrapperRef, animating,
  scale, translateX, translateY, rotation,
  sti, userPos, ghostRects, svgToClient, ensureDem,
  medAlleFliserAsync: (fn) => medAlleSpokelserFestetAsync(fn),
  // Arkets yttergrense — 3D bygger hele mosaikken, ikke bare aktiv flis. Samme
  // union som pan-grensa bruker, så «det du kan panorere til» og «det du får i
  // 3D» er samme kart.
  mosaicBounds: () => extendZonesBounds(),
  // Innsjø-knappene skjules under krommet (v9.0.10) — samme hindring som
  // navne-LOD-en har for dokka, pluss topprada, linjalen og kompasset.
  hindringSelektorer: [
    '[data-dokk]:not([inert]) .snarvei-pille', '[data-dokk]:not([inert]) .snarvei-handle',
    '[data-topprad] button:not([inert])', '[data-hovedmeny-knapp]:not([inert])',
    '[data-linjal]', '[data-kompass-knapp]',
  ],
  hindringNokkel: () => [snarveiApen.value, dokkSynlig.value, renFlate.value,
    dokkHoyde.value, bunnSkjult.value],
})


watch(() => annot.annotations.value, () => renderAnnotations(), { deep: true })

// Lilla ring rundt symbolene er en hint for at man er i annoteringsmodus
// — re-render når modusen toggles slik at ringen forsvinner ut av modus.
watch(() => annot.isAnnotateMode.value, () => renderAnnotations())

// Re-render symboler (annoteringer + bruker-pos dot + spor) når pinch-zoom
// endrer seg, slik at de holder konstant skjerm-størrelse uansett zoom-nivå.
// Perf: IKKE midt i en gest — hver av disse gjør en full layer.replaceChildren()-
// ombygging, og med aktivt spor-opptak ble det merkbar jank per pinch-frame.
// Symbolene skalerer med kart-transformen mens gesten varer (samme aksepterte
// avvik som strek-/relieff-perf-modus) og snapper til riktig skjerm-størrelse
// straks gesten slipper (gest-slutt-watcheren under).
watch(scale, () => {
  if (isGesturing.value) return
  renderAnnotations(); updateUserDot(); renderTracks(); lagredeStier.render()
})
// Gest-slutt: snapp de skjerm-konstante/opprett-orienterte symbolene tilbake til
// riktig størrelse/vinkel etter at de fikk følge kart-transformen under gesten.
// Bare det som faktisk endret seg bygges om: ren panorering endrer verken zoom
// eller rotasjon → ingen om-bygging (bevarer pan-billigheten fra før). Endret
// zoom → spor/annoteringer/prikk (skjerm-størrelse). Endret rotasjon ELLER en
// annoterings-om-bygging → applyUprightLabels (replaceChildren nullstiller
// pin-orienteringen, så den må re-appliseres når annoteringene er bygd om).
let gestureStartScale = null
let gestureStartRotation = null
watch(isGesturing, (g) => {
  if (g) {
    gestureStartScale = scale.value
    gestureStartRotation = rotation.value
    return
  }
  const scaleChanged = scale.value !== gestureStartScale
  const rotationChanged = rotation.value !== gestureStartRotation
  // Slipp det live snapshotet FØR den autoritative passeringen: snapshotet ser
  // bare det som var synlig da gesten startet, og culling/navne-LOD kan ha vært
  // lettet i mellomtiden.
  stoppMykRotasjon()
  if (scaleChanged) { renderAnnotations(); updateUserDot(); renderTracks(); lagredeStier.render() }
  if (scaleChanged || rotationChanged) applyUprightLabels()
})

// Tracks: re-render når spor endres, stil endres, eller synlighet toggles.
// Deep watch på tracks fordi vi pusher nye punkter inn i samme array under
// opptak (~hvert 5. m).


// Markørene som har et infopanel bak seg. Rekkefølgen i DOM-en er
// tegne-rekkefølgen, og querySelectorAll bevarer den — se naermesteMarkor for
// hvorfor det avgjør et uavgjort trykk.
const MARKOR_VELGERE = '[data-kulturminne-id],[data-fredet-id],[data-hydro-station-id]'

/**
 * Nærmeste markør til et trykk som bommet på selve figuren, eller null.
 *
 * SER BARE DET SOM ER TEGNET. En markør i et avslått lag, eller en som
 * viewport-cullingen har tatt, har ingen boks — og en trefflate på noe som
 * ikke vises er samme felle som declutteren og nålene i 3D (v5.22.11).
 * Rektanglene leses i én bolk uten skriving imellom, så det koster ett
 * layout-oppslag per trykk.
 */
function markorNaerTapp(clientX, clientY) {
  const svg = svgHostRef.value?.querySelector('svg')
  if (!svg) return null
  const kandidater = []
  for (const el of svg.querySelectorAll(MARKOR_VELGERE)) {
    const r = el.getBoundingClientRect()
    if (!r.width && !r.height) continue
    kandidater.push({ el, x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }
  return naermesteMarkor(clientX, clientY, kandidater)?.el ?? null
}

// Et stjernemerket kulturminne åpner «Lagret» med raden i fokus (v9.0.46);
// kulturminnets eget ark nås derfra med ⓘ.
function apneMarkor(el) {
  const km = el.getAttribute('data-kulturminne-id')
  const fm = el.getAttribute('data-fredet-id')
  const nokkel = km != null ? minneNokkel(KILDE_BRUKER, km)
    : fm != null ? minneNokkel(KILDE_FREDET, fm) : null
  if (nokkel && stjerne.erStjernet(nokkel)) { apneLagret('stjerner', null, nokkel); return }
  if (km != null) openKulturminneDetail(el)
  else if (fm != null) openFredetDetailFromEl(el)
  else openHydroDetailFromEl(el)
}

// Stedsmerkene og de lagrede stiene ligger i lag med `pointer-events: none`,
// så treffet regnes: pinnene i skjermrom som markørene, stiene som avstand
// fra streken i kartets meter.
function stedsmerkeVedTapp(cx, cy) {
  const svg = svgHostRef.value?.querySelector('svg')
  if (!svg) return null
  const kandidater = []
  for (const el of svg.querySelectorAll(':scope > #annotation-layer [data-annot-id]')) {
    const r = el.getBoundingClientRect()
    if (r.width || r.height) kandidater.push({ el, x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }
  return naermesteMarkor(cx, cy, kandidater)?.el.getAttribute('data-annot-id') ?? null
}
function stiVedTapp(cx, cy) {
  if (!lagredeStier.stier.value.length) return null
  const p = clientToSvg(cx, cy)
  if (!p) return null
  return stiNaerPunkt(lagredeStier.stier.value, p.x, p.y, pxToUserUnits(MARKOR_TREFF_PX),
    { utenom: lagredeStier.fulgtId.value })
}

// Klikk på kart i annoteringsmodus → plasser symbol
function onMapClick(e) {
  // Annotering deferres mens et ferskt kart fyller inn detaljer eller bygges
  // on-the-fly — pan/zoom/rotasjon er fri, men symbol-plassering venter til
  // kartet er ferdig (unngår plassering på et halvbygd / snart-erstattet kart).
  if (fillingInDetails.value || buildingOnTheFly.value) return
  // Kulturminne-ikon tappet → åpne detalj-skuff (uavhengig av verktøy, men ikke
  // mens et aktivt plasserings-/måle-/stifinner-verktøy eier tappet).
  if (!measureMode.value && !annot.isAnnotateMode.value && !sti.blocking.value) {
    const merke = stedsmerkeVedTapp(e.clientX, e.clientY)
    if (merke) { apneLagret('steder', null, merke); return }
    // Bommet figuren: ta den nærmeste markøren innen 22 px, så trefflaten er
    // 44 px selv om symbolet er 3 mm. Se lib/markorTreff.js for hvorfor flaten
    // måles i skjermrom og ikke tegnes inn i SVG-en.
    const markor = e.target?.closest?.(MARKOR_VELGERE) ?? markorNaerTapp(e.clientX, e.clientY)
    if (markor) { apneMarkor(markor); return }
    const lagretSti = stiVedTapp(e.clientX, e.clientY)
    if (lagretSti) { apneLagret('stier', null, lagretSti.id); return }
  }
  // Stifinner eier tap-eventet mens den er interaktiv (blocking): startpunkt
  // velges via det faste midt-siktet (bekreft-knapp), og rute-tapp håndteres
  // av egne DOM-listenere på rute-linjene. I following-modus er kartet fritt.
  if (sti.blocking.value) return
  // Måleverktøy har prioritet over annotering siden brukeren eksplisitt
  // har slått det på (annoteringsmodus blir tvunget av i startMeasure).
  if (!measureMode.value && !annot.isAnnotateMode.value) { vippRenFlate(e); return }
  const local = clientToSvg(e.clientX, e.clientY)
  if (!local) return
  if (measureMode.value) {
    if (measureClosed.value) return  // ingen flere vertices etter lukking
    measureVertices.value = [...measureVertices.value, { x: local.x, y: local.y }]
    return
  }
  if (!annot.isAnnotateMode.value || !annot.selectedSymbol.value) return
  const sym = ANNOTATION_SYMBOLS.find(s => s.symbolKey === annot.selectedSymbol.value)
  if (!sym) return
  annot.addPoint(sym.code, local.x, local.y)
  annot.persist()
}



watch([() => sti.routes.value, () => sti.selectedRouteIdx.value, () => sti.mode.value,
       () => sti.via.value, scale],
  () => renderRoutes(), { deep: true })


function selectSymbol(key) {
  annot.selectedSymbol.value = annot.selectedSymbol.value === key ? null : key
  annot.isAnnotateMode.value = annot.selectedSymbol.value !== null
}


// Watch rotasjon — counter-roterer alle <text>/pins så de står rett opp.
//
// Utenfor gest (rotasjons-slider, retningsrosa, kompass-følge, programmatisk
// nullstilling) skrives det synkront, som før. MIDT I EN GEST går det gjennom
// mykRotasjonTikk: én rAF-koalescert skriving per frame over et snapshot som er
// bygget én gang, med et frame-budsjett som slår seg selv av hvis telefonen
// ikke henger med (lib/mykRotasjon.js). Returnerer den false, er live-modus av
// og labelene vipper med kartet og rettes opp av gest-slutt-watcheren — nøyaktig
// oppførselen som gjaldt for ALLE fram til v6.5.25.
watch(rotation, () => {
  if (isGesturing.value) mykRotasjonTikk()
  else applyUprightLabels()
})

// Nytt kart (annet ark, ny mosaikk, silent re-render etter detalj-påfyll) =
// nytt sett labels og ny sjanse for myk rotasjon. Uten dette ville ett tungt
// ark slått den av for resten av økta, også etter at brukeren gikk tilbake til
// et lite ett.
watch(meta, () => nullstillMykRotasjon())



// Eksport og print (SVG / PNG 300 dpi / PDF / nettleser-print) bor i
// useKartEksport.js. Markup-byggingen der er delikat: temaet bakes inn,
// spøkelses-flisene klippes bort, og 3D-turen får en utvidet viewBox i piksler.
const {
  mapSvgMarkupForExport, mapSvgTilesFor3d, exporting, sannNordEksport,
  onExportSvg, onExportPng, onExportPdf, onPrint,
} = useKartEksport({
  svgHostRef, meta, mapTitle, currentTheme, autoMapToast,
  // Tilbakekall: useSymbolRenderers opprettes lenger ned i fila.
  hooks: {
    applyUprightLabels: (rot) => applyUprightLabels(rot),
    eksportInnhold: () => eksportInnhold(),
    // Den nye kartflata har bare utsnittet i DOM-en: klonen tas med hele arket
    // montert og navnene reist mot filas vinkel.
    heltArk: nyFlate ? (fn, valg) => flate.kf.value.medHeleArket(fn, valg) : null,
  },
})

// «Del som offline-fil»: hele kartet i én .lendekart-fil, for turkameraten uten
// dekning. MÅ stå etter useKartEksport — den henter markupen derfra som
// nødfall for INNEBYGDE kart, som ikke finnes i IndexedDB. Sendes som en
// getter (TDZ-regelen i CLAUDE.md), selv om kallet står etter.
const { pakkeStatus, pakkeTekst, onDelOffline } = useKartPakke({
  meta, mapTitle, kartId: () => mapId.value, autoMapToast,
  hentSvgMarkup: () => mapSvgMarkupForExport(),
  taMed: () => taMedValg.value,
})

// MÅ stå FØR useMapLoadPipeline: pipelinen tar imot `applyTheme` som en VERDI.
// Så lenge den var en `function`-deklarasjon lenger ned var det greit (hoisting),
// men som composable-retur er den en const — og en const forward-refereres ikke.
// Tema-bytte og diagnose-modus — flyttet til useTemaBytte.js.
const temaBytte = useTemaBytte({
  svgHostRef, mapInnerRef, wrapperRef, currentTheme, diagnose, visibleLayers,
  // Getter: reliefAutoOff eies av useKartKnotter, og temaet skal kunne slå
  // relieffet av uten å persistere noe.
  reliefAutoOff: () => reliefAutoOff,
  hooks: {
    applyHillshade: () => applyHillshade(),
    retoneGhostRelieff: () => retoneGhostRelieff(),
    applyLayerVisibility: () => applyLayerVisibility(),
  },
})
const { applyDiagnoseMode } = temaBytte
const applyTheme = nyFlate
  ? () => { temaBytte.applyTheme(); flate.kf.value?.settTema(currentTheme.value) }
  : temaBytte.applyTheme
if (nyFlate) watch(currentTheme, (t) => flate.kf.value?.settTema(t), { flush: 'post' })

// Kart-laste-pipelinen — flyttet til useMapLoadPipeline.
const { loadMap, retryMapDetails } = useMapLoadPipeline({
  route, router, svgHostRef, wrapperRef, meta, storedDem, mapId, mapTitle, mapDataSize,
  loading, loadError, isAlive: () => componentAlive, isGesturing, scale, rotation, panTo,
  nordRotasjon: () => nordRotasjon.value,
  BUILTIN, kulturminneCount, mapHasTrails, currentMapIsAuto,
  fillingInDetails, detailsFailed, mapIsPartial, buildingOnTheFly, buildingProgress,
  visibleLayers, currentTheme, applyTheme,
  applyLayerVisibility, applyDepthLayer, applyNameLanguage,
  applyStrokeScale, applyStrokeOverrides, applyTrailColors, applyLabelScale, applyLabelFonts,
  applyHillshade: relieffEtterMaling, applyZoomTierClasses, applyUprightLabels, applyNameLOD,
  applyViewportCull, buildCullDomIndex, resetViewportCull,
  forcedVisibleNameEls, labelBoxCache, resetPrevShownNames,
  renderGhostTiles, renderAnnotations, renderTracks,
  renderMeasure, renderProximityTarget, refreshAutoTileCount,
  computePoiAvailability, maybeHighlightFromQuery, maybeRestoreRoundTripFromQuery, mapSearch,
  annot, tracker, sti, userPos, restoreProximityAlert, stjerne, lagredeStier,
  detachedDetailLayers, showAutoMapToast, armAutoMap,
  reliefStepIndex, FRESH_RELIEF_MIN_IDX,
  monterArk: nyFlate ? monterArk : null,
  lesSvg: nyFlate ? () => flate.lesedok.value : null,
})

// Monterer et ark i kartflata. Den parsede fila beholdes som lesedokument:
// søket og stinettet leser hele arket der, for i DOM-en står bare utsnittet.
function monterArk(rot, { silent }) {
  const kulturminneAntall = rot.querySelectorAll('[data-kulturminne-id]').length || null
  const harStier = !!rot.querySelector(STI_SELEKTOR)
  navnesprakI(rot)
  const { detaljLag } = flate.monter(rot, {
    id: mapId.value, bytt: silent, dem: storedDem.value,
    tema: currentTheme.value, synligeLag: [...visibleLayers.value],
    strekIdx: strokeStepIndex.value, tekstSkala: userLabelScale.value,
    relieff: flateRelieffValg(), navn: navneLodValg(),
    hindringer: navneHindringer,
  })
  return { detaljLag, kulturminneAntall, harStier }
}

// Dokka ligger over kartet: et navn under den leses ikke.
function navneHindringer() {
  const flateRekt = wrapperRef.value?.getBoundingClientRect()
  if (!flateRekt) return []
  return [...document.querySelectorAll('[data-dokk]:not([inert]) .snarvei-pille')].map((el) => {
    const r = el.getBoundingClientRect()
    return { minX: r.left - flateRekt.left, minY: r.top - flateRekt.top, maxX: r.right - flateRekt.left, maxY: r.bottom - flateRekt.top }
  })
}

// Søketreffet kommer fra lesedokumentet; navnet som skal tvinges fram er bladet
// med samme tekst nærmest treffet.
function navnebladFor(hf) {
  let best = null
  let bestD = 60
  for (const b of flate.kf.value?.navn() ?? []) {
    const d = Math.hypot(b.navn.x - hf.x, b.navn.y - hf.y)
    if (d < bestD && (b.navn.tekst === hf.name || d < 2)) { best = b; bestD = d }
  }
  return best
}
if (nyFlate) {
  watch(highlightedFeature, (hf) => flate.kf.value?.marker(hf ? navnebladFor(hf) : null))
}

// Kameraet fanger pekeren, så et trykk blir aldri et `click` på det som ligger
// under fingeren. Trykket sendes derfor videre som et klikk på elementet der.
if (nyFlate) {
  flate.pa('trykk', (p) => {
    const lag = svgHostRef.value
    const r = wrapperRef.value?.getBoundingClientRect()
    if (!lag || !r) return
    const clientX = r.left + p.skjermX
    const clientY = r.top + p.skjermY
    const under = document.elementFromPoint(clientX, clientY)
    const maal = under && lag.contains(under) ? under : lag
    maal.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY }))
  })
}


watch(
  () => [userPos.svgX, userPos.svgY, userPos.accuracyM, brukerKursIKart.value],
  () => updateUserDot()
)


const equidistanceLabel = computed(() => {
  if (!meta.value) return ''
  const eq = meta.value.equidistance
  if (eq) return `Høydekurver pr ${eq} m`
  if (meta.value.contoursSkipped) return 'Høydekurver: kun på innebygde kart'
  return 'Høydekurver ikke tilgjengelig'
})

// Størrelsesforholdet kartet er BYGD for («1:10 000»). Vises i punkt-skuffen —
// linjal-boksen over kartet holder bare selve linjalen (v2.4.20).
const printScaleLabel = computed(() => (
  meta.value?.scaleDenom ? `1:${formatDenom(meta.value.scaleDenom)}` : ''
))

// Provenens som sto i attribusjons-boksen nede til høyre i kartet (fjernet
// v2.4.26): ISOM-variant, DEM-kilde/-oppløsning og — når Sjøkart-WFS faktisk
// leverte — dybde-kilden. Slås opp i punkt-skuffen, ikke lest mens du går.
const mapSourceLabel = computed(() => {
  const m = meta.value
  if (!m) return ''
  const parts = []
  if (m.isomVersion) parts.push(`ISOM ${m.isomVersion}`)
  if (m.demSource) parts.push(`DEM: ${m.demSource}${m.demResolutionM ? ` · ${m.demResolutionM} m` : ''}`)
  if (m.depthSource === 'sjokart') parts.push('Dybde: Sjøkart')
  return parts.join(' · ')
})

// Dybde-advarselen er sikkerhets-info, ikke provenens: den fragile Sjøkart-WFS
// faller stille tilbake til DEM-estimatet, og en padler må vite at dybden da er
// gjettet. Derfor egen, uthevet linje — aldri gjemt i kilde-listen over.
const depthEstimateWarning = computed(() => (
  meta.value?.depthSource === 'dem-estimat' ? 'Dybde: estimat — ikke for navigasjon' : ''
))

const scaleBar = computed(() => {
  const { w, h } = wrapperSize.value
  return beregnMaalestokk({
    w, h, widthM: meta.value?.widthM, heightM: meta.value?.heightM, scale: scale.value,
    punktSkala: punktSkala.value,
  })
})

// Tema-applisering: setter CSS-variabler pr ISOM-kode + label på den FELLES
// transform-wrapperen (mapInnerRef) som omslutter både midt-kartet og periferi-
// ringen. CSS custom properties arves ned, så `var(--iso-*-fill)` i BÅDE midt-
// SVG-en og hver lite-flis-SVG resolver mot disse — uten dette rekolorerte bare

// GPS-status og de tre avvisbare meldingene — flyttet til useGpsTips.js.
const {
  gpsDebugLine, copyState, copyGpsCoords,
  showGpsTip, showLowAccuracyBanner, showOutsideMapBanner,
  dismissGpsTip, dismissLowAccuracy, dismissOutsideMap,
} = useGpsTips({ userPos, gpsNow })

// Egen efemer wake-lock som holder skjermen våken mens et nærhetsvarsel er
// aktivt (uten idle-slipp), uavhengig av brukerens generelle «hold skjerm
// våken»-setting. GPS-loopen som oppdager ankomst kjører i siden, så skjermen
// må være våken for at varselet skal kunne fyre.

// Lås dokument-scroll mens kartet er åpent. Roten er h-[100dvh]
// overflow-hidden, men på mobil kan body likevel få en scroll-offset:
// når nettleserens adresselinje kollapser/utvides endrer 100dvh seg, og en
// residual body-scroll skyver hele kart-containeren (toppbar + kompass) opp
// og ut av synsfeltet. router.scrollBehavior nullstiller kun ved navigasjon,
// ikke under interaksjon inne i viewet (f.eks. ved long-press), så vi låser
// body-scroll eksplisitt her og frigjør den igjen ved unmount.
let prevHtmlOverflow = ''
let prevBodyOverflow = ''
function lockBodyScroll() {
  const html = document.documentElement
  prevHtmlOverflow = html.style.overflow
  prevBodyOverflow = document.body.style.overflow
  html.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
  // Nullstill enhver residual offset så toppbaren garantert er synlig.
  window.scrollTo(0, 0)
}
function unlockBodyScroll() {
  document.documentElement.style.overflow = prevHtmlOverflow
  document.body.style.overflow = prevBodyOverflow
}

onMounted(() => {
  // MapView rakk å montere → gjenopptaket til dette kartet lyktes (ikke blank).
  // Fjern boot-loop-vernets flagg (satt i router.js) så et neste normalt
  // gjenopptak ikke feilaktig hoppes over.
  try { localStorage.removeItem('lende-boot-pending') } catch { /* noop */ }
  hasTouch.value = typeof window !== 'undefined' &&
    ('ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0)
  if (typeof window !== 'undefined' && window.matchMedia) {
    desktopMq = window.matchMedia('(min-width: 768px)')
    updateIsDesktop()
    desktopMq.addEventListener('change', updateIsDesktop)
  }
  lockBodyScroll()
  measureWrapper()
  // iOS Safari fyrer ikke alltid `resize` når layouten settler etter mount eller
  // når toolbaren skjuler/viser seg. En ResizeObserver fanger den ekte
  // wrapper-størrelsen pålitelig, så scale-baren (wrapperSize) og GPS-prikken
  // re-skaleres mot riktig viewport i stedet for en frosset for-tidlig måling.
  if (typeof ResizeObserver !== 'undefined' && wrapperRef.value) {
    wrapperResizeObs = new ResizeObserver(() => { measureWrapper(); updateUserDot() })
    wrapperResizeObs.observe(wrapperRef.value)
  }
  window.addEventListener('resize', measureWrapper)
  loadMap()
})
onUnmounted(() => {
  unlockBodyScroll()
  // GPS-tikkeren ryddes av useGpsSpor selv.
  stopPanSettle()
  tabResizeObs?.disconnect()
  wrapperResizeObs?.disconnect()
  componentAlive = false
  desktopMq?.removeEventListener('change', updateIsDesktop)
  if (skeletonTimer) clearTimeout(skeletonTimer)
  if (loadPillTimer) clearTimeout(loadPillTimer)
  teardownMapExtend()
  teardownGhostTiles()
  if (viewSaveTimer) clearTimeout(viewSaveTimer)
})
</script>

<template>
  <!-- `overflow-clip` OG IKKE `overflow-hidden` (v6.5.68): begge klipper likt,
       men `hidden` lager en RULLEBOKS som bare mangler rullefelt — og da holder
       det at nettleseren gir fokus til noe utenfor kanten, så rulles HELE
       kart-chromet opp og skuffens fane-rad havner over skjermtoppen. Målt i
       liggende (900 × 430) med skuffen åpen: `.kart-ui` sto med
       `scrollTop = 112`. `clip` lager ingen rulleboks, så tallet kan ikke bli
       annet enn 0. -->
  <!-- `--ui-skala` mater overlay-slottene i style.css, men den settes på
       ROT-ELEMENTET av useUiTextScale og ikke her: et `var()` inne i en custom
       property substitueres der PROPERTYEN er deklarert, altså i `:root`. Se
       kommentaren i useUiTextScale.js. -->
  <div class="kart-ui relative w-full h-[100dvh] overflow-clip"
       :class="isDark ? 'bg-surface' : 'bg-stone-100'"
       :style="{ '--dokk-fri': dokkFri }">

    <!-- TOPPRADA ER TILBAKE (v7.2.0). Den ble fjernet i v7.1.0 for å gi kartet
         stripa den tok, og alt den bar — hamburgeren, kartnavnet, søket og
         innstillingene — flyttet inn i snarvei-raden. Felttesten svarte at
         summen ble verre: raden ble fire linjer svart boks midt over kartet,
         altså mer dekket flate enn den ene stripa som ble spart, og navnet lå
         gjemt bak et nedtrekk man måtte åpne for å se hvilket kart man sto i.
         Rada er nøyaktig den fra v6.6.5 — hamburger, navn, søk, oppsett.

         TANNHJULET ER UTE (v7.6.0). Innstillingene er en snarvei igjen, sist i
         raden og under navnet «Valg» — se lib/snarveier.js. Det som står igjen
         her er de to FASTE ikonene: hamburgeren og søket. De er de eneste to
         kontrollene i turkartet som verken er en funksjon eller en innstilling,
         og de trenger ingen etikett — men de SKALERER med tekststørrelsen, for
         et ikon leses som tekst. Kartnavnet er tekst og gjør det samme.

         KARTNAVNET STÅR IKKE HER LENGER (v9.0.2). Det bor øverst i
         søkepanelet, med rediger-knappen ved siden av: navnet er noe man slår
         opp, ikke noe man leser mens man går, og pilla lå midt over den delen
         av kartet man oftest ser MOT. Kompassnåla sto i plassen det ga fra seg
         (v9.0.2–v9.0.9), men er tilbake nede til høyre på linje med linjalen. -->
    <div data-topprad
         class="absolute top-0 left-0 right-0 z-30 flex items-center justify-between gap-2 px-3 pb-3
                pointer-events-none transition-[right] duration-200"
         :style="{ right: panelOffsetPx + 'px',
                   paddingTop: 'max(env(safe-area-inset-top, 0px), 0.75rem)' }">
      <div class="shrink-0 flex items-center gap-2 pointer-events-auto">
        <AppMenuButton variant="float" :kart-mork="uiMork" :skjult="renFlate || arkDekkerTopp" />
      </div>

      <div class="shrink-0 flex items-center gap-2 pointer-events-auto">
        <button @click="openSearch" aria-label="Søk i kart" data-sok-knapp
                :style="[{ zoom: overleggSkala }, kartFlateStil]"
                class="rounded-full w-11 h-11 flex items-center justify-center
                       active:scale-95 transition-[opacity,transform] duration-200"
                :class="renFlate ? 'kart-chrome--skjult-opp' : ''" :inert="renFlate || undefined">
          <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"/>
            <line x1="20" y1="20" x2="16.65" y2="16.65"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- KNOTT-HINTET («Strek 1,20×») står under topprada og ikke i dokka: strek og
         relieff stilles også fra Stil-fana, og da er dokka bak arket. Pekerdød. -->
    <Transition name="snarvei-fade">
      <div v-if="knobHint" role="status" aria-live="polite"
           class="absolute left-0 top-[var(--ovl-top)] z-30 px-3 flex justify-center pointer-events-none"
           :style="snarveiRadStyle">
        <div class="px-3 py-1.5 rounded-full text-[12px] font-medium leading-tight whitespace-nowrap"
             :style="[{ zoom: overleggSkala }, kartFlateStil]">
          {{ knobHint }}
        </div>
      </div>
    </Transition>

    <!-- DOKKA (v9.0.0): snarveiene står i BUNNEN av kartet, under tommelen, og
         arkene de åpner kommer opp fra samme kant. Skuffa åpnes OPPOVER.
         Den vises bare når kartet er i ro: en modus, søket, et bygg eller et
         åpent bunn-ark tar plassen — se `dokkSynlig`. Åpen løftes den over
         kompasset og linjalen, som ellers står rett over den.
         `mork` er ARKETS valør og ikke UI-temaet (lib/kartFlate.js). -->
    <div v-if="dokkSynlig" data-dokk
         class="absolute left-0 bottom-[var(--dokk-bunn)] flex justify-center
                pointer-events-none transition-[right,opacity,transform] duration-200"
         :class="[snarveiApen ? 'z-50' : 'z-20', renFlate ? 'kart-chrome--skjult-ned' : '']"
         :style="snarveiRadStyle" :inert="renFlate || undefined">
      <div class="flex flex-col items-center gap-1 w-full">
        <SnarveiRad ref="snarveiRadRef"
                    :snarveier="synligeSnarveier"
                    :ui-text-scale="overleggSkala"
                    :mork="uiMork" :kart-mork="isDark"
                    :strek-trinn="strokeStepIndex" :strek-trinn-antall="STROKE_STEPS.length"
                    :strek-skala="strokeScale"
                    :relief-trinn="snarveiReliefTrinn"
                    :relief-trinn-antall="RELIEF_STEPS.length"
                    :relief-prosent="snarveiReliefProsent"
                    @set-strek-trinn="strokeStepIndex = $event"
                    @set-relief-trinn="settSnarveiRelieff"
                    @apne-kartstil="apneKartstilSeksjon"
                    @velg="onSnarvei" @flytt="onSnarveiFlytt"
                    @tilbakestill="settSnarveiRekkefolge([...STANDARD_REKKEFOLGE])"
                    @apen="snarveiApen = $event"
                    @hoyde="dokkHoyde = $event" @bredde="dokkBredde = $event" />
      </div>
    </div>

    <!-- «Ren kartflate» sier hvordan man kommer tilbake de tre første gangene.
         Pekerdød: den svarer, den er ikke en knapp. -->
    <Transition name="snarvei-fade">
      <div v-if="renHint" role="status" aria-live="polite" data-ren-hint
           class="absolute left-0 top-[calc(var(--safe-top)+0.75rem)] z-30 px-3 flex justify-center
                  pointer-events-none"
           :style="snarveiRadStyle">
        <div class="px-3.5 py-2 rounded-full text-[12px] font-medium leading-tight"
             :style="[{ zoom: overleggSkala }, kartFlateStil]">
          Trykk på kartet for å hente knappene tilbake
        </div>
      </div>
    </Transition>

    <!-- Søke-overlay — trekt ut til MapSearchOverlay (v1.0.6). Logikk
         (indeksering, sentrering, bygg nytt kart, highlight) blir her. -->
    <MapSearchOverlay
      :open="searchOpen"
      v-model:query="searchQuery"
      v-model:active-index="searchActiveIndex"
      :results="searchResults"
      :global-results="globalResults"
      :global-searching="globalSearching"
      :ui-text-scale="uiTextScale"
      :kart-navn="mapTitle"
      :kan-gi-navn="canRenameMap"
      :tips="sokTips"
      :alle-tips="sokTipsAlle"
      @gi-navn="closeSearch(); openRename()"
      @keydown="onSearchKeydown"
      @close="closeSearch"
      @select="selectSearchResult"
      @select-global="onSelectGlobalPlace" />

    <!-- Kompass-FAB-en er fjernet (v1.0.77) — nåla bor nå som ikon på
         «Sentrer»-knappen i FAB-stacken (som uansett nullstiller rotasjonen).
         Containeren består for desktop-sliderne + kompass-feilmelding. -->
    <!-- SØYLA BÆRER SIN EGEN HØYDE (v6.5.68). På en liggende telefon (430 px
         høy, men bred nok til at appen regner seg som desktop) er zoom-skyven,
         retningsrosa, posisjonen og tekststørrelsen til sammen høyere enn det
         som er igjen under topprada — og uten et tak rant søyla ut under
         skjermkanten, der de nederste knappene ikke kunne nås i det hele tatt.
         Taket gjør resten rullbar i søyla selv i stedet for å flytte kartet. -->
    <div class="absolute top-[var(--ovl-nav)] z-20 pointer-events-auto select-none flex flex-col items-end
                transition-[right,opacity] duration-200
                max-h-[calc(100dvh-var(--ovl-nav)-0.75rem)] overflow-y-auto overflow-x-clip
                overscroll-contain nav-soyle"
         :class="renFlate ? 'kart-chrome--skjult' : ''" :inert="renFlate || undefined"
         :style="navRightStyle">
      <!-- Kompassfeilen er en BESKJED, ikke en tilstand (v9.0.0): kartet virker
           uten kompass, så den sier fra og går bort igjen. -->
      <Transition name="snarvei-fade">
        <div v-if="kompassFeilSynlig" role="status" data-kompass-feil
             class="mb-2 max-w-[11rem] text-right text-[12px] leading-tight font-medium
                    px-3 py-2 rounded-xl"
             :style="[{ zoom: overleggSkala }, kartFlateStil]">
          {{ compass.error }}
        </div>
      </Transition>
      <!-- NAVIGASJONSSØYLA (kun desktop/uten touch — berøring har pinch og
           to-finger-rotasjon). ÉN pille med zoom og retning, ikke tre skyver
           ved siden av hverandre: uten scrollhjul er zoom det man trenger
           oftest, og en retning er en SKIVE og ikke en strek. Nåla peker mot
           nord, som på «Sentrer»-knappen. Dobbeltklikk i rosa = nord opp. -->
      <div v-if="!hasTouch"
           class="flex flex-col items-center gap-1.5 px-1.5 py-2.5 rounded-2xl select-none"
           :style="kartFlateStil">
        <ZoomSkyv :broek="zoomBroekNaa" :avlest="zoomAvlest" merkelapp="Zoom kartet"
                  @broek="settZoom"/>
        <div class="w-8 h-px bg-current opacity-15"></div>
        <RetningsRose modus="kart" :azimut="rotationSliderDeg"
                      @retning="rotateTo($event.azimut + nordRotasjon)" @nord="rotateTo(nordRotasjon, { animer: true })"/>
        <span class="text-[10px] opacity-70 tabular-nums leading-none">{{ rotationSliderDeg }}°</span>
      </div>

      <!-- POSISJON OG «NORD OPP» STÅR IKKE HER (v6.6.1). De sto som to runde
           skiver rett på arket fra v6.5.68 — riktig tanke, feil sted: de lå
           midt i kartflata man leser. Posisjonen er nå en vanlig snarvei i
           raden (v7.3.0), og kompasset bor i linjal-boksen nede til venstre. -->

      <!-- TEKSTSTØRRELSEN er ikke navigasjon, og den settes én gang og ikke
           hele tida — derfor ligger den bak en knapp og ikke som en tredje
           skyv på skjermen. −100…100 med midtstilt = normal (100 %); skala
           0.5×…2.0× på alle kart-etiketter. Dobbeltklikk = normal. -->
      <div v-if="!hasTouch" class="mt-2 flex items-center gap-2 justify-end">
        <div v-if="labelScaleOpen"
             class="flex items-center gap-2 px-3 py-1.5 rounded-full" :style="kartFlateStil">
          <input type="range" :min="LABEL_SCALE_MIN" :max="LABEL_SCALE_MAX" step="1"
                 v-model.number="labelScaleSlider" @dblclick="labelScaleSlider = 0"
                 aria-label="Tekststørrelse på kart-etiketter (dobbeltklikk = normal)"
                 class="w-24 accent-sky-400 cursor-pointer" />
          <span class="text-[10px] opacity-80 tabular-nums w-9 text-right">{{ labelScalePct }}%</span>
        </div>
        <button type="button" @click="labelScaleOpen = !labelScaleOpen"
                :aria-expanded="labelScaleOpen"
                aria-label="Tekststørrelse på kart-etiketter"
                class="w-9 h-9 grid place-items-center rounded-full" :style="kartFlateStil">
          <svg viewBox="0 0 28 24" class="w-4 h-3.5" fill="currentColor">
            <text x="0" y="20" font-size="12" font-weight="800" font-family="ui-sans-serif, sans-serif">A</text>
            <text x="11" y="20" font-size="20" font-weight="800" font-family="ui-sans-serif, sans-serif">A</text>
          </svg>
        </button>
      </div>
    </div>

    <!-- LENDE-FAB-EN ER BORTE HERFRA (v7.8.17). Den var appens siste runde
         knapp i turkartet: ETT trykk = spør Lende, nede til høyre siden
         v7.2.0. Chatten er nå radens siste snarvei (lib/snarveier.js), og da
         er knappen en andre inngang til det samme — den samme dobbeltboligen
         som strek og relieff hadde i v7.4.0. Porten er uendret: uten
         invitasjonstoken finnes snarveien ikke, som knappen ikke gjorde.
         Hjørnet den etterlot er kompassnålas nå — se lenger ned.
         Innholdssidene beholder sin FAB (LendeChatFab). -->

    <!-- Kart-flate. Unified transform (translate ∘ rotate ∘ scale) på ett
         enkelt indre div. Lar finger-pivot styre rotasjons-/zoom-senter
         (v8.9.2). -->
    <div ref="wrapperRef" class="absolute inset-0 touch-none select-none transition-[right] duration-200"
         @pointerdown.capture="nullstillSideZoom()"
         :class="annot.isAnnotateMode.value ? 'cursor-crosshair' : ''"
         :style="{ right: panelOffsetPx + 'px' }"
         tabindex="0" role="application"
         aria-label="Kartflate. Piltaster panorerer, pluss og minus zoomer, H skjuler og viser knappene."
         @keydown="onKartKeydown"
         @pointerdown="onMapPointerDownLongPress"
         @pointermove="onPointerMoveLongPress"
         @pointerup="onPointerUpLongPress"
         @pointercancel="onPointerUpLongPress"
         @contextmenu="onMapContextMenuEvent">
      <div v-if="nyFlate" :ref="settKartlag" data-map-inner data-kartflate="ny"
           class="kartflate-lag absolute inset-0" @click="onMapClick"></div>
      <div v-else ref="mapInnerRef" data-map-inner class="w-full h-full relative" :style="mapTransformStyle">
        <div ref="svgHostRef" class="w-full h-full" @click="onMapClick"></div>
      </div>
      <!-- Long-press-sikte: HTML-overlay UTENFOR pinch-transformen (søsken av det
           transformerte mapInnerRef), så størrelsen er en LITERAL CSS-piksel-
           verdi som ikke kan skaleres/blåses opp av zoom. Posisjoneres via
           positionContextPin (svgToClient). 34px boks, sentrert på punktet. -->
      <div v-show="contextMenuOpen && contextMenuPoint"
           ref="contextPinElRef"
           class="absolute top-0 left-0 pointer-events-none z-[6]"
           style="width:34px;height:34px;margin-left:-17px;margin-top:-17px;">
        <svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">
          <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round">
            <path d="M17 3.5 V30.5 M3.5 17 H30.5"/>
            <circle cx="17" cy="17" r="6.6"/>
          </g>
          <g fill="none" stroke="#e11d48" stroke-width="2.4" stroke-linecap="round">
            <path d="M17 3.5 V30.5 M3.5 17 H30.5"/>
            <circle cx="17" cy="17" r="6.6"/>
          </g>
        </svg>
      </div>

      <!-- Innsjø-volumet: én knapp i hver innsjø med bakte dybdekurver,
           rett under navnet. Samme overlay-mønster som 3D-pinene under. -->
      <button v-for="(p, i) in innsjoPinner" :key="p.nr"
              :ref="(el) => settInnsjoPinEl(el, i)"
              @click="openInnsjo3d({ vatnlnr: p.nr, navn: p.navn, maks: p.maks })"
              :aria-label="`Vis ${p.navn ?? 'innsjøen'} med dybde i 3D`"
              data-innsjo-pin
              class="absolute top-0 left-0 z-[7] pointer-events-auto flex items-center gap-1
                     rounded-full bg-sky-900/90 text-white text-[11px] font-bold
                     pl-2 pr-2.5 py-1 shadow-lg border border-white/25 active:scale-90
                     transition-transform"
              style="visibility:hidden;margin-left:-30px;margin-top:22px;">
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
             stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 8c3-2 6 2 9 0s6-2 9 0"/>
          <path d="M5 13l7 7 7-7"/>
          <path d="M12 9v11"/>
        </svg>
        Dybde
      </button>

      <!-- Kanthåndtak: 8 vinkler rett utenfor ARKETS kant som henter nye
           kartfliser. Ligger UTENFOR pinch-transformen (søsken av mapInnerRef)
           så strek og pille holder ekte skjermstørrelse, mens ankeret følger
           arket når det vokser, panoreres eller roteres.
           `is-dark` er KARTETS tema og ikke app-chromets: streken skal være
           sort på et papirkart og hvit på et nattkart, og turkart-temaet er
           lyst også når appen ellers står mørk (v5.25.6). -->
      <MapEdgeHandles v-if="extendZonesVisible && !snarveiApen && !renFlate"
                      :handles="edgeHandles"
                      :is-dark="isDark"
                      :hovered="hoveredDir"
                      @preview="previewExtend"
                      @clear="clearExtendPreview"
                      @commit="extendMap" />
    </div>

    <!-- Stifinner: fast midt-kikkertsikte mens startpunkt velges. Brukeren
         panorerer kartet til siktet står på ønsket start, så «Bekreft». Ligger
         over kartet (pointer-events none) sentrert i kart-flaten (samme right-
         offset som wrapperen så det treffer visibleCenterSvg). -->
    <div v-if="['pickingStart', 'pickingVia', 'pickingDest', 'pickingOrigin'].includes(sti.mode.value)"
         class="absolute inset-0 z-20 pointer-events-none flex items-center justify-center"
         :style="{ right: panelOffsetPx + 'px' }">
      <svg viewBox="0 0 80 80" class="w-20 h-20 drop-shadow"
           fill="none" :stroke="stiPickColor" stroke-width="2.5">
        <circle cx="40" cy="40" r="22" stroke="rgba(255,255,255,0.9)" stroke-width="5"/>
        <circle cx="40" cy="40" r="22"/>
        <circle cx="40" cy="40" r="2.5" :fill="stiPickColor" stroke="none"/>
        <line x1="40" y1="6" x2="40" y2="22" stroke="rgba(255,255,255,0.9)" stroke-width="5"/>
        <line x1="40" y1="6" x2="40" y2="22"/>
        <line x1="40" y1="58" x2="40" y2="74" stroke="rgba(255,255,255,0.9)" stroke-width="5"/>
        <line x1="40" y1="58" x2="40" y2="74"/>
        <line x1="6" y1="40" x2="22" y2="40" stroke="rgba(255,255,255,0.9)" stroke-width="5"/>
        <line x1="6" y1="40" x2="22" y2="40"/>
        <line x1="58" y1="40" x2="74" y2="40" stroke="rgba(255,255,255,0.9)" stroke-width="5"/>
        <line x1="58" y1="40" x2="74" y2="40"/>
      </svg>
    </div>
    <!-- «Bekreft»-knapp (mål-, start-, origo- eller via-plukk). -->
    <div v-if="['pickingStart', 'pickingVia', 'pickingDest', 'pickingOrigin'].includes(sti.mode.value)"
         class="absolute left-1/2 -translate-x-1/2 z-30 transition-[left] duration-200"
         :style="[mapCenterStyle, { bottom: 'calc(env(safe-area-inset-bottom, 0px) + 5rem)' }]">
      <button @click="sti.mode.value === 'pickingVia' ? onConfirmVia()
                      : sti.mode.value === 'pickingDest' ? onConfirmDest()
                      : sti.mode.value === 'pickingOrigin' ? onConfirmLoopOrigin()
                      : onConfirmStart()"
              class="px-5 py-3 rounded-full text-[14px] font-semibold
                     shadow-lg active:scale-95 flex items-center gap-2"
              :class="sti.mode.value === 'pickingVia' ? 'bg-orange-700 text-white' : 'bg-aksent-500 text-on-aksent'">
        <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor"
             stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 6 L9 17 L4 12"/>
        </svg>
        {{ sti.mode.value === 'pickingVia'
            ? (sti.isLoop.value ? 'Bekreft vendepunkt' : 'Bekreft via-punkt')
            : sti.mode.value === 'pickingDest' ? 'Bekreft mål'
            : 'Bekreft startpunkt' }}
      </button>
    </div>

    <!-- Modus-chips/-bannere (auto-kart-toast, detalj-chip, highlight-chip,
         annoterings-indikator, måle-readout, stifinner- og nærhetsvarsel-
         alert) — trekt ut til MapModeChips (v1.0.8). -->
    <MapModeChips
      :auto-map-toast="autoMapToast"
      :ui-text-scale="overleggSkala"
      :search-open="searchOpen"
      :map-center-style="mapCenterStyle"
      :band-style="snarveiRadStyle"
      :filling-in-details="fillingInDetails"
      :highlighted-feature="highlightedFeature"
      :annot="annot"
      :measure-mode="measureMode"
      :measure-closed="measureClosed"
      :measure-stats="measureStats"
      :sti="sti"
      :share-state="shareState"
      :sti-elevation-diff-m="stiElevationDiffM"
      :sti-route-climbs="stiRouteClimbs"
      :sti-selected-climb="stiSelectedClimb"
      :sti-progress="stiProgress"
      :gps-watching="userPos.isWatching"
      :proximity="proximity"
      @clear-highlight="clearHighlight"
      @stop-measure="stopMeasure"
      @select-route="onSelectRoute"
      @remove-via="onRemoveVia"
      @begin-add-via="onBeginAddVia"
      @cancel-stifinner="onCancelStifinner"
      @follow-route="onFollowRoute"
      @stop-following="onStopFollowing"
      @share-round-trip="onShareRoundTrip"
      @start-gps="startPositioning"
      @open3d="openTour3d"
      :chat-aktiv="lendeChatEnabled"
      :kan-lagre-sti="lagredeStier.kanLagre() && !!valgtRute"
      :sti-lagret="stiErLagret"
      :fulgt-sti-navn="lagredeStier.fulgt.value?.navn ?? null"
      @lagre-sti="onLagreSti"
      @chat="openChat" />

    <HandlingsToast :toast="lagredeStier.toast.value" :ui-text-scale="overleggSkala"
                    :stil-band="snarveiRadStyle" :topp="sporingOpen || lagretOpen"
                    @lukk="lagredeStier.lukkToast()" />

    <!-- Status/feil-overlays: lasting, last-feil, posisjons-status,
         detalj-feil og lav GPS-nøyaktighet. Trekt ut til MapStatusOverlays
         (v1.0.7). Tre uavhengige v-if/v-else-if-kjeder inne i komponenten. -->
    <MapStatusOverlays
      :loading="loading"
      :has-meta="!!meta"
      :skeleton-visible="skeletonVisible"
      :is-dark="isDark"
      :load-pill-visible="loadPillVisible"
      :load-error="loadError"
      :position-error="userPos.error"
      :kart-slettet="kartSlettet"
      @apne-mine-kart="openMenuSheet('kart')"
      @apne-nytt-kart="openMenuSheet('nytt')"
      :band-style="snarveiRadStyle"
      :show-outside-map="showOutsideMapBanner"
      :details-failed="detailsFailed"
      :map-is-partial="!buildingOnTheFly && !fillingInDetails && mapIsPartial"
      :mosaic-gap-count="(buildingOnTheFly || fillingInDetails) ? 0 : mosaicGapCount"
      :is-offline="isOffline"
      :show-low-accuracy="showLowAccuracyBanner"
      :accuracy-m="userPos.accuracyM ?? 0"
      :ui-text-scale="overleggSkala"
      :fredet-truncated="showFredetToast"
      :fredet-count="fredetCount ?? 0"
      :fredet-shown="fredetShown ?? 0"
      @retry-load="loadMap"
      @dismiss-outside="dismissOutsideMap"
      @dismiss-details="detailsFailed = false"
      @retry-details="retryMapDetails"
      @complete-partial="retryMapDetails"
      @repair-mosaic="repairMosaicGaps"
      :firkant-antall="firkantAntall"
      :firkant-nokkel="firkantNokkel"
      @square-mosaic="gjorArketFirkantet"
      @dismiss-low-accuracy="dismissLowAccuracy"
      @retry-gps="onRetryGps"
      @bygg-her="byggNyttTurkartHer" />

    <!-- Linjal + OSM-kreditt — trekt ut til MapScaleAttribution (v1.0.8).
         Målestokk/ekvidistanse (v2.4.20) og ISOM/DEM/dybde-provenens (v2.4.26)
         står i punkt-skuffen, ikke her. -->
    <!-- BUNNEN OG SYNLIGHETEN ER FAB-ENS (v7.7.6): samme `bunnFloat`, samme
         `bunnSkjult`. Boksen hadde en fast bunn og ble liggende halvt bak et
         minimert ark mens FAB-en lå over det. -->
    <MapScaleAttribution
      :visible="!loading && !bunnSkjult"
      :bottom="bunnFloat.bottomStyle.value"
      :scale-bar="scaleBar"
      :mork="isDark"
      :ui-text-scale="overleggSkala" />

    <!-- KOMPASSNÅLA DELER BUNNLINJE MED LINJALEN (v9.0.10), nede til høyre:
         samme `bunnFloat`, samme `bunnSkjult` — den hviler over dokka og er
         borte mens dokka er åpen eller et ark er slått opp. Ren kartflate
         lar den stå når arket ikke står mot nord: da er den det eneste som
         sier hvor nord er. -->
    <KompassKnapp
      :visible="hasTouch && !loading && !bunnSkjult && !(renFlate && rotationSliderDeg === 0)"
      :azimut="rotationSliderDeg"
      :mork="uiMork"
      :ui-text-scale="overleggSkala"
      :bottom="bunnFloat.bottomStyle.value"
      :right-style="floatRightStyle"
      :zoom-ut="kompassZoomUt"
      @nord="onResetAndRefreshGps($event)" />

    <!-- Kontrollpanel (drawer). Desktop (≥768px): høyrestilt fullhøyde side-
         panel (som illustrasjons-sporet). Mobil: dragbart bunn-ark. -->
    <Transition :name="isDesktop ? 'drawer-side' : 'drawer'">
      <div v-if="showControls" ref="drawerRef"
           role="dialog" aria-label="Valg" @keydown.esc="onSkuffKey"
           :class="['absolute z-30 backdrop-blur-md bg-surface/92 flex flex-col shadow-2xl',
                    isDesktop
                      ? 'top-0 right-0 bottom-0 border-l border-ink/10'
                      : 'drawer-shell inset-x-0 bottom-0 border-t border-ink/10 rounded-t-2xl']"
           :style="isDesktop
                     ? { width: panel.width.value + 'px', transition: panel.isResizing.value ? 'none' : undefined }
                     : drawer.drawerHeightStyle.value">
        <!-- Desktop: dra-bar venstrekant for å justere panelbredden (360px–50vw). -->
        <div v-if="isDesktop" role="separator" tabindex="0"
             aria-label="Bredde på panelet" aria-orientation="vertical"
             class="absolute left-0 top-0 bottom-0 w-1.5 -ml-0.5 z-10 cursor-col-resize group"
             @keydown.left.prevent="panel.nudge(-24)"
             @keydown.right.prevent="panel.nudge(24)"
             @pointerdown="panel.onResizeStart($event)">
          <div class="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-ink/10
                      group-hover:bg-sky-400/60 transition-colors"
               :class="panel.isResizing.value ? 'bg-sky-400/80' : ''"></div>
        </div>
        <div class="shrink-0 select-none"
             :class="isDesktop ? '' : 'touch-none cursor-grab active:cursor-grabbing'"
             @pointerdown="isDesktop || drawer.onPointerDown($event)"
             @pointermove="isDesktop || drawer.onPointerMove($event)"
             @pointerup="isDesktop || drawer.onPointerUp($event)"
             @pointercancel="isDesktop || drawer.onPointerUp($event)">
          <!-- Håndtaket er en EKTE knapp (v6.5.48). Det var en `div` med
               peker-lyttere, altså en kontroll som bare fantes for fingeren:
               ingen tab-stopp, ingen navn, og høyden på skuffa var utilgjengelig
               fra tastatur. Ett trykk minimerer/utvider (SC 2.5.7 — draget er
               ikke lenger eneste vei), pil opp/ned flytter ett hakk i snap-rekka.
               Ingen `pointerdown.stop`: draget hører fortsatt til hele stripa, og
               det er nettopp her man tar tak. -->
          <button v-if="!isDesktop && !drawer.enTilstand.value" type="button"
                  class="w-full py-3 flex justify-center"
                  :aria-label="drawer.isMinimized.value ? 'Utvid Valg' : 'Minimer Valg'"
                  :aria-expanded="!drawer.isMinimized.value"
                  @click="drawer.setMinimized(!drawer.isMinimized.value)"
                  @keydown.up.prevent="drawer.stegSnap(-1)"
                  @keydown.down.prevent="drawer.stegSnap(1)">
            <span class="w-12 h-1.5 rounded-full bg-ink/40"
                  :style="{ opacity: drawer.handleOpacity.value }"></span>
          </button>
          <div data-skuff-topp class="px-4 pb-2 flex items-center justify-between"
               :class="isDesktop ? 'pt-3' : ''">
            <!-- Tittelen ZOOMES med resten av innholdet (v6.6.0): fram til nå
                 sto den fast mens kroppen vokste, og A-knappen gjorde dermed noe
                 annet her enn i punkt-arket. Den er zoomet FOR SEG og ikke
                 raden — en zoomet rad skalerer polstringen og dytter X-en ut av
                 skjermen (v6.3.12). -->
            <div class="text-ink text-sm font-semibold min-w-0 truncate"
                 :style="{ zoom: uiTextScale }">Valg</div>
            <div class="flex items-center gap-1 shrink-0">
              <!-- Tekststørrelse og lukk beholder sine 32 px: de er veien
                   TILBAKE fra et valg som nettopp gjorde alt større. -->
              <TekstStorrelseKnapp />
              <button @pointerdown.stop @click.stop="closeDrawer"
                      aria-label="Lukk Valg"
                      class="w-8 h-8 -mr-1 rounded-full flex items-center justify-center
                             text-ink-2 active:bg-ink/10">
                <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor"
                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Tab-bar — understreket aktiv fane (samme stil som illustrasjons-
             sporet). Horisontal scroll når labels ikke får plass. Pil
             venstre/høyre (v9.3.6) er alltid synlig som hint om flere faner,
             og disables i hver ende. Skjult når skuffen er minimert (v11.0.61)
             så minimert-peeken viser kun håndtak + tittel. -->
        <div v-show="!drawer.isMinimized.value"
             class="shrink-0 mx-4 mb-2 flex items-stretch border-b border-ink/10"
             :style="{ zoom: uiTextScale }">
          <!-- Pil venstre -->
          <button type="button" @click="scrollTabs(-1)"
                  :disabled="!canScrollTabsLeft"
                  aria-label="Vis faner til venstre"
                  class="shrink-0 px-1 flex items-center transition-colors"
                  :class="canScrollTabsLeft
                          ? 'text-ink-2 active:scale-90 cursor-pointer'
                          : 'text-ink-4 cursor-default'">
            <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
                 stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>

          <!-- Ekte tablist (v6.5.48): ni knapper i en rullbar rad ble annonsert
               som ni uavhengige knapper. Roving tabindex + piltaster er
               APG-mønsteret; TAB hopper videre til innholdet i stedet for å gå
               gjennom alle ni. -->
          <div ref="tabScroller" @scroll="updateTabScroll"
               role="tablist" aria-label="Kartinnstillinger" @keydown="onDrawerTabKeydown"
               class="flex-1 flex overflow-x-auto map-tabs"
               style="scrollbar-width: none;">
            <button v-for="tab in visibleTabs" :key="tab.key"
                    :id="`drawer-fane-${tab.key}`" role="tab"
                    :aria-selected="activeTab === tab.key"
                    :aria-controls="`drawer-panel-${tab.key}`"
                    :tabindex="activeTab === tab.key ? 0 : -1"
                    @click="activeTab = tab.key"
                    class="px-3 py-2.5 text-[10px] uppercase tracking-wider whitespace-nowrap shrink-0
                           transition-colors"
                    :class="activeTab === tab.key
                            ? 'text-ink border-b-2 border-slate-200'
                            : 'text-ink-4'">
              {{ tab.label }}
            </button>
          </div>

          <!-- Pil høyre -->
          <button type="button" @click="scrollTabs(1)"
                  :disabled="!canScrollTabsRight"
                  aria-label="Vis faner til høyre"
                  class="shrink-0 px-1 flex items-center transition-colors"
                  :class="canScrollTabsRight
                          ? 'text-ink-2 active:scale-90 cursor-pointer'
                          : 'text-ink-4 cursor-default'">
            <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
                 stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>

        <!-- `relative` er ikke pynt: `apneKartstilSeksjon` ruller hit med
             `offsetTop`, og det tallet måles mot nærmeste POSISJONERTE forelder.
             Uten den ville tannhjulene rullet til et vilkårlig sted. -->
        <div v-show="!drawer.isMinimized.value" ref="drawerBodyRef"
             class="relative flex-1 overflow-y-auto px-4 pb-6" :style="{ zoom: uiTextScale }">
          <!-- ── Tab: Lag ─────────────────────────────────────────── -->
          <!-- Fane-innholdet er skilt ut i egne komponenter (v1.0.8):
               src/components/drawer/. v-show (ikke v-if) beholder DOM-en
               levende ved fanebytte, som før. -->
          <DrawerStyleTab v-show="activeTab === 'kartstil'"
            id="drawer-panel-kartstil" role="tabpanel" aria-labelledby="drawer-fane-kartstil"
            :aktiv-stil="aktivStil" :velg-stil="bruksKartStil"
            :aktiv-sti-palett="aktivStiPalett" :velg-sti-palett="velgStiPalett"
            :trail-swatches="trailColorSwatches"
            :set-trail-color="(role, v) => trailColors.setColor(role, v)"
            :land-font="landFont" :water-font="waterFont"
            v-model:font-pair-id="fontPairId"
            :themes="THEMES" :current-theme="currentTheme" :on-theme-tap="onThemeTap"
            :strek-trinn="strokeStepIndex" :strek-trinn-antall="STROKE_STEPS.length"
            :strek-skala="strokeScale" :stroke-effective="strokeEffective"
            :relief-trinn="snarveiReliefTrinn" :relief-trinn-antall="RELIEF_STEPS.length"
            :relief-prosent="snarveiReliefProsent"
            :relief-auto-av="reliefAutoOff"
            v-model:relief-mode="reliefMode"
            @set-strek-trinn="strokeStepIndex = $event"
            @set-stroke-group="(id, v) => strokeTuning.setGroup(id, v)"
            @strek-standard="strokePanelSaveDefault" @strek-nullstill="strokePanelReset"
            @set-relief-trinn="settSnarveiRelieff"
            @relieff-standard="reliefPanelSaveDefault" @relieff-nullstill="reliefPanelReset" />

          <DrawerLayersTab v-show="activeTab === 'lag'"
            id="drawer-panel-lag" role="tabpanel" aria-labelledby="drawer-fane-lag"
            :reset-layers="resetLayers" :layers-dirty="layersDirty"
            :land-layer-buttons="landLayerButtons" :marine-layer-buttons="marineLayerButtons"
            :toggle-layer="toggleLayer" :toggle-depth="toggleDepth"
            :visible-layers="visibleLayers" :kulturminne-count="kulturminneCount"
            :kulturminne-status="kulturminneStatus"
            :fredet-loading="fredetLoading" :fredet-count="fredetCount"
            :hydro-loading="hydroLoadingLayer" :hydro-count="hydroCount"
            :lag-tellinger="meta?.lagTellinger ?? null"
            :spor-count="tracker.tracks.value.length" :meta="meta" />

          <DrawerExportTab v-show="activeTab === 'eksport'"
            id="drawer-panel-eksport" role="tabpanel" aria-labelledby="drawer-fane-eksport"
            v-model:sann-nord="sannNordEksport" :nordavvik-deg="nordavvik"
            :share-state="shareState" :highlighted-feature="highlightedFeature"
            :exporting="exporting" :on-share-map="onShareMap"
            :on-share-map-with-place="onShareMapWithPlace"
            :pakke-status="pakkeStatus" :pakke-tekst="pakkeTekst"
            :on-del-offline="onDelOffline"
            :on-export-svg="onExportSvg" :on-export-png="onExportPng"
            :on-export-pdf="onExportPdf" :on-print="onPrint"
            :on-export-gpx="onExportGpx" :kan-gpx="kanGpx"
            :ta-med="taMedValg" @update:ta-med="settTaMed"
            :stier="lagredeStier.stier.value"
            :antall-stedsmerker="stedsmerkerIKartet.length"
            :antall-stjerner="stjerne.antall.value"
            :antall-spor="tracker.tracks.value.length" />

          <DrawerPrefsTab v-show="activeTab === 'pref'"
            id="drawer-panel-pref" role="tabpanel" aria-labelledby="drawer-fane-pref"
            v-model:show-full-names="showFullNames"
            v-model:density-id="densityId"
            v-model:density-apply-to-all="densityApplyToAll" />

          <DrawerAboutTab v-show="activeTab === 'om'"
            id="drawer-panel-om" role="tabpanel" aria-labelledby="drawer-fane-om"
            v-model:map-size-slider="mapSizeSlider"
            v-model:global-relief-enabled="globalReliefEnabled"
            :rebuild-at-chosen-size="rebuildAtChosenSize"
            :building="buildingOnTheFly" :can-rebuild="!!meta?.bbox" />

          <DrawerDevTab v-show="activeTab === 'utvikler'"
            id="drawer-panel-utvikler" role="tabpanel" aria-labelledby="drawer-fane-utvikler"
            :scale="scale" :zoom-tier="zoomTier"
            v-model:zoom-near-threshold="zoomNearThreshold"
            v-model:name-budget-far="nameBudgetFar"
            v-model:name-budget-mid="nameBudgetMid"
            v-model:name-budget-near="nameBudgetNear"
            v-model:diagnose="diagnose"
            :reset-lod-tuning="resetLodTuning" :map-data-label="mapDataLabel"
            :auto-tile-count="autoTileCount" :max-tiles="maxTiles"
            :cull-stats="cullStats" :cull-disabled="cullDisabled" :toggle-cull="toggleCull"
            :mosaikk-stats="mosaikkStats"
            :sjokart-status-text="sjokartStatusText"
            :nve-innsjo-status-text="nveInnsjoStatusText"
            :turrute-status-text="turruteStatusText"
            :n50-sti-status-text="n50StiStatusText"
            :kyst-status-text="kystStatusText" :meta="meta"
            :open-vardasen="() => router.push({ name: 'kart-vis', params: { id: 'vardasen' } })"
            :open-perf-log="() => { showPerfLog = true }" />
        </div>
      </div>
    </Transition>

    <!-- Long-press kontekstmeny (bottom-sheet). Åpnes ved long-press eller
         høyreklikk på kartet. Viser koordinater, høyde, nærmeste sted/sti,
         og handlinger for det valgte punktet. -->
    <!-- Ingen backdrop-blur her: long-press-siktet er et HTML-overlay foran
         kartet, og backdrop-filter:blur tvinger re-blurring av hele den komplekse
         kart-SVG-en på HVER animasjons-frame → mobil-kompositoren låser seg
         (frys på store/innebygde kart, men ikke på små 1×1). Vanlig
         halv-opak dimming er billig og fryser ikke. -->
    <!-- Bare maksimert tilstand dimmer + sperrer kartet (modal: tapp utenfor
         = lukk). Standard/minimert lar kartet stå synlig og interaktivt bak
         arket (pointer-events-none) så man kan panorere/zoome hovedkartet for
         kontekst. -->
    <!-- Kulturminne-detalj-skuff — trekt ut til KulturminneSheet (v1.0.8).
         Henting/cache blir her (openKulturminneDetail). -->
    <!-- ── FUNKSJONS-SKUFFENE (v6.6.0) ──────────────────────────────────
         Måling, Sporing og Annotering — de tre snarveiene som trenger et
         panel. Samme ark-form som punkt-arket, og innholdet er de samme
         Drawer*Tab-komponentene som før lå som faner i innstillinger; bare
         verten er ny. -->
    <FunksjonDrawer :open="maalingOpen" :drawer="maalingDrawer" etikett="Måling"
                    :ui-text-scale="uiTextScale"
                    @lukk="maalingOpen = false">
      <DrawerMeasureTab
        :measure-mode="measureMode" :measure-stats="measureStats"
        :measure-closed="measureClosed" :measure-vertices="measureVertices"
        :start-measure="startMeasure"
        :close-measure="closeMeasure" :undo-measure-vertex="undoMeasureVertex"
        :clear-measure="clearMeasure" />
    </FunksjonDrawer>

    <FunksjonDrawer :open="sporingOpen" :drawer="sporingDrawer" etikett="Sporing"
                    :ui-text-scale="uiTextScale"
                    @lukk="sporingOpen = false">
      <DrawerTracksTab visning="opptak"
        :tracker="tracker" :user-pos="userPos" :live-track-stats="liveTrackStats"
        :on-toggle-recording="onToggleRecording" :on-export-track-gpx="onExportTrackGpx"
        :on-delete-track="onDeleteTrack" :profile-for="profileFor"
        v-model:expanded-track-id="expandedTrackId"
        :gps-debug-line="gpsDebugLine" :copy-gps-coords="copyGpsCoords"
        :copy-state="copyState" :show-gps-tip="showGpsTip"
        :dismiss-gps-tip="dismissGpsTip" :punkt-skala="punktSkala" />
      <button v-if="lagretAntall.spor" type="button" data-til-lagret="spor"
              class="w-full min-h-11 rounded-lg bg-ink/5 border border-ink/10 text-[12px] text-ink-2 active:bg-ink/10"
              @click="apneLagret('spor')">
        Sporene dine ({{ lagretAntall.spor }}) ligger under Lagret
      </button>
    </FunksjonDrawer>

    <FunksjonDrawer :open="annoteringOpen" :drawer="annoteringDrawer" etikett="Stedsmerker"
                    :ui-text-scale="uiTextScale"
                    @lukk="avsluttAnnotering">
      <DrawerAnnotateTab :annot="annot" :select-symbol="selectSymbol"
                         :antall="lagretAntall.steder" @til-lagret="apneLagret('steder')" />
    </FunksjonDrawer>

    <FunksjonDrawer :open="lagretOpen" :drawer="lagretDrawer" etikett="Lagret"
                    :ui-text-scale="uiTextScale"
                    @lukk="lagretOpen = false">
      <template #under>
        <LagretFaner v-model:fane="lagretFane" :antall="lagretAntall" />
      </template>
      <div role="tabpanel" :id="`lagret-panel-${lagretFane}`"
           :aria-labelledby="`lagret-fane-${lagretFane}`">
        <DrawerStierSeksjon v-if="lagretFane === 'stier'"
          :stier="lagredeStier.stier.value" :fulgt-id="lagredeStier.fulgtId.value"
          :tom-tekst="lagretTom.stier"
          v-model:rediger-id="lagredeStier.redigerId.value" :fokus-id="lagretFokusId"
          @alle="lagredeStier.settAlleSynlig"
          @velg="onVelgSti" @veksle="lagredeStier.veksleSynlig"
          @slett="lagredeStier.slett" @navn="lagredeStier.giNavn" @gpx="onGpxSti" />
        <DrawerStedsmerkerListe v-else-if="lagretFane === 'steder'"
          :rader="stedsmerkeListe" :tom-tekst="lagretTom.steder" :fokus-id="lagretFokusId"
          @vis="onVisStedsmerke" @slett="onSlettStedsmerke" @navn="onNavnStedsmerke" />
        <template v-else-if="lagretFane === 'spor'">
          <p v-if="!lagretAntall.spor" class="text-[12px] text-ink-3 leading-snug">{{ lagretTom.spor }}</p>
          <DrawerTracksTab v-else visning="liste"
            :tracker="tracker" :user-pos="userPos" :live-track-stats="liveTrackStats"
            :on-toggle-recording="onToggleRecording" :on-export-track-gpx="onExportTrackGpx"
            :on-delete-track="onDeleteTrack" :profile-for="profileFor"
            v-model:expanded-track-id="expandedTrackId"
            :gps-debug-line="gpsDebugLine" :copy-gps-coords="copyGpsCoords"
            :copy-state="copyState" :show-gps-tip="false"
            :dismiss-gps-tip="dismissGpsTip" :punkt-skala="punktSkala" />
        </template>
        <DrawerStjernerListe v-else
          :rader="stjerneListe" :tom-tekst="lagretTom.stjerner" :fokus-id="lagretFokusId"
          @vis="onVisStjerne" @fjern="onFjernStjerne" @info="onInfoStjerne" />
      </div>
    </FunksjonDrawer>

    <KulturminneSheet
      :open="kulturminneOpen"
      :detail="kulturminneDetail"
      :loading="kulturminneLoading"
      :drawer="kulturminneDrawer"
      :stjerne-nokkel="kulturminneDetail?.stjerneNokkel ?? null"
      :stjernet="stjerne.erStjernet(kulturminneDetail?.stjerneNokkel)"
      :kan-stjerne="stjerne.kanLagre.value"
      @veksle-stjerne="onVeksleStjerne"
      @close="closeKulturminneDetail" />

    <!-- Hydrologisk målestasjon (NVE HydAPI) — blått tema, sanntidsverdier. -->
    <HydroStationSheet
      :open="hydroOpen"
      :detail="hydroDetail"
      :loading="hydroLoading"
      :drawer="hydroDrawer"
      @close="hydroOpen = false" />

    <!-- Long-press kontekstmeny (bottom-sheet) — egen Transition: to uavhengige
         v-if-søsken i samme <Transition> er en dev-kompileringsfeil (krever
         nøyaktig ett barn; sjekken er dev-only, derfor passerte prod-bygget). -->
    <!-- Long-press-kontekstmeny — trekt ut til ContextMenuSheet (v1.0.8).
         All punkt-info/oppslag-logikk blir her; arkets DOM-ref settes tilbake
         i forelderens ref via en funksjons-prop. -->
    <ContextMenuSheet
      :context-menu-open="contextMenuOpen"
      :context-menu-info="contextMenuInfo"
      :context-drawer="contextDrawer"
      :set-sheet-el="el => { contextSheetRef = el }"
      :context-action-state="contextActionState"
      :ui-text-scale="uiTextScale"
      :lake-query="lakeQuery"
      :verne-query="verneQuery"
      :nasjonalparker="nasjonalparkerVist"
      :naturtype-query="naturtypeQuery"
      :place-wiki-card="placeWikiCard"
      :vaer-query="vaerQuery"
      :expanded-red-cat="expandedRedCat"
      :map-data-label="kartdataLabel"
      :print-scale-label="printScaleLabel"
      :equidistance-label="equidistanceLabel"
      :map-source-label="mapSourceLabel"
      :depth-estimate-warning="depthEstimateWarning"
      :ctx-can-navigate="ctxCanNavigate"
      :ctx-can-measure="ctxCanMeasure"
      :ctx-can-annotate="ctxCanAnnotate"
      :ctx-busy="ctxBusy"
      :ctx-too-far-to-arm="ctxTooFarToArm"
      :ctx-dist-from-user="ctxDistFromUser"
      :proximity-panel-open="proximityPanelOpen"
      :proximity-cfg="proximityCfg"
      :proximity="proximity"
      :user-pos="userPos"
      :poi-counts="poiCounts"
      :measure-mode="measureMode"
      :close-context-menu="closeContextMenu"
      :on-copy-coords="onCopyCoords"
      :format-area-km2="formatAreaKm2"
      :format-volum="formatVolum"
      :format-vernedato="formatVernedato"
      :format-count="formatCount"
      :red-list-cats="redListCats"
      :red-list-groups="redListGroups"
      :toggle-red-cat="toggleRedCat"
      :source-label="sourceLabel"
      :naturtype-verdi-class="naturtypeVerdiClass"
      :on-share-map="onShareMap"
      :on-share-map-with-context-place="onShareMapWithContextPlace"
      :on-navigate-here="onNavigateHere"
      :on-round-trip-here="onRoundTripHere"
      :on-start-measure-here="onStartMeasureHere"
      :toggle-proximity-panel="toggleProximityPanel"
      :arm-proximity-alert="armProximityAlert"
      :start-positioning="startPositioning"
      :nearest-poi-from-point="nearestPoiFromPoint"
      :on-place-annotation-from-context="onPlaceAnnotationFromContext"
      :on-apne-eksternt-kart="onApneEksterntKart"
      :chat-aktiv="lendeChatEnabled"
      :on-chat="openChat" />

    <!-- Info-snarveien (id `hjelp`): tegnforklaringen, med veien til «Om Lende»
         øverst — panelet er stedet man slår opp i når man lurer på noe. -->
    <AppModal :open="visTegnforklaring" title="Info"
              @close="visTegnforklaring = false">
      <div class="px-4 pt-4">
        <button type="button" data-info-om
                class="w-full min-h-11 px-4 py-2.5 rounded-xl flex items-center gap-3 text-left
                       bg-ink/5 border border-ink/10 text-ink active:scale-[0.99] transition
                       focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aksent-400"
                @click="visTegnforklaring = false; router.push({ name: 'om' })">
          <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0 text-ink-3" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/>
            <circle cx="12" cy="8" r="0.6" fill="currentColor"/>
          </svg>
          <span class="flex-1 min-w-0 font-semibold">Om Lende</span>
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
               stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="9 6 15 12 9 18"/>
          </svg>
        </button>
      </div>
      <LegendContent />
    </AppModal>

    <!-- Perf-logg-modal: byggetider fra localStorage (kun utvikler).
         Trekt ut til PerfLogModal (v1.0.5). -->
    <PerfLogModal v-model:open="showPerfLog" />

    <!-- Gi kart nytt navn (bunn-ark) -->
    <RenameMapDialog
      v-model:open="renameOpen"
      :navn="mapTitle"
      @save="onRenameSave" />

    <!-- Høydeprofil-modal: stor profil + stats for valgt spor.
         Trekt ut til TrackElevationSheet (v1.0.4). -->
    <TrackElevationSheet
      :track="expandedTrack"
      :profile="expandedTrack ? profileFor(expandedTrack) : null"
      :punkt-skala="punktSkala"
      @close="expandedTrackId = null" />

    <!-- On-the-fly kart-bygging: IKKE-blokkerende chip (pointer-events-none).
         Tidligere var dette en full-screen blocker som frøs alt; nå forblir det
         gjeldende kartet pan/zoom/rotér-bart mens det nye bygges. z-[60] holder
         chippen over drawer/søk visuelt.

         IKONET SIER HVOR, TEKSTEN SIER HVOR LANGT (v6.5.22). Trykker du en
         lende-pil, viser flis-ikonet arket i miniatyr med rutene som bygges
         blinkende — det eneste som ble igjen av det automatiske påfyllet, og
         det hørte alltid hjemme her. Bygginger uten retning (nytt kart ved et
         søketreff, ombygging i ny størrelse) beholder spinneren: der er det
         ingen naboflis, og et ark-ikon ville lovet noe annet enn det som skjer. -->
    <Transition name="chip-fade">
      <div v-if="buildingOnTheFly && !searchOpen"
           class="absolute top-[var(--ovl-top)] left-1/2 -translate-x-1/2 z-[60] px-3 py-1.5 rounded-2xl
                  bg-overlay/90 text-ink text-[12px] font-medium shadow-lg backdrop-blur
                  flex items-center gap-2 border border-ink/10 max-w-[85%]
                  transition-[left] duration-200"
           :style="mapCenterStyle" role="status" aria-live="polite">
        <FlisIkon v-if="byggerFlisRetning" :retning="byggerFlisRetning" :ark="arkRutenett" />
        <span v-else class="w-3.5 h-3.5 rounded-full border-2 border-ink/25 border-t-ink/80 animate-spin shrink-0"></span>
        <span class="truncate" :style="{ zoom: overleggSkala }">{{ buildingProgress || 'Oppretter kart …' }}</span>
        <!-- Chippen er ikke-blokkerende, men byggingen kan ta et halvminutt per
             flis. X-en aborterer flisene som er under arbeid (to i flukt,
             v7.8.8) og starter ingen nye; det som alt er bygd beholdes. Derfor er
             pointer-events tilbake på chippen (den er 12 px høy og står midt
             oppe — den stjeler ikke kartflate). -->
        <button type="button" @click="avbrytUtvidelse"
                aria-label="Avbryt byggingen"
                class="shrink-0 -mr-1 w-6 h-6 rounded-full flex items-center justify-center
                       text-ink-3 active:bg-ink/10 transition">
          <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
               stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
    </Transition>

    <!-- 3D-visning: fullskjerm-viewer (Teleport til body inne i komponenten).
         Samme komponent uansett dør — med `tour` står den planlagte ruta klar,
         uten den er 3D en fri utforsking av kartet. Chunk-en (inkl. three)
         lastes lazily — spinner mens den hentes. -->
    <div v-if="view3dOpen && view3dLoading"
         class="fixed inset-0 z-[219] bg-black/70 flex flex-col items-center justify-center gap-3 text-white/85">
      <span class="w-9 h-9 rounded-full border-2 border-white/25 border-t-white animate-spin"></span>
      <span class="text-[13px]">Laster 3D-visning …</span>
    </div>
    <component :is="view3dComp"
               v-if="view3dOpen && !view3dLoading && view3dComp && view3dData"
               :dem="view3dData.dem"
               :meta="view3dData.meta"
               :search-index="view3dData.searchIndex"
               :path-features="view3dData.pathFeatures"
               :barrier-features="view3dData.barrierFeatures"
               :brukerminner="view3dData.brukerminner"
               :tour="view3dData.tour"
               :innsjo="view3dData.innsjo ?? null"
               :est-walk-minutes="tour3dEstWalk"
               :get-texture-spec="(opts) => medAlleSpokelserFestet(() => mapSvgTilesFor3d({ theme: opts?.dark ? 'dark' : null, extent: view3dData.extent }))"
               :is-dark="isDark"
               :user-pos="gpsFor3d"
               @close="close3d" />

    <Transition name="chip-fade">
      <div v-if="tour3dError"
           class="absolute bottom-24 left-1/2 -translate-x-1/2 z-[60] px-3 py-2 rounded-xl
                  bg-red-600/95 text-white text-[12px] font-medium shadow-lg max-w-[85%]"
           :style="{ zoom: overleggSkala }">
        {{ tour3dError }}
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* RULLEFELTET SKJULES, RULLINGEN BLIR (v6.5.69). Søyla fikk `overflow-y-auto`
   i v6.5.68 fordi den rant ut under skjermkanten i liggende, og da tegnet
   telefonen rullefelt oppå kartet: en grå strek langs knappene og en under
   den nederste. To streker som leses som en feil i kartet.
   Rullingen selv MÅ stå — den er hele grunnen til at knappene er å nå på en
   liggende telefon. Det er bare krommet som skjules; flata er fortsatt
   rullbar med finger, hjul og tastatur.
   Den vannrette streken har i tillegg en strukturell årsak: `overflow-y: auto`
   gjør `overflow-x` til `auto` av seg selv, altså en rulleakse ingenting
   trenger. Den er nå `clip`, som klipper akkurat som `auto` gjorde men aldri
   kan tegne et felt. (Målt: den REGNES som `hidden` her — er én akse `clip` og
   den andre en rulleverdi, sier spec-en at `clip` blir `hidden`. Begge tegner
   null felt, så forskjellen er uten betydning for det denne linja gjør.)
   MERK at røyktesten bare kan måle DEKLARASJONEN og ikke pikslene: headless
   Chromium bruker overleggs-rullefelt, så `offsetWidth − clientWidth` er 0
   enten feltet er skjult eller ikke. Målt her, ikke gjettet. */
.nav-soyle { scrollbar-width: none; }

.nav-soyle::-webkit-scrollbar { display: none; }

/* .shortcut-btn bor i SnarveiRad.vue fra v6.6.0 — sammen med målingen
   som avgjør hvor mange av dem som får plass. */
.drawer-enter-active, .drawer-leave-active { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.drawer-enter-from, .drawer-leave-to       { transform: translateY(100%); }
/* Desktop: side-panelet glir inn fra høyre i stedet for opp fra bunnen. */
.drawer-side-enter-active, .drawer-side-leave-active { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.drawer-side-enter-from, .drawer-side-leave-to       { transform: translateX(100%); }
/* Skjul scrollbar på tab-strip — fortsatt scrollbar med touch / wheel */
.map-tabs::-webkit-scrollbar { display: none; }
/* Highlight-chip — kun fade, så Tailwinds -translate-x-1/2 bevares */
.chip-fade-enter-active, .chip-fade-leave-active { transition: opacity 0.18s ease; }
.chip-fade-enter-from, .chip-fade-leave-to       { opacity: 0; }
/* Full-screen loader */
.overlay-fade-enter-active, .overlay-fade-leave-active { transition: opacity 0.22s ease; }
.overlay-fade-enter-from, .overlay-fade-leave-to       { opacity: 0; }
/* Under fade-UT dekker inset-0-overlayet fortsatt skjermen og spiser
   pointer-events i 220 ms — et raskt nytt trykk (f.eks. re-åpne et FAB-panel)
   traff det usynlige laget i stedet for knappen. Slipp pekeren gjennom. */
.overlay-fade-leave-active { pointer-events: none; }
</style>

<!-- Ikke-scoped: kart-SVG-en injiseres via createElementNS (utenfor template-
      scope), så scoped-regler treffer den ikke. Navn-LOD-en (applyNameLOD)
     setter .name-lod-off på overflødige stedsnavn-tekster i tette utsnitt.
     Regelen lever her — ikke i symbolizer-CSS-en inni SVG-en — så den IKKE
     følger med ved SVG-eksport/print (der vil vi ha alle navn).
     Samme kontrakt for .vp-cull (viewport-culling, applyViewportCull):
     skjult på skjerm, alltid med i eksport. Med localStorage 'cull-debug'
     vises cullede elementer i stedet halvgjennomsiktig rosa (visuell
     verifisering på enhet: pan rundt og SE hva som culles). -->
<style>
.isom-map .name-lod-off { display: none !important; }
/* Kartflata (lib/kartflate): laget bærer kameraets transform, og rota fyller
   det — flisene ligger i arkets meter under den. */
.kartflate-lag { transform-origin: 0 0; }
.kartflate-lag > svg.ark { display: block; width: 100%; height: 100%; overflow: visible; }
.isom-map .vp-cull { display: none !important; }

/* Kompensert skrift (lib/zoomKomp.js) får gloria som en fast skjermbredde.
   Veinummer-skiltet følger ikke --label-scale og står utenfor. */
.isom-map.navn-komp [data-label]:not([data-label="veinummer"]) {
  stroke-width: var(--navn-glorie) !important;
}

/* GPS-merkets puls: tre ringer, så ro. Varigheten må stemme med
   PULS_VARIGHET_MS i lib/brukerPrikk.js. Bor her og ikke i arkets stilark:
   user-layer strippes uansett fra eksport. */
.isom-map .bruker-puls {
  transform-box: fill-box;
  transform-origin: center;
  animation: bruker-puls 1.6s ease-out 3 both;
}
@keyframes bruker-puls {
  from { transform: scale(1); opacity: 0.6; }
  to   { transform: scale(3.6); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .isom-map .bruker-puls { animation: none; opacity: 0; }
}

/* Gest-perf: stiplede streker gjøres solide mens brukeren drar/pincher/roterer.
   På et 10 km-kart blir den merge-de sti-pathen tusenvis av dash-segmenter som
   reberegnes hver frame — den desidert dyreste enkeltposten (v9.1.15).
   Én CSS-regel, ikke inline style per path (v6.5.72): useGestPerf skrev
   `p.style.strokeDasharray` på HVER path i dokumentet ved gest-start og igjen
   ved gjenopprettingen — en full querySelectorAll pluss titusener av
   style-skrivinger, på nøyaktig den touch-down-stien som skal være billig.
   Samme grep som `vector-effect: none`, som symbolizer alt emitterer for
   `.is-zooming`. `!important` fordi katalog-CSS-en har mer spesifikke
   dash-regler (tunnel-overlays), og den gamle inline-stilen slo dem alle.
   Lever her og ikke i SVG-ens egen <style>, så eksport/print beholder stiplingen
   — samme kontrakt som .name-lod-off. */
.isom-map.is-zooming [data-layer] path,
.isom-map.is-zooming [data-ghost-layer] path { stroke-dasharray: none !important; }

/* Perf: content-visibility lar nettleseren HOPPE OVER layout/paint av av-skjerm
   bucket-geometri (de merge-de data-bbox-pathene) helt selv, kontinuerlig og fra
   første paint — uten JS. Utfyller viewport-cullingen (.vp-cull, som kjøres ved
   gest-slutt og gir det harde display:none-kuttet): c-v tar det løpende arbeidet
   mellom cull-passene, og gjør større kart lettere å rendre. Empirisk verifisert
   i Chromium: engasjerer på SVG <path>, skjuler når pan/zoom-transformen skyver
   pathen ut av utsnittet, og synlige paths rendres piksel-identisk (den impliserte
   `contain: paint` klipper ikke geometrien). Ekskluderer [data-name]-paths
   (søkeindeksens getBBox måler dem — en skippet path ville gitt (0,0)) og treffer
   kun ren geometri (ikke tekst/symbol-grupper). Lever her, IKKE i SVG-ens egen
   <style>, så eksport/print (cloneNode.outerHTML) fortsatt rendrer HELE kartet.
   Ukjent i eldre Safari (< 18) → egenskapen ignoreres, trygt no-op. */
.isom-map [data-layer] path[data-bbox]:not([data-name]) { content-visibility: auto; }

/* Navn-lagene holdes usynlige til det utsatte navn-LOD-passet har kjørt
   (scheduleDeferredMapPasses fjerner klassen) — hindrer at ALLE navn blinker
   frem i 1–2 frames før decluttering. visibility (ikke opacity) så den ikke
   kolliderer med reveal-sekvensens opacity-transitions. Samme eksport-kontrakt
   som .name-lod-off: lever her, følger ikke med i SVG-eksport. */
.isom-map.lod-pending [data-layer="navn"],
.isom-map.lod-pending [data-layer^="stedsnavn"] { visibility: hidden; }

/* v11.0.45 — trinnvis kart-avsløring. Klassene settes/fjernes i startMapReveal;
   etter sekvensen er alle borte og kartet er upåvirket (ingen permanent
   transition som kan koste under pan/zoom). */
.isom-map.cb-reveal { opacity: 0; }
.isom-map.cb-revealing { transition: opacity .26s ease; }
/* Kort enkelt-fade ved åpning av allerede-bygget kart (startMapReveal uten
   staged) — erstatter to-trinns-sekvensen med 130/540 ms-timerne. */
.isom-map.cb-reveal-quick.cb-revealing { transition: opacity .12s ease; }
.isom-map.cb-reveal-late [data-layer="navn"],
.isom-map.cb-reveal-late [data-layer^="stedsnavn"],
.isom-map.cb-reveal-late #hillshade-layer { opacity: 0; }

/* Kvitteringen på en nybygd naboflis (v5.19.0): flisa kommer med vann, veier,
   stier og kurver med én gang, og RELIEFFET toner inn til slutt — når det er
   der, er flisa 100 % ferdig.

   Egne klasser, ikke cb-reveal-late: DEN settes på ROT-SVG-en og treffer også
   [data-layer="navn"] + stedsnavn. Gjenbrukt ville hele kartets stedsnavn tonet
   ut og inn hver gang en nabo-flis landet. Her er scopet én nested <svg>.

   Merk: CSS-opacity vinner over SVG-presentasjonsattributtet `opacity`, og det
   er nettopp derfor attributtet kan bære brukerens relieff-nivå (relieff-knotten)
   mens klassen driver fadingen. Skrives dette om til inline style.opacity,
   brekker begge deler stille.

   450 ms, ikke 280 som cb-revealing: dette er et signal som skal MERKES, ikke en
   laste-utjevning som skal skjules. */
.isom-map #ghost-tiles > svg.gh-relieff-vent [data-ghost-relief] { opacity: 0; }
.isom-map #ghost-tiles > svg.gh-relieff-inn [data-ghost-relief] { transition: opacity .45s ease; }
.isom-map.cb-revealing [data-layer="navn"],
.isom-map.cb-revealing [data-layer^="stedsnavn"],
.isom-map.cb-revealing #hillshade-layer { transition: opacity .28s ease; }
.isom-map.cull-debug-tint .vp-cull {
  display: revert !important;
  opacity: 0.25 !important;
  fill: #e11d48 !important;
}
</style>

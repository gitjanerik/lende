<script setup>
// Long-press-kontekstmenyen (bottom-sheet), skilt ut fra MapView v1.0.8.
// Template-kroppen er flyttet verbatim: verdier inn som props, handlinger som
// funksjons-props. De to DOM-referansene forelderen trenger (arket for
// into-focus, detalj-inset-verten for det imperative mini-kartet) leveres
// tilbake via funksjons-refs (setSheetEl/setInsetEl) — forelderens
// buildDetailInset/attachInsetPanZoom er uendret.
import { ref, computed, watch } from 'vue'
import { ANNOTATION_SYMBOLS } from '../../composables/useMapAnnotations.js'
import AnnotationIcon from '../AnnotationIcon.vue'
import TekstStorrelseKnapp from '../TekstStorrelseKnapp.vue'
import VaerIkon from '../VaerIkon.vue'
import { formatDistanceM, bearingToCompass } from '../../lib/mapContext.js'
import { hasAiToken } from '../../lib/lendeAi.js'
import { useEksterneLenker } from '../../composables/useEksterneLenker.js'
import { useLiggende } from '../../composables/useLiggende.js'

// Chat-avsnittet i oppdagbarhets-tipset vises kun for inviterte (samme
// token-gate som LendeChatFab) — uinviterte skal ikke se funksjonen.
const harChat = hasAiToken()
// Faktaark, Wikipedia og SNL herfra følger hovedmenyens bryter for eksterne
// lenker — se useEksterneLenker.
const { eksternTarget } = useEksterneLenker()
const { erLiggende } = useLiggende()
const props = defineProps({
  contextMenuOpen: { type: Boolean, default: false },
  contextMenuInfo: { type: Object, default: null },
  contextDrawer: { type: Object, required: true },
  setSheetEl: { type: Function, required: true },
  setInsetEl: { type: Function, required: true },
  // Gest-bryteren over detalj-insetet (v7.8.5). Tilstanden bor i MapView —
  // insetet bygges på nytt hver gang skuffa maksimeres, og en lokal `ref` her
  // ville mistet valget nettopp da.
  insetGester: { type: Boolean, default: false },
  onSettInsetGester: { type: Function, required: true },
  onTilbakestillInset: { type: Function, required: true },
  contextActionState: { type: String, default: 'idle' },
  uiTextScale: { type: Number, default: 1 },
  DETAIL_INSET_M: { type: Number, default: 500 },
  lakeQuery: { type: Object, default: null },
  verneQuery: { type: Object, default: null },
  // Nasjonalparker som dekker kartet helt eller delvis (meta.nasjonalparker).
  nasjonalparker: { type: Array, default: () => [] },
  naturtypeQuery: { type: Object, default: null },
  placeWikiCard: { type: Object, default: null },
  // Værvarsel (MET Norway) for long-press-punktet: { status, varsel, naa }.
  vaerQuery: { type: Object, default: null },
  expandedRedCat: { type: String, default: null },
  mapDataLabel: { type: String, default: '' },
  // Kart-fakta i headeren, rett under koordinatene: «1:10 000» og
  // «Høydekurver pr 5 m» (flyttet hit fra linjal-boksen, v2.4.20).
  printScaleLabel: { type: String, default: '' },
  equidistanceLabel: { type: String, default: '' },
  // ISOM-variant + DEM-kilde (+ dybde-kilde når Sjøkart leverte) og selve
  // dybde-advarselen — flyttet hit fra attribusjons-boksen i kartet (v2.4.26).
  mapSourceLabel: { type: String, default: '' },
  depthEstimateWarning: { type: String, default: '' },
  ctxCanNavigate: { type: Boolean, default: false },
  ctxCanMeasure: { type: Boolean, default: false },
  ctxCanAnnotate: { type: Boolean, default: false },
  ctxBusy: { type: Boolean, default: false },
  ctxTooFarToArm: { type: Boolean, default: false },
  ctxDistFromUser: { type: Number, default: null },
  proximityPanelOpen: { type: Boolean, default: false },
  proximityCfg: { type: Object, required: true },
  proximity: { type: Object, required: true },
  userPos: { type: Object, required: true },
  poiCounts: { type: Object, default: () => ({}) },
  measureMode: { type: [Boolean, String], default: false },
  closeContextMenu: { type: Function, required: true },
  onCopyCoords: { type: Function, required: true },
  formatAreaKm2: { type: Function, required: true },
  formatVolum: { type: Function, required: true },
  formatVernedato: { type: Function, required: true },
  formatCount: { type: Function, required: true },
  redListCats: { type: Function, required: true },
  redListGroups: { type: Function, required: true },
  toggleRedCat: { type: Function, required: true },
  sourceLabel: { type: Function, required: true },
  naturtypeVerdiClass: { type: Function, required: true },
  onShareMap: { type: Function, required: true },
  onShareMapWithContextPlace: { type: Function, required: true },
  onNavigateHere: { type: Function, required: true },
  onRoundTripHere: { type: Function, required: true },
  onStartMeasureHere: { type: Function, required: true },
  toggleProximityPanel: { type: Function, required: true },
  armProximityAlert: { type: Function, required: true },
  startPositioning: { type: Function, required: true },
  nearestPoiFromPoint: { type: Function, required: true },
  onPlaceAnnotationFromContext: { type: Function, required: true },
  // De to eksterne kartene, øverst i kroppen (v7.2.0) — se malen.
  onApneEksterntKart: { type: Function, required: true },
  chatAktiv: { type: Boolean, default: false },
  onChat: { type: Function, default: null },
  showInfoTip: { type: Boolean, default: false },
  infoTipMinimized: { type: Boolean, default: false },
  toggleInfoTip: { type: Function, required: true },
})
// «+ N valg»: lokal tilstand, lukket hver gang arket åpnes på nytt. Et åpent
// nærhetsvarsel-panel bor inne i lista, så det holder den åpen.
const flereApen = ref(false)
watch(() => props.contextMenuOpen, (apen) => { if (!apen) flereApen.value = false })
watch(() => props.proximityPanelOpen, (apen) => { if (apen) flereApen.value = true })
const antallFlere = computed(() =>
  3 + (props.ctxCanNavigate ? 2 : 0) + (props.ctxCanMeasure ? 1 : 0)
  + ['parkering', 'toalett', 'holdeplass'].filter((t) => props.poiCounts[t]).length
  + (props.ctxCanAnnotate ? ANNOTATION_SYMBOLS.length : 0))

// `<details>` eier sin egen `open`, mens tilstanden bor i MapView (og i
// localStorage). Handleren synker DEM og ikke seg selv: den kaller bare når de
// to er uenige, så en re-render som setter `open` på nytt ikke slår tilbake i
// en løkke.
function onTipsToggle(e) {
  if (e.target.open === props.infoTipMinimized) props.toggleInfoTip()
}

// Himmelretningen vinden kommer FRA. Gjenbruker bearingToCompass (16 norske
// retninger) — samme tabell som «Fra deg»-raden, så nord-nordøst heter det samme
// begge steder. Null når MET ikke oppgir retning; da vises bare m/s.
function vindFra(grader) {
  return Number.isFinite(grader) ? bearingToCompass(grader) : null
}

function formatDistance(m) {
  if (!m) return '0 m'
  if (m < 1000) return `${Math.round(m)} m`
  return `${(m / 1000).toFixed(2)} km`
}
</script>

<template>
<Transition name="overlay-fade">
  <div v-if="contextMenuOpen && contextMenuInfo"
       class="absolute inset-0 z-40 flex items-end justify-center transition-colors duration-200"
       :class="contextDrawer.isMaximized.value ? 'bg-black/60' : 'bg-transparent pointer-events-none'"
       @click.self="closeContextMenu">
    <div :ref="setSheetEl"
         class="drawer-shell bg-surface border-t border-ink/10 rounded-t-2xl flex flex-col pointer-events-auto"
         :style="contextDrawer.drawerHeightStyle.value">
      <!-- Dra-håndtak: dra opp for å maksimere (~85dvh), ned for standard.
           Romslig hit-flate (py-3) så tappen er lett å treffe. -->
      <div v-if="!contextDrawer.enTilstand.value"
           class="shrink-0 touch-none cursor-grab active:cursor-grabbing py-3 flex justify-center"
           @pointerdown="contextDrawer.onPointerDown($event)"
           @pointermove="contextDrawer.onPointerMove($event)"
           @pointerup="contextDrawer.onPointerUp($event)"
           @pointercancel="contextDrawer.onPointerUp($event)">
        <div class="w-12 h-1.5 rounded-full bg-ink/40"
             :style="{ opacity: contextDrawer.handleOpacity.value }"></div>
      </div>
      <!-- Header: kontrollrad øverst, tekstlinjene i FULL BREDDE under.
           Fram til v6.5.77 sto A-knappen og X i SAMME rad som teksten og tok
           ~80 px av en 380 px bred header. Kolonnen bærer `zoom`, så ved 200 %
           er den effektive bredden halvert igjen: koordinatparet brakk etter
           kommaet, og kart-faktaene under (som siden v7.8.5 står under
           Detaljer) ble fire linjer med en tom høyrekant ved siden av. Samme grep som i kart-
           og rutelista (v6.5.47/6.5.49): teksten får hele bredden, og det man
           kan TRYKKE på ligger på en egen rad.
           Raden koster ingen høyde — «Punkt»-etiketten sto der fra før og har
           flyttet opp i den. Etiketten er zoomet FOR SEG og ikke raden: en
           zoomet rad skalerer polstringen og dytter X-en ut av skjermen (samme
           felle som 3D-overlegget gikk i, v6.3.12), så knappene står utenfor og
           beholder sine 32 px. Kopier-knappen står derimot inne i tekst-
           kolonnen og vokser med linja si — den hører til koordinatene. -->
      <div data-skuff-topp
             class="shrink-0 px-4 pb-2.5 bg-surface/95 border-b border-ink/8">
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0 truncate text-[10px] uppercase tracking-wide text-ink-4"
               :style="{ zoom: uiTextScale }">Punkt</div>
          <!-- Tekststørrelse + lukk. Begge står UTENFOR de zoomede flatene,
               altså beholder de sine 32 px ved 200 %. -->
          <div class="flex items-center gap-1.5 shrink-0">
            <TekstStorrelseKnapp />
            <button @click="closeContextMenu"
                    aria-label="Lukk"
                    class="w-8 h-8 -mr-1 rounded-full flex items-center justify-center
                           bg-ink/5 border border-ink/10 text-ink-2 active:scale-90">
              <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
                   stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
              </svg>
            </button>
          </div>
        </div>
        <div class="min-w-0" :style="{ zoom: uiTextScale }">
          <!-- `items-start`: ved 200 % brekker koordinatparet etter kommaet, og
               en vertikalt sentrert kopier-knapp havner da i lufta mellom de to
               linjene. Den hører til den første. -->
          <div class="flex items-start gap-2">
            <div class="text-ink text-[13px] font-mono tabular-nums leading-tight">
              {{ contextMenuInfo.lat.toFixed(5) }}, {{ contextMenuInfo.lon.toFixed(5) }}
            </div>
            <!-- Snarvei: kopier koordinater uten å scrolle ned til
                 handlings-knappene under detalj-inset-en. Samme handler +
                 tilstands-feedback som knappen der nede. -->
            <button @click="onCopyCoords"
                    aria-label="Kopier koordinater"
                    class="w-7 h-7 shrink-0 rounded-full flex items-center justify-center
                           border active:scale-90 transition"
                    :class="contextActionState === 'copied'
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                            : contextActionState === 'failed'
                              ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                              : 'bg-ink/5 border-ink/10 text-ink-3'">
              <svg v-if="contextActionState !== 'copied'" viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
                   stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="9" y="9" width="11" height="11" rx="2"/>
                <path d="M5 15 V5 a2 2 0 0 1 2 -2 h10"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
                   stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </button>
          </div>
          <div v-if="depthEstimateWarning"
               class="text-[10px] text-amber-300 font-medium leading-snug">
            {{ depthEstimateWarning }}
          </div>
          <div v-if="!contextMenuInfo.inside" class="text-[10px] text-amber-300 mt-0.5">
            Utenfor kart-utsnittet
          </div>
        </div>
      </div>
      <!-- Scrollbar kropp: detalj-inset (uten zoom) + tekst-info (zoom-bar).
           Skjult når skuffen er minimert (v11.0.61) → kun koordinat-header
           peeker, lik hovedmenyen. -->
      <div v-show="!contextDrawer.isMinimized.value"
           class="flex-1 overflow-y-auto"
           :style="{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 0.75rem)' }">

      <!-- «ÅPNE STEDET I» ØVERST I KROPPEN (v7.2.0). De to lenkene var chips i
           hovedmenyen (til v6.6.5) og så snarveier i raden (v6.6.5–v7.1.1).
           Begge stedene var feil av samme grunn: de spør «vis meg DETTE STEDET
           hos noen andre», og stedet er nettopp det dette arket handler om —
           long-press-punktet, som er mer presist enn kartsenteret snarveien
           måtte nøye seg med. Her leser man alt hva stedet heter, hvor høyt det
           ligger og hva som er i nærheten; «se det hos noen andre» er neste
           spørsmål, ikke et nytt.
           De står ØVERST og ikke nederst: de forlater appen, og det er en ting
           man gjør etter å ha lest, ikke etter å ha rullet forbi alt.
           Ikke `<a href>`: URL-en avhenger av gjeldende zoom og regnes ut i
           MapView når trykket kommer.
           ETIKETTEN «Åpne stedet i» ER FJERNET (v7.8.5): to knapper med hvert
           sitt «åpne i nytt vindu»-ikon og navnet på tjenesten sier det samme,
           og etiketten dyttet dem ned på en egen linje ved stor tekst. -->
      <div class="px-4 pt-3 flex flex-wrap items-center gap-2"
           :style="{ zoom: uiTextScale }">
        <!-- Spør Lende står FØRST i raden (v8.0.11): punktet ligger i
             chat-konteksten (valgtPunkt), og «hva er det her?» er samme slags
             neste spørsmål som å se stedet hos noen andre — men den blir i
             appen, derfor egen farge og ikke ut-ikonet. Bare med chat-tilgang. -->
        <button v-if="chatAktiv && onChat" type="button" @click="onChat()"
                class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl
                       bg-emerald-500/15 text-[12px] text-ink font-medium
                       active:scale-95 transition hover:bg-emerald-500/25">
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0"
               fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
               stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>
          </svg>
          Spør Lende
        </button>
        <button type="button" @click="onApneEksterntKart('utno')"
                class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-ink/8
                       text-[12px] text-ink font-medium active:scale-95 transition
                       hover:bg-ink/12">
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 text-ink-3" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round"
               stroke-linejoin="round" aria-hidden="true">
            <path d="M15 3h6v6"/><path d="M10 14 21 3"/>
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
          </svg>
          UT.no
        </button>
        <button type="button" @click="onApneEksterntKart('gmaps')"
                class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-ink/8
                       text-[12px] text-ink font-medium active:scale-95 transition
                       hover:bg-ink/12">
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 text-ink-3" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round"
               stroke-linejoin="round" aria-hidden="true">
            <path d="M15 3h6v6"/><path d="M10 14 21 3"/>
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
          </svg>
          Google Maps
        </button>
        <!-- «+ N valg» (v8.0.33): resten av det man kan GJØRE med punktet sto
             nederst, under all info — to steder for valg i samme ark. Knappen
             folder dem ut rett under raden. Tallet er det som faktisk kan
             trykkes: en utgrået «Toalett» telles ikke. -->
        <button type="button" data-flere-valg @click="flereApen = !flereApen"
                :aria-expanded="flereApen" aria-controls="punkt-flere-valg"
                class="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[12px]
                       font-medium tabular-nums active:scale-95 transition"
                :class="flereApen ? 'bg-ink/20 text-ink' : 'bg-ink/8 text-ink hover:bg-ink/12'">
          + {{ antallFlere }} valg
          <svg viewBox="0 0 24 24" class="w-3.5 h-3.5 shrink-0 text-ink-3 transition-transform"
               :class="flereApen ? 'rotate-180' : ''" fill="none" stroke="currentColor"
               stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
      </div>

      <!-- Resten av valgene, foldet ut av «+ N valg». Egen zoom-blokk: den
           står utenfor tekst-info-blokka lenger ned. -->
      <div v-if="flereApen" id="punkt-flere-valg" data-flere-valg-panel
           class="border-b border-ink/8" :style="{ zoom: uiTextScale }">
      <div class="px-4 pt-3 rutenett">
        <button @click="onShareMap"
                class="px-3 py-2.5 rounded-lg border text-[12px] active:scale-[0.98]
                       flex items-center gap-2 text-left leading-snug
                       bg-ink/5 border-ink/10 text-ink-2">
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 6 L9 4 L15 6 L21 4 V18 L15 20 L9 18 L3 20 Z"/>
            <path d="M9 4 V18 M15 6 V20"/>
          </svg>
          <span>Del kart</span>
        </button>
        <button @click="onShareMapWithContextPlace"
                class="px-3 py-2.5 rounded-lg border text-[12px] active:scale-[0.98]
                       flex items-center gap-2 text-left leading-snug
                       bg-ink/5 border-ink/10 text-ink-2">
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          <span>Del kart og sted</span>
        </button>
        <button v-if="ctxCanNavigate" @click="onNavigateHere"
                class="px-3 py-2.5 rounded-lg border text-[12px] active:scale-[0.98]
                       flex items-center gap-2 text-left leading-snug
                       bg-ink/5 border-ink/10 text-ink-2">
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="3 11 22 2 13 21 11 13 3 11"/>
          </svg>
          <span>Naviger hit</span>
        </button>
        <button v-if="ctxCanNavigate" @click="onRoundTripHere"
                class="px-3 py-2.5 rounded-lg border text-[12px] active:scale-[0.98]
                       flex items-center gap-2 text-left leading-snug
                       bg-ink/5 border-ink/10 text-ink-2">
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 2.1 21 6l-4 3.9"/>
            <path d="M21 6H9a6 6 0 0 0 0 12h1"/>
            <circle cx="6.5" cy="18" r="2.5"/>
          </svg>
          <span>Gå en runde herfra</span>
        </button>
        <button v-if="ctxCanMeasure" @click="onStartMeasureHere"
                class="px-3 py-2.5 rounded-lg border text-[12px] active:scale-[0.98]
                       flex items-center gap-2 text-left leading-snug
                       bg-ink/5 border-ink/10 text-ink-2">
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 21 9 15 13 19 21 11"/>
            <path d="M5 19 V21 H7 M19 11 V13 H21"/>
          </svg>
          <span>Start måling her</span>
        </button>
        <button @click="toggleProximityPanel"
                :aria-expanded="proximityPanelOpen"
                class="px-3 py-2.5 rounded-lg border text-[12px] active:scale-[0.98]
                       flex items-center gap-2 text-left leading-snug transition"
                :class="proximityPanelOpen
                        ? 'bg-sky-500/25 border-sky-400/60 text-sky-100'
                        : 'bg-ink/5 border-ink/10 text-ink-2'">
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="2.5"/>
            <path d="M12 5.5 a6.5 6.5 0 0 1 6.5 6.5 M12 2.5 a9.5 9.5 0 0 1 9.5 9.5"/>
            <path d="M12 18.5 a6.5 6.5 0 0 1 -6.5 -6.5 M12 21.5 a9.5 9.5 0 0 1 -9.5 -9.5"/>
          </svg>
          <span>Nærhetsvarsel</span>
        </button>
      </div>

      <!-- Nærhetsvarsel-config: avstand, varseltype og trigger-adferd.
           Krever aktiv GPS — uten den vises en Start GPS-prompt. -->
      <div v-if="proximityPanelOpen" class="px-4 pt-3">
        <div class="rounded-xl border border-sky-400/30 bg-sky-500/10 p-3">
          <template v-if="userPos.isWatching && ctxTooFarToArm">
            <div class="flex items-start gap-2">
              <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0 text-amber-300 mt-0.5" fill="none"
                   stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>
                <path d="M12 9 v4 M12 17 h.01"/>
              </svg>
              <div class="text-[12px] text-ink leading-snug">
                Du er {{ formatDistance(ctxDistFromUser) }} unna. Nærhetsvarsel er for
                <span class="text-ink font-medium">siste etappe</span> og varsler kun mens
                appen er åpen — aktiver det når du er innen 2 km av målet.
              </div>
            </div>
          </template>
          <template v-else-if="userPos.isWatching">
            <div class="text-[11px] uppercase tracking-wide text-sky-100/80 mb-1.5">Varsle når jeg er innen</div>
            <div class="rutenett rutenett-tre mb-3">
              <button v-for="d in proximity.DISTANCE_OPTIONS" :key="d"
                      @click="proximityCfg.distanceM = d"
                      :aria-pressed="proximityCfg.distanceM === d"
                      class="px-2 py-2 rounded-lg border text-center text-[13px] active:scale-[0.98] transition"
                      :class="proximityCfg.distanceM === d
                              ? 'bg-sky-500/30 border-sky-300/70 text-ink font-semibold'
                              : 'bg-ink/5 border-ink/10 text-ink-3'">
                {{ d }} m
              </button>
            </div>

            <div class="text-[11px] uppercase tracking-wide text-sky-100/80 mb-1.5">Varseltype</div>
            <div class="rutenett mb-3">
              <button @click="proximityCfg.sound = !proximityCfg.sound"
                      :aria-pressed="proximityCfg.sound"
                      class="px-2 py-2 rounded-lg border text-center text-[12px] active:scale-[0.98] transition flex items-center justify-center gap-1.5"
                      :class="proximityCfg.sound
                              ? 'bg-sky-500/30 border-sky-300/70 text-ink font-medium'
                              : 'bg-ink/5 border-ink/10 text-ink-3'">
                <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor"
                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 5 L6 9 H2 v6 h4 l5 4 Z"/>
                  <path d="M15.5 8.5 a5 5 0 0 1 0 7 M18.5 6 a9 9 0 0 1 0 12"/>
                </svg>
                Lyd
              </button>
              <button @click="proximityCfg.vibration = !proximityCfg.vibration"
                      :aria-pressed="proximityCfg.vibration"
                      class="px-2 py-2 rounded-lg border text-center text-[12px] active:scale-[0.98] transition flex items-center justify-center gap-1.5"
                      :class="proximityCfg.vibration
                              ? 'bg-sky-500/30 border-sky-300/70 text-ink font-medium'
                              : 'bg-ink/5 border-ink/10 text-ink-3'">
                <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor"
                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="8" y="4" width="8" height="16" rx="1.5"/>
                  <path d="M3 9 v6 M21 9 v6"/>
                </svg>
                Vibrering
              </button>
            </div>

            <div class="text-[10px] text-sky-100/70 leading-snug mb-3">
              Virker mens appen er åpen og GPS er på — kan ikke varsle i bakgrunnen. Skjermen
              holdes automatisk våken sammenhengende mens varselet er aktivt (uavhengig av
              «Hold skjerm våken»-bryteren). Alarmen ringer til du avbryter den.
            </div>

            <button @click="armProximityAlert"
                    class="w-full px-3 py-2.5 rounded-lg bg-sky-500 text-white text-[13px] font-semibold
                           active:scale-[0.98] transition flex items-center justify-center gap-2">
              <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
                   stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 8 a6 6 0 0 0 -12 0 c0 7 -3 9 -3 9 h18 s-3 -2 -3 -9"/>
                <path d="M13.7 21 a2 2 0 0 1 -3.4 0"/>
              </svg>
              Aktiver varsel
            </button>
          </template>
          <template v-else>
            <div class="text-[12px] text-ink-2 mb-2 leading-snug">
              Nærhetsvarsel krever aktiv GPS — start posisjonering for å varsle når du nærmer deg stedet.
            </div>
            <button @click="startPositioning"
                    class="w-full px-3 py-2.5 rounded-lg bg-sky-500 text-white text-[13px] font-semibold
                           active:scale-[0.98] transition">
              Start GPS
            </button>
          </template>
        </div>
      </div>

      <!-- Nærmeste POI relativt til DETTE punktet. Highlighter med rosa
           puls-ring (samme som søk). Knappen gråes ut når kartet ikke har
           typen (f.eks. ingen holdeplass i utsnittet). -->
      <div class="px-4 pt-4 pb-1 text-ink-3 text-[10px] uppercase tracking-wide">
        Nærmeste herfra
      </div>
      <div class="px-4 pb-1 rutenett rutenett-tre">
        <button @click="nearestPoiFromPoint('parkering')" :disabled="!poiCounts.parkering"
                class="flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-lg border transition
                       bg-ink/5 border-ink/10 text-ink-2 active:scale-[0.98]
                       disabled:opacity-35 disabled:active:scale-100">
          <span class="w-7 h-7 rounded-md bg-[#1f5d8a] text-white text-[13px] font-bold
                       flex items-center justify-center shrink-0">P</span>
          <span class="text-[11px] text-center leading-snug">Parkering</span>
        </button>
        <button @click="nearestPoiFromPoint('toalett')" :disabled="!poiCounts.toalett"
                class="flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-lg border transition
                       bg-ink/5 border-ink/10 text-ink-2 active:scale-[0.98]
                       disabled:opacity-35 disabled:active:scale-100">
          <span class="w-7 h-7 rounded-md bg-[#1f5d8a] text-white text-[9px] font-bold
                       flex items-center justify-center shrink-0">WC</span>
          <span class="text-[11px] text-center leading-snug">Toalett</span>
        </button>
        <button @click="nearestPoiFromPoint('holdeplass')" :disabled="!poiCounts.holdeplass"
                class="flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-lg border transition
                       bg-ink/5 border-ink/10 text-ink-2 active:scale-[0.98]
                       disabled:opacity-35 disabled:active:scale-100">
          <span class="w-7 h-7 rounded-md bg-[#1f5d8a] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" class="w-4 h-4" fill="#fff">
              <path d="M6 3 h12 a2 2 0 0 1 2 2 v9 a2 2 0 0 1 -2 2 v1.5 a1 1 0 0 1 -2 0 V18 H8 v1.5 a1 1 0 0 1 -2 0 V16 a2 2 0 0 1 -2 -2 V5 a2 2 0 0 1 2 -2 Z"/>
              <rect x="6.5" y="6" width="11" height="5" rx="0.6" fill="#1f5d8a"/>
              <circle cx="8.5" cy="14" r="1.2" fill="#1f5d8a"/>
              <circle cx="15.5" cy="14" r="1.2" fill="#1f5d8a"/>
            </svg>
          </span>
          <span class="text-[11px] text-center leading-snug">Buss / tog</span>
        </button>
      </div>

      <!-- Plasser annotering — kun for bruker-kart, og ikke mens
           sporing/måling pågår. -->
      <template v-if="ctxCanAnnotate">
        <div class="px-4 pt-4 pb-1 text-ink-3 text-[10px] uppercase tracking-wide">
          Plasser annotering
        </div>
        <div class="px-4 pb-4 rutenett">
          <button v-for="s in ANNOTATION_SYMBOLS" :key="s.code"
                  @click="onPlaceAnnotationFromContext(s.symbolKey)"
                  class="px-3 py-2 rounded-lg border text-[12px] active:scale-[0.98]
                         flex items-center gap-2 bg-ink/5 border-ink/10 text-ink-2">
            <AnnotationIcon :symbol-key="s.symbolKey"/>
            <span class="min-w-0 text-left leading-snug">{{ s.label }}</span>
          </button>
        </div>
      </template>
      <div v-else class="px-4 pt-3 pb-4 text-[10px] text-ink-4 leading-snug">
        <template v-if="ctxBusy">
          Avslutt pågående {{ measureMode ? 'måling' : 'sporing' }} for flere valg.
        </template>
      </div>
      </div>

      <!-- Blått oppdagbarhets-tips: vises kun når arket åpnes via Info-snarveien
           (ikke ved faktisk long-press).

           MINIMERES, LUKKES IKKE (v6.3.12). Det hadde en X som gjorde tipset borte
           for ALLTID, og Info-snarveien er den eneste veien hit — så et trykk i
           farta var en avgjørelse man ikke kunne angre. Nå legges det sammen til
           én linje, og valget huskes i localStorage. Hele stripa er knappen, ikke
           bare pila: et sammenlagt tips på én linje er et lite mål, og det er
           ingenting annet å trykke på der. -->
      <div v-if="showInfoTip" class="px-4 pt-3">
        <!-- Tipset er den lengste teksten i arket og skal følge
             tekststørrelse-valget som resten (v6.5.32). Zoomen ligger på
             KORTET og ikke på `px-4`-wrapperen: polstringen utenfor er margen
             mot skjermkanten, og den skal stå stille når teksten vokser.

             `<details>` og ikke knapp + `v-if` (v6.5.78): dette er en ekte
             disclosure — stripa står over innholdet sitt, og innholdet er ren
             tekst. Da gjør nettleseren jobben: tastatur, utvidet/sammenlagt
             annonsert av seg selv, og — det som faktisk er nytt — Ctrl+F
             finner teksten og ÅPNER tipset for å vise treffet. Markøren må
             skjules i to nettlesere (`list-none` for standarden, `::-webkit-
             details-marker` for WebKit); glipper den ene, står det en trekant
             foran «Tips» i akkurat den nettleseren. -->
        <details class="group rounded-lg bg-sky-500/15 border border-sky-400/40 text-sky-100/95
                        text-[12px] leading-snug" :style="{ zoom: uiTextScale }"
                 :open="!infoTipMinimized" @toggle="onTipsToggle">
          <summary class="flex items-center gap-2.5 px-3 py-2 cursor-pointer select-none
                          list-none [&::-webkit-details-marker]:hidden active:scale-[0.99]
                          focus-visible:outline-2 focus-visible:outline-offset-2
                          focus-visible:outline-sky-300 rounded-lg">
            <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 text-sky-300" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                 aria-hidden="true">
              <circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/>
              <line x1="12" y1="8" x2="12" y2="8"/>
            </svg>
            <span class="flex-1 min-w-0 font-semibold">Tips</span>
            <!-- Pila peker NED når tipset er sammenlagt (trykk for å åpne) og OPP
                 når det står åpent — samme retning som i skuffene ellers. -->
            <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 text-sky-100/70 transition-transform
                        group-open:rotate-180" fill="none" stroke="currentColor"
                 stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </summary>
          <div class="px-3 pb-2.5 pl-[2.375rem]">
            <p>
              Du kan trykke-og-holde et par sekunder i kartet for å åpne infopanelet
              du ser her. Ett trykk på tomt kart rydder bort knappene, og ett til
              henter dem tilbake. Vil du finjustere strek eller relieff, drar du
              håndtaket på snarveiene nederst helt opp — eller trykker på knappen «Stil».
            </p>
            <!-- Kun for inviterte (chat-token i localStorage) — uinviterte skal
                 ikke se at funksjonen finnes, som for FAB-en. -->
            <p v-if="harChat" class="mt-2.5">
              <span class="font-semibold">Chat:</span> du har tilgang til Lende-chat —
              trykk på Lende-knappen nede til høyre og spør med egne ord. «Hvor mange km sti er det
              her?», «gå en tur fra parkeringa til toppen» eller «lag et kart over
              Sirikjerke» — den finner stedene i kartet, tegner ruta og regner ut
              lengde, stigning og gangtid for deg.
            </p>
          </div>
        </details>
      </div>

      <!-- Detalj-inset: roambart 500×500 m utsnitt (start 250 m) med alle
           detaljer (dybdetall, dybdekurver, sjø-POI) avslørt. Pan + zoom,
           ingen rotasjon. Fungerer uten GPS. Vises KUN når skuffen er
           maksimert — ellers ser man samme utsnitt/crosshair dobbelt (kartet
           bak + minikartet).

           OG ALDRI I LIGGENDE (v7.8.32). Der er maksimert den ENESTE stillingen
           (se useLiggende.js), så «kun maksimert» ville betydd «alltid» — og
           insetet er en kvadratisk boks på 90 % av bredden i en skuff som har
           355 px å gi. Det er nettopp den dobbelt-visningen regelen over finnes
           for å unngå, bare uten en stilling å vike til. -->
      <div v-if="contextDrawer.isMaximized.value && !erLiggende" class="px-4 pt-3">
        <!-- Etikettene skalerer, selve insetet gjør det ikke: det er et kart,
             ikke tekst, og har sin egen `aspect`-boks. -->
        <!-- `flex-wrap` (v6.5.77): ved 200 % får ikke «Detaljer · 500 × 500 m»
             og gest-hintet plass på samme linje, og uten bryting delte begge
             seg midt i seg selv — to ord over hverandre i hver ende. Hintet
             faller nå ned på en egen linje i stedet. -->
        <div class="flex flex-wrap items-baseline justify-between gap-x-2 mb-1"
             :style="{ zoom: uiTextScale }">
          <span class="text-[10px] uppercase tracking-wide text-ink-4">
            Detaljer · {{ DETAIL_INSET_M }} × {{ DETAIL_INSET_M }} m
          </span>
          <!-- Gest-bryteren (v7.8.5). Hintet var en påstand — insetet TOK
               draget, også det loddrette, så et forsøk på å rulle videre i
               arket zoomet mini-kartet i stedet. Nå er hintet etiketten til
               bryteren som slår gestene på, og AV er standard: da lar insetet
               draget gå videre til arket. -->
          <label class="flex items-center gap-1.5 cursor-pointer select-none">
            <span class="text-[10px] text-ink-4">dra · knip for zoom</span>
            <button type="button" role="switch" :aria-checked="insetGester"
                    @click="onSettInsetGester(!insetGester)"
                    class="relative w-9 h-5 rounded-full transition-colors shrink-0"
                    :class="insetGester ? 'bg-emerald-500' : 'bg-ink/15'">
              <span class="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all"
                    :class="insetGester ? 'left-[1.125rem]' : 'left-0.5'" />
            </button>
          </label>
        </div>
        <!-- `relative` bærer krysshår-knappen; `touch-none` følger bryteren, for
             den er nettopp det som hindrer arket i å rulle under fingeren. -->
        <div class="relative w-[90%] max-w-[380px] mx-auto">
          <div :ref="setInsetEl"
               class="aspect-[16/9] rounded-lg overflow-hidden
                      border border-ink/10 bg-[#fefae0]"
               :class="insetGester ? 'touch-none' : ''"></div>
          <!-- Veien tilbake til utsnittet insetet åpnet med — det røde krysset
               midt i bildet. Den vises bare med gestene på: uten dem kan man
               ikke ha flyttet noe, og en knapp som ikke gjør noe er verre enn
               ingen knapp. Kvadratisk og 28 px: den ligger OPPÅ kartet, så den
               skal ta minst mulig av det. -->
          <button v-if="insetGester" type="button" @click="onTilbakestillInset"
                  aria-label="Sentrer detaljkartet på punktet"
                  class="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-md flex items-center
                         justify-center bg-surface/90 border border-ink/15 text-ink-2
                         shadow active:scale-90 transition">
            <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
                 stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="6"/>
              <line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/>
              <line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>
            </svg>
          </button>
        </div>
        <!-- Kart-fakta og kilde-fakta (v7.8.5): de sto i arkets header, over
             koordinatene man faktisk kom hit for. Målestokk, ekvidistanse,
             ISOM-variant og DEM-kilde beskriver ARKET og ikke punktet — de
             hører til detaljbildet, ikke til oppslaget. -->
        <div v-if="printScaleLabel || equidistanceLabel || mapSourceLabel"
             class="mt-1.5 text-[10px] text-ink-4 tabular-nums leading-snug"
             :style="{ zoom: uiTextScale }">
          <div v-if="printScaleLabel || equidistanceLabel">
            <span v-if="printScaleLabel">{{ printScaleLabel }}</span>
            <span v-if="printScaleLabel && equidistanceLabel"> · </span>
            <span v-if="equidistanceLabel">{{ equidistanceLabel }}</span>
          </div>
          <div v-if="mapSourceLabel">{{ mapSourceLabel }}</div>
        </div>
      </div>

      <!-- Tekst-info-blokk: skaleres av tekststørrelse-kontrollen (zoom). -->
      <div :style="{ zoom: uiTextScale }">
      <!-- Info-seksjon: høyde / sted / sti / avstand-fra-deg -->
      <div class="px-4 pt-3 space-y-1.5">
        <!-- Innsjø med ekte data fra NVE Innsjødatabase (+ HydAPI sanntid). -->
        <template v-if="lakeQuery?.status === 'done'">
          <div class="flex items-baseline gap-2 text-[12px]">
            <span class="text-ink-4 w-20 shrink-0">Vannflate</span>
            <span class="text-ink font-medium tabular-nums">
              {{ Math.round(lakeQuery.lake.hoyde) }} moh<template v-if="lakeQuery.lake.navn"><span class="text-ink-3 font-normal"> · {{ lakeQuery.lake.navn }}</span></template>
            </span>
          </div>
          <!-- Dyp (bathymetri) — kun for oppmålte innsjøer. -->
          <div v-if="lakeQuery.lake.maxDybde != null"
               class="flex items-baseline gap-2 text-[12px]">
            <span class="text-ink-4 w-20 shrink-0">Dyp</span>
            <span class="text-ink tabular-nums">
              maks {{ Math.round(lakeQuery.lake.maxDybde) }} m<template v-if="lakeQuery.lake.midDybde != null"><span class="text-ink-3"> · snitt {{ Math.round(lakeQuery.lake.midDybde) }} m</span></template>
            </span>
          </div>
          <!-- Areal / volum når NVE har det. -->
          <div v-if="lakeQuery.lake.arealKm2 != null || lakeQuery.lake.volumMillM3 != null"
               class="flex items-baseline gap-2 text-[12px]">
            <span class="text-ink-4 w-20 shrink-0">Areal</span>
            <span class="text-ink-2 tabular-nums">
              <template v-if="lakeQuery.lake.arealKm2 != null">{{ formatAreaKm2(lakeQuery.lake.arealKm2) }} km²</template><template v-if="lakeQuery.lake.volumMillM3 != null"><span class="text-ink-3"><template v-if="lakeQuery.lake.arealKm2 != null"> · </template>{{ formatVolum(lakeQuery.lake.volumMillM3) }}</span></template>
            </span>
          </div>
          <!-- Regulert vannkraftmagasin. -->
          <div v-if="lakeQuery.lake.magasin"
               class="flex items-baseline gap-2 text-[12px]">
            <span class="text-ink-4 w-20 shrink-0">Magasin</span>
            <span class="text-ink-2">
              Regulert<template v-if="lakeQuery.lake.magasin.navn"><span class="text-ink-3"> · {{ lakeQuery.lake.magasin.navn }}</span></template>
            </span>
          </div>
          <!-- Sanntid fra HydAPI (vannstand / temperatur) når tilgjengelig. -->
          <div v-if="lakeQuery.live?.waterLevel"
               class="flex items-baseline gap-2 text-[12px]">
            <span class="text-ink-4 w-20 shrink-0">Vannstand</span>
            <span class="text-ink-2 tabular-nums">
              {{ lakeQuery.live.waterLevel.value.toFixed(2) }} moh<span class="text-ink-4"> · {{ lakeQuery.live.stationName }}</span>
            </span>
          </div>
          <div v-if="lakeQuery.live?.waterTemp"
               class="flex items-baseline gap-2 text-[12px]">
            <span class="text-ink-4 w-20 shrink-0">Vanntemp</span>
            <span class="text-ink-2 tabular-nums">{{ lakeQuery.live.waterTemp.value.toFixed(1) }} °C</span>
          </div>
        </template>
        <!-- Vann, men NVE ennå ikke svart. -->
        <div v-else-if="contextMenuInfo.isWater && lakeQuery?.status === 'loading'"
             class="flex items-baseline gap-2 text-[12px]">
          <span class="text-ink-4 w-20 shrink-0">Vannflate</span>
          <span class="text-ink-4">henter innsjøhøyde …</span>
        </div>
        <!-- Vann, men NVE har ingen registrert innsjøhøyde her (eller var
             utilgjengelig) — ærlig svar, aldri en falsk 0. -->
        <div v-else-if="contextMenuInfo.isWater"
             class="flex items-baseline gap-2 text-[12px]">
          <span class="text-ink-4 w-20 shrink-0">Høyde</span>
          <span class="text-ink-2">
            Vannflate-høyde ikke tilgjengelig
          </span>
        </div>
        <!-- Land: DEM-høyde. -->
        <div v-else-if="contextMenuInfo.elevationM != null"
             class="flex items-baseline gap-2 text-[12px]">
          <span class="text-ink-4 w-20 shrink-0">Høyde</span>
          <span class="text-ink font-medium tabular-nums">
            {{ Math.round(contextMenuInfo.elevationM) }} moh
          </span>
        </div>
        <div v-if="contextMenuInfo.place"
             class="flex items-baseline gap-2 text-[12px]">
          <span class="text-ink-4 w-20 shrink-0">{{ contextMenuInfo.place.onFeature ? 'Sted' : 'Nærmest' }}</span>
          <span class="text-ink truncate">
            {{ contextMenuInfo.place.name }}
            <span v-if="!contextMenuInfo.place.onFeature" class="text-ink-3 tabular-nums">
              · {{ formatDistanceM(contextMenuInfo.place.distM) }}
            </span>
          </span>
        </div>
        <div v-if="contextMenuInfo.fromUser"
             class="flex items-baseline gap-2 text-[12px]">
          <span class="text-ink-4 w-20 shrink-0">Fra deg</span>
          <span class="text-ink">
            {{ contextMenuInfo.fromUser.compass }}
            <span class="text-ink-3 tabular-nums">
              · {{ formatDistanceM(contextMenuInfo.fromUser.distM) }}
            </span>
          </span>
        </div>
        <div v-if="mapDataLabel" class="flex items-baseline gap-2 text-[12px]">
          <span class="text-ink-4 w-20 shrink-0">Kartdata</span>
          <span class="text-ink tabular-nums">{{ mapDataLabel }}</span>
        </div>
        <!-- Vær fra MET Norway. Nedbøren skriver PERIODEN med («0,4 mm/1 t» vs
             «/6 t») fordi MET slutter å levere 1-times-oppløsning etter et
             døgn-to, og «4,8 mm» uten periode leser som mm/time. -->
        <div v-if="vaerQuery?.status === 'done'" class="flex items-baseline gap-2 text-[12px]">
          <span class="text-ink-4 w-20 shrink-0">Vær</span>
          <span class="text-ink flex items-baseline gap-1.5 min-w-0">
            <VaerIkon :symbol="vaerQuery.naa.symbol" :size="18" class="self-center -my-0.5"/>
            <span v-if="vaerQuery.naa.temperaturC != null" class="font-medium tabular-nums">
              {{ Math.round(vaerQuery.naa.temperaturC) }} °C
            </span>
            <span v-if="vaerQuery.naa.nedborMm" class="text-ink-3 tabular-nums">
              · {{ vaerQuery.naa.nedborMm.toFixed(1).replace('.', ',') }} mm/{{ vaerQuery.naa.nedborTimer }} t
            </span>
          </span>
        </div>
        <!-- Vind har sin EGEN merkede rad (v5.21.2). Den lå til v5.21.1 dempet
             bak et «·» på vær-linja over, sammen med nedbøren, og var i praksis
             ikke til å finne — eieren testet i felt og så den ikke. Vind er det
             turgåeren faktisk planlegger etter, så den fortjener samme form som
             Vannstand og Vanntemp: merkelapp til venstre, verdi i full styrke.
             Retningen står med himmelretning fordi «210°» ikke er noe man leser
             i farten; grader beholdes i title for den som vil ha tallet. -->
        <div v-if="vaerQuery?.status === 'done' && vaerQuery.naa.vindMs != null"
             class="flex items-baseline gap-2 text-[12px]">
          <span class="text-ink-4 w-20 shrink-0">Vind</span>
          <span class="text-ink font-medium tabular-nums">
            {{ vaerQuery.naa.vindMs.toFixed(1).replace('.', ',') }} m/s<template
              v-if="vindFra(vaerQuery.naa.vindRetningGrader)"><span
                class="text-ink-3 font-normal"
                :title="`Vind fra ${Math.round(vaerQuery.naa.vindRetningGrader)}°`">
              · fra {{ vindFra(vaerQuery.naa.vindRetningGrader) }}</span></template>
          </span>
        </div>
        <div v-else-if="vaerQuery?.status === 'loading'"
             class="flex items-baseline gap-2 text-[12px]">
          <span class="text-ink-4 w-20 shrink-0">Vær</span>
          <span class="text-ink-4">henter værvarsel …</span>
        </div>
        <!-- Ærlig svar framfor et oppdiktet vær. Samme regel som vannflate-høyden. -->
        <div v-else-if="vaerQuery?.status === 'error'"
             class="flex items-baseline gap-2 text-[12px]">
          <span class="text-ink-4 w-20 shrink-0">Vær</span>
          <span class="text-ink-2">Værvarsel ikke tilgjengelig</span>
        </div>
        <!-- Lisenskravet: MET-data krever synlig attribusjon (NLOD / CC BY 4.0).
             Den står her og i /om — fjernes den, bryter vi lisensen. -->
        <div v-if="vaerQuery?.status === 'done'" class="text-[10px] text-ink-4 pl-[5.5rem]">
          Værdata fra MET Norway
        </div>
      </div>

      <!-- Nasjonalpark: vises når kartet helt eller delvis dekker en park.
           Til forskjell fra verneområde-boksen henger den IKKE på long-press-
           punktet — parken er en egenskap ved arket, ikke ved punktet, og
           tegnes ikke i kartet. Data kommer fra det bundlede park-datasettet
           (OSM-import av Naturbase). Det offisielle nasjonalpark-merket er
           varemerkebeskyttet og brukes IKKE — derfor et eget fjell-ikon. -->
      <div v-if="nasjonalparker.length" class="px-4 pt-3 space-y-2">
        <div v-for="park in nasjonalparker" :key="park.navn"
             class="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 space-y-2">
          <div class="flex items-start gap-3">
            <svg viewBox="0 0 24 24" class="w-4 h-4 mt-0.5 shrink-0 text-emerald-300" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m8 3 4 8 5-5 5 15H2L8 3z"/>
            </svg>
            <div class="min-w-0">
              <div class="text-emerald-100 font-semibold text-[13px] leading-tight">{{ park.navn }}</div>
              <div v-if="park.altNavn" class="text-emerald-200/70 text-[11px] italic">{{ park.altNavn }}</div>
              <div class="text-emerald-200/80 text-[11px]">Nasjonalpark</div>
            </div>
          </div>
          <div class="space-y-1 text-[12px]">
            <div v-if="park.vernedato" class="flex items-baseline gap-2">
              <span class="text-emerald-200/55 w-20 shrink-0">Vernet</span>
              <span class="text-emerald-50 tabular-nums">{{ formatVernedato(park.vernedato) }}</span>
            </div>
            <div v-if="park.forvaltning" class="flex items-baseline gap-2">
              <span class="text-emerald-200/55 w-20 shrink-0">Forvaltning</span>
              <span class="text-emerald-50/90 truncate">{{ park.forvaltning }}</span>
            </div>
          </div>
          <a v-if="park.faktaarkUrl" :href="park.faktaarkUrl" :target="eksternTarget" rel="noopener"
             class="inline-block text-[11px] text-emerald-300 underline underline-offset-2">
            Naturbase faktaark ↗
          </a>
        </div>
      </div>

      <!-- Verneområde: Naturbase-metadata + GBIF-arter + Wikipedia.
           Vises kun når long-press traff et verneområde. -->
      <div v-if="verneQuery?.status === 'done'" class="px-4 pt-3">
        <div class="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 space-y-2">
          <div class="flex items-start gap-2">
            <svg viewBox="0 0 24 24" class="w-4 h-4 mt-0.5 shrink-0 text-emerald-300" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6"/>
            </svg>
            <div class="min-w-0">
              <div class="text-emerald-100 font-semibold text-[13px] leading-tight">
                {{ verneQuery.area.navn }}
              </div>
              <div v-if="verneQuery.area.verneform" class="text-emerald-200/80 text-[11px]">
                {{ verneQuery.area.verneform }}
              </div>
            </div>
          </div>

          <div class="space-y-1 text-[12px]">
            <div v-if="verneQuery.area.vernedato" class="flex items-baseline gap-2">
              <span class="text-emerald-200/55 w-20 shrink-0">Vernet</span>
              <span class="text-emerald-50 tabular-nums">{{ formatVernedato(verneQuery.area.vernedato) }}</span>
            </div>
            <div v-if="verneQuery.area.arealKm2 != null" class="flex items-baseline gap-2">
              <span class="text-emerald-200/55 w-20 shrink-0">Areal</span>
              <span class="text-emerald-50 tabular-nums">{{ formatAreaKm2(verneQuery.area.arealKm2) }} km²</span>
            </div>
            <div v-if="verneQuery.area.forvaltning" class="flex items-baseline gap-2">
              <span class="text-emerald-200/55 w-20 shrink-0">Forvaltning</span>
              <span class="text-emerald-50/90 truncate">{{ verneQuery.area.forvaltning }}</span>
            </div>

            <!-- Observerte rødlistearter: arter med GBIF-funn innenfor
                 verneområde-polygonet, snittet mot Norsk rødliste 2021.
                 IKKE vernegrunnlaget/verneforskriften — derfor kan streif-
                 observasjoner (f.eks. en lomvi på en innlands-øy) dukke opp.
                 Trykk en kategori (CR/EN/VU/NT) for å folde ut artene,
                 gruppert etter dyre-/plantegruppe. -->
            <div v-if="verneQuery.species === 'loading'" class="flex items-baseline gap-2">
              <span class="text-emerald-200/55 w-20 shrink-0">Rødlistet</span>
              <span class="text-emerald-200/50">vurderer arter …</span>
            </div>
            <template v-else-if="verneQuery.species && verneQuery.species.redListNo && verneQuery.species.redListNo.count > 0">
              <div class="flex items-baseline gap-2">
                <span class="text-emerald-200/70 font-medium">Observerte rødlistearter</span>
                <span class="text-rose-200 tabular-nums shrink-0">· {{ formatCount(verneQuery.species.redListNo.count) }}</span>
              </div>
              <!-- Klikkbare kategori-chips -->
              <div class="flex flex-wrap gap-1.5">
                <button v-for="c in redListCats(verneQuery.species.redListNo.byCategory)" :key="c.code"
                        type="button" :title="c.label" @click="toggleRedCat(c.code)"
                        class="px-2 py-0.5 rounded-md border text-[11px] tabular-nums transition"
                        :class="[c.cls, expandedRedCat === c.code ? 'ring-1 ring-ink/50' : '']">
                  {{ c.code }} {{ verneQuery.species.redListNo.byCategory[c.code] }}
                </button>
              </div>
              <!-- Utvidet, gruppert artsliste for valgt kategori -->
              <div v-if="expandedRedCat" class="pr-1 pt-1 space-y-2">
                <div v-for="grp in redListGroups(verneQuery.species.redListNo, expandedRedCat)" :key="grp.group">
                  <div class="text-emerald-200/70 text-[11px] font-medium">
                    {{ grp.group }} <span class="text-emerald-200/40">· {{ grp.species.length }}</span>
                  </div>
                  <ul class="mt-0.5 space-y-0.5">
                    <li v-for="sp in grp.species" :key="sp.key" class="leading-snug text-[11px]">
                      <span v-if="sp.vern" class="text-emerald-50">{{ sp.vern }}</span><span
                            class="text-emerald-200/55 italic">{{ sp.vern ? ' · ' : '' }}{{ sp.sci }}</span>
                    </li>
                  </ul>
                </div>
                <div v-if="!verneQuery.species.redListNo.species || verneQuery.species.redListNo.species.length === 0"
                     class="text-emerald-200/45 text-[11px] italic">
                  Artsnavn oppdateres ved neste datagenerering.
                </div>
              </div>
            </template>
            <div v-else-if="verneQuery.species" class="flex items-baseline gap-2">
              <span class="text-emerald-200/55 w-20 shrink-0">Rødlistet</span>
              <span class="text-emerald-200/50">ingen observerte rødlistearter</span>
            </div>
          </div>

          <!-- Leksikon-ingress (SNL foretrukket, Wikipedia fallback) -->
          <div v-if="verneQuery.wiki && verneQuery.wiki !== 'loading' && verneQuery.wiki.extract"
               class="text-[12px] text-emerald-50/80 leading-snug border-t border-emerald-400/15 pt-2">
            {{ verneQuery.wiki.extract }}
          </div>

          <!-- Lenker -->
          <div class="flex flex-wrap gap-2 pt-0.5">
            <a v-if="verneQuery.area.faktaarkUrl" :href="verneQuery.area.faktaarkUrl" :target="eksternTarget" rel="noopener"
               class="px-2.5 py-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 text-emerald-100 text-[11px]">
              Naturbase faktaark ↗
            </a>
            <a v-if="verneQuery.wiki && verneQuery.wiki !== 'loading'" :href="verneQuery.wiki.url"
               :target="eksternTarget" rel="noopener"
               class="px-2.5 py-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 text-emerald-100 text-[11px]">
              {{ sourceLabel(verneQuery.wiki.source) }} ↗
            </a>
            <span v-else
               class="px-2.5 py-1.5 rounded-lg border border-emerald-400/15 bg-emerald-500/5 text-emerald-100/35 text-[11px] cursor-not-allowed"
               :title="verneQuery.wiki === 'loading' ? 'Søker i leksika …' : 'Ingen leksikon-artikkel funnet'">
              Oppslag {{ verneQuery.wiki === 'loading' ? '…' : '—' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Nærmeste sted med leksikon-artikkel (Wikipedia-geosearch finner og
           lokaliserer; SNL foretrukket for tekst) — uavhengig av verneområde.
           Fakta om innsjø/fjelltopp/grend/elv/stedsnavn. -->
      <div v-if="placeWikiCard" class="px-4 pt-3">
        <div class="rounded-xl border border-sky-400/25 bg-sky-500/8 p-3 space-y-2">
          <div class="flex items-start gap-2">
            <svg viewBox="0 0 24 24" class="w-4 h-4 mt-0.5 shrink-0 text-sky-300" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <div class="min-w-0 flex-1">
              <div class="text-sky-100 font-semibold text-[13px] leading-tight">
                {{ placeWikiCard.title }}
              </div>
              <div v-if="placeWikiCard.distanceM != null" class="text-sky-200/70 text-[11px] tabular-nums">
                {{ formatDistanceM(placeWikiCard.distanceM) }} herfra
              </div>
            </div>
          </div>
          <div v-if="placeWikiCard.extract" class="text-[12px] text-sky-100/80 leading-snug">
            {{ placeWikiCard.extract }}
          </div>
          <div v-if="placeWikiCard.url" class="pt-0.5 flex flex-wrap items-center gap-2">
            <a :href="placeWikiCard.url" :target="eksternTarget" rel="noopener"
               class="inline-block px-2.5 py-1.5 rounded-lg border border-sky-400/30 bg-sky-500/10 text-sky-100 text-[11px]">
              {{ sourceLabel(placeWikiCard.source) }} ↗
            </a>
            <!-- Sekundær: lenke til den overordnede «første del»-artikkelen
                 (selve stedet) når den har et eget oppslag. Ofte vil man lese
                 begge — f.eks. både «Hjerkinn stasjon» og «Hjerkinn». -->
            <a v-if="placeWikiCard.secondary?.url" :href="placeWikiCard.secondary.url"
               :target="eksternTarget" rel="noopener"
               class="inline-block px-2.5 py-1.5 rounded-lg border border-sky-400/20 bg-ink/5 text-sky-100/80 text-[11px]">
              {{ placeWikiCard.secondary.title }} ({{ sourceLabel(placeWikiCard.secondary.source) }}) ↗
            </a>
          </div>
        </div>
      </div>

      <!-- NiN-naturtyper (Miljødirektoratet) — uavhengig av verneområde. -->
      <div v-if="naturtypeQuery?.status === 'done'" class="px-4 pt-3">
        <div class="rounded-xl border border-lime-400/25 bg-lime-500/8 p-3 space-y-2">
          <div class="flex items-center gap-2">
            <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 text-lime-300" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22c4-2 7-6 7-11a7 7 0 0 0-14 0c0 5 3 9 7 11Z"/>
              <path d="M12 22V8"/>
              <path d="M9 12l3-3 3 3"/>
            </svg>
            <div class="text-lime-100 font-semibold text-[12px] uppercase tracking-wide">Naturtype (NiN)</div>
          </div>
          <div v-for="(nt, i) in naturtypeQuery.items" :key="nt.id ?? i"
               class="space-y-0.5" :class="i > 0 ? 'border-t border-lime-400/12 pt-1.5' : ''">
            <div class="flex items-baseline gap-2 flex-wrap">
              <span class="text-lime-50 text-[13px] font-medium leading-tight">{{ nt.naturtype }}</span>
              <span v-if="nt.verdi"
                    class="px-1.5 py-0.5 rounded text-[10px] border leading-none"
                    :class="naturtypeVerdiClass(nt.verdi)">{{ nt.verdi }}</span>
            </div>
            <div v-if="nt.utforming" class="text-lime-200/70 text-[11px] leading-snug">{{ nt.utforming }}</div>
            <div v-if="nt.tilstand" class="text-lime-200/55 text-[11px]">Tilstand: {{ nt.tilstand }}</div>
            <div v-if="nt.navn" class="text-lime-200/45 text-[10px] italic">{{ nt.navn }}</div>
          </div>
        </div>
      </div>

      </div><!-- /zoom-blokk -->
      </div><!-- /scrollbar kropp -->
    </div>
  </div>
</Transition>
</template>

<style scoped>
/* Knapperutene brekker etter PLASS, ikke etter et fast kolonnetall (v6.5.49).
   Hele kroppen ligger i en `zoom`-blokk som følger tekststørrelse-valget, og
   ved 200 % er den effektive bredden halvert — «Del kart og sted» fikk da rundt
   100 px og ble til fire ord under hverandre, «Parkering» til «Par-ke-ring», og
   annoteringene ble klippet til «Kn…».

   `auto-fit` + `minmax` løser det uten et eneste mediespørsmål eller en måling
   i JS: minstebredden er den samme uansett zoom (rem løses fra rot-fonten,
   altså utenfor zoomen, og oppfører seg her som px), så antallet kolonner
   faller av seg selv når plassen blir borte. Minsteverdiene er valgt så det
   fortsatt blir det VANTE antallet ved 100 %: 9.5rem gir to, 6.5rem gir tre. */
.rutenett {
  display: grid;
  gap: 0.5rem;
  grid-template-columns: repeat(auto-fit, minmax(var(--min-kol, 9.5rem), 1fr));
}
.rutenett-tre { --min-kol: 6.5rem; }

.overlay-fade-enter-active, .overlay-fade-leave-active { transition: opacity 0.22s ease; }
.overlay-fade-enter-from, .overlay-fade-leave-to       { opacity: 0; }
.overlay-fade-leave-active { pointer-events: none; }
</style>

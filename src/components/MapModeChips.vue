<script setup>
// Modus-chips og -bannere som ligger oppå kartflaten, skilt ut fra MapView
// v1.0.8: auto-kart-toast, «tegner inn detaljer»-chip, highlight-chip,
// annoteringsmodus-indikator, måleverktøy-readout, stifinner-alert og
// nærhetsvarsel-alert. Composable-objektene (annot/sti/proximity) sendes inn
// som props og leses med .value-idiomet, som ellers i appen. Handlinger som
// involverer andre delsystemer sendes ut som events.
import { computed, ref, watch } from 'vue'
import KartLaster from './KartLaster.vue'
import HakeIkon from './HakeIkon.vue'
import ProfilKnapp from './ProfilKnapp.vue'

const props = defineProps({
  autoMapToast: { type: String, default: '' },
  searchOpen: { type: Boolean, default: false },
  mapCenterStyle: { type: Object, default: () => ({}) },
  // Full-bredde-båndet detalj-chipen sentreres i (`right: <panelbredde>`),
  // delt med snarvei-raden og toastene. `mapCenterStyle` er `left: 50%`, og et
  // absolutt plassert element med `right: auto` får da bare halve viewporten
  // som tilgjengelig bredde (v6.6.1). Chipene som får plass uansett blir i
  // `mapCenterStyle`; denne teksten er lang nok til å bryte, så den kan ikke.
  bandStyle: { type: Object, default: () => ({}) },
  fillingInDetails: { type: Boolean, default: false },
  highlightedFeature: { type: Object, default: null },
  annot: { type: Object, required: true },
  measureMode: { type: [Boolean, String], default: false },
  measureClosed: { type: Boolean, default: false },
  measureStats: { type: Object, default: () => ({ distM: 0, areaM2: 0 }) },
  sti: { type: Object, required: true },
  stiElevationDiffM: { type: Number, default: null },
  stiRouteClimbs: { type: Array, default: () => [] },
  stiSelectedClimb: { type: Object, default: null },
  // { profil, stigning } for den valgte ruta — null uten høydedata.
  ruteprofil: { type: Object, default: null },
  stiProgress: { type: Object, default: null },
  shareState: { type: String, default: 'idle' },
  gpsWatching: { type: Boolean, default: false },
  proximity: { type: Object, required: true },
  // Tekstskala fra hovedmenyen (100–200 %). Settes på TEKSTEN i hver chip og
  // aldri på boksen: polstringen og lukke-krysset skal bli stående (samme regel
  // som SkuffHeader — en zoomet rad dytter X-en ut av skjermen).
  uiTextScale: { type: Number, default: 1 },
  // Snarvei-raden (med «Lende») er skjult mens Stifinneren er aktiv, så
  // turpanelet bærer sin egen vei inn i chatten. Bare med invitasjon.
  chatAktiv: { type: Boolean, default: false },
  // Lagrede stier (v9.0.43): «Lagre» i rute-panelet og følge-pillen.
  kanLagreSti: { type: Boolean, default: false },
  stiLagret: { type: Boolean, default: false },
  // Navnet på den lagrede stien som følges nå — null for en fersk rute.
  fulgtStiNavn: { type: String, default: null },
})
const emit = defineEmits([
  'clearHighlight', 'stopMeasure',
  'selectRoute', 'removeVia', 'beginAddVia', 'cancelStifinner',
  'followRoute', 'stopFollowing', 'shareRoundTrip', 'startGps', 'open3d', 'chat', 'lagreSti',
  'stiMinimert', 'profil',
])

// Boksene har prosent-tak på bredden, og teksten i dem vokser med skalaen —
// et fast tak ville presset «1,23 km» over to linjer ved 200 %. Taket følger
// derfor skalaen, med 92 % som gulv mot kanten av skjermen.
// Krysset står absolutt i hjørnet og tar ikke en kolonne av panelet; bare
// linjene ved siden av det viker. Delt på skalaen fordi linjene bærer zoom.
const kryssPlass = computed(() => ({ paddingRight: `${20 / (props.uiTextScale || 1)}px` }))
// Med minimer-knappen ved siden av krysset: to 24 px-knapper med 20 px mellom,
// så de 44 px brede trykkflatene ikke overlapper.
const toKnapperPlass = computed(() => ({ paddingRight: `${64 / (props.uiTextScale || 1)}px` }))

function maksBredde(pst) {
  return { maxWidth: `${Math.min(92, pst * (props.uiTextScale || 1))}%` }
}

// Dele-knappens tekst sier hva som deles: en rundtur er en rundtur, men
// Stifinnerens A→B-tur er en sti — «Del rundtur» der var direkte feil.
// Teksten følger ellers delings-tilstanden (native share-sheet på mobil,
// clipboard-fallback på desktop) — samme mønster som drawer-knappene.
const shareLabel = computed(() => ({
  sharing: 'Deler …',
  copied: 'Lenke kopiert',
  error: 'Kunne ikke dele',
}[props.shareState] ?? (props.sti.isLoop.value ? 'Del rundtur' : 'Del sti')))

// Rutevalgene kan legges sammen til en pille, så ruta under panelet er til å
// se. Pilla viser den valgte ruta; en annen velges med et trykk på streken i
// kartet. Tilstanden gjelder bare mens forslagene står.
const RUTE_FARGER = ['#dc2626', '#7c3aed', '#0891b2']
const stiMinimert = ref(false)
const kanMinimereSti = computed(() => props.sti.mode.value === 'showing'
  && !props.sti.error.value && props.sti.routes.value.length > 0)
const valgtForslag = computed(() =>
  props.sti.routes.value[props.sti.selectedRouteIdx.value] ?? props.sti.routes.value[0] ?? null)
watch(kanMinimereSti, (k) => { if (!k) stiMinimert.value = false })
function settStiMinimert(min) {
  stiMinimert.value = min
  emit('stiMinimert', min)
  if (!min) emit('profil', false)
}
// Panelet og profilen deler plassen: den ene legges sammen når den andre åpnes.
function visProfil() {
  if (kanMinimereSti.value) stiMinimert.value = true
  followExpanded.value = false
  emit('profil', true)
}
function visFolgePanel() {
  followExpanded.value = true
  emit('profil', false)
}

// Følg rute-panelet: minimert pill som standard; utvid for detaljer/fremdrift.
const followExpanded = ref(false)
watch(() => props.sti.mode.value, (m) => { if (m !== 'following') followExpanded.value = false })

const followedRoute = computed(() =>
  props.sti.routes.value[props.sti.selectedRouteIdx.value] ?? null)
// GPS-fremdrift regnes som «på ruta» innenfor 75 m (GPS-slingring + snapping).
const onRoute = computed(() => props.stiProgress && props.stiProgress.offRouteM <= 75)

function formatDistance(m) {
  if (!m) return '0 m'
  if (m < 1000) return `${Math.round(m)} m`
  return `${(m / 1000).toFixed(2).replace('.', ',')} km`
}
function formatArea(m2) {
  if (m2 < 10_000) return `${Math.round(m2)} m²`
  if (m2 < 1_000_000) return `${(m2 / 10_000).toFixed(2)} ha`
  return `${(m2 / 1_000_000).toFixed(2)} km²`
}
function formatElevation(m) {
  return `${Math.round(m)} moh`
}
function formatElevationDiff(m) {
  const r = Math.round(m)
  if (r === 0) return '0 m'
  return `${r > 0 ? '+' : '−'}${Math.abs(r)} m`
}
</script>

<template>
  <!-- Auto-kart runtime-toast (offline / «flyttet sentrum» / på-av): fast
       nederst-midt på kartet siden FAB-en er borte. -->
  <Transition name="chip-fade">
    <div v-if="autoMapToast && !searchOpen"
         class="absolute left-1/2 -translate-x-1/2 z-30 px-3 py-2 rounded-2xl
                bg-overlay/90 text-ink text-[12px] font-medium shadow-lg backdrop-blur
                text-center pointer-events-none border border-ink/10
                transition-[left] duration-200"
         :style="[mapCenterStyle, maksBredde(85), { bottom: 'var(--dokk-fri)' }]">
      <span :style="{ zoom: uiTextScale }">{{ autoMapToast }}</span>
    </div>
  </Transition>

  <!-- Terreng-først: kartet viser konturer+relieff straks; chip viser at
       stier og detaljer fylles inn i bakgrunnen (Overpass laster). -->
  <Transition name="chip-fade">
    <div v-if="fillingInDetails && !searchOpen"
         class="absolute top-[var(--ovl-top)] left-0 z-30 px-3 flex justify-center
                pointer-events-none transition-[right] duration-200"
         :style="bandStyle">
      <div class="max-w-full pl-2 pr-3.5 py-1.5 rounded-2xl
                  bg-overlay/90 text-ink text-[12.5px] font-medium shadow-lg backdrop-blur
                  flex items-center gap-2 border border-ink/10">
        <KartLaster />
        <span class="min-w-0" :style="{ zoom: uiTextScale }">Tegner inn stier og detaljer …</span>
      </div>
    </div>
  </Transition>

  <!-- Highlight-chip — vises når et søkeresultat eller ?hl= har satt en
       markør. Tap fjerner highlight og dropper søkemodus. -->
  <Transition name="chip-fade">
    <div v-if="highlightedFeature && !searchOpen"
         class="absolute top-[var(--ovl-top)] left-1/2 -translate-x-1/2 z-30 px-3 py-1.5 rounded-2xl
                modus-panel text-[12px] font-medium
                flex flex-col items-stretch gap-1.5 pointer-events-auto
                transition-[left] duration-200"
         :style="[mapCenterStyle, maksBredde(85)]">
      <div class="flex items-center gap-2 min-w-0">
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5 shrink-0 text-pink-400" fill="none" stroke="currentColor"
             stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="10" r="3"/>
          <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
        </svg>
        <span class="min-w-0 flex flex-col leading-tight" :style="{ zoom: uiTextScale }">
          <span class="truncate font-semibold">{{ highlightedFeature.name }}</span>
          <span v-if="highlightedFeature.sub"
                class="truncate text-[11px] font-normal text-ink-2">{{ highlightedFeature.sub }}</span>
        </span>
        <button @click="$emit('clearHighlight')" aria-label="Fjern markering"
                class="treff-44 w-5 h-5 -mr-1 rounded-full flex items-center justify-center
                       text-ink active:bg-ink/20 shrink-0">
          <svg viewBox="0 0 24 24" class="w-3 h-3" fill="none" stroke="currentColor"
               stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
          </svg>
        </button>
      </div>
      <!-- «Spør Lende» ved markeringen: pillen skjuler snarvei-raden, og
           dermed chat-knappen. Stedet ligger i chat-konteksten (markertSted). -->
      <button v-if="chatAktiv" @click="$emit('chat')" aria-label="Spør Lende om stedet" data-markering-chat
              class="flex items-center gap-1 rounded-full bg-ink/15 px-3 py-1.5
                     text-[11px] font-semibold text-ink active:scale-95 self-center">
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor"
             stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>
        </svg>
        <span :style="{ zoom: uiTextScale }">Spør Lende</span>
      </button>
    </div>
  </Transition>

  <!-- Annoteringsmodus indikator. -->
  <div v-if="annot.isAnnotateMode.value && annot.selectedSymbol.value"
       class="absolute top-[var(--ovl-poi)] right-3 z-20 px-2.5 py-1.5 rounded-md modus-panel
              text-[11px] font-medium pointer-events-none">
    <div :style="{ zoom: uiTextScale }">
      Trykk på kartet for å plassere
      <div class="text-[9px] text-ink-2 mt-0.5">
        Stedsmerke
      </div>
      <button v-if="chatAktiv" @click="$emit('chat')"
              class="pointer-events-auto mt-1.5 w-full flex items-center justify-center gap-1
                     rounded bg-ink/15 px-2 py-1 text-[10px] font-medium active:scale-95">
        <svg viewBox="0 0 24 24" class="w-3 h-3 shrink-0" fill="none" stroke="currentColor"
             stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>
        </svg>
        Spør Lende
      </button>
    </div>
  </div>

  <!-- Måleverktøy-indikator. Live-readout direkte på kartet, top-left (under
       back-knappen) så den ikke ligger bak FAB-stacken. X-knappen avslutter
       målingen direkte fra kartet uten å åpne drawer-en. -->
  <div v-if="measureMode" data-maal-boks
       class="absolute top-[var(--ovl-top)] left-3 z-20 rounded-md modus-panel
              text-[11px] font-medium
              tabular-nums px-3 py-2"
       :style="maksBredde(55)">
    <div class="min-w-0" data-maal-tekst :style="{ zoom: uiTextScale }">
      <div class="text-[9px] uppercase tracking-wide text-ink-3" :style="kryssPlass">Mål</div>
      <div class="text-[13px] font-semibold" :style="kryssPlass">{{ formatDistance(measureStats.distM) }}</div>
      <div v-if="measureClosed" class="text-[11px] text-ink-2">
        {{ formatArea(measureStats.areaM2) }}
      </div>
      <!-- Høyde i første og siste punkt + differansen, samme A→B-tall som
           Stifinneren viser. Står bare når DEM-en har svart på begge punktene. -->
      <div v-if="measureStats.eleDiffM !== null && measureStats.eleDiffM !== undefined"
           class="text-[10px] text-ink-2 tabular-nums">
        A {{ formatElevation(measureStats.eleA) }} · B {{ formatElevation(measureStats.eleB) }}
        <div>Høydeforskjell: {{ formatElevationDiff(measureStats.eleDiffM) }}</div>
      </div>
      <button v-if="chatAktiv" @click="$emit('chat')"
              class="mt-1.5 flex items-center gap-1 rounded bg-ink/15 px-2 py-1
                     text-[10px] font-medium active:scale-95">
        <svg viewBox="0 0 24 24" class="w-3 h-3 shrink-0" fill="none" stroke="currentColor"
             stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>
        </svg>
        Spør Lende
      </button>
    </div>
    <div class="absolute top-1.5 right-0.5" data-panel-kryss>
      <button @click="$emit('stopMeasure')" aria-label="Avslutt måling"
              class="treff-44 w-6 h-6 flex items-center justify-center rounded-md
                     text-ink active:scale-90 active:bg-ink/10">
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
             stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
        </svg>
      </button>
    </div>
  </div>

  <!-- Stifinner-alert (grønn, X-knapp avslutter — samme mønster som måling).
       Snarvei-faser: velg startpunkt → velg mål → ruter funnet. Egen rute-liste
       (tappbar, viser lengde + estimert gangtid). -->
  <div v-if="sti.active.value && kanMinimereSti && stiMinimert" data-sti-panel data-sti-minimert
       class="absolute top-[var(--ovl-top)] left-3 z-20" :style="maksBredde(70)">
    <button @click="settStiMinimert(false)" aria-expanded="false"
            class="treff-44 max-w-full min-h-9 flex items-center gap-1.5 rounded-full modus-panel
                   text-[11px] font-semibold pl-3 pr-2 py-1.5
                   active:scale-[0.97] tabular-nums">
      <span class="w-2.5 h-2.5 rounded-full shrink-0"
            :style="{ background: RUTE_FARGER[sti.selectedRouteIdx.value % 3] }"></span>
      <span class="min-w-0 truncate" :style="{ zoom: uiTextScale }">
        {{ formatDistance(valgtForslag.lengthM) }}
        · {{ sti.estWalkMinutes(valgtForslag.lengthM, stiRouteClimbs[sti.selectedRouteIdx.value]) }} min
        <span class="sr-only">– vis rutevalgene</span>
      </span>
      <svg viewBox="0 0 24 24" class="w-3 h-3 shrink-0" fill="none" stroke="currentColor"
           stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    </button>
  </div>
  <div v-else-if="sti.active.value && sti.mode.value !== 'following'" data-sti-panel
       class="absolute top-[var(--ovl-top)] left-3 z-20 rounded-md modus-panel
              text-[11px] font-medium
              px-3 py-2"
       :style="maksBredde(70)">
    <div class="min-w-0" data-sti-innhold :style="{ zoom: uiTextScale }">
      <div class="text-[9px] uppercase tracking-wide text-ink-3"
           :style="kanMinimereSti ? toKnapperPlass : kryssPlass">
        {{ sti.isLoop.value ? 'Rundtur' : 'Stifinner' }}
      </div>
      <template v-if="sti.mode.value === 'pickingStart'">
        <div class="text-[12px] font-semibold" :style="kryssPlass">Velg startpunkt</div>
        <div class="text-[10px] text-ink-2">Sikt med krysset, trykk Bekreft</div>
      </template>
      <template v-else-if="sti.mode.value === 'pickingDest'">
        <div class="text-[12px] font-semibold" :style="kryssPlass">Velg mål</div>
        <div class="text-[10px] text-ink-2">Sikt med krysset, trykk Bekreft</div>
      </template>
      <template v-else-if="sti.mode.value === 'pickingVia'">
        <div class="text-[12px] font-semibold" :style="kryssPlass">
          {{ sti.isLoop.value
              ? (sti.via.value.length === 0 ? 'Velg vendepunkt' : `Vendepunkt ${sti.via.value.length + 1} av ${sti.MAX_VIA}`)
              : `Via-punkt ${sti.via.value.length + 1} av ${sti.MAX_VIA}` }}
        </div>
        <div class="text-[10px] text-ink-2">Sikt med krysset, trykk Bekreft</div>
      </template>
      <template v-else>
        <template v-if="sti.error.value">
          <div class="text-[12px] font-semibold" :style="kryssPlass">{{ sti.error.value }}</div>
          <div v-if="sti.diag.value" class="text-[9px] text-ink-3 mt-0.5 tabular-nums break-all">
            {{ sti.diag.value }}
          </div>
          <div v-if="sti.directDistanceM.value" class="text-[10px] text-ink-2 mt-0.5 tabular-nums">
            Luftlinje A→B: {{ formatDistance(sti.directDistanceM.value) }}
          </div>
          <div v-if="stiElevationDiffM !== null" class="text-[10px] text-ink-2 tabular-nums">
            Høydemeter A→B: {{ formatElevationDiff(stiElevationDiffM) }}
          </div>
        </template>
        <template v-else>
          <div class="text-[12px] font-semibold mb-1" :style="toKnapperPlass">
            {{ sti.routes.value.length }} {{ sti.routes.value.length === 1 ? 'rute' : 'ruter' }}
          </div>
          <!-- Punkt lenger enn snap-taket fra stinettet (mål midt i et vann,
               topp uten sti): ruten er funnet, men siste stykket mangler sti. -->
          <div v-if="sti.snapNote?.value" class="text-[10px] text-orange-300 mb-1">
            {{ sti.snapNote.value }}
          </div>
          <div class="flex flex-col gap-1">
            <button v-for="(r, i) in sti.routes.value" :key="i"
                    @click="$emit('selectRoute', i)"
                    :aria-pressed="i === sti.selectedRouteIdx.value"
                    class="flex items-center gap-2 text-left rounded-md px-2 min-h-9 active:scale-[0.98]"
                    :class="i === sti.selectedRouteIdx.value ? 'bg-ink/20' : 'bg-ink/[0.07]'">
              <span class="w-2.5 h-2.5 rounded-full shrink-0"
                    :style="{ background: RUTE_FARGER[i % 3] }"></span>
              <span class="text-[12.5px] tabular-nums">
                {{ formatDistance(r.lengthM) }} · {{ sti.estWalkMinutes(r.lengthM, stiRouteClimbs[i]) }} min
              </span>
              <span v-if="r.shortest"
                    class="text-[8px] uppercase tracking-wide bg-ink/25 rounded px-1 py-px shrink-0">
                Kortest
              </span>
            </button>
          </div>
          <!-- Via-punkter (0–3): chips med fjern-knapp + «+ Via». -->
          <div class="flex flex-wrap items-center gap-1 mt-1.5">
            <span v-for="(v, i) in sti.via.value" :key="'via' + i"
                  class="flex items-center gap-1 bg-orange-500/30 rounded pl-1.5 pr-0.5 py-0.5 text-[10px]">
              <span class="w-2 h-2 rounded-full bg-orange-400 shrink-0"></span>
              {{ sti.isLoop.value ? 'Vendepkt' : 'Via' }} {{ i + 1 }}
              <button @click="$emit('removeVia', i)" aria-label="Fjern via-punkt"
                      class="w-4 h-4 flex items-center justify-center rounded active:bg-ink/20">
                <svg viewBox="0 0 24 24" class="w-2.5 h-2.5" fill="none" stroke="currentColor"
                     stroke-width="3" stroke-linecap="round">
                  <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
                </svg>
              </button>
            </span>
            <button v-if="sti.canAddVia.value" @click="$emit('beginAddVia')"
                    class="flex items-center gap-1 bg-ink/15 rounded-md px-2.5 min-h-8 text-[11.5px]
                           font-medium active:scale-95">
              <svg viewBox="0 0 24 24" class="w-3 h-3" fill="none" stroke="currentColor"
                   stroke-width="2.6" stroke-linecap="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              {{ sti.isLoop.value ? 'Vendepunkt' : 'Via' }}
            </button>
          </div>
          <div v-if="sti.directDistanceM.value" class="text-[10px] text-ink-3 mt-1 tabular-nums">
            Luftlinje A→B: {{ formatDistance(sti.directDistanceM.value) }}
          </div>
          <div v-if="stiElevationDiffM !== null" class="text-[10px] text-ink-3 tabular-nums">
            Høydemeter A→B: {{ formatElevationDiff(stiElevationDiffM) }}
          </div>
          <ProfilKnapp v-if="ruteprofil" class="mt-1.5" :ruteprofil="ruteprofil" @click="visProfil"/>
          <div v-else-if="stiSelectedClimb" class="text-[10px] text-ink-3 tabular-nums">
            Valgt rute: ↑{{ Math.round(stiSelectedClimb.ascent) }} m ↓{{ Math.round(stiSelectedClimb.descent) }} m
          </div>
          <!-- «Bruk rute»: gå til following-modus — ruta beholdes på kartet,
               boksen minimeres til pill og kartet slipper fri igjen. -->
          <button @click="$emit('followRoute')"
                  class="mt-1.5 w-full min-h-11 flex items-center justify-center gap-1.5 rounded-md
                         bg-aksent-600 text-on-aksent font-semibold text-[13px] px-3
                         active:scale-[0.98] shadow">
            <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
                 stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Bruk rute
          </button>
          <!-- Lagre · 3D · Spør: like fliser under primærknappen (v9.0.43). Tre
               stablede fullbredde-knapper gjorde panelet høyere enn kartet tåler. -->
          <div class="mt-1 grid gap-1" data-sti-fliser
               :style="{ gridTemplateColumns: `repeat(${1 + (kanLagreSti ? 1 : 0) + (chatAktiv ? 1 : 0)}, minmax(0, 1fr))` }">
            <button v-if="kanLagreSti" @click="$emit('lagreSti')" data-lagre-sti
                    :aria-disabled="stiLagret ? 'true' : undefined"
                    :aria-label="stiLagret ? 'Stien er lagret' : 'Lagre stien'"
                    class="min-h-11 flex flex-col items-center justify-center gap-0.5 rounded-md
                           bg-ink/15 font-medium text-[11px] px-1 active:scale-[0.98]"
                    :class="stiLagret ? 'opacity-70' : ''">
              <svg v-if="stiLagret" viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
                   stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
                   stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
              {{ stiLagret ? 'Lagret' : 'Lagre' }}
            </button>
            <!-- 3D-visning av valgt rute — samme handling som 3D-pinnen ved
                 startpunktet (som ofte er panorert utenfor skjermen). -->
            <button @click="$emit('open3d')" aria-label="Vis turen i 3D"
                    class="min-h-11 flex flex-col items-center justify-center gap-0.5 rounded-md
                           bg-ink/15 font-medium text-[11px] px-1 active:scale-[0.98]">
              <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
                   stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/>
                <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>
              </svg>
              3D
            </button>
            <button v-if="chatAktiv" @click="$emit('chat')" aria-label="Spør Lende om turen"
                    class="min-h-11 flex flex-col items-center justify-center gap-0.5 rounded-md
                           bg-ink/15 font-medium text-[11px] px-1 active:scale-[0.98]">
              <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
                   stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>
              </svg>
              Spør
            </button>
          </div>
        </template>
      </template>
    </div>
    <div v-if="kanMinimereSti" class="absolute top-1.5 right-[46px]" data-sti-minimer>
      <button @click="settStiMinimert(true)" aria-label="Minimer rutevalgene" aria-expanded="true"
              class="treff-44 w-6 h-6 flex items-center justify-center rounded-md
                     text-ink active:scale-90 active:bg-ink/10">
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
             stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="18 15 12 9 6 15"/>
        </svg>
      </button>
    </div>
    <div class="absolute top-1.5 right-0.5" data-panel-kryss>
      <button @click="$emit('cancelStifinner')" aria-label="Avslutt stifinner"
              class="treff-44 w-6 h-6 flex items-center justify-center rounded-md
                     text-ink active:scale-90 active:bg-ink/10">
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
             stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
        </svg>
      </button>
    </div>
  </div>

  <!-- Følg rute (v1.0.52): minimert pill mens brukeren går ruta — kartet er
       fritt (long-press/POI/måling virker). Tap utvider til panel med
       distanse/tid/høydemeter + GPS-fremdrift, «Til forslag» og X. -->
  <!-- Måling kan pågå samtidig (samme hjørne) → still pillen under readouten. -->
  <div v-if="sti.mode.value === 'following'" class="absolute left-3 z-20"
       :style="maksBredde(70)"
       :class="measureMode ? 'top-[var(--ovl-top-2)]' : 'top-[var(--ovl-top)]'">
    <button v-if="!followExpanded" @click="visFolgePanel"
            class="flex items-center gap-1.5 rounded-full modus-panel
                   text-[11px] font-semibold pl-3 pr-2 py-1.5 active:scale-[0.97]
                   tabular-nums"
            :style="{ zoom: uiTextScale }">
      <span class="truncate max-w-[14rem]">{{ fulgtStiNavn || (sti.isLoop.value ? 'Rundtur' : 'Rute') }}</span>
      <span v-if="followedRoute" class="font-normal text-ink-2">
        · {{ onRoute ? formatDistance(stiProgress.remainingM) + ' igjen' : formatDistance(followedRoute.lengthM) }}
      </span>
      <svg viewBox="0 0 24 24" class="w-3 h-3 shrink-0" fill="none" stroke="currentColor"
           stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    </button>
    <div v-else
         class="relative rounded-md modus-panel text-[11px] font-medium
                px-3 py-2">
      <div class="min-w-0" :style="{ zoom: uiTextScale }">
        <div class="text-[9px] uppercase tracking-wide text-ink-3" :style="kryssPlass">
          {{ fulgtStiNavn ? 'Følger lagret sti' : sti.isLoop.value ? 'Følger rundtur' : 'Følger rute' }}
        </div>
        <div v-if="fulgtStiNavn" class="text-[12px] font-semibold truncate" :style="kryssPlass">{{ fulgtStiNavn }}</div>
        <div v-if="followedRoute" class="text-[13px] font-semibold tabular-nums" :style="kryssPlass">
          {{ formatDistance(followedRoute.lengthM) }}
          · {{ sti.estWalkMinutes(followedRoute.lengthM, stiSelectedClimb) }} min
        </div>
        <ProfilKnapp v-if="ruteprofil" class="mt-3" :ruteprofil="ruteprofil" @click="visProfil"/>
        <div v-else-if="stiSelectedClimb" class="text-[10px] text-ink-3 tabular-nums" :style="kryssPlass">
          ↑{{ Math.round(stiSelectedClimb.ascent) }} m ↓{{ Math.round(stiSelectedClimb.descent) }} m
        </div>
        <!-- Fremdrift: krever GPS. Utenfor ruta (>75 m) vises avstanden dit. -->
        <div v-if="onRoute" class="text-[11px] text-ink mt-0.5 tabular-nums">
          Gått {{ formatDistance(stiProgress.alongM) }} av {{ formatDistance(stiProgress.totalM) }}
          · {{ formatDistance(stiProgress.remainingM) }} igjen
        </div>
        <div v-else-if="stiProgress" class="text-[11px] text-orange-300 mt-0.5 tabular-nums">
          Utenfor ruta ({{ formatDistance(stiProgress.offRouteM) }} unna)
        </div>
        <div v-else-if="gpsWatching" class="text-[10px] text-ink-3 mt-0.5">
          Venter på GPS-posisjon …
        </div>
        <button v-else @click="$emit('startGps')"
                class="mt-1 flex items-center gap-1 bg-ink/15 rounded px-1.5 py-0.5
                       text-[10px] font-medium active:scale-95">
          <svg viewBox="0 0 24 24" class="w-3 h-3" fill="none" stroke="currentColor"
               stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
          </svg>
          Slå på GPS for fremdrift
        </button>
        <div class="flex flex-wrap items-center gap-1 mt-1.5">
          <!-- En lagret sti har ingen forslag å gå tilbake til. -->
          <button v-if="!fulgtStiNavn" @click="$emit('stopFollowing')"
                  class="flex items-center gap-1 bg-ink/15 rounded px-1.5 py-0.5
                         text-[10px] font-medium active:scale-95">
            <svg viewBox="0 0 24 24" class="w-3 h-3" fill="none" stroke="currentColor"
                 stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Til forslag
          </button>
          <!-- Deler turen — sti (A→B) eller rundtur — så mottakeren får samme
               kart og lander i samme følge-modus. -->
          <button @click="$emit('shareRoundTrip')" :aria-label="shareLabel"
                  class="flex items-center gap-1 bg-ink/15 rounded px-1.5 py-0.5
                         text-[10px] font-medium active:scale-95 tabular-nums">
            <svg viewBox="0 0 24 24" class="w-3 h-3 shrink-0" fill="none" stroke="currentColor"
                 stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
              <line x1="8.6" y1="10.5" x2="15.4" y2="6.5"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/>
            </svg>
            {{ shareLabel }}<HakeIkon v-if="shareState === 'copied'" />
          </button>
          <button v-if="kanLagreSti && !stiLagret" @click="$emit('lagreSti')" data-lagre-sti
                  class="flex items-center gap-1 bg-ink/15 rounded px-1.5 py-0.5
                         text-[10px] font-medium active:scale-95">
            <svg viewBox="0 0 24 24" class="w-3 h-3 shrink-0" fill="none" stroke="currentColor"
                 stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
            Lagre
          </button>
          <button @click="$emit('open3d')"
                  class="flex items-center gap-1 bg-ink/15 rounded px-1.5 py-0.5
                         text-[10px] font-medium active:scale-95">
            <svg viewBox="0 0 24 24" class="w-3 h-3 shrink-0" fill="none" stroke="currentColor"
                 stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/>
              <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>
            </svg>
            Vis i 3D
          </button>
          <button v-if="chatAktiv" @click="$emit('chat')"
                  class="flex items-center gap-1 bg-ink/15 rounded px-1.5 py-0.5
                         text-[10px] font-medium active:scale-95">
            <svg viewBox="0 0 24 24" class="w-3 h-3 shrink-0" fill="none" stroke="currentColor"
                 stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>
            </svg>
            Spør Lende
          </button>
        </div>
      </div>
      <div class="absolute top-1.5 right-0.5 flex flex-col">
        <button @click="followExpanded = false" aria-label="Minimer"
                class="w-6 h-6 flex items-center justify-center rounded-md
                       text-ink active:scale-90 active:bg-ink/10">
          <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
               stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="18 15 12 9 6 15"/>
          </svg>
        </button>
        <button @click="$emit('cancelStifinner')" aria-label="Avslutt rute"
                class="w-6 h-6 flex items-center justify-center rounded-md
                       text-ink active:scale-90 active:bg-ink/10">
          <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
               stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
          </svg>
        </button>
      </div>
    </div>
  </div>

  <!-- Nærhetsvarsel-alert (blå, X-knapp avbryter). Stables under måle-/sti-
       banneret hvis et av dem er aktivt (begge ligger på samme topp-offset, left-3). -->
  <div v-if="proximity.active.value"
       class="absolute left-3 z-20 rounded-md modus-panel
              text-[11px] font-medium
              tabular-nums px-3 py-2"
       :style="maksBredde(60)"
       :class="(measureMode && sti.mode.value === 'following') ? 'top-[var(--ovl-top-3)]'
               : (measureMode || sti.active.value) ? 'top-[var(--ovl-top-2)]' : 'top-[var(--ovl-top)]'">
    <div class="min-w-0" :style="{ zoom: uiTextScale }">
      <div class="text-[9px] uppercase tracking-wide text-ink-3" :style="kryssPlass">Nærhetsvarsel</div>
      <div class="text-[12px] font-semibold truncate" :style="kryssPlass">{{ proximity.active.value.label }}</div>
      <div v-if="proximity.status.value === 'triggered'" class="text-[12px] text-orange-300 font-semibold">
        Framme!
      </div>
      <div v-else-if="proximity.currentDistanceM.value != null" class="text-[11px] text-ink-2">
        {{ formatDistance(proximity.currentDistanceM.value) }} unna · varsler innen {{ proximity.active.value.distanceM }} m
      </div>
      <div v-else class="text-[11px] text-ink-3">
        Venter på GPS-posisjon …
      </div>
    </div>
    <button @click="proximity.cancel()" aria-label="Avbryt nærhetsvarsel" data-panel-kryss
            class="absolute top-1.5 right-0.5 w-6 h-6 flex items-center justify-center rounded-md
                   text-ink active:scale-90 active:bg-ink/10">
      <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
           stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
      </svg>
    </button>
  </div>
</template>

<style scoped>
/* Ett materiale for alle modus-panelene: den nøytrale flata info-chipene har.
   Fargen bæres av innholdet (ruteprikken, primærknappen), ikke av panelet. */
.modus-panel {
  background: color-mix(in srgb, var(--color-overlay) 92%, transparent);
  color: var(--color-ink);
  border: 1px solid color-mix(in srgb, var(--color-ink) 10%, transparent);
  box-shadow: var(--shadow-lg, 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1));
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}
.chip-fade-enter-active, .chip-fade-leave-active { transition: opacity 0.18s ease; }
.chip-fade-enter-from, .chip-fade-leave-to       { opacity: 0; }
</style>

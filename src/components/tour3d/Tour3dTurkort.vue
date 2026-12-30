<script setup>
import { ref, computed } from 'vue'
import { fmtKmAv, fmtDurationMin, fmtMoh } from '../../lib/tour3d/tourFormat.js'
import { lesetidMs, vHjelp, visHjelp } from '../../composables/useHjelpetekst.js'
import { useUiTextScale } from '../../composables/useUiTextScale.js'

const TEMPOER = [64, 128, 256]
const IKKE_ENNAA = 'Gå tilbake til start, når du har gått litt'

const props = defineProps({
  stats: { type: Object, default: null },   // progress-payload fra motoren
  playing: { type: Boolean, default: false },
  finished: { type: Boolean, default: false },
  retur: { type: Boolean, default: false },
  kanSnu: { type: Boolean, default: false },
  tempo: { type: Number, default: 128 },
  utenTall: { type: Boolean, default: false },
})
const emit = defineEmits(['spill', 'pause', 'igjen', 'snu', 'tempo', 'avslutt', 'scrub-start', 'scrub', 'scrub-end'])

const { overleggSkala } = useUiTextScale()

const tall = computed(() => {
  const s = props.stats
  if (!s) return []
  const igjen = fmtDurationMin(s.etaMin)
  return [
    { id: 'tur', navn: 'Gått', verdi: fmtKmAv(s.alongM, (s.alongM ?? 0) + (s.remainingM ?? 0)) },
    igjen && { id: 'eta', navn: 'Tid', verdi: `${igjen} igjen` },
    { id: 'hoyde', navn: 'Høyde', verdi: fmtMoh(s.elevM) },
    { id: 'stigning', navn: 'Stigning', verdi: `↗ ${Math.round(s.ascentSoFarM ?? 0)} m` },
  ].filter(Boolean)
})

const nesteTempo = computed(() => TEMPOER[(TEMPOER.indexOf(props.tempo) + 1) % TEMPOER.length])
const spillTekst = computed(() => {
  if (props.playing) return 'Sett turen på pause'
  if (props.finished) return 'Gå turen på nytt'
  return (props.stats?.alongM ?? 0) > 1 ? 'Fortsett turen' : 'Start turen'
})
const snuTekst = computed(() => (props.retur ? 'Snu og fortsett turen' : 'Gå tilbake til start'))
const tempoTekst = computed(() => `Tempo ${props.tempo} ganger, trykk for ${nesteTempo.value}`)

function onSpill() {
  if (props.playing) emit('pause')
  else emit(props.finished ? 'igjen' : 'spill')
}
function onSnu(e) {
  if (props.kanSnu) emit('snu')
  else visHjelp(e.currentTarget, lesetidMs(IKKE_ENNAA))
}

const trackRef = ref(null)
const scrubbing = ref(false)
// Under drag styrer fingeren posisjonen direkte — ikke vent på motorens
// throttlede progress-event (gir slæpete thumb).
const dragPct = ref(0)

const pct = computed(() =>
  scrubbing.value ? dragPct.value : (props.stats?.pctDone ?? 0))

function pctFromEvent(e) {
  const rect = trackRef.value?.getBoundingClientRect()
  if (!rect || rect.width === 0) return 0
  return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
}

function onPointerDown(e) {
  if (!props.stats) return
  scrubbing.value = true
  dragPct.value = pctFromEvent(e)
  e.currentTarget.setPointerCapture(e.pointerId)
  emit('scrub-start')
  emit('scrub', dragPct.value)
}
function onPointerMove(e) {
  if (!scrubbing.value) return
  dragPct.value = pctFromEvent(e)
  emit('scrub', dragPct.value)
}
function onPointerUp() {
  if (!scrubbing.value) return
  scrubbing.value = false
  emit('scrub-end', dragPct.value)
}
// Piltaster: 1 % per hakk, 10 % med PageUp/Down, endene med Home/End. Samme
// tre eventer som draget sender, så motoren ikke trenger å vite hvem som styrer.
function onScrubKeydown(e) {
  if (!props.stats) return
  const naa = pct.value
  const steg = { ArrowRight: 0.01, ArrowUp: 0.01, ArrowLeft: -0.01, ArrowDown: -0.01,
                 PageUp: 0.1, PageDown: -0.1 }[e.key]
  let mål = null
  if (steg != null) mål = naa + steg
  else if (e.key === 'Home') mål = 0
  else if (e.key === 'End') mål = 1
  if (mål == null) return
  e.preventDefault()
  mål = Math.min(1, Math.max(0, mål))
  emit('scrub-start')
  emit('scrub', mål)
  emit('scrub-end', mål)
}
</script>

<template>
  <div class="turkort rounded-2xl bg-black/72 backdrop-blur text-white" data-turkort>
    <div class="turkort__flate">
      <button type="button" @click="onSpill" data-spill v-hjelp="spillTekst" :aria-label="spillTekst"
              class="omr-spill w-12 h-12 rounded-full bg-white text-gray-900 flex items-center justify-center active:scale-95"
              :class="{ 'pulse-play': !playing && !finished }">
        <svg v-if="playing" viewBox="0 0 24 24" class="w-5 h-5" fill="currentColor" aria-hidden="true">
          <rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>
        </svg>
        <svg v-else-if="finished" viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor"
             stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" class="w-5 h-5" fill="currentColor" aria-hidden="true">
          <polygon points="8,5 8,19 19,12"/>
        </svg>
      </button>

      <button type="button" @click="onSnu" data-retur :aria-disabled="!kanSnu"
              v-hjelp="kanSnu ? snuTekst : IKKE_ENNAA" :aria-label="snuTekst"
              class="omr-retur w-11 h-11 rounded-full flex items-center justify-center active:scale-95 transition-colors"
              :class="retur ? 'bg-white text-gray-900' : kanSnu ? 'bg-white/15 text-white' : 'bg-white/8 text-white/45'">
        <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor"
             stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M17 20V9.5a5 5 0 0 0-10 0V16"/><path d="M3.500 12.500 7 16l3.500-3.500"/>
        </svg>
      </button>

      <dl v-if="!utenTall" class="omr-tall flex flex-wrap items-baseline gap-x-3 gap-y-0.5 px-1 tabular-nums"
          :style="{ fontSize: `${0.8125 * overleggSkala}rem` }">
        <div v-for="r in tall" :key="r.id" :data-hud="r.id" class="whitespace-nowrap leading-snug">
          <dt class="sr-only">{{ r.navn }}</dt>
          <dd class="font-semibold" :class="r.id === 'tur' ? 'text-white' : 'text-white/85'">{{ r.verdi }}</dd>
        </div>
      </dl>

      <div role="slider" tabindex="0"
           aria-label="Posisjon i turen"
           aria-valuemin="0" aria-valuemax="100"
           :aria-valuenow="Math.round(pct * 100)"
           :aria-valuetext="`${Math.round(pct * 100)} prosent av turen`"
           class="omr-akse h-11 px-2 flex items-center rounded-lg cursor-pointer select-none touch-none"
           @keydown="onScrubKeydown"
           @pointerdown="onPointerDown"
           @pointermove="onPointerMove"
           @pointerup="onPointerUp"
           @pointercancel="onPointerUp">
        <div ref="trackRef" class="relative flex-1 h-1.5 rounded-full bg-white/25">
          <div class="absolute inset-y-0 left-0 rounded-full bg-red-500" :style="{ width: (pct * 100) + '%' }"/>
          <div class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full
                      bg-white shadow-md border-2 border-red-500 transition-transform"
               :class="scrubbing ? 'scale-125' : ''"
               :style="{ left: (pct * 100) + '%' }"/>
        </div>
      </div>

      <button type="button" @click="emit('tempo', nesteTempo)" data-tempo v-hjelp="tempoTekst" :aria-label="tempoTekst"
              class="omr-tempo h-11 min-w-11 px-1 rounded-full bg-white/15 text-xs font-semibold tabular-nums active:scale-95">
        {{ tempo }}×
      </button>

      <button type="button" @click="emit('avslutt')" data-avslutt v-hjelp="'Avslutt turen'" aria-label="Avslutt turen"
              class="omr-avslutt w-11 h-11 rounded-full bg-white/15 flex items-center justify-center active:scale-95">
        <svg viewBox="0 0 24 24" class="w-5 h-5" fill="currentColor" aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.turkort { container-type: inline-size; padding: 0.5rem; }
.turkort__flate {
  display: grid;
  align-items: center;
  column-gap: 0.25rem;
  grid-template:
    'tall tall tall tall tall'
    'akse akse akse akse akse'
    'spill retur tempo . avslutt' / auto auto auto 1fr auto;
}
.omr-spill { grid-area: spill; }
.omr-retur { grid-area: retur; }
.omr-tall { grid-area: tall; }
.omr-akse { grid-area: akse; }
.omr-tempo { grid-area: tempo; }
.omr-avslutt { grid-area: avslutt; }
@container (max-width: 12.4rem) {
  .turkort__flate { column-gap: 0; }
}
@container (min-width: 26rem) {
  .turkort__flate {
    column-gap: 0.5rem;
    grid-template:
      'spill retur tall tempo avslutt'
      'spill retur akse tempo avslutt' / auto auto 1fr auto auto;
  }
  .omr-tall + .omr-akse { margin-bottom: -0.375rem; }
  .omr-tempo { min-width: 3.5rem; }
}
@keyframes pulse-play {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}
.pulse-play { animation: pulse-play 1.1s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .pulse-play { animation: none; }
}
</style>

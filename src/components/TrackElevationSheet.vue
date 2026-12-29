<script setup>
// Høydeprofil-modal (opprinnelig v8.9.4, skilt ut fra MapView v1.0.4). Åpnes ved
// tap på sparkline i Sporing-fanen. Viser stor profil + stats som bunn-ark.
// Rent presentasjonelt: forelderen eier DEM-en og sender inn ferdig profil
// (null → DEM utilgjengelig for dette kartet).
// Med `langsRuta` er det samme profil som et lavt panel over kartet: flata er
// farget etter bratthet, og fingeren på den melder stedet med `flytt`.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { buildProfilePath } from '../lib/elevationProfile.js'
import {
  STIGNINGSTRINN, KANT_FARGE, profilFlate, profilHoyde, hoydespenn, avlesning, avstandTekst,
} from '../lib/ruteStigning.js'
import { trackLengthM, trackDurationMs } from '../lib/gpxExport.js'
import { useUiTextScale } from '../composables/useUiTextScale.js'
import TekstStorrelseKnapp from './TekstStorrelseKnapp.vue'

const { uiTextScale } = useUiTextScale()

const props = defineProps({
  track: { type: Object, default: null },     // { id, navn, opprettet, points }
  profile: { type: Object, default: null },   // profileFor(track)-resultat; null → utilgjengelig
  // v7.9.6: rutemeter per bakkemeter. MÅ være den samme som `profile` ble
  // samplet med, ellers spriker overskriftens lengde fra profilens x-akse.
  punktSkala: { type: Number, default: 1 },
  langsRuta: { type: Boolean, default: false },
  stigning: { type: Object, default: null },  // stigningLangsRuta-resultat
  sted: { type: Number, default: 0 },         // meter fra start
  skala: { type: Number, default: 1 },
})
const emit = defineEmits(['close', 'flytt', 'hoyde'])

const B = 600, H = 180
const deler = computed(() => (props.stigning?.strekninger ?? []).map((s) => {
  const trinn = STIGNINGSTRINN[s.trinn]
  return { id: trinn?.id ?? 'ukjent', farge: trinn?.farge ?? 'none',
           d: profilFlate(props.profile, s.fra, s.til, B, H, 14).flate }
}))
const linje = computed(() => (props.langsRuta
  ? profilFlate(props.profile, 0, props.profile.totalDistM, B, H, 14).linje : ''))
const spenn = computed(() => hoydespenn(props.profile))
const her = computed(() => avlesning({
  m: props.sted,
  hoyde: profilHoyde(props.profile, props.sted),
  stigning: props.stigning?.ved(props.sted).stigning,
}))

const graf = ref(null)
const panel = ref(null)
const bredde = ref(0)
const andel = computed(() => props.sted / (props.profile?.totalDistM || 1))
let maaler = null
function flyttTilPeker(e) {
  const r = graf.value.getBoundingClientRect()
  emit('flytt', Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * props.profile.totalDistM)
}
function paNed(e) {
  if (e.button) return
  graf.value.setPointerCapture(e.pointerId)
  flyttTilPeker(e)
}
function paBeveg(e) {
  if (graf.value.hasPointerCapture(e.pointerId)) flyttTilPeker(e)
}
function paTast(e) {
  const total = props.profile.totalDistM, steg = Math.max(10, total / 100)
  const til = {
    ArrowRight: props.sted + steg, ArrowUp: props.sted + steg,
    ArrowLeft: props.sted - steg, ArrowDown: props.sted - steg,
    PageUp: props.sted + total / 10, PageDown: props.sted - total / 10,
    Home: 0, End: total,
  }[e.key]
  if (til == null) return
  e.preventDefault()
  emit('flytt', Math.min(total, Math.max(0, til)))
}
const paEscape = (e) => { if (e.key === 'Escape') { e.stopPropagation(); emit('close') } }
onMounted(() => {
  if (!props.langsRuta) return
  graf.value.focus({ preventScroll: true })
  maaler = new ResizeObserver(() => {
    bredde.value = graf.value?.clientWidth ?? 0
    emit('hoyde', panel.value?.offsetHeight ?? 0)
  })
  maaler.observe(graf.value)
  maaler.observe(panel.value)
  addEventListener('keydown', paEscape)
})
onBeforeUnmount(() => {
  if (!props.langsRuta) return
  maaler?.disconnect()
  removeEventListener('keydown', paEscape)
  if (panel.value?.contains(document.activeElement)) {
    document.querySelector('[role="application"]')?.focus({ preventScroll: true })
  }
})

function formatDistance(m) {
  if (!m) return '0 m'
  if (m < 1000) return `${Math.round(m)} m`
  return `${(m / 1000).toFixed(2)} km`
}
function formatDuration(ms) {
  if (!ms || ms < 1000) return '0 s'
  const sec = Math.floor(ms / 1000)
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  if (h > 0) return `${h}t ${m}m`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}
</script>

<template>
  <section v-if="langsRuta" ref="panel" class="langs" aria-label="Høydeprofil" data-ruteprofil>
    <div class="topp">
      <p :style="{ zoom: skala }" data-profil-avlest>
        <strong>{{ her.hoyde ?? 'Ukjent høyde' }}</strong>
        <span>{{ her.avstand }}</span>
        <span v-if="her.stigning">{{ her.stigning }}</span>
      </p>
      <button type="button" class="lukk" aria-label="Lukk høydeprofilen" @click="emit('close')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    <div class="rad">
      <div ref="graf" class="graf" role="slider" tabindex="0" aria-label="Sted langs ruta"
           aria-valuemin="0" :aria-valuemax="Math.round(profile.totalDistM)" :aria-valuenow="Math.round(sted)"
           :aria-valuetext="her.tale"
           @pointerdown="paNed" @pointermove="paBeveg" @keydown="paTast">
        <svg :viewBox="`0 0 ${B} ${H}`" preserveAspectRatio="none" aria-hidden="true">
          <path v-for="(del, i) in deler" :key="i" :d="del.d" :fill="del.farge" :data-trinn="del.id"/>
          <path :d="linje" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"
                vector-effect="non-scaling-stroke"/>
        </svg>
        <div class="viser" :style="{ transform: `translate3d(${(andel * bredde).toFixed(1)}px, 0, 0)` }"></div>
      </div>
      <div class="hoyder" :style="{ zoom: skala }">
        <span>{{ Math.round(spenn.maks) }} moh</span>
        <span>{{ Math.round(spenn.min) }} moh</span>
      </div>
    </div>
    <div class="fot" :style="{ zoom: skala }">
      <p>
        <span>{{ avstandTekst(profile.totalDistM) }}</span>
        <span>{{ Math.round(profile.totalAscent) }} m opp</span>
        <span>{{ Math.round(profile.totalDescent) }} m ned</span>
      </p>
      <ul aria-label="Fargene viser hvor bratt det er, opp eller ned">
        <li v-for="t in STIGNINGSTRINN" :key="t.id">
          <svg viewBox="0 0 24 10" aria-hidden="true">
            <path d="M0 5h24" :stroke="KANT_FARGE" stroke-width="9"/>
            <path d="M1 5h22" :stroke="t.farge" stroke-width="6.5"/>
            <path v-if="t.merke" d="M4 5h19" :stroke="t.merke.farge" stroke-width="6.5"
                  :stroke-dasharray="t.merke.monster.join(' ')"/>
          </svg>
          {{ t.navn }} <span>{{ t.omfang }}</span>
        </li>
      </ul>
    </div>
  </section>
  <div v-else-if="track"
       class="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-end justify-center"
       @click.self="$emit('close')">
    <div class="drawer-shell bg-surface border-t border-ink/10 rounded-t-2xl p-4 max-h-[75dvh] overflow-y-auto">
      <!-- Header: kontrollrad øverst, navn og nøkkeltall i FULL BREDDE under
           (v6.5.78, samme grep som punkt-arket i v6.5.77). De to knappene sto i
           samme rad og tok ~80 px, og nøkkeltall-linja er tre ledd med
           midtstilte skilletegn — den brakk til to linjer med et ledd alene på
           den andre. «Tur»-etiketten fantes ikke fra før, så raden koster her
           en linje; til gjengjeld sier den hva arket viser. -->
      <div class="mb-3">
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0 truncate text-[10px] uppercase tracking-wide text-ink-4"
               :style="{ zoom: uiTextScale }">Tur</div>
          <div class="shrink-0 flex items-center gap-1.5 -mr-1">
            <TekstStorrelseKnapp />
            <button @click="$emit('close')"
                    aria-label="Lukk"
                    class="w-8 h-8 rounded-full bg-ink/5 border border-ink/10
                           text-ink-3 flex items-center justify-center active:scale-90">
              <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
                   stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
              </svg>
            </button>
          </div>
        </div>
        <!-- Navn og nøkkeltall ZOOMES med kroppen (v6.6.0) — A-knappen skal
             gjøre det samme i alle ark. Zoomet FOR SEG og ikke raden over. -->
        <div class="min-w-0" :style="{ zoom: uiTextScale }">
        <div class="text-ink text-sm font-semibold leading-snug break-words">
          <!-- Uten navn er datoen tittelen: etiketten over sier alt «Tur», og
               «Tur 8. sep 2026» under «TUR» er ordet to ganger. -->
          {{ track.navn || new Date(track.opprettet).toLocaleDateString('no-NO', { day: '2-digit', month: 'short', year: 'numeric' }) }}
        </div>
        <div class="text-[11px] text-ink-3 tabular-nums">
          {{ formatDistance(trackLengthM(track, punktSkala)) }} ·
          {{ formatDuration(trackDurationMs(track)) }} ·
          {{ track.points.length }} punkter
        </div>
        </div>
      </div>

      <div :style="{ zoom: uiTextScale }">
      <template v-if="profile">
        <svg viewBox="0 0 600 180" preserveAspectRatio="none"
             class="w-full h-44 block rounded-lg bg-overlay text-ink">
          <defs>
            <linearGradient :id="'pf-big-grad-' + track.id" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stop-color="#ec4899" stop-opacity="0.65"/>
              <stop offset="100%" stop-color="#ec4899" stop-opacity="0.05"/>
            </linearGradient>
          </defs>
          <!-- Horisontale grid-linjer (svake, for kontekst) -->
          <g stroke="currentColor" stroke-opacity="0.07" stroke-width="1">
            <line v-for="i in 3" :key="i" x1="0" :y1="(i / 4) * 180" x2="600" :y2="(i / 4) * 180"/>
          </g>
          <path :d="buildProfilePath(profile, 600, 180, 8).area"
                :fill="'url(#pf-big-grad-' + track.id + ')'"/>
          <path :d="buildProfilePath(profile, 600, 180, 8).line"
                fill="none" stroke="#ec4899" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round"
                vector-effect="non-scaling-stroke"/>
          <!-- Y-akse-labels: max + min høyde -->
          <text x="6" y="14" fill="#ec4899" font-size="11" font-weight="600">
            {{ Math.round(profile.maxElev) }} moh
          </text>
          <text x="6" y="174" fill="#ec4899" font-size="11" font-weight="600">
            {{ Math.round(profile.minElev) }} moh
          </text>
          <text x="594" y="14" fill="currentColor" fill-opacity="0.4" font-size="10"
                text-anchor="end">0 m</text>
          <text x="594" y="174" fill="currentColor" fill-opacity="0.4" font-size="10"
                text-anchor="end">
            {{ formatDistance(profile.totalDistM) }}
          </text>
        </svg>

        <div class="grid grid-cols-2 gap-2 mt-3 text-[12px]">
          <div class="rounded-md bg-ink/5 border border-ink/10 px-3 py-2">
            <div class="text-ink-4 text-[10px] uppercase tracking-wide">Total stigning</div>
            <div class="text-ink font-semibold tabular-nums">↗ {{ Math.round(profile.totalAscent) }} m</div>
          </div>
          <div class="rounded-md bg-ink/5 border border-ink/10 px-3 py-2">
            <div class="text-ink-4 text-[10px] uppercase tracking-wide">Total fall</div>
            <div class="text-ink font-semibold tabular-nums">↘ {{ Math.round(profile.totalDescent) }} m</div>
          </div>
          <div class="rounded-md bg-ink/5 border border-ink/10 px-3 py-2">
            <div class="text-ink-4 text-[10px] uppercase tracking-wide">Høyeste punkt</div>
            <div class="text-ink font-semibold tabular-nums">{{ Math.round(profile.maxElev) }} moh</div>
          </div>
          <div class="rounded-md bg-ink/5 border border-ink/10 px-3 py-2">
            <div class="text-ink-4 text-[10px] uppercase tracking-wide">Laveste punkt</div>
            <div class="text-ink font-semibold tabular-nums">{{ Math.round(profile.minElev) }} moh</div>
          </div>
        </div>
      </template>
      <template v-else>
        <div class="rounded-md bg-orange-500/10 border border-orange-300/30 px-3 py-3 text-orange-100/90 text-[12px]">
          Høydeprofil ikke tilgjengelig — DEM kunne ikke leses for dette kartet.
        </div>
      </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.langs {
  padding: .25rem .375rem .625rem .875rem; border-radius: 1.25rem; max-height: 60dvh; overflow-y: auto;
  background: color-mix(in srgb, var(--color-overlay) 94%, transparent);
  color: var(--color-ink); backdrop-filter: blur(10px);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-ink) 10%, transparent), 0 6px 20px rgb(0 0 0 / .22);
  user-select: none; -webkit-user-select: none;
}
.topp { display: flex; align-items: flex-start; justify-content: space-between; }
.topp p { min-height: 0; padding-top: .5rem; display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .625rem; font-size: .8125rem;
  color: var(--color-ink-2); font-variant-numeric: tabular-nums; }
.topp strong { font-size: 1.25rem; font-weight: 600; color: var(--color-ink); }
.lukk { width: 44px; height: 44px; flex: none; display: grid; place-items: center; border-radius: 50%; }
.lukk:active { background: color-mix(in srgb, var(--color-ink) 12%, transparent); }
.lukk svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; }
.rad { display: flex; gap: .5rem; padding-right: .5rem; }
.graf { position: relative; flex: 1; min-width: 0; height: 76px; touch-action: none; cursor: ew-resize;
  border-bottom: 1px solid color-mix(in srgb, var(--color-ink) 45%, transparent); border-radius: 2px; }
.graf svg { display: block; width: 100%; height: 100%; }
.viser { position: absolute; inset: 0 auto 0 0; width: 0; will-change: transform; }
.viser::before { content: ''; position: absolute; top: 0; bottom: 0; left: -1.5px; width: 3px;
  background: #1c1917; outline: 1.5px solid #fff; }
.viser::after { content: ''; position: absolute; top: -4px; left: -9px; width: 18px; height: 18px;
  border-radius: 50%; background: #fff; border: 4px solid #1c1917; outline: 1.5px solid #fff; }
.hoyder { display: flex; flex-direction: column; justify-content: space-between; font-size: .6875rem;
  color: var(--color-ink-2); white-space: nowrap; font-variant-numeric: tabular-nums; }
.fot { margin-top: .375rem; padding-right: .5rem; font-size: .6875rem; color: var(--color-ink-2);
  font-variant-numeric: tabular-nums; }
.fot p { display: flex; flex-wrap: wrap; gap: 0 .75rem; }
.fot ul { display: flex; flex-wrap: wrap; gap: .125rem .75rem; margin-top: .25rem; }
.fot li { display: inline-flex; align-items: center; gap: .3125rem; color: var(--color-ink); white-space: nowrap; }
.fot li span { color: var(--color-ink-2); }
.fot li svg { width: 24px; height: 10px; flex: none; }
</style>

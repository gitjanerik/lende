<script setup>
// Infokort for aktuell feature under fly-by-stopp. NVE-stasjoner henter
// siste observasjon lazily når kortet vises; alt annet vises fra data som
// allerede ligger i tidslinjen.
import { ref, watch, computed } from 'vue'
import { fmtKm } from '../../lib/tour3d/tourFormat.js'
import { svgToWgs84 } from '../../lib/utm.js'
import { bruAnslag, bruNavn, vegkartUrl } from '../../lib/nvdbBruer.js'
import { hentNaalInfo, kildeNavn } from '../../lib/stedsInfo.js'
import { useEksterneLenker } from '../../composables/useEksterneLenker.js'
import { useUiTextScale } from '../../composables/useUiTextScale.js'
import TekstStorrelseKnapp from '../TekstStorrelseKnapp.vue'
import Tour3dTypeIkon from './Tour3dTypeIkon.vue'

const { uiTextScale } = useUiTextScale()

const props = defineProps({
  feature: { type: Object, default: null },
  // 3D-utsnittets meta: nålas x/y er i DETTE rommet, så posisjonen regnes herfra.
  meta: { type: Object, default: null },
})
// `les`: leksikon-teksten ble åpnet — turen bør vente mens man leser.
const emit = defineEmits(['skip', 'les'])
const { eksternTarget } = useEksterneLenker()

const TYPE_LABELS = {
  topp: 'Fjelltopp', vann: 'Vann', sted: 'Sted', hytte: 'Hytte', kirke: 'Kirke',
  naturreservat: 'Naturreservat', kulturminne: 'Kulturminne',
  vannstasjon: 'Vannmålestasjon', 'område': 'Område',
  // Turens egne punkter — trykkbare nåler i 3D, ikke severdigheter.
  veipunkt: 'Turens punkt', parkering: 'Utfartsparkering', rast: 'Rasteplass',
  dyp: 'Største dyp',
}

const nveLatest = ref(null)
const nveLoading = ref(false)

watch(() => props.feature, async (f) => {
  nveLatest.value = null
  if (!f?.detail?.station) return
  nveLoading.value = true
  try {
    const { fetchStationLatest } = await import('../../lib/nveHydApi.js')
    nveLatest.value = await fetchStationLatest(f.detail.station)
  } catch {
    nveLatest.value = null
  } finally {
    nveLoading.value = false
  }
}, { immediate: true })

// Leksikon-oppslaget (Wikipedia) for nålas eget navn. Hentes når kortet
// vises, så «Om stedet» bare står der det faktisk finnes noe å åpne.
const info = ref(null)
const infoApen = ref(false)
let infoToken = 0
watch(() => props.feature, async (f) => {
  const token = ++infoToken
  info.value = null
  infoApen.value = false
  if (!f?.name || !props.meta || !Number.isFinite(f.x) || !Number.isFinite(f.y)) return
  try {
    const { lat, lon } = svgToWgs84(f.x, f.y, props.meta)
    const funn = await hentNaalInfo({ name: f.name, type: f.type, lat, lon })
    if (token === infoToken) info.value = funn?.extract || funn?.url ? funn : null
  } catch { /* uten nett: ingen «Om stedet» */ }
}, { immediate: true })

function vippInfo() {
  infoApen.value = !infoApen.value
  if (infoApen.value) emit('les')
}

const bru = computed(() => props.feature?.detail?.bru ?? null)
const meter = (v) => `${v.toLocaleString('nb-NO', { maximumFractionDigits: v < 20 ? 1 : 0 })} m`
const bruFakta = computed(() => {
  const b = bru.value
  if (!b) return []
  return [
    ['Lengde', b.lengde && meter(b.lengde)],
    ['Lengste spenn', b.spenn && meter(b.spenn)],
    ['Bredde', b.bredde && meter(b.bredde)],
    ['Materiale', b.kilde !== 'kart' && b.materiale],
    ['Bygget', b.byggeaar],
  ].filter(([, v]) => v)
})
const bruNotat = computed(() => {
  if (!bru.value) return ''
  if (!bru.value.linje) return 'Broen er ikke tegnet i 3D. Kilden sier ikke sikkert hvor den går.'
  const a = bruAnslag(bru.value)
  return `Forenklet form. Anslått: ${a.length > 1 ? `${a.slice(0, -1).join(', ')} og ${a.at(-1)}` : a[0]}.`
})

const subtitle = computed(() => {
  const f = props.feature
  if (!f) return ''
  const parts = [bru.value ? bruNavn(bru.value) : TYPE_LABELS[f.type] ?? f.type]
  if (f.dybdeTekst) parts.push(f.dybdeTekst)
  if (Number.isFinite(f.ele)) parts.push(`${bru.value ? 'brobanen ' : ''}${Math.round(f.ele)}\u00a0moh`)
  if (Number.isFinite(f.alongM)) parts.push(`${fmtKm(f.alongM)} ute i turen`)
  return parts.join(' · ')
})

const kulturminne = computed(() => props.feature?.detail?.kulturminne ?? null)
const nveInfo = computed(() => props.feature?.detail?.info ?? null)

function fmtObs(o, unit, digits = 1) {
  if (!o || !Number.isFinite(o.value)) return null
  return `${o.value.toFixed(digits).replace('.', ',')} ${unit}`
}
</script>

<template>
  <transition name="tour3d-card">
    <div v-if="feature"
         class="rounded-xl bg-black/60 backdrop-blur-md text-white p-3 max-w-sm w-full
                border border-white/10 shadow-xl pointer-events-auto">
      <div class="flex items-start gap-2.5">
        <Tour3dTypeIkon :type="feature.type" class="w-6 h-6 shrink-0 mt-0.5" />
        <div class="min-w-0 flex-1" :style="{ zoom: uiTextScale }">
          <div class="font-semibold text-sm leading-tight truncate">{{ feature.name }}</div>
          <div class="text-[0.6875rem] text-white/78" data-naal-undertekst>{{ subtitle }}</div>

          <div v-if="kulturminne" class="text-[0.6875rem] text-white/75 mt-1.5 space-y-0.5">
            <div v-if="kulturminne.art">{{ kulturminne.art }}</div>
            <div v-if="kulturminne.vernetype" class="text-white/75">{{ kulturminne.vernetype }}</div>
          </div>

          <div v-if="bru" class="mt-1.5 text-[0.6875rem]" data-bru-kort>
            <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
              <template v-for="[navn, verdi] in bruFakta" :key="navn">
                <dt class="text-white/75 whitespace-nowrap">{{ navn }}</dt>
                <dd class="tabular-nums">{{ verdi }}</dd>
              </template>
            </dl>
            <p class="mt-1.5 text-white/75 leading-snug">{{ bruNotat }} Kilde: {{ bru.kilde === 'kart' ? 'OpenStreetMap' : 'Statens vegvesen' }}.</p>
            <a v-if="bru.kilde !== 'kart'" :href="vegkartUrl(bru.id)" :target="eksternTarget" rel="noopener"
               class="mt-2 inline-flex items-center min-h-11 px-3 rounded-lg border border-white/25 bg-white/10 font-medium whitespace-nowrap">
              Se broen i Vegkart ↗
            </a>
          </div>

          <div v-if="feature.detail?.station" class="text-[0.6875rem] mt-1.5 space-y-0.5">
            <div v-if="nveLoading" class="text-white/72">Henter siste måling …</div>
            <template v-else-if="nveLatest">
              <div v-if="fmtObs(nveLatest.discharge, 'm³/s')">Vannføring: <span class="tabular-nums">{{ fmtObs(nveLatest.discharge, 'm³/s') }}</span></div>
              <div v-if="fmtObs(nveLatest.waterLevel, 'm', 2)">Vannstand: <span class="tabular-nums">{{ fmtObs(nveLatest.waterLevel, 'm', 2) }}</span></div>
              <div v-if="fmtObs(nveLatest.waterTemp, '°C')">Vanntemp: <span class="tabular-nums">{{ fmtObs(nveLatest.waterTemp, '°C') }}</span></div>
            </template>
            <div v-if="nveInfo?.riverLength" class="text-white/75">{{ feature.detail.station.riverName }}</div>
          </div>
        </div>
        <!-- Lukk. Het «Videre →» fram til v5.18.0, fra den første 3D-visningen
             der kortene BARE var severdigheter langs en valgt sti og pila
             betydde «gå videre på turen». Nå kommer de fleste kortene av et
             trykk på en nål — der er «videre» meningsløst, og X-en sier det
             den gjør. Handlingen er uendret: et trykket kort lukkes, et
             turstopp hoppes over. -->
        <TekstStorrelseKnapp tema="natt" class="mt-0.5" />
        <button @click="emit('skip')"
                aria-label="Lukk"
                class="shrink-0 w-8 h-8 rounded-full bg-white/15 flex items-center justify-center
                       active:bg-white/25">
          <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
               stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
          </svg>
        </button>
      </div>

      <!-- Leksikon-teksten: lukket til man ber om den. Kortet ligger over
           kartet man ser på, og de fleste trykk på en nål er for å se, ikke lese. -->
      <div v-if="info" class="mt-2 border-t border-white/12 pt-1.5" data-naal-info
           :style="{ zoom: uiTextScale }">
        <button type="button" @click="vippInfo" :aria-expanded="infoApen"
                class="w-full min-h-9 flex items-center justify-between gap-2 text-left
                       text-[0.75rem] font-medium text-white/90">
          <span>Om stedet</span>
          <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 transition-transform"
               :class="infoApen ? 'rotate-180' : ''" fill="none" stroke="currentColor"
               stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
        <div v-if="infoApen"
             class="overflow-y-auto overscroll-contain touch-pan-y space-y-2 pb-1"
             :style="{ maxHeight: `${34 / (uiTextScale || 1)}vh` }">
          <p v-if="info.extract" class="text-[0.75rem] text-white/85 leading-snug">{{ info.extract }}</p>
          <div v-if="info.url" class="flex flex-wrap gap-2">
            <a :href="info.url" :target="eksternTarget" rel="noopener"
               class="inline-flex items-center min-h-9 px-2.5 rounded-lg border border-white/25 bg-white/10 text-[0.6875rem]">
              {{ kildeNavn(info.source) }} ↗
            </a>
            <a v-if="info.secondary?.url" :href="info.secondary.url" :target="eksternTarget" rel="noopener"
               class="inline-flex items-center min-h-9 px-2.5 rounded-lg border border-white/15 bg-white/5 text-white/85 text-[0.6875rem]">
              {{ info.secondary.title }} ({{ kildeNavn(info.secondary.source) }}) ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<style scoped>
.tour3d-card-enter-active, .tour3d-card-leave-active { transition: opacity .25s ease, transform .25s ease; }
.tour3d-card-enter-from, .tour3d-card-leave-to { opacity: 0; transform: translateY(8px); }
</style>

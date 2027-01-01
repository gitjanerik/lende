<script setup>
// «Når kommer sola hit?» — en klokke man drar i, og skyggene i terrenget følger.
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { solTider, himmelFor } from '../../lib/tour3d/astronomi.js'

const props = defineProps({
  lat: { type: Number, required: true },
  lon: { type: Number, required: true },
  uiTextScale: { type: Number, default: 1 },
  // Knappene følger teksten, men deler linje med klokka og skyveren.
  toppSkala: { type: Number, default: 1 },
  valg: { type: Object, required: true },
  // Fjellene utenfor kartet: 'henter' | 'med' | 'delvis' | 'uten'
  fjell: { type: String, default: 'uten' },
})
const emit = defineEmits(['tid', 'lukk', 'update:valg'])

const FJELL = {
  henter: 'Henter fjellene rundt kartet …',
  med: 'Fjellene rundt kartet er regnet med.',
  delvis: 'Fjellene rundt er regnet med, men noen mangler høydedata.',
  uten: 'Fjell utenfor kartet er ikke regnet med.',
}

const ledigTopp = computed(() => `${Math.round(44 * props.toppSkala) + 40}px`)

const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches
const aar = new Date().getFullYear()
const DAGER = [
  { id: 'idag', navn: 'I dag', dato: () => new Date() },
  { id: 'juni', navn: '21. juni', dato: () => new Date(aar, 5, 21, 12) },
  { id: 'des', navn: '21. des.', dato: () => new Date(aar, 11, 21, 12) },
]
const dag = ref(props.valg.dag)
const dato = computed(() => DAGER.find((d) => d.id === dag.value).dato())
const tider = computed(() => solTider({ lat: props.lat, lon: props.lon, dato: dato.value }))
const minutt = (d) => d.getHours() * 60 + d.getMinutes()
const fra = computed(() => (tider.value?.oppgang ? minutt(tider.value.oppgang) + 1 : 0))
const til = computed(() => {
  const n = tider.value?.nedgang ? minutt(tider.value.nedgang) - 1 : 1439
  return n > fra.value ? n : 1439
})
const doegn = computed(() => tider.value?.tilstand === 'midnattssol')
const visTid = (d) => (d ? kl(minutt(d)) : '–')
const morkt = computed(() => tider.value?.tilstand === 'morketid')

const naa = new Date()
const klokke = ref(props.valg.klokke ?? minutt(naa))
const klem = () => { klokke.value = Math.min(til.value, Math.max(fra.value, klokke.value)) }
klem()

const tid = computed(() => {
  const d = new Date(dato.value)
  d.setHours(0, klokke.value, 0, 0)
  return d
})
const sol = computed(() => himmelFor({ lat: props.lat, lon: props.lon, dato: tid.value }).sol)
const RETN = ['nord', 'nordøst', 'øst', 'sørøst', 'sør', 'sørvest', 'vest', 'nordvest']
const retning = computed(() => RETN[Math.round(sol.value.azimut / (Math.PI / 4)) % 8])
const grader = computed(() => Math.max(0, Math.round(sol.value.hoyde * 180 / Math.PI)))
const kl = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const valgt = computed(() => kl(klokke.value))
const tekst = computed(() => `Klokka ${valgt.value}, sola står ${grader.value} grader over horisonten i ${retning.value}`)

let bedt = 0
const meld = () => { bedt = 0; emit('tid', morkt.value ? null : tid.value) }
watch([tid, morkt], () => {
  emit('update:valg', { dag: dag.value, klokke: klokke.value })
  bedt ||= requestAnimationFrame(meld)
})
// Samme plass i dagen når datoen byttes: kveld i juni er kveld i desember, ikke mørke.
watch([fra, til], ([f, t], [f0, t0]) => {
  const andel = Math.min(0.9, Math.max(0.1, (klokke.value - f0) / Math.max(1, t0 - f0)))
  klokke.value = Math.round(f + andel * (t - f))
}, { flush: 'sync' })
const skyver = ref(null)
onMounted(() => {
  meld()
  skyver.value?.focus({ preventScroll: true })
})

const spiller = ref(false)
let bilde = 0
let forrige = 0
let flyt = 0
function steg(t) {
  if (!spiller.value) return
  flyt += Math.min(80, t - forrige) * (til.value - fra.value) / 14000
  forrige = t
  if (flyt >= til.value) { klokke.value = til.value; spiller.value = false; return }
  if (Math.round(flyt / 3) * 3 !== klokke.value) klokke.value = Math.min(til.value, Math.round(flyt / 3) * 3)
  bilde = requestAnimationFrame(steg)
}
function spill() {
  spiller.value = !spiller.value
  if (!spiller.value) return
  flyt = klokke.value >= til.value - 5 ? fra.value : klokke.value
  forrige = performance.now()
  bilde = requestAnimationFrame(steg)
}
onUnmounted(() => { cancelAnimationFrame(bilde); cancelAnimationFrame(bedt) })
</script>

<template>
  <section class="sollys" aria-label="Sollys gjennom dagen" data-sollys>
    <header>
      <p v-if="morkt" class="tall" :style="{ zoom: uiTextScale }">Sola kommer ikke opp denne dagen</p>
      <p v-else class="tall" :style="{ zoom: uiTextScale }"><strong>{{ valgt }}</strong> <span>{{ grader }}° i {{ retning }}</span></p>
      <button type="button" class="ikon" :style="{ zoom: toppSkala }" aria-label="Lukk sollys" @click="emit('lukk')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </header>
    <div v-if="!morkt" class="skyv">
      <button v-if="!rolig" type="button" class="ikon spill" :style="{ zoom: toppSkala }"
              :aria-label="spiller ? 'Stopp dagen' : 'Spill av dagen'" @click="spill">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path v-if="spiller" d="M8 5v14M16 5v14"/>
          <path v-else class="fylt" d="M8 5l11 7-11 7z"/>
        </svg>
      </button>
      <div class="spor">
        <input ref="skyver" :style="{ zoom: toppSkala }" v-model.number="klokke" type="range" :min="fra" :max="til" step="1"
               aria-label="Klokkeslett" :aria-valuetext="tekst" @pointerdown="spiller = false">
        <div class="ender" aria-hidden="true" :style="{ zoom: uiTextScale }">
          <template v-if="doegn"><span>Sola er oppe hele døgnet</span></template>
          <template v-else><span>Opp {{ visTid(tider?.oppgang) }}</span><span>Ned {{ visTid(tider?.nedgang) }}</span></template>
        </div>
      </div>
    </div>
    <div class="dager" role="radiogroup" aria-label="Dato">
      <label v-for="d in DAGER" :key="d.id" :class="{ paa: dag === d.id }">
        <input v-model="dag" type="radio" name="soldag" :value="d.id"><span :style="{ zoom: uiTextScale }">{{ d.navn }}</span>
      </label>
    </div>
    <p v-if="!morkt" class="forbehold" role="status" :data-fjell="fjell" :style="{ zoom: uiTextScale }">{{ FJELL[fjell] }}</p>
  </section>
</template>

<style scoped>
.sollys {
  width: min(100%, 26rem);
  padding: .5rem .5rem .625rem .875rem;
  border-radius: 1.25rem;
  background: rgb(18 22 20 / .84);
  backdrop-filter: blur(14px);
  color: #fff;
  max-height: calc(100dvh - v-bind(ledigTopp));
  overflow-y: auto;
  overscroll-behavior: contain;
}
header { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
.tall { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .625rem; font-size: .875rem; color: #e8e6dd; }
.tall strong { font-size: 1.5rem; font-weight: 600; line-height: 1.2; font-variant-numeric: tabular-nums; color: #fff; }
.ikon { width: 44px; height: 44px; flex: none; display: grid; place-items: center; border-radius: 50%; }
.ikon svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.ikon .fylt { fill: currentColor; }
.spill { background: var(--color-aksent-600); color: var(--color-on-aksent); }
.skyv { display: flex; align-items: flex-start; gap: .75rem; padding-right: .5rem; }
.spor { flex: 1; min-width: 0; }
input[type=range] { appearance: none; width: 100%; height: 44px; background: none; cursor: pointer; touch-action: none; }
input[type=range]::-webkit-slider-runnable-track {
  height: 10px; border-radius: 5px;
  background: linear-gradient(90deg, #e58a5b, #f6d58c 18%, #fff6dc 50%, #f6d58c 82%, #e58a5b);
}
input[type=range]::-moz-range-track {
  height: 10px; border-radius: 5px;
  background: linear-gradient(90deg, #e58a5b, #f6d58c 18%, #fff6dc 50%, #f6d58c 82%, #e58a5b);
}
input[type=range]::-webkit-slider-thumb {
  appearance: none; width: 28px; height: 28px; margin-top: -9px; border-radius: 50%;
  background: #f5c33b; border: 3px solid #fff; box-shadow: 0 1px 5px rgb(0 0 0 / .5);
}
input[type=range]::-moz-range-thumb {
  width: 22px; height: 22px; border-radius: 50%; background: #f5c33b; border: 3px solid #fff;
}
.ender { display: flex; justify-content: space-between; margin-top: -.375rem; font-size: .75rem; color: #d3d1c6; font-variant-numeric: tabular-nums; }
.forbehold { margin: .5rem 0 0 .375rem; font-size: .75rem; line-height: 1.35; color: #d3d1c6; }
.dager { display: flex; flex-wrap: wrap; gap: .375rem; margin: .5rem .375rem 0 0; }
.dager label {
  position: relative; flex: 1; min-height: 44px; display: grid; place-items: center; padding: 0 .25rem;
  border-radius: .75rem; font-size: .8125rem; font-weight: 500; text-align: center;
  background: rgb(255 255 255 / .1); cursor: pointer;
}
.dager label.paa { background: #fff; color: #161a17; }
.dager input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.dager label:focus-within, .ikon:focus-visible { outline: 3px solid var(--color-aksent-400); outline-offset: 2px; }
@media (max-height: 26rem) {
  .sollys { padding-block: .125rem .375rem; }
  .skyv { margin-top: -.375rem; }
  .dager { margin-top: .25rem; }
  .forbehold { margin-top: .25rem; }
}
input[type=range]:focus-visible { outline: 3px solid var(--color-aksent-400); outline-offset: -4px; border-radius: 1rem; }
</style>

<script setup>
// «Ta med i fila»: brukerens eget innhold i eksporten. Ett valg per kart
// (lib/taMed.js), og det gjelder ALLE utgangene i Eksport-fana — bildefilene,
// GPX og offline-fila — pluss nedlastingen i «Mine kart».
import { ref, computed } from 'vue'
import { normaliserTaMed, stiErValgt, veksleStiValg } from '../../lib/taMed.js'
import { STI_FARGE } from '../../lib/eksportMerker.js'

const props = defineProps({
  modelValue: { type: Object, default: null },
  stier: { type: Array, default: () => [] },
  antallStedsmerker: { type: Number, default: 0 },
  antallStjerner: { type: Number, default: 0 },
  antallSpor: { type: Number, default: 0 },
})
const emit = defineEmits(['update:modelValue'])

const v = computed(() => normaliserTaMed(props.modelValue))
const stiApen = ref(false)
const antallValgteStier = computed(() => props.stier.filter((s) => stiErValgt(s, v.value)).length)

const rader = computed(() => [
  { id: 'stedsmerker', tekst: 'Stedsmerker', antall: props.antallStedsmerker, hint: 'Røde dråper med navn' },
  { id: 'stjerner', tekst: 'Stjernemerkede kulturminner', antall: props.antallStjerner, hint: 'Gul ring i bildefilene' },
  { id: 'spor', tekst: 'GPS-spor', antall: props.antallSpor, hint: 'Bare i GPX og offline-fila' },
].filter((r) => r.antall > 0))

const synlig = computed(() => props.stier.length > 0 || rader.value.length > 0)

function sett(id, paa) { emit('update:modelValue', { ...v.value, [id]: paa }) }
function veksleSti(id) {
  emit('update:modelValue', { ...veksleStiValg(props.stier, v.value, id), stier: true })
}
</script>

<template>
  <section v-if="synlig" data-ta-med aria-labelledby="ta-med-tittel"
           class="rounded-lg bg-ink/5 px-3 py-2 mb-3">
    <h3 id="ta-med-tittel" class="text-ink-3 text-[11px] uppercase tracking-wide mb-1">Ta med i fila</h3>

    <div v-if="stier.length" data-ta-med-stier>
      <div class="flex items-center gap-2">
        <label class="flex-1 min-w-0 flex items-center gap-3 min-h-11 cursor-pointer">
          <input type="checkbox" class="ta-med-hake" :checked="v.stier"
                 @change="sett('stier', $event.target.checked)" />
          <span class="text-[13px] text-ink">
            Lagrede stier
            <span class="text-ink-3 tabular-nums">({{ v.stier ? `${antallValgteStier} av ${stier.length}` : stier.length }})</span>
          </span>
        </label>
        <button type="button" class="treff-44 shrink-0 w-11 h-11 -mr-2 flex items-center justify-center text-ink-3"
                :aria-expanded="stiApen" aria-controls="ta-med-stiliste"
                :aria-label="stiApen ? 'Skjul stiene' : 'Velg hvilke stier'"
                :disabled="!v.stier" :class="!v.stier && 'opacity-40'"
                @click="stiApen = !stiApen">
          <svg viewBox="0 0 24 24" class="w-4 h-4 transition-transform" :class="stiApen && 'rotate-180'"
               fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>
      <ul v-if="stiApen && v.stier" id="ta-med-stiliste" class="pl-7 pb-1">
        <li v-for="s in stier" :key="s.id">
          <label class="flex items-center gap-3 min-h-11 cursor-pointer">
            <input type="checkbox" class="ta-med-hake" :checked="stiErValgt(s, v)" @change="veksleSti(s.id)" />
            <span class="w-3 h-0.5 rounded-full shrink-0" :style="{ background: STI_FARGE }" aria-hidden="true"></span>
            <span class="text-[12px] text-ink-2 truncate">{{ s.navn }}</span>
          </label>
        </li>
      </ul>
    </div>

    <label v-for="r in rader" :key="r.id" :data-ta-med-rad="r.id"
           class="flex items-center gap-3 min-h-11 cursor-pointer">
      <input type="checkbox" class="ta-med-hake" :checked="v[r.id]"
             @change="sett(r.id, $event.target.checked)" />
      <span class="min-w-0">
        <span class="block text-[13px] text-ink">{{ r.tekst }} <span class="text-ink-3 tabular-nums">({{ r.antall }})</span></span>
        <span class="block text-[11px] text-ink-3 leading-snug">{{ r.hint }}</span>
      </span>
    </label>
  </section>
</template>

<style scoped>
.ta-med-hake {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
  accent-color: var(--color-aksent-500, #f5c400);
}
</style>

<script setup>
import { computed, ref } from 'vue'
import { useUiTheme } from '../composables/useUiTheme.js'
import { useUiTextScale, UI_TEXT_MIN, UI_TEXT_MAKS } from '../composables/useUiTextScale.js'
import { useLabelFonts } from '../composables/useLabelFonts.js'
import HovedfargeValg from './HovedfargeValg.vue'

const { theme, setTheme } = useUiTheme()
const { uiTextScale, valgtSkala, systemSkala, setTextScale, folgSystemet } = useUiTextScale()
const { fontPairId, FONT_PAIRS } = useLabelFonts()

const THEMES = [
  { value: 'lyst', label: 'Lys',
    d: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 2.5v2m0 15v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2.5 12h2m15 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' },
  { value: 'mørkt', label: 'Mørk', d: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z' },
  { value: 'auto', label: 'Auto', d: 'M13 3 5 14h6l-1 7 8-11h-6l1-7Z' },
]

const MIN_PST = Math.round(UI_TEXT_MIN * 100)
const MAKS_PST = Math.round(UI_TEXT_MAKS * 100)
// Skalaen settes ved SLIPP (`change`): på `input` flytter sporet seg under
// tommelen. Tallet følger likevel fingeren.
const draProsent = ref(null)
const visProsent = computed(() => draProsent.value ?? Math.round(uiTextScale.value * 100))
function tekstSlipp(e) {
  draProsent.value = null
  setTextScale(e.target.valueAsNumber / 100)
}
</script>

<template>
  <div class="px-4 py-5 flex flex-col gap-7">
    <section aria-labelledby="utseende-tema">
      <h3 id="utseende-tema" class="ut-tittel">Lyst eller mørkt</h3>
      <div class="flex gap-1.5 p-1 rounded-2xl bg-ink/8" role="group" aria-labelledby="utseende-tema">
        <button v-for="t in THEMES" :key="t.value" type="button"
                :aria-pressed="theme === t.value" @click="setTheme(t.value)"
                class="flex-1 min-w-0 min-h-11 py-2 rounded-xl flex flex-col items-center gap-1
                       text-[13px] font-semibold transition-colors"
                :class="theme === t.value ? 'bg-aksent-600 text-on-aksent' : 'text-ink-2'">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
               stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path :d="t.d" />
          </svg>{{ t.label }}
        </button>
      </div>
    </section>

    <HovedfargeValg />

    <section aria-labelledby="utseende-tekst">
      <!-- Høyden rommer den største prosenten: tallet vokser under draget, og
           sporet skal stå i ro. -->
      <div class="min-h-8 flex items-end justify-between gap-3">
        <h3 id="utseende-tekst" class="ut-tittel ut-tittel--rad">Tekststørrelse i Lende</h3>
        <div data-tekst-verdi role="status" aria-live="polite"
             class="shrink-0 font-semibold tabular-nums leading-tight text-aksent-400"
             :style="{ fontSize: `${13 + (visProsent - MIN_PST) * 0.11}px` }">{{ visProsent }} %</div>
      </div>
      <input type="range" data-tekst-slider class="w-full h-11 accent-aksent-400 cursor-pointer"
             :min="MIN_PST" :max="MAKS_PST" step="1" :value="visProsent"
             aria-label="Tekststørrelse i grensesnittet, prosent"
             :aria-valuetext="`${visProsent} prosent`"
             @input="draProsent = $event.target.valueAsNumber" @change="tekstSlipp" />
      <button v-if="valgtSkala !== null && valgtSkala !== systemSkala" type="button" data-folg-system
              class="min-h-11 text-left text-[13px] text-ink-2 underline underline-offset-2"
              @click="folgSystemet">
        Følg enhetens skriftstørrelse ({{ Math.round(systemSkala * 100) }} %)
      </button>
      <p v-else-if="valgtSkala === null && systemSkala > 1" class="text-[13px] text-ink-3">
        Følger skriftstørrelsen på enheten din.
      </p>
    </section>

    <fieldset class="min-w-0" data-skriftvalg>
      <legend class="ut-tittel">Skrift på kartet</legend>
      <div class="flex flex-col gap-2">
        <label v-for="p in FONT_PAIRS" :key="p.id"
               class="flex items-center gap-3 rounded-xl border px-3 py-2.5 cursor-pointer transition-colors
                      has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2
                      has-[:focus-visible]:outline-aksent-400"
               :class="fontPairId === p.id ? 'bg-aksent-500/20 border-aksent-400' : 'bg-ink/5 border-ink/10'">
          <input v-model="fontPairId" type="radio" name="skriftpar" :value="p.id"
                 class="w-5 h-5 shrink-0 accent-aksent-400" />
          <span class="min-w-0">
            <span class="flex flex-wrap items-baseline gap-x-2.5 text-[17px] leading-snug" aria-hidden="true">
              <span class="text-ink" :style="{ fontFamily: p.land }">Vardåsen</span>
              <span class="italic text-ink-2" :style="{ fontFamily: p.water }">Damtjern</span>
            </span>
            <span class="block text-[12px] text-ink-3">{{ p.id }}</span>
          </span>
        </label>
      </div>
      <p class="mt-2 text-[12px] leading-snug text-ink-3">
        Steder og topper står i den første skriften, vann i den andre.
        Gjelder alle kart. Svært gamle kart må bygges på nytt.
      </p>
    </fieldset>
  </div>
</template>

<style scoped>
.ut-tittel {
  margin-bottom: 8px; font-size: 13px; font-weight: 600; color: var(--color-ink-2);
}
.ut-tittel--rad { margin-bottom: 0; }
</style>

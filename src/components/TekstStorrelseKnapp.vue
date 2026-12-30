<script setup>
// Tekststørrelse-knapp for infopanelene. Ett trykk = neste hakk i lista 100/125/150/200,
// med runding tilbake til 100. Hovedmenyen setter en FRI verdi mellom 100 og 200 %, og
// knappen viser den nøyaktig; trykket flytter til første hakk OVER den.
//
// FIRE TING SOM MÅ STÅ:
//
// 1. VERDIEN STÅR PÅ KNAPPEN. Uten den er tilstanden skjult.
// 2. SKALAEN ER GLOBAL. `useUiTextScale` er en modulnivå-singleton, delt med slideren i
//    hovedmenyen.
// 3. NAVNET SKILLER DEN FRA KART-ETIKETTENE («Tekststørrelse på kart-etiketter»). Derfor
//    «i grensesnittet» i aria-labelen; røyktesten har truffet feil knapp uten det.
// 4. KNAPPEN SKALERER IKKE SEG SELV. Den står utenfor tekst-kolonnen som bærer `zoom`,
//    ellers vokser den ut av headeren ved 200 %. Unntaket er 3D-infokortet, der hele
//    kortet er én zoomet boks.
import { computed } from 'vue'
import { useUiTextScale } from '../composables/useUiTextScale.js'

const props = defineProps({
  // 'lys' = ark/skuff på surface-bakgrunn, 'natt' = 3D-overlegget.
  tema: { type: String, default: 'lys' },
})

const { uiTextScale, cycleTextScale } = useUiTextScale()
const prosent = computed(() => Math.round((uiTextScale.value || 1) * 100))

// Nattvarianten er nakent ikon i 28 px, lik de andre knappene i 3D-kortet;
// lysvarianten er en pille i 32 px, lik lukkeknappen i arkene.
const temaKlasse = computed(() => props.tema === 'natt'
  ? 'h-7 px-1 text-white/75'
  : 'h-8 px-1.5 rounded-full bg-ink/5 border border-ink/10 text-ink-2')
</script>

<template>
  <button type="button"
          @pointerdown.stop
          @click.stop="cycleTextScale()"
          :aria-label="`Tekststørrelse i grensesnittet: ${prosent} prosent — trykk for neste`"
          :title="`Tekststørrelse ${prosent} %`"
          class="shrink-0 flex items-center gap-0.5 active:scale-90 transition"
          :class="temaKlasse">
    <span class="text-[13px] font-semibold leading-none" aria-hidden="true">A</span>
    <span class="text-[9px] font-semibold tabular-nums leading-none" aria-hidden="true">{{ prosent }}</span>
  </button>
</template>

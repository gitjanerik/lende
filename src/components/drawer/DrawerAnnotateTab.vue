<script setup>
// Funksjons-arket «Stedsmerker»: slå på plassering. Lista over merkene som er
// satt bor i «Lagret» fra v9.0.45 — Merk er handlingen, Lagret arkivet.
// annot-composablen sendes inn som objekt (.value-idiomet); selectSymbol
// er forelder-logikk (modus + render).
import AnnotationIcon from '../AnnotationIcon.vue'

defineProps({
  annot: { type: Object, required: true },
  selectSymbol: { type: Function, required: true },
  antall: { type: Number, default: 0 },
})
defineEmits(['til-lagret'])
</script>

<template>
  <div>
    <button @click="selectSymbol('stedsmerke')"
            :aria-pressed="annot.selectedSymbol.value === 'stedsmerke'"
            class="w-full px-3 min-h-11 rounded-lg border text-[12px] active:scale-[0.98] transition
                   flex items-center justify-center gap-2 mb-2"
            :class="annot.selectedSymbol.value === 'stedsmerke'
                    ? 'bg-slate-400/30 border-slate-200/60 text-ink'
                    : 'bg-ink/5 border-ink/10 text-ink-2'">
      <AnnotationIcon/>
      Plasser stedsmerke
    </button>
    <p class="text-[10.5px] text-ink-4 leading-snug mb-3">
      Slå på plassering og trykk på kartet der merket skal stå.
    </p>
    <button v-if="antall" type="button" data-til-lagret="steder"
            class="w-full min-h-11 rounded-lg bg-ink/5 border border-ink/10 text-[12px] text-ink-2 active:bg-ink/10"
            @click="$emit('til-lagret')">
      Stedsmerkene dine ({{ antall }}) ligger under Lagret
    </button>
  </div>
</template>

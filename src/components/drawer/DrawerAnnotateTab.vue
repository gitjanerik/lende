<script setup>
// Funksjons-arket «Stedsmerker»: slå på plassering, og liste over de som er
// satt. annot-composablen sendes inn som objekt (.value-idiomet); selectSymbol
// er forelder-logikk (modus + render).
import AnnotationIcon from '../AnnotationIcon.vue'

defineProps({
  annot: { type: Object, required: true },
  selectSymbol: { type: Function, required: true },
})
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

    <template v-if="annot.annotations.value.length">
      <div class="flex gap-2 text-[11px] text-ink-3 mb-2">
        <span>{{ annot.annotations.value.length }} stedsmerke(r)</span>
        <button @click="annot.clearAll(); annot.persist()"
                class="ml-auto text-red-300 active:text-red-100">Slett alle</button>
      </div>
      <div class="space-y-1 mb-2 max-h-56 overflow-y-auto pr-1">
        <div v-for="a in annot.annotations.value" :key="a.id"
             class="flex items-center gap-2 px-2.5 py-1.5 rounded-md
                    bg-ink/5 border border-ink/10 text-ink-2">
          <AnnotationIcon/>
          <span class="text-[12px] flex-1 truncate">Stedsmerke</span>
          <span class="text-[10px] text-ink-4 tabular-nums shrink-0">
            {{ Math.round(a.x) }},&nbsp;{{ Math.round(a.y) }}
          </span>
          <button @click="annot.remove(a.id); annot.persist()"
                  class="w-6 h-6 flex items-center justify-center rounded-md
                         text-ink-3 active:scale-90 active:bg-rose-500/20
                         active:text-rose-200 shrink-0"
                  aria-label="Slett stedsmerke">
            <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
                 stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    </template>
    <div v-else class="text-[10px] text-ink-4 leading-snug">
      Slå på plassering og trykk på kartet der merket skal stå.
    </div>
  </div>
</template>

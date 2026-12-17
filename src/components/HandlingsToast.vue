<script setup>
// Toast med én handling (v9.0.43): «Lagret som «…» · Gi navn», «Slettet «…» ·
// Angre». Står over dokka (`--dokk-fri`), som de andre toastene, men tar trykk.
defineProps({
  toast: { type: Object, default: null },   // { tekst, handling, kjor }
  uiTextScale: { type: Number, default: 1 },
  stilBand: { type: Object, default: () => ({}) },
  // Står et ark oppe (f.eks. «Stier og spor», der man sletter), legges toasten
  // øverst — nederst ville arket dekket den.
  topp: { type: Boolean, default: false },
})
defineEmits(['lukk'])
</script>

<template>
  <div class="absolute left-0 z-[60] px-3 flex justify-center pointer-events-none"
       :style="[stilBand, topp ? { top: 'var(--ovl-top)' } : { bottom: 'var(--dokk-fri)' }]"
       role="status" aria-live="polite">
    <Transition name="chip-fade">
      <div v-if="toast" data-handlings-toast
           class="pointer-events-auto max-w-full flex items-center gap-1 pl-3.5 pr-1 py-1 rounded-2xl
                  bg-overlay/95 text-ink text-[12.5px] font-medium shadow-lg backdrop-blur border border-ink/10">
        <span class="min-w-0 truncate" :style="{ zoom: uiTextScale }">{{ toast.tekst }}</span>
        <button v-if="toast.handling" type="button" @click="toast.kjor()"
                class="shrink-0 min-h-11 px-3 rounded-xl font-semibold text-aksent-300 active:bg-ink/10">
          <span :style="{ zoom: uiTextScale }">{{ toast.handling }}</span>
        </button>
        <button type="button" @click="$emit('lukk')" aria-label="Lukk melding"
                class="shrink-0 w-11 h-11 flex items-center justify-center rounded-xl text-ink-3 active:bg-ink/10">
          <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
               stroke-width="2.6" stroke-linecap="round" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
          </svg>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.chip-fade-enter-active, .chip-fade-leave-active { transition: opacity 0.18s ease; }
.chip-fade-enter-from, .chip-fade-leave-to       { opacity: 0; }
</style>

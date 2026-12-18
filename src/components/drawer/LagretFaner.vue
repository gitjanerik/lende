<script setup>
// Fane-rada i «Lagret» (v9.0.45). Står i arkets header, så den ruller ikke bort
// med lista. Hver fane bærer antallet — en tom fane er et svar, ikke en feil.
import { nextTick } from 'vue'
import { LAGRET_FANER, nabofane } from '../../lib/lagret.js'

defineProps({
  antall: { type: Object, default: () => ({}) },
})
const fane = defineModel('fane', { default: 'stier' })

async function pil(steg, e) {
  const rad = e.currentTarget?.parentElement
  fane.value = nabofane(fane.value, steg)
  await nextTick()
  rad?.querySelector(`[data-lagret-fane="${fane.value}"]`)?.focus()
}
</script>

<template>
  <div role="tablist" aria-label="Lagret i kartet" data-lagret-faner
       class="grid grid-cols-4 gap-1 pt-2">
    <button v-for="f in LAGRET_FANER" :key="f.id" type="button" role="tab"
            :id="`lagret-fane-${f.id}`" :data-lagret-fane="f.id"
            :aria-selected="fane === f.id" :aria-controls="`lagret-panel-${f.id}`"
            :tabindex="fane === f.id ? 0 : -1"
            class="min-h-11 px-1 rounded-lg text-[12px] font-medium flex flex-col items-center justify-center
                   leading-tight active:scale-[0.98] transition"
            :class="fane === f.id ? 'bg-ink/15 text-ink' : 'text-ink-3 active:bg-ink/10'"
            @click="fane = f.id"
            @keydown.right.prevent="pil(1, $event)"
            @keydown.left.prevent="pil(-1, $event)">
      <span>{{ f.tekst }}</span>
      <span class="text-[10.5px] tabular-nums" :class="fane === f.id ? 'text-ink-2' : 'text-ink-4'">
        {{ antall[f.id] ?? 0 }}
      </span>
    </button>
  </div>
</template>

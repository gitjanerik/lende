<script setup>
import { ref, computed, defineAsyncComponent } from 'vue'
import { LANDEMERKER } from '../lib/landemerker/register.js'

const LandemerkeViser = defineAsyncComponent(() => import('./LandemerkeViser.vue'))

const sok = ref('')
const aapen = ref(null)
const byer = computed(() => {
  const ord = sok.value.toLocaleLowerCase('nb').split(/\s+/).filter(Boolean)
  const ut = new Map()
  for (const l of LANDEMERKER) {
    const tekst = [l.navn, l.kort, l.by, l.arkitekt].join(' ').toLocaleLowerCase('nb')
    if (!ord.every((o) => tekst.includes(o))) continue
    if (!ut.has(l.by)) ut.set(l.by, [])
    ut.get(l.by).push(l)
  }
  return [...ut].map(([by, bygg]) => ({ by, bygg: bygg.sort((a, b) => a.navn.localeCompare(b.navn, 'nb')) }))
})
const antall = computed(() => byer.value.reduce((n, b) => n + b.bygg.length, 0))
</script>

<template>
  <div class="rounded-xl bg-surface border border-ink/10 overflow-hidden" data-landemerkeliste>
    <label class="flex items-center gap-2 px-3 py-2 border-b border-ink/10">
      <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 text-ink-3" fill="none" stroke="currentColor"
           stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/>
      </svg>
      <span class="sr-only">Søk etter bygg eller by</span>
      <input :value="sok" @input="sok = $event.target.value" type="search" autocomplete="off" placeholder="Søk etter bygg eller by …"
             class="flex-1 min-w-0 min-h-9 bg-transparent text-[14px] text-ink placeholder:text-ink-4 outline-none py-1"/>
      <span class="text-[11px] text-ink-4 tabular-nums shrink-0" aria-live="polite">
        {{ antall }}<span class="sr-only"> bygg</span>
      </span>
    </label>
    <p v-if="!antall" class="px-3 py-3 text-[13px] text-ink-3">Ingen bygg med 3D-modell passer.</p>
    <section v-for="b in byer" :key="b.by">
      <h4 class="px-3 pt-3 pb-1 text-[12px] font-semibold text-ink-3">{{ b.by }}</h4>
      <ul class="divide-y divide-ink/5">
        <li v-for="l in b.bygg" :key="l.id">
          <button type="button" :data-bygg="l.id" :aria-expanded="aapen === l.id"
                  class="w-full min-h-11 text-left px-3 py-2.5 flex items-center gap-3 hover:bg-ink/5
                         active:bg-ink/10 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2
                         focus-visible:outline-aksent-400"
                  @click="aapen = aapen === l.id ? null : l.id">
            <span class="min-w-0 flex-1">
              <span class="block text-[14px] text-ink">{{ l.navn }}</span>
              <span class="block text-[12px] text-ink-3">{{ l.aar }} · {{ l.arkitekt }}</span>
            </span>
            <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0 text-ink-4 transition-transform motion-reduce:transition-none"
                 :class="aapen === l.id ? 'rotate-180' : ''" fill="none" stroke="currentColor"
                 stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6"/>
            </svg>
          </button>
          <LandemerkeViser v-if="aapen === l.id" :landemerke="l" />
        </li>
      </ul>
    </section>
  </div>
</template>

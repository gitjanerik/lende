<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  // [{ id, navn, hint, paa }]
  lag: { type: Array, required: true },
  groups: { type: Array, required: true },      // PIN_GROUPS
  counts: { type: Object, default: () => ({}) },
  modelValue: { type: Object, required: true }, // { [key]: boolean }
  loading: { type: Boolean, default: false },
  visNaaler: { type: Boolean, default: true },
})
const emit = defineEmits(['update:modelValue', 'veksle'])

const typerApne = ref(false)

const grupper = computed(() => props.groups.filter(g => (props.counts[g.key] ?? 0) > 0))
const antallPaa = computed(() =>
  grupper.value.reduce((n, g) => n + (props.modelValue[g.key] ? props.counts[g.key] : 0), 0))
const allePaa = computed(() => grupper.value.every(g => props.modelValue[g.key]))

function veksleType(key) {
  emit('update:modelValue', { ...props.modelValue, [key]: !props.modelValue[key] })
}
function settAlle(paa) {
  emit('update:modelValue', {
    ...props.modelValue,
    ...Object.fromEntries(grupper.value.map(g => [g.key, paa])),
  })
}
</script>

<template>
  <div id="tour3d-kartlag" role="group" aria-label="Kartlag">
    <div class="grid gap-x-4 grid-cols-[repeat(auto-fit,minmax(min(13.5rem,100%),1fr))]">
      <button v-for="l in lag" :key="l.id" type="button" role="switch" :aria-checked="l.paa" :data-lag="l.id"
              @click="emit('veksle', l.id)"
              class="min-h-12 py-1.5 flex items-center justify-between gap-3 text-left">
        <span class="min-w-0 leading-snug">
          <span class="block text-[0.8125rem] font-medium text-white">{{ l.navn }}</span>
          <span v-if="l.hint" class="block text-[0.6875rem] text-white/75">{{ l.hint }}</span>
        </span>
        <span class="relative shrink-0 w-10 h-6 rounded-full border transition-colors" aria-hidden="true"
              :class="l.paa ? 'bg-white border-white' : 'border-white/65'">
          <span class="absolute top-1/2 left-1 w-4 h-4 -translate-y-1/2 rounded-full transition-transform
                       motion-reduce:transition-none"
                :class="l.paa ? 'translate-x-[0.875rem] bg-gray-900' : 'bg-white/85'"></span>
        </span>
      </button>
    </div>

    <div v-if="visNaaler && grupper.length" class="mt-1 border-t border-white/15">
      <button type="button" @click="typerApne = !typerApne" data-velg-typer
              :aria-expanded="typerApne" aria-controls="tour3d-naaletyper"
              class="w-full min-h-12 flex items-center justify-between gap-3 text-left text-[0.8125rem] font-medium text-white">
        <span>Velg typer knappenåler</span>
        <span class="flex items-center gap-1.5 shrink-0">
          <span class="tabular-nums text-white/75">{{ antallPaa }}</span>
          <svg viewBox="0 0 24 24" class="w-4 h-4 transition-transform" :class="typerApne ? 'rotate-180' : ''"
               fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"
               aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
        </span>
      </button>
      <div v-if="typerApne" id="tour3d-naaletyper">
        <div class="grid gap-x-4 grid-cols-[repeat(auto-fit,minmax(min(13.5rem,100%),1fr))]">
          <button v-for="g in grupper" :key="g.key" type="button" @click="veksleType(g.key)"
                  role="checkbox" :aria-checked="!!modelValue[g.key]"
                  class="min-h-11 flex items-center gap-2.5 text-left text-xs"
                  :class="modelValue[g.key] ? 'text-white' : 'text-white/75'">
            <span class="w-4 h-4 shrink-0 rounded-sm border flex items-center justify-center"
                  :class="modelValue[g.key] ? 'bg-white border-white' : 'border-white/70'">
              <svg v-if="modelValue[g.key]" viewBox="0 0 24 24" class="w-3 h-3 text-gray-900"
                   fill="none" stroke="currentColor" stroke-width="3.5"
                   stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="4 12 10 18 20 6"/>
              </svg>
            </span>
            <span class="flex-1 min-w-0 leading-snug">{{ g.label }}</span>
            <span class="text-white/75 tabular-nums shrink-0">{{ counts[g.key] ?? 0 }}</span>
          </button>
        </div>
        <button type="button" @click="settAlle(!allePaa)"
                class="mt-1 min-h-11 px-3 rounded-lg bg-white/15 text-xs font-medium active:scale-95">
          {{ allePaa ? 'Fjern alle' : 'Velg alle' }}
        </button>
        <p v-if="loading" class="mt-1 text-[0.6875rem] text-white/75 leading-snug">
          Henter kulturminner og målestasjoner …
        </p>
      </div>
    </div>
  </div>
</template>

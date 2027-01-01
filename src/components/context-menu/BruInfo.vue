<script setup>
import { computed } from 'vue'
import { bruFakta, bruKilde, bruNavn, vegkartUrl } from '../../lib/nvdbBruer.js'
import { useEksterneLenker } from '../../composables/useEksterneLenker.js'

const props = defineProps({
  bru: { type: Object, required: true },
  onBru3d: { type: Function, required: true },
})
const { eksternTarget } = useEksterneLenker()
const fakta = computed(() => bruFakta(props.bru))
const LENKE = `self-start inline-flex items-center min-h-11 min-w-11 text-left text-[12px] font-medium text-aksent-300
  underline underline-offset-2 rounded focus-visible:outline-2 focus-visible:outline-aksent-400`
</script>

<template>
  <section data-bru-her class="flex flex-col text-[12px]" aria-live="polite">
    <span class="text-ink-4">{{ bruNavn(bru) }}</span>
    <span class="text-ink font-medium text-[14px] leading-snug">{{ bru.navn }}</span>
    <dl v-if="fakta.length" class="mt-1 flex flex-wrap gap-x-4 gap-y-1">
      <div v-for="[navn, verdi] in fakta" :key="navn">
        <dt class="text-[10px] text-ink-3">{{ navn }}</dt>
        <dd class="text-ink tabular-nums">{{ verdi }}</dd>
      </div>
    </dl>
    <span class="mt-1 text-[10px] text-ink-3 leading-snug">Kilde: {{ bruKilde(bru) }}</span>
    <div class="flex flex-wrap gap-x-4">
      <button v-if="bru.linje" type="button" data-bru-3d :class="LENKE" @click="onBru3d">Se broen i 3D</button>
      <a v-if="bru.kilde !== 'kart'" :href="vegkartUrl(bru.id)" :target="eksternTarget" rel="noopener" :class="LENKE">Se broen i Vegkart ↗</a>
    </div>
  </section>
</template>

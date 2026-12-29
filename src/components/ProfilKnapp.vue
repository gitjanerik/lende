<script setup>
import { computed } from 'vue'
import { STIGNINGSTRINN, profilFlate } from '../lib/ruteStigning.js'

const props = defineProps({ ruteprofil: { type: Object, required: true } })
const deler = computed(() => props.ruteprofil.stigning.strekninger.map((s) => ({
  farge: STIGNINGSTRINN[s.trinn]?.farge ?? 'none',
  d: profilFlate(props.ruteprofil.profil, s.fra, s.til, 200, 30, 3).flate,
})))
const linje = computed(() =>
  profilFlate(props.ruteprofil.profil, 0, props.ruteprofil.profil.totalDistM, 200, 30, 3).linje)
</script>

<template>
  <button type="button" data-vis-profil
          class="w-full min-h-11 flex items-center gap-2 rounded-md bg-ink/15 px-2 text-left active:scale-[0.98]">
    <svg viewBox="0 0 200 30" preserveAspectRatio="none" class="flex-1 min-w-0 h-7" aria-hidden="true">
      <path v-for="(del, i) in deler" :key="i" :d="del.d" :fill="del.farge"/>
      <path :d="linje" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
    </svg>
    <span class="shrink-0 text-[11px] leading-tight tabular-nums">
      <span class="block font-semibold">Profil</span>
      ↑{{ Math.round(ruteprofil.profil.totalAscent) }} ↓{{ Math.round(ruteprofil.profil.totalDescent) }} m
    </span>
  </button>
</template>

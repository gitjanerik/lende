<script setup>
// Hjelpen i 3D: gester er usynlige, og teksten følger pekeren (finger eller mus).
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import TekstStorrelseKnapp from '../TekstStorrelseKnapp.vue'

const props = defineProps({
  // 'utforsk' = fritt kamera over kartet. 'tur' = kameraet følger en tur, og
  // løsner når turen står stille.
  modus: { type: String, default: 'utforsk' },
  // Korte «slik gjør du»-tips, f.eks. «Trykk på en sti for å følge den».
  tips: { type: Array, default: () => [] },
})

const bererer = ref(true)

function maalPeker() {
  try {
    bererer.value = !window.matchMedia('(pointer: fine)').matches
  } catch {
    bererer.value = true
  }
}
onMounted(() => {
  maalPeker()
  window.addEventListener('resize', maalPeker)
})
onBeforeUnmount(() => window.removeEventListener('resize', maalPeker))

const gester = computed(() => {
  if (!bererer.value) {
    return [
      ['Dra', 'flytter kartet'],
      ['Høyre-dra', 'snurrer og vipper'],
      ['Hjul', 'zoomer inn og ut'],
      ['Høyre-dra videre opp', 'løfter blikket opp i himmelen'],
    ]
  }
  if (props.modus === 'tur') {
    return [
      ['Mens turen går', 'én finger ser deg rundt, to fingre knipes for nær og fjern'],
      ['Når turen er pauset', 'kameraet er ditt: dra for å snurre, to fingre for å flytte'],
      ['Play', 'tar deg tilbake til ruta'],
    ]
  }
  return [
    ['Én finger', 'dra for å snurre kartet'],
    ['To fingre', 'knip for å zoome, dra for å flytte'],
    // Gesten er usynlig uten denne linja: den er en FORTSETTELSE av draget, og
    // ingen prøver å dra videre når kartet har sluttet å bevege seg.
    ['Sveip raskt ned med to fingre', 'legger kartet flatt, og du er tilbake der du sto'],
    ['Dra videre oppover', 'når kartet står vannrett, løftes blikket opp i himmelen'],
  ]
})
</script>

<template>
  <div id="tour3d-info-kropp" class="text-[0.75rem] text-white">
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-[0.8125rem] font-semibold">Slik beveger du deg</h2>
      <TekstStorrelseKnapp tema="natt" class="-my-1 -mr-1" />
    </div>
    <ul class="mt-1.5 flex flex-col gap-1">
      <li v-for="[hva, gjor] in gester" :key="hva" class="leading-snug">
        <span class="font-semibold">{{ hva }}</span><span class="text-white/80">: {{ gjor }}</span>
      </li>
    </ul>
    <template v-if="tips.length">
      <h2 class="mt-3 text-[0.8125rem] font-semibold">Tips</h2>
      <ul class="mt-1.5 flex flex-col gap-1">
        <li v-for="t in tips" :key="t" class="leading-snug text-white/80">{{ t }}</li>
      </ul>
    </template>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { forrigeFrys } from '../lib/frysvakt.js'
import { getPerfLog } from '../lib/perfLog.js'

const props = defineProps({
  // Kartene i «Mine kart», eller null når lista ikke er lest.
  kart: { type: Array, default: null },
})

const frys = ref(forrigeFrys())
const iLista = computed(() => !!props.kart?.some((m) => m.id === frys.value?.id))
const kopiert = ref(false)

async function kopier() {
  const tekst = getPerfLog().map((e) => `${new Date(e.t).toLocaleString('no-NO')}  ${e.msg}`).join('\n')
  try {
    await navigator.clipboard.writeText(tekst)
    kopiert.value = true
  } catch { window.prompt('Kopier loggen:', tekst) }
}
</script>

<template>
  <section v-if="frys" data-frysvarsel role="status"
           class="mb-3 px-4 py-3 rounded-lg bg-surface-2 border border-ink/15 text-[14px] leading-snug text-ink">
    <p>
      <strong class="font-semibold">{{ frys.navn ? `«${frys.navn}» svarte ikke sist.` : 'Et kart svarte ikke sist.' }}</strong>
      Derfor åpnet Lende forsiden i stedet.
      <template v-if="iLista">Kartet ligger fortsatt i listen.</template>
    </p>
    <div class="mt-1 flex flex-wrap gap-x-5">
      <button type="button" class="min-h-11 underline underline-offset-2" @click="kopier">
        {{ kopiert ? 'Loggen er kopiert' : 'Kopier feillogg' }}
      </button>
      <button type="button" class="min-h-11 underline underline-offset-2" @click="frys = null">Lukk</button>
    </div>
  </section>
</template>

<script setup>
// Stjerner-fana i «Lagret» (v9.0.45). Et trykk viser kulturminnet i kartet;
// stjerna til høyre fjerner merket (med Angre i toasten). Et merke i et lag
// som ikke er bygget ennå har ingen posisjon og kan ikke vises.
defineProps({
  rader: { type: Array, required: true },   // stjerneRader()
  tomTekst: { type: String, default: '' },
})
const emit = defineEmits(['vis', 'fjern'])
</script>

<template>
  <section data-lagrede-stjerner aria-label="Stjernemerkede kulturminner">
    <p v-if="!rader.length" class="text-[12px] text-ink-3 leading-snug">{{ tomTekst }}</p>
    <ul v-else class="space-y-1.5">
      <li v-for="r in rader" :key="r.nokkel"
          class="rounded-md bg-ink/5 border border-ink/10 flex items-center">
        <button type="button" @click="emit('vis', r.nokkel)" :disabled="!r.iKartet"
                :aria-label="r.iKartet ? `Vis «${r.navn}» i kartet` : `«${r.navn}» er ikke lastet i kartet`"
                class="flex-1 min-w-0 min-h-11 pl-3 py-1.5 text-left active:opacity-70 disabled:active:opacity-100">
          <span class="block text-[12.5px] text-ink truncate">{{ r.navn }}</span>
          <span class="block text-[10.5px] text-ink-3 truncate">
            {{ r.under }}<span v-if="!r.iKartet"> · ikke lastet i kartet</span>
          </span>
        </button>
        <button type="button" @click="emit('fjern', r.nokkel)"
                :aria-label="`Fjern stjerna på «${r.navn}»`"
                class="w-11 h-11 shrink-0 flex items-center justify-center rounded-md text-amber-400 active:bg-ink/10">
          <svg viewBox="0 0 24 24" class="w-4.5 h-4.5" fill="currentColor" aria-hidden="true">
            <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>
          </svg>
        </button>
      </li>
    </ul>
  </section>
</template>

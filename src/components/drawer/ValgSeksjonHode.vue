<script setup>
defineProps({
  seksjon: { type: Object, required: true },
  apen: { type: Boolean, required: true },
  etter: { type: Number, required: true },
  fest: { type: Boolean, required: true },
  prefiks: { type: String, default: 'drawer' },
})
defineEmits(['velg'])
</script>

<template>
  <!-- Hodet er klistret i begge ender: den åpne seksjonen kan være lengre enn
       skuffa, og de neste hodene ville ellers ligget under kanten. 24 px er
       rulleflatas polstring i bunnen (pb-6). -->
  <h3 data-valg-hode class="valg-hode -mx-4 px-4" :class="fest ? 'valg-hode--fest' : ''"
      :style="{ bottom: fest ? `${etter * 44 - 24}px` : undefined }">
    <button type="button" :id="`${prefiks}-fane-${seksjon.key}`"
            :aria-expanded="apen" :aria-controls="`${prefiks}-panel-${seksjon.key}`"
            :aria-disabled="apen || undefined"
            class="w-full h-11 flex items-center justify-between gap-2 text-left
                   text-[14px] font-semibold transition-colors"
            :class="apen ? 'text-ink cursor-default' : 'text-ink-2 active:text-ink'"
            @click="$emit('velg', seksjon.key)">
      {{ seksjon.label }}
      <svg v-if="!apen" viewBox="0 0 24 24" class="w-4 h-4 shrink-0 text-ink-3" fill="none"
           stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"
           aria-hidden="true">
        <polyline points="6 9 12 15 18 9"/>
      </svg>
    </button>
  </h3>
</template>

<style scoped>
.valg-hode {
  background: color-mix(in srgb, var(--color-surface) 92%, var(--color-ink));
  border-top: 1px solid color-mix(in srgb, var(--color-ink) 10%, transparent);
}
.valg-hode--fest {
  position: sticky;
  top: 0;
  z-index: 2;
}
</style>

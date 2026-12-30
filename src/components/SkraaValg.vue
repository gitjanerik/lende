<script setup>
import { computed } from 'vue'
import { kartSkive, kartBlekk } from '../lib/kartFlate.js'

const props = defineProps({
  visible: { type: Boolean, default: false },
  bottom: { type: String, required: true },
  mork: { type: Boolean, default: false },
  uiTextScale: { type: Number, default: 1 },
})
defineEmits(['flatt', 'aapne-3d'])

const skive = computed(() => kartSkive(props.mork))
const blekk = computed(() => kartBlekk(props.mork).ink)
</script>

<template>
  <!-- Bredden holder avstand til kompassnåla, som deler bunnlinje. -->
  <Transition name="skraa">
    <div v-if="visible" data-skraa-valg role="group" aria-label="Skrått kart"
         class="absolute left-3 z-20 transition-[bottom] duration-200"
         :style="{ bottom, maxWidth: `calc(100% - ${1.5 + 3 * uiTextScale}rem - 0.75rem)` }">
      <div class="flex flex-wrap-reverse gap-2" :style="{ zoom: uiTextScale }">
        <button type="button" class="knapp bg-aksent-500 text-on-aksent" @click="$emit('aapne-3d')">
          Vis i 3D
        </button>
        <button type="button" class="knapp" :style="{ background: skive, color: blekk }" @click="$emit('flatt')">
          Flatt kart
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.knapp {
  min-height: 44px;
  padding: 0 1rem;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.35);
  transition: transform 0.15s;
}
.knapp:active { transform: scale(0.95); }
.skraa-enter-active, .skraa-leave-active { transition: opacity 0.18s, transform 0.18s; }
.skraa-enter-from, .skraa-leave-to { opacity: 0; transform: translateY(8px); }
@media (prefers-reduced-motion: reduce) {
  .knapp, .skraa-enter-active, .skraa-leave-active { transition: none; }
}
</style>

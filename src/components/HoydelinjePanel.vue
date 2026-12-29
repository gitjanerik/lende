<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  hoyde: { type: Number, required: true },
  min: { type: Number, required: true },
  maks: { type: Number, required: true },
  uiTextScale: { type: Number, default: 1 },
})
const emit = defineEmits(['update:hoyde', 'lukk'])
const steg = (d) => emit('update:hoyde', Math.min(props.maks, Math.max(props.min, props.hoyde + d)))
const skyver = ref(null)
const tast = (e) => { if (e.key === 'Escape') { e.stopPropagation(); emit('lukk') } }
onMounted(() => { skyver.value?.focus({ preventScroll: true }); addEventListener('keydown', tast) })
onUnmounted(() => {
  removeEventListener('keydown', tast)
  document.querySelector('[role="application"]')?.focus({ preventScroll: true })
})
</script>

<template>
  <section class="panel" aria-label="Høydelinje" data-hoydelinje>
    <div class="topp">
      <p :style="{ zoom: uiTextScale }"><strong>{{ hoyde }} moh</strong> <span>Alt på linja ligger omtrent like høyt. Trykk i kartet for å flytte den.</span></p>
      <button type="button" class="ikon" aria-label="Lukk høydelinje" @click="emit('lukk')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    <div class="skyv">
      <button type="button" class="ikon" aria-label="1 meter ned" @click="steg(-1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>
      </button>
      <input ref="skyver" type="range" :min="min" :max="maks" step="1" :value="hoyde" aria-label="Høyde over havet"
             :aria-valuetext="`${hoyde} meter over havet`"
             @input="emit('update:hoyde', Number($event.target.value))">
      <button type="button" class="ikon" aria-label="1 meter opp" @click="steg(1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>
      </button>
    </div>
  </section>
</template>

<style scoped>
.panel {
  padding: .375rem .375rem .5rem 1rem; border-radius: 1.25rem;
  background: color-mix(in srgb, var(--color-overlay) 94%, transparent);
  color: var(--color-ink); backdrop-filter: blur(10px);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-ink) 10%, transparent), 0 6px 20px rgb(0 0 0 / .22);
}
.topp { display: flex; align-items: center; justify-content: space-between; }
p { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .625rem; font-size: .8125rem; color: var(--color-ink-2); }
strong { font-size: 1.375rem; font-weight: 600; color: var(--color-ink); font-variant-numeric: tabular-nums; }
.skyv { display: flex; align-items: center; margin-left: -.75rem; }
.ikon { width: 44px; height: 44px; flex: none; display: grid; place-items: center; border-radius: 50%; }
.ikon:active { background: color-mix(in srgb, var(--color-ink) 12%, transparent); }
.ikon svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; }
input { appearance: none; flex: 1; min-width: 0; height: 44px; background: none; touch-action: none; cursor: pointer; }
input::-webkit-slider-runnable-track { height: 8px; border-radius: 4px; background: color-mix(in srgb, var(--color-ink) 28%, transparent); }
input::-moz-range-track { height: 8px; border-radius: 4px; background: color-mix(in srgb, var(--color-ink) 28%, transparent); }
input::-webkit-slider-thumb { appearance: none; width: 28px; height: 28px; margin-top: -10px; border-radius: 50%; background: #e0218a; border: 3px solid #fff; box-shadow: 0 1px 4px rgb(0 0 0 / .4); }
input::-moz-range-thumb { width: 22px; height: 22px; border-radius: 50%; background: #e0218a; border: 3px solid #fff; }
</style>

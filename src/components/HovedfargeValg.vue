<script setup>
import { computed, onBeforeUnmount } from 'vue'
import { useHovedfarge } from '../composables/useHovedfarge.js'

const { farge, resolved, valg, egen, naa, velg } = useHovedfarge()

const navn = computed(() => valg.find((v) => v.hex === farge.value)?.navn ?? 'Egen farge')

let ramme = 0
function dra(e) {
  const hex = e.target.value
  cancelAnimationFrame(ramme)
  ramme = requestAnimationFrame(() => velg(hex))
}
onBeforeUnmount(() => cancelAnimationFrame(ramme))
</script>

<template>
  <fieldset class="hf" data-hovedfarge>
    <legend class="hf-tittel">Hovedfarge</legend>
    <div class="hf-rad">
      <label v-for="v in valg" :key="v.id" class="hf-prove" :title="v.navn"
             :style="{ '--fyll': v.hex, '--on': v.hake }">
        <input type="radio" name="hovedfarge" :value="v.hex" :checked="farge === v.hex"
               :aria-label="v.navn" @change="velg(v.hex)" />
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.5 4 4 8-9" /></svg>
      </label>
      <label class="hf-prove hf-egen" :class="{ 'er-valgt': egen }" title="Egen farge"
             :style="egen ? { '--fyll': naa.fyll, '--on': naa.on } : null">
        <input type="color" :value="farge" aria-label="Velg egen farge" @input="dra" />
        <svg v-if="egen" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.5 4 4 8-9" /></svg>
        <svg v-else class="hf-pluss" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" /></svg>
      </label>
    </div>
    <p class="hf-status" role="status">
      <strong>{{ navn }}</strong>
      <span v-if="naa.justert"> · justert for lesbarhet i {{ resolved === 'light' ? 'lyst' : 'mørkt' }} tema</span>
    </p>
  </fieldset>
</template>

<style scoped>
.hf { border: 0; margin: 0; padding: 0; min-width: 0; }
.hf-tittel {
  font-size: 0.72em; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase;
  color: var(--am-dim); padding: 0 4px 8px;
}
.hf-rad { display: grid; grid-template-columns: repeat(auto-fill, minmax(max(44px, 4em, 22%), 1fr)); gap: 2px; }
.hf-prove {
  position: relative; display: grid; place-items: center;
  height: max(44px, 2.75em); cursor: pointer;
}
.hf-prove::before, .hf-prove::after { pointer-events: none; }
.hf-prove::before {
  content: ''; position: absolute; inset: 5px; border-radius: 999px;
  background: var(--fyll); box-shadow: 0 0 0 1px var(--am-dim);
  transition: inset 0.18s ease;
}
.hf-prove::after {
  content: ''; position: absolute; inset: 1px; border-radius: 999px;
  border: 2px solid transparent; transition: border-color 0.18s ease;
}
.hf-prove:has(input:checked)::after, .er-valgt::after { border-color: var(--am-text); }
.hf-prove:has(input:checked)::before, .er-valgt::before { inset: 6px; }
.hf-prove:has(input:focus-visible) { outline: 3px solid var(--am-text); outline-offset: 1px; border-radius: 999px; }
.hf-prove input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.hf-prove svg {
  position: relative; width: 1.25em; height: 1.25em; pointer-events: none; opacity: 0;
  fill: none; stroke: var(--on); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round;
}
.hf-prove:has(input:checked) svg, .hf-egen svg { opacity: 1; }
.hf-egen:not(.er-valgt)::before {
  background: conic-gradient(#e5484d, #f2a13b, #e8d44d, #46a758, #2aa5a0, #3e7bd6, #8e4ec6, #e5484d);
}
.hf-egen:not(.er-valgt)::after { inset: 12px; border: 0; background: var(--am-bg); }
.hf-egen .hf-pluss { z-index: 1; stroke: var(--am-text); }
.hf-status { margin: 6px 4px 0; font-size: 0.8em; line-height: 1.4; color: var(--am-dim); }
.hf-status strong { font-weight: 600; color: var(--am-text); }
@media (prefers-reduced-motion: reduce) { .hf-prove::before, .hf-prove::after { transition: none; } }
</style>

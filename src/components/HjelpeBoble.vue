<script setup>
import { ref, watch, nextTick } from 'vue'
import { hjelpeboble, holdHjelp, slippHjelp } from '../composables/useHjelpetekst.js'
import { useUiTextScale } from '../composables/useUiTextScale.js'

defineProps({
  dempet: { type: Boolean, default: false },
})

const KANT = 8
const LUFT = 8

const { uiTextScale } = useUiTextScale()
const boble = ref(null)
const plass = ref(null)

watch(hjelpeboble, async (b) => {
  plass.value = null
  if (!b) return
  await nextTick()
  if (!boble.value || !b.el.isConnected) return
  const k = b.el.getBoundingClientRect()
  const { offsetWidth: w, offsetHeight: h } = boble.value
  const x = Math.min(Math.max(KANT, k.left + k.width / 2 - w / 2), innerWidth - w - KANT)
  const over = k.top - h - LUFT
  plass.value = { left: `${x}px`, top: `${over >= KANT ? over : k.bottom + LUFT}px` }
}, { flush: 'post' })
</script>

<template>
  <div v-if="hjelpeboble" id="lende-hjelpeboble" ref="boble" role="tooltip"
       class="fixed z-40 w-max max-w-[min(17rem,calc(100vw-1rem))] rounded-lg
              shadow-lg px-3 py-2 font-medium leading-snug"
       :class="dempet ? 'bg-black/85 text-white/80 border border-white/20' : 'bg-white text-gray-900'"
       :style="{ fontSize: `${0.8125 * uiTextScale}rem`, visibility: plass ? 'visible' : 'hidden', left: 0, top: 0, ...plass }"
       @pointerenter="holdHjelp" @pointerleave="slippHjelp">
    {{ hjelpeboble.tekst }}
  </div>
</template>

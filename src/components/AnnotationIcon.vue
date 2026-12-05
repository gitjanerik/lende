<script setup>
// Inline ikon for stedsmerket — rød dråpe-pin med skygge, STATISK. Squash &
// stretch-animasjonen kjører bare på selve kartet, ikke i knapper og lister.
import { pinPath } from '../lib/stedsmerkeAnimation.js'

// Pin head-radius s=2.5, tip ved (8, 12.5). Pin-høyde = 7.125, hode-topp ved
// y=5.375 — viewBox-en er beskåret rundt pinnen, så den fyller ikonflata.
const PIN_S = 2.5
const SM_PATH = pinPath(PIN_S)
const SM_DOT_CY = -1.85 * PIN_S
</script>

<template>
  <svg viewBox="3 4.5 10 10" class="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
    <ellipse cx="8" cy="13.5" rx="2.5" ry="0.7" fill="#000" opacity="0.55"/>
    <g transform="translate(8 12.5)">
      <path :d="SM_PATH" fill="#dc2626"/>
      <circle cx="0" :cy="SM_DOT_CY" r="0.9" fill="#fff"/>
    </g>
  </svg>
</template>

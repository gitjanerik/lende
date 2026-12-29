<script setup>
// Drawer-fane «Måling», skilt ut fra MapView v1.0.8. Start/avslutt måling,
// lukk polygon, angre og tøm. Måle-tilstanden eies av forelderen (den rendrer
// måle-SVG-en); handlingene kommer som funksjons-props.
defineProps({
  measureMode: { type: [Boolean, String], default: false },
  measureStats: { type: Object, default: () => ({ distM: 0, areaM2: 0 }) },
  measureClosed: { type: Boolean, default: false },
  measureVertices: { type: Array, default: () => [] },
  startMeasure: { type: Function, required: true },
  closeMeasure: { type: Function, required: true },
  undoMeasureVertex: { type: Function, required: true },
  clearMeasure: { type: Function, required: true },
})

function formatDistance(m) {
  if (!m) return '0 m'
  if (m < 1000) return `${Math.round(m)} m`
  return `${(m / 1000).toFixed(2).replace('.', ',')} km`
}
function formatArea(m2) {
  if (m2 < 10_000) return `${Math.round(m2)} m²`
  if (m2 < 1_000_000) return `${(m2 / 10_000).toFixed(2)} ha`
  return `${(m2 / 1_000_000).toFixed(2)} km²`
}
function formatElevation(m) {
  return `${Math.round(m)} moh`
}
function formatElevationDiff(m) {
  const r = Math.round(m)
  if (r === 0) return '0 m'
  return `${r > 0 ? '+' : '−'}${Math.abs(r)} m`
}
</script>

<template>
  <div>
    <div class="space-y-2 mb-2">
      <button v-if="!measureMode"
              @click="startMeasure"
              class="w-full px-3 py-2.5 rounded-lg border text-[12px] active:scale-[0.98]
                     bg-ink/5 border-ink/10 text-ink-2 flex items-center justify-center gap-2">
        <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 21 9 15 13 19 21 11"/>
          <path d="M5 19 V21 H7 M19 11 V13 H21"/>
        </svg>
        Mål distanse og areal
      </button>
      <div v-else class="rounded-lg border border-aksent-400/40 bg-aksent-500/10 p-3 space-y-2">
        <!-- «Lukk»-knappen sto her til v9.0.0. Den avsluttet målingen, som
             X-en på måle-brikka øverst i kartet alt gjør — to knapper for det
             samme i samme bilde, og en tredje (arkets X) som gjør noe annet. -->
        <div class="text-[11px] text-aksent-100/85 uppercase tracking-wide">
          Trykk på kartet for å plassere punkter
        </div>
        <div class="text-ink text-[14px] tabular-nums font-medium">
          {{ formatDistance(measureStats.distM) }}
          <span v-if="measureClosed" class="text-aksent-200/85">
            · {{ formatArea(measureStats.areaM2) }}
          </span>
          <span v-if="measureVertices.length === 0"
                class="text-ink-4 text-[11px] font-normal">
            (ingen punkter ennå)
          </span>
        </div>
        <div v-if="measureStats.eleDiffM !== null && measureStats.eleDiffM !== undefined"
             class="text-[11px] text-aksent-100/85 tabular-nums">
          Høyde A {{ formatElevation(measureStats.eleA) }} ·
          B {{ formatElevation(measureStats.eleB) }} ·
          differanse {{ formatElevationDiff(measureStats.eleDiffM) }}
        </div>
        <!-- 44 px høye: «Angre» trykkes om igjen og om igjen, med kartet i den
             andre hånda. -->
        <div class="flex gap-1.5">
          <button @click="closeMeasure"
                  :disabled="measureVertices.length < 3 || measureClosed"
                  class="flex-1 min-h-11 px-2 rounded-lg text-[13px] font-medium border active:scale-[0.98]
                         bg-aksent-500/20 border-aksent-300/40 text-ink
                         disabled:opacity-40 disabled:cursor-not-allowed">
            Lukk polygon
          </button>
          <button @click="undoMeasureVertex"
                  :disabled="!measureVertices.length"
                  class="flex-1 min-h-11 px-2 rounded-lg text-[13px] font-medium border active:scale-[0.98]
                         bg-ink/5 border-ink/15 text-ink-2 disabled:opacity-40">
            Angre
          </button>
          <button @click="clearMeasure"
                  :disabled="!measureVertices.length"
                  class="flex-1 min-h-11 px-2 rounded-lg text-[13px] font-medium border active:scale-[0.98]
                         bg-ink/5 border-ink/15 text-ink-2 disabled:opacity-40">
            Tøm
          </button>
        </div>
      </div>
    </div>
    <div class="text-[10px] text-ink-4 leading-snug">
      Distanse summeres som rette linjer mellom punkter. Areal beregnes
      med shoelace-formelen når polygonen er lukket. m² · ha · km² —
      det som passer best for areal-størrelsen.
    </div>
  </div>
</template>

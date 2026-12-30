<script setup>
// Linjal + OSM-kreditt nederst til venstre i kartet. Rent presentasjonelt: skalaen
// regnes i forelderen, som eier wrapper-målingen. Print-målestokk, ekvidistanse og
// DEM-kilde står i punkt-skuffen og i kolofonen (lib/mapColophon.js). ODbL-kreditten må
// stå på kartet.
//
// Ekvidistansen og avstanden er valgfrie prop-er for en visning uten punkt-skuff.
// `avstandNaadd` er en TILSTAND og ikke en farge på kallstedet: linjalen eier sitt eget
// uttrykk.
//
// BUNNEN KOMMER UTENFRA: kallstedet sender den samme `bottom` som resten av bunnlinja
// får, fra én `useFloatAboveSheets`. To knapper i samme kant som svarer ulikt på det
// samme arket leses som en feil i den ene.
//
// TEKSTSTØRRELSEN GJELDER TALLENE, ikke kreditten og ikke LINJALSTREKEN: streken er en
// fysisk lengde på skjermen som svarer til `scaleBar.label` meter i terrenget, og en
// zoomet strek ville løyet om avstanden.
//
// Kolonnen er `pointer-events-none` fordi den er en avlesning.

import { computed } from 'vue'
import { kartBlekk, kartSkiveOpak } from '../lib/kartFlate.js'

const props = defineProps({
  visible: { type: Boolean, default: false },
  scaleBar: { type: Object, default: () => ({ px: 0, ticks: [], label: '' }) },
  avstandTekst: { type: String, default: '' },
  avstandNaadd: { type: Boolean, default: false },
  // Hovedmenyens 100/125/150/200. Se filhodet for hva den gjelder og ikke.
  uiTextScale: { type: Number, default: 1 },
  // Er ARKET mørkt? Linjalen ligger rett på kartet og følger dets valør.
  mork: { type: Boolean, default: false },
  // Bunnlinja, delt med Lende-FAB-en — se filhodet.
  bottom: { type: String, default: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' },
})

// LINJALEN HAR INGEN BOKS (v9.0.0). Den var en svart plate nederst i kartet for
// noe som er en strek og et tall. Nå tegnes begge rett på arket, i arkets eget
// blekk, med en glorie i arkets valør bak — samme grep som kartets egne navn.
const blekk = computed(() => kartBlekk(props.mork))
const glorie = computed(() => kartSkiveOpak(props.mork))
</script>

<template>
  <!-- Skjult under aktivt søk så den ikke ligger under treff-listen. -->
  <div v-if="visible" data-linjal
       class="linjal absolute left-3 z-20 pointer-events-none flex flex-col items-start
              transition-[bottom] duration-200 text-[11px] font-semibold"
       :style="{ bottom, color: blekk.ink, '--glorie': glorie }">
    <!-- STREKEN ER EN FYSISK LENGDE og står utenfor zoomen; bare tallet
         ved siden av den skalerer. -->
    <div v-if="scaleBar.px > 0" class="flex items-end gap-2">
      <svg :width="scaleBar.px" height="14" class="overflow-visible shrink-0" aria-hidden="true">
        <g :stroke="glorie" stroke-linecap="round" opacity="0.9">
          <line x1="0" y1="6" :x2="scaleBar.px" y2="6" stroke-width="5"/>
          <line v-for="(t, i) in scaleBar.ticks" :key="'g' + i"
                :x1="t.px" y1="2" :x2="t.px" y2="10" stroke-width="4.5"/>
        </g>
        <line x1="0" y1="6" :x2="scaleBar.px" y2="6" stroke="currentColor" stroke-width="2"/>
        <g v-for="(t, i) in scaleBar.ticks" :key="i">
          <line :x1="t.px" y1="2" :x2="t.px" y2="10" stroke="currentColor"
                :stroke-width="i === 0 || i === scaleBar.ticks.length - 1 ? 2 : 1"/>
        </g>
      </svg>
      <div data-linjal-meter class="linjal__tekst" :style="{ zoom: uiTextScale }">{{ scaleBar.label }}</div>
    </div>
    <!-- Tabulære siffer: tallet oppdateres hvert tredje sekund, og med
         proporsjonale siffer flytter hele linja seg for hver 1 som blir en 8. -->
    <div v-if="avstandTekst" :style="{ zoom: uiTextScale }"
         class="linjal__tekst text-[10px] leading-tight font-medium [font-variant-numeric:tabular-nums]"
         :class="avstandNaadd ? 'underline' : ''">
      {{ avstandTekst }}
    </div>
    <!-- KREDITTEN SKALERER IKKE (v7.6.0) — se filhodet. -->
    <div data-osm-kreditt class="linjal__tekst mt-0.5 text-[9px] leading-tight font-medium"
         :style="{ color: blekk.ink2 }">
      © OpenStreetMap-bidragsytere
    </div>
  </div>
</template>

<style scoped>
/* Glorien er fire forskjøvne skygger og ikke `-webkit-text-stroke`: en strek
   spiser av bokstaven innenfra og gjør 9 px tekst tynnere enn den er. */
.linjal__tekst {
  text-shadow:
    0 0 2px var(--glorie), 0 0 2px var(--glorie),
    1px 1px 0 var(--glorie), -1px 1px 0 var(--glorie),
    1px -1px 0 var(--glorie), -1px -1px 0 var(--glorie);
}
</style>

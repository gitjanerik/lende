<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUiTextScale } from '../composables/useUiTextScale.js'
import AppMenuButton from '../components/AppMenuButton.vue'
import FrysVarsel from '../components/FrysVarsel.vue'
import MapLibrary from '../components/MapLibrary.vue'

// Forsiden. Selve biblioteket (Mine kart, lag-nytt-flyten) ligger i MapLibrary,
// som deles med modalen hovedmenyen åpner. Her ligger bare toppbaren og
// tekst-skaleringen.
const { uiTextScale } = useUiTextScale()
const router = useRouter()
const kart = ref(null)

</script>

<template>
  <div class="kart-ui relative w-full min-h-[100dvh] bg-app text-ink">

    <!-- Toppbar: full bredde som en chrome-stripe, men innholdet sentreres i
         samme 700 px-spalte som panelet under, så hamburgeren og tittelen flukter
         med det. Klebrig: hamburgeren ER inngangen til hovedmenyen på forsiden og
         skal ikke scrolle bort.

         INGEN GRAFIKK BAK HAMBURGEREN (v6.5.36). Her lå fire kontur-ringer fra
         logoen. De var ment som et diskret ekko, men de ligger under den ENE
         knappen i toppbaren og bryter opp silhuetten hennes — i lyst tema, der
         ring-fargen hadde mest kontrast mot flata, ser det ut som et grafisk
         element knappen har falt oppå. En dekorasjon som konkurrerer med en
         kontroll om det samme hjørnet, taper. -->
    <div class="sticky top-0 z-20 relative
                bg-surface/80 backdrop-blur border-b border-ink/10">
      <div class="relative mx-auto w-full max-w-[700px] px-3 py-2.5 flex items-center gap-2">
        <AppMenuButton variant="header" />
        <h1 class="flex-1 text-[15px] font-semibold text-ink">Lende</h1>
      </div>
    </div>

    <!-- Innhold i en midtstilt spalte med samme maksbredde som modalene (700 px)
         — på en bred skjerm strakk listene seg tidligere over hele vinduet, med
         kartnavnet i venstre kant og knappene nesten en halvmeter unna (v2.4.17).
         Siden scroller selv (ingen indre overflow-container), så mobil-nettleserens
         adressefelt oppfører seg normalt. Global tekststørrelse skalerer flaten. -->
    <main class="mx-auto w-full max-w-[700px] px-4 pt-4 pb-32" :style="{ zoom: uiTextScale }">
      <FrysVarsel :kart="kart" />
      <button type="button" data-hjem-nytt @click="router.push('/nytt')"
              class="w-full mb-3 px-4 py-3 rounded-lg bg-aksent-500 text-on-aksent
                     text-[15px] font-semibold flex items-center justify-center gap-2
                     active:scale-[0.99]">
        <svg viewBox="0 0 24 24" class="w-5 h-5 shrink-0" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>
        </svg>
        Nytt turkart
      </button>
      <MapLibrary @lest="kart = $event" />
    </main>
  </div>
</template>

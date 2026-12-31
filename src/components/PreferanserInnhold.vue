<script setup>
import { ref } from 'vue'
import { useUiTextScale } from '../composables/useUiTextScale.js'
import { VALG_FANER } from '../composables/useValgFaner.js'
import ValgSeksjonHode from './drawer/ValgSeksjonHode.vue'
import DrawerPrefsTab from './drawer/DrawerPrefsTab.vue'
import DrawerAboutTab from './drawer/DrawerAboutTab.vue'

const { uiTextScale } = useUiTextScale()
// «Utvikler» gjelder et åpent kart og finnes bare i Valg-skuffa.
const INNHOLD = { pref: DrawerPrefsTab, om: DrawerAboutTab }
const seksjoner = VALG_FANER.find((f) => f.key === 'app').seksjoner.filter((s) => INNHOLD[s.key])
const apen = ref(seksjoner[0].key)
</script>

<template>
  <!-- Polstringen står på rulleflata (`body-class` i AppMenu): de klistrede
       hodene regner bunnen av den. -->
  <div data-preferanser>
    <template v-for="(s, i) in seksjoner" :key="s.key">
      <ValgSeksjonHode prefiks="meny" :seksjon="s" :apen="apen === s.key"
                       :etter="seksjoner.length - 1 - i" :fest="uiTextScale < 1.5"
                       @velg="apen = $event" />
      <component :is="INNHOLD[s.key]" v-show="apen === s.key" :id="`meny-panel-${s.key}`"
                 role="region" class="pt-2 pb-3" :aria-labelledby="`meny-fane-${s.key}`" />
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { hasAiToken } from '../lib/lendeAi.js'
import { useChatTilstand } from '../composables/useChatTilstand.js'
import { useUiTextScale } from '../composables/useUiTextScale.js'
import FabCluster from './FabCluster.vue'

// Inngangen til Lende-chatten på innholdssidene. Rendrer ingenting uten
// invitasjonstoken. Her har ankeret ingen kart-knotter, så tap OG lang-trykk åpner
// chatten, og gesten man lærer i kartvisningene stopper aldri i en blindgate.
//
// z-[60] ligger under meny-backdrop (200) og modaler (210), så knappen dekkes uten
// tilstands-wiring.
//
// På `kart-vis` er chatten en snarvei i dokka (lib/snarveier.js), og en global knapp
// ville lagt seg oppå kompassnåla.
const UTEN_GLOBAL_CHAT = ['kart-vis']

const { openChat } = useChatTilstand()
// `overleggSkala`: knappen svever oppå innholdet, altså chrome — og i liggende
// har chromet et tak (se useUiTextScale.js). Sida under beholder brukerens
// egen skala.
const { overleggSkala } = useUiTextScale()
const visible = hasAiToken()
const route = useRoute()

const show = computed(() => visible && !UTEN_GLOBAL_CHAT.includes(route.name))

const logoUrl = `${import.meta.env.BASE_URL}icon.svg`
</script>

<template>
  <FabCluster v-if="show" positioning="fixed" chat-enabled :logo-url="logoUrl"
              :ui-text-scale="overleggSkala" @chat="openChat" />
</template>

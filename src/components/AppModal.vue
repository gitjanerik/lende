<script setup>
import { ref, watch, nextTick } from 'vue'
import { useUiTextScale } from '../composables/useUiTextScale.js'
import { useFokusFelle } from '../composables/useFokusFelle.js'
import TekstStorrelseKnapp from './TekstStorrelseKnapp.vue'

// Felles modal-skall for «sidene» hovedmenyen åpner (Om appen, Tegnforklaring …).
// De var egne ruter: menyen lukket seg, og veien tilbake gikk via nettleserens
// tilbake-knapp — med en vestigial header og hamburger-ikon øverst til venstre
// som ikke hørte til noe sted. Som modal holder ESC eller X, og du lander i
// menyen slik du forlot den.
//
// Bredde: full bredde på mobil og stående nettbrett, men aldri bredere enn
// stående nettbrett (700 px) — en tekstspalte over hele en 27-tommer er ulesbar.
//
// Escape håndteres av EIEREN (AppMenu), ikke her: to uavhengige lyttere ville
// lukket både modalen og menyen på samme tastetrykk. Eieren lukker øverste lag.

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  // Lar innholdet male sin egen flate når det har eget fargesystem
  // (Tegnforklaringen følger kartets ISOM-tema, ikke UI-temaet).
  bodyClass: { type: String, default: '' },
})
const emit = defineEmits(['close'])

const { uiTextScale } = useUiTextScale()
const closeBtnRef = ref(null)
// Bakteppet lukker bare når trykket BEGYNTE på bakteppet. Uten det lukket et
// SPØKELSESKLIKK modalen i samme øyeblikk den åpnet: nettleseren sender en
// kompatibilitets-`click` ~25 ms etter `touchend`, og åpnet et trykk nede til
// høyre modalen (Lende-chatten fra FAB-en), traff den klikken bakteppet som
// nettopp dukket opp under fingeren. Chatten så da ut til å kreve lang-trykk —
// holdet rakk å konsumere trykket, så det var det ENESTE som virket.
// Samme vakt fanger også et drag som starter i dialogen og slippes utenfor.
const nedPaaBakteppe = ref(false)
function bakteppeKlikk() {
  if (!nedPaaBakteppe.value) return
  nedPaaBakteppe.value = false
  emit('close')
}
const scrollerRef = ref(null)
const dialogRef = ref(null)

// Tab skal ikke vandre ut i sida under — den er fortsatt der, bare dekket. Og
// fokus skal tilbake dit det kom fra når modalen lukkes, ellers starter neste
// Tab på toppen av dokumentet.
useFokusFelle(dialogRef, () => props.open, { forsteFokus: () => closeBtnRef.value })

// Flytt fokus til lukke-knappen ved åpning, og start alltid øverst — modalen
// gjenbrukes, så uten dette hadde forrige scroll-posisjon hengt igjen.
watch(() => props.open, async (open) => {
  nedPaaBakteppe.value = false
  if (!open) return
  await nextTick()
  if (scrollerRef.value) scrollerRef.value.scrollTop = 0
  closeBtnRef.value?.focus({ preventScroll: true })
})
</script>

<template>
  <Transition name="modal-fade">
    <div v-if="props.open" class="fixed inset-0 z-[210] bg-black/60"
         @pointerdown.self="nedPaaBakteppe = true"
         @click.self="bakteppeKlikk" />
  </Transition>

  <Transition name="modal-pop">
    <div v-if="props.open"
         class="fixed inset-0 z-[211] flex items-center justify-center p-3 pointer-events-none"
         :style="{ paddingTop: 'max(env(safe-area-inset-top, 0px), 0.75rem)',
                   paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 0.75rem)' }">
      <div ref="dialogRef" class="kart-ui pointer-events-auto w-full max-w-[700px] max-h-full flex flex-col
                  rounded-2xl bg-modal text-ink shadow-2xl ring-1 ring-ink/10 overflow-hidden"
           role="dialog" aria-modal="true" :aria-label="props.title">
        <div class="shrink-0 px-4 py-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-ink/10">
          <!-- Tittelen ZOOMES med kroppen (v6.6.0) — A-knappen skal gjøre det
               samme i alle paneler. Zoomet FOR SEG og ikke headeren: en zoomet
               rad skalerer polstringen og dytter lukkeknappen ut (v6.3.12).
               Tittelen bryter mellom ord, og knappene flytter seg under først når
               det lengste ordet ikke får plass ved siden av dem. -->
          <h2 class="text-lg font-semibold leading-tight grow shrink basis-min max-w-full hyphens-none text-ink"
              :style="{ zoom: uiTextScale }">{{ props.title }}</h2>
          <div class="ml-auto shrink-0 flex items-center gap-3">
          <slot name="header" />
          <!-- Tekststørrelse for kroppen under. Den står i HEADEREN, altså
               utenfor `zoom`-flaten, og vokser derfor ikke med sin egen effekt. -->
          <TekstStorrelseKnapp />
          <button ref="closeBtnRef" type="button" @click="emit('close')" aria-label="Lukk"
                  class="w-9 h-9 rounded-full flex items-center justify-center bg-ink/10
                         text-ink-2 active:scale-95 transition shrink-0">
            <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
                 stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          </div>
        </div>
        <div ref="scrollerRef" class="flex-1 min-h-0 overflow-y-auto" :class="props.bodyClass"
             :style="{ zoom: uiTextScale }">
          <slot />
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.2s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }

.modal-pop-enter-active, .modal-pop-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.modal-pop-enter-from, .modal-pop-leave-to { opacity: 0; transform: scale(0.97); }

@media (prefers-reduced-motion: reduce) {
  .modal-fade-enter-active, .modal-fade-leave-active,
  .modal-pop-enter-active, .modal-pop-leave-active { transition: none; }
}
</style>

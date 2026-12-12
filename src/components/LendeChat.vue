<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import AppModal from './AppModal.vue'
import { useLendeChat } from '../composables/useLendeChat.js'
import { useSpeechInput } from '../composables/useSpeechInput.js'
import { chatSegmenter } from '../lib/chatMarkdown.js'

// Selve chat-modalen (Fase 2). Monteres ÉN gang i App.vue og deler global
// tilstand via useLendeChat — historikken overlever lukking og navigasjon.
// Fase 2 er ren spørsmål/svar med kontekst fra visningen; verktøykjøring
// (bygg kart, planlegg rute) kommer i Fase 3 i samme flate.

const { chatOpen, messages, busy, busyLabel, error, closeChat, nySamtale, send, stopp, pekPaa } = useLendeChat()

const PEKER_IKON = { kulturminne: '◆', malestasjon: '≈', sti: '┄', vei: '═' }

// Piltastene flytter mellom pekerne i samme svar (én tab-stopp for hele lista).
function pekerTast(e) {
  const knapper = [...e.currentTarget.querySelectorAll('button')]
  const i = knapper.indexOf(document.activeElement)
  if (i < 0) return
  const steg = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
  if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault()
    knapper[e.key === 'Home' ? 0 : knapper.length - 1].focus()
  } else if (steg) {
    e.preventDefault()
    knapper[(i + steg + knapper.length) % knapper.length].focus()
  }
}

const input = ref('')
const listRef = ref(null)
const inputRef = ref(null)

function onSend() {
  const text = input.value
  input.value = ''
  void send(text)
}

// Diktering SENDER med en gang (v8.0.15): det man sier er meldingen, og et
// Send-trykk etterpå er et ekstra trykk med hendene fulle. Feltet fokuseres
// ikke — det ville bare åpnet tastaturet over svaret man venter på.
const { isSupported: micSupported, isListening: micListening, toggle: toggleMic } =
  useSpeechInput({ onResult: (t) => { input.value = t; onSend() } })

// Autoscroll til bunnen mens svaret strømmer inn.
watch(
  () => messages.value.map((m) => m.content.length).join(','),
  async () => {
    await nextTick()
    if (listRef.value) listRef.value.scrollTop = listRef.value.scrollHeight
  }
)

watch(chatOpen, async (open) => {
  if (!open) {
    if (micListening.value) toggleMic()
    return
  }
  await nextTick()
  if (listRef.value) listRef.value.scrollTop = listRef.value.scrollHeight
  inputRef.value?.focus()
})

// Escape lukker chatten. AppModal overlater med vilje Escape til eieren
// (jf. AppMenu); chat-modalen åpnes fra toppfeltene, aldri oppå menyen,
// så en enkel global lytter er trygg her.
function onKeydown(e) {
  if (e.key === 'Escape' && chatOpen.value) closeChat()
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <AppModal :open="chatOpen" title="Lende-chat" @close="closeChat">
    <template #header>
      <button v-if="messages.length" type="button" @click="nySamtale"
              class="px-3 h-9 rounded-full bg-ink/10 text-ink-2 text-[12px] font-medium
                     active:scale-95 transition shrink-0">
        Ny samtale
      </button>
    </template>

    <div class="flex flex-col h-full min-h-[50dvh]">
      <div ref="listRef" class="flex-1 overflow-y-auto px-4 py-4 space-y-3"
           role="log" aria-live="polite" :aria-busy="busy" aria-label="Samtale med Lende">
        <div v-if="!messages.length" class="text-ink-3 text-[14px] leading-relaxed">
          <p class="font-medium text-ink-2 mb-1.5">Hei!
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                 stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-hei-hand
                 class="inline-block w-[1.25em] h-[1.25em] align-[-0.25em] -rotate-12">
              <path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v2"/>
              <path d="M10 10.5V6a2 2 0 0 0-4 0v8"/>
              <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.3l-3.6-3.6a2 2 0 0 1 2.800-2.800L7 15"/>
            </svg>
          </p>
          <p>
            Spør meg om stedet og kartet du ser på, terrenget eller turmuligheter —
            jeg vet hvilket kart du har åpent. Jeg kan også bygge nye kart, tegne
            turer og rundturer i kartet ditt, og vise dem i 3D om du vil.
          </p>
        </div>

        <div v-for="(m, i) in messages" :key="i"
             class="flex flex-col" :class="m.role === 'user' ? 'items-end' : 'items-start'">
          <div class="max-w-[85%] rounded-2xl px-3.5 py-2 text-[14px] leading-relaxed whitespace-pre-wrap"
               :class="m.role === 'user'
                 ? 'bg-ink/10 text-ink rounded-br-md'
                 : 'bg-ink/5 text-ink rounded-bl-md'">
            <template v-if="busy && i === messages.length - 1 && m.role === 'assistant' && !m.content">
              <span class="italic text-ink-4 animate-pulse">{{ busyLabel || 'Tenker …' }}</span>
            </template>
            <template v-else><template v-for="(seg, j) in chatSegmenter(m.content)" :key="j"><strong v-if="seg.fet"
              class="font-semibold">{{ seg.tekst }}</strong><em v-else-if="seg.kursiv">{{ seg.tekst }}</em><template
              v-else>{{ seg.tekst }}</template></template><span v-if="busy && i === messages.length - 1 && m.role === 'assistant'"
                                 class="chat-cursor" aria-hidden="true" /></template>
          </div>
          <!-- Pekere: treff fra kartinnhold-verktøyet. Ett trykk lukker chatten,
               slår på laget og merker objektet med den rosa ringen. -->
          <ul v-if="m.pekere?.length" class="mt-1.5 flex flex-wrap gap-1.5 max-w-[85%]"
              :aria-label="`Vis i kartet (${m.pekere.length})`" @keydown="pekerTast">
            <li v-for="(p, j) in m.pekere" :key="p.id">
              <button type="button" :tabindex="j === 0 ? 0 : -1" @click="pekPaa(p)"
                      class="min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-full
                             border border-ink/15 bg-ink/5 text-ink text-[13px] text-left
                             active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2
                             focus-visible:outline-ink">
                <span aria-hidden="true" class="text-ink-3">{{ PEKER_IKON[p.type] ?? '•' }}</span>
                <span class="line-clamp-2">{{ p.navn }}</span>
                <span class="sr-only">— vis i kartet</span>
              </button>
            </li>
          </ul>
        </div>

        <p v-if="error" class="text-[13px] text-red-600/90 px-1">{{ error }}</p>
      </div>

      <!-- SKRIVEFELTET ER FULL BREDDE PÅ ALLE SKJERMER (v7.1.1), og knappene
           står under det. Fram til nå delte de en `flex-wrap`-rad med et
           bredde-gulv på feltet, slik at knappene la seg under FØRST når de to
           ikke lenger fikk plass ved siden av hverandre — en grense som måtte
           måles for å vites, og som ble målt i en røyk-sjekk. Feltet er den
           ene tingen man skriver i; det er ingenting å vinne på å gi de to
           ikonknappene en halv linje av det på en bred skjerm. Uten terskelen
           er det heller ingenting å måle, og røyk-sjekken er slettet med den. -->
      <div class="shrink-0 border-t border-ink/10 px-3 py-2.5 flex flex-col gap-2"
           :style="{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 0.625rem)' }">
        <!-- field-sizing:content: feltet vokser med innholdet (2–4 rader via
             min/max-height); bunnforankret rad → veksten skjer oppover.
             Nettlesere uten støtte faller tilbake til fast 2 rader (rows). -->
        <textarea ref="inputRef" v-model="input" rows="2" enterkeyhint="send"
                  @keydown.enter.exact.prevent="onSend"
                  placeholder="Spør om kartet, stedet eller turen …"
                  class="w-full resize-none rounded-xl bg-ink/5 border border-ink/10 px-3 py-2
                         text-[14px] text-ink placeholder:text-ink-4
                         focus:border-ink/30 [field-sizing:content]
                         min-h-[3.75rem] max-h-[6.5rem] overflow-y-auto" />
        <div class="flex items-center gap-2 shrink-0 self-end">
          <button v-if="micSupported && !busy" type="button" @click="toggleMic"
                  :aria-label="micListening ? 'Stopp diktering' : 'Diktér melding (tale til tekst)'"
                  :aria-pressed="micListening"
                  :class="['w-10 h-10 rounded-full flex items-center justify-center transition',
                           'active:scale-95 shrink-0',
                           micListening ? 'bg-red-500/90 text-white animate-pulse' : 'bg-ink/10 text-ink-2']">
            <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor"
                 stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/>
              <path d="M19 10v1a7 7 0 0 1-14 0v-1"/><line x1="12" y1="19" x2="12" y2="22"/>
            </svg>
          </button>
          <button v-if="busy" type="button" @click="stopp" aria-label="Stopp svaret"
                  class="w-10 h-10 rounded-full bg-ink/10 text-ink-2 flex items-center justify-center
                         active:scale-95 transition shrink-0">
            <svg viewBox="0 0 24 24" class="w-4 h-4" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="2"/>
            </svg>
          </button>
          <button v-else type="button" @click="onSend" :disabled="!input.trim()"
                  aria-label="Send"
                  class="w-10 h-10 rounded-full bg-ink text-app flex items-center justify-center
                         active:scale-95 transition shrink-0 disabled:opacity-30">
            <svg viewBox="0 0 24 24" class="w-4.5 h-4.5" fill="none" stroke="currentColor"
                 stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 19V5"/>
              <path d="m5 12 7-7 7 7"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </AppModal>
</template>

<style scoped>
.chat-cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 2px;
  vertical-align: text-bottom;
  background: currentColor;
  animation: chat-blink 1s steps(2) infinite;
}
@keyframes chat-blink {
  50% { opacity: 0; }
}
</style>

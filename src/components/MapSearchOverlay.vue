<script setup>
// Søke-overlay, skilt ut fra MapView v1.0.6. Rent presentasjonelt: viser
// søkefelt + treffliste (kart-treff, med Nominatim-fallback når kartet er tomt)
// og sender ut brukerintensjoner. All logikk — indeksering, sentrering, bygg
// nytt kart, highlight — blir i forelderen. Eier sin egen fade-transition og
// fokuserer feltet når overlayet åpnes.
import { ref, watch, nextTick } from 'vue'
import { useSpeechInput } from '../composables/useSpeechInput.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  query: { type: String, default: '' },
  results: { type: Array, default: () => [] },
  activeIndex: { type: Number, default: -1 },
  globalResults: { type: Array, default: () => [] },
  globalSearching: { type: Boolean, default: false },
  uiTextScale: { type: Number, default: 1 },     // global tekststørrelse (zoom)
  /** Navnet på kartet man står i — står øverst i panelet fra v9.0.2. */
  kartNavn: { type: String, default: '' },
  /** Innebygde demokart kan ikke døpes om, og får ingen blyant. */
  kanGiNavn: { type: Boolean, default: false },
  /** Ett søketips om gangen ({ ord, tekst }), bare for lister kartet har. */
  tips: { type: Object, default: null },
  /** Alle søkeordene kartet har innhold for — listen bak «Flere». */
  alleTips: { type: Array, default: () => [] },
})
const emit = defineEmits([
  'update:query', 'update:activeIndex',
  'close', 'select', 'selectGlobal', 'keydown', 'giNavn',
])

const inputRef = ref(null)
const visAlleTips = ref(false)
watch(() => props.open, (isOpen) => {
  if (isOpen) nextTick(() => inputRef.value?.focus())
  visAlleTips.value = false
})

// Tale-til-tekst for kart-søket. Skjules der nettleseren mangler støtte
// (samme graceful mønster som forsidens og velgerens søk). Transkriptet mates
// inn som om det ble skrevet — forelderen eier query, så vi emitter update:query.
const { isSupported: micSupported, isListening: micListening, toggle: toggleMic } =
  useSpeechInput({ onResult: (t) => emit('update:query', t) })
</script>

<template>
  <Transition name="search-fade">
    <!-- TAKET MÅLES FRA `--ovl-top`, IKKE FRA ET FAST TALL (v7.8.14). Boksen
         HENGER i den sloten, og sloten VOKSER med tekststørrelsen
         (`2.5rem * var(--ui-skala) + 1.5rem + safe-top`) — mens taket sto på
         `100dvh - 6rem - safe-top`, altså en konstant. Ved 100 % gikk det opp
         med 2rem til overs; ved 150 % var marginen 0,75rem, og ved 200 % lå
         underkanten 0,5rem UNDER skjermen, så siste treff ble klippet bort
         uten at noe kunne rulles til. Nå er det samme tall ved 100 % og
         riktig ved alle de andre. `safe-area-inset-bottom` er med fordi
         gesture-stripa på iOS spiser av nettopp den kanten. -->
    <div v-if="open"
         class="absolute top-[var(--ovl-top)] left-3 right-3 z-40 rounded-2xl bg-overlay/95 backdrop-blur
                border border-ink/10 shadow-2xl overflow-hidden flex flex-col"
         style="max-height: calc(100dvh - var(--ovl-top) - 2rem - env(safe-area-inset-bottom, 0px));">
      <!-- zoom skalerer tekst + ikoner opp ved 125/150 % tekststørrelse. For at
           input-feltet skal kunne krympe (flex) og ikke skyve kontroll-ikonene
           ut av raden, MÅ det ha min-w-0 — ellers holder input sin innholds-
           baserte min-bredde og ikonene havner utenfor skjermen. -->
      <div data-sok-rad class="pl-4 pr-3 py-2.5 flex items-center gap-2 border-b border-ink/10"
           :style="{ zoom: uiTextScale }">
        <input :value="query" @input="emit('update:query', $event.target.value)"
               type="search" autocomplete="off"
               autocorrect="off" autocapitalize="off" spellcheck="false"
               placeholder="Søk sted"
               ref="inputRef"
               @keydown="emit('keydown', $event)"
               role="combobox" aria-autocomplete="list"
               :aria-expanded="results.length > 0" aria-controls="mapsearch-results"
               :aria-activedescendant="activeIndex >= 0 ? `mapsearch-opt-${activeIndex}` : undefined"
               class="flex-1 min-w-0 bg-transparent text-[14px] text-ink placeholder-ink/35"/>
        <!-- Tale-til-tekst — vises bare når nettleseren støtter SpeechRecognition -->
        <button v-if="micSupported" type="button" @click="toggleMic"
                :aria-label="micListening ? 'Stopp diktering' : 'Diktér søk (tale til tekst)'"
                :aria-pressed="micListening"
                :class="['w-7 h-7 rounded-full flex items-center justify-center transition active:scale-95 shrink-0',
                         micListening ? 'bg-red-500/90 text-ink animate-pulse' : 'text-ink-3 active:bg-ink/10']">
          <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/>
            <path d="M19 10v1a7 7 0 0 1-14 0v-1"/><line x1="12" y1="19" x2="12" y2="22"/>
          </svg>
        </button>
        <button @click="emit('close')" aria-label="Lukk søk"
                class="w-7 h-7 -mr-1 shrink-0 rounded-full flex items-center justify-center
                       text-ink-3 active:bg-ink/10">
          <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
               stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
          </svg>
        </button>
      </div>
      <div class="flex-1 overflow-y-auto" id="mapsearch-results" role="listbox"
           :style="{ zoom: uiTextScale }">
        <div v-if="!query && tips" data-sok-tips class="px-4 py-4 text-[12px] text-ink-4 leading-relaxed">
          <p v-if="!visAlleTips">
            <strong class="font-semibold text-ink-2">Tips:</strong>
            Skriv <button type="button" @click="emit('update:query', tips.ord)"
                          class="font-semibold text-ink-2 underline decoration-ink/30 underline-offset-2
                                 active:text-ink">{{ tips.ord }}</button> {{ tips.tekst }}.
            <button v-if="alleTips.length > 1" type="button" data-sok-tips-flere
                    :aria-expanded="false" @click="visAlleTips = true"
                    class="underline decoration-ink/30 underline-offset-2 text-ink-3 active:text-ink">Flere søkeord</button>
          </p>
          <template v-else>
            <p class="mb-1.5"><strong class="font-semibold text-ink-2">Søkeord:</strong></p>
            <ul data-sok-tips-alle class="space-y-1.5">
              <li v-for="t in alleTips" :key="t.ord" class="flex gap-2">
                <span aria-hidden="true">•</span>
                <span>
                  <button type="button" @click="emit('update:query', t.ord)"
                          class="font-semibold text-ink-2 underline decoration-ink/30 underline-offset-2
                                 active:text-ink">{{ t.ord }}</button> {{ t.tekst }}
                </span>
              </li>
            </ul>
            <button type="button" data-sok-tips-flere :aria-expanded="true" @click="visAlleTips = false"
                    class="mt-2 underline decoration-ink/30 underline-offset-2 text-ink-3 active:text-ink">Færre</button>
          </template>
        </div>
        <!-- Overskrift for kart-treffene, symmetrisk med «Andre steder i
             Norge:» under — gjør det tydelig at dette er treff INNE i det
             åpne kartet, ikke nye kart. -->
        <div v-if="results.length" class="px-4 pt-4 pb-1.5">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-aksent-300/90">I dette kartet</span>
        </div>
        <button v-for="(r, index) in results" :key="r.id"
                :id="`mapsearch-opt-${index}`" role="option"
                :aria-selected="index === activeIndex"
                @click="emit('select', r)"
                @mousemove="emit('update:activeIndex', index)"
                class="w-full text-left px-3 py-2.5 transition border-b
                       border-ink/8 last:border-0 flex items-center gap-2"
                :class="index === activeIndex ? 'bg-ink/12' : 'active:bg-ink/10'">
          <div class="flex-1 min-w-0">
            <div class="text-[13px] font-medium text-ink truncate">
              {{ r.name }}<span v-if="r.kind === 'parkering'" aria-hidden="true"> *</span>
            </div>
            <!-- Avstanden fra utsnittet avløste merkelappen «i naboflis»
                 (v6.5.81). Den gamle forklarte kartets indre oppdeling — og sto
                 på hver eneste rad i et utbygd ark — mens dette er tallet som
                 avgjør hvilket «Vann» man vil ha. Det betyr det samme enten
                 kartet er én flis eller trettiseks, og lista er sortert på det. -->
            <div class="text-[10px] text-ink-4 uppercase tracking-wide">
              {{ r.label }}<span v-if="r.areal"> · <span class="normal-case">{{ r.areal }}</span></span><span
                v-if="r.ele != null"> · {{ r.ele }} moh</span><span
                v-if="r.avstand"> · {{ r.avstand }}</span>
            </div>
            <div v-if="r.aliaser?.length" class="text-[11px] text-ink-3 truncate">
              Også kalt {{ r.aliaser.join(', ') }}
            </div>
          </div>
          <svg viewBox="0 0 24 24" class="w-3.5 h-3.5 text-ink-4 shrink-0" fill="none"
               stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
        <p v-if="results.some(r => r.kind === 'parkering')" data-parkering-fotnote
           class="px-4 pt-2 pb-3 text-[10px] text-ink-4 leading-snug">
          * Navnet på en utfartsparkering er utledet fra nærmeste sted, ikke et offisielt navn.
        </p>

        <!-- Andre steder (Kartverket SSR + OSM) — vises ALLTID under kart-
             treffene, ikke bare ved null treff: at søkeordet også finnes i
             kartet er uviktig, et valgt globalt treff bygger nytt kart med
             navn etter treffet. -->
        <template v-if="query && (globalSearching || globalResults.length || results.length === 0)">
          <div class="px-4 pt-4 pb-1.5">
            <div v-if="results.length === 0" class="text-[11px] text-ink-4 mb-1">Ingen treff i dette kartet.</div>
            <span class="text-[11px] font-semibold uppercase tracking-wider text-sky-300/80">Andre steder i Norge</span>
          </div>
          <div v-if="globalSearching" class="px-4 py-3 text-[11px] text-ink-4">
            Søker …
          </div>
          <button v-for="r in globalResults" :key="'g' + r.id"
                  @click="emit('selectGlobal', r)"
                  class="w-full text-left px-3 py-2.5 transition border-b border-ink/8
                         last:border-0 flex items-center gap-2 active:bg-ink/10">
            <!-- «+»-ikon (ikke kartnål): dette er en bygg-handling, ikke bare
                 enda et sted å hoppe til i det åpne kartet. -->
            <svg viewBox="0 0 24 24" class="w-5 h-5 text-sky-400 shrink-0" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            <div class="flex-1 min-w-0">
              <div class="text-[13px] font-medium text-ink truncate">{{ r.shortName }}</div>
              <div class="text-[10px] text-sky-300/80 uppercase tracking-wide">Bygg nytt kart her</div>
            </div>
            <svg viewBox="0 0 24 24" class="w-3.5 h-3.5 text-ink-4 shrink-0" fill="none"
                 stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
          <div v-if="!globalSearching && globalResults.length === 0 && results.length === 0"
               class="px-4 py-6 text-center text-[12px] text-ink-4">
            Ingen treff på «{{ query }}»
          </div>
        </template>
      </div>
      <!-- KARTNAVNET står NEDERST (v9.0.56), så søkefeltet og X-en er det
           første man ser, og BARE mens feltet er tomt (v9.0.57): mens man
           skriver, hopper raden med trefflista og tar plass fra tastaturet.
           Egen flate og kraftigere kant: det er en opplysning, ikke et treff. -->
      <div v-if="kartNavn && !query" data-kartnavn-rad
           class="shrink-0 pl-4 pr-2 pt-2 pb-2.5 flex items-center gap-2 border-t-2 border-ink/15 bg-ink/5"
           :style="{ zoom: uiTextScale }">
        <div class="flex-1 min-w-0">
          <div class="text-[10px] font-semibold uppercase tracking-wider text-ink-4 leading-tight">Dette kartet</div>
          <div data-kartnavn class="text-[13px] font-semibold text-ink-2 leading-snug break-words">{{ kartNavn }}</div>
        </div>
        <button v-if="kanGiNavn" type="button" @click="emit('giNavn')"
                aria-label="Gi kart nytt navn"
                class="treff-44 w-9 h-9 shrink-0 rounded-full flex items-center justify-center
                       text-ink-2 bg-ink/8 active:bg-ink/15 active:scale-95 transition">
          <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 20h9"/>
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
          </svg>
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
/* Søke-overlay — kort fade + svak slide ovenfra */
.search-fade-enter-active, .search-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.search-fade-enter-from, .search-fade-leave-to {
  opacity: 0; transform: translateY(-6px);
}
</style>

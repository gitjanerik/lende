<script setup>
// Status- og feil-overlays for kartet, skilt ut fra MapView v1.0.7. Samler tre
// uavhengige v-if/v-else-if-kjeder: (1) lasting/last-feil, (2) posisjons-status
// (GPS-feil / utenfor kart), (3) detalj-feil / ufullstendig kart / mosaikk-hull /
// lav GPS-nøyaktighet. Rent presentasjonelt — all tilstand kommer inn som props,
// brukerhandlinger sendes ut som events. Lasteskjelettets CSS følger med hit (scoped).
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { lastefeilPaaNorsk } from '../lib/lastefeil.js'
const props = defineProps({
  loading: { type: Boolean, default: false },
  hasMeta: { type: Boolean, default: false },
  skeletonVisible: { type: Boolean, default: false },
  isDark: { type: Boolean, default: false },
  loadPillVisible: { type: Boolean, default: false },
  loadError: { type: String, default: null },
  positionError: { type: String, default: null },
  showOutsideMap: { type: Boolean, default: false },
  // 'n50' = N50-arket står (bygget uten OSM); true = bare terrenget.
  detailsFailed: { type: [Boolean, String], default: false },
  mapIsPartial: { type: [Boolean, String], default: false },
  mosaicGapCount: { type: Number, default: 0 },
  // Hvor mange fliser som mangler for at arket skal bli rektangulært. Egen
  // teller fra mosaicGapCount, fordi de betyr forskjellige ting: et hull er noe
  // som er GALT (en avbrutt bygging), en ujevn kant er bare formen automatikken
  // gir. Derfor eget banner, lavere prioritet, og kostnaden skrevet på knappen.
  firkantAntall: { type: Number, default: 0 },
  firkantNokkel: { type: String, default: '' },
  isOffline: { type: Boolean, default: false },
  showLowAccuracy: { type: Boolean, default: false },
  accuracyM: { type: Number, default: 0 },
  fredetTruncated: { type: Boolean, default: false },
  fredetCount: { type: Number, default: 0 },
  fredetShown: { type: Number, default: 0 },
  // Tekstskala fra hovedmenyen (100–200 %). Den settes på TEKSTEN i hvert
  // banner og aldri på boksen: en zoomet boks skalerer polstringen sin med og
  // vokser fortere enn innholdet (samme regel som SkuffHeader).
  // KRYSSET ER UNNTAKET FRA v7.7.2, og det er en retting og ikke et brudd:
  // 24 px er under 44 px-målet i utgangspunktet, og den som skrur teksten til
  // 200 % gjør det nettopp fordi små mål er vanskelige. Det var trygt å la det
  // stå fast så lenge toastene var klemt inn på halve skjermen; nå har de hele
  // båndets bredde, så et dobbelt kryss tar av TEKSTENS plass, ikke av
  // skjermens. Måleboksens X i MapModeChips står fortsatt fast — den bor i en
  // boks som er ankret i hjørnet og ikke i et bånd.
  uiTextScale: { type: Number, default: 1 },
  // Full-bredde-båndet de midtstilte toastene sentreres i (`right: <panel>`).
  // Et absolutt plassert element med `left: 50%` og `right: auto` får BARE
  // avstanden fra left til høyrekanten som tilgjengelig bredde — 180 px på en
  // 360 px-skjerm — og transformen som midtstiller det etterpå gir ingenting
  // tilbake. Det er samme felle snarvei-raden gikk i (v6.6.1), og den er hele
  // grunnen til at GPS-toasten brøt til fire linjer på en telefon.
  bandStyle: { type: Object, default: () => ({}) },
  // Kartet man står i ble slettet mens det lå på skjermen (v7.8.13) — se
  // overlayet nederst i lasting-kjeden.
  kartSlettet: { type: Boolean, default: false },
})
defineEmits([
  'retryLoad', 'dismissOutside', 'dismissDetails', 'retryDetails', 'dismissLowAccuracy',
  'retryGps', 'completePartial', 'repairMosaic', 'squareMosaic',
  'apneMineKart', 'apneNyttKart', 'byggHer',
])

// Rå-meldingen fra pipelinen er nettleserens egen, og i den vanligste
// situasjonen er den «Failed to fetch»: engelsk, teknisk, og taus om det ene
// brukeren kan gjøre. Oversettelsen bor i lib/lastefeil.js — `isOffline` er en
// pålitelig negativ, så bare DA sier vi at nettet mangler.
const loadErrorTekst = computed(() => lastefeilPaaNorsk(props.loadError, { offline: props.isOffline }))

// Bredde-taket følger tekstskalaen: 420 px er romslig ved 100 %, men ved 200 %
// er det tre ord per linje. `min(100%, …)` lar båndets egen polstring være det
// harde taket, så toasten vokser til den trenger det og aldri lenger.
const toastMaks = computed(() => ({
  maxWidth: `min(100%, ${Math.round(420 * (props.uiTextScale || 1))}px)`,
}))

// Lokal «lukket for denne økta»-tilstand for reparasjons-bannerne og GPS-feil.
// De re-vises hvis tilstanden dukker opp på nytt (nytt kart / nye hull / ny feil).
const partialDismissed = ref(false)
const gapsDismissed = ref(false)
// Avvisningen huskes per SETT av manglende ruter (v9.0.22): et ark bygd bit for
// bit har ujevn kant med vilje, og tilbudet kom tilbake ved hver åpning. Endrer
// arket form, er det et nytt tilbud.
const FIRKANT_AVVIST = 'lende-firkant-avvist'
const lesAvviste = () => { try { return JSON.parse(localStorage.getItem(FIRKANT_AVVIST) || '[]') } catch { return [] } }
const avvisteFirkant = ref(lesAvviste())
const firkantDismissed = computed(() => !!props.firkantNokkel && avvisteFirkant.value.includes(props.firkantNokkel))
function avvisFirkant() {
  if (!props.firkantNokkel) return
  avvisteFirkant.value = [props.firkantNokkel, ...avvisteFirkant.value.filter(n => n !== props.firkantNokkel)].slice(0, 20)
  try { localStorage.setItem(FIRKANT_AVVIST, JSON.stringify(avvisteFirkant.value)) } catch { /* privat modus */ }
}
const positionErrorDismissed = ref(false)
const fredetTruncDismissed = ref(false)
watch(() => props.mapIsPartial, (v) => { if (v) partialDismissed.value = false })
watch(() => props.mosaicGapCount, (v) => { if (v > 0) gapsDismissed.value = false })
watch(() => props.positionError, () => { positionErrorDismissed.value = false })
// Toast «mange arkeologiske kulturminner»: vises når laget kappet utvalget,
// auto-skjules etter noen sekunder (kan også lukkes manuelt). Re-vises hver
// gang truncated-tilstanden dukker opp på nytt (nytt kart / nytt utsnitt).
let fredetTimer = null
watch(() => props.fredetTruncated, (v) => {
  if (!v) return
  fredetTruncDismissed.value = false
  clearTimeout(fredetTimer)
  fredetTimer = setTimeout(() => { fredetTruncDismissed.value = true }, 8000)
})
onBeforeUnmount(() => clearTimeout(fredetTimer))
</script>

<template>
  <!-- KARTET BLE SLETTET MENS DET LÅ PÅ SKJERMEN (v7.8.13). Sletter man fra
       «Mine kart» det kartet man står i, tok ingenting det bort: SVG-en lå
       ferdig rendret i DOM-en med nabofliser rundt, og fortsatte å oppføre seg
       som et kart helt til man lastet på nytt — altså et kart som ikke finnes.
       Overlayet er OPAKT og dekker hele flata: et halvgjennomsiktig lag over et
       kart man ikke lenger har, ville vært nettopp den tvetydigheten det skal
       fjerne. Det står FØRST i kjeden fordi det er den sterkeste påstanden av
       dem — en lasting eller en last-feil på et slettet kart er uten mening.
       De to veiene videre er menyens egne modaler og ikke ruter: «Mine kart»
       HAR ingen rute, og et anker til hamburgeren ville vært en blindvei.
       z-[70] ER NØDVENDIG: snarvei-raden ligger på z-50 når den er åpen og
       Lende-knappen på z-40, så et lavere lag ville latt brukeren måle avstander
       og be om en rute i et kart som ikke finnes. Bare menyen og byggeoverlegget
       (z-[219] og oppover) skal kunne legge seg over dette. -->
  <div v-if="kartSlettet" role="alert"
       class="absolute inset-0 z-[70] flex flex-col items-center justify-center px-6 text-center"
       :class="isDark ? 'bg-[#1b1d1a] text-ink-2' : 'bg-[#f6f4ea] text-zinc-700'">
    <svg viewBox="0 0 24 24" class="w-8 h-8 mb-3 opacity-45" fill="none" stroke="currentColor"
         stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M9 4 3 6.2v13.6L9 17.6l6 2.2 6-2.2V4l-6 2.2z"/>
      <path d="M9 4v13.6M15 6.2v13.6"/>
      <path d="M4 4l16 16"/>
    </svg>
    <div class="text-lg font-semibold mb-2" :style="{ zoom: uiTextScale }">
      Kartet er slettet
    </div>
    <div class="text-sm opacity-80 mb-5 max-w-[22rem] leading-snug"
         :style="{ zoom: uiTextScale }">
      Du har slettet kartet du sist brukte. Velg et annet, eller lag et nytt.
    </div>
    <div class="flex flex-wrap items-center justify-center gap-2">
      <button type="button" @click="$emit('apneMineKart')"
              class="px-4 py-2 rounded-lg border text-sm active:scale-95"
              :class="isDark
                      ? 'bg-ink/10 border-ink/20 text-ink'
                      : 'bg-white border-zinc-300 text-zinc-800'">
        <span :style="{ zoom: uiTextScale }">Mine kart</span>
      </button>
      <button type="button" @click="$emit('apneNyttKart')"
              class="px-4 py-2 rounded-lg border text-sm active:scale-95"
              :class="isDark
                      ? 'bg-aksent-500/20 border-aksent-400/35 text-aksent-100'
                      : 'bg-aksent-600 border-aksent-700 text-on-aksent'">
        <span :style="{ zoom: uiTextScale }">Nytt turkart</span>
      </button>
    </div>
  </div>

  <!-- Lasting / feil. Kart-aktig skjelett ved FØRSTE last (ingen kart ennå).
       Når et kart allerede vises (bytte/promotering av flis) dekker vi IKKE
       kartet med et opakt skjelett — da ville «Laster kart»-teksten bli nesten
       usynlig oppå kremgult kart. Vis i stedet en liten lesbar pille i hjørnet. -->
  <div v-if="!kartSlettet && loading && !hasMeta && skeletonVisible" class="absolute inset-0 z-10 overflow-hidden">
    <div class="cb-skeleton absolute inset-0" :class="isDark ? 'cb-skeleton-dark' : 'cb-skeleton-light'">
      <div class="cb-skeleton-shimmer absolute inset-0"/>
    </div>
    <!-- Tekst + spinner er tema-bevisste: hvitt på kremgult lyst skjelett ble
         nesten usynlig. Mørk på lyst tema, lys på mørkt. -->
    <div class="absolute inset-0 flex flex-col items-center justify-center"
         :class="isDark ? 'text-ink-2' : 'text-zinc-800/80'">
      <div class="w-8 h-8 border-2 rounded-full animate-spin mb-3"
           :class="isDark ? 'border-ink/25 border-t-ink/85' : 'border-zinc-900/20 border-t-zinc-900/80'"/>
      <div class="text-sm">Laster kart …</div>
    </div>
  </div>
  <div v-else-if="loading && loadPillVisible" role="status" aria-live="polite"
       class="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded-full
              bg-overlay/85 text-ink text-[12px] flex items-center gap-2 shadow-lg pointer-events-none">
    <span class="w-3.5 h-3.5 rounded-full border-2 border-ink/30 border-t-ink/85 animate-spin shrink-0"/>
    <span :style="{ zoom: uiTextScale }">Laster kart …</span>
  </div>

  <div v-else-if="loadError" role="alert"
       class="absolute inset-0 flex flex-col items-center justify-center z-10 px-6 text-center"
       :class="isDark ? 'text-ink-2' : 'text-zinc-700'">
    <div class="text-lg font-semibold mb-2" :style="{ zoom: uiTextScale }">Kunne ikke laste kartet</div>
    <div class="text-sm opacity-80 mb-4 max-w-[22rem] leading-snug"
         :style="{ zoom: uiTextScale }">{{ loadErrorTekst }}</div>
    <button @click="$emit('retryLoad')"
            class="mt-2 px-4 py-2 rounded-lg border text-sm active:scale-95"
            :class="isDark
                    ? 'bg-ink/10 border-ink/20 text-ink'
                    : 'bg-white border-zinc-300 text-zinc-800'">
      <span :style="{ zoom: uiTextScale }">Prøv igjen</span>
    </button>
  </div>

  <!-- Toast: utsnittet har flere arkeologiske kulturminner enn vi henter, så
       kartet viser et utvalg. Ren info (ingen handling) — auto-skjules. Egen
       v-if utenfor feil-kjedene: kan sameksistere, men er sjelden samtidig.
       MIDTSTILT I BÅNDET FRA v7.7.2. Den var venstre-ankret (`left-3 right-20`)
       som reparasjons-bannerne under, men de har en KNAPP man skal treffe og
       hører derfor sammen med resten av venstresida; dette er en melding man
       bare leser, og da er midten stedet øyet allerede er. Båndet gir den
       samtidig hele bredden i stedet for de 268 px `right-20` lot stå igjen. -->
  <Transition name="fredet-toast">
    <div v-if="fredetTruncated && !fredetTruncDismissed && !loading"
         class="absolute bottom-[var(--dokk-fri)] left-0 z-20 px-3 flex justify-center
                pointer-events-none transition-[right] duration-200"
         :style="bandStyle">
      <div role="status" aria-live="polite" :style="toastMaks"
           class="pointer-events-auto
                  rounded-lg backdrop-blur bg-surface/95 border border-orange-400/30
                  text-ink text-[12px] shadow-2xl flex items-start gap-2 pl-3 pr-1 py-2.5">
        <svg viewBox="0 0 24 24" class="w-4 h-4 mt-0.5 text-orange-300 shrink-0" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/>
          <circle cx="12" cy="8" r="0.6" fill="currentColor"/>
        </svg>
        <span class="flex-1 min-w-0 leading-snug" :style="{ zoom: uiTextScale }">
          {{ fredetCount }} arkeologiske kulturminner i dette utsnittet — viser
          de første {{ fredetShown }}. Zoom inn på et mindre område for å se resten.
        </span>
        <button @click="fredetTruncDismissed = true" aria-label="Lukk"
                :style="{ zoom: uiTextScale }"
                class="w-6 h-6 -mt-0.5 flex items-center justify-center rounded-md
                       text-ink-2 active:scale-90 active:bg-ink/10 shrink-0">
          <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
               stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
          </svg>
        </button>
      </div>
    </div>
  </Transition>

  <!-- Posisjons-status. GPS-feil (typisk stedstjenester av eller tillatelse
       avvist) får en «Prøv igjen»-knapp som re-utløser posisjons-forespørselen
       — nettleseren kan ikke skru på GPS selv, men et nytt forsøk trigger enten
       tillatelses-dialogen på nytt eller fanger opp at brukeren nå har slått på
       stedstjenester. -->
  <div v-if="!loading && positionError && !positionErrorDismissed"
       class="absolute bottom-[var(--dokk-fri)] left-0 z-20 px-3 flex justify-center
              pointer-events-none transition-[right] duration-200"
       :style="bandStyle">
    <div role="alert" :style="toastMaks"
         class="pointer-events-auto pl-3 pr-1 py-2
                rounded-lg backdrop-blur on-accent bg-orange-800/95 border border-slate-300/40
                text-ink text-[12px] shadow-lg">
      <div class="flex items-start gap-1.5">
        <span class="flex-1 min-w-0 leading-snug pt-0.5"
              :style="{ zoom: uiTextScale }">{{ positionError }}</span>
        <button @click="positionErrorDismissed = true" aria-label="Lukk"
                :style="{ zoom: uiTextScale }"
                class="w-6 h-6 -mt-0.5 flex items-center justify-center rounded-md
                       text-ink active:scale-90 active:bg-ink/10 shrink-0">
          <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
               stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
          </svg>
        </button>
      </div>
      <button @click="$emit('retryGps')"
              class="mt-1.5 mb-0.5 w-full px-3 py-1 rounded-md bg-ink/20 border border-ink/30 text-ink
                     text-[12px] font-medium active:scale-[0.98] transition">
        <span :style="{ zoom: uiTextScale }">Prøv igjen</span>
      </button>
      <button @click="$emit('byggHer')"
              class="mb-0.5 w-full px-3 py-1 rounded-md bg-ink/20 border border-ink/30 text-ink
                     text-[12px] font-medium active:scale-[0.98] transition">
        <span :style="{ zoom: uiTextScale }">Opprett nytt kart der du er</span>
      </button>
    </div>
  </div>
  <div v-else-if="!loading && showOutsideMap"
       class="absolute bottom-[var(--dokk-fri)] left-0 z-20 px-3 flex justify-center
              pointer-events-none transition-[right] duration-200"
       :style="bandStyle">
    <div role="status" aria-live="polite" :style="toastMaks"
         class="pointer-events-auto
                rounded-lg backdrop-blur on-accent bg-orange-800/95 border border-slate-300/40
                text-ink text-[12px] shadow-lg pl-3 pr-1 py-2">
      <div class="flex items-center gap-1.5">
        <span class="min-w-0 leading-snug" :style="{ zoom: uiTextScale }">Du er utenfor dette kartet.</span>
        <button @click="$emit('dismissOutside')" aria-label="Greit, skjønner"
                :style="{ zoom: uiTextScale }"
                class="w-6 h-6 -my-0.5 flex items-center justify-center rounded-md
                       text-ink active:scale-90 active:bg-ink/10 shrink-0">
          <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
               stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
          </svg>
        </button>
      </div>
      <button @click="$emit('byggHer')"
              class="mt-1.5 mb-0.5 mr-1 w-[calc(100%-0.25rem)] px-3 py-1 rounded-md bg-ink/20 border border-ink/30
                     text-ink text-[12px] font-medium active:scale-[0.98] transition">
        <span :style="{ zoom: uiTextScale }">Opprett nytt kart der du er</span>
      </button>
    </div>
  </div>

  <!-- Detalj-feil-banner: bakgrunns-byggingen (stier/veier fra Overpass) feilet,
       så kartet viser bare terreng. Lesbart, med «Prøv på nytt»-knapp. -->
  <div v-if="detailsFailed && !loading" role="status" aria-live="polite"
       class="absolute bottom-[var(--dokk-fri)] left-3 right-20 z-20 max-w-[420px]
              rounded-lg backdrop-blur on-accent bg-orange-800/95 border border-orange-300/40
              text-ink text-[12px] shadow-lg p-3">
    <div class="flex items-start gap-2">
      <div class="flex-1 min-w-0 leading-snug" :style="{ zoom: uiTextScale }">
        <template v-if="detailsFailed === 'n50'">
          Fikk ikke lastet detaljer fra OpenStreetMap. Kartet viser stier, veger og vann fra Kartverket.
        </template>
        <template v-else>Fikk ikke lastet stier og detaljer. Kartet viser bare terreng nå.</template>
      </div>
      <button @click="$emit('dismissDetails')" aria-label="Lukk"
              :style="{ zoom: uiTextScale }"
              class="w-6 h-6 -mt-0.5 -mr-1 flex items-center justify-center rounded-md
                     text-ink active:scale-90 active:bg-ink/10 shrink-0">
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
             stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
        </svg>
      </button>
    </div>
    <button @click="$emit('retryDetails')"
            class="mt-2 w-full px-3 py-1.5 rounded-md bg-ink/15 border border-ink/25
                   text-ink text-[12px] font-medium active:scale-[0.98]">
      <span :style="{ zoom: uiTextScale }">Prøv på nytt</span>
    </button>
  </div>

  <!-- Ufullstendig kart (B): stored.partial = bygging avbrutt (reload/lukking)
       før OSM-detaljene ble fylt inn. Ikke-destruktivt — «Fullfør» bygger flisa
       om og erstatter den. Krever nett (knapp gråes ut offline). -->
  <div v-else-if="mapIsPartial && !partialDismissed && !loading" role="status" aria-live="polite"
       class="absolute bottom-[var(--dokk-fri)] left-3 right-20 z-20 max-w-[420px]
              rounded-lg backdrop-blur on-accent bg-orange-800/95 border border-orange-300/40
              text-ink text-[12px] shadow-lg p-3">
    <div class="flex items-start gap-2">
      <div class="flex-1 min-w-0 leading-snug" :style="{ zoom: uiTextScale }">
        {{ mapIsPartial === 'n50'
          ? 'Dette kartet ble ikke ferdig bygd og mangler detaljene fra OpenStreetMap.'
          : 'Dette kartet ble ikke ferdig bygd og viser bare terreng.' }}
        <span v-if="isOffline" class="block mt-0.5 text-ink-2">Koble til nett for å fullføre det.</span>
      </div>
      <button @click="partialDismissed = true" aria-label="Lukk"
              :style="{ zoom: uiTextScale }"
              class="w-6 h-6 -mt-0.5 -mr-1 flex items-center justify-center rounded-md
                     text-ink active:scale-90 active:bg-ink/10 shrink-0">
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
             stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
        </svg>
      </button>
    </div>
    <button @click="$emit('completePartial')" :disabled="isOffline"
            class="mt-2 w-full px-3 py-1.5 rounded-md bg-ink/15 border border-ink/25
                   text-ink text-[12px] font-medium active:scale-[0.98]
                   disabled:opacity-50 disabled:active:scale-100">
      <span :style="{ zoom: uiTextScale }">{{ isOffline ? 'Fullfør (krever nett)' : 'Fullfør kartet' }}</span>
    </button>
  </div>

  <!-- Mosaikk-hull (C): en avbrutt bygging etterlot manglende fliser inni det
       rektangulære bruttokartet. «Fyll hull» bygger KUN de manglende cellene,
       rører aldri eksisterende fliser. Krever nett. -->
  <div v-else-if="mosaicGapCount > 0 && !gapsDismissed && !loading" role="status" aria-live="polite"
       class="absolute bottom-[var(--dokk-fri)] left-3 right-20 z-20 max-w-[420px]
              rounded-lg backdrop-blur on-accent bg-orange-800/95 border border-orange-300/40
              text-ink text-[12px] shadow-lg p-3">
    <div class="flex items-start gap-2">
      <div class="flex-1 min-w-0 leading-snug" :style="{ zoom: uiTextScale }">
        Kartet har {{ mosaicGapCount === 1 ? 'et hull' : `${mosaicGapCount} hull` }} etter en avbrutt utvidelse.
        <span v-if="isOffline" class="block mt-0.5 text-ink-2">Koble til nett for å fylle {{ mosaicGapCount === 1 ? 'det' : 'dem' }}.</span>
      </div>
      <button @click="gapsDismissed = true" aria-label="Lukk"
              :style="{ zoom: uiTextScale }"
              class="w-6 h-6 -mt-0.5 -mr-1 flex items-center justify-center rounded-md
                     text-ink active:scale-90 active:bg-ink/10 shrink-0">
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
             stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
        </svg>
      </button>
    </div>
    <button @click="$emit('repairMosaic')" :disabled="isOffline"
            class="mt-2 w-full px-3 py-1.5 rounded-md bg-ink/15 border border-ink/25
                   text-ink text-[12px] font-medium active:scale-[0.98]
                   disabled:opacity-50 disabled:active:scale-100">
      <span :style="{ zoom: uiTextScale }">{{ isOffline ? 'Fyll hull (krever nett)' : (mosaicGapCount === 1 ? 'Fyll hullet' : 'Fyll hullene') }}</span>
    </button>
  </div>

  <!-- Firkant-arket: automatikken bygger ÉN flis om gangen — naboen du faktisk
       beveget deg mot — så et ark som har vokst av seg selv blir organisk formet.
       Det er ikke feil, men 3D og pan-grensa bruker arkets omsluttende rektangel,
       så hjørnene står tomme og du kan panorere ut i krem inne i ditt eget ark.
       Dette er et TILBUD med kostnaden skrevet på, aldri noe som skjer av seg
       selv — se findRectangleGaps for hvorfor det skillet er hele forskjellen. -->
  <div v-else-if="firkantAntall > 0 && !firkantDismissed && !loading" role="status" aria-live="polite"
       class="absolute bottom-[var(--dokk-fri)] left-3 right-20 z-20 max-w-[420px]
              rounded-lg backdrop-blur bg-overlay/95 border border-ink/15
              text-ink text-[12px] shadow-lg p-3">
    <div class="flex items-start gap-2">
      <div class="flex-1 min-w-0 leading-snug" :style="{ zoom: uiTextScale }">
        Arket har ujevn kant. Fyller du ut til firkant, dekker 3D og
        oversikts-zoom hele området.
        <span v-if="isOffline" class="block mt-0.5 text-ink-2">Koble til nett for å bygge.</span>
      </div>
      <button @click="avvisFirkant" aria-label="Lukk"
              :style="{ zoom: uiTextScale }"
              class="w-6 h-6 -mt-0.5 -mr-1 flex items-center justify-center rounded-md
                     text-ink-2 active:scale-90 active:bg-ink/10 shrink-0">
        <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
             stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
        </svg>
      </button>
    </div>
    <button @click="$emit('squareMosaic')" :disabled="isOffline"
            class="mt-2 w-full px-3 py-1.5 rounded-md bg-ink/10 border border-ink/20
                   text-ink text-[12px] font-medium active:scale-[0.98]
                   disabled:opacity-50 disabled:active:scale-100">
      <span :style="{ zoom: uiTextScale }">{{ isOffline ? 'Gjør arket firkantet (krever nett)' : `Gjør arket firkantet · +${firkantAntall} ${firkantAntall === 1 ? 'flis' : 'fliser'}` }}</span>
    </button>
  </div>

  <!-- Advarsel ved lav GPS-nøyaktighet — peker bruker mot «Presis posisjon»-
       innstillingen, som er den vanligste rotårsaken. Full bredde (right-3) la
       lukke-krysset rett under FAB-stacken, så advarselen ble umulig å bli kvitt
       på en maskin uten ekte GPS (de fleste laptoper triangulerer på wifi og
       treffer sjelden bedre enn ±100 m, så den sto der hele tiden). Samme
       right-20 + max-w som de andre bannerne i denne filen: klar av knottene. -->
  <div v-else-if="!loading && showLowAccuracy" role="status" aria-live="polite"
       class="absolute bottom-[var(--dokk-fri)] left-3 right-20 z-20 max-w-[420px] px-3 py-2.5
              rounded-lg backdrop-blur on-accent bg-orange-800/95 border border-orange-300/40
              text-ink text-[12px] shadow-lg flex items-start gap-2">
    <div class="flex-1 min-w-0 leading-snug" :style="{ zoom: uiTextScale }">
      <div class="font-semibold mb-0.5">
        Unøyaktig posisjon (&plusmn;{{ Math.round(accuracyM) }} m)
      </div>
      <div class="text-ink">
        Sjekk at appen har «Presis posisjon» (Android: Innstillinger →
        Apper → din nettleser → Tillatelser → Posisjon).
      </div>
    </div>
    <button @click="$emit('dismissLowAccuracy')" aria-label="Skjul advarsel"
            :style="{ zoom: uiTextScale }"
            class="w-6 h-6 -mt-0.5 -mr-1 flex items-center justify-center rounded-md
                   text-ink active:scale-90 hover:bg-ink/10 shrink-0">
      <svg viewBox="0 0 24 24" class="w-3.5 h-3.5" fill="none" stroke="currentColor"
           stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>
      </svg>
    </button>
  </div>
</template>

<style scoped>
/* Kart-aktig lasteskjelett: rolig grunnfarge med svake «kurve»-bånd og et
   lysstrøk som sveiper over. Antyder et kart under bygging. */
.cb-skeleton-light {
  background:
    repeating-linear-gradient(115deg, rgba(140,110,70,.05) 0 2px, transparent 2px 26px),
    #ece3cf;
}
.cb-skeleton-dark {
  background:
    repeating-linear-gradient(115deg, rgba(255,255,255,.035) 0 2px, transparent 2px 26px),
    #20242b;
}
.cb-skeleton-shimmer {
  background: linear-gradient(100deg, transparent 30%, rgba(255,255,255,.10) 50%, transparent 70%);
  transform: translateX(-100%);
  animation: cb-shimmer 1.5s ease-in-out infinite;
}
@keyframes cb-shimmer { to { transform: translateX(100%); } }
@media (prefers-reduced-motion: reduce) {
  .cb-skeleton-shimmer { animation: none; }
}

.fredet-toast-enter-active, .fredet-toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.fredet-toast-enter-from, .fredet-toast-leave-to {
  opacity: 0; transform: translateY(12px);
}
</style>

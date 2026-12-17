<script setup>
import HakeIkon from '../HakeIkon.vue'
import TaMedValg from './TaMedValg.vue'
// Drawer-fane «Eksport», skilt ut fra MapView v1.0.8. Del kart (Web Share API
// med clipboard-fallback), del med markert sted, offline-fil, og
// SVG/PNG/PDF/print-eksport. All eksportlogikk blir i forelderen (den eier
// SVG-markupen).
//
// De to dele-knappene løser HVER SIN situasjon, og det er derfor de står
// sammen her: «Del kart» sender en lenke, som er lett men krever at mottakeren
// har nett til å bygge kartet. «Del som offline-fil» sender hele kartet, som er
// tungt men virker på fjellet. Rekkefølgen er med vilje — lenka er det vanlige
// valget.
defineProps({
  sannNord: { type: Boolean, default: true },
  nordavvikDeg: { type: Number, default: 0 },
  shareState: { type: String, default: 'idle' },
  highlightedFeature: { type: Object, default: null },
  exporting: { type: String, default: null },
  pakkeStatus: { type: String, default: '' },
  pakkeTekst: { type: String, default: 'Del som offline-fil' },
  onShareMap: { type: Function, required: true },
  onDelOffline: { type: Function, required: true },
  onShareMapWithPlace: { type: Function, required: true },
  onExportSvg: { type: Function, required: true },
  onExportPng: { type: Function, required: true },
  onExportPdf: { type: Function, required: true },
  onPrint: { type: Function, required: true },
  onExportGpx: { type: Function, required: true },
  kanGpx: { type: Boolean, default: false },
  taMed: { type: Object, default: null },
  stier: { type: Array, default: () => [] },
  antallStedsmerker: { type: Number, default: 0 },
  antallStjerner: { type: Number, default: 0 },
  antallSpor: { type: Number, default: 0 },
})
defineEmits(['update:sannNord', 'update:taMed'])
</script>

<template>
  <div>
    <!-- Del kart — bruker Web Share API på iOS/Android med fallback
         til clipboard. Inkluderer ?hl=<navn> hvis et søkeresultat er
         highlightet, slik at mottaker ser samme markering. -->
    <button @click="onShareMap"
            class="w-full mb-3 px-3 py-2.5 rounded-lg border text-[12px] active:scale-[0.98]
                   flex items-center justify-center gap-2 transition"
            :class="shareState === 'copied'
                    ? 'bg-aksent-500/20 border-aksent-400/50 text-aksent-100'
                    : 'bg-sky-500/15 border-sky-400/40 text-sky-100'">
      <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
           stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <template v-if="shareState === 'copied'">
          <polyline points="20 6 9 17 4 12"/>
        </template>
        <template v-else>
          <circle cx="18" cy="5" r="3"/>
          <circle cx="6" cy="12" r="3"/>
          <circle cx="18" cy="19" r="3"/>
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
        </template>
      </svg>
      <span class="font-medium">
        <template v-if="shareState === 'copied'">Lenke kopiert <HakeIkon /></template>
        <template v-else-if="shareState === 'sharing'">Åpner delings-dialog …</template>
        <template v-else-if="shareState === 'error'">Kunne ikke dele — prøv igjen</template>
        <template v-else>Del kart</template>
      </span>
    </button>
    <!-- Del kart og sted — vises kun når et sted er markert (rosa puls).
         Mottakeren får utsnittet låst + samme rosa markering på stedet. -->
    <button v-if="highlightedFeature" @click="onShareMapWithPlace"
            class="w-full mb-2 px-3 py-2.5 rounded-lg border text-[12px] active:scale-[0.98]
                   flex items-center justify-center gap-2 transition
                   bg-pink-500/15 border-pink-400/40 text-pink-100">
      <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
           stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
        <circle cx="12" cy="10" r="3"/>
      </svg>
      <span class="font-medium">Del kart og sted</span>
    </button>
    <div v-if="highlightedFeature"
         class="text-[10px] text-ink-3 leading-snug mb-3 px-1 -mt-1">
      Markert sted: <span class="text-pink-300 font-medium">{{ highlightedFeature.name }}</span>.
      Mottakeren ser samme markering, og utsnittet er låst så stedet ikke går tapt.
    </div>

    <TaMedValg :model-value="taMed" @update:model-value="$emit('update:taMed', $event)"
               :stier="stier" :antall-stedsmerker="antallStedsmerker"
               :antall-stjerner="antallStjerner" :antall-spor="antallSpor" />

    <!-- Del som offline-fil: hele kartet (SVG, høyderutenett, kulturminner og
         NVE-stasjoner) i én .lendekart-fil. Delings-arket gir AirDrop / Nearby
         Share / Bluetooth — ingen av dem trenger nett. -->
    <button @click="onDelOffline"
            :disabled="!!pakkeStatus && pakkeStatus !== 'ferdig' && pakkeStatus !== 'feil'"
            class="w-full mb-1.5 px-3 py-2.5 rounded-lg border text-[12px] active:scale-[0.98]
                   flex items-center justify-center gap-2 transition disabled:opacity-70"
            :class="pakkeStatus === 'ferdig'
                    ? 'bg-aksent-500/20 border-aksent-400/50 text-aksent-100'
                    : pakkeStatus === 'feil'
                      ? 'bg-rose-500/15 border-rose-400/40 text-rose-100'
                      : 'bg-orange-500/15 border-orange-400/40 text-orange-100'">
      <span v-if="pakkeStatus && pakkeStatus !== 'ferdig' && pakkeStatus !== 'feil'"
            class="w-3.5 h-3.5 rounded-full border-2 border-orange-200/30 border-t-orange-100 animate-spin shrink-0"></span>
      <svg v-else viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor"
           stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
      <span class="font-medium truncate">{{ pakkeTekst }} <HakeIkon v-if="pakkeStatus === 'ferdig'" /></span>
    </button>
    <div class="text-[10px] text-ink-3 leading-snug mb-3 px-1">
      Hele kartet i én fil — kart, høyder, kulturminner og vannmålestasjoner.
      Send den med AirDrop, Bluetooth eller minnepinne. Mottakeren importerer
      den fra forsiden og trenger ikke dekning.
    </div>

    <!-- Sann nord opp i FILA. Skjermen står alltid slik; her er det et valg,
         fordi rotasjonen koster papir: arket får vokse så det roterte
         rektangelet får plass, og hjørnene males i bakgrunnsfargen. Av gir det
         rene UTM-arket. Uansett hvilken vei bryteren står, skrives orienteringen
         ut i kolofonen nederst til venstre — et ark uten app rundt seg må si
         det selv. -->
    <div class="rounded-lg bg-ink/5 px-3 py-2.5 mb-3">
      <div class="flex items-center gap-3">
        <div class="flex-1 min-w-0">
          <div class="text-[13px] text-ink font-medium">Sann nord opp i fila</div>
          <div class="text-[11px] text-ink-3 leading-snug">
            Kartet er UTM-projisert, så rutenettets nord er ikke helt sann nord.
            <template v-if="Math.abs(nordavvikDeg) >= 0.05">
              Her er avviket
              <span class="text-ink-2 font-medium tabular-nums">{{ Math.abs(nordavvikDeg).toFixed(1).replace('.', ',') }}°</span>
              mot {{ nordavvikDeg >= 0 ? 'øst' : 'vest' }}.
            </template>
            <template v-else>Her er avviket forsvinnende lite.</template>
            På: fila roteres, som skjermen. Av: det rene UTM-arket.
          </div>
        </div>
        <button @click="$emit('update:sannNord', !sannNord)"
                :aria-pressed="sannNord"
                :aria-label="sannNord ? 'Eksporter uten nord-korreksjon' : 'Eksporter med sann nord opp'"
                class="relative w-11 h-6 rounded-full transition-colors shrink-0"
                :class="sannNord ? 'bg-aksent-500' : 'bg-ink/15'">
          <span class="absolute top-0.5 w-5 h-5 rounded-full shadow transition-all"
                :class="sannNord ? 'left-5 bg-on-aksent' : 'left-0.5 bg-white'" />
        </button>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-2 mb-3">
      <button @click="onExportSvg" :disabled="!!exporting"
              class="px-3 py-2 rounded-lg bg-ink/5 border border-ink/10 text-ink-2
                     text-[11px] active:scale-[0.98] disabled:opacity-50
                     flex items-center justify-center gap-1.5">
        <span v-if="exporting === 'svg'"
              class="w-3 h-3 rounded-full border-2 border-ink/25 border-t-ink/80 animate-spin shrink-0"></span>
        {{ exporting === 'svg' ? 'Lagrer …' : 'Lagre .svg' }}
      </button>
      <button @click="onExportPng" :disabled="!!exporting"
              class="px-3 py-2 rounded-lg bg-ink/5 border border-ink/10 text-ink-2
                     text-[11px] active:scale-[0.98] disabled:opacity-50
                     flex items-center justify-center gap-1.5">
        <span v-if="exporting === 'png'"
              class="w-3 h-3 rounded-full border-2 border-ink/25 border-t-ink/80 animate-spin shrink-0"></span>
        {{ exporting === 'png' ? 'Lager PNG …' : 'Lagre .png (300 dpi)' }}
      </button>
      <button @click="onExportPdf" :disabled="!!exporting"
              class="px-3 py-2 rounded-lg bg-ink/5 border border-ink/10 text-ink-2
                     text-[11px] active:scale-[0.98] disabled:opacity-50
                     flex items-center justify-center gap-1.5">
        <span v-if="exporting === 'pdf'"
              class="w-3 h-3 rounded-full border-2 border-ink/25 border-t-ink/80 animate-spin shrink-0"></span>
        {{ exporting === 'pdf' ? 'Lager PDF …' : 'Lagre som PDF' }}
      </button>
      <button @click="onPrint" :disabled="!!exporting"
              class="px-3 py-2 rounded-lg bg-ink/5 border border-ink/10 text-ink-2
                     text-[11px] active:scale-[0.98] disabled:opacity-50
                     flex items-center justify-center gap-1.5">
        <span v-if="exporting === 'print'"
              class="w-3 h-3 rounded-full border-2 border-ink/25 border-t-ink/80 animate-spin shrink-0"></span>
        {{ exporting === 'print' ? 'Forbereder …' : 'Skriv ut' }}
      </button>
      <!-- GPX tar bare med det brukeren selv har lagt i kartet; uten noe valgt
           finnes det ingenting å skrive. -->
      <button @click="onExportGpx" :disabled="!!exporting || !kanGpx" data-eksport-gpx
              class="col-span-2 px-3 py-2 rounded-lg bg-ink/5 border border-ink/10 text-ink-2
                     text-[11px] active:scale-[0.98] disabled:opacity-50
                     flex items-center justify-center gap-1.5">
        Lagre .gpx — stier og punkter
      </button>
    </div>
    <p v-if="!kanGpx" class="text-[10px] text-ink-3 leading-snug -mt-1 mb-3 px-1">
      GPX krever en lagret sti, et stedsmerke, en stjerne eller et spor valgt over.
    </p>
  </div>
</template>

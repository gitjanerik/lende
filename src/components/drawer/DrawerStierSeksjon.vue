<script setup>
// «Lagrede stier» øverst i arket «Stier og spor» (v9.0.43). Stiene er planen,
// sporene dagboka — derfor står stiene først. Øyet viser/skjuler, et trykk på
// raden følger stien, og ⋯ gir Gi nytt navn · Last ned GPX · Slett.
import { ref, watch, nextTick } from 'vue'
import { STI_FARGE } from '../../composables/useLagredeStier.js'

const props = defineProps({
  stier: { type: Array, required: true },
  fulgtId: { type: String, default: null },
})
const emit = defineEmits(['velg', 'veksle', 'slett', 'navn', 'gpx'])
const redigerId = defineModel('redigerId', { default: null })

const menyId = ref(null)
const utkast = ref('')
const feltRef = ref(null)

watch(redigerId, async (id) => {
  if (!id) return
  menyId.value = null
  utkast.value = props.stier.find((s) => s.id === id)?.navn ?? ''
  await nextTick()
  const el = Array.isArray(feltRef.value) ? feltRef.value[0] : feltRef.value
  el?.focus()
  el?.select()
}, { immediate: true })

function lagreNavn(id) {
  if (redigerId.value !== id) return
  if (utkast.value.trim()) emit('navn', id, utkast.value)
  redigerId.value = null
}

function km(m) {
  if (!m) return '0 m'
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`
}
function tid(min) {
  if (!Number.isFinite(min)) return ''
  if (min < 60) return `ca. ${min} min`
  const t = Math.floor(min / 60), r = min % 60
  return `ca. ${t} t${r ? ` ${r} min` : ''}`
}
function tall(s) {
  return [
    km(s.lengthM),
    Number.isFinite(s.stigningM) ? `↑${s.stigningM} m` : '',
    tid(s.gangtidMin),
  ].filter(Boolean).join(' · ')
}
</script>

<template>
  <section class="mb-4" aria-labelledby="lagrede-stier-tittel" data-lagrede-stier>
    <h3 id="lagrede-stier-tittel" class="text-ink-3 text-[11px] uppercase tracking-wide mb-2">
      Lagrede stier<span v-if="stier.length"> ({{ stier.length }})</span>
    </h3>
    <p v-if="!stier.length" class="text-[12px] text-ink-3 leading-snug">
      Ingen lagrede stier. Finn en med Sti eller Runde og trykk Lagre.
    </p>
    <ul v-else class="space-y-1.5">
      <li v-for="s in stier" :key="s.id"
          class="relative rounded-md bg-ink/5 border border-ink/10 flex items-center"
          :class="s.id === fulgtId ? 'border-ink/30 bg-ink/10' : ''">
        <button type="button" @click="emit('veksle', s.id)"
                :aria-pressed="s.synlig !== false"
                :aria-label="`${s.synlig !== false ? 'Skjul' : 'Vis'} «${s.navn}» på kartet`"
                class="w-11 h-11 shrink-0 flex items-center justify-center rounded-md active:bg-ink/10"
                :style="{ color: s.synlig !== false ? STI_FARGE : undefined }"
                :class="s.synlig !== false ? '' : 'text-ink-4'">
          <svg v-if="s.synlig !== false" viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M2 12 s4 -7 10 -7 s10 7 10 7 s-4 7 -10 7 s-10 -7 -10 -7"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 3 L21 21"/>
            <path d="M10.5 6.2 Q12 6 13.5 6.2 Q19 7 22 12 Q21 13.5 19 15.2"/>
            <path d="M2 12 Q5 7 9 6"/>
          </svg>
        </button>

        <div v-if="redigerId === s.id" class="flex-1 min-w-0 py-1.5 pr-2">
          <label :for="'sti-navn-' + s.id" class="sr-only">Navn på stien</label>
          <input :id="'sti-navn-' + s.id" ref="feltRef" v-model="utkast" type="text" maxlength="80"
                 class="w-full min-h-9 rounded-md bg-app border border-ink/20 px-2 text-[13px] text-ink"
                 @keydown.enter.prevent="lagreNavn(s.id)"
                 @keydown.esc.prevent="redigerId = null"
                 @blur="lagreNavn(s.id)" />
        </div>
        <button v-else type="button" @click="emit('velg', s.id)"
                :aria-label="`Følg «${s.navn}», ${tall(s)}`"
                class="flex-1 min-w-0 min-h-11 py-1.5 text-left active:opacity-70">
          <span class="block text-[12.5px] text-ink truncate">{{ s.navn }}</span>
          <span class="block text-[10.5px] text-ink-3 tabular-nums">
            {{ tall(s) }}<span v-if="s.id === fulgtId"> · følges</span>
          </span>
        </button>

        <button type="button" @click="menyId = menyId === s.id ? null : s.id"
                :aria-expanded="menyId === s.id" :aria-label="`Flere valg for «${s.navn}»`"
                class="w-11 h-11 shrink-0 flex items-center justify-center rounded-md text-ink-3 active:bg-ink/10">
          <svg viewBox="0 0 24 24" class="w-4 h-4" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>
          </svg>
        </button>
        <div v-if="menyId === s.id" role="menu"
             class="absolute right-1 top-full z-10 mt-1 min-w-44 rounded-lg bg-modal border border-ink/15
                    shadow-xl py-1 text-[12.5px]"
             @keydown.esc="menyId = null">
          <button role="menuitem" type="button" class="w-full min-h-11 px-3 text-left text-ink active:bg-ink/10"
                  @click="redigerId = s.id">Gi nytt navn</button>
          <button role="menuitem" type="button" class="w-full min-h-11 px-3 text-left text-ink active:bg-ink/10"
                  @click="menyId = null; emit('gpx', s.id)">Last ned GPX</button>
          <button role="menuitem" type="button" class="w-full min-h-11 px-3 text-left text-rose-400 active:bg-rose-500/15"
                  @click="menyId = null; emit('slett', s.id)">Slett</button>
        </div>
      </li>
    </ul>
  </section>
</template>

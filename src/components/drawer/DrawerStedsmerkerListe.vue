<script setup>
// Steder-fana i «Lagret» (v9.0.45). Et trykk på raden viser merket i kartet;
// ⋯ gir Gi navn · Slett. Raden er formet som en lagret sti, med dråpa der
// stien har øyet.
import { ref, watch, nextTick } from 'vue'
import { useFokusRad } from '../../composables/useFokusRad.js'

const props = defineProps({
  rader: { type: Array, required: true },   // stedsmerkeRader()
  tomTekst: { type: String, default: '' },
  fokusId: { type: String, default: null },
})
const emit = defineEmits(['vis', 'slett', 'navn'])

const menyId = ref(null)
const redigerId = ref(null)
const utkast = ref('')
const feltRef = ref(null)
const rot = ref(null)
useFokusRad(() => props.fokusId, rot)

watch(redigerId, async (id) => {
  if (!id) return
  menyId.value = null
  const r = props.rader.find((x) => x.id === id)
  utkast.value = r?.harEgetNavn ? r.navn : ''
  await nextTick()
  const el = Array.isArray(feltRef.value) ? feltRef.value[0] : feltRef.value
  el?.focus()
  el?.select()
})

function lagreNavn(id) {
  if (redigerId.value !== id) return
  emit('navn', id, utkast.value.trim())
  redigerId.value = null
}
</script>

<template>
  <section ref="rot" data-lagrede-steder aria-label="Stedsmerker">
    <p v-if="!rader.length" class="text-[12px] text-ink-3 leading-snug">{{ tomTekst }}</p>
    <ul v-else class="space-y-1.5">
      <li v-for="r in rader" :key="r.id" :data-rad-id="r.id"
          class="relative rounded-md bg-ink/5 border border-ink/10 flex items-center"
          :class="r.id === fokusId ? 'ring-2 ring-aksent-400' : ''">
        <span class="w-11 h-11 shrink-0 flex items-center justify-center" aria-hidden="true">
          <svg viewBox="0 0 24 24" class="w-4 h-4">
            <path d="M12 22s7-7.2 7-12.5A7 7 0 0 0 5 9.5C5 14.8 12 22 12 22z" fill="#dc2626"/>
            <circle cx="12" cy="9.5" r="2.6" fill="#fff"/>
          </svg>
        </span>

        <div v-if="redigerId === r.id" class="flex-1 min-w-0 py-1.5 pr-2">
          <label :for="'merke-navn-' + r.id" class="sr-only">Navn på stedsmerket</label>
          <input :id="'merke-navn-' + r.id" ref="feltRef" v-model="utkast" type="text" maxlength="60"
                 placeholder="Navn"
                 class="w-full min-h-9 rounded-md bg-app border border-ink/20 px-2 text-[13px] text-ink"
                 @keydown.enter.prevent="lagreNavn(r.id)"
                 @keydown.esc.prevent="redigerId = null"
                 @blur="lagreNavn(r.id)" />
        </div>
        <button v-else type="button" @click="emit('vis', r.id)"
                :aria-label="`Vis «${r.navn}» i kartet${r.under ? ', ' + r.under : ''}`"
                class="flex-1 min-w-0 min-h-11 py-1.5 text-left active:opacity-70">
          <span class="block text-[12.5px] text-ink truncate">{{ r.navn }}</span>
          <span v-if="r.under" class="block text-[10.5px] text-ink-3 tabular-nums truncate">{{ r.under }}</span>
        </button>

        <button type="button" @click="menyId = menyId === r.id ? null : r.id"
                :aria-expanded="menyId === r.id" :aria-label="`Flere valg for «${r.navn}»`"
                class="w-11 h-11 shrink-0 flex items-center justify-center rounded-md text-ink-3 active:bg-ink/10">
          <svg viewBox="0 0 24 24" class="w-4 h-4" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>
          </svg>
        </button>
        <div v-if="menyId === r.id" role="menu"
             class="absolute right-1 top-full z-10 mt-1 min-w-44 rounded-lg bg-modal border border-ink/15
                    shadow-xl py-1 text-[12.5px]"
             @keydown.esc="menyId = null">
          <button role="menuitem" type="button" class="w-full min-h-11 px-3 text-left text-ink active:bg-ink/10"
                  @click="redigerId = r.id">{{ r.harEgetNavn ? 'Gi nytt navn' : 'Gi navn' }}</button>
          <button role="menuitem" type="button" class="w-full min-h-11 px-3 text-left text-rose-400 active:bg-rose-500/15"
                  @click="menyId = null; emit('slett', r.id)">Slett</button>
        </div>
      </li>
    </ul>
  </section>
</template>

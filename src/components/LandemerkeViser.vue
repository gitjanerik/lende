<script setup>
// Bygget på en liten bit kart, i sakte rotasjon. Bruker samme 3D-scene som
// kartet, med et ferdig bakt utsnitt (scripts/bak-landemerker.mjs).
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { landemerkerPaaArket, stedForLandemerke } from '../lib/landemerker/register.js'

const props = defineProps({ landemerke: { type: Object, required: true } })
const flate = ref(null)
const status = ref('laster')
const snurrer = ref(!matchMedia('(prefers-reduced-motion: reduce)').matches)
const avbryt = new AbortController()
let motor = null

onMounted(async () => {
  try {
    const [{ create3dScene }, utsnitt] = await Promise.all([
      import('../lib/tour3d/index.js'),
      fetch(`${import.meta.env.BASE_URL}landemerker/${props.landemerke.id}.json`, { signal: avbryt.signal })
        .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() }),
    ])
    if (avbryt.signal.aborted) return
    const { svg, meta, dem } = utsnitt
    const sted = stedForLandemerke(landemerkerPaaArket(meta).find((l) => l.id === props.landemerke.id))
    const ny = await create3dScene(flate.value, {
      meta,
      dem: { ...dem, data: Float32Array.from(dem.data, (v) => v / 10) },
      getTextureSpec: () => ({
        widthM: meta.widthM, heightM: meta.heightM,
        tiles: [{ svg, x: 0, y: 0, w: meta.widthM, h: meta.heightM }],
      }),
      sted,
      options: { snurr: snurrer.value },
    })
    if (avbryt.signal.aborted) { ny.dispose(); return }
    motor = ny
    status.value = 'klar'
  } catch (e) {
    if (avbryt.signal.aborted) return
    console.warn('[3D] Bygget kunne ikke vises:', e)
    status.value = 'feil'
  }
})
onBeforeUnmount(() => { avbryt.abort(); motor?.dispose() })

function veksle() {
  snurrer.value = !snurrer.value
  motor?.settSnurr(snurrer.value)
}
</script>

<template>
  <div class="relative h-64 bg-ink/5 overflow-hidden" :data-landemerke-viser="status">
    <!-- Flata tar ikke imot berøring, ellers stopper den rullingen av siden. -->
    <div ref="flate" class="absolute inset-0 pointer-events-none" role="img"
         :aria-label="`${landemerke.navn} i 3D på et lite kartutsnitt`"></div>
    <p v-if="status !== 'klar'" role="status"
       class="absolute inset-0 flex items-center justify-center px-6 text-center text-[13px] text-ink-3">
      {{ status === 'laster' ? 'Bygger 3D …' : 'Bygget kunne ikke vises. Prøv igjen når du har nett.' }}
    </p>
    <button v-else type="button" @click="veksle"
            class="absolute right-2 bottom-2 min-h-11 px-3 rounded-full bg-black/70 text-white text-[12px] font-medium
                   focus-visible:outline-2 focus-visible:outline-aksent-400">
      {{ snurrer ? 'Stopp rotasjonen' : 'Roter bygget' }}
    </button>
    <p v-if="status === 'klar'"
       class="absolute left-2 bottom-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
      © OpenStreetMap, Kartverket
    </p>
  </div>
</template>

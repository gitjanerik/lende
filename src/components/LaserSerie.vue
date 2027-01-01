<script setup>
import { ref, defineAsyncComponent } from 'vue'
import { LANDEMERKER } from '../lib/landemerker/register.js'

const LandemerkeViser = defineAsyncComponent(() => import('./LandemerkeViser.vue'))

// Bildene lages av scripts/bak-laserserie.mjs, av samme bygg.
const BYGG = LANDEMERKER.find((l) => l.id === 'stortinget')
const bilde = (navn) => `${import.meta.env.BASE_URL}landemerker/serie-${navn}.webp`
const STEG = [
  {
    navn: 'punkter', tittel: 'Laseren måler',
    tekst: 'Et fly sender laserpulser mot bakken og måler hvor lang tid lyset bruker tilbake. Kartverket gjør målingene om til ett høydepunkt per kvadratmeter. Her er de farget etter høyde, fra blått nede på gata til gult på taket.',
    alt: 'Tusenvis av fargede punkter tegner taket på Stortinget, gata rundt og noen trær.',
  },
  {
    navn: 'flater', tittel: 'Punktene blir flater',
    tekst: 'Et program finner punkter som ligger i samme plan, og lager en takflate av dem. Der høyden gjør et hopp, reiser det en vegg.',
    alt: 'Samme bygg som kantete flater. Taket har mange farger, én for hver flate, og veggene er mørke.',
  },
  {
    navn: 'modell', tittel: 'Bygget står ferdig',
    tekst: 'Til slutt får bygget farger og vindusrekker. De er omtrentlige, for laseren ser bare form. Modellen er enkel med vilje, så den går raskt på telefonen.',
    alt: 'Den ferdige modellen av Stortinget i lys gul murstein med grått tak og vindusrekker.',
  },
]
const roterer = ref(false)
</script>

<template>
  <section data-laserserie class="space-y-3" aria-labelledby="laserserie-tittel">
    <h4 id="laserserie-tittel" class="text-[14px] font-semibold text-ink">Fra laser til modell</h4>
    <p class="text-[13px] leading-relaxed text-ink-2">
      Barcode, Stortinget og flere andre bygg er ikke tegnet for hånd. Formen er regnet ut av
      laserdata fra Kartverket. Slik ble {{ BYGG.kort }} til:
    </p>
    <ol class="space-y-4">
      <li v-for="(s, i) in STEG" :key="s.navn">
        <figure class="rounded-xl overflow-hidden border border-ink/10 bg-surface">
          <LandemerkeViser v-if="s.navn === 'modell' && roterer" :landemerke="BYGG" />
          <img v-else :src="bilde(s.navn)" :alt="s.alt" width="720" height="480" loading="lazy" decoding="async"
               class="block w-full h-auto"/>
          <figcaption class="px-3 py-2.5 text-[13px] leading-relaxed text-ink-2">
            <strong class="block text-ink">{{ i + 1 }}. {{ s.tittel }}</strong>
            {{ s.tekst }}
            <button v-if="s.navn === 'modell' && !roterer" type="button" data-roter-serie
                    class="mt-2 flex items-center min-h-11 px-4 rounded-full bg-ink/10 text-ink font-medium
                           hover:bg-ink/15 active:scale-95 transition motion-reduce:transition-none
                           focus-visible:outline-2 focus-visible:outline-aksent-400"
                    @click="roterer = true">
              Se modellen i 3D
            </button>
          </figcaption>
        </figure>
      </li>
    </ol>
    <p class="text-[12px] leading-relaxed text-ink-3">
      Noen bygg, som Operahuset, Holmenkollbakken, Ishavskatedralen og Vikingskipet, er formet for hånd,
      med grunnflate og høyde målt i de samme dataene. Høydedata © Kartverket (CC BY 4.0), bearbeidet.
    </p>
  </section>
</template>

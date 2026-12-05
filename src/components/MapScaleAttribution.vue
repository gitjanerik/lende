<script setup>
// Linjal + OSM-kreditt nederst til venstre i kartet, skilt ut fra MapView
// v1.0.8. Rent presentasjonelt — skala-utregningen (candidate-step-algoritmen)
// blir i forelderen som eier wrapper-målingen.
//
// v2.4.20: boksen er BARE linjalen. Print-målestokken og ekvidistansen var to
// faste tekstlinjer som gjorde den nesten tre ganger så høy for tall du leser
// én gang, ikke mens du går — de står nå øverst i punkt-skuffen, og i kolofonen
// på eksporterte kart (se lib/mapColophon.js).
//
// v2.4.26: attribusjons-boksen nede til høyre er borte. ISOM-variant, DEM-kilde
// og dybde-provenens er oppslags-fakta, ikke noe du leser mens du går — de står
// i punkt-skuffen sammen med målestokk og ekvidistanse. Selve ODbL-kreditten må
// stå på kartet, og ligger nå som en linje under linjalen.
// v6.5.0–v6.5.27: en valgfri ekvidistanse-linje, og siden en AVSTAND FRA
// SENTER, ble lagt til for Fritt lende, som verken hadde punkt-skuff eller en
// annen plass å si det. Modusen er slettet (v7.8.14), men BEGGE prop-ene står
// igjen — de er valgfrie, MapView sender dem ikke, og de er den eneste måten en
// visning uten skuff kan få et tall på linjalen. `avstandNaadd` er fortsatt en
// TILSTAND og ikke en farge på kallstedet: linjalen eier sitt eget uttrykk.
//
// v7.3.0: KOMPASSET BOR HER. Det sto som en fast knapp i snarvei-raden (med
// posisjonen) foran en skillestrek, og var den ene tingen som gjorde radens
// knapper ulikeverdige. Her hører det bedre hjemme: nede til venstre der
// tommelen er, sammen med avstanden — og det koster ingen plass i raden.
// Nåla har ingen etikett: den peker mot nord, og en rød nordende er
// selvforklarende der ordet «Nord» bare er støy.
//
// v7.3.2: NÅLA ER FRISTILT IGJEN — den står PÅ KARTET, ikke inne i den mørke
// linjal-boksen. Inne i boksen måtte de to dele høyde: en 44 px trykkflate
// gjorde hele avlesningen dobbelt så høy for noe man leser i et øyekast, og
// skillestreken var et element til. Nåla har derfor tilbake sin egen skive fra
// v6.5.67 — halvgjennomsiktig hvit (mørk grå på et mørkt ark), så kartet
// skinner svakt gjennom og knappen ikke blir en klistrelapp.
//
// v7.8.4: NÅLA ER FLYTTET UT AV DENNE FILA. Den bor nå i KompassKnapp.vue,
// nede til HØYRE, rett over Lende-knappen — venstre kant hadde to ting som
// vokser med tekststørrelsen, høyre kant hadde én knapp og ellers ingenting.
// Avsnittet under beskriver det som var, og står som begrunnelse for at
// linjalen begynner helt ute i venstrekanten.
//
// v7.6.0: NÅLA STO PÅ RADEN OVER LINJALEN, OG LINJALEN HELT TIL VENSTRE.
// De sto side om side på samme bunnlinje, og det holdt så lenge begge var faste
// i størrelse. Fra v7.6.0 følger kompass-knappen tekststørrelsen — et ikon
// «leses» som tekst, og ved 200 % er nåla 96 px bred — mens linjalen samtidig
// vokser med sin egen meterangivelse. Side om side ville de to spist bredden av
// hverandre og dyttet linjalen inn mot midten av kartet, der man ikke leser den.
// Stablet har hver sin fulle bredde, og linjalen begynner der venstrekanten er.
//
// Kolonnen er `items-start`, og BUNNEN KOMMER UTENFRA (v7.7.6): kallstedet
// sender inn den SAMME `bottom` som Lende-FAB-en får, fra én
// `useFloatAboveSheets`. Fram til nå hadde boksen en fast bunn her — riktig
// nok FAB-ens egen hvilebunn (`safe-area-inset-bottom + 0.75rem`) og ikke en
// naken `bottom-3`, så de to sto likt i ro — men et minimert bunn-ark løftet
// bare FAB-en, og kompass-nåla ble liggende halvt bak arkets peek-kant. To
// knapper i samme kant som svarer ulikt på det samme arket leses som en feil i
// den ene. Defaulten er den gamle verdien, så komponenten står riktig alene.
//
// TEKSTSTØRRELSEN GJELDER TALLENE, IKKE KREDITTEN (v7.6.0). Målestokken og
// avstanden er det man leser mens man går, og de skalerer med hovedmenyens
// 100/125/150/200. ODbL-kreditten står der fordi lisensen krever det, ikke
// fordi noen leser den — en linje som vokser til 18 px ville tatt plassen fra
// nettopp tallene den står under. Selve LINJALSTREKEN skalerer heller ikke:
// den er en MÅLESTOKK, altså en fysisk lengde på skjermen som svarer til
// `scaleBar.label` meter i terrenget, og en zoomet strek ville løyet om
// avstanden.
//
// Kolonnen er `pointer-events-none` fordi den er en avlesning.

import { computed } from 'vue'
import { kartBlekk, kartSkiveOpak } from '../lib/kartFlate.js'

const props = defineProps({
  visible: { type: Boolean, default: false },
  scaleBar: { type: Object, default: () => ({ px: 0, ticks: [], label: '' }) },
  avstandTekst: { type: String, default: '' },
  avstandNaadd: { type: Boolean, default: false },
  // Hovedmenyens 100/125/150/200. Se filhodet for hva den gjelder og ikke.
  uiTextScale: { type: Number, default: 1 },
  // Er ARKET mørkt? Linjalen ligger rett på kartet og følger dets valør.
  mork: { type: Boolean, default: false },
  // Bunnlinja, delt med Lende-FAB-en — se filhodet.
  bottom: { type: String, default: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' },
})

// LINJALEN HAR INGEN BOKS (v9.0.0). Den var en svart plate nederst i kartet for
// noe som er en strek og et tall. Nå tegnes begge rett på arket, i arkets eget
// blekk, med en glorie i arkets valør bak — samme grep som kartets egne navn.
const blekk = computed(() => kartBlekk(props.mork))
const glorie = computed(() => kartSkiveOpak(props.mork))
</script>

<template>
  <!-- Skjult under aktivt søk så den ikke ligger under treff-listen. -->
  <div v-if="visible" data-linjal
       class="linjal absolute left-3 z-20 pointer-events-none flex flex-col items-start
              transition-[bottom] duration-200 text-[11px] font-semibold"
       :style="{ bottom, color: blekk.ink, '--glorie': glorie }">
    <!-- STREKEN ER EN FYSISK LENGDE og står utenfor zoomen; bare tallet
         ved siden av den skalerer. -->
    <div v-if="scaleBar.px > 0" class="flex items-end gap-2">
      <svg :width="scaleBar.px" height="14" class="overflow-visible shrink-0" aria-hidden="true">
        <g :stroke="glorie" stroke-linecap="round" opacity="0.9">
          <line x1="0" y1="6" :x2="scaleBar.px" y2="6" stroke-width="5"/>
          <line v-for="(t, i) in scaleBar.ticks" :key="'g' + i"
                :x1="t.px" y1="2" :x2="t.px" y2="10" stroke-width="4.5"/>
        </g>
        <line x1="0" y1="6" :x2="scaleBar.px" y2="6" stroke="currentColor" stroke-width="2"/>
        <g v-for="(t, i) in scaleBar.ticks" :key="i">
          <line :x1="t.px" y1="2" :x2="t.px" y2="10" stroke="currentColor"
                :stroke-width="i === 0 || i === scaleBar.ticks.length - 1 ? 2 : 1"/>
        </g>
      </svg>
      <div data-linjal-meter class="linjal__tekst" :style="{ zoom: uiTextScale }">{{ scaleBar.label }}</div>
    </div>
    <!-- Tabulære siffer: tallet oppdateres hvert tredje sekund, og med
         proporsjonale siffer flytter hele linja seg for hver 1 som blir en 8. -->
    <div v-if="avstandTekst" :style="{ zoom: uiTextScale }"
         class="linjal__tekst text-[10px] leading-tight font-medium [font-variant-numeric:tabular-nums]"
         :class="avstandNaadd ? 'underline' : ''">
      {{ avstandTekst }}
    </div>
    <!-- KREDITTEN SKALERER IKKE (v7.6.0) — se filhodet. -->
    <div data-osm-kreditt class="linjal__tekst mt-0.5 text-[9px] leading-tight font-medium"
         :style="{ color: blekk.ink2 }">
      © OpenStreetMap-bidragsytere
    </div>
  </div>
</template>

<style scoped>
/* Glorien er fire forskjøvne skygger og ikke `-webkit-text-stroke`: en strek
   spiser av bokstaven innenfra og gjør 9 px tekst tynnere enn den er. */
.linjal__tekst {
  text-shadow:
    0 0 2px var(--glorie), 0 0 2px var(--glorie),
    1px 1px 0 var(--glorie), -1px 1px 0 var(--glorie),
    1px -1px 0 var(--glorie), -1px -1px 0 var(--glorie);
}
</style>

<script setup>
import { varmKartNett } from '../lib/varmNett.js'
import { ref, watch, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useAppMenu } from '../composables/useAppMenu.js'
import { useUiTextScale, UI_TEXT_MIN, UI_TEXT_MAKS } from '../composables/useUiTextScale.js'
import { useUiTheme } from '../composables/useUiTheme.js'
import { useHoldVaken } from '../composables/useHoldVaken.js'
import { MAKS_MINUTTER } from '../lib/holdVaken.js'
import { usePwaInstall } from '../composables/usePwaInstall.js'
import { listMaps } from '../lib/mapStorage.js'
import { mapsSummary } from '../lib/menuSummary.js'
import { gpsFeilTekst, GPS_IKKE_STOTTET } from '../lib/gpsFeil.js'
import { useMapSizePreference, DEFAULT_MAP_WIDTH_KM } from '../composables/useMapSizePreference.js'
import AppModal from './AppModal.vue'
import AboutContent from './AboutContent.vue'
import MapLibrary from './MapLibrary.vue'
import GpsFeilVarsel from './GpsFeilVarsel.vue'
import MapPickerContent from './MapPickerContent.vue'
import VersjonSjekk from './VersjonSjekk.vue'
import { useOsmOppdatering } from '../composables/useOsmOppdatering.js'
import { useFokusFelle } from '../composables/useFokusFelle.js'

const { sistOppdatert: osmSistOppdatert } = useOsmOppdatering()

// Global hovedmeny — slide-in fra venstre. Montert én gang i App.vue og styrt av
// den delte useAppMenu-tilstanden, så meny-knappen i enhver visning åpner denne.
// Lukkes på valg, backdrop-klikk, Escape og rute-endring.
//
// Øverst står «Nytt turkart» som menyens ene handlingsknapp, så «Mine kart»,
// så innstillingene; Om appen + versjon er dempet under en skillelinje.
// Tekststørrelsen er én slider (100–200 %) som skalerer menyen live: rot-fonten
// er 16 px × faktor, og alt innhold er i em.

const { menuOpen, close, onsketSheet, onsketNyttTurkart, onsketKartBygg } = useAppMenu()
const { uiTextScale, setTextScale } = useUiTextScale()
const { theme, setTheme } = useUiTheme()

// «ÅPNE I NY NETTLESER» BOR I PREFERANSE-FANA FRA v7.8.34, ikke her.
// Bryteren sto i hovedmenyen fordi den gjelder hele appen, og det argumentet
// holder — men prisen var at menyen bar ÉN innstilling som ikke handler om
// menyen selv (tema, tekststørrelse, skjermen våken), og som lå i en egen
// blokk nederst uten naboer. Den har nå naboer: Innstillinger →
// Preferanser, som er fana for det som gjelder DEG og ikke arket.
// Tilstanden er den samme singletonen (useEksterneLenker), så hver utgående
// lenke i appen følger valget som før.

// ── Hold skjermen våken ──────────────────────────────────────────────────────
// Flyttet hit fra Innstillinger → Format (v6.6.4). Den lå fire trykk unna, i en
// fane om papirformat og høydekurver.
//
// Formen byttet samtidig: av/på-bryteren ble en NEDTELLING. En bryter må slås
// av igjen, og den som glemmer det finner en tom telefon; en time som løper ut
// av seg selv trenger verken advarsel eller opprydding. Derfor er det heller
// ingen «på»-tekst og ingen knapp her: sliderens tall og den gule ringen rundt
// hamburgeren sier alt som skal sies.
const holdVaken = useHoldVaken()
// Sliderens visningsverdi: nedtellingen, ikke det som ble valgt. Drar man til 30
// og lar den gå i ti minutter, skal håndtaket stå på 20 — ellers lyver den om
// hvor mye tid som er igjen.
const vakenMin = computed(() => (holdVaken.aktiv.value ? holdVaken.igjenMinutter.value : 0))
const vakenTekst = computed(() => (holdVaken.aktiv.value
  ? `${holdVaken.igjenMinutter.value} minutter igjen`
  : 'Av'))

const route = useRoute()

// ── «Mine kart» ──────────────────────────────────────────────────────────────
// Antall lagrede kart hentes ved hver åpning — menyen er den ene flaten der
// tallet skal stemme, og lesingen går mot det lette meta-storet.
const maps = ref([])
async function loadCounts() {
  try { maps.value = (await listMaps()).filter((m) => !m.isAuto) } catch { maps.value = [] }
}
watch(menuOpen, (open) => { if (open) { void loadCounts(); varmKartNett() } }, { immediate: true })
const mineKartMeta = computed(() => mapsSummary(maps.value))

// ── «Nytt turkart» ───────────────────────────────────────────────────────────
// MENYENS ENE HANDLINGSKNAPP, ØVERST (v9.0.2). Den var tredje rad, formet som
// «Mine kart» og «Mine ruter» over seg; med Ruteplanleggeren ute er den det
// eneste i menyen som LAGER noe, og den eneste fylte grønne flata. Underteksten
// sier hva man får før man trykker — bredden er brukerens egen standard
// (`mapSizeKm`, default 8 km), ikke en konstant.
//
// POSISJONEN HENTES HER, BYGGINGEN SKJER I «Mine kart». En avvist tillatelse
// skal sies der knappen står — derfor `getCurrentPosition` i denne fila — men
// fremdrifts-chipen, avbryt-knappen og navigasjonen til det ferdige kartet bor
// alt i MapLibrary, og en andre kopi av den flyten her ville vært to steder å
// holde i takt. Vi åpner altså «Mine kart»-modalen med koordinatene i
// `byggFra`, og den gjør nøyaktig det dens egen pin-knapp gjør.
const { mapSizeKm } = useMapSizePreference()
const nyttKartBredde = computed(() => mapSizeKm.value ?? DEFAULT_MAP_WIDTH_KM)
const nyttKartMeta = computed(() =>
  `Krever GPS · bygger ${nyttKartBredde.value} × ${nyttKartBredde.value} km med en gang`)

const gpsLeter = ref(false)
const gpsFeil = ref('')          // '' = ingen boks. X-en setter den tilbake hit.
const byggFraPos = ref(null)     // { lat, lon } eller en bestilling — sendes inn i MapLibrary

function nyttTurkart({ apneVedFeil = false } = {}) {
  if (gpsLeter.value) return
  gpsFeil.value = ''
  // Feilboksen bor i menyen. Utløses det utenfra (varsel på kartet) står menyen
  // lukket, og en feil ingen ser er en knapp som ikke gjør noe.
  const feil = (tekst) => { gpsFeil.value = tekst; if (apneVedFeil) menuOpen.value = true }
  if (!('geolocation' in navigator)) { feil(GPS_IKKE_STOTTET); return }
  gpsLeter.value = true
  navigator.geolocation.getCurrentPosition((pos) => {
    gpsLeter.value = false
    byggFraPos.value = { lat: pos.coords.latitude, lon: pos.coords.longitude }
    // openSheet lukker menyen. Rekkefølgen spiller ingen rolle for byggingen —
    // MapLibrary leser propen med `immediate` når den monteres.
    openSheet('kart')
  }, (err) => {
    gpsLeter.value = false
    // Etiketten alene: samme boks som «Mine kart» og utsnitts-velgeren (se
    // GpsFeilVarsel). Menyen er en smal skuff, og tre linjer om låsikonet i
    // adressefeltet dyttet alt under seg ut av syne.
    feil(gpsFeilTekst(err.code))
  }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 })
}

// ── HJELP-BLOKKA ER BORTE (v7.8.13) ─────────────────────────────────────────
// Den bar to rader under ledeteksten «Hjelp i lende»: Tegnforklaring og Spør
// Lende. Begge svarer på noe man har foran seg PÅ KARTET, og hovedmenyen er det
// ene stedet i appen der kartet ikke er synlig. Tegnforklaringen er nå snarveien
// «Hjelp» over kartet (se lib/snarveier.js), og chatten nås fra Lende-knappen
// nede til høyre — der den alt har bodd siden v7.2.0. Med begge radene ute har
// ledeteksten ingenting å lede, så den er slettet med dem.

// ── Utseende ─────────────────────────────────────────────────────────────────
const THEMES = [
  { value: 'lyst', label: 'Lys',
    d: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 2.5v2m0 15v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2.5 12h2m15 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' },
  { value: 'mørkt', label: 'Mørk', d: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z' },
  { value: 'auto', label: 'Auto', d: 'M13 3 5 14h6l-1 7 8-11h-6l1-7Z' },
]
// TEKSTSTØRRELSEN ER ET SPENN, IKKE FIRE KNAPPER (v7.8.4). Fire samtidige valg
// var riktig så lenge skalaen HADDE fire lovlige verdier; nå er den fri mellom
// 100 og 200 %, og en knapperad kan ikke uttrykke 137. Prosenten står over
// sporet og ikke ved siden av, samme grep som «Hold skjermen våken» (v6.6.5):
// menyens egen rot-font vokser MED valget, så en etikett ved siden av ville
// spist mer av slideren jo større man dro den.
//
// A-KNAPPEN I ARKENE BEHOLDER SINE FIRE HAKK, og det er ikke en inkonsekvens:
// der er plassen ett trykk, og hakkene er stasjonene «litt større, takk»
// stopper på. Den viser den satte prosenten nøyaktig — se TekstStorrelseKnapp.
const TEXT_MIN_PST = Math.round(UI_TEXT_MIN * 100)
const TEXT_MAKS_PST = Math.round(UI_TEXT_MAKS * 100)
const tekstProsent = computed(() => Math.round(uiTextScale.value * 100))

// SKALAEN SETTES VED SLIPP, IKKE UNDER DRAGET (v7.8.7).
// `input` fyrer per piksel, og hver verdi skrev rot-fonten på nytt — så hele
// menyen (og appen bak den) reflowet mens fingeren sto på håndtaket: sporet
// flyttet seg under tommelen, og man siktet på et mål som beveget seg. `change`
// fyrer ved SLIPP på berøring og mus, og med én gang på piltastene — altså
// nøyaktig når valget er tatt, i begge betjeningsformene.
//
// TALLET FØLGER LIKEVEL FINGEREN. Det er hele tilbakemeldingen man har mens man
// drar, og det koster ingen reflow utenfor sin egen boks: plassen over sporet er
// reservert for den STØRSTE prosenten (se .am-size-verdi-plass), så verken
// slideren eller menyen under den rikker seg.
const draProsent = ref(null)
const visProsent = computed(() => draProsent.value ?? tekstProsent.value)
function tekstDra(e) { draProsent.value = e.target.valueAsNumber }
function tekstSlipp(e) {
  draProsent.value = null
  setTextScale(e.target.valueAsNumber / 100)
}

// Menyens egen rot-font: alt innhold er i em, så et valg skalerer hele skuffen
// umiddelbart — brukeren ser resultatet der og da.
const rootFontSize = computed(() => `${16 * uiTextScale.value}px`)

// ── «Installer som app» ──────────────────────────────────────────────────────
// Vises kun når appen IKKE alt kjører installert (standalone) og nettleseren
// støtter install (Chrome/Edge/Samsung via beforeinstallprompt → canInstall,
// eller iOS der install er manuell).
const { canInstall, isIOS, isStandalone, promptInstall } = usePwaInstall()
const showInstall = computed(() => !isStandalone.value && (canInstall.value || isIOS.value))
async function onInstall() {
  if (isIOS.value) {
    close()
    alert('Slik installerer du Lende på iPhone/iPad:\n\n1. Trykk Del-ikonet nederst i Safari.\n2. Velg «Legg til på Hjem-skjerm».')
    return
  }
  if (!canInstall.value) return
  try { await promptInstall() } catch { /* avvist/utilgjengelig */ } finally { close() }
}

// ── Menyens «sider» som modaler ──────────────────────────────────────────────
// Var egne ruter (/om, /tegnforklaring): menyen lukket seg, og veien tilbake
// gikk via nettleserens tilbake-knapp — med en vestigial header og hamburger
// øverst til venstre. Nå er de modaler. Rutene består for deep-lenker (se
// AboutView/LegendView).
//
// v4.8.3: modalen lå oppå den ÅPNE menyen, så du satt igjen med to lag og to
// lukke-kryss samtidig (menyens hamburger-X øverst til venstre og modalens X
// øverst til høyre) — uklart hvilket som gjorde hva. Nå lukker menyen seg når
// en modal åpnes: ett lag, ett kryss. Gjelder alle menyens modaler, ikke bare
// «Mine kart» — ellers ville halvparten oppført seg på den ene måten.
const sheet = ref(null)   // 'kart' | 'nytt' | 'om' | null

// «Nytt kart»-skjemaet har to innganger — menyens «Nytt turkart» og ruta /nytt.
// v6.5.45: den tredje er borte. Søkefeltets grønne pin bygger nå kartet der den
// står, så flagget som ba dette skjemaet hente posisjonen hadde ingen avsender
// igjen.
// Et ønske utenfra (kart-visningen uten kart) åpner samme modal som menyen
// selv gjør — og kvitteres ut, så to trykk på samme lenke virker begge ganger.
watch(onsketSheet, (navn) => {
  if (!navn) return
  openSheet(navn)
  onsketSheet.value = null
})

watch(onsketNyttTurkart, (v) => {
  if (!v) return
  onsketNyttTurkart.value = false
  nyttTurkart({ apneVedFeil: true })
})

// Et ferdig bestilt kart (innsjølista i Om appen): rett til «Mine kart», som
// bygger det. Ingen GPS — stedet følger med bestillingen.
watch(onsketKartBygg, (b) => {
  if (!b) return
  onsketKartBygg.value = null
  byggFraPos.value = b
  openSheet('kart')
})

function openSheet(name) {
  sheet.value = name
  close()
}


// Lukk ved rute-endring (f.eks. maskinvare-tilbake) og på Escape. Modalen kan
// nå stå åpen uten menyen, så den må ryddes her også.
// Merk hva denne watchen IKKE dekker: en push til ruta man allerede står i.
// `MapLibrary` melder derfor navigasjonen sin selv (`@navigert`). Watchen er
// nettet under den — den fanger tilbake-knappen og navigasjon utenfra.
watch(() => route.fullPath, () => {
  sheet.value = null
  if (menuOpen.value) close()
})

// POSISJONEN ER EN ENGANGS-NYTTELAST. Lukkes «Mine kart» på hvilken som helst
// måte — X, Escape, tilbake-knappen eller `@navigert` fra et ferdig kart — skal
// fixen være borte. Uten dette ville neste trykk på «Mine kart» montert
// MapLibrary på nytt med den gamle posisjonen i propen og bygget kartet én gang
// til, på et sted brukeren forlot for en time siden.
watch(sheet, (v) => { if (!v) byggFraPos.value = null })

// Escape lukker ØVERSTE lag først. Håndteres her, ikke i AboutModal: to
// uavhengige lyttere ville lukket både modalen og menyen på samme tastetrykk.
function onKey(e) {
  if (e.key !== 'Escape') return
  if (sheet.value) sheet.value = null
  else if (menuOpen.value) close()
}
// Skuffa er en dialog: Tab skal holde seg i den mens den er åpen, og fokus
// skal tilbake til hamburgeren når den lukkes. Uten fella tabber man rett ut i
// forsiden bak, som fortsatt ligger der og er fullt betjenbar.
const menuRef = ref(null)
useFokusFelle(menuRef, () => menuOpen.value, {
  ogsaa: () => [...document.querySelectorAll('[data-hovedmeny-knapp]')],
})

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="menu-fade">
    <div v-if="menuOpen" class="fixed inset-0 z-[200] bg-black/50" @click="close" />
  </Transition>

  <Transition name="menu-slide">
    <aside v-if="menuOpen" ref="menuRef" class="app-menu" :style="{ fontSize: rootFontSize }"
           role="dialog" aria-modal="true" aria-label="Hovedmeny">
      <div class="am-head">
        <!-- Ingen egen X: hamburger-knappen som åpnet menyen ER lukkekontrollen.
             Den bor permanent i <body> med z-[205] (se AppMenuButton), altså oppå
             skuffen, og animerer streker→kryss uten å flytte seg. Plassholderen
             her holder tittelen klar av knappen. -->
        <span class="am-trigger-slot" aria-hidden="true" />
        <div class="am-title">Lende</div>
      </div>

      <div class="am-scroll">
        <div class="am-primary">
          <!-- Den vanlige veien til et nytt kart og menyens ene fylte flate:
               søk, størrelse, format og forhåndsvisning før «Lag turkart». -->
          <button type="button" class="am-cta am-nytt" @click="openSheet('nytt')">
            <span class="am-cta-icon">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                   stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" />
              </svg>
            </span>
            <span class="am-cta-tekst">
              <span class="am-cta-tittel">Nytt turkart</span>
              <span class="am-cta-meta">Søk opp et sted, velg størrelse og format</span>
            </span>
            <svg class="am-cta-pluss" viewBox="0 0 24 24" width="22" height="22" fill="none"
                 stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>

          <!-- Snarveien forbi skjemaet: GPS-fix og et kart i standardstørrelsen.
               Omriss og ikke fyll, så den leses som nummer to ved siden av
               knappen over. -->
          <button type="button" class="am-cta am-snarvei" :aria-busy="gpsLeter" @click="nyttTurkart()">
            <span class="am-cta-icon">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                   stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="6.5" />
                <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
                <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
              </svg>
            </span>
            <span class="am-cta-tekst">
              <span class="am-cta-tittel">Kart der du står
                <span class="am-snarvei-merke">Snarvei</span></span>
              <!-- `is-svar` er ikke pynt: i liggende skjules meta-linjene for
                   å spare høyde, men «Finner posisjonen din …» er SVARET på
                   trykket man nettopp gjorde. -->
              <span class="am-cta-meta" :class="{ 'is-svar': gpsLeter }">{{
                gpsLeter ? 'Finner posisjonen din …' : nyttKartMeta }}</span>
            </span>
            <span v-if="gpsLeter" class="am-cta-spinner" aria-hidden="true"></span>
          </button>

          <!-- Varselet står RETT UNDER knappen det gjelder, ikke øverst i
               menyen: en avvist tillatelse er svaret på det trykket, og et svar
               et annet sted enn spørsmålet leses ikke. X-en er den eneste veien
               ut — boksen skal ikke forsvinne av seg selv, for da rekker man
               ikke å lese hvorfor knappen ikke gjorde noe. -->
          <GpsFeilVarsel v-if="gpsFeil" :tekst="gpsFeil" @lukk="gpsFeil = ''" />

          <button type="button" class="am-row am-kart" @click="openSheet('kart')">
            <span class="am-row-icon">
              <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor"
                   stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 8.5 12 4.5l8 4-8 4-8-4Zm0 5 8 4 8-4m-16 0" />
              </svg>
            </span>
            <span class="am-row-main">
              <span class="am-row-title">Mine kart</span>
              <span class="am-row-meta">{{ mineKartMeta }}</span>
            </span>
            <svg class="am-row-pil" viewBox="0 0 24 24" width="18" height="18" fill="none"
                 stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round" aria-hidden="true">
              <path d="m9.5 6 6 6-6 6" />
            </svg>
          </button>
        </div>

        <!-- «INSTALLER SOM APP» ER MENYENS ENESTE GULE RAD (v7.8.29). Gult er
             appens egen aksent (hamburger-ringen, våken-sporet) og finnes ingen
             andre steder i menyen, så raden kan ikke forveksles med den grønne
             som lager noe. Den står UNDER «Nytt turkart» og «Mine kart»
             (v9.0.2): to fylte flater rett over hverandre konkurrerer om det
             samme blikket. Vises bare når appen ikke alt kjører installert. -->
        <button v-if="showInstall" type="button" class="am-install" @click="onInstall">
          <span class="am-install-icon">
            <!-- Telefon med pluss: «legg den på hjemskjermen». Nedlastings-
                 pilen den hadde er handlingen en NETTLESER gjør, og det er
                 ikke det som skjer her. -->
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                 stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
              <rect x="5" y="2.5" width="14" height="19" rx="2.6" />
              <path d="M12 8.5v6M9 11.5h6" />
            </svg>
          </span>
          <span class="am-install-tekst">
            <span class="am-install-tittel">Installer som app</span>
            <span class="am-install-meta">Fritt lende på tur!</span>
          </span>
        </button>

        <!-- Appens utseende. LEDETEKSTEN «Visning» ER BORTE (v7.8.13): med
             hjelp-blokka over slettet er dette den første blokka i menyen, og
             tre tema-knapper med sol, måne og lyn sier hva de er uten en
             overskrift som gjentar det. Tekst-slideren har fått sin egen blokk
             under, med ledetekst — den er ikke selvforklarende på samme måte. -->
        <div class="am-block am-block-wide">
          <div class="am-seg" role="group" aria-label="Utseende">
            <button v-for="t in THEMES" :key="t.value" type="button"
                    class="am-seg-btn am-seg-col" :class="{ 'is-on': theme === t.value }"
                    :aria-pressed="theme === t.value" @click="setTheme(t.value)">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
                   stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path :d="t.d" />
              </svg>{{ t.label }}
            </button>
          </div>
          <!-- «TURKART I MØRKT TEMA» ER BORTE HERFRA (v7.8.6). Den sto under
               de tre tema-knappene, som gjelder APPENS chrome, og gjaldt selv
               KARTFLATA — to nivåer i samme blokk, og det ene av dem var det
               eneste valget i menyen som ikke handlet om appen. Vekselen bor nå
               som snarveien «Natt»/«Dag» over kartet, altså på flata den
               endrer. Stemning-fana er siden borte (v7.8.12) — både kartstilene
               og stemningene velges i Innstillinger → Stil. -->
        </div>

        <!-- TEKST I LENDE (v7.8.13). Etiketten var en `am-size-label` INNE i
             Visning-blokka — altså en tredje slags overskrift ved siden av
             ledetekstene, på en innstilling som er like selvstendig som «Hold
             skjermen våken». Den er nå en ledetekst i sin egen blokk, med samme
             form som den: versaler, samme farge, samme avstand. Navnet sier
             dessuten HVOR den gjelder — appens egen tekst, ikke kartets. -->
        <div class="am-block am-block-wide">
          <div class="am-eyebrow">Tekst i Lende</div>
          <!-- Tallet står OVER sporet (se kommentaren ved TEXT_MIN_PST), og
               rendres i sin EGEN størrelse: valget er lesbart som seg selv,
               slik de fire knappene var. -->
          <div class="am-size-row">
            <div class="am-size-slider">
              <div class="am-size-verdi-plass">
                <div class="am-size-verdi" role="status" aria-live="polite"
                     :style="{ fontSize: `${0.7 + (visProsent - TEXT_MIN_PST) / 125}em` }">
                  {{ visProsent }} %
                </div>
              </div>
              <input type="range" class="am-size-range"
                     :min="TEXT_MIN_PST" :max="TEXT_MAKS_PST" step="1"
                     :value="visProsent"
                     aria-label="Tekststørrelse i grensesnittet, prosent"
                     :aria-valuetext="`${visProsent} prosent`"
                     @input="tekstDra" @change="tekstSlipp" />
            </div>
          </div>
        </div>

        <!-- Hold skjermen våken: én slider, ingen knapp. Egen blokk og ikke en
             rad i «Visning» — det er en FUNKSJON som gjør noe med telefonen, ikke
             en innstilling for hvordan appen ser ut. -->
        <div v-if="holdVaken.stottes.value" class="am-block am-block-wide">
          <div class="am-eyebrow">Hold skjermen våken</div>
          <!-- Teksten står OVER slideren, ikke ved siden av (v6.6.5). Ved 200 %
               tekst tok «39 minutter igjen» to tredjedeler av bredden, og
               slideren satt igjen med en stump man ikke kan sikte i. Over
               betyr også at sporet er like bredt i begge tilstander — det
               flytter seg ikke når «Av» blir til et tall. -->
          <div class="am-wake">
            <div class="am-wake-meta" :class="{ 'is-on': holdVaken.aktiv.value }"
                 role="status" aria-live="polite">{{ vakenTekst }}</div>
            <input type="range" class="am-wake-range"
                   min="0" :max="MAKS_MINUTTER" step="1" :value="vakenMin"
                   aria-label="Hold skjermen våken, minutter"
                   :aria-valuetext="vakenTekst"
                   @input="holdVaken.settMinutter($event.target.valueAsNumber)" />
          </div>
        </div>

        <!-- Dempet bunn under skillelinja. -->
        <div class="am-foot">
          <button type="button" class="am-line am-line-dim" @click="openSheet('om')">
            <span class="am-line-icon">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
                   stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11.5v5m0-8h.01" />
              </svg>
            </span>Om appen
          </button>
          <VersjonSjekk class="am-version" />
          <p v-if="osmSistOppdatert" class="am-version am-osm">Kartdata (OSM) fra {{ osmSistOppdatert }}</p>
        </div>
      </div>
    </aside>
  </Transition>

  <!-- Menyens «sider» ligger OPPÅ menyen (eget lag over z-201), så ESC eller X
       tar deg tilbake til menyen slik du forlot den. -->
  <AppModal :open="sheet === 'kart'" title="Mine kart" @close="sheet = null">
    <div class="px-4 py-4">
      <MapLibrary :show-install="false" :bygg-fra="byggFraPos"
                  @navigert="sheet = null" />
    </div>
  </AppModal>
  <AppModal :open="sheet === 'nytt'" title="Nytt turkart" @close="sheet = null">
    <MapPickerContent />
  </AppModal>
  <AppModal :open="sheet === 'om'" title="Om Lende" @close="sheet = null">
    <div class="px-4 py-5"><AboutContent /></div>
  </AppModal>
</template>

<style scoped>
/* Menyens egen palett fra design-handoffen — varmere enn appens øvrige chrome,
   og bevisst det: skuffen er en egen flate, og det olivenaktige mørket ligger
   nærmere kartets kremtoner. Aksenten brukes KUN til aktivt segment,
   primær-ikoner og «+»-knappene. */
.app-menu {
  --am-bg: #151714;
  --am-surface: #22251f;
  --am-card: #1d201a;
  --am-ring: rgba(255, 255, 255, 0.07);
  --am-text: #eceade;
  --am-dim: #8d9182;
  --am-line: #2c3026;
  --am-accent: #ffd84a;
  --am-on-accent: #1f1a05;
  --am-accent-tekst: #ffd84a;

  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 201;
  width: 88%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  background: var(--am-bg);
  color: var(--am-text);
  box-shadow: 0 0 40px rgba(0, 0, 0, 0.45);
  padding-top: env(safe-area-inset-top, 0px);
}
:root[data-theme="light"] .app-menu {
  --am-bg: #f6f4ea;
  --am-surface: #e6e3d5;
  --am-card: #fffdf5;
  --am-ring: rgba(0, 0, 0, 0.08);
  --am-text: #1a1d16;
  /* #6d7164 til v7.9.9. Den målte 4,54:1 mot papirtonen og 3,89:1 mot
     `--am-surface`, altså UNDER AA på den ene — en gammel marginal som ble
     synlig da systemaksenten fikk tone flatene: enhver kulør koster de siste
     0,04 mot papiret. Den er nå senket ett hakk i OKLCH (samme kulør og
     metning, L 0,541 → 0,500), og klarer AA mot alle tre menyflatene i alle
     360 kulører. Sveipen står i systemAksent.test.js. */
  --am-dim: #616558;
  --am-line: #dcd8c8;
  /* Gult på papir er 1,3:1; som TEKST og ikon brukes en mørk gulbrun. */
  --am-accent-tekst: #6b4e00;
}

/* SYSTEMETS AKSENTFARGE TONER OGSÅ MENYEN (v7.9.9). Den er den største flata i
   appen, og `--am-bg` er dessuten nøyaktig samme tone som lyst `--color-modal`
   (modalene matcher menyens papir) — sto menyen utonet, ville en blå Lende hatt
   én blå halvdel og én grå, med to toner som skal være like side om side.

   Samme modell som flate-tokenene i style.css: hver flate beholder sin EGEN
   lyshet og får aksentens kulør med et klemt metningstak. Tallene, hvorfor de
   er som de er og kontrast-sveipen står i lib/systemAksent.js (`AKSENT_MENY`),
   som testen måler denne blokka mot. Bare FLATENE tones — `--am-text`,
   `--am-dim` og den gule `--am-accent` står, av samme grunn som
   `--color-ink-*`: det er det som gjør kontrasten målbar, og gult betyr «gjør
   noe» uansett hvilken farge systemet har. */
@supports (color: oklch(from AccentColor 0.5 min(c, 0.02) h)) {
  .app-menu {
    --am-bg: oklch(from AccentColor 0.2012 min(c, 0.028) h);
    --am-surface: oklch(from AccentColor 0.2592 min(c, 0.028) h);
    --am-card: oklch(from AccentColor 0.2382 min(c, 0.028) h);
    --am-line: oklch(from AccentColor 0.3018 min(c, 0.028) h);
  }
  :root[data-theme="light"] .app-menu {
    --am-bg: oklch(from AccentColor 0.966 min(c, 0.015) h);
    --am-surface: oklch(from AccentColor 0.9144 min(c, 0.022) h);
    --am-card: oklch(from AccentColor 0.9934 min(c, 0.003) h);
    --am-line: oklch(from AccentColor 0.881 min(c, 0.022) h);
  }
}

.app-menu button { font: inherit; border: 0; cursor: pointer; }

/* ── Header ── */
.am-head {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 18px 14px;
  flex: 0 0 auto;
}
/* PLASSHOLDEREN MÅ SKALERE MED KNAPPEN DEN HOLDER PLASS TIL (v7.8.31).
   Hamburgeren/X-en er `w-10 h-10` med `zoom: tekstskala`, altså 40 px ganger
   skalaen — 80 px ved 200 % — mens denne sto på faste 44 px. Differansen er
   hele kollisjonen: ved 150 % og oppover la den runde knappen seg oppå «Så i
   lende». Menyen setter selv `font-size: 16 px × skala` på rota si, så 2.75em
   ER 44 px ved 100 % og følger knappen resten av veien. */
.am-trigger-slot { width: 2.75em; height: 2.75em; flex: 0 0 auto; }
.am-title {
  font-size: 1.25em;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
  /* Tittelen skal vike for plassholderen, ikke dytte den ut av boksen. */
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ── Segmentbryter (tema) ──
   Modus-segmentet er borte fra v6.5.35; `.am-seg-modes`, `.am-seg-row` og
   `.am-seg-label` gikk med det. Igjen står tema-bryteren, som er den ENESTE
   segmentkontrollen i menyen nå — og det er poenget: et segment skal bety «to
   tilstander av det samme», ikke «to halvdeler av appen». */
.am-seg {
  display: flex;
  gap: 6px;
  padding: 4px;
  background: var(--am-surface);
  border-radius: 14px;
  flex: 0 0 auto;
}
.am-seg-btn {
  /* Like brede segmenter (flex-basis 0), men min-width 0 så teksten faktisk kan
     krympe: ved 150 % tekststørrelse kan en etikett bli bredere enn sin del av
     skuffen, og uten dette brøt den ut av kontrolleren. */
  flex: 1 1 0;
  min-width: 0;
  border-radius: 11px;
  background: transparent;
  color: var(--am-dim);
  font-weight: 600;
  display: flex;
  align-items: center;
  transition: background 0.18s, color 0.18s;
}
.am-seg-btn.is-on { background: var(--am-accent); color: var(--am-on-accent); }
.am-seg-col {
  flex-direction: column;
  padding: 11px 4px;
  font-size: 0.85em;
  gap: 4px;
}

/* ── Rullefelt ── */
.am-scroll {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 0 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding-bottom: calc(max(env(safe-area-inset-bottom, 0px), 18px) + 32px);
}

/* ── «Nytt turkart», GPS-snarveien og «Mine kart» ──
   «Nytt turkart» er menyens eneste fylte flate. Teksten er hardkodet
   `--am-on-accent` og ikke `--am-text`: aksenten er lys i begge temaer. */
.am-primary { display: flex; flex-direction: column; gap: 10px; }
.am-cta {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 17px 16px;
  border-radius: 16px;
  background: var(--am-accent);
  color: var(--am-on-accent);
  text-align: left;
}
/* Trykket må SES: knappen synker, mørkner og får en innfelt skygge. Ved slipp
   glir den tilbake, så også et kort trykk gir et synlig blink. */
.am-cta {
  transition: transform 160ms ease, filter 160ms ease, box-shadow 160ms ease;
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.18);
}
.am-cta:active {
  transform: scale(0.96) translateY(1px);
  filter: brightness(0.82) saturate(1.1);
  box-shadow: inset 0 3px 8px rgba(0, 0, 0, 0.35);
  transition-duration: 40ms;
}
.am-cta:focus-visible { outline: 3px solid var(--am-text); outline-offset: 3px; }
/* Leter: flata holdes nede og et lysbånd går over den — tydelig «jobber»
   uten å dimme teksten, som `opacity` gjorde. */
.am-cta[aria-busy="true"] {
  filter: brightness(0.9);
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.25);
  background-image: linear-gradient(100deg, transparent 30%, rgba(255, 255, 255, 0.35) 50%, transparent 70%);
  background-size: 250% 100%;
  animation: am-cta-leter 1.3s linear infinite;
}
.am-cta[aria-busy="true"] .am-cta-icon { animation: am-cta-puls 1s ease-in-out infinite; }
@keyframes am-cta-leter { from { background-position: 150% 0; } to { background-position: -100% 0; } }
@keyframes am-cta-puls { 50% { transform: scale(1.18); } }
.am-cta-spinner {
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  margin: 1px;
  border-radius: 50%;
  border: 2.4px solid currentColor;
  border-right-color: transparent;
  animation: am-cta-snurr 0.8s linear infinite;
}
@keyframes am-cta-snurr { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .am-cta, .am-cta:active { transition: none; transform: none; }
  .am-cta[aria-busy="true"], .am-cta[aria-busy="true"] .am-cta-icon { animation: none; }
  .am-cta-spinner { animation-duration: 2.4s; }
}
.am-cta-icon { display: grid; place-items: center; flex: 0 0 auto; }
.am-cta-tekst { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.am-cta-tittel { font-size: 1.12em; font-weight: 700; letter-spacing: -0.005em; }
.am-cta-meta { font-size: 0.78em; opacity: 0.82; }
.am-cta-pluss { flex: 0 0 auto; }
.am-snarvei {
  padding: 13px 16px;
  background: transparent;
  color: var(--am-text);
  border: 1.5px solid color-mix(in srgb, var(--am-accent-tekst) 55%, transparent);
  box-shadow: none;
}
.am-snarvei .am-cta-icon { color: var(--am-accent-tekst); }
.am-snarvei .am-cta-tittel { font-size: 1.02em; font-weight: 600; }
.am-snarvei .am-cta-meta { opacity: 1; color: var(--am-dim); }
.am-snarvei-merke {
  margin-left: 6px;
  padding: 1px 7px;
  border-radius: 999px;
  border: 1px solid currentColor;
  color: var(--am-accent-tekst);
  font-size: 0.66em;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  vertical-align: 0.12em;
  white-space: nowrap;
}

.am-row {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 16px;
  border-radius: 16px;
  background: var(--am-card);
  box-shadow: inset 0 0 0 1px var(--am-ring);
  color: inherit;
  text-align: left;
}
.am-row:active { opacity: 0.7; }
.am-row-icon {
  width: 26px;
  display: grid;
  place-items: center;
  color: var(--am-accent-tekst);
  flex: 0 0 auto;
}
.am-row-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.am-row-title { font-size: 1.05em; font-weight: 600; }
.am-row-meta { font-size: 0.78em; color: var(--am-dim); }
.am-row-pil { flex: 0 0 auto; color: var(--am-dim); }
/* LIGGENDE: META-LINJENE ER BORTE (v7.8.31). Menyen har alle valgene sine i
   behold — det var bestillingen — men «11 lagrede · sist Galdhøpiggen, Lom i
   dag» er tre linjer ved 200 % tekst, og på en 411 px høy skjerm er det tre
   linjer som dytter en knapp ut av rullefeltet. Tittelen sier hva raden gjør;
   meta-linja sier hvor mye som ligger der, og det tallet står uansett inne i
   arket raden åpner. */
:root[data-liggende] .am-row-meta,
:root[data-liggende] .am-cta-meta:not(.is-svar) { display: none; }

/* ── «Installer som app» ──
   Menyens eneste gule flate. #ffd84a er appens egen aksent (hamburger-ringen,
   våken-sporet), og den er lys i BEGGE temaer — derfor er teksten hardkodet
   mørk her og ikke `var(--am-text)`, som ville blitt hvit-på-gult i mørkt tema.
   Lufta opp til «Mine kart» er rullefeltets BLOKK-gap (22 px). Ingen egen marg
   her — to kilder til samme avstand kommer i utakt første gang noen rører den
   ene. */
.am-install {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 15px 16px;
  border-radius: 16px;
  background: #ffd84a;
  color: #1a1d16;
  text-align: left;
}
.am-install:active { transform: scale(0.985); }
.am-install-icon { display: grid; place-items: center; flex: 0 0 auto; }
.am-install-tekst { display: flex; flex-direction: column; min-width: 0; }
.am-install-tittel { font-size: 1.05em; font-weight: 600; }
.am-install-meta { font-size: 0.78em; color: rgba(26, 29, 22, 0.72); }

/* ── Nivå 2: kontekst-rader ── */
.am-block { display: flex; flex-direction: column; gap: 4px; }
.am-block-wide { gap: 12px; }
.am-eyebrow {
  font-size: 0.72em;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--am-dim);
  padding: 0 4px 6px;
}
.am-block-wide .am-eyebrow { padding-bottom: 0; }
.am-line {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 4px;
  background: transparent;
  color: var(--am-text);
  font-size: 1em;
  text-align: left;
}
.am-line:active { opacity: 0.7; }
.am-line-icon { width: 26px; display: grid; place-items: center; color: var(--am-dim); flex: 0 0 auto; }
.am-line-dim { color: var(--am-dim); font-size: 0.92em; padding: 12px 4px; }

/* ── Tekststørrelse ── */

/* Etiketten står på sin egen linje og knappene fyller bredden under (v6.5.32).
   Med tre valg på 52 px lå raden allerede på grensen i en 360 px skuff — med et
   fjerde ville den rent over, og skuffens egen rot-font vokser dessuten MED
   valget, så etiketten blir bredere jo større valget er. `flex: 1` på knappene
   deler bredden likt uansett hvor mange hakk lista får. */
.am-size-row { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; padding: 2px 4px; }
.am-size-slider { flex: 1 1 100%; display: flex; flex-direction: column; gap: 2px; }
.am-size-range {
  width: 100%;
  height: 28px;
  background: transparent;
  accent-color: var(--am-accent-tekst);
  cursor: pointer;
}
.am-size-range:focus-visible { outline: 2px solid var(--am-accent-tekst); outline-offset: 2px; }
/* Tallet vokser med valget, så prosenten er et eksempel på seg selv.
   `tabular-nums` holder sporet i ro mens man drar — uten den hopper linja
   hver gang sifferbredden endrer seg.

   PLASSEN ER RESERVERT FOR DEN STØRSTE PROSENTEN, og det er det som gjør at
   tallet kan følge fingeren uten at noe flytter seg: høyden står på PLASSEN,
   som har menyens egen rot-font, mens tallet inni bærer den valgte størrelsen.
   En min-height på tallet selv ville vært em av dets EGEN font — altså vokst
   med det, og dyttet slideren nedover under draget. */
.am-size-verdi-plass {
  min-height: 2.2em;
  display: flex;
  align-items: flex-end;
}
.am-size-verdi {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--am-accent-tekst);
  line-height: 1.2;
}

/* ── Dempet bunn ── */
.am-foot {
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-top: 1px solid var(--am-line);
  padding-top: 12px;
}
.am-version { font-size: 0.75em; color: var(--am-dim); padding: 4px 4px 0; }
.am-osm { margin: 0; padding-top: 0; }

.menu-fade-enter-active, .menu-fade-leave-active { transition: opacity 0.25s ease; }
.menu-fade-enter-from, .menu-fade-leave-to { opacity: 0; }

.menu-slide-enter-active, .menu-slide-leave-active { transition: transform 0.28s ease; }
.menu-slide-enter-from, .menu-slide-leave-to { transform: translateX(-100%); }

/* ── Hold skjermen våken ──
   Sporet er gult (samme #ffd84a som ringen rundt hamburgeren og FAB-ens
   hold-ring), så sliderens fylte del og ringen leses som samme funksjon. */
.am-wake { display: flex; flex-direction: column; gap: 4px; }
.am-wake-range {
  width: 100%;
  height: 28px;
  background: transparent;
  accent-color: #ffd84a;
  cursor: pointer;
}
.am-wake-meta {
  font-size: 0.8em;
  font-variant-numeric: tabular-nums;
  color: var(--am-dim);
  white-space: nowrap;
}
.am-wake-meta.is-on { color: #ffd84a; font-weight: 600; }
</style>

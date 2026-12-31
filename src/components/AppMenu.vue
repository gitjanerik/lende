<script setup>
import { varmKartNett } from '../lib/varmNett.js'
import { ref, watch, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useAppMenu } from '../composables/useAppMenu.js'
import { useUiTextScale } from '../composables/useUiTextScale.js'
import { useHoldVaken } from '../composables/useHoldVaken.js'
import { MAKS_MINUTTER } from '../lib/holdVaken.js'
import { usePwaInstall } from '../composables/usePwaInstall.js'
import { listMaps } from '../lib/mapStorage.js'
import { mapsSummary } from '../lib/menuSummary.js'
import { gpsFeilTekst, GPS_IKKE_STOTTET } from '../lib/gpsFeil.js'
import { useMapSizePreference, DEFAULT_MAP_WIDTH_KM } from '../composables/useMapSizePreference.js'
import AppModal from './AppModal.vue'
import MapLibrary from './MapLibrary.vue'
import GpsFeilVarsel from './GpsFeilVarsel.vue'
import { lastSenere } from '../lib/lastSenere.js'
import VersjonSjekk from './VersjonSjekk.vue'
import { useOsmOppdatering } from '../composables/useOsmOppdatering.js'
import { useFokusFelle } from '../composables/useFokusFelle.js'

const AboutContent = lastSenere(() => import('./AboutContent.vue'))
const MapPickerContent = lastSenere(() => import('./MapPickerContent.vue'))
const UtseendeInnhold = lastSenere(() => import('./UtseendeInnhold.vue'))
const PreferanserInnhold = lastSenere(() => import('./PreferanserInnhold.vue'))

const { sistOppdatert: osmSistOppdatert } = useOsmOppdatering()

// Global hovedmeny — slide-in fra venstre. Montert én gang i App.vue og styrt av
// den delte useAppMenu-tilstanden, så meny-knappen i enhver visning åpner denne.
// Lukkes på valg, backdrop-klikk, Escape og rute-endring.
//
// Øverst står «Nytt turkart» som menyens ene handlingsknapp, så «Mine kart»,
// så «Hold skjermen våken». Nederst står «Om», «Utseende» og «Preferanser» på
// én rad: alt som stilles inn, åpnes derfra og ligger ikke i menyen selv.

const { menuOpen, close, onsketSheet, onsketNyttTurkart, onsketKartBygg } = useAppMenu()
const { uiTextScale } = useUiTextScale()

// Hold skjermen våken er en NEDTELLING og ikke en bryter: en bryter må slås av igjen,
// og den som glemmer det finner en tom telefon.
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
// eneste i menyen som LAGER noe, og den eneste fylte flata. Underteksten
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

const BUNNRAD = [
  { ark: 'om', label: 'Om', d: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11.5v5m0-8h.01' },
  { ark: 'utseende', label: 'Utseende',
    d: 'M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.9 0-1.4-1-1.6-1-2.8 0-.9.8-1.6 1.8-1.6H17a4 4 0 0 0 4-4C21 6.3 17 3 12 3ZM7.5 12h.01M9.5 7.8h.01M14.5 7.8h.01' },
  { ark: 'preferanser', label: 'Preferanser',
    d: 'M4 7h9m5 0h2M4 17h2m5 0h9M15.5 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8.5 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z' },
]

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
const sheet = ref(null)   // 'kart' | 'nytt' | 'om' | 'utseende' | 'preferanser' | null

// Et ønske utenfra (kart-visningen uten kart) åpner samme modal som menyen selv gjør,
// og kvitteres ut så to trykk på samme lenke virker begge ganger.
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

        <!-- Hold skjermen våken: én slider, ingen knapp. Den står
             i menyen og ikke under «Utseende» — det er en FUNKSJON som gjør noe med telefonen, ikke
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

        <div class="am-foot">
          <div class="am-bunnrad">
            <button v-for="b in BUNNRAD" :key="b.ark" type="button" class="am-bunn"
                    aria-haspopup="dialog" @click="openSheet(b.ark)">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                   stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path :d="b.d" />
              </svg>{{ b.label }}
            </button>
          </div>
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
  <AppModal :open="sheet === 'utseende'" title="Utseende" @close="sheet = null">
    <UtseendeInnhold />
  </AppModal>
  <AppModal :open="sheet === 'preferanser'" title="Preferanser" body-class="px-4 pb-6" @close="sheet = null">
    <PreferanserInnhold />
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
  --am-accent: var(--color-aksent-600);
  --am-on-accent: var(--color-on-aksent);
  --am-accent-tekst: var(--color-aksent-400);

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
/* Liggende: meta-linjene er tre linjer ved 200 % tekst, og på en 411 px høy skjerm
   dytter de en knapp ut av rullefeltet. */
:root[data-liggende] .am-row-meta,
:root[data-liggende] .am-cta-meta:not(.is-svar) { display: none; }

/* ── «Installer som app» ──
   Fylt med hovedfargen, så teksten er `--am-on-accent` og ikke `--am-text`.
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
  background: var(--am-accent);
  color: var(--am-on-accent);
  text-align: left;
}
.am-install:active { transform: scale(0.985); }
.am-install-icon { display: grid; place-items: center; flex: 0 0 auto; }
.am-install-tekst { display: flex; flex-direction: column; min-width: 0; }
.am-install-tittel { font-size: 1.05em; font-weight: 600; }
.am-install-meta { font-size: 0.78em; }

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

/* ── Bunnrad og versjon ── */
.am-foot {
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-top: 1px solid var(--am-line);
  padding-top: 18px;
}
/* Knappene brekker til ny linje og fyller den når teksten er stor. */
.am-bunnrad { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.am-bunn {
  flex: 1 1 5.6em;
  min-width: 0;
  min-height: 44px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 12px 2px 10px;
  border-radius: 14px;
  background: var(--am-card);
  box-shadow: inset 0 0 0 1px var(--am-ring);
  color: var(--am-text);
}
.app-menu .am-bunn { font-size: 0.82em; font-weight: 600; }
.am-bunn svg { color: var(--am-accent-tekst); }
.am-bunn:active { opacity: 0.7; }
.am-bunn:focus-visible { outline: 3px solid var(--am-text); outline-offset: 2px; }
.am-version { font-size: 0.75em; color: var(--am-dim); padding: 4px 4px 0; }
.am-osm { margin: 0; padding-top: 0; }

.menu-fade-enter-active, .menu-fade-leave-active { transition: opacity 0.25s ease; }
.menu-fade-enter-from, .menu-fade-leave-to { opacity: 0; }

.menu-slide-enter-active, .menu-slide-leave-active { transition: transform 0.28s ease; }
.menu-slide-enter-from, .menu-slide-leave-to { transform: translateX(-100%); }

/* ── Hold skjermen våken ──
   Sporet har hovedfargen (som ringen rundt hamburgeren og FAB-ens
   hold-ring), så sliderens fylte del og ringen leses som samme funksjon. */
.am-wake { display: flex; flex-direction: column; gap: 4px; }
.am-wake-range {
  width: 100%;
  height: 28px;
  background: transparent;
  accent-color: var(--am-accent-tekst);
  cursor: pointer;
}
.am-wake-meta {
  font-size: 0.8em;
  font-variant-numeric: tabular-nums;
  color: var(--am-dim);
  white-space: nowrap;
}
.am-wake-meta.is-on { color: var(--am-accent-tekst); font-weight: 600; }
</style>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { hasAiToken, hentAiModell } from '../lib/lendeAi.js'
import VersjonSjekk from './VersjonSjekk.vue'
import { useOsmOppdatering } from '../composables/useOsmOppdatering.js'
import InnsjoDybdeListe from './InnsjoDybdeListe.vue'
import LandemerkeListe from './LandemerkeListe.vue'
import LaserSerie from './LaserSerie.vue'
import { usePwaInstall } from '../composables/usePwaInstall.js'

const { sistOppdatert: osmSistOppdatert, nesteKjoring: osmNesteKjoring } = useOsmOppdatering()

// Innholdet i «Om Lende» — delt mellom ruten /om (AboutView, som holder
// deep-lenker og offline-kravet i live) og AboutModal, som hovedmenyen åpner
// oppå seg selv. Verten eier ramme, padding og tekst-skalering; her ligger bare
// seksjonene.

// ── Søk ────────────────────────────────────────────────────────────────────
// Seksjonene er lukket fra start (v8.0.13); søket viser bare de som inneholder
// ALLE ordene, åpner dem og markerer treffene. Filtreringen går rett på DOM-en
// og ikke via Vue-tilstand, fordi teksten bor i malen og ikke i data —
// `hidden` og `open` er ikke bundet noe sted, så Vue overskriver dem ikke.
// Markeringen bruker CSS Custom Highlight API: ingen <mark> sprøytes inn i
// teksten, og en nettleser uten API-et får filtreringen uten fargen.
const rot = ref(null)
const sok = ref('')
const antallTreff = ref(null)
const sokAktiv = computed(() => sok.value.trim().length > 0)
const smaa = (t) => t.toLocaleLowerCase('nb')
const DELER = 'div:has(> h4), li'

const harAlle = (el, ord) => {
  const tekst = smaa(el.textContent)
  return ord.every((o) => tekst.includes(o))
}

// Turkart er flere skjermer lang, så en åpnet seksjon viser bare avsnittene med
// treff. Treffer overskriften, eller er ordene spredt på flere avsnitt, vises alt.
function visDeler(seksjon, ord) {
  const alt = !ord.length || harAlle(seksjon.querySelector('summary'), ord)
  const deler = [...seksjon.querySelectorAll(DELER)]
  const treff = new Set(alt ? [] : deler.filter((d) => harAlle(d, ord)))
  const foreldre = new Set([...treff].map((d) => d.parentElement))
  for (const d of deler) d.hidden = foreldre.has(d.parentElement) && !treff.has(d)
}

function filtrer() {
  const ord = smaa(sok.value).split(/\s+/).filter(Boolean)
  let n = 0
  for (const el of rot.value?.querySelectorAll('[data-seksjon]') ?? []) {
    if (!ord.length) { el.hidden = false; el.open = false; visDeler(el, ord); continue }
    const ok = harAlle(el, ord)
    el.hidden = !ok
    el.open = ok
    if (ok) { n++; visDeler(el, ord) }
  }
  antallTreff.value = ord.length ? n : null
  marker(ord)
}

function marker(ord) {
  const hl = globalThis.CSS?.highlights
  if (!hl || typeof Highlight === 'undefined') return
  if (!ord.length || !rot.value) { hl.delete('om-sok'); return }
  const omraader = []
  const gaa = document.createTreeWalker(rot.value, NodeFilter.SHOW_TEXT)
  while (gaa.nextNode()) {
    const node = gaa.currentNode
    if (node.parentElement?.closest('[hidden]')) continue
    const tekst = smaa(node.data)
    for (const o of ord) {
      for (let i = tekst.indexOf(o); i >= 0; i = tekst.indexOf(o, i + o.length)) {
        const r = new Range()
        r.setStart(node, i)
        r.setEnd(node, i + o.length)
        omraader.push(r)
      }
    }
  }
  hl.set('om-sok', new Highlight(...omraader))
}

function tomSok() {
  sok.value = ''
  filtrer()
}

onBeforeUnmount(() => globalThis.CSS?.highlights?.delete('om-sok'))

// ── «Installer som app» ───────────────────────────────────────────────────
// Tilbys rett under innledningen. Knappen vises når nettleseren har fyrt av
// beforeinstallprompt (Chrome/Edge/Android → canInstall) eller på iOS (der
// install er manuell via Del-menyen). Skjules når appen alt kjører installert.
const { canInstall, isIOS, isStandalone, promptInstall } = usePwaInstall()
const showInstallButton = computed(() => !isStandalone.value && (canInstall.value || isIOS.value))

async function onInstallClick() {
  if (isIOS.value) {
    alert('Slik installerer du Lende på iPhone/iPad:\n\n1. Trykk Del-ikonet nederst i Safari.\n2. Velg «Legg til på Hjem-skjerm».')
    return
  }
  if (!canInstall.value) return
  if (!confirm('Installer Lende som webapp?')) return
  try {
    await promptInstall()
  } catch { /* avvist eller utilgjengelig — ingen handling */ }
}

// Ruller selv i stedet for scrollIntoView: innholdet bor både på /om (vinduet
// ruller) og i AboutModal (modal-kroppen ruller), og scrollIntoView ruller også
// forfedre som er overflow-hidden — som MapView-rota modalen kan ligge over.
// Lende-chatten finnes bare for den som har fått en invitasjon, og da skal
// personvernet si hvor meldingene går. Modellen leses fra Workeren, så
// teksten følger med om modellen byttes.
const harChat = hasAiToken()
const chatModell = ref(null)
onMounted(async () => {
  if (!harChat) return
  try { chatModell.value = await hentAiModell() } catch { /* generisk tekst */ }
})

const personvernRef = ref(null)
function tilPersonvern() {
  const maal = personvernRef.value
  if (!maal) return
  if (sokAktiv.value) tomSok()
  maal.open = true
  let flate = maal.parentElement
  while (flate && !(/(auto|scroll)/.test(getComputedStyle(flate).overflowY)
                    && flate.scrollHeight > flate.clientHeight)) {
    flate = flate.parentElement
  }
  const marg = parseFloat(getComputedStyle(maal).scrollMarginTop) || 0
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  const topp = maal.getBoundingClientRect().top - marg
  if (flate) flate.scrollTo({ top: flate.scrollTop + topp - flate.getBoundingClientRect().top, behavior })
  else window.scrollTo({ top: window.scrollY + topp, behavior })
  maal.focus({ preventScroll: true })
}
</script>

<template>
  <div ref="rot" class="space-y-3">
    <!-- Søk: filtrerer og åpner seksjonene. Står først, så den som leter etter
         et stikkord ikke må forbi innledningen. -->
    <div role="search" class="relative">
      <label for="om-sok" class="sr-only">Søk i Om Lende</label>
      <svg viewBox="0 0 24 24" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-4 pointer-events-none"
           fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
           aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="om-sok" :value="sok" type="search" enterkeyhint="search" autocomplete="off"
             placeholder="Søk etter stikkord …" aria-describedby="om-sok-status"
             @input="sok = $event.target.value; filtrer()" @keydown.esc="tomSok"
             class="w-full pl-9 pr-3 py-2.5 rounded-xl bg-ink/5 border border-ink/15 text-[14px] text-ink
                    placeholder:text-ink-4 focus:outline-none focus:border-ink/40" />
    </div>
    <p id="om-sok-status" aria-live="polite" class="text-[12px] text-ink-3 px-1"
       :class="antallTreff === null ? 'sr-only' : ''">
      <template v-if="antallTreff === 0">Ingen treff på «{{ sok.trim() }}».</template>
      <template v-else-if="antallTreff !== null">{{ antallTreff }} {{ antallTreff === 1 ? 'seksjon' : 'seksjoner' }} med treff.</template>
    </p>

    <!-- Innledning: logoen + symbolikk + navnets språklige opphav. Står alltid
         åpen, og viker for treffene mens man søker. -->
    <section v-show="!sokAktiv" class="flex flex-col items-center text-center gap-4 pt-3 pb-5">
      <div class="w-24 h-24 rounded-[22px] overflow-hidden shadow-lg ring-1 ring-ink/10">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="w-full h-full">
          <rect width="512" height="512" fill="#1b1e24"/>
          <defs>
            <path id="om-blob" d="M0,-100 C58,-100 100,-58 97,-4 C94,50 58,99 2,97 C-54,95 -99,52 -97,-2 C-99,-56 -58,-100 0,-100 Z"/>
          </defs>
          <g fill="none" stroke="#ffd84a" stroke-linejoin="round">
            <use href="#om-blob" transform="translate(252,272) scale(1.55)" stroke-width="5.81"/>
            <use href="#om-blob" transform="translate(255,263) scale(1.18)" stroke-width="7.63"/>
            <use href="#om-blob" transform="translate(259,252) scale(0.84)" stroke-width="10.7"/>
            <use href="#om-blob" transform="translate(266,240) scale(0.50)" stroke-width="18"/>
          </g>
          <circle cx="272" cy="231" r="13" fill="#ffd84a"/>
        </svg>
      </div>
      <h2 class="text-2xl font-semibold text-ink">Lende</h2>
      <p class="text-[13px] leading-relaxed text-ink-3">
        Turkart bygget fra
        <strong class="font-semibold text-ink-2">ymse kartdata</strong>.
        Kartene bygges som print-kvalitets vektorkart rett i nettleseren,
        og stifinneren tar deg
        <strong class="font-semibold text-ink-2">ut i lende</strong>
        langs stiene og veiene på kartet.
      </p>
      <a href="#personvern" @click.prevent="tilPersonvern"
         class="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2
                underline underline-offset-4 decoration-ink/30 active:text-ink">
        <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6z"/>
        </svg>
        Personvern
      </a>

      <!-- «Installer som app»: rett under innledningen, vises kun når appen
           ikke alt kjører installert (standalone) og nettleseren tilbyr
           install (Chrome/Edge/Android → canInstall) eller på iOS (manuell
           veiledning). Samme diskrete outline-stil og tekst som forsiden. -->
      <button v-if="showInstallButton"
              @click="onInstallClick"
              class="w-full mt-1 py-3 rounded-xl bg-ink/[0.06] border border-ink/20
                     text-ink text-[14px] font-medium flex items-center justify-center gap-2
                     active:bg-ink/[0.1] active:scale-[0.99] transition">
        <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>
        </svg>
        <span>Installer som app</span>
      </button>
    </section>

    <details class="om-seksjon rounded-2xl bg-ink/5 border border-ink/10" data-seksjon>
      <summary class="om-summary flex items-center justify-between gap-3 p-4 cursor-pointer select-none list-none">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-ink-3">Tips til bruk</h3>
        <svg viewBox="0 0 24 24" class="om-pil w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <ul class="px-4 pb-4 pl-8 space-y-2 list-disc text-[13px] leading-relaxed text-ink-2">
        <li><strong class="text-ink">Ett trykk på kartet</strong> skjuler alle
          knapper, så kartet får hele skjermen. Ett trykk til henter dem tilbake.</li>
        <li><strong class="text-ink">Hold fingeren på kartet</strong> for å velge
          et punkt. Da får du høyde, koordinater og valg som stedsmerke, måling
          og rute derfra.</li>
        <li><strong class="text-ink">Dobbelttrykk</strong> zoomer inn. Med to
          fingre zoomer og roterer du kartet.</li>
        <li><strong class="text-ink">Dra oppover med to fingre</strong>, og
          kartet legger seg på skrå, så du ser lenger framover. Dra nedover med
          to fingre for å få det flatt igjen. Uten gesten bruker du «Skrå» i
          snarvei-raden, eller V på tastaturet. Les mer i «Skrått kart» under Turkart.</li>
        <li><strong class="text-ink">«Vis i 3D»</strong> på det skrå kartet reiser
          terrenget der du står. Et raskt sveip ned med to fingre i 3D gir deg det
          flate kartet tilbake på samme sted.</li>
        <li><strong class="text-ink">Høydeprofilen</strong> åpner du fra
          rute-panelet. Ruta farges etter hvor bratt den er, og drar du fingeren
          langs profilen, viser et merke hvor i kartet du er.</li>
        <li><strong class="text-ink">«Sol i dag»</strong> står i panelet du får
          når du holder på et punkt: når sola når dit, og når den forsvinner bak
          terrenget. Fjellene rundt er med, skog og hus er det ikke.
          <strong class="text-ink">«Sollys»</strong> i 3D viser det samme for
          hele kartet, time for time. Lenken under «Sol i dag» åpner det med en
          knappenål på stedet.</li>
        <li><strong class="text-ink">«Høydelinje»</strong> i samme panel tegner
          en strek gjennom alt som ligger omtrent like høyt som punktet.</li>
        <li><strong class="text-ink">Kompassnåla</strong> viser hvor nord er.
          Et trykk vender kartet mot nord uten å endre zoomen.</li>
        <li><strong class="text-ink">Hold på kompassnåla</strong> for å vende mot
          nord og samtidig zoome ut til hele kartet. Under Preferanser kan
          du bytte om, så trykket zoomer ut og holdet bare roterer.</li>
        <li><strong class="text-ink">Snarveiene i bunnen</strong> er flere
          enn de du ser. Trykk på streken over dem, eller dra oppover, for å vise
          resten, og én gang til for strek og relieff.
          Rekkefølgen bestemmer du selv med «Sorter snarveier».</li>
        <li><strong class="text-ink">Valg</strong> har tre faner: Vis (hva
          kartet viser), Stil (hvordan det ser ut) og Del. Dine egne
          innstillinger ligger under «Preferanser», øverst i Valg og nederst i
          hovedmenyen.</li>
        <li><strong class="text-ink">Tekststørrelsen</strong> stiller du under
          «Utseende» i hovedmenyen, eller med A-knappen øverst i et panel.</li>
        <li><strong class="text-ink">Zoomer du inn i et panel</strong> med to
          fingre, går forstørringen tilbake av seg selv når panelet lukkes.</li>
      </ul>
    </details>

    <!-- Symbolikk: hva ikonet betyr. -->
    <details class="om-seksjon rounded-2xl bg-ink/5 border border-ink/10" data-seksjon>
      <summary class="om-summary flex items-center justify-between gap-3 p-4 cursor-pointer select-none list-none">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-ink-3">Ikonet</h3>
        <svg viewBox="0 0 24 24" class="om-pil w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="px-4 pb-4 space-y-2">
      <p class="text-[13px] leading-relaxed text-ink-2">
        Merket er en <strong class="text-ink">høydekurve</strong> — kartets
        eldste språk. Hver gule ring binder sammen punkter i samme høyde, slik at
        konsentriske ringer tegner en ås eller topp sett rett ovenfra: jo tettere
        ringene ligger, desto brattere er lia. Prikken øverst er selve toppunktet.
        Det samme prinsippet bærer hele turkartet — terrengets form leses ut av
        kurvene, ikke ut av skygge eller bilde.
      </p>
      </div>
    </details>

    <!-- Navnets opphav. -->
    <details class="om-seksjon rounded-2xl bg-ink/5 border border-ink/10" data-seksjon>
      <summary class="om-summary flex items-center justify-between gap-3 p-4 cursor-pointer select-none list-none">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-ink-3">Navnet</h3>
        <svg viewBox="0 0 24 24" class="om-pil w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="px-4 pb-4 space-y-3">
      <p class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Lende</strong>
        betyr terreng eller landstrekning, beslektet med norrønt <em>lendi</em> —
        «land», «jordstykke». Det er selve ordet for det appen handler om: formen
        på bakken du går på.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        Ordet lever videre i det gamle uttrykket «så i lende», som betyr omtrent
        <em>så langt øyet rekker</em> eller <em>vidt omkring</em> — brukt i
        landskapsskildringer, som i «det var skog så i lende». Opprinnelig
        beskrev det noe som strakte seg utover landskapet; etter hvert ble det et
        fast idiom for <em>overalt</em>, <em>så langt man kan se</em>.
      </p>
      <blockquote class="border-l-2 border-aksent-500/70 pl-3 text-[13px] leading-relaxed
                         text-ink-2 italic">
        Det er altså et uttrykk med røtter i norrønt språk, der lende viser til
        terrenget, og hele uttrykket maler et bilde av noe som brer seg utover
        landskapet.
      </blockquote>
      </div>
    </details>

    <!-- Mer enn bare kart: long-press-oppslagene. -->
    <details class="om-seksjon rounded-2xl bg-ink/5 border border-ink/10" data-seksjon>
      <summary class="om-summary flex items-center justify-between gap-3 p-4 cursor-pointer select-none list-none">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-ink-3">Mer enn bare kart</h3>
        <svg viewBox="0 0 24 24" class="om-pil w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="px-4 pb-4 space-y-2">
      <p class="text-[13px] leading-relaxed text-ink-2">
        Hold fingeren på et punkt på kartet, så henter Lende fakta om stedet fra
        åpne kilder: stedsnavn og leksikon-ingress fra
        <strong class="text-ink">Wikipedia</strong>, arter og rødliste-status
        fra <strong class="text-ink">Artsdatabanken</strong>, naturtyper og
        verneområder, vann-data fra <strong class="text-ink">NVE</strong>, og
        værvarsel fra <strong class="text-ink">MET Norway</strong>.
        Kulturminne-markørene (fra <strong class="text-ink">Kulturminnesøk</strong>)
        og fredede minner kan trykkes for detaljer og lenker videre.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        Slår du på kartlaget <strong class="text-ink">Vannmålestasjoner</strong>,
        dukker NVEs hydrologiske stasjoner opp som blå medaljonger med hvite bølger. Trykk på en, så
        henter Lende siste <strong class="text-ink">vannføring, vannstand og
        vanntemperatur</strong> fra NVE, med lenke videre til stasjonens side.
      </p>
      <p class="text-[12px] leading-relaxed text-sky-100/70 border-t border-ink/10 pt-2.5 mt-1">
        <strong class="text-ink">Fungerer offline:</strong> kartene du lager
        lagres på enheten og virker uten dekning. Å bygge et <em>nytt</em> kart
        krever nett — så last ned områdene du skal til mens du har mobildata,
        før du drar dit dekningen tar slutt.
      </p>
      </div>
    </details>

    <!-- Skjermen: rotasjon + tekststørrelse. Begge er tilgjengelighet, og
         begge er ting man ikke finner uten at noen sier det. -->
    <details class="om-seksjon rounded-2xl bg-ink/5 border border-ink/10" data-seksjon>
      <summary class="om-summary flex items-center justify-between gap-3 p-4 cursor-pointer select-none list-none">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-ink-3">Skjermen</h3>
        <svg viewBox="0 0 24 24" class="om-pil w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="px-4 pb-4 space-y-2">
      <p class="text-[13px] leading-relaxed text-ink-2">
        Lende kan brukes både <strong class="text-ink">stående og liggende</strong>,
        også som installert app. Kartarket er kvadratisk som standard — 8 × 8 km,
        og du kan velge alt fra 2 til 16 km i
        hovedmenyen under Preferanser → Nye kart.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Hovedfarge</strong> velger du under
        «Utseende» i hovedmenyen, sammen med lyst og mørkt tema og skriften på
        kartet: sju ferdige farger, eller din egen med pluss. Lende
        justerer den selv når den ellers ville blitt vanskelig å lese.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Tekststørrelse</strong> settes samme sted
        (100–200 %), og fra <strong class="text-ink">A-knappen</strong> i
        toppen av hvert infopanel — den viser hvilken størrelse du står på og går
        ett hakk opp for hvert trykk, med runding tilbake til 100 %.
      </p>
      </div>
    </details>

    <details class="om-seksjon rounded-2xl bg-ink/5 border border-ink/10" data-seksjon>
      <summary class="om-summary flex items-center justify-between gap-3 p-4 cursor-pointer select-none list-none">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-ink-3">To slags nord</h3>
        <svg viewBox="0 0 24 24" class="om-pil w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="px-4 pb-4 space-y-2">
      <p class="text-[13px] leading-relaxed text-ink-2">
        Et Lende-kart er projisert i <strong class="text-ink">UTM 32N</strong>,
        som gir arket én fast målestokk. Prisen er at rutenettets nord ikke er
        helt sann nord. Avviket heter <em>meridiankonvergens</em>: det er null
        langs 9° øst og vokser jo lenger øst, vest og nord du er —
        <strong class="text-ink">Bergen 3,2° mot øst</strong>,
        <strong class="text-ink">Oslo 1,5° mot vest</strong>,
        <strong class="text-ink">Kirkenes 19,9° mot vest</strong>.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Lende roterer avviket bort, så sann nord er
        opp</strong> og kompasset i handa er enig med kartet. Det er en ren
        rotasjon av hele arket; ingen koordinat er rørt. Har du dreid kartet,
        legger et trykk på <strong class="text-ink">kompassnåla</strong> det med
        nord opp igjen.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Lengdene er bakkemeter.</strong> En meter i
        rutenettet er ikke nøyaktig en meter i terrenget — i Vardø er forskjellen
        0,77&nbsp;% — så alt som oppgir en lengde, fra linjalen til GPX-filene,
        regner avviket bort.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Eksport og utskrift</strong> roteres på samme
        måte. Vil du ha det rene UTM-arket, slår du av <em>«Sann nord opp i
        fila»</em> under Valg → Del. Boksen nederst til venstre på kartet sier
        hvilken nord arket har.
      </p>
      </div>
    </details>

    <!-- Innsjødybder (v8.0.20): hva kartet og 3D gjør med NVEs dybdekart, og
         lista som bygger et kart over en av dem. -->
    <details class="om-seksjon rounded-2xl bg-ink/5 border border-ink/10" data-seksjon>
      <summary class="om-summary flex items-center justify-between gap-3 p-4 cursor-pointer select-none list-none">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-ink-3">Innsjøer med dybde</h3>
        <svg viewBox="0 0 24 24" class="om-pil w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="px-4 pb-4 space-y-3">
      <p class="text-[13px] leading-relaxed text-ink-2">
        NVE har dybdekartlagt rundt 680 norske innsjøer, de fleste av de store
        og mange av padlevannene rundt byene. Innsjøer med dybdekurver får en
        <strong class="text-ink">Dybde</strong>-knapp i kartet, uansett
        kartstil. I <strong class="text-ink">Padling</strong> står i tillegg
        maksdypet under navnet på hver av dem.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        Knappen åpner innsjøen i <strong class="text-ink">3D som et volum</strong>:
        bunnen er senket inn i terrenget, så stranda og bunnen er én og samme
        flate, og vannflata ligger gjennomsiktig over med strandlinja tegnet inn.
        Dybdekurvene ligger på bunnen, og fargen blir mørkere mot det dypeste.
        Grunne innsjøer vises med forsterket dybde — hvor mye står i 3D.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        Trykk <strong class="text-ink">Dykk</strong>, eller på ringen over det dypeste punktet.
        Nede på bunnen starter en svømmetur av seg selv — langs den dype renna
        om innsjøen har en, ellers mot berget — med dybden der du er og hvor
        langt det er igjen. Turen kan settes på pause, du kan dra for å se deg
        rundt, og den ender i fugleperspektiv over dykkeringen. Kartet i 3D
        beholder kartstilen du har valgt.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        Velg en innsjø under, så lages et kart i din vanlige kartstil. Får innsjøen plass i
        et vanlig kart, dekker kartet hele vannet; de store får et utsnitt ved
        stranda nær det dypeste, så 3D viser både vann og land.
      </p>
      <InnsjoDybdeListe />
      <p class="text-[12px] leading-relaxed text-ink-3">
        Kilde: NVE Innsjødatabasen (dybdekart, dybdekurver). Mange av kartene er
        gamle — det eldste fra 1900 — og bunnen mellom kurvene er regnet ut, ikke
        målt. Ikke for navigasjon.
      </p>
      </div>
    </details>

    <details class="om-seksjon rounded-2xl bg-ink/5 border border-ink/10" data-seksjon>
      <summary class="om-summary flex items-center justify-between gap-3 p-4 cursor-pointer select-none list-none">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-ink-3">Kjente bygg i 3D</h3>
        <svg viewBox="0 0 24 24" class="om-pil w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="px-4 pb-4 space-y-3">
      <p class="text-[13px] leading-relaxed text-ink-2">
        Noen bygg har fått sin egen form i 3D, så det er lettere å kjenne seg igjen.
        De står i stedet for de vanlige husene, og kan slås av under
        <strong class="text-ink">Kartlag</strong>. Trykk på bygget i 2D-kartet for å gå
        rett til det i 3D.
      </p>
      <LandemerkeListe />
      <LaserSerie />
      </div>
    </details>

    <details class="om-seksjon rounded-2xl bg-ink/5 border border-ink/10" data-seksjon>
      <summary class="om-summary flex items-center justify-between gap-3 p-4 cursor-pointer select-none list-none">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-ink-3">Turkart</h3>
        <svg viewBox="0 0 24 24" class="om-pil w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="px-4 pb-4 space-y-4">
        <div class="space-y-2">
          <h4 class="text-sm font-semibold text-ink">Hva det er</h4>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Et turkart i samme stil som orienteringskart, bygget på sekunder for
            et hvilket som helst punkt i Norge. Terreng, vann, vegetasjon, stier og
            veier settes sammen til ett lesbart kart i print-kvalitet. Hele kartet
            er <strong class="text-ink">tegnet som linjer og flater</strong>, ikke
            som et bilde — bortsett fra den myke terrengskyggen — så det er
            knivskarpt uansett zoom og klart for utskrift i 1:10 000.
          </p>
        </div>
        <div class="space-y-2">
          <h4 class="text-sm font-semibold text-ink">Teknikken</h4>
          <ul class="text-[13px] leading-relaxed text-ink-2 space-y-1.5 list-disc pl-5">
            <li><strong class="text-ink">Høydekurver</strong> beregnes fra Kartverkets
              høydemodell. De glattes så de ikke blir hakkete, og punkter som
              ikke endrer formen tas bort, så kartet holder seg lett. Du velger hver 5, 10, 20, 25 eller 50 m, og jo
              bredere arket er, jo grovere må kurvene være for å leses: 5 m opp til
              og med 4 km bredde, 10 m til og med 6 km, 20 m til og med 10 km.
              25 og 50 m går alltid.</li>
            <li><strong class="text-ink">Vegetasjon</strong> kommer fra
              Kartverkets <strong class="text-ink">N50 Arealdekke</strong> — skog,
              myr og isbre, ferdig klargjort i appen — supplert med OpenStreetMap. Der Kartverket viser
              skog, er resten av kartet åpen mark; der det mangler skogdata,
              tegner Turkart-stilen skog som bakgrunn.</li>
            <li><strong class="text-ink">Skogtonene</strong> i Turkart-stilen viser hvor
              høy og tett skogen er: mørk der den er høy og tett, lys der den er lav
              eller åpen, og lysest i fjellskogen opp mot skoggrensen. Høyden er
              forskjellen mellom Kartverkets overflatemodell og terrenget. Skoggrensen er
              regnet ut fra hvor skogen slutter i liene i hver del av landet, og synker
              mot nord og ut mot kysten. Hele fastlandet er målt; i eldre kart kommer
              tonene når kartet bygges på nytt.</li>
            <li><strong class="text-ink">Stier og veier</strong> hentes fra tre
              kilder: OpenStreetMap, Kartverkets
              <strong class="text-ink">Turrutebasen</strong> for merkede fotruter,
              og <strong class="text-ink">N50 Samferdsel</strong>, Kartverkets egne
              sti- og veidata, som ligger ferdig klargjort i appen fordi OpenStreetMap har hull i norsk utmark. Bygg kommer fra
              OpenStreetMap; <strong class="text-ink">vann og kyst</strong> fra
              høydemodellen, NVEs innsjødatabase, N50 og sjøkartet.</li>
            <li><strong class="text-ink">OpenStreetMap-dataene</strong> lastes
              ned den 1. hver måned og deles opp i ruter på omtrent 5 × 5 km,
              som et nytt kart henter på sekunder. De er derfor inntil en måned
              gamle. Kan rutene ikke leses, hentes
              dataene direkte fra OpenStreetMap i stedet.
              <span class="block mt-1 text-ink-3">
                <template v-if="osmSistOppdatert">Sist oppdatert: {{ osmSistOppdatert }}. </template>Neste kjøring: {{ osmNesteKjoring }}.
              </span></li>
            <li>Alt tegnes med orienteringskartenes symboler. Flere detaljer
              kommer fram jo nærmere du zoomer, og kartlagene kan slås av og på
              hver for seg.</li>
            <li><strong class="text-ink">Bare det du ser, tegnes.</strong>
              Fra versjon 10 holder appen hele kartet klart i minnet, men
              setter bare utsnittet på skjermen inn i tegningen — resten kommer
              til i det du panorerer eller zoomer. Derfor er et stort kart med
              mange utsnitt like lett å flytte på som et lite. I oversikten
              utelates det som er for smått til å ses, og eksport, utskrift og
              3D får alltid hele kartet.</li>
          </ul>
        </div>
        <div class="space-y-2">
          <h4 class="text-sm font-semibold text-ink">Skrått kart</h4>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Dra oppover med to fingre, så legger kartet seg bakover, som når du
            holder et papirkart foran deg og ser framover. Det nærmeste blir
            størst, og du får med mer av det som ligger foran deg. Det er fortsatt
            <strong class="text-ink">det samme turkartet, tegnet med linjer og
            flater</strong>: like skarpt, og du flytter, zoomer og trykker som før.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Vinkelen følger zoomen. Med hele kartet i bildet heller det 15
            grader, og tett på opptil 45. Linjalen og pilene for
            å utvide kartet er borte så lenge, for målestokken er ulik oppe og
            nede i bildet. Har kartet flere fliser, legges bare den du står på,
            på skrå. De andre vises som fargede ruter til du flytter deg inn på dem.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Skrått kart viser ikke høydene som former. Vil du se dem, trykker du
            <strong class="text-ink">«Vis i 3D»</strong> nede i bildet, og
            terrenget reiser seg der du står. «Flatt kart» ved siden av legger
            kartet ned igjen.
          </p>
        </div>
        <div class="space-y-2">
          <h4 class="text-sm font-semibold text-ink">Kartet i 3D</h4>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Trykk <strong class="text-ink">3D</strong> i snarvei-raden, og hele
            kartet reiser seg som terreng: du ser utsnittet fra sentrum med utsyn
            nordover, i sakte rotasjon til du tar over med fingeren. Under
            <strong class="text-ink">Kartlag</strong> velger du hva som vises:
            knappenåler, stier, høydekurver, hus, trær og broer. Mangler husene i et
            boligfelt, er kartet fra før de kom med: bygg det på nytt. Slår du på
            <strong class="text-ink">Stier</strong>, lyser stinettet opp så du
            ser hvor det går an å gå, og
            <strong class="text-ink">trykker du på en sti, følger kameraet
            den</strong>. Går stien flere veier derfra, velger du selv, for
            eksempel «Gå nord i lende». I kryss fortsetter turen rett fram, eller
            du velger en annen himmelretning når krysset meldes.
            U-svingen snur der du er og går tilbake til start, og firkanten
            avslutter turen. Hold på en knapp, så sier den hva den gjør.
            En planlagt rute kan du gå fra start eller fra mål. Topper, vann, hytter,
            broer, kulturminner og NVEs målestasjoner står som fargekodede knappenåler
            (lilla for automatisk fredede kulturminner, grått for uavklarte —
            samme farger som i kartet); trykk på en nål og kameraet flyr dit, og
            kortet sier høyden over havet.
            Hvilke nåler som vises, velger du også under Kartlag, og tette
            klynger tynnes automatisk så kartet aldri oversvømmes.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Trærne vokser fram når du zoomer tett inn eller trykker på en nål,
            så de ikke dekker stiene ellers. Holder ikke telefonen tritt, tegnes
            3D litt grovere, så den fortsatt svarer raskt.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            <strong class="text-ink">Husene står i riktig høyde.</strong> Kartverket
            har målt landet fra fly med laser, både bakken og alt som står på den.
            Lende trekker det ene fra det andre og finner taket på hvert hus, så
            høyhusene rager opp der de skal. Høydene hentes når du åpner 3D, og
            huskes til neste gang, også uten nett. Mangler målingen, eller er
            huset nyere enn den, anslås høyden ut fra grunnflaten.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            <strong class="text-ink">Broene har sin egen form.</strong> En hengebro
            får tårn og kabler, en buebro får bue, og fagverk, hvelv, skråstag,
            flytebroer og trebroer er også til å kjenne igjen. Hvor broen går, hva
            slags bro det er og målene kommer fra
            <strong class="text-ink">Nasjonal vegdatabank</strong> hos Statens
            vegvesen. Tårnhøyde, buer og pilarer står ikke der, så de er anslått,
            og kortet sier hva som er anslått. Trykk på en bro eller nåla dens for
            navn, lengde, spenn, materiale og byggeår, med lenke til Vegkart.
            De samme opplysningene får du i 2D når du trykker på broen, med en lenke
            som åpner den i 3D.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Store broer synes på avstand, og de små kommer når du er tett på. Nål
            får broer over 20 meter, trebroer og de særpregede typene. Databanken
            dekker det offentlige veinettet. Broene på stier og traktorveier
            kommer fra OpenStreetMap, som kartet ellers, og tegnes som enkle
            trebroer når kilden ikke sier noe annet. Der er materiale og bredde
            anslått. Broene på jernbane, T-bane og trikk kommer også derfra, med
            skinner for hvert spor. Kjenner Vegdatabanken jernbanebroen, står navn og
            mål derfra på kortet. Kylling bru og Stuguflåtbrua på Raumabanen er formet
            som steinhvelvene de er, med spennvidder fra Wikipedia. Er det uklart hvor en bro går, får den nål, men ingen form.
            Vegdatabankens broer hentes når du trykker på kartet eller åpner 3D, og
            huskes til neste gang.
          </p>
        </div>
        <div class="space-y-2">
          <h4 class="text-sm font-semibold text-ink">Sollys gjennom dagen</h4>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Når får leirplassen sol, og når forsvinner den bak fjellet? Trykk
            <strong class="text-ink">Sollys</strong> nede i 3D-bildet og dra i
            klokka, så flytter lys og skygge seg over terrenget. Play-knappen
            spiller av hele dagen. Panelet sier når sola står opp og går ned,
            hvor høyt den står og i hvilken retning.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Velg <strong class="text-ink">i dag, 21. juni eller 21.
            desember</strong>, så ser du hvor mye årstiden har å si, og hvilke
            daler som ligger i skygge hele vinterdagen. Fjellene inntil 20 km
            utenfor kartet kaster også skygge når de er hentet, og panelet sier
            om de er med. Hus og trær kaster skygge på bakken når du er tett på,
            men tidene i panelet regner bare med terrenget. Gjelder det ett bestemt
            sted, holder du fingeren på punktet i turkartet og ser «Sol i dag».
          </p>
        </div>
        <div class="space-y-2">
          <h4 class="text-sm font-semibold text-ink">Natthimmelen — og stjernekikkeren</h4>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Sol/måne-knappen oppe til venstre har to stillinger: dag og natt.
            3D-visningen <strong class="text-ink">åpner i den himmelen som
            faktisk er ute</strong> — står sola under horisonten der kartet
            ligger, starter du i natt. Værvarselet slår du på med «Vær» nede i bildet.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            <strong class="text-ink">Natt er stjernekikkeren.</strong> Blikket
            løftes opp i himmelen av seg selv, kurver, stier og knappenåler tas
            bort, og alt overlegget forsvinner — igjen står sol/måne-knappen,
            X-en, og mellom dem et søkefelt som også er en nedtrekksliste over det
            som virkelig er over horisonten her og nå: 18 stjernebilder, de
            synlige planetene og månen. Velg ett, eller trykk rett på det i
            himmelen, og stjernene og strekene lyser opp mens kameraet retter
            blikket dit. Infokortet gir navn, latinsk navn, hvor mange stjerner
            figuren har, hvordan du finner den, mytologien bak — og snarveier til
            naboene, som er den beste måten å lære seg en himmel. Kortet kan
            legges sammen til én linje når teksten dekker det du vil se på, og et
            hopp til en nabo legger det sammen av seg selv. Sammenlagt får du et
            <strong class="text-ink">krysshår</strong> som retter blikket
            tilbake dit, om du har panorert bort.
            <strong class="text-ink">Trykk på sola, månen, Mars, Jupiter
            eller Saturn</strong> — de fem har et tynt omriss som sier at de kan
            åpnes — og skiva blir en kule du kan snurre, med navngitte steder,
            ekte aksehelling og kveldens virkelige skyggelinje. Saturn har
            ringene sine, med Cassini-delinga. Dra nedover når du vil se
            landskapet igjen.
            <strong class="text-ink">Sola er med hele døgnet</strong>, og står
            der den faktisk står: om natta er den under føttene dine, så Lende
            tegner den under terrengarket. Velger du den derfra, senker
            visningen seg og ser ned etter den. Sola har ingen skyggelinje å
            vise — den er lyskilden — så kula er jevnt opplyst, og de navngitte
            stedene er breddegrader og ikke flekker: solflekker lever noen uker
            og driver med rotasjonen, mens beltene de kommer i står.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Sola, månen og alle de fem synlige planetene har
            <strong class="text-ink">astronomiske fakta</strong> i infokortet:
            hvor mange måner de har og hva de største heter, hvor langt unna de
            er, hvor lange døgnene og årene er — og en kort liste over
            <strong class="text-ink">menneskets utforskning</strong>, fra
            Galileis fire Jupiter-måner i 1610 til roverne som står på Mars i dag.
            Alt er bakt inn i appen, så det virker uten dekning; lenka videre
            til <strong class="text-ink">Wikipedia</strong> er for når du er hjemme
            igjen.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            <strong class="text-ink">Er det nordlys ute, står det på
            himmelen.</strong> Trykk «Nordlys» nede til venstre i nattmodus, så henter Lende nordlysvarselet fra
            <strong class="text-ink">NOAA</strong>, USAs vær- og havbyrå, og legger
            grønne gardiner over den nordlige himmelen — loddrette stråler som
            folder seg langsomt, slik nordlyset gjør fordi det følger jordas
            magnetfeltlinjer. Fargene er nordlysets virkelige farger: grønt fra
            oksygen rundt 120 km, rødfiolett høyere oppe, og en blå frynse
            nederst når det tar av. Stjernene skinner gjennom, som de skal.
            Panelet øverst sier <strong class="text-ink">hvor sterkt det er,
            sjansen akkurat der du står, skydekket, Kp-indeksen og
            solvindfarten</strong> — og X-en tar bort både panelet og gardinene,
            akkurat som i værraden.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            To ting er verdt å vite. Nordlyset står
            <strong class="text-ink">der det faktisk står</strong>: hvor høyt
            over horisonten gardinene henger regnes ut av hvor langt nord
            nordlysovalen ligger i kveld og av at lyset kommer fra rundt 120 km
            høyde. Fra Tromsø kan det stå rett over hodet; fra Sør-Norge ligger
            det lavt i nord — og er ovalen for langt unna, tegnes ingenting,
            framfor et nordlys som ikke er der. Og
            <strong class="text-ink">skydekket står ved siden av styrken</strong>,
            fordi det er det som avgjør: et kraftig nordlys bak et tett skylag er
            ingenting, og et panel som melder «Sterk» i den situasjonen sender
            deg ut i kulda for ingenting.
          </p>
          <p class="text-[12px] leading-relaxed text-ink-3">
            Nordlysvarselet og værvarselet er de to datalagene som
            <strong class="text-ink-2">ikke</strong> pakkes med i en offline-fil,
            og det er med vilje. Begge trenger altså dekning der og da. For alt
            annet betyr et gammelt tall bare «litt mindre presist»; for et varsel
            betyr det feil. Nordlysmodellen ser dessuten omtrent en time fram, så
            panelet oppgir hvor gammel målingen er.
          </p>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Nede til høyre står et <strong class="text-ink">himmelkompass</strong>:
            en skive som viser jordas plan, med N, Ø, S og V, og en rød markør
            øverst som er blikkretningen din. Skiva dreier når du snur deg — som
            på et vanlig kompass. <strong class="text-ink">Trykk på det, og
            kameraet vender mot nord</strong> i den høyden du står i. Uten kartet
            i bildet er det lett å miste himmelretningene, og rødt er den fargen
            som ødelegger nattsynet minst.
          </p>
          <ul class="text-[13px] leading-relaxed text-ink-2 space-y-1.5 list-disc pl-5">
            <li><strong class="text-ink">Himmelen hentes ikke fra nettet.</strong>
              Alt regnes ut på telefonen din, av samme grunn som kartene lagres
              lokalt: en klar natt på fjellet har sjelden dekning. Stjernene er
              191 av de klareste fra stjernekatalogen
              <strong class="text-ink">HYG</strong>, justert for at
              stjernehimmelen sakte forskyver seg over århundrene.</li>
            <!-- v7.9.8: sto «stjernene til under ett buesekund». Det finnes ingen
                 uavhengig stjerne-fasit i repoet — bare planetene (25 punkter mot
                 astronomy-engine, planeter.test.js) og soltidene (mot Yr) er ankret
                 mot en annen implementasjon. Presesjonstesten er ankret i GEOMETRI,
                 ikke i en fasit. Skal tallet tilbake, må fasiten bakes inn først. -->
            <li>Sol, måne og månefase regnes ut med formlene i Jean Meeus'
              <em>Astronomical Algorithms</em>, og planetene fra banene NASAs
              <strong class="text-ink">JPL</strong> publiserer. Planetene er
              sjekket mot et annet beregningsprogram og står der de skal, med et
              avvik på under en tjuedel av månens bredde.</li>
            <li>Globene bruker overflatekart fra
              <strong class="text-ink">NASA</strong>,
              <strong class="text-ink">USGS</strong> og
              <strong class="text-ink">Solar System Scope</strong>, og lyses opp av et ekte
              lys fra solas virkelige retning, så skyggelinja ikke er en tegning.
              Mangler et bilde, tegnes kula i legemets egen farge med samme lys og
              samme stedsnavn — og gassplanetenes bånd tegnes lokalt, så Jupiter
              er Jupiter uansett.</li>
          </ul>
        </div>
        <div class="space-y-2">
          <h4 class="text-sm font-semibold text-ink">3D-visning av tur</h4>
          <p class="text-[13px] leading-relaxed text-ink-2">
            Velg en rute med stifinneren eller en rundtur, og trykk
            <strong class="text-ink">3D-knappen i kartet</strong>:
            turen spilles av som en flytur over ekte terreng. Det er samme
            3D-visning som kartet åpner — turen står bare klar i kameraet fra
            start. Kameraet følger turpunktet mens den ruller, og du styrer
            blikket selv med fingeren.
            <strong class="text-ink">Pauser du, er kameraet ditt</strong>: fly
            dit du vil, eller trykk på en knappenål så flyr det dit for deg. Play
            tar deg tilbake til ruta.
            Tjern, topper, naturreservater, kulturminner og NVEs vannmålestasjoner
            langs veien løftes fram med infokort, og du kan dra i tidsaksen for å
            spole fram og tilbake. Start, mål og delmål vises som grønne, røde og
            gule punkter, og nærmeste utfartsparkering med et P-skilt. Vil du at
            turen skal vente ved severdighetene langs veien, slår du det på under
            <strong class="text-ink">Kartlag</strong>. Slik kan du
            <strong class="text-ink">oppleve turen før du går den</strong>.
          </p>
          <ul class="text-[13px] leading-relaxed text-ink-2 space-y-1.5 list-disc pl-5">
            <li>Terrenget bygges fra samme høydemodell fra Kartverket som
              turkartet, og selve kartet legges over som et teppe, så
              3D-landskapet ser ut som kartet du kjenner, under en himmel med
              drivende skyer.</li>
            <li>Severdighetene langs ruta hentes fra kartets egen navneindeks
              (virker offline), <strong class="text-ink">NVE</strong> og
              Riksantikvarens kulturminnedata.</li>
            <li>3D-modulen lastes først når du trenger den, så den gjør ikke
              resten av appen tyngre — har du åpnet et kart på nett, ligger den
              klar også uten dekning.</li>
          </ul>
        </div>
      </div>
    </details>

    <!-- Rammeverk, kilder og copyright. -->
    <details class="om-seksjon rounded-2xl bg-ink/5 border border-ink/10" data-seksjon>
      <summary class="om-summary flex items-center justify-between gap-3 p-4 cursor-pointer select-none list-none">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-ink-3">Rammeverk &amp; kilder</h3>
        <svg viewBox="0 0 24 24" class="om-pil w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="px-4 pb-4 space-y-3">
      <p class="text-[13px] leading-relaxed text-ink-2">
        Bygget med <strong class="text-ink">Vue 3</strong>, <strong class="text-ink">Vite</strong>
        og <strong class="text-ink">Tailwind CSS</strong>. Kartgeometri behandles med
        polygon-clipping og graphology. Appen kjører fullt og helt i
        nettleseren og kan installeres som app — ingen konto og ingen database hos oss.
        Kartdata hentes direkte fra kildene. Værvarsel, kulturminner og vannmålestasjoner
        hentes gjennom Lendes egen lille server, fordi de kildene ikke kan spørres
        rett fra nettleseren. Den samme serveren leverer kartdataene fra
        OpenStreetMap, ferdig klargjort én gang i måneden.
      </p>
      <div class="text-[12px] leading-relaxed text-ink-3 space-y-1 pt-1 border-t border-ink/10">
        <p>Kartdata © <strong class="text-ink-2">OpenStreetMap</strong>-bidragsytere (ODbL),
          via månedlige uttrekk fra <strong class="text-ink-2">Geofabrik</strong>.</p>
        <p>Høydemodell, N50 og sjøkart: <strong class="text-ink-2">Kartverket</strong> (NLOD / CC BY 4.0).</p>
        <p>Hushøyder i 3D og skogtoner: <strong class="text-ink-2">Kartverket</strong>, Nasjonal
          høydemodell, digital overflatemodell (NHM DOM), via Geonorge (NLOD / CC BY 4.0).</p>
        <p>Kjente bygg i 3D: egne modeller, bygget på høydedata © <strong class="text-ink-2">Kartverket</strong>
          (NHM DOM og DTM), CC BY 4.0. Omtrentlige og endret fra originaldataene.</p>
        <p>Broer i 3D: inneholder data fra Nasjonal vegdatabank (NVDB),
          <strong class="text-ink-2">Statens vegvesen</strong>, under Norsk lisens for offentlige data (NLOD).
          Broer på stier og baner: © OpenStreetMap-bidragsytere (ODbL).</p>
        <p>Værvarsel: <strong class="text-ink-2">MET Norway</strong> (NLOD 2.0 / CC BY 4.0).</p>
        <p>Nordlysvarsel, Kp-indeks og solvind:
          <strong class="text-ink-2">NOAA Space Weather Prediction Center</strong>
          (OVATION-modellen; offentlig eiendom).</p>
        <p>Værvarsel: <strong class="text-ink-2">Meteorologisk institutt</strong> (MET Norway) — NLOD 2.0 / CC BY 4.0.
          Værsymbolene er © 2015–2017 Yr, MIT-lisens.</p>
        <p>Verneområder og artsdata: Naturbase, NVE og GBIF.</p>
        <p>Stjernekatalog: <strong class="text-ink-2">HYG</strong> (David Nash / astronexus,
          fra Hipparcos, Yale BSC og Gliese) — CC BY-SA 4.0. Bane­elementer for
          planetene: <strong class="text-ink-2">JPL</strong>, <em>Approximate Positions
          of the Major Planets</em>. Sol, måne og presesjon etter Jean Meeus,
          <em>Astronomical Algorithms</em>. Overflatekart: månen og Jupiter fra
          <strong class="text-ink-2">NASA</strong> (GSFC, JPL, Space Science
          Institute) — offentlig eiendom; sola, Mars og Saturn fra
          <strong class="text-ink-2">Solar System Scope</strong> (INOVE), avledet
          av NASA-data — CC BY 4.0, via
          <strong class="text-ink-2">Wikimedia Commons</strong>. Fakta og
          utforskningshistorie er satt sammen fra NASA/JPL Solar System Dynamics,
          IAU og oppdragsoversiktene til NASA, ESA, ISRO, CNSA og Roskosmos.
          Alle beregninger skjer i appen, uten nett.</p>
        <p class="pt-1">Privat, ikke-kommersielt hobbyprosjekt. Kart fra appen er
          ikke godkjent for navigasjon til sjøs eller i nødsituasjoner.</p>
      </div>
      <VersjonSjekk class="text-[11px] text-ink-4 pt-1" />
      </div>
    </details>

    <!-- Personvern. Holdes i takt med hva appen faktisk sender: legges det til
         en ny ekstern kilde eller sporing, skal den stå her. -->
    <details id="personvern" ref="personvernRef" tabindex="-1"
             class="om-seksjon rounded-2xl bg-ink/5 border border-ink/10 scroll-mt-20 outline-none" data-seksjon>
      <summary class="om-summary flex items-center justify-between gap-3 p-4 cursor-pointer select-none list-none">
        <h3 class="text-sm font-semibold uppercase tracking-wide text-ink-3">Personvern</h3>
        <svg viewBox="0 0 24 24" class="om-pil w-4 h-4 shrink-0 text-ink-4" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="px-4 pb-4 space-y-3">
      <p class="text-[13px] leading-relaxed text-ink-2">
        Lende har ingen innlogging, ingen konto og ingen database hos oss. Vi
        bruker ikke informasjonskapsler, analyseverktøy eller annen sporing.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Det du lager, blir på enheten din.</strong>
        Kart, GPS-spor, stedsmerker, stjernemerkinger og innstillinger
        lagres i nettleseren på enheten. Du
        sletter alt ved å slette kartene i appen eller tømme nettstedsdataene
        for denne siden.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Det som må sendes for å lage kartet.</strong>
        For å bygge et kart sendes kartutsnittet — og dermed omtrent hvor du er —
        til de åpne kildene: Kartverket/Geonorge, NVE og Miljødirektoratet.
        Kartdata fra OpenStreetMap,
        værvarsel, kulturminner og vannmålestasjoner hentes gjennom Lendes egen
        server. Den husker svarene en kort stund, men ikke hvem som spurte.
        Svarer den ikke, hentes kartdataene rett fra OpenStreetMap. Søker du
        etter et sted, går søketeksten til OpenStreetMap.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Fakta om et sted.</strong>
        Holder du fingeren på kartet, eller trykker på Info, sendes koordinatene
        til punktet til Wikipedia for å finne nærmeste artikkel. Det skjer bare når du ber om det. Er punktet
        din egen posisjon, er det posisjonen din som sendes.
      </p>
      <p v-if="harChat" class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Lende-chatten.</strong>
        Chatten drives av
        <template v-if="chatModell?.leverandor">{{ chatModell.navn }} fra {{ chatModell.leverandor }},</template>
        <template v-else-if="chatModell">{{ chatModell.navn }},</template>
        <template v-else>en KI-språkmodell,</template>
        via Cloudflare Workers AI. Når du skriver i chatten, sendes det du
        skriver til
        {{ chatModell?.leverandor ?? 'modellens leverandør' }} sammen med
        opplysninger om kartet du står i: navn og utsnitt, punktet du peker på
        eller har markert, en måling eller tur du har tegnet inn, og
        GPS-posisjonen din når den er slått på. Ingenting sendes før du sender
        en melding.
      </p>
      <!-- Zero Data Retention er PÅ i AI Gatewayen (v8.0.15). Den gjelder
           LEVERANDØREN; Gatewayens egen logg er en annen bryter, og teksten
           må følge den. -->
      <p v-if="harChat" class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Hva som tas vare på.</strong>
        Lende lagrer ikke samtalen — lukker du chatten, er den borte.
        {{ chatModell?.leverandor ?? 'Modellens leverandør' }} lagrer heller
        ikke meldingene: de slettes når svaret er sendt. Cloudflare, som sender
        dem videre, fører en logg over forespørslene i Lendes egen konto. Den
        brukes bare til å finne feil.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        Som ved alle nettforespørsler ser mottakeren IP-adressen din.
        GPS-posisjonen din sendes aldri noe sted av seg selv.
      </p>
      <p class="text-[13px] leading-relaxed text-ink-2">
        <strong class="text-ink">Deling skjer bare når du ber om det.</strong>
        En delingslenke inneholder kartutsnittet, og en delt kartfil inneholder
        hele kartet — men aldri GPS-spor eller stedsmerker. Lenker ut av appen,
        som «Åpne i Google Maps», tar med seg koordinatene til den tjenesten.
      </p>
      </div>
    </details>
  </div>
</template>

<style>
.om-summary::-webkit-details-marker { display: none; }
.om-summary:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; border-radius: 1rem; }
.om-pil { transition: transform .2s ease; }
.om-seksjon[open] > .om-summary .om-pil { transform: rotate(180deg); }
@media (prefers-reduced-motion: reduce) { .om-pil { transition: none; } }
::highlight(om-sok) { background-color: #ffd84a; color: #18181b; }
</style>

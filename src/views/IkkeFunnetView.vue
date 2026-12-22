<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useUiTextScale } from '../composables/useUiTextScale.js'
import AppMenuButton from '../components/AppMenuButton.vue'
import {
  LOGO_STORRELSE, LOGO_STREK, LOGO_TOPP,
  logoRinger, ringSti, flyttPunkt, flyttHendel, flyttTopp, naermeste, blandRinger, blandTopp,
} from '../lib/logoKurver.js'

const TREFF_PX = 26
const HENDEL_VEKT_PX = 10
const DRA_TERSKEL_PX = 3
const TILBAKE_MS = 420

const route = useRoute()
const { uiTextScale } = useUiTextScale()

const adresse = computed(() => import.meta.env.BASE_URL.replace(/\/$/, '') + route.fullPath)

const svgEl = ref(null)
const ringer = ref(logoRinger())
const topp = ref({ x: LOGO_TOPP.x, y: LOGO_TOPP.y })
const valgt = ref(null)
const endret = ref(false)
const drarNa = ref(false)
// Logo-enheter per skjermpiksel. Merkene tegnes i piksler, så de er like store
// å treffe på en telefon som på en stor skjerm.
const enhet = ref(LOGO_STORRELSE / 360)

let peker = null
let drar = null
let tilbakeId = 0
let observer = null
let forrigeTittel = ''

const stier = computed(() => ringer.value.map(ringSti))
const erValgt = (r, p) => valgt.value?.slag === 'punkt' && valgt.value.r === r && valgt.value.p === p
const toppValgt = computed(() => valgt.value?.slag === 'topp')

const avlesning = computed(() => {
  const v = valgt.value
  if (!v) return ''
  const a = v.slag === 'topp' ? topp.value : ringer.value[v.r][v.p]
  const hvor = v.slag === 'topp' ? 'Toppunktet' : `Ring ${v.r + 1} · punkt ${v.p + 1}`
  return `${hvor} — x ${Math.round(a.x)} · y ${Math.round(a.y)}`
})

function merke(a, erPa) {
  const side = (erPa ? 14 : 9) * enhet.value
  return {
    x: a.x - side / 2, y: a.y - side / 2, width: side, height: side,
    rx: erPa ? 1.5 * enhet.value : side / 2,
  }
}
const knott = (a, px = 6.5) => ({ cx: a.x, cy: a.y, r: px * enhet.value })

function tilLogo(e) {
  const b = svgEl.value.getBoundingClientRect()
  return {
    x: (e.clientX - b.left) * LOGO_STORRELSE / b.width,
    y: (e.clientY - b.top) * LOGO_STORRELSE / b.height,
  }
}

function kandidater() {
  const ut = []
  const v = valgt.value
  if (v?.slag === 'punkt') {
    const a = ringer.value[v.r][v.p]
    const vekt = HENDEL_VEKT_PX * enhet.value
    ut.push({ slag: 'inn', r: v.r, p: v.p, x: a.inn.x, y: a.inn.y, vekt })
    ut.push({ slag: 'ut', r: v.r, p: v.p, x: a.ut.x, y: a.ut.y, vekt })
  }
  ringer.value.forEach((ring, r) => ring.forEach((a, p) => ut.push({ slag: 'punkt', r, p, x: a.x, y: a.y })))
  ut.push({ slag: 'topp', x: topp.value.x, y: topp.value.y })
  return ut
}

function velg(hva) {
  if (hva.slag === 'punkt') valgt.value = { slag: 'punkt', r: hva.r, p: hva.p }
  else if (hva.slag === 'topp') valgt.value = { slag: 'topp' }
}

function sett(hva, x, y) {
  if (hva.slag === 'punkt') ringer.value = flyttPunkt(ringer.value, hva.r, hva.p, x, y)
  else if (hva.slag === 'topp') topp.value = flyttTopp(x, y)
  else ringer.value = flyttHendel(ringer.value, hva.r, hva.p, hva.slag, x, y)
  endret.value = true
}

function posisjon(hva) {
  if (hva.slag === 'topp') return topp.value
  const a = ringer.value[hva.r][hva.p]
  return hva.slag === 'punkt' ? a : a[hva.slag]
}

function ned(e) {
  if (peker != null || (e.pointerType === 'mouse' && e.button !== 0)) return
  stoppTilbake()
  const pos = tilLogo(e)
  const treff = naermeste(kandidater(), pos.x, pos.y, TREFF_PX * enhet.value)
  if (!treff) { valgt.value = null; return }
  velg(treff)
  peker = e.pointerId
  drar = { ...treff, dx: treff.x - pos.x, dy: treff.y - pos.y, startX: e.clientX, startY: e.clientY, aktiv: false }
  svgEl.value.setPointerCapture(e.pointerId)
  e.preventDefault()
}

function flytt(e) {
  if (e.pointerId !== peker) return
  if (!drar.aktiv) {
    if (Math.hypot(e.clientX - drar.startX, e.clientY - drar.startY) < DRA_TERSKEL_PX) return
    drar.aktiv = true
    drarNa.value = true
  }
  const pos = tilLogo(e)
  sett(drar, pos.x + drar.dx, pos.y + drar.dy)
}

function opp(e) {
  if (e.pointerId !== peker) return
  peker = null
  drar = null
  drarNa.value = false
}

const PILER = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

function tast(e, hva) {
  const pil = PILER[e.key]
  if (pil) {
    e.preventDefault()
    stoppTilbake()
    velg(hva)
    const steg = e.shiftKey ? 16 : 4
    const na = posisjon(hva)
    sett(hva, na.x + pil[0] * steg, na.y + pil[1] * steg)
    return
  }
  const erHendel = hva.slag === 'inn' || hva.slag === 'ut'
  if ((e.key === 'Enter' || e.key === ' ') && !erHendel) {
    e.preventDefault()
    const pa = hva.slag === 'topp' ? toppValgt.value : erValgt(hva.r, hva.p)
    if (pa) valgt.value = null
    else velg(hva)
    return
  }
  if (e.key === 'Escape' && valgt.value) {
    e.preventDefault()
    // Hendelen forsvinner med valget; uten dette faller fokus til <body>.
    if (erHendel) e.currentTarget.closest('.anker')?.querySelector('.punkt')?.focus()
    valgt.value = null
  }
}

function stoppTilbake() {
  if (!tilbakeId) return
  cancelAnimationFrame(tilbakeId)
  tilbakeId = 0
}

function tilbakestill() {
  if (!endret.value) return
  stoppTilbake()
  valgt.value = null
  const fraR = ringer.value, fraT = topp.value
  const tilR = logoRinger(), tilT = { x: LOGO_TOPP.x, y: LOGO_TOPP.y }
  const ferdig = () => { ringer.value = tilR; topp.value = tilT; endret.value = false; tilbakeId = 0 }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { ferdig(); return }
  const start = performance.now()
  const steg = (na) => {
    const t = Math.min(1, (na - start) / TILBAKE_MS)
    if (t >= 1) { ferdig(); return }
    const myk = 1 - (1 - t) ** 3
    ringer.value = blandRinger(fraR, tilR, myk)
    topp.value = blandTopp(fraT, tilT, myk)
    tilbakeId = requestAnimationFrame(steg)
  }
  tilbakeId = requestAnimationFrame(steg)
}

onMounted(() => {
  forrigeTittel = document.title
  document.title = 'Siden finnes ikke · Lende'
  observer = new ResizeObserver(([m]) => {
    if (m.contentRect.width > 0) enhet.value = LOGO_STORRELSE / m.contentRect.width
  })
  observer.observe(svgEl.value)
})

onBeforeUnmount(() => {
  document.title = forrigeTittel
  observer?.disconnect()
  stoppTilbake()
})
</script>

<template>
  <main class="ikke-funnet">
    <div class="meny"><AppMenuButton variant="header" /></div>

    <div class="tekst" :style="{ zoom: uiTextScale }">
      <p class="kode">404</p>
      <h1>Siden finnes ikke</h1>
      <p class="ingress">Det ligger ingenting på <code>{{ adresse }}</code>.</p>
    </div>

    <figure class="logo" :class="{ 'logo--redigerer': valgt || endret }">
      <svg ref="svgEl" class="logo__svg" :class="{ 'logo__svg--drar': drarNa }"
           :viewBox="`0 0 ${LOGO_STORRELSE} ${LOGO_STORRELSE}`"
           role="application" aria-label="Lende-logoen. Punktene i kurvene kan flyttes."
           aria-describedby="ikke-funnet-hjelp"
           @pointerdown="ned" @pointermove="flytt" @pointerup="opp" @pointercancel="opp">
        <defs>
          <pattern id="ikke-funnet-rutenett" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" class="logo__rute" />
          </pattern>
        </defs>
        <rect class="logo__flis" :width="LOGO_STORRELSE" :height="LOGO_STORRELSE" />
        <rect class="logo__rutenett" :width="LOGO_STORRELSE" :height="LOGO_STORRELSE"
              fill="url(#ikke-funnet-rutenett)" />

        <path v-for="(d, r) in stier" :key="r" class="logo__kurve" :d="d" :stroke-width="LOGO_STREK" />
        <circle class="logo__topp" :cx="topp.x" :cy="topp.y" :r="LOGO_TOPP.r" />

        <g class="anker">
          <rect class="punkt" :class="{ 'punkt--valgt': toppValgt }" v-bind="merke(topp, toppValgt)"
                tabindex="0" role="button" aria-label="Toppunktet" :aria-pressed="toppValgt"
                @keydown="tast($event, { slag: 'topp' })" />
          <circle class="fokus" v-bind="knott(topp, 13)" />
        </g>

        <template v-for="(ring, r) in ringer" :key="r">
          <g v-for="(a, p) in ring" :key="p" class="anker" :style="{ '--nr': r * 4 + p }">
            <template v-if="erValgt(r, p)">
              <line class="arm" :x1="a.x" :y1="a.y" :x2="a.inn.x" :y2="a.inn.y" />
              <line class="arm" :x1="a.x" :y1="a.y" :x2="a.ut.x" :y2="a.ut.y" />
            </template>
            <rect class="punkt" :class="{ 'punkt--valgt': erValgt(r, p) }" v-bind="merke(a, erValgt(r, p))"
                  tabindex="0" role="button" :aria-pressed="erValgt(r, p)"
                  :aria-label="`Punkt ${p + 1} av 4 i ring ${r + 1} av 4`"
                  @keydown="tast($event, { slag: 'punkt', r, p })" />
            <circle class="fokus" v-bind="knott(a, 13)" />
            <template v-if="erValgt(r, p)">
              <circle class="hendel" v-bind="knott(a.inn)" tabindex="0" role="button"
                      aria-label="Første hendel. Flytt med piltastene."
                      @keydown="tast($event, { slag: 'inn', r, p })" />
              <circle class="fokus" v-bind="knott(a.inn, 12)" />
              <circle class="hendel" v-bind="knott(a.ut)" tabindex="0" role="button"
                      aria-label="Andre hendel. Flytt med piltastene."
                      @keydown="tast($event, { slag: 'ut', r, p })" />
              <circle class="fokus" v-bind="knott(a.ut, 12)" />
            </template>
          </g>
        </template>
      </svg>

      <figcaption class="logo__tekst" :style="{ zoom: uiTextScale }">
        <span v-if="avlesning" class="logo__avlesning">{{ avlesning }}</span>
        <span v-else>Men logoen er din. Trykk på et punkt og dra.</span>
      </figcaption>
      <p id="ikke-funnet-hjelp" class="skjult">
        Velg et punkt med Enter og flytt det med piltastene. Hendlene til et valgt punkt kommer rett
        etter punktet i tabulatorrekkefølgen. Hold Shift for større steg, og trykk Escape for å slippe.
      </p>
    </figure>

    <div class="valg" :style="{ zoom: uiTextScale }">
      <RouterLink class="knapp knapp--fylt" :to="{ name: 'kart-hjem' }">Til forsiden</RouterLink>
      <button class="knapp" type="button" aria-label="Tilbakestill logoen" :aria-disabled="!endret"
              @click="tilbakestill">
        Tilbakestill
      </button>
    </div>
  </main>
</template>

<style scoped>
.ikke-funnet {
  position: relative;
  min-height: 100dvh;
  display: grid;
  grid-template-areas: "tekst" "logo" "valg";
  align-content: center;
  justify-items: center;
  gap: 1.25rem;
  padding:
    calc(env(safe-area-inset-top, 0px) + 4.25rem)
    max(1.25rem, env(safe-area-inset-right, 0px))
    calc(env(safe-area-inset-bottom, 0px) + 1.5rem)
    max(1.25rem, env(safe-area-inset-left, 0px));
  text-align: center;
}

.meny {
  position: absolute;
  top: calc(env(safe-area-inset-top, 0px) + 0.75rem);
  left: max(0.75rem, env(safe-area-inset-left, 0px));
}

.tekst { grid-area: tekst; max-width: 30rem; }
.kode {
  margin: 0 0 0.5rem;
  color: var(--color-aksent-300);
  font-size: 0.8125rem; font-weight: 700; letter-spacing: 0.18em;
  font-variant-numeric: tabular-nums;
}
h1 {
  margin: 0;
  font-size: clamp(1.75rem, 7vw, 2.5rem); font-weight: 700;
  line-height: 1.1; letter-spacing: -0.02em; text-wrap: balance;
}
.ingress { margin: 0.75rem 0 0; color: var(--color-ink-3); line-height: 1.5; text-wrap: balance; }
.ingress code {
  padding: 0.125rem 0.375rem; border-radius: 0.375rem;
  background: color-mix(in srgb, var(--color-ink) 10%, transparent);
  color: var(--color-ink-2);
  font-size: 0.875em; overflow-wrap: anywhere;
}

.logo {
  grid-area: logo;
  display: grid; justify-items: center; gap: 0.875rem;
  width: 100%; margin: 0;
}
.logo__svg {
  display: block;
  width: min(100%, 26rem, 44dvh); aspect-ratio: 1;
  border-radius: 18%;
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.08), 0 1.5rem 3rem -1rem rgb(0 0 0 / 0.55);
  touch-action: none; user-select: none; -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  cursor: default;
}
.logo__svg--drar { cursor: grabbing; }

.logo__flis { fill: #1b1e24; }
.logo__rute { fill: none; stroke: #fff; stroke-opacity: 0.07; stroke-width: 1; }
.logo__rutenett { opacity: 0; transition: opacity 0.3s ease; pointer-events: none; }
.logo--redigerer .logo__rutenett { opacity: 1; }
.logo__kurve { fill: none; stroke: #ffd84a; stroke-linejoin: round; }
.logo__topp { fill: #ffd84a; }

.punkt, .hendel, .arm, .fokus { vector-effect: non-scaling-stroke; }
.punkt {
  fill: #1b1e24; stroke: #fff; stroke-width: 1.75px;
  cursor: grab; outline: none;
  transform-box: fill-box; transform-origin: center;
  animation: inn 0.35s cubic-bezier(0.2, 1.4, 0.4, 1) backwards;
  animation-delay: calc(0.25s + var(--nr, 16) * 0.03s);
}
.punkt--valgt { stroke-width: 2px; }
.arm { stroke: #fff; stroke-opacity: 0.75; stroke-width: 1.25px; pointer-events: none; }
.hendel { fill: #fff; stroke: #1b1e24; stroke-width: 1.5px; cursor: grab; outline: none; }
.logo__svg--drar .punkt, .logo__svg--drar .hendel { cursor: grabbing; }

.fokus { fill: none; stroke: #fff; stroke-width: 2px; opacity: 0; pointer-events: none; }
.punkt:focus-visible + .fokus, .hendel:focus-visible + .fokus { opacity: 1; }

@keyframes inn {
  from { opacity: 0; transform: scale(0); }
}

.logo__tekst {
  min-height: 1.4em; max-width: 26rem;
  color: var(--color-ink-3); font-size: 0.9375rem; line-height: 1.4; text-wrap: balance;
}
.logo__avlesning { color: var(--color-ink-2); font-variant-numeric: tabular-nums; }

.valg {
  grid-area: valg;
  display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem;
}
.knapp {
  display: inline-flex; align-items: center; justify-content: center;
  min-height: 2.75rem; padding: 0 1.25rem;
  border: 1px solid color-mix(in srgb, var(--color-ink) 22%, transparent); border-radius: 0.75rem;
  background: transparent; color: var(--color-ink);
  font: inherit; font-weight: 600; text-decoration: none;
  cursor: pointer; transition: transform 0.12s ease, opacity 0.2s ease;
}
.knapp:active { transform: scale(0.97); }
.knapp--fylt { border-color: transparent; background: var(--color-aksent-700); color: var(--color-on-aksent); }
.knapp[aria-disabled="true"] { opacity: 0.45; cursor: default; }
.knapp[aria-disabled="true"]:active { transform: none; }

.skjult {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
}

@media (min-width: 60rem) {
  .ikke-funnet {
    grid-template-areas: "tekst logo" "valg logo";
    grid-template-columns: minmax(0, 24rem) minmax(0, 28rem);
    grid-template-rows: auto auto;
    justify-content: center; justify-items: start;
    column-gap: 4.5rem; row-gap: 1.75rem;
    text-align: left;
  }
  .tekst { align-self: end; }
  .valg { align-self: start; justify-content: flex-start; }
  .logo { justify-items: center; }
  .logo__svg { width: min(100%, 28rem, 62dvh); }
}

@media (prefers-reduced-motion: reduce) {
  .punkt { animation: none; }
  .logo__rutenett, .knapp { transition: none; }
}
</style>

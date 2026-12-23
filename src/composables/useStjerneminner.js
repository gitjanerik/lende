// Stjernemerkede kulturminner på ETT turkart: lagringen, og ringen som viser
// dem i kartet.
//
// Reglene (nøkkel, veksling, telling, farge) bor i lib/stjerneminner.js og er
// rene. Det som er her er de to tingene som ikke kan være rene: IndexedDB og
// SVG-DOM-en.
import { ref, computed } from 'vue'
import { updateMap } from '../lib/mapStorage.js'
import {
  KILDE_BRUKER, KILDE_FREDET,
  minneNokkel, harStjerne, veksleStjerne, stjerneAntall, stjerneRingFarge,
  stjerneRingSkala, RING_MM, forsteStjerneIKartet,
} from '../lib/stjerneminner.js'

const NS = 'http://www.w3.org/2000/svg'

// Engangs-bestilling fra «Mine kart»: åpne kartet zoomet inn på første
// stjernemerke. En ref og ikke en query, fordi en push til ruta man alt står i
// er en no-op og kartvisningen ville aldri fått beskjeden.
export const stjerneFokus = ref(null)
export function bestillStjerneFokus(kartId) {
  stjerneFokus.value = kartId ? { id: kartId } : null
}

export function useStjerneminner({ svgHostRef, mapId, isDark, lesSvg = null }) {
  const stjerner = ref([])
  let skala = 1
  const antall = computed(() => stjerneAntall(stjerner.value))
  const tegnet = ref(0)

  const kartId = () => (typeof mapId === 'function' ? mapId() : mapId?.value ?? mapId)
  // Vardåsen og de andre innebygde kartene har ingen record i IndexedDB, så en
  // stjerne der ville forsvunnet ved neste last uten at noe sa fra. Da er det
  // ærligere å ikke tilby den.
  const kanLagre = computed(() => {
    const id = kartId()
    return !!id && !id.startsWith('vardasen')
  })

  function load(preloaded) {
    stjerner.value = Array.isArray(preloaded?.stjerneminner) ? [...preloaded.stjerneminner] : []
  }

  function erStjernet(nokkel) {
    return harStjerne(stjerner.value, nokkel)
  }

  async function veksle(nokkel) {
    if (!nokkel || !kanLagre.value) return
    // Skriv til skjermen FØR disken: ringen er svaret på trykket, og en
    // IndexedDB-transaksjon er raskere enn et øye, men ikke garantert.
    stjerner.value = veksleStjerne(stjerner.value, nokkel)
    merkAlle()
    try {
      await updateMap(kartId(), { stjerneminner: [...stjerner.value] })
    } catch (e) {
      console.warn('[stjerneminne] kunne ikke lagre:', e?.message ?? e)
    }
  }

  function ensureRingDef(svg) {
    if (svg.querySelector('#stjerne-ring-sym')) return
    let defs = svg.querySelector('defs')
    if (!defs) { defs = document.createElementNS(NS, 'defs'); svg.insertBefore(defs, svg.firstChild) }
    const sym = document.createElementNS(NS, 'symbol')
    sym.setAttribute('id', 'stjerne-ring-sym')
    sym.setAttribute('viewBox', '-1 -1 2 2')
    const c = document.createElementNS(NS, 'circle')
    c.setAttribute('cx', '0'); c.setAttribute('cy', '0'); c.setAttribute('r', '0.86')
    c.setAttribute('fill', 'none')
    c.setAttribute('stroke', 'currentColor')
    c.setAttribute('stroke-width', '0.13')
    sym.appendChild(c)
    defs.appendChild(sym)
    // Flata bak ringen: en gul vask som finnes også i det øyeblikket pulsene
    // er på sitt svakeste. Egen <symbol> fordi <use> ikke kan overstyre fyllet
    // i den første.
    const flate = document.createElementNS(NS, 'symbol')
    flate.setAttribute('id', 'stjerne-flate-sym')
    flate.setAttribute('viewBox', '-1 -1 2 2')
    const f = document.createElementNS(NS, 'circle')
    f.setAttribute('cx', '0'); f.setAttribute('cy', '0'); f.setAttribute('r', '0.86')
    f.setAttribute('fill', '#ffc81f')
    flate.appendChild(f)
    defs.appendChild(flate)
  }

  function byggRing() {
    // Tre lag, samme oppskrift som trykk-ringen på himmelen (v6.2.0): ett svakt
    // FAST omriss så det alltid er noe å se når pulsene er på sitt svakeste,
    // pluss to pulser et halvt omløp i utakt. Bevegelse er det øyet finner selv
    // på et tett kart.
    //
    // Pulsen skaleres på en NESTET <g> og ikke på <use>: en gruppe uten egen
    // transform har origo i markørens eget (0,0), altså midt i symbolet, så
    // `scale()` vokser fra sentrum uten `transform-box`.
    const ring = document.createElementNS(NS, 'g')
    ring.setAttribute('class', 'stjerne-ring')
    ring.setAttribute('aria-hidden', 'true')
    // Ringen er en trykkflate-fri dekorasjon: uten dette stjeler den 8 mm
    // treff fra stien og nabomarkørene under seg.
    ring.style.pointerEvents = 'none'
    const halv = RING_MM / 2
    const lagUse = (id = 'stjerne-ring-sym') => {
      const u = document.createElementNS(NS, 'use')
      u.setAttribute('href', `#${id}`)
      u.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', `#${id}`)
      u.setAttribute('x', `-${halv}mm`); u.setAttribute('y', `-${halv}mm`)
      u.setAttribute('width', `${RING_MM}mm`); u.setAttribute('height', `${RING_MM}mm`)
      return u
    }
    const flate = lagUse('stjerne-flate-sym')
    flate.setAttribute('class', 'stjerne-ring-flate')
    ring.appendChild(flate)
    const fast = lagUse()
    fast.setAttribute('class', 'stjerne-ring-fast')
    ring.appendChild(fast)
    for (const n of [1, 2]) {
      const g = document.createElementNS(NS, 'g')
      g.setAttribute('class', `stjerne-puls stjerne-puls-${n}`)
      g.appendChild(lagUse())
      ring.appendChild(g)
    }
    return ring
  }

  /**
   * Synk ringene i kart-SVG-en med lista. Kalles etter kart-last, etter at et
   * kulturminne-lag er bygget (de kommer asynkront, lenge etter lasten) og ved
   * temabytte.
   */
  function merkAlle() {
    const svg = svgHostRef.value?.querySelector('svg')
    if (!svg) return
    const farge = stjerneRingFarge(!!(isDark?.value ?? isDark))
    for (const [velger, kilde] of [
      ['[data-kulturminne-id]', KILDE_BRUKER],
      ['[data-fredet-id]', KILDE_FREDET],
    ]) {
      for (const el of svg.querySelectorAll(velger)) {
        const nokkel = minneNokkel(kilde, el.getAttribute(velger.slice(1, -1)))
        const paa = harStjerne(stjerner.value, nokkel)
        const finnes = el.querySelector(':scope > .stjerne-ring')
        if (!paa) { finnes?.remove(); continue }
        if (!finnes) {
          ensureRingDef(svg)
          // Ringen legges FØRST i markøren, altså under symbolet: et omriss
          // oppå diamanten ville skjult prikken som skiller de fem kategoriene.
          el.insertBefore(byggRing(), el.firstChild)
        }
        const ring = el.querySelector(':scope > .stjerne-ring')
        ring.style.color = farge
        settRingSkala(ring)
      }
    }
    // «Lagret» leser navnene av markørene, og lagene bygges asynkront.
    tegnet.value++
  }

  // Attributtet og ikke CSS-`transform`: det skalerer i markørens eget
  // koordinatrom, rundt symbolets midte, uten å avhenge av `transform-box`.
  function settRingSkala(ring) {
    if (skala === 1) ring.removeAttribute('transform')
    else ring.setAttribute('transform', `scale(${skala})`)
  }

  /**
   * Hold ringen på en lesbar skjermstørrelse (`stjerneRingSkala`). Kalles når
   * zoomen har SATT seg, aldri per frame: skrivingen gjør kartlaget skittent.
   */
  function settZoom(pxPerM) {
    const ny = Math.round(stjerneRingSkala(pxPerM) * 100) / 100
    if (ny === skala) return
    skala = ny
    const svg = svgHostRef.value?.querySelector('svg')
    if (!svg) return
    for (const ring of svg.querySelectorAll('.stjerne-ring')) settRingSkala(ring)
  }

  function elementFor(svg, nokkel) {
    const [kilde, ...rest] = nokkel.split(':')
    const attr = kilde === KILDE_FREDET ? 'data-fredet-id' : 'data-kulturminne-id'
    return svg.querySelector(`[${attr}="${CSS.escape(rest.join(':'))}"]`)
  }

  /**
   * Posisjonen til første stjernemerke i kartet, i SVG-meter. `undefined` når
   * laget det hører til ikke er bygget ennå, `null` når ingen merker står der.
   */
  function forsteIKartet() {
    const svg = svgHostRef.value?.querySelector('svg')
    if (!svg) return undefined
    // Med kartflata står bare utsnittet i DOM-en; markørene som er bakt i
    // arket leses da av hele dokumentet.
    const hele = lesSvg?.()
    const finn = (n) => elementFor(svg, n) ?? (hele ? elementFor(hele, n) : null)
    const ferdig = (n) => (n.startsWith(`${KILDE_FREDET}:`)
      ? !!svg.querySelector('#fredet-km-layer')
      : !!(svg.querySelector('[data-kulturminne-id], #km-fallback-layer') || hele?.querySelector('[data-kulturminne-id]')))
    const nokkel = forsteStjerneIKartet(stjerner.value, (n) => !!finn(n), ferdig)
    if (!nokkel) return nokkel
    const m = /translate\(\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/.exec(finn(nokkel).getAttribute('transform') || '')
    return m ? { nokkel, x: +m[1], y: +m[2] } : null
  }

  return { stjerner, antall, tegnet, kanLagre, load, erStjernet, veksle, merkAlle, settZoom, forsteIKartet }
}

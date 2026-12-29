// Høydelinja i 2D-kartet: tegning og tilstand. Regnestykket bor i lib/hoydelinje.js.
import { ref, computed, watch } from 'vue'
import { klargjorHoydedata, hoydelinjeBane } from '../lib/hoydelinje.js'
import { sampleElevation } from '../lib/demSampling.js'

const NS = 'http://www.w3.org/2000/svg'

export function useHoydelinje({ flate, mapId, ghostRects, storedDem }) {
  const hoyde = ref(null)
  const omraade = ref({ min: 0, maks: 0 })
  const aktiv = computed(() => hoyde.value !== null)
  let fliser = []
  let kildene = []
  let gruppe = null
  let bedt = 0
  let punkt = null
  let finTimer = 0
  let fine = null

  function lesFliser() {
    const kilder = [...(flate.kf.value?.hoydedata() ?? [])]
    if (!kilder.length && storedDem.value) kilder.push({ dem: storedDem.value })
    kildene = kilder
    fine = null
    fliser = kilder.map((h) => klargjorHoydedata(h.dem, h))
      .filter((f) => Number.isFinite(f.min) && f.maks - f.min > 2)
    if (!fliser.length) return false
    omraade.value = {
      min: Math.ceil(Math.min(...fliser.map((f) => f.min))) + 1,
      maks: Math.floor(Math.max(...fliser.map((f) => f.maks))) - 1,
    }
    return true
  }

  // Under draget holder det grove rutenettet følge med fingeren; når den slipper,
  // tegnes linja på nytt i høydemodellens egen oppløsning.
  function tegnFint() {
    if (!aktiv.value) return
    fine ??= kildene.map((h) => klargjorHoydedata(h.dem, { ...h, maksCeller: 1200 }))
    tegn(fine)
  }

  function tegn(kilde = fliser) {
    bedt = 0
    if (!aktiv.value) return
    if (!gruppe?.isConnected) {
      gruppe = flate.kf.value?.overlegg('hoydelinje-layer')
      if (!gruppe) return
      gruppe.setAttribute('pointer-events', 'none')
      for (const klasse of ['hoydelinje-kant', 'hoydelinje-strek']) {
        const p = document.createElementNS(NS, 'path')
        p.setAttribute('class', klasse)
        gruppe.append(p)
      }
      const prikk = document.createElementNS(NS, 'circle')
      prikk.setAttribute('class', 'hoydelinje-prikk')
      gruppe.append(prikk)
    }
    const d = kilde.map((f) => hoydelinjeBane(f, hoyde.value)).join('')
    for (const p of gruppe.querySelectorAll('path')) p.setAttribute('d', d)
    const prikk = gruppe.lastElementChild
    prikk.style.display = punkt?.moh === hoyde.value ? '' : 'none'
    if (punkt) { prikk.setAttribute('cx', punkt.x); prikk.setAttribute('cy', punkt.y) }
    settStrek()
  }

  // Fliser kommer og går mens man panorerer (arkRekkevidde.js).
  function folgFlisene() {
    settStrek()
    if (!aktiv.value) return
    const naa = [...(flate.kf.value?.hoydedata() ?? [])]
    if (!naa.length || (naa.length === kildene.length && naa.every((h, i) => h.dem === kildene[i].dem))) return
    if (lesFliser()) tegnFint()
  }

  function settStrek() {
    const k = flate.kf.value?.pxPerM
    if (!gruppe || !k) return
    gruppe.style.setProperty('--px', `${1 / k}px`)
    gruppe.querySelector('circle')?.setAttribute('r', 7 / k)
  }
  flate.pa('ro', folgFlisene)

  // Én regning per bilde, uansett hvor fort fingeren går.
  watch(hoyde, () => {
    clearTimeout(finTimer)
    if (!aktiv.value) return
    bedt ||= requestAnimationFrame(() => tegn())
    finTimer = setTimeout(tegnFint, 260)
  })

  /** Et trykk i kartet flytter linja dit. */
  function velgPunkt(x, y) {
    for (const h of kildene) {
      const moh = sampleElevation(h.dem, x - (h.dx ?? 0), y - (h.dy ?? 0))
      if (Number.isFinite(moh)) return start(moh, { x, y })
    }
    return false
  }

  function start(moh, sted = null) {
    if (!lesFliser()) return false
    const { min, maks } = omraade.value
    const ny = Math.min(maks, Math.max(min, Math.round(moh)))
    punkt = sted && { ...sted, moh: ny }
    if (ny === hoyde.value) tegn(fine ?? fliser)
    hoyde.value = ny
    return true
  }

  function avslutt() {
    clearTimeout(finTimer)
    hoyde.value = null
    punkt = null
    gruppe?.remove()
    gruppe = null
    fliser = []
    kildene = []
    fine = null
  }

  watch(mapId, avslutt)
  watch(ghostRects, () => {
    if (aktiv.value && lesFliser()) tegnFint()
  })

  return { hoydelinje: hoyde, hoydelinjeAktiv: aktiv, hoydelinjeOmraade: omraade, startHoydelinje: start, avsluttHoydelinje: avslutt, velgHoydelinjePunkt: velgPunkt }
}

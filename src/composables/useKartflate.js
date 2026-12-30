// Kartflata (lib/kartflate) som Vue-refer: scale, translateX, translateY og
// rotation er et speil av kameraet, og en skriving til dem flytter det.

import { ref, shallowRef, customRef, onBeforeUnmount } from 'vue'
import { apneKartflate } from '../lib/kartflate/kartflate.js'

const ANIM_MS = 200

export function useKartflate({ wrapperRef, lagRef, vippLov = () => false }) {
  const kf = shallowRef(null)
  // Aktiv flis som HELT dokument i filas form, løsrevet. Det som skal lese hele
  // arket (søk, stinett) leser her: i DOM-en står bare utsnittet.
  const lesedok = shallowRef(null)
  const animating = ref(false)
  const isGesturing = ref(false)
  const lyttere = { trykk: new Set(), ro: new Set(), endring: new Set(), montert: new Set(), relieff: new Set(), vipp: new Set() }
  let program = false

  function speil(felt, start) {
    let verdi = start
    let varsle = () => {}
    const r = customRef((track, trigger) => {
      varsle = trigger
      return {
        get() { track(); return verdi },
        set(v) {
          if (v === verdi || !Number.isFinite(v)) return
          verdi = v
          trigger()
          const k = kf.value?.kamera
          if (!k) return
          k.settTransform({ s: scale.value, tx: translateX.value, ty: translateY.value, grader: rotation.value })
          les()
        },
      }
    })
    r.fraKamera = (v) => { if (v !== verdi) { verdi = v; varsle() } }
    return r
  }

  const scale = speil('s', 1)
  const translateX = speil('tx', 0)
  const translateY = speil('ty', 0)
  const rotation = speil('grader', 0)

  // Hvor langt arket er vippet (0–1). Skjermpunkter regnes med den i tillegg til
  // de fire over.
  const vipp = ref(0)
  // Der vippen ender: knappene bytter med en gang, også mens arket reiser seg.
  const skraa = ref(false)

  function skrivSpeil(t) {
    scale.fraKamera(t.s)
    translateX.fraKamera(t.tx)
    translateY.fraKamera(t.ty)
    rotation.fraKamera(t.grader)
    vipp.value = kf.value.kamera.vippVed(t.s)
  }

  function les() {
    const k = kf.value?.kamera
    if (!k) return
    skrivSpeil(k.transform)
    skraa.value = k.vippMaal > 0
  }

  // En programmatisk flytting setter speilet til MÅLET med en gang, som en
  // CSS-overgang gjorde: den som leser scale rett etter panTo, får sluttverdien.
  function fly(valg) {
    const k = kf.value?.kamera
    if (!k) return
    program = true
    animating.value = true
    skrivSpeil(k.gaTil({ ms: ANIM_MS, ...valg }))
  }

  function koble(flate) {
    const k = flate.kamera
    k.vippLov = () => vippLov()
    k.paVipp = () => { for (const fn of lyttere.vipp) fn() }
    k.paStart = () => { if (!program) isGesturing.value = true }
    flate.pa('endring', () => {
      if (program) {
        if (k.anim) return
        program = false
        animating.value = false
        if (k.pekere.size) isGesturing.value = true
      }
      les()
      for (const fn of lyttere.endring) fn()
    })
    flate.pa('ro', () => {
      program = false
      animating.value = false
      isGesturing.value = false
      les()
      for (const fn of lyttere.ro) fn()
    })
    for (const type of ['trykk', 'montert', 'relieff']) {
      flate.pa(type, (data) => { for (const fn of lyttere[type]) fn(data) })
    }
  }

  /**
   * Monterer et ark. `rot` er den parsede kartfila; den beholdes som lesedokument
   * og kartflata får en kopi. Med `bytt` byttes aktiv flis i flata som alt står
   * (terreng → fullt ark), og kameraet blir der det er.
   */
  function monter(rot, { id, bytt = false, dem = null, ...valg }) {
    const detaljLag = [...rot.querySelectorAll('[data-detail="1"]')]
    for (const g of detaljLag) g.remove()
    lesedok.value = rot
    const kopi = rot.cloneNode(true)
    if (bytt && kf.value) {
      kf.value.byttArk(kopi, { dem })
    } else {
      kf.value?.lukk()
      lagRef.value.style.transformOrigin = '0 0'
      const flate = apneKartflate({ flate: wrapperRef.value, lag: lagRef.value, svg: kopi, id, dem, taster: false, ...valg })
      kf.value = flate
      // Håndtak for diagnose og røyktest (scripts/royk-kartflate.mjs måler
      // monteringen gjennom det). Appen selv leser det ikke.
      lagRef.value.kartflate = flate
      koble(flate)
    }
    les()
    return { svg: kf.value.svg, detaljLag }
  }

  function lukk() {
    kf.value?.lukk()
    if (lagRef.value) delete lagRef.value.kartflate
    kf.value = null
    lesedok.value = null
  }
  onBeforeUnmount(lukk)

  function panTo(vbX, vbY, { targetScale = scale.value, focusX, focusY, keepRotation = false } = {}) {
    const k = kf.value?.kamera
    if (!k) return
    fly({ x: vbX, y: vbY, s: targetScale, r: keepRotation ? k.r : k.nord, px: focusX ?? k.W / 2, py: focusY ?? k.H / 2 })
  }

  function reset() {
    const k = kf.value?.kamera
    if (k) fly({ x: k.breddeM / 2, y: k.hoydeM / 2, s: 1, r: k.nord })
  }

  function rotateTo(grader, { animer = false } = {}) {
    fly({ r: (grader * Math.PI) / 180, ms: animer ? ANIM_MS : 0 })
  }

  function zoomTil(s) {
    if (Number.isFinite(s)) fly({ s })
  }

  const zoomIn = () => zoomTil(scale.value * 1.5)
  const zoomOut = () => zoomTil(scale.value / 1.5)

  function zoomGrenser() {
    const k = kf.value?.kamera
    return k ? { min: k.gulv, maks: k.tak } : { min: 0.5, maks: 60 }
  }

  /** Det kartet viser nå, i en form 3D-kameraet kan åpne fra. */
  function blikk() {
    const k = kf.value?.kamera
    return k ? { x: k.cx, y: k.cy, pxPerM: k.pxPerM, r: k.r, vipp: k.vipp } : null
  }

  function settBlikk({ x, y, pxPerM, r }) {
    const k = kf.value?.kamera
    if (k) fly({ x, y, r, s: Math.min(k.tak, Math.max(k.gulv, pxPerM / k.fit)), ms: 0 })
  }

  function settVipp(v, ms) {
    kf.value?.kamera.vippTil(v, ms)
    les()
  }

  /** Lytter på kartflatas hendelser på tvers av ark som åpnes og lukkes. */
  function pa(type, fn) {
    lyttere[type].add(fn)
    return () => lyttere[type].delete(fn)
  }

  return {
    kf, lesedok, monter, lukk, pa,
    scale, translateX, translateY, rotation, vipp, skraa, animating, isGesturing,
    reset, zoomIn, zoomOut, zoomTil, zoomGrenser, panTo, rotateTo, blikk, settBlikk, settVipp,
  }
}

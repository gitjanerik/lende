import { shallowRef } from 'vue'

const HOLD_MS = 450
const HOVER_MS = 350
const FORLAT_MS = 150
const FLYTT_PX = 10
const ID = 'lende-hjelpeboble'

/** Boblen som vises nå: { el, tekst }, eller null. Tegnes av HjelpeBoble.vue. */
export const hjelpeboble = shallowRef(null)

const tekster = new WeakMap()
let timer = 0

// Fokus et klikk eller et skript har flyttet, skal ikke vise boblen.
let sistTastatur = false
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', () => { sistTastatur = true }, true)
  window.addEventListener('pointerdown', () => { sistTastatur = false }, true)
}

function vent(ms, fn) {
  clearTimeout(timer)
  timer = setTimeout(fn, ms)
}

function onEscape(e) {
  if (e.key !== 'Escape') return
  // Første Escape lukker boblen, ikke dialogen den står i.
  e.stopPropagation()
  skjulHjelp()
}
function onTrykkUtenfor(e) {
  if (!hjelpeboble.value?.el.contains(e.target)) skjulHjelp()
}

/** Med `ms` forsvinner boblen av seg selv, uten står den til noe skjuler den. */
export function visHjelp(el, ms = 0) {
  const tekst = tekster.get(el)
  if (!tekst || !el.isConnected) return
  skjulHjelp()
  hjelpeboble.value = { el, tekst }
  if (tekst !== el.getAttribute('aria-label')) el.setAttribute('aria-describedby', ID)
  window.addEventListener('keydown', onEscape, true)
  window.addEventListener('pointerdown', onTrykkUtenfor, true)
  if (ms) vent(ms, skjulHjelp)
}

export function skjulHjelp() {
  clearTimeout(timer)
  hjelpeboble.value?.el.removeAttribute('aria-describedby')
  hjelpeboble.value = null
  window.removeEventListener('keydown', onEscape, true)
  window.removeEventListener('pointerdown', onTrykkUtenfor, true)
}

export const holdHjelp = () => clearTimeout(timer)
export const slippHjelp = () => vent(FORLAT_MS, skjulHjelp)

export const lesetidMs = (tekst) => Math.max(1800, tekst.length * 65)

/**
 * `v-hjelp="'tekst'"` på en knapp: teksten vises ved mouseover, tastaturfokus og
 * langt trykk. Et langt trykk viser bare teksten, det utløser ikke knappen.
 */
export const vHjelp = {
  created(el, { value }) {
    tekster.set(el, value)
    let start = null
    let slukKlikk = false
    let svever = false

    const avbryt = () => { start = null; clearTimeout(timer) }

    // En knapp som dukker opp under en musepeker som ligger stille, er ikke
    // pekt på: boblen venter til musa faktisk flytter seg.
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || svever || !(e.movementX || e.movementY)) return
      svever = true
      vent(HOVER_MS, () => visHjelp(el))
    })
    el.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return
      svever = false
      slippHjelp()
    })
    el.addEventListener('pointerdown', (e) => {
      slukKlikk = false
      skjulHjelp()
      if (e.pointerType === 'mouse') return
      start = [e.clientX, e.clientY]
      vent(HOLD_MS, () => {
        slukKlikk = true
        visHjelp(el)
      })
    })
    el.addEventListener('pointermove', (e) => {
      if (start && !slukKlikk && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > FLYTT_PX) avbryt()
    })
    const slipp = () => {
      if (!start) return
      avbryt()
      if (!slukKlikk) return
      vent(lesetidMs(tekster.get(el) ?? ''), skjulHjelp)
      // Klikket etter et langt trykk kommer straks eller ikke i det hele tatt.
      setTimeout(() => { slukKlikk = false }, 350)
    }
    el.addEventListener('pointerup', slipp)
    el.addEventListener('pointercancel', slipp)
    el.addEventListener('click', (e) => {
      if (!slukKlikk) { skjulHjelp(); return }
      slukKlikk = false
      e.preventDefault()
      e.stopImmediatePropagation()
    }, true)
    el.addEventListener('contextmenu', (e) => { if (start || slukKlikk) e.preventDefault() })
    el.addEventListener('focus', () => { if (sistTastatur && el.matches(':focus-visible')) visHjelp(el) })
    el.addEventListener('blur', () => { if (hjelpeboble.value?.el === el) skjulHjelp() })
  },
  mounted(el) {
    el.style.touchAction = 'manipulation'
    el.style.userSelect = 'none'
    el.style.webkitUserSelect = 'none'
    el.style.webkitTouchCallout = 'none'
  },
  updated(el, { value }) {
    if (tekster.get(el) === value) return
    tekster.set(el, value)
    if (hjelpeboble.value?.el === el) hjelpeboble.value = { el, tekst: value }
  },
  beforeUnmount(el) {
    if (hjelpeboble.value?.el === el) skjulHjelp()
  },
}

// Vakt mot kart som låser appen.
//
// Lende åpner sist brukte kart ved oppstart. Henger det, kommer man seg ikke ut:
// hver omstart åpner det samme kartet. Mens et kart er åpent, står det derfor et
// merke i localStorage som fornyes hvert andre sekund og fjernes når appen lukkes
// eller legges bort. Et gammelt merke ved oppstart betyr at forrige økt døde.
import { logPerf } from './perfLog.js'

const MERKE = 'lende-frys-merke'
const PENDING = 'lende-boot-pending'
// Et ferskere merke kan være en annen fane som lever.
export const DOD_ETTER_MS = 5000
const LANGT_BILDE_MS = 1500
const INGEN_BILDER_MS = 5000
const ROLIG_ETTER_MS = 6000
const MAKS_LINJER = 20

let kart = null
let steg = ''
let trykk = ''
let klarSiden = 0
let linjer = 0
let sisteMerke = 0
let bedtOmBilde = 0
let meldtIngenBilder = false
let forrige

const lager = () => { try { return globalThis.localStorage ?? null } catch { return null } }
const synlig = () => globalThis.document?.visibilityState !== 'hidden'

/** Merket fra en økt som ikke lever lenger, eller null. */
export function tolkMerke(raa, naa) {
  try {
    const m = JSON.parse(raa)
    return m?.id && Number.isFinite(m.t) && naa - m.t > DOD_ETTER_MS ? m : null
  } catch { return null }
}

/** Øverste funksjoner i et langt bilde: «navn@fil:tegn ms». */
export function skriptLinje(skript = []) {
  return [...skript].sort((a, b) => b.duration - a.duration).slice(0, 3)
    .map((s) => `${s.sourceFunctionName || s.invoker || '?'}@${(s.sourceURL ?? '').split('/').pop()}:${s.sourceCharPosition ?? '?'} ${Math.round(s.duration)}ms`)
    .join(', ')
}

/** Kartet som låste forrige økt: `{ id, navn, steg }` eller null. Leses én gang per oppstart. */
export function forrigeFrys() {
  if (forrige !== undefined) return forrige
  forrige = null
  try {
    const m = tolkMerke(lager()?.getItem(MERKE), Date.now())
    if (m) {
      forrige = m
      lager().removeItem(MERKE)
      logPerf(`[frys] forrige økt svarte ikke | «${m.navn ?? m.id}» | ${m.steg} | trykk: ${m.trykk || '-'} | ${m.info ?? ''}`)
    }
  } catch { /* uten lager er det ingen vakt */ }
  return forrige
}

/** Kartet skal ikke åpnes av seg selv: det låste forrige økt, eller rakk aldri å bli klart. */
export function skalIkkeGjenopptas(id) {
  if (forrigeFrys()?.id === id) return true
  try {
    if (lager()?.getItem(PENDING) !== id) return false
    lager().removeItem(PENDING)
  } catch { return false }
  forrige = { id }
  logPerf(`[frys] forrige gjenopptak av ${id} ble aldri ferdig`)
  return true
}

function skrivMerke() {
  if (!kart || !synlig()) return
  sisteMerke = Date.now()
  try { lager()?.setItem(MERKE, JSON.stringify({ ...kart, steg, trykk, t: sisteMerke })) } catch { /* fullt lager */ }
}

function ryddMerke() {
  try {
    lager()?.removeItem(MERKE)
    lager()?.removeItem(PENDING)
  } catch { /* noop */ }
}

function meld(tekst) {
  if (linjer++ < MAKS_LINJER) logPerf(`[frys] ${tekst} | ${steg || 'utenfor kart'} | trykk: ${trykk || '-'} | ${kart?.info ?? ''}`)
}

export function settKart(id, navn = null) {
  kart = { id, navn }
  steg = 'åpner'
  klarSiden = 0
  skrivMerke()
}

export function settSteg(nytt, info) {
  if (!kart) return
  steg = nytt
  if (info) kart.info = info
  klarSiden = nytt === 'i bruk' ? Date.now() : 0
  skrivMerke()
}

export function slippKart(id) {
  if (kart?.id !== id) return
  kart = null
  steg = ''
  ryddMerke()
}

const bildeStaar = () => bedtOmBilde && Date.now() - bedtOmBilde > INGEN_BILDER_MS

export function startFrysvakt() {
  forrigeFrys()
  let harLoaf = false
  try {
    harLoaf = PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')
    if (harLoaf) {
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) {
          if (e.duration >= LANGT_BILDE_MS) meld(`${(e.duration / 1000).toFixed(1)} s | ${skriptLinje(e.scripts) || 'ingen skript (layout/maling)'}`)
        }
      }).observe({ type: 'long-animation-frame', buffered: true })
    }
  } catch { /* eldre nettleser: taktmåleren under tar over */ }

  let sisteTikk = Date.now()
  setInterval(() => {
    const naa = Date.now()
    const hull = naa - sisteTikk - 1000
    sisteTikk = naa
    if (!synlig()) return
    if (!harLoaf && hull >= LANGT_BILDE_MS) meld(`${(hull / 1000).toFixed(1)} s`)
    if (!bedtOmBilde) {
      bedtOmBilde = naa
      requestAnimationFrame(() => { bedtOmBilde = 0; meldtIngenBilder = false })
    } else if (bildeStaar() && !meldtIngenBilder) {
      meldtIngenBilder = true
      meld('skjermen tegner ikke, men koden går')
    }
    // Står skjermen stille, skal merket bli gammelt.
    if (naa - sisteMerke >= 2000 && !bildeStaar()) skrivMerke()
    if (klarSiden && naa - klarSiden > ROLIG_ETTER_MS) {
      klarSiden = 0
      try { lager()?.removeItem(PENDING) } catch { /* noop */ }
    }
  }, 1000)

  // Uten et kart er merket en annen fanes.
  const borte = () => { if (kart && !bildeStaar()) ryddMerke() }
  addEventListener('pagehide', borte)
  addEventListener('pageshow', skrivMerke)
  document.addEventListener('visibilitychange', () => {
    if (!synlig()) return borte()
    bedtOmBilde = 0
    sisteTikk = Date.now()
    skrivMerke()
  })
  addEventListener('pointerdown', (e) => {
    const knapp = e.target?.closest?.('button,a,[role="button"]')
    trykk = knapp ? (knapp.getAttribute('aria-label') || knapp.textContent || '').trim().slice(0, 40) : 'kartet'
  }, { capture: true, passive: true })
}

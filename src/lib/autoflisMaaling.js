// Feltmåling før autofliser (v10.1.0, docs/PLAN_V10.md): hvor ofte treffer
// regelen «en arkkant i bildet og kartet i ro» (lib/naboVarming.js) en flis
// brukeren siden bestiller med en lende-pil? Ingenting bygges av dette — det
// teller bare, og Utvikler-fana viser tallene.
//
// `foreslatt` er flisene regelen har pekt på og som ikke er bygd ennå. Bygges
// en av dem, er det et treff; resten er fliser autofliser ville bygd uten at
// noen ba om dem.

export const MAALING_NOKKEL = 'lende-autoflis-maaling'
const MAKS_VENTENDE = 400

const tom = () => ({ foreslatt: 0, bygd: 0, treff: 0, venter: [] })

function lager() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null } catch { return null }
}

export function lesMaaling(l = lager()) {
  try {
    const m = JSON.parse(l?.getItem(MAALING_NOKKEL) ?? 'null')
    if (!m || !Array.isArray(m.venter)) return tom()
    return { foreslatt: m.foreslatt | 0, bygd: m.bygd | 0, treff: m.treff | 0, venter: m.venter }
  } catch { return tom() }
}

function skriv(m, l) {
  try { l?.setItem(MAALING_NOKKEL, JSON.stringify(m)) } catch { /* fullt eller sperret */ }
  return m
}

/** Regelen pekte på disse flisene. Hver flis telles én gang til den er bygd. */
export function tellForeslatt(nokler, l = lager()) {
  const m = lesMaaling(l)
  const nye = [...new Set(nokler)].filter(n => !m.venter.includes(n))
  if (!nye.length) return m
  m.foreslatt += nye.length
  m.venter = [...m.venter, ...nye].slice(-MAKS_VENTENDE)
  return skriv(m, l)
}

/** Brukeren bestilte disse flisene med en pil. */
export function tellBygd(nokler, l = lager()) {
  const m = lesMaaling(l)
  const sett = [...new Set(nokler)]
  if (!sett.length) return m
  m.bygd += sett.length
  m.treff += sett.filter(n => m.venter.includes(n)).length
  m.venter = m.venter.filter(n => !sett.includes(n))
  return skriv(m, l)
}

export function nullstillMaaling(l = lager()) {
  try { l?.removeItem(MAALING_NOKKEL) } catch { /* sperret */ }
  return tom()
}

/** «12 foreslått · 5 bygd · 3 treff», eller null før noe er talt. */
export function maalingTekst(m) {
  if (!m || (!m.foreslatt && !m.bygd)) return null
  return `${m.foreslatt} foreslått · ${m.bygd} bygd · ${m.treff} treff`
}

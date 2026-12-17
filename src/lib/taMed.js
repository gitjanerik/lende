// «Ta med i fila»: hva av brukerens eget innhold som følger med når kartet
// forlater appen — som bilde (SVG/PNG/PDF/utskrift), som GPX, eller som
// .lendekart-fil. Ett valg per kart, delt av Eksport-fana og nedlastingen i
// «Mine kart», så de to veiene gir samme fil.
//
// Standardene er bestilt (docs/UX_LAGREDE_STIER.md §7): stier og stjerner er
// kuratering og følger med, stedsmerker og GPS-spor er en dagbok og gjør det
// ikke før brukeren ber om det.

export const TA_MED_STANDARD = Object.freeze({
  stier: true,
  stedsmerker: false,
  stjerner: true,
  spor: false,
  // null = de stiene som er synlige i kartet. En liste = nøyaktig disse.
  stiIder: null,
})

const NOKKEL = (kartId) => `lende-ta-med:${kartId}`

/** Fyll ut et (delvis) lagret valg med standardene. */
export function normaliserTaMed(v) {
  const ut = { ...TA_MED_STANDARD }
  if (!v || typeof v !== 'object') return ut
  for (const k of ['stier', 'stedsmerker', 'stjerner', 'spor']) {
    if (typeof v[k] === 'boolean') ut[k] = v[k]
  }
  if (Array.isArray(v.stiIder)) ut.stiIder = v.stiIder.filter((s) => typeof s === 'string')
  return ut
}

export function lesTaMed(kartId, lager = globalThis.localStorage) {
  if (!kartId) return normaliserTaMed(null)
  try { return normaliserTaMed(JSON.parse(lager?.getItem(NOKKEL(kartId)) ?? 'null')) } catch { return normaliserTaMed(null) }
}

export function lagreTaMed(kartId, v, lager = globalThis.localStorage) {
  if (!kartId) return
  try { lager?.setItem(NOKKEL(kartId), JSON.stringify(normaliserTaMed(v))) } catch { /* noop */ }
}

/** Stiene valget omfatter, i lagret rekkefølge. */
export function valgteStier(stier, taMed) {
  const v = normaliserTaMed(taMed)
  if (!v.stier || !Array.isArray(stier)) return []
  if (v.stiIder) return stier.filter((s) => v.stiIder.includes(s.id))
  return stier.filter((s) => s.synlig !== false)
}

/** Er stien hake-av i valget? Samme regel som valgteStier, for én sti. */
export function stiErValgt(sti, taMed) {
  const v = normaliserTaMed(taMed)
  if (!v.stiIder) return sti?.synlig !== false
  return v.stiIder.includes(sti?.id)
}

/**
 * Hak én sti av eller på. Første gang låses den implisitte «de synlige» til en
 * eksplisitt liste, så et senere vis/skjul i kartet ikke flytter filvalget.
 */
export function veksleStiValg(stier, taMed, id) {
  const v = normaliserTaMed(taMed)
  const naa = v.stiIder ?? (stier ?? []).filter((s) => s.synlig !== false).map((s) => s.id)
  const stiIder = naa.includes(id) ? naa.filter((x) => x !== id) : [...naa, id]
  return { ...v, stiIder }
}

export const erStedsmerke = (a) => String(a?.isomCode) === '999'

/**
 * Kart-recorden slik den skal pakkes i en .lendekart-fil. Returnerer også
 * `medtatt`, lista leseren bruker for å slippe de personlige feltene inn igjen.
 * Ren: rører ikke `kart`.
 */
export function filtrerForPakke(kart, taMed) {
  const v = normaliserTaMed(taMed)
  const ut = { ...kart }
  const medtatt = []
  const stier = valgteStier(kart?.stier, v)
  if (stier.length) ut.stier = stier
  else delete ut.stier
  if (!v.stjerner) delete ut.stjerneminner
  const merker = v.stedsmerker ? (kart?.annotations ?? []).filter(erStedsmerke) : []
  if (merker.length) { ut.annotations = merker; medtatt.push('stedsmerker') } else delete ut.annotations
  const spor = v.spor && Array.isArray(kart?.tracks) ? kart.tracks : []
  if (spor.length) { ut.tracks = spor; medtatt.push('spor') } else { delete ut.tracks; delete ut.trackStyle }
  return { kart: ut, medtatt }
}

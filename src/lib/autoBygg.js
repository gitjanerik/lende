// Autofliser (v10.1.0, docs/PLAN_V10.md): skal en rad eller kolonne bygges uten
// et trykk? Regelen er ren; useMapExtend eier timeren og byggingen. Den bygger
// det pila i samme retning ville bygd, så arket holder seg firkantet.
export const AUTO_VENT_MS = 2500
// En rad på et bredt ark er mange fliser ingen har bedt om: da bygger pila.
export const AUTO_MAKS_FLISER = 4
export const AUTO_MAKS_OKT = 12

/**
 * @param {object} inn
 * @param {boolean} inn.pa        preferansen
 * @param {boolean} inn.pause     brukeren avbrøt et autobygg i denne økta
 * @param {boolean} inn.rort      kartet er flyttet siden forrige autobygg
 * @param {{ dir: string, nokler: string[], plass: boolean }[]} inn.kandidater
 *   retningene varme-regelen peker på, med flisene pila ville bygd
 * @param {{ has(n: string): boolean }} inn.varmet
 * @param {number} inn.bygdIOkta
 * @returns {string|null} retningen som skal bygges
 */
export function velgAutoBygg({ pa, pause = false, rort = true, kandidater = [], varmet, bygdIOkta = 0,
  maksFliser = AUTO_MAKS_FLISER, maksOkt = AUTO_MAKS_OKT } = {}) {
  if (!pa || pause || !rort) return null
  for (const k of kandidater) {
    const n = k.nokler.length
    if (!n || n > maksFliser || !k.plass) continue
    if (bygdIOkta + n > maksOkt) continue
    if (!k.nokler.every((nk) => varmet.has(nk))) continue
    return k.dir
  }
  return null
}

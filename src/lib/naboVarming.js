// Hvilke nabofliser skal varmes (OSM-fliser + probe-DEM i cache) før brukeren
// har trykket på en lende-pil? Ingenting BYGGES her — pilene er fortsatt den
// eneste veien til en ny flis. Regelen er ren; useMapExtend eier timeren.

export const VARM_VENT_MS = 1500
// Tak per runde: en rad eller kolonne på et stort ark kan være åtte fliser,
// og dette er nedlasting brukeren ikke har bedt om.
export const VARM_MAKS_FLISER = 4

const KARDINALE = ['N', 'E', 'S', 'W']

/**
 * @param {{ naere: string[], hover: string|null, oversikt: boolean }} inn
 *   naere = retninger der håndtaket står på arkkanten i bildet (ikke dokket)
 * @returns {string[]} retninger som skal varmes, viktigst først
 */
export function velgVarmeRetninger({ naere = [], hover = null, oversikt = false } = {}) {
  // Et håndtak man holder på er et uttrykt ønske, også et hjørne.
  if (hover) return [hover]
  // Ser man hele arket, er alle kantene i bildet og ingen av dem er en retning.
  if (oversikt) return []
  const kardinale = KARDINALE.filter(d => naere.includes(d))
  return kardinale.length > 2 ? [] : kardinale
}

export function bboxNokkel(b) {
  return `${b.minE}_${b.minN}_${b.maxE}_${b.maxN}`
}

/** De første `maks` flisene som ikke alt er varmet eller under varming. */
export function plukkVarmeFliser(bbokser, kjent, maks = VARM_MAKS_FLISER) {
  const ut = []
  for (const b of bbokser) {
    if (ut.length >= maks) break
    const n = bboxNokkel(b)
    if (kjent.has(n) || ut.some(u => bboxNokkel(u) === n)) continue
    ut.push(b)
  }
  return ut
}

/** Kan flisene bygges uten nett? Bare når alle er varmet i denne økta. */
export function alleVarmet(bbokser, varmet) {
  return bbokser.length > 0 && bbokser.every(b => varmet.has(bboxNokkel(b)))
}

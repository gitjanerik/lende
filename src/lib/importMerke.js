// Merkelappen «Mine kart» setter på kart som kom utenfra. `importertFra` uten
// `type` er en .lendekart-fil (kartImport), som fantes før de to andre.

/** @returns {{tekst: string, tittel: string}|null} */
export function importMerke(importertFra) {
  if (!importertFra) return null
  if (importertFra.type === 'gpx') {
    const kilde = importertFra.kilde
    return {
      tekst: kilde ? `Tur fra ${kilde}` : 'Importert tur',
      tittel: kilde ? `Importert GPX-tur fra ${kilde}` : 'Importert fra en GPX-fil',
    }
  }
  return {
    tekst: 'Delt kart',
    tittel: importertFra.type === 'lenke' ? 'Laget fra en delt lenke' : 'Importert fra en delt kartfil',
  }
}

// Overleveringen fra kartbyggeren til kartvisningen. Står utenfor createMapFlow så
// visningen kan spørre uten å laste byggeren.

// Terreng-først: resten av byggingen går videre som en promise per kart-id, og
// MapView tegner på nytt når den er ferdig.
const mapFinalizers = new Map()

export function registrerFinalize(id, promise) { mapFinalizers.set(id, promise) }

export function consumeMapFinalize(id) {
  const p = mapFinalizers.get(id)
  mapFinalizers.delete(id)
  return p ?? null
}

// Entryen som nettopp ble bygget, så MapView slipper å lese 1–5 MB tilbake fra
// IndexedDB. Bare én plass: et kart som aldri hentes, skal ikke holde på minnet.
let ferskEntry = null

export function registrerEntry(id, entry) { ferskEntry = { id, entry } }

export function consumeMapEntry(id) {
  if (ferskEntry?.id !== id) return null
  const { entry } = ferskEntry
  ferskEntry = null
  return entry
}

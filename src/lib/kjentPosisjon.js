// Posisjonen appen kan bruke UTEN å utløse et tillatelsesspørsmål.
let aktivFix = null

/** Settes av GPS-en på kartet mens den går, og nullstilles når den slås av. */
export function settAktivFix(fix) { aktivFix = fix }

async function erTillatt() {
  try {
    return (await navigator.permissions.query({ name: 'geolocation' })).state === 'granted'
  } catch { return false }
}

/**
 * @param {() => void} [onLeter] kalles når en ny posisjon faktisk hentes
 * @returns {Promise<{lat: number, lon: number} | null>} null når GPS er av,
 *   ikke tillatt eller ikke svarer
 */
export async function kjentPosisjon(onLeter) {
  if (aktivFix) return aktivFix
  if (typeof navigator === 'undefined' || !navigator.geolocation) return null
  if (!await erTillatt()) return null
  onLeter?.()
  return new Promise((ferdig) => {
    navigator.geolocation.getCurrentPosition(
      (p) => ferdig({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => ferdig(null),
      { enableHighAccuracy: true, maximumAge: 60000, timeout: 10000 })
  })
}

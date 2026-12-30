// Eksterne lenker for et punkt. UT.no-lenken bor i utNoLink.js.

export function gmapsUrl(lat, lon) {
  return `https://www.google.com/maps?q=${lat.toFixed(6)},${lon.toFixed(6)}`
}

/**
 * Bygg dyplenke til Kulturminnesøk for et kulturminne (UUID). Brukes som fallback
 * når API-ets eget `linkkulturminnesok`-felt mangler.
 * @param {string} id  UUID
 * @returns {string|null}
 */
export function buildKulturminnesokUrl(id) {
  return id ? `https://www.kulturminnesok.no/kart/?id=${encodeURIComponent(id)}` : null
}

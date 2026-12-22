// Er Kartverkets høydetjeneste NEDE, eller er det vi som spør feil?
//
// Røyktestene som bygger mot ekte Kartverket kan ikke bestå uten et ekte DEM,
// og en PR skal ikke stå rød fordi en tredjepart har en dårlig dag. Men en
// test som hopper over seg selv hver gang DEM-hentingen feiler, ville også
// skjult den dagen VI ødelegger forespørselen. Skillet er svaret: 5xx,
// tidsavbrudd og brutt forbindelse er tjenestens; 4xx og 200 betyr at den
// svarer, og da er en rød test vår.

import { WCS_ENDPOINTS } from '../src/lib/demFetcher.js'

export const WCS_FALT = '[DEM] Alle WCS-endpoints feilet'

/** Sa appens egen logg at alle WCS-endepunktene feilet under kjøringen? */
export const appMistetWcs = (konsoll) => (konsoll ?? []).some((l) => String(l).includes(WCS_FALT))

/** @param {{ status?: number, feil?: boolean }} utfall */
export const erNedetid = (utfall) => utfall?.feil === true || (utfall?.status ?? 0) >= 500

export function probeUrl(ep) {
  const p = new URLSearchParams({
    SERVICE: 'WCS', VERSION: '1.0.0', REQUEST: 'GetCoverage',
    COVERAGE: ep.coverage, CRS: ep.bboxCrs,
    BBOX: '578000,6633000,578080,6633080', FORMAT: 'GeoTIFF', WIDTH: '8', HEIGHT: '8',
  })
  if (ep.responseCrs) p.set('RESPONSE_CRS', ep.responseCrs)
  return `${ep.url}?${p}`
}

/**
 * Nede bare når HVERT endepunkt er det — appen klarer seg med ett.
 * @returns {Promise<boolean>}
 */
export async function kartverketNede({ hent = fetch, endepunkter = WCS_ENDPOINTS, taktMs = 20_000 } = {}) {
  if (!endepunkter?.length) return false
  const utfall = await Promise.all(endepunkter.map(async (ep) => {
    try {
      const res = await hent(probeUrl(ep), { signal: AbortSignal.timeout(taktMs) })
      return { status: res.status }
    } catch {
      return { feil: true }
    }
  }))
  return utfall.every(erNedetid)
}

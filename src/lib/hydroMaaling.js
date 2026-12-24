// NVE-stasjoner og siste måling gjennom IndexedDB-cachen (protectedAreaCache)
// før nett. Delt av målestasjons-laget og strand-søket, som MÅ treffe samme
// cache-nøkler: offline-pakkingen fyller nettopp dem.
import { fetchStationsForBbox, fetchStationLatest } from './nveHydApi.js'
import { cacheGet, cacheGetStale, cacheSet, hydroBboxKey, hydroLatestKey, TTL } from './protectedAreaCache.js'

/**
 * Stasjonslista for utsnittet. Tomt svar caches IKKE: fetchStationsForBbox
 * svelger nettfeil og returnerer [], så «ingen stasjoner» og «fikk ikke
 * kontakt» ser like ut, og en nettfeil skal ikke fryses som sannhet i 7 døgn.
 */
export async function stasjonerForBbox(bbox, apiKey = '') {
  const key = hydroBboxKey(bbox)
  const cached = await cacheGet(key)
  if (Array.isArray(cached)) return cached
  const stations = await fetchStationsForBbox(bbox, { apiKey })
  if (stations.length) cacheSet(key, stations, TTL.hydro)
  return stations
}

/**
 * Siste vannføring, vannstand og vanntemperatur for én stasjon.
 * CACHE (1 t) → NETT → GAMMEL CACHE. Siste ledd er offline-veien, og leses
 * bare når nettet kom tomhendt tilbake.
 */
export async function sisteMaalinger(stationId, apiKey = '') {
  if (!stationId) return null
  const key = hydroLatestKey(stationId)
  let latest = await cacheGet(key)
  if (latest) return latest
  latest = await fetchStationLatest({ stationId, seriesList: [
    { parameter: 1001 }, { parameter: 1000 }, { parameter: 1003 },
  ] }, { apiKey })
  if (latest && Object.keys(latest).length) {
    cacheSet(key, latest, TTL.hydroMaaling)
    return latest
  }
  return cacheGetStale(key)
}

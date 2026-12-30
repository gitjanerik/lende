// Hvor OSM-dataene til et kart kommer fra. Flisene først — de er bakt, ligger
// i R2 og svarer på sekunder — og Overpass når flisene ikke kan leses (Workeren
// nede, en bake som feilet, et manifest i en versjon klienten ikke kjenner).
// Svaret har samme form uansett; `meta.kilde` sier hvem som svarte.
//
// `kilde`: 'auto' (fliser, så Overpass), 'fliser' (bare fliser — kaster) eller
// 'overpass' (bare Overpass). Fasit og probene som MÅLER Overpass-pipelinen
// skal be om 'overpass' eksplisitt.

import { fetchOverpass } from './overpassSporring.js'
import { hentOsm } from './osmFlisKlient.js'

// Lenger enn en normal flis-henting (et 8 km-kart i Oslo er ~10 MB gzip), men
// kort nok til at Overpass fortsatt rekker fristen for N50-arket når flisene
// henger i stedet for å feile.
export const FLIS_FRIST_MS = 15000

function medFrist(signal, ms) {
  const tid = AbortSignal.timeout?.(ms)
  if (!tid) return signal
  if (!signal) return tid
  return AbortSignal.any?.([signal, tid]) ?? signal
}

export async function fetchOsm(bbox, { signal, onProgress, kilde = 'auto', flisBase, flisHent } = {}) {
  if (kilde === 'overpass') return merk(await fetchOverpass(bbox, { signal, onProgress }), 'overpass')
  try {
    onProgress?.('Henter kartdata …')
    return await hentOsm(bbox, { signal: medFrist(signal, FLIS_FRIST_MS), base: flisBase, hent: flisHent })
  } catch (e) {
    if (kilde === 'fliser' || signal?.aborted) throw e
    const flisFeil = String(e?.message ?? e)
    console.warn(`[OSM] fliser utilgjengelige (${flisFeil}) — henter fra Overpass`)
    try {
      const ut = merk(await fetchOverpass(bbox, { signal, onProgress }), 'overpass')
      ut.meta.flisFeil = flisFeil
      return ut
    } catch (o) {
      // Feiler Overpass også, skal kalleren fortsatt få vite hvorfor flisene ikke svarte.
      if (o && typeof o === 'object') o.flisFeil = flisFeil
      throw o
    }
  }
}

function merk(svar, kilde) {
  if (svar) svar.meta = { ...(svar.meta ?? {}), kilde }
  return svar
}

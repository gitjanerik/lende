// OSM-flisene gjennom en worker når den finnes, ellers rett på kalle-tråden
// (Node, headless, test). Én langlivet worker: den holder manifestet mellom
// kallene, og ingenting annet.
//
// Bare en worker som ikke lar seg STARTE gir reserve-henting på hovedtråden.
// En feil fra selve hentingen (nett, 5xx, manglende delt element) kastes
// videre uendret — `fetchOsm` skal da til Overpass, ikke prøve flisene to
// ganger.
import { hentOsmFraFliser, hentOsmManifest, OSM_FLIS_URL } from './osmFlisFetcher.js'

let worker = null
let dod = typeof Worker === 'undefined'
let nesteId = 0
const venter = new Map()

function hentWorker() {
  if (dod) return null
  if (worker) return worker
  try {
    worker = new Worker(new URL('./osmFlis.worker.js', import.meta.url), { type: 'module' })
  } catch {
    dod = true
    return null
  }
  worker.onmessage = (e) => {
    const d = e.data ?? {}
    const p = venter.get(d.id)
    if (!p) return
    venter.delete(d.id)
    if (d.ok) p.resolve(d)
    else p.reject(d.avbrutt ? new DOMException('Avbrutt', 'AbortError') : new Error(d.error ?? 'OSM-worker-feil'))
  }
  worker.onerror = () => {
    dod = true
    worker = null
    const feil = Object.assign(new Error('OSM-worker falt fra'), { workerDod: true })
    for (const { reject } of venter.values()) reject(feil)
    venter.clear()
  }
  return worker
}

function spor(type, data, signal) {
  const w = hentWorker()
  if (!w) return null
  if (signal?.aborted) return Promise.reject(new DOMException('Avbrutt', 'AbortError'))
  const id = ++nesteId
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      w.postMessage({ id, type: 'avbryt' })
      venter.delete(id)
      reject(signal.reason instanceof Error ? signal.reason : new DOMException('Avbrutt', 'AbortError'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
    const ferdig = (f) => (v) => { signal?.removeEventListener('abort', onAbort); f(v) }
    venter.set(id, { resolve: ferdig(resolve), reject: ferdig(reject) })
    w.postMessage({ id, type, ...data })
  })
}

/** Som `hentOsmFraFliser`, men parsingen og sammenslåingen går i workeren. */
export async function hentOsm(bbox, { signal, base = OSM_FLIS_URL, hent } = {}) {
  // En egen `hent` kan ikke sendes til en worker, og den som har en er selv en.
  if (hent) return hentOsmFraFliser(bbox, { signal, base, hent })
  const p = spor('hent', { bbox, base }, signal)
  if (!p) return hentOsmFraFliser(bbox, { signal, base })
  try {
    return JSON.parse((await p).json)
  } catch (e) {
    if (e?.workerDod && !signal?.aborted) return hentOsmFraFliser(bbox, { signal, base })
    throw e
  }
}

/**
 * Legg flisene for bboksen i `lende-osm`-cachen uten å levere dem. Uten Cache
 * API er det ingenting å varme. Feiler aldri.
 */
export async function varmOsm(bbox, { signal, base = OSM_FLIS_URL } = {}) {
  if (typeof caches === 'undefined') return false
  try {
    const p = spor('varm', { bbox, base }, signal)
    if (!p) return false
    await p
    return true
  } catch {
    return false
  }
}

/** Hent manifestet før noen har bedt om et kart. Feiler aldri. */
export function varmOsmManifest({ base = OSM_FLIS_URL } = {}) {
  const p = spor('manifest', { base }) ?? hentOsmManifest({ base })
  return p.then(() => true, () => false)
}

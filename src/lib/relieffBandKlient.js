// Skarpt relieff utenfor hovedtråden. Båndene er d3-contour over hele DEM-et —
// målt til 1,0–1,4 s per 8 km-flis på en telefon, og det låste kartet like
// lenge. Én langlivet worker deles av aktiv flis og naboflisene; jobbene går i
// kø der, så fem nabofliser regnes etter hverandre uten å røre skjermen.
import { buildReliefBands } from './reliefBands.js'

let worker = null
let utenWorker = typeof Worker === 'undefined'
let nesteId = 0
const venter = new Map()

// Bare lysheten sendes over: én byte per rute i stedet for fire, og bufferet
// transfereres.
export function graaKanal(shade) {
  const n = shade.cols * shade.rows
  const gra = new Uint8Array(n)
  const { rgba } = shade
  for (let i = 0; i < n; i++) gra[i] = rgba[i * 4]
  return gra
}

function synkront(shade, opts) {
  return new Promise((resolve, reject) => {
    try { resolve(buildReliefBands(shade, opts)) } catch (e) { reject(e) }
  })
}

function fallTilbake() {
  utenWorker = true
  try { worker?.terminate() } catch { /* alt borte */ }
  worker = null
  const igjen = [...venter.values()]
  venter.clear()
  for (const v of igjen) synkront(v.shade, v.opts).then(v.resolve, v.reject)
}

function hentWorker() {
  if (utenWorker) return null
  if (worker) return worker
  try {
    worker = new Worker(new URL('./relieffBand.worker.js', import.meta.url), { type: 'module' })
  } catch {
    utenWorker = true
    return null
  }
  worker.onmessage = (e) => {
    const { id, ok, bands } = e.data ?? {}
    const v = venter.get(id)
    if (!v) return
    venter.delete(id)
    if (ok) v.resolve(bands)
    else synkront(v.shade, v.opts).then(v.resolve, v.reject)
  }
  worker.onerror = fallTilbake
  worker.onmessageerror = fallTilbake
  return worker
}

/**
 * Som `buildReliefBands`, men regnet i en worker. Faller tilbake til
 * hovedtråden der workeren ikke kan lages eller faller fra.
 * @returns {Promise<Array<{d: string, fill: string, fillOpacity: number}>>}
 */
export function byggRelieffBaand(shade, opts) {
  const w = hentWorker()
  if (!w) return synkront(shade, opts)
  return new Promise((resolve, reject) => {
    const id = ++nesteId
    venter.set(id, { resolve, reject, shade, opts })
    try {
      const gra = graaKanal(shade)
      w.postMessage({ id, shade: { gra, cols: shade.cols, rows: shade.rows }, opts }, [gra.buffer])
    } catch {
      fallTilbake()
    }
  })
}

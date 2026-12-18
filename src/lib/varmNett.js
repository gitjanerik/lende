// Åpner forbindelsene et kartbygg trenger før brukeren har bedt om kartet:
// TLS-håndtrykk mot Kartverket og NVE, og OSM-manifestet (som også åpner
// forbindelsen til proxyen). En forbindelse uten trafikk lukkes etter noen
// sekunder, så lenkene settes inn på nytt for hvert kall — med en sperre, så
// en meny som åpnes og lukkes ikke blir en strøm av håndtrykk.
import { varmOsmManifest } from './osmFlisKlient.js'

export const VARM_VERTER = ['https://wcs.geonorge.no', 'https://kart.nve.no']
const SPERRE_MS = 8000
let sist = 0

export function varmKartNett() {
  if (typeof document === 'undefined') return
  const na = Date.now()
  if (na - sist < SPERRE_MS) return
  sist = na
  if (navigator.onLine === false) return
  for (const vert of VARM_VERTER) {
    document.head.querySelector(`link[data-varm="${vert}"]`)?.remove()
    const lenke = document.createElement('link')
    lenke.rel = 'preconnect'
    lenke.href = vert
    lenke.crossOrigin = 'anonymous'
    lenke.dataset.varm = vert
    document.head.appendChild(lenke)
  }
  varmOsmManifest()
}

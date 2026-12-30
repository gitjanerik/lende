import { bearingToCompass } from '../mapContext.js'
import { retningsNavn } from './himmelKompass.js'
import { isBlindStub, walkFromNode } from './pathWalk.js'

// Første kant i grafen kan være noen få meter i en sving. Retningen leses
// derfor mot et punkt et stykke fram.
const SE_FRAM_M = 80

/** Så langt må man ha gått før det finnes en vei tilbake. */
export const SNU_MIN_M = 5

const avstand = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])

/** Kompassretning i grader fra starten av en linje. SVG-y vokser sørover. */
export function retningFra(coordinates, framM = SE_FRAM_M) {
  if (!(coordinates?.length > 1)) return null
  const [x0, y0] = coordinates[0]
  let gaatt = 0
  let til = coordinates[coordinates.length - 1]
  for (let i = 1; i < coordinates.length; i++) {
    const seg = avstand(coordinates[i - 1], coordinates[i])
    if (gaatt + seg >= framM) {
      const t = (framM - gaatt) / seg
      til = coordinates[i - 1].map((v, k) => v + (coordinates[i][k] - v) * t).slice(0, 2)
      break
    }
    gaatt += seg
  }
  return ((Math.atan2(til[0] - x0, y0 - til[1]) * 180) / Math.PI + 360) % 360
}

/** Navn på valgene: åtte retninger, og seksten der to ellers heter det samme. */
export function medRetningsnavn(valg) {
  const grove = valg.map((v) => retningsNavn(v.retning))
  return valg.map((v, i) => ({
    ...v,
    navn: grove.filter((n) => n === grove[i]).length > 1 ? bearingToCompass(v.retning) : grove[i],
  }))
}

/** Grenene i et kryss, med navn på himmelretningen de går i. */
export function kryssvalg(rg, kryss) {
  return medRetningsnavn(kryss.options.map((o) => ({
    ...o,
    retning: retningFra(walkFromNode(rg, kryss.nodeId, {
      firstNodeId: o.nodeId, maxLengthM: SE_FRAM_M, hopGapM: 0,
    }).coordinates) ?? 0,
  })))
}

/** Alle veiene man kan gå fra en startnode. Tom når det bare er én. */
export function startvalg(rg, nodeId) {
  const ut = []
  rg.graph.forEachNeighbor(nodeId, (nabo) => {
    if (isBlindStub(rg, nodeId, nabo)) return
    const tur = walkFromNode(rg, nodeId, { firstNodeId: nabo })
    if (tur.nodeIds[1] !== nabo) return
    ut.push({
      nodeId: nabo,
      retning: retningFra(tur.coordinates),
      lengthM: tur.lengthM,
      isomCode: rg.graph.getEdgeAttribute(nodeId, nabo, 'isomCode') ?? null,
    })
  })
  ut.sort((a, b) => a.retning - b.retning)
  return ut.length > 1 ? medRetningsnavn(ut) : []
}

/** Veien tilbake: strekningen fram til `andel` (0–1) av turen, i motsatt retning. */
export function snuTur({ coordinates }, andel = 1) {
  let total = 0
  for (let i = 1; i < coordinates.length; i++) total += avstand(coordinates[i - 1], coordinates[i])
  const stopp = total * Math.max(0, Math.min(1, andel))
  const gaatt = [coordinates[0]]
  let m = 0
  for (let i = 1; i < coordinates.length; i++) {
    const seg = avstand(coordinates[i - 1], coordinates[i])
    if (m + seg > stopp) {
      const t = (stopp - m) / seg
      if (t > 0) gaatt.push([0, 1].map((k) => coordinates[i - 1][k] + (coordinates[i][k] - coordinates[i - 1][k]) * t))
      break
    }
    gaatt.push(coordinates[i])
    m += seg
  }
  return { coordinates: gaatt.reverse(), lengthM: stopp }
}

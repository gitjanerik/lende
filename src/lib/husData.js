// Husene i bymassen (522), lagret for 3D. 2D-kartet tegner tette klynger som én
// flate, så uten denne lista finnes det enkelte huset ikke etter bygging.
//
// Ett hus per `;`, heltall i flisas meter:
//   fem tall   x y lengde bredde grader   (rektangel, y nedover)
//   ellers     x y x y x y …              (omriss, for store bygg)

import { ringArea } from './buildingMass.js'
import { orientertRektangel } from './byggRektangel.js'
import { nestedSvgOffset } from './svgNestedOffset.js'
import { simplifyDP } from './pathUtils.js'

const MIN_AREAL_M2 = 12
export const REKTANGEL_MAKS_M2 = 500

/**
 * @param {Array<Array<[number,number]>>} ringer i flisas meter
 * @param {{widthM: number, heightM: number}} ark
 */
export function pakkHus(ringer, { widthM, heightM }) {
  const ut = []
  for (const ring of ringer) {
    const areal = ringArea(ring)
    if (areal < MIN_AREAL_M2) continue
    const r = orientertRektangel(ring)
    if (!r) continue
    // Et hus på flisekanten står i begge flisene. Midtpunktet avgjør hvem som har det.
    const [x, y] = r.senter
    if (x < 0 || y < 0 || x >= widthM || y >= heightM) continue
    if (areal < REKTANGEL_MAKS_M2) {
      // Rektangelet får husets eget areal, ellers vokser vinkelbygg inn i naboen.
      const k = Math.sqrt(areal / (r.lengde * r.bredde))
      const grader = ((Math.round((r.vinkel * 180) / Math.PI) % 180) + 180) % 180
      ut.push([x, y, Math.max(2, r.lengde * k), Math.max(2, r.bredde * k), grader].map(Math.round).join(' '))
    } else {
      const lukket = ring[0][0] === ring.at(-1)[0] && ring[0][1] === ring.at(-1)[1]
      const enkel = simplifyDP(lukket ? ring : [...ring, ring[0]], 1).slice(0, -1)
      if (enkel.length < 3) continue
      ut.push(enkel.map((p) => `${Math.round(p[0])} ${Math.round(p[1])}`).join(' '))
    }
  }
  return ut.join(';')
}

/** @returns {Array<Array<[number,number]>>} */
export function lesHus(tekst, { dx = 0, dy = 0 } = {}) {
  const ut = []
  for (const del of (tekst ?? '').split(';')) {
    const t = del.split(' ').map(Number)
    if (t.length < 5 || !t.every(Number.isFinite)) continue
    if (t.length === 5) {
      const [x, y, l, b, g] = t
      const c = Math.cos((g * Math.PI) / 180) / 2
      const s = Math.sin((g * Math.PI) / 180) / 2
      ut.push([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [
        x + dx + u * l * c - v * b * s, y + dy + u * l * s + v * b * c,
      ]))
    } else if (t.length % 2 === 0) {
      const ring = []
      for (let i = 0; i < t.length; i += 2) ring.push([t[i] + dx, t[i + 1] + dy])
      ut.push(ring)
    }
  }
  return ut
}

/** Husene i hele arket, nabofliser med. */
export function husFraSvgEl(svgEl) {
  const ut = []
  for (const g of svgEl?.querySelectorAll?.('[data-hus]') ?? []) {
    for (const h of lesHus(g.getAttribute('data-hus'), nestedSvgOffset(g, svgEl))) ut.push(h)
  }
  return ut
}

import { sampleElevation } from './demSampling.js'
import { pointInRing } from './marineTopology.js'

// Vann på null er som regel et hull i høydemodellen.
const HULL_M = 0.5
const MAKS_STRANDPUNKTER = 400

const iRing = ([x, y], ring) => pointInRing(x, y, ring)

const areal = (ring) => Math.abs(ring.reduce((sum, [x, y], i) => {
  const [x2, y2] = ring[(i + 1) % ring.length]
  return sum + x * y2 - x2 * y
}, 0) / 2)

/** Ringen rundt punktet. Navnløse tjern deler én path, så hver ring prøves for seg. */
export function ringRundt(ringer, punkt) {
  return ringer
    .filter((r) => r.length > 2 && iRing(punkt, r))
    .sort((a, b) => areal(b) - areal(a))[0] ?? null
}

/**
 * Høyden på et vann kilden ikke har: først tallet kartet viser i vannet, så
 * høydemodellen i punktet, til slutt bakken rett utenfor strandlinja.
 *
 * @returns {{moh: number, kilde: 'kart'|'modell'|'strand'} | null}
 */
export function utledVannhoyde({ punkt, ring, tall = [], dem }) {
  const iVannet = ring && tall.find((t) => t.moh > HULL_M && iRing([t.x, t.y], ring))
  if (iVannet) return { moh: iVannet.moh, kilde: 'kart' }
  if (!dem) return null
  const her = sampleElevation(dem, punkt[0], punkt[1])
  if (her > HULL_M) return { moh: her, kilde: 'modell' }
  if (!ring) return null

  // Halvannen celle ut, så interpolasjonen ikke blander inn hullet.
  const ut = dem.transform.pixelWidth * 1.5
  const steg = Math.max(1, Math.ceil(ring.length / MAKS_STRANDPUNKTER))
  const bakke = []
  for (let i = 0; i < ring.length; i += steg) {
    const [x1, y1] = ring[i], [x2, y2] = ring[(i + 1) % ring.length]
    const l = Math.hypot(x2 - x1, y2 - y1)
    if (!l) continue
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
    const nx = ((y2 - y1) / l) * ut, ny = ((x1 - x2) / l) * ut
    const p = iRing([mx + nx, my + ny], ring) ? [mx - nx, my - ny] : [mx + nx, my + ny]
    if (iRing(p, ring)) continue
    const h = sampleElevation(dem, p[0], p[1])
    if (h > HULL_M) bakke.push(h)
  }
  if (bakke.length < 3) return null
  bakke.sort((a, b) => a - b)
  return { moh: bakke[Math.floor(bakke.length * 0.1)], kilde: 'strand' }
}

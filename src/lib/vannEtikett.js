// Hvor står navnet på en innsjø? Midt i BASSENGET — punktet med mest vann på
// alle kanter («pole of inaccessibility») — ikke i tyngdepunktet. Tyngdepunktet
// til en hesteskoformet innsjø ligger på land, og for en lang innsjø med en
// bred ende havner det i den smale midja. Ren geometri, ingen DOM.

export function punktIRing(pt, ring) {
  let inne = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1]
    if (((yi > pt[1]) !== (yj > pt[1])) &&
        (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) inne = !inne
  }
  return inne
}

export const iVann = (pt, ring, hull = []) =>
  punktIRing(pt, ring) && !hull.some(h => punktIRing(pt, h))

function kantAvstand2(x, y, kanter) {
  let d = Infinity
  for (const r of kanter) {
    for (let i = 0, n = r.length; i < n; i++) {
      const a = r[i], b = r[(i + 1) % n]
      const dx = b[0] - a[0], dy = b[1] - a[1]
      const l2 = dx * dx + dy * dy
      let t = l2 ? ((x - a[0]) * dx + (y - a[1]) * dy) / l2 : 0
      t = t < 0 ? 0 : t > 1 ? 1 : t
      const qx = a[0] + t * dx, qy = a[1] + t * dy
      const dd = (x - qx) * (x - qx) + (y - qy) * (y - qy)
      if (dd < d) d = dd
    }
  }
  return d
}

/**
 * Punktet i `ring` (utenfor `hull`, øyene) som ligger lengst fra nærmeste
 * kant. Grovt rutenett med kvadratiske celler, så to forfininger rundt det
 * beste — nok til en etikett, og et par hundre punkt-tester per innsjø.
 * @returns {{x:number, y:number, avstand:number}|null}
 */
export function bassengPunkt(ring, hull = [], { ruter = 16 } = {}) {
  if (!ring || ring.length < 3) return null
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity
  for (const p of ring) {
    if (p[0] < minx) minx = p[0]
    if (p[0] > maxx) maxx = p[0]
    if (p[1] < miny) miny = p[1]
    if (p[1] > maxy) maxy = p[1]
  }
  const kanter = [ring, ...hull]
  let steg = Math.max(maxx - minx, maxy - miny) / ruter
  if (!(steg > 0)) return null
  let best = null, bestD = -Infinity
  const prov = (x, y) => {
    if (!iVann([x, y], ring, hull)) return
    const d = kantAvstand2(x, y, kanter)
    if (d > bestD) { bestD = d; best = { x, y } }
  }
  for (let x = minx + steg / 2; x < maxx; x += steg) {
    for (let y = miny + steg / 2; y < maxy; y += steg) prov(x, y)
  }
  if (!best) {
    // Smalere enn rutenettet: prøv midtpunktene mellom motstående hjørner.
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + (ring.length >> 1)) % ring.length]
      prov((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    }
    if (!best) return null
  }
  for (let runde = 0; runde < 2; runde++) {
    const c = best
    steg /= 4
    for (let ix = -4; ix <= 4; ix++) {
      for (let iy = -4; iy <= 4; iy++) prov(c.x + ix * steg, c.y + iy * steg)
    }
  }
  return { x: best.x, y: best.y, avstand: Math.sqrt(bestD) }
}

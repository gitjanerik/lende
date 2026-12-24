// Strand-søket: hvilket vann ligger en strand ved, og har det vannet en
// NVE-stasjon som måler vanntemperatur? Ren regning i kartets meter-rom.
//
// En vannflate er `{ navn, salt, linje, ringer }`. `ringer` er alle ringene i
// flata (ytterkant + øy-hull); `linje` er en elv tegnet som strek, som har
// avstand men ikke noe «inne i».

/** Lengste avstand fra strandkanten til vannet den regnes å ligge ved. */
export const STRAND_VANN_MAKS_M = 150
/** En stasjon i vannet, eller i utløpet like ved, hører til vannet. */
export const STASJON_MAKS_M = 500
/** En måling eldre enn dette sier ikke hva badetemperaturen er i dag. */
export const TEMP_MAKS_ALDER_MS = 48 * 3600 * 1000

const MAKS_STRANDPUNKTER = 48

/** «M..L..Z M..L..Z» → ringer av [x, y], forskjøvet med (dx, dy). */
export function ringerFraPath(d, dx = 0, dy = 0) {
  if (!d || typeof d !== 'string') return []
  const ut = []
  const tall = /(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/g
  for (const del of d.split(/(?=M)/)) {
    if (del[0] !== 'M') continue
    const ring = []
    tall.lastIndex = 0
    let m
    while ((m = tall.exec(del)) !== null) ring.push([parseFloat(m[1]) + dx, parseFloat(m[2]) + dy])
    if (ring.length >= 2) ut.push(ring)
  }
  return ut
}

export function boksForRinger(ringer) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const ring of ringer ?? []) {
    for (const [x, y] of ring) {
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }
  return Number.isFinite(minX) ? { minX, minY, maxX, maxY } : null
}

/** Tyngdepunktet av hjørnene i den største ringen. */
export function ringSenter(ringer) {
  let storst = null
  for (const ring of ringer ?? []) if (!storst || ring.length > storst.length) storst = ring
  if (!storst) return null
  let x = 0, y = 0
  for (const p of storst) { x += p[0]; y += p[1] }
  return { x: x / storst.length, y: y / storst.length }
}

/** Strandas lengde i meter: største avstand mellom to hjørner. */
export function strandLengde(ringer) {
  const pkt = (ringer ?? []).flat()
  const steg = Math.max(1, Math.ceil(pkt.length / 400))
  let best = 0
  for (let i = 0; i < pkt.length; i += steg) {
    for (let j = i + steg; j < pkt.length; j += steg) {
      const d = Math.hypot(pkt[i][0] - pkt[j][0], pkt[i][1] - pkt[j][1])
      if (d > best) best = d
    }
  }
  return best
}

/** «120 m», «1,4 km»; null under én meter. */
export function lengdeTekst(m) {
  if (!(m >= 1)) return null
  if (m < 1000) return `${m < 100 ? Math.round(m) : Math.round(m / 10) * 10} m`
  return `${(m / 1000).toFixed(1).replace('.', ',')} km`
}

/** Avstand fra punktet til flata; 0 når punktet ligger i vannet. */
export function avstandTilFlate(flate, x, y) {
  let inne = false
  let best = Infinity
  for (const ring of flate?.ringer ?? []) {
    const n = ring.length
    // En strek har ingen lukkende kant fra siste til første punkt.
    for (let i = flate.linje ? 1 : 0, j = flate.linje ? 0 : n - 1; i < n; j = i++) {
      const [xi, yi] = ring[i]
      const [xj, yj] = ring[j]
      if (!flate.linje && (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inne = !inne
      const dx = xi - xj, dy = yi - yj
      const l2 = dx * dx + dy * dy
      const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - xj) * dx + (y - yj) * dy) / l2)) : 0
      const d = Math.hypot(x - (xj + t * dx), y - (yj + t * dy))
      if (d < best) best = d
    }
  }
  return inne ? 0 : best
}

function strandPunkter(ringer) {
  const alle = []
  for (const ring of ringer ?? []) for (const p of ring) alle.push(p)
  if (alle.length <= MAKS_STRANDPUNKTER) return alle
  const steg = alle.length / MAKS_STRANDPUNKTER
  return Array.from({ length: MAKS_STRANDPUNKTER }, (_, i) => alle[Math.floor(i * steg)])
}

/**
 * Vannet stranda ligger ved: flata nærmest strandkanten, innen `maksM`. Står to
 * like nær (en innsjø tegnet oppå en sjøflate), vinner den navngitte, så
 * ferskvann foran salt.
 */
export function finnStrandVann(strandRinger, vannflater, maksM = STRAND_VANN_MAKS_M) {
  const boks = boksForRinger(strandRinger)
  if (!boks) return null
  const punkter = strandPunkter(strandRinger)
  let best = null
  for (const flate of vannflater ?? []) {
    const b = flate.boks ?? (flate.boks = boksForRinger(flate.ringer))
    if (!b) continue
    if (b.minX > boks.maxX + maksM || b.maxX < boks.minX - maksM ||
        b.minY > boks.maxY + maksM || b.maxY < boks.minY - maksM) continue
    let avstand = Infinity
    for (const [x, y] of punkter) {
      const d = avstandTilFlate(flate, x, y)
      if (d < avstand) avstand = d
      if (avstand === 0) break
    }
    if (avstand > maksM) continue
    const rang = (flate.navn ? 0 : 2) + (flate.salt ? 1 : 0)
    if (!best || avstand < best.avstand - 1 || (Math.abs(avstand - best.avstand) <= 1 && rang < best.rang)) {
      best = { flate, avstand, rang }
    }
  }
  return best ? best.flate : null
}

/**
 * Stasjonen som måler vannet: nærmest flata, innen `maksM`. `stasjoner` er
 * `{ x, y, … }` i kartets meter-rom og er alt silt til dem som måler det man
 * spør om.
 */
export function velgVannStasjon(stasjoner, flate, maksM = STASJON_MAKS_M) {
  let best = null
  for (const st of stasjoner ?? []) {
    if (!Number.isFinite(st?.x) || !Number.isFinite(st?.y)) continue
    const avstand = avstandTilFlate(flate, st.x, st.y)
    if (avstand > maksM) continue
    if (!best || avstand < best.avstand) best = { stasjon: st, avstand }
  }
  return best?.stasjon ?? null
}

/** «17,3 °C» av en måling `{ value, time }`, eller null når den er for gammel. */
export function tempTekst(maaling, naa = Date.now()) {
  const v = Number(maaling?.value)
  if (maaling?.value == null || !Number.isFinite(v)) return null
  const t = maaling.time ? Date.parse(maaling.time) : NaN
  if (Number.isFinite(t) && naa - t > TEMP_MAKS_ALDER_MS) return null
  return `${v.toFixed(1).replace('.', ',')} °C`
}

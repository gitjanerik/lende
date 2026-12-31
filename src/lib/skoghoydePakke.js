// Flisformat for skoghøyde: snitthøyden på vegetasjonen i 40 m ruter, der også
// lysninger teller med. Høy og tett skog gir høye tall, lav eller åpen skog lave.
//
// Flisene er 20 × 20 km i EPSG:25832, nord øverst, og navngitt etter sørvesthjørnet
// i kilometer. En byte per rute: 0 = ikke målt eller ikke skog, ellers 1 + høyden i
// hele meter. Fila er gzip av hodet og radene.

export const FLIS_M = 20000
export const RUTE_M = 40
export const SIDE = FLIS_M / RUTE_M
export const MAKS_M = 30
const MAGI = [0x53, 0x4b, 0x48, 1]          // 'SKH' + versjon

export const flisNavn = (minE, minN) => `${minE / 1000}_${minN / 1000}`

/** Flisene en boks i EPSG:25832 berører, som [minE, minN]. Ren. */
export function fliserFor({ minE, minN, maxE, maxN }) {
  const ut = []
  for (let n = Math.floor(minN / FLIS_M) * FLIS_M; n < maxN; n += FLIS_M) {
    for (let e = Math.floor(minE / FLIS_M) * FLIS_M; e < maxE; e += FLIS_M) ut.push([e, n])
  }
  return ut
}

export const kodeHoyde = (m) => 1 + Math.round(Math.min(MAKS_M, Math.max(0, m)))
/** null der skogen ikke er målt. */
export const lesHoyde = (byte) => (byte ? byte - 1 : null)

/** Rutene med hode, før gzip. Ren. */
export function kodeFlis(ruter) {
  if (ruter.length !== SIDE * SIDE) throw new Error(`Flisa har ${ruter.length} ruter, ventet ${SIDE * SIDE}`)
  const ut = new Uint8Array(MAGI.length + ruter.length)
  ut.set(MAGI)
  ut.set(ruter, MAGI.length)
  return ut
}

/** Rutene ut av en flis som alt er pakket ut av gzip. Ren. */
export function lesFlis(bytes) {
  if (!MAGI.every((b, i) => bytes[i] === b)) throw new Error('Ikke en skoghøydeflis')
  if (bytes.length !== MAGI.length + SIDE * SIDE) throw new Error('Skoghøydeflisa er avkuttet')
  return bytes.subarray(MAGI.length)
}

// Skoghøyden rundt et kart, lest fra de bakte flisene i public/data/skoghoyde/.
// Mangler flisene, svarer den null, og kartet får den ene grønnfargen det har hatt.

import { hentBytesViaFetch } from './n50ArealFetcher.js'
import { settFlisNokkel } from './n50FlisNokkel.js'
import { FLIS_M, RUTE_M, SIDE, fliserFor, flisNavn, lesFlis } from './skoghoydePakke.js'

const BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SKOGHOYDE_URL) ||
  `${(typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/'}data/skoghoyde/`

// Tonene jevnes over naboruter, så nabokart må se de samme rutene over skjøten.
const MARG = 4

async function pakkUt(bytes) {
  const strom = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Uint8Array(await new Response(strom).arrayBuffer())
}

/** Skoggrensen i et punkt, i meter over havet. Utenfor tabellen gjelder kanten. Ren. */
export function skoggrenseVed({ minE, minN, ruteM, kol, moh }, e, n) {
  const rad = moh.length / kol
  const klem = (v, maks) => Math.max(0, Math.min(maks, v))
  const x = klem((e - minE) / ruteM - 0.5, kol - 1), y = klem((n - minN) / ruteM - 0.5, rad - 1)
  const x0 = Math.floor(x), y0 = Math.floor(y)
  const x1 = Math.min(kol - 1, x0 + 1), y1 = Math.min(rad - 1, y0 + 1)
  const u = x - x0, v = y - y0
  return (moh[y0 * kol + x0] * (1 - u) + moh[y0 * kol + x1] * u) * (1 - v)
    + (moh[y1 * kol + x0] * (1 - u) + moh[y1 * kol + x1] * u) * v
}

/**
 * @param {{minE:number,minN:number,maxE:number,maxN:number}} boks  EPSG:25832
 * @returns {Promise<null | {kol:number, rad:number, minE:number, maxN:number,
 *   byte:Uint8Array, grense:Int16Array}>}  ruter à RUTE_M, nord øverst
 */
export async function hentSkoghoyde(boks, { basePath = BASE, hentBytes = hentBytesViaFetch, signal, onStatus = () => {} } = {}) {
  const lesTekst = async (navn) => {
    const { bytes } = await hentBytes(`${basePath}${navn}`, signal)
    return bytes ? new TextDecoder().decode(bytes) : null
  }
  const tekst = await lesTekst('manifest.json')
  const manifest = tekst ? JSON.parse(tekst) : null
  if (manifest?.versjon !== 1) { onStatus({ state: 'ok', fliser: 0 }); return null }
  settFlisNokkel(basePath, tekst)

  const minE = (Math.floor(boks.minE / RUTE_M) - MARG) * RUTE_M
  const maxN = (Math.ceil(boks.maxN / RUTE_M) + MARG) * RUTE_M
  const kol = Math.ceil((boks.maxE - minE) / RUTE_M) + MARG
  const rad = Math.ceil((maxN - boks.minN) / RUTE_M) + MARG
  const finnes = new Set(manifest.fliser)
  const fliser = fliserFor({ minE, maxN, maxE: minE + kol * RUTE_M, minN: maxN - rad * RUTE_M })
    .filter(([e, n]) => finnes.has(flisNavn(e, n)))
  if (!fliser.length) { onStatus({ state: 'ok', fliser: 0 }); return null }

  const [grenser, ...innhold] = await Promise.all([
    lesTekst('skoggrense.json').then((t) => (t ? JSON.parse(t) : null)),
    ...fliser.map(async ([e, n]) => {
      const { bytes } = await hentBytes(`${basePath}${flisNavn(e, n)}.bin`, signal)
      if (!bytes) throw new Error(`Skoghøydeflisa ${flisNavn(e, n)} mangler`)
      return lesFlis(await pakkUt(bytes))
    }),
  ])

  const byte = new Uint8Array(kol * rad)
  const grense = new Int16Array(kol * rad).fill(32767)
  fliser.forEach(([fe, fn], i) => {
    const k0 = (minE - fe) / RUTE_M, r0 = (fn + FLIS_M - maxN) / RUTE_M
    for (let r = Math.max(0, -r0); r < Math.min(rad, SIDE - r0); r++) {
      for (let k = Math.max(0, -k0); k < Math.min(kol, SIDE - k0); k++) {
        byte[r * kol + k] = innhold[i][(r + r0) * SIDE + k + k0]
      }
    }
  })
  if (grenser) {
    for (let r = 0; r < rad; r++) {
      for (let k = 0; k < kol; k++) {
        grense[r * kol + k] = skoggrenseVed(grenser, minE + (k + 0.5) * RUTE_M, maxN - (r + 0.5) * RUTE_M)
      }
    }
  }
  onStatus({ state: 'ok', fliser: fliser.length })
  return { kol, rad, minE, maxN, byte, grense }
}

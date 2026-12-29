// Grove høyder rundt et kartark, så fjell utenfor arket også kaster skygge.
//
// 20 KM OG 100 M ER MÅLT mot 40 km i 50 m, som solminutter per dag i 125
// punkter (Gjende, Aurland, Rjukan, Lyngen, Oslo; fire datoer). Uten fjellene
// rundt er svaret 62 minutter feil i snitt, med dem 2. 10 km gir 4 minutter,
// 200 m gir 3,5, og 30 km gir ingenting mer.

import { fetchDEMWithCache, snapUtmBboxToGrid } from './demTileCache.js'

export const RUNDT_M = 20_000
export const RUNDT_RES_M = 100
const FLIS_M = 10_000

/** Utsnittet som hentes for et ark, i UTM 32. */
export function rundtBbox(meta) {
  return snapUtmBboxToGrid({
    minE: meta.minE - RUNDT_M,
    minN: meta.minN - RUNDT_M,
    maxE: meta.minE + meta.widthM + RUNDT_M,
    maxN: meta.minN + meta.heightM + RUNDT_M,
  }, RUNDT_RES_M)
}

const HULL_STUP_M = 150
const HULL_RUTER = 100

/**
 * Mangler deler av området høydedata? Kartverket svarer 0 m i Sverige og i hull,
 * akkurat som på sjøen. Et hull kjennes på kanten: rett opp i 150 m eller mer.
 * Målt ved svenskegrensa: 191 til 406 slike ruter. I fjordene: 0 til 26.
 */
export function harHull({ data, cols, noData }) {
  const lav = (v) => v === 0 || v === noData || !Number.isFinite(v)
  let ruter = 0
  for (let i = 0; i < data.length; i++) {
    if (!lav(data[i])) continue
    const c = i % cols
    if ((c > 0 && data[i - 1] > HULL_STUP_M) || (c < cols - 1 && data[i + 1] > HULL_STUP_M)
      || data[i - cols] > HULL_STUP_M || data[i + cols] > HULL_STUP_M) ruter++
  }
  return ruter > HULL_RUTER
}

async function hent(meta) {
  const bbox = rundtBbox(meta)
  const sparer = navigator.onLine === false || !!navigator.connection?.saveData
  let dem = await fetchDEMWithCache(bbox, {
    resolutionM: RUNDT_RES_M, tileM: FLIS_M, rejectSynthetic: true, bareCache: sparer,
  })
  if (!dem) return null
  let hull = harHull(dem)
  if (hull && !sparer) {
    try {
      const { fillDemVoidsFromTerrarium } = await import('./terrariumDem.js')
      dem = (await fillDemVoidsFromTerrarium(dem, bbox)).dem
      hull = harHull(dem)
    } catch { /* hullene blir stående, og `hull` sier det */ }
  }
  return {
    data: dem.data, cols: dem.cols, rows: dem.rows, noData: dem.noData,
    res: RUNDT_RES_M,
    x0: bbox.minE - meta.minE,
    y0: meta.minN + meta.heightM - bbox.maxN,
    hull,
  }
}

let siste = { nokkel: '', lofte: null }

/**
 * Fjellene rundt arket, eller null når de ikke kan hentes. Kaster aldri. 3D og
 * punkt-arket får samme svar for samme ark, og bare det siste holdes i minnet.
 *
 * @returns {Promise<{data: Float32Array, cols: number, rows: number, noData: number,
 *                    res: number, x0: number, y0: number, hull: boolean}|null>}
 */
export function hentFjellRundt(meta) {
  const nokkel = [meta.minE, meta.minN, meta.widthM, meta.heightM].join('/')
  if (siste.nokkel === nokkel) return siste.lofte
  const lofte = hent(meta).catch(() => null).then((svar) => {
    if (!svar && siste.lofte === lofte) siste = { nokkel: '', lofte: null }
    return svar
  })
  siste = { nokkel, lofte }
  return lofte
}

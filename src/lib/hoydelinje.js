// Høydelinja: alt i arket som ligger på nøyaktig samme høyde, som én strek.
// Kartets egne kurver er bakt for hver 20. meter; denne regnes av høydemodellen
// for den høyden man spør om, og er rask nok til å følge en finger.

import { fillNoData } from './dem.js'
import { isolinjer } from './hoydekurveSpor.js'

const MAKS_CELLER = 360

/** Forbered en flis: grovere rutenett, hull fylt, og hvilke celler som er hull. */
export function klargjorHoydedata(dem, { dx = 0, dy = 0, maksCeller = MAKS_CELLER } = {}) {
  const f = Math.max(1, Math.ceil(Math.max(dem.cols, dem.rows) / maksCeller))
  const cols = Math.floor(dem.cols / f), rows = Math.floor(dem.rows / f)
  const { data: fylt } = fillNoData(dem)
  const data = new Float32Array(cols * rows)
  const hull = new Uint8Array(cols * rows)
  let min = Infinity, maks = -Infinity
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let sum = 0
      for (let y = 0; y < f; y++) {
        for (let x = 0; x < f; x++) {
          const k = (r * f + y) * dem.cols + c * f + x
          sum += fylt[k]
          if (dem.data[k] === dem.noData || !Number.isFinite(dem.data[k])) hull[r * cols + c] = 1
        }
      }
      const v = sum / (f * f)
      data[r * cols + c] = v
      if (hull[r * cols + c]) continue
      if (v < min) min = v
      if (v > maks) maks = v
    }
  }
  const t = dem.transform
  return {
    data, hull, cols, rows, min, maks,
    ox: t.originX + dx, oy: t.originY + dy, px: t.pixelWidth * f, py: t.pixelHeight * f,
  }
}

/** SVG-banen for én høyde, i arkets meter. Tom streng når ingenting ligger der. */
export function hoydelinjeBane(flis, hoyde) {
  const { data, hull, cols, rows, ox, oy, px, py } = flis
  if (!(hoyde > flis.min && hoyde < flis.maks)) return ''
  const utenfor = (x, y) => {
    if (x <= 0 || y <= 0 || x >= cols || y >= rows) return true
    return hull[Math.min(rows - 1, y | 0) * cols + Math.min(cols - 1, x | 0)] === 1
  }
  let d = ''
  for (const nivaa of isolinjer(data, cols, rows, [hoyde])) {
    for (const flate of nivaa.coordinates) {
      for (const ring of flate) {
        if (ring.length < 8) continue
        let penn = false
        for (const [x, y] of ring) {
          if (utenfor(x, y)) { penn = false; continue }
          d += `${penn ? 'L' : 'M'}${(ox + x * px).toFixed(1)} ${(oy + y * py).toFixed(1)}`
          penn = true
        }
      }
    }
  }
  return d
}

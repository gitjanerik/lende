// Hvor kartet må stå for at ei rute skal ligge i den frie flata (v9.0.0).
//
// Ren geometri: ruta dreies inn i skjermens akser, boksen rundt den måles, og
// svaret er punktet som skal stå midt i den frie flata og skalaen som får hele
// boksen inn. Skalaen går aldri OPP — en kort rute skal ikke kaste brukeren inn
// i et nærbilde hen ikke ba om. Kallstedet (MapView.visHeleRuta) måler flata og
// avgjør om kartet i det hele tatt trenger å flyttes.

function punkt(c) {
  const x = Array.isArray(c) ? c[0] : c?.x
  const y = Array.isArray(c) ? c[1] : c?.y
  return Number.isFinite(x) && Number.isFinite(y) ? [x, y] : null
}

/**
 * @param {object} o
 * @param {Array} o.koord      [[x, y], …] eller [{x, y}, …] i kart-meter
 * @param {number} o.rotDeg    kartets rotasjon på skjermen, grader
 * @param {number} o.fit       skjerm-px per kart-meter ved skala 1
 * @param {number} o.friW      den frie flatas bredde i skjerm-px
 * @param {number} o.friH      … og høyde
 * @param {number} o.skala     kartets skala nå
 * @returns {{x: number, y: number, targetScale: number}|null}
 */
export function ruteUtsnitt({ koord, rotDeg = 0, fit, friW, friH, skala = 1 }) {
  if (!Array.isArray(koord) || !(fit > 0) || !(friW > 0) || !(friH > 0)) return null
  const rot = (rotDeg || 0) * Math.PI / 180
  const cos = Math.cos(rot), sin = Math.sin(rot)
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const c of koord) {
    const p = punkt(c)
    if (!p) continue
    const rx = p[0] * cos - p[1] * sin
    const ry = p[0] * sin + p[1] * cos
    if (rx < minX) minX = rx
    if (rx > maxX) maxX = rx
    if (ry < minY) minY = ry
    if (ry > maxY) maxY = ry
  }
  if (!Number.isFinite(minX)) return null
  const passer = Math.min(friW / Math.max(1, (maxX - minX) * fit),
                          friH / Math.max(1, (maxY - minY) * fit))
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2
  return {
    // Tilbake fra skjermens akser til kartets.
    x: cx * cos + cy * sin,
    y: -cx * sin + cy * cos,
    targetScale: Math.min(passer, skala > 0 ? skala : 1),
  }
}

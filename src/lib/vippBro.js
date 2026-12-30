// Broen mellom 2D-kartets kamera og 3D-kameraet: samme sted, samme målestokk og
// samme retning på begge sider, så overgangen ikke hopper.

/** Lengst 2D-arket vippes. Må holdes under horisonten: øverst i flata skal det finnes et kartpunkt. */
export const KART_VIPP = 45 * Math.PI / 180

const MINST_VIPP = 15 / 45
const TETT_PAA = 6

/**
 * Hvor stor del av KART_VIPP et skrått kart får ved zoom `s` (1 = hele flisa i
 * flata). Aldri null, så «Skrå» svarer synlig også helt ute.
 */
export function vippVedZoom(s) {
  const t = Math.min(1, Math.max(0, Math.log(s) / Math.log(TETT_PAA)))
  return MINST_VIPP + (1 - MINST_VIPP) * t * t * (3 - 2 * t)
}

/** Kameraets vertikale synsfelt i grader. Høyere i portrett, så ruta foran synes. */
export const vertikalFov = (w, h) => (h > w ? 65 : 55)

/** Øyets avstand fra skjermen i piksler; brukt som CSS-`perspective` og i 3D. */
export const oyeAvstandPx = (w, h) => h / 2 / Math.tan((vertikalFov(w, h) * Math.PI) / 360)

/**
 * Et punkt på det flate arket → der det står på skjermen når arket er vippet.
 * Begge i piksler fra midten av flata. `vipp` er 0 (flatt) til 1 (KART_VIPP).
 */
export function flatTilVippet(x, y, { w, h, vipp }) {
  if (!(vipp > 0)) return [x, y]
  const d = oyeAvstandPx(w, h), v = vipp * KART_VIPP
  const f = d / (d - y * Math.sin(v))
  return [x * f, y * Math.cos(v) * f]
}

/** Motsatt vei: et punkt på skjermen → punktet på det flate arket. */
export function vippetTilFlat(x, y, { w, h, vipp }) {
  if (!(vipp > 0)) return [x, y]
  const d = oyeAvstandPx(w, h), v = vipp * KART_VIPP
  const flatY = (y * d) / (d * Math.cos(v) + y * Math.sin(v))
  return [x * (d - flatY * Math.sin(v)) / d, flatY]
}

/**
 * 2D-utsnittet som kameraplassering over et flatt ark.
 * @param {{x:number, y:number, pxPerM:number, r:number}} blikk midtpunkt i arkets
 *   meter, målestokk og rotasjon (radianer, med klokka på skjermen)
 * @returns posisjon relativt til blikkpunktet, i verdensakser (Y opp, Z sør)
 */
export function blikkTilAvstand({ pxPerM, r }, { w, h, vipp }) {
  const d = oyeAvstandPx(w, h) / pxPerM
  const flatt = Math.sin(vipp) * d
  return { x: Math.sin(r) * flatt, y: Math.cos(vipp) * d, z: Math.cos(r) * flatt, d }
}

/** Motsatt vei: kameraets avstandsvektor → målestokk og rotasjon i 2D. */
export function avstandTilBlikk({ x, y, z }, { w, h }) {
  const d = Math.hypot(x, y, z) || 1
  return { pxPerM: oyeAvstandPx(w, h) / d, r: Math.hypot(x, z) < 1e-6 ? 0 : Math.atan2(x, z) }
}

const LAAS_PX = 16

/**
 * Er to fingre på vei samme vei, loddrett? null = kan ikke avgjøres ennå.
 * @returns {'opp'|'ned'|'annet'|null}
 */
export function tolkToFingre(a0, b0, a1, b1) {
  const ax = a1.x - a0.x, ay = a1.y - a0.y, bx = b1.x - b0.x, by = b1.y - b0.y
  const minst = Math.min(Math.abs(ay), Math.abs(by)), mest = Math.max(Math.abs(ay), Math.abs(by))
  const sprik = Math.abs(Math.hypot(b1.x - a1.x, b1.y - a1.y) - Math.hypot(b0.x - a0.x, b0.y - a0.y))
  const side = Math.max(Math.abs(ax), Math.abs(bx))
  if (sprik > LAAS_PX || side > LAAS_PX) return mest > 2.2 * Math.max(sprik, side) && minst > LAAS_PX && ay * by > 0
    ? (ay < 0 ? 'opp' : 'ned') : 'annet'
  if (minst < LAAS_PX) return mest > 2.5 * LAAS_PX ? 'annet' : null
  if (ay * by < 0) return 'annet'
  return ay < 0 ? 'opp' : 'ned'
}

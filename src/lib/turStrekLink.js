// Streken til en lagret tur i en delelenke. Stifinnerens egne turer deles som
// punkter mottakeren ruter på nytt (tour3dLink), men en lagret tur kan være
// importert eller gått utenfor stinettet, og da ville ny ruting gitt en annen tur.
//
//   stl = streken, stn = stiens navn
//
// Kodingen er Googles polyline-algoritme (1e-5 grader, ca. 1 m) med et alfabet
// som ikke trenger prosentkoding, så lenken holder seg kort.

import simplify from 'simplify-js'

const ALFABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const GRAD = 1e5
// Meldingsapper kutter svært lange lenker. 250 punkter gir rundt 1 500 tegn.
const MAKS_PUNKTER = 250
const MAKS_TEGN = 8000

function kodTall(v) {
  let n = v < 0 ? -2 * v - 1 : 2 * v
  let ut = ''
  while (n >= 32) { ut += ALFABET[32 + (n % 32)]; n = Math.floor(n / 32) }
  return ut + ALFABET[n]
}

/** @param {Array<{lat: number, lon: number}>} punkter */
export function kodStrek(punkter) {
  let la = 0, lo = 0, ut = ''
  for (const p of punkter) {
    const a = Math.round(p.lat * GRAD), o = Math.round(p.lon * GRAD)
    ut += kodTall(a - la) + kodTall(o - lo)
    la = a; lo = o
  }
  return ut
}

/** @returns {Array<{lat: number, lon: number}>|null} null når teksten ikke er en hel, gyldig strek. */
export function lesStrek(tekst) {
  if (typeof tekst !== 'string' || !tekst || tekst.length > MAKS_TEGN) return null
  const tall = []
  let n = 0, faktor = 1
  for (const c of tekst) {
    const v = ALFABET.indexOf(c)
    if (v < 0) return null
    n += (v % 32) * faktor
    if (v >= 32) { faktor *= 32; continue }
    tall.push(n % 2 ? -(n + 1) / 2 : n / 2)
    n = 0; faktor = 1
  }
  if (faktor !== 1 || tall.length % 2 || tall.length < 4) return null
  const punkter = []
  let la = 0, lo = 0
  for (let i = 0; i < tall.length; i += 2) {
    la += tall[i]; lo += tall[i + 1]
    const p = { lat: la / GRAD, lon: lo / GRAD }
    if (Math.abs(p.lat) > 90 || Math.abs(p.lon) > 180) return null
    punkter.push(p)
  }
  return punkter
}

/**
 * @param {{navn: string, coordinates: Array<[number, number]>}} sti  i SVG-meter
 * @param {(x: number, y: number) => {lat: number, lon: number}} tilWgs
 */
export function strekParams(sti, tilWgs, kartnavn = null) {
  const alle = (sti?.coordinates ?? []).map(([x, y]) => ({ x, y }))
  if (alle.length < 2) return null
  let punkter = alle
  for (let tol = 1; punkter.length > MAKS_PUNKTER; tol *= 1.5) punkter = simplify(alle, tol, true)
  return {
    stl: kodStrek(punkter.map((p) => tilWgs(p.x, p.y))),
    stn: String(sti.navn ?? '').trim().slice(0, 80),
    ...(kartnavn ? { tn: kartnavn.slice(0, 80) } : {}),
  }
}

/** Query → tur på samme form som `lesGpx`, eller null. */
export function lesStrekQuery(query) {
  const punkter = lesStrek(query?.stl)
  if (!punkter) return null
  const tekst = (k) => (typeof query[k] === 'string' ? query[k].trim().slice(0, 80) : '')
  const stinavn = tekst('stn')
  return {
    navn: tekst('tn') || stinavn || 'Delt tur',
    kilde: null, lisens: null, steder: [],
    linjer: [{ navn: stinavn, points: punkter.map((p) => [p.lon, p.lat]) }],
  }
}

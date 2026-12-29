// «Når er det sol akkurat her i dag?» Ren modul: sola fra astronomi.js, sikten
// fra solskygge.js, altså de samme to svarene som skyggene i 3D bygger på.

import { solOverKart } from './astronomi.js'
import { lagSiktMotSol } from './solskygge.js'

const MIN = 60_000
const STEG = 2 * MIN
// En tagg i ryggen skal ikke dele dagen i to, og et glimt er ikke en solperiode.
const SAMLE = 10 * MIN
const GLIMT = 5 * MIN

const NORSK = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Oslo', hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
})
const deler = (ms) => Object.fromEntries(NORSK.formatToParts(ms).map((d) => [d.type, d.value]))

/** «07:40» i norsk tid, uansett hvilken tidssone telefonen står i. */
export function norskKlokke(ms) {
  const d = deler(ms)
  return `${d.hour}:${d.minute}`
}

/** Midnatt til midnatt norsk tid. Døgnet er 23 eller 25 timer når klokka stilles. */
export function norskDogn(dato = new Date()) {
  const d = deler(dato)
  const midnatt = (dag) => {
    const utc = Date.UTC(+d.year, +d.month - 1, +d.day + dag)
    return [1, 2].map((t) => utc - t * 60 * MIN).find((ms) => norskKlokke(ms) === '00:00')
  }
  return [midnatt(0), midnatt(1)]
}

/**
 * Periodene med sol i et punkt på arket, for døgnet `dato` ligger i.
 *
 * @param {{dem: object, x: number, y: number, lat: number, lon: number,
 *          nordavvik?: number, rundt?: object|null, dato?: Date}} inn
 * @returns {{tilstand: 'sol'|'hele'|'ingen'|'morketid',
 *            perioder: Array<{fra: number, til: number}>}|null}
 *   'hele' = sol hele døgnet, 'ingen' = sola er oppe, men terrenget skygger,
 *   'morketid' = sola står aldri opp. Null når punktet mangler høydedata.
 */
export function solHer({ dem, x, y, lat, lon, nordavvik = 0, rundt = null, dato = new Date() }) {
  const sikt = dem && lagSiktMotSol(dem, x, y, { rundt })
  if (!sikt) return null
  const [start, slutt] = norskDogn(dato)
  let oppe = false
  const sol = (ms) => {
    const s = solOverKart({ lat, lon, dato: new Date(ms), nordavvik })
    if (s.overkant <= 0) return false
    oppe = true
    return sikt(s.azimut, s.overkant)
  }
  const kryss = (a, b, foer) => {
    while (b - a > 1000) {
      const m = (a + b) / 2
      if (sol(m) === foer) a = m
      else b = m
    }
    return b
  }

  const raa = []
  let forrige = sol(start)
  let fra = forrige ? start : null
  for (let t = start + STEG; t <= slutt; t += STEG) {
    const naa = sol(t)
    if (naa !== forrige) {
      const k = kryss(t - STEG, t, forrige)
      if (naa) fra = k
      else { raa.push({ fra, til: k }); fra = null }
      forrige = naa
    }
  }
  if (fra !== null) raa.push({ fra, til: slutt })

  const samlet = []
  for (const p of raa) {
    const siste = samlet.at(-1)
    if (siste && p.fra - siste.til < SAMLE) siste.til = p.til
    else samlet.push({ ...p })
  }
  const perioder = samlet.filter((p) => p.til - p.fra >= GLIMT)
  if (!oppe) return { tilstand: 'morketid', perioder: [] }
  if (!perioder.length) return { tilstand: 'ingen', perioder }
  const hele = perioder.length === 1 && perioder[0].fra === start && perioder[0].til === slutt
  return { tilstand: hele ? 'hele' : 'sol', perioder }
}

const liste = (deler) => (deler.length < 2 ? deler.join('')
  : `${deler.slice(0, -1).join(', ')} og ${deler.at(-1)}`)

/** Setningen punkt-arket viser, eller null når det ikke finnes noe ærlig svar. */
export function solTekst(svar) {
  if (!svar) return null
  if (svar.tilstand === 'hele') return 'Sol her hele døgnet'
  if (svar.tilstand === 'morketid') return 'Sola står ikke opp i dag'
  if (svar.tilstand === 'ingen') return 'Ingen sol her i dag, terrenget skygger'
  return `Sol her fra ${liste(svar.perioder.map((p) => `${norskKlokke(p.fra)} til ${norskKlokke(p.til)}`))}`
}

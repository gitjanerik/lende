// Import av en tur i GPX-format: les fila, finn et utsnitt som dekker turen, og
// gjør sporet om til en lagret sti på kartet. Selve kartet bygges av
// createMapFlow; `turTilBrukerdata` kalles derfra når arkets utstrekning er kjent.

import simplify from 'simplify-js'
import { lagSti, estGangtidMin } from './lagredeStier.js'
import { trackLengthM } from './gpxExport.js'
import { sampleProfile } from './elevationProfile.js'
import { unpackDem } from './demSampling.js'
import { wgs84ToUtm32, utm32ToWgs84, wgs84ToSvg, punktSkala } from './utm.js'
import { BREDDE_MAKS_KM } from './mapDensityRules.js'

const MB = 1024 * 1024
export const MAKS_GPX_BYTES = 10 * MB

const MIN_SIDE_M = 4000
const MAKS_SIDE_M = BREDDE_MAKS_KM * 1000
const KANT_M = 500
const RUNDTUR_M = 100
// Et opptak fra en klokke har titusener av punkter, og streken tegnes på nytt ved
// hver zoom. Lengde og stigning regnes før tynningen.
const TYNN_M = 1.5

const alle = (el, navn) => [...(el?.getElementsByTagNameNS('*', navn) ?? [])]
const barn = (el, navn) => [...(el?.children ?? [])].find((c) => c.localName === navn) ?? null
const barnTekst = (el, navn) => barn(el, navn)?.textContent?.trim() || ''

function lesPunkt(el) {
  const lat = parseFloat(el.getAttribute('lat'))
  const lon = parseFloat(el.getAttribute('lon'))
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? [lon, lat] : null
}

const lesLinje = (el, punktNavn) => ({
  navn: barnTekst(el, 'name'),
  points: alle(el, punktNavn).map(lesPunkt).filter(Boolean),
})

function lesKilde(gpx, metadata) {
  if (gpx.getAttribute('creator') === 'Lende') return 'Lende'
  const forfatter = barn(metadata, 'copyright')?.getAttribute('author')?.trim()
  if (forfatter) return forfatter.slice(0, 40)
  try {
    return new URL(barn(metadata, 'link')?.getAttribute('href')).hostname.replace(/^www\./, '') || null
  } catch {
    return null
  }
}

/** Kalles før fila leses, så en for stor fil aldri havner i minnet. */
export function sjekkGpxStorrelse(bytes) {
  if (bytes <= MAKS_GPX_BYTES) return
  const mb = (Math.ceil(bytes / MB * 10) / 10).toFixed(1).replace('.', ',')
  throw new Error(`GPX-fila er for stor (${mb} MB). Grensen er ${MAKS_GPX_BYTES / MB} MB.`)
}

/**
 * @param {string} tekst
 * @param {{ filnavn?: string, parseXml?: (t: string) => Document }} [opts]
 * @returns {{ navn: string, kilde: string|null, lisens: string|null,
 *   linjer: Array<{navn: string, points: Array<[lon: number, lat: number]>}>,
 *   steder: Array<{navn: string, lat: number, lon: number}> }}
 */
export function lesGpx(tekst, {
  filnavn = '',
  parseXml = (t) => new DOMParser().parseFromString(t, 'application/xml'),
} = {}) {
  const gpx = parseXml(tekst)?.documentElement
  if (gpx?.localName !== 'gpx') throw new Error('Dette er ikke en gyldig GPX-fil.')

  const linjer = [
    ...alle(gpx, 'trk').map((t) => lesLinje(t, 'trkpt')),
    ...alle(gpx, 'rte').map((r) => lesLinje(r, 'rtept')),
  ].filter((l) => l.points.length > 1)
  if (!linjer.length) throw new Error('GPX-fila har ingen tur å vise.')

  const metadata = barn(gpx, 'metadata')
  const navn = barnTekst(metadata, 'name') || linjer.find((l) => l.navn)?.navn
    || filnavn.replace(/\.gpx$/i, '').trim() || 'Importert tur'

  return {
    navn: navn.slice(0, 80),
    kilde: lesKilde(gpx, metadata),
    lisens: barnTekst(barn(metadata, 'copyright'), 'license') || null,
    linjer,
    steder: alle(gpx, 'wpt').flatMap((el) => {
      const p = lesPunkt(el)
      return p ? [{ navn: barnTekst(el, 'name').slice(0, 80), lon: p[0], lat: p[1] }] : []
    }),
  }
}

/** Kjenner igjen den samme turen ved en ny import, uansett hva fila heter. */
export function turAvtrykk(tur) {
  const ende = ([lon, lat]) => `${lat.toFixed(5)},${lon.toFixed(5)}`
  return [tur.navn, ...tur.linjer.map((l) => `${l.points.length}:${ende(l.points[0])}:${ende(l.points.at(-1))}`)].join('|')
}

/**
 * Utsnittet som dekker turen, med luft rundt. Er turen større enn det største
 * arket, flyttes arket så starten alltid er med, og `forStor` er sann.
 */
export function utsnittForTur(tur) {
  const utm = tur.linjer.flatMap((l) => l.points).map(([lon, lat]) => wgs84ToUtm32(lat, lon))
  const akse = (k) => {
    let min = Infinity, max = -Infinity
    for (const p of utm) {
      if (p[k] < min) min = p[k]
      if (p[k] > max) max = p[k]
    }
    return { midt: (min + max) / 2, behov: max - min + 2 * KANT_M, start: utm[0][k] }
  }
  const e = akse('e'), n = akse('n')
  const lengst = Math.max(e.behov, n.behov)
  const side = (a) => Math.min(MAKS_SIDE_M, Math.max(MIN_SIDE_M, a.behov, lengst / 2))
  const bredde = side(e), hoyde = side(n)
  const senter = (a, s) => {
    const slakk = s / 2 - KANT_M
    return Math.min(a.start + slakk, Math.max(a.start - slakk, a.midt))
  }
  const { lat, lon } = utm32ToWgs84(senter(e, bredde), senter(n, hoyde))
  if (!(lat > 57 && lat < 81.5 && lon > 3 && lon < 33)) {
    throw new Error('Turen ligger utenfor Norge. Lende har bare kartdata for Norge.')
  }
  return {
    center: { lat, lon, name: tur.navn },
    halfKm: bredde / 2000,
    aspect: hoyde / bredde,
    forStor: lengst > MAKS_SIDE_M,
  }
}

function lagTurSti(linje, tur, nr, naa) {
  const navn = (linje.navn || (tur.linjer.length > 1 ? `${tur.navn} ${nr + 1}` : tur.navn)).slice(0, 80)
  const id = 's' + Math.random().toString(36).slice(2, 10)
  return (meta, dem) => {
    const points = linje.points.map(([lon, lat]) => wgs84ToSvg(lat, lon, meta))
    const [lon0, lat0] = linje.points[0]
    const k = punktSkala(lat0, lon0)
    const lengthM = trackLengthM({ points }, k)
    const start = points[0], slutt = points.at(-1)
    const profil = dem ? sampleProfile({ points }, dem, k) : null
    const climb = profil ? { ascent: profil.totalAscent, descent: profil.totalDescent } : null
    return lagSti({ coordinates: simplify(points, TYNN_M).map((p) => [p.x, p.y]), lengthM }, {
      id, navn, naa, climb,
      isLoop: lengthM > 5 * RUNDTUR_M && Math.hypot(start.x - slutt.x, start.y - slutt.y) < RUNDTUR_M,
      start: { svgX: start.x, svgY: start.y },
      maal: { svgX: slutt.x, svgY: slutt.y },
      gangtidMin: estGangtidMin(lengthM, climb),
    })
  }
}

/**
 * Det som skal lagres på kartet ved siden av SVG-en. Returnerer en funksjon,
 * fordi byggeren lagrer kartet flere ganger (terreng først, så fullt): id-ene
 * må være de samme hver gang, mens koordinatene følger arket.
 */
export function turTilBrukerdata(tur, { appVersion = null, naa = Date.now() } = {}) {
  const stier = tur.linjer.map((l, i) => lagTurSti(l, tur, i, naa))
  const steder = tur.steder.map((s) => ({ ...s, id: 'a' + Math.random().toString(36).slice(2, 10) }))
  const importertFra = {
    type: 'gpx', kilde: tur.kilde, lisens: tur.lisens, avtrykk: turAvtrykk(tur),
    importertAv: appVersion, importert: naa,
  }
  return ({ utmBbox, pakketDem }) => {
    const meta = { minE: utmBbox.minE, minN: utmBbox.minN, heightM: utmBbox.maxN - utmBbox.minN }
    const dem = pakketDem ? unpackDem(pakketDem) : null
    return {
      importertFra,
      stier: stier.map((lag) => lag(meta, dem)),
      annotations: steder.map((s) => ({
        id: s.id, type: 'point', isomCode: '999', ...wgs84ToSvg(s.lat, s.lon, meta),
        label: s.navn, opprettet: naa,
      })),
    }
  }
}

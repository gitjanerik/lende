// GPX 1.1-eksport av GPS-spor (v8.9.2). Konverterer SVG-koordinater
// tilbake til WGS84 via utm.js sin svgToWgs84() og bygger XML.
//
// GPX-spec: https://www.topografix.com/GPX/1/1/ — standardisert XML-format
// støttet av Strava, Komoot, Garmin, Suunto m.fl.

import { svgToWgs84, bakkeMeter } from './utm.js'

function escapeXml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  }[c]))
}

/**
 * Bygg en GPX-tekst fra en track-entry.
 * @param {{ points: Array<{x:number,y:number,t:number,accM?:number}>, navn?:string, opprettet:number }} track
 * @param {{ minE:number, minN:number, widthM:number, heightM:number }} meta — kart-metadata (UTM-bbox)
 * @param {string} mapName — brukes som GPX `<metadata><name>`
 */
export function buildGpx(track, meta, mapName = 'Lende tur') {
  if (!track?.points?.length) return ''
  const created = new Date(track.opprettet ?? Date.now()).toISOString()
  const trkName = escapeXml(track.navn || 'Tur ' + new Date(track.opprettet ?? Date.now()).toLocaleString('no-NO'))
  const points = track.points.map(p => {
    const ll = svgToWgs84(p.x, p.y, meta)
    const time = new Date(p.t).toISOString()
    const acc = p.accM != null ? `\n        <hdop>${(p.accM / 5).toFixed(1)}</hdop>` : ''
    return `      <trkpt lat="${ll.lat.toFixed(7)}" lon="${ll.lon.toFixed(7)}">
        <time>${time}</time>${acc}
      </trkpt>`
  }).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Lende"
     xmlns="http://www.topografix.com/GPX/1/1"
     xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
     xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${escapeXml(mapName)}</name>
    <time>${created}</time>
  </metadata>
  <trk>
    <name>${trkName}</name>
    <trkseg>
${points}
    </trkseg>
  </trk>
</gpx>
`
}

/**
 * Bygg GPX 1.1 for en PLANLAGT rute (MCP-verktøyet eksporter_gpx) — lat/lon-
 * native, `<rte><rtept>` (semantisk riktig for planlagt tur, i motsetning til
 * `<trk>` som er logget spor; støttes av Garmin/OsmAnd/Calimoto m.fl.).
 *
 * `<copyright>` står BARE her og ikke i `buildGpx`: en planlagt rute er avledet
 * av OSM-data (Stifinneren ruter på et nett der OSM er en av kildene), altså et ODbL-verk som skal bære henvisningen videre til klokka det
 * lastes inn i. Et GPS-spor er brukerens egen måling og har ingenting å
 * attribuere. Elementet MÅ stå mellom `<name>` og `<time>` — GPX 1.1 sin
 * metadataType er en `xsd:sequence`, så feil rekkefølge gjør fila ugyldig.
 * @param {{ points: Array<[lon:number, lat:number, ele?:number]>, navn?: string, opprettet?: number }} route
 */
export function buildRouteGpx(route) {
  if (!route?.points?.length) return ''
  const opprettet = new Date(route.opprettet ?? Date.now())
  const created = opprettet.toISOString()
  const name = escapeXml(route.navn || 'Rute')
  const pts = route.points.map(([lon, lat, ele]) => {
    const eleTag = Number.isFinite(ele) ? `\n      <ele>${ele.toFixed(1)}</ele>` : ''
    return `    <rtept lat="${lat.toFixed(7)}" lon="${lon.toFixed(7)}">${eleTag}
    </rtept>`
  }).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Lende"
     xmlns="http://www.topografix.com/GPX/1/1"
     xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
     xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${name}</name>
    <copyright author="OpenStreetMap contributors">
      <year>${opprettet.getUTCFullYear()}</year>
      <license>https://opendatacommons.org/licenses/odbl/1-0/</license>
    </copyright>
    <time>${created}</time>
  </metadata>
  <rte>
    <name>${name}</name>
${pts}
  </rte>
</gpx>
`
}

/**
 * Hele kartets eget innhold i én GPX: punkter som `<wpt>` (det GPS-klokker
 * faktisk viser), lagrede stier og GPS-spor som hvert sitt `<trk>`.
 * Rekkefølgen wpt → trk er påbudt av GPX 1.1-skjemaet.
 *
 * @param {{ navn?: string, opprettet?: number,
 *   punkter?: Array<{lat:number, lon:number, ele?:number, navn?:string, type?:string}>,
 *   stier?: Array<{navn?:string, points: Array<[lon:number, lat:number, ele?:number]>}>,
 *   spor?: Array<{navn?:string, points: Array<{lat:number, lon:number, t?:number}>}> }} o
 */
export function buildKartGpx({ navn = 'Lende', opprettet = Date.now(), punkter = [], stier = [], spor = [] } = {}) {
  if (!punkter.length && !stier.length && !spor.length) return ''
  const tid = new Date(opprettet).toISOString()
  const ll = (lat, lon) => `lat="${lat.toFixed(7)}" lon="${lon.toFixed(7)}"`
  const ele = (e) => (Number.isFinite(e) ? `<ele>${e.toFixed(1)}</ele>` : '')
  const wpt = punkter
    .filter((p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lon))
    .map((p) => `  <wpt ${ll(p.lat, p.lon)}>${ele(p.ele)}<name>${escapeXml(p.navn || 'Punkt')}</name>`
      + `${p.type ? `<type>${escapeXml(p.type)}</type>` : ''}</wpt>`)
  const trk = (n, segPts) => `  <trk>\n    <name>${escapeXml(n)}</name>\n    <trkseg>\n${segPts.join('\n')}\n    </trkseg>\n  </trk>`
  const stiTrk = stier
    .filter((s) => s?.points?.length > 1)
    .map((s) => trk(s.navn || 'Sti', s.points.map(([lon, lat, e]) => `      <trkpt ${ll(lat, lon)}>${ele(e)}</trkpt>`)))
  const sporTrk = spor
    .filter((s) => s?.points?.length > 1)
    .map((s) => trk(s.navn || 'GPS-spor', s.points.map((p) => `      <trkpt ${ll(p.lat, p.lon)}>`
      + `${Number.isFinite(p.t) ? `<time>${new Date(p.t).toISOString()}</time>` : ''}</trkpt>`)))
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Lende"
     xmlns="http://www.topografix.com/GPX/1/1"
     xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
     xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${escapeXml(navn)}</name>
    <copyright author="OpenStreetMap contributors">
      <year>${new Date(opprettet).getUTCFullYear()}</year>
      <license>https://opendatacommons.org/licenses/odbl/1-0/</license>
    </copyright>
    <time>${tid}</time>
  </metadata>
${[...wpt, ...stiTrk, ...sporTrk].join('\n')}
</gpx>
`
}

export function downloadKartGpx(innhold) {
  lastNedGpxTekst(buildKartGpx(innhold), gpxFilnavn(innhold?.navn))
}

/**
 * Last ned GPX-fil i nettleseren.
 */
export function downloadGpx(track, meta, mapName, fileName) {
  lastNedGpxTekst(buildGpx(track, meta, mapName), fileName ?? gpxFilnavn(mapName))
}

/** Planlagt rute (lagret sti) som `<rte>` — se buildRouteGpx. */
export function downloadRouteGpx(route) {
  lastNedGpxTekst(buildRouteGpx(route), gpxFilnavn(route?.navn))
}

function gpxFilnavn(navn) {
  return `${(navn || 'tur').replace(/[^a-z0-9æøå]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'tur'}.gpx`
}

function lastNedGpxTekst(text, fileName) {
  if (!text) return
  const blob = new Blob([text], { type: 'application/gpx+xml' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Beregn total løpelengde i BAKKEmeter (v7.9.6).
 *
 * Summen gjøres i SVG-rom, som er UTM-RUTEmeter (1 unit = 1 rutemeter), og
 * deles så på punktskalaen k. Se `punktSkala` i utm.js: koordinatrommet er
 * urørt, bare tallet som vises er regnet om. Uten k er svaret rutemeter, som
 * før — et spor uten ark å måle mot skal ikke gjette.
 *
 * @param {{points: Array<{x:number,y:number}>}} track
 * @param {number} [punktSkala=1] rutemeter per bakkemeter for arkets senter
 */
export function trackLengthM(track, punktSkala = 1) {
  const pts = track?.points
  if (!pts || pts.length < 2) return 0
  let sum = 0
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i - 1].x
    const dy = pts[i].y - pts[i - 1].y
    sum += Math.hypot(dx, dy)
  }
  return bakkeMeter(sum, punktSkala)
}

/**
 * Varighet i ms mellom første og siste punkt.
 */
export function trackDurationMs(track) {
  const pts = track?.points
  if (!pts || pts.length < 2) return 0
  return pts[pts.length - 1].t - pts[0].t
}

// MCP-server (PoC) for Lende — eksponerer kart-pipelinen og
// ruteplanleggingen som verktøy over stdio. Se docs/MCP_CASE_STUDY.md.
//
// Kjør: node mcp/server.js  (eller npm run mcp fra app/)
// Registrert for Claude Code i repo-rotens .mcp.json.

import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import {
  buildMapHeadless, routableFeaturesFromSvg, graphInputFromSvg,
  extractMapPoiFromSvg, searchMapSvg,
} from './headless.js'
import { filterPoi, POI_LABELS } from '../src/lib/mapPoi.js'
import { formatAreaShort } from '../src/composables/useMapSearch.js'
import {
  buildRoutingGraph, planRoutes, planRoutesThrough, planLoop, RUTE_GRAF_OPTS,
  medEndepunktSlakk, meterPerKode,
} from '../src/lib/routing.js'
import {
  normaliserRutePref, kostnadsFaktorer, erNoytral, prefNokkel, prefTekst, oppsummerUnderlag,
} from '../src/lib/rutePreferanse.js'
import { analyserStinett, formatStinettSvar } from '../src/lib/stinettAnalyse.js'
import { finnStinettBrudd, formatBruddSvar } from '../src/lib/stinettBrudd.js'
import { wgs84ToSvg, svgToWgs84, utm32BboxFromWgs84, punktSkalaForMeta } from '../src/lib/utm.js'
import { sampleProfile } from '../src/lib/elevationProfile.js'
import { sampleElevation, realElevationAt } from '../src/lib/demSampling.js'
import { buildRouteGpx } from '../src/lib/gpxExport.js'
import { searchPlaces } from '../src/lib/geocode.js'
import { minEquidistanceForWidthKm, DEFAULT_EQUIDISTANCE_M } from '../src/lib/equidistanceRules.js'
import { buildRouteOverlaySvg, injectOverlay, DEFAULT_OVERLAY_STYLE } from '../src/lib/routeOverlay.js'
import { applyMapSettings, resolveVisibleLayers, buildSettingsCss, listThemes } from '../src/lib/mapSettingsApply.js'
import { LAYERS } from '../src/lib/mapLayerCatalog.js'
import { KARTSTILER, SKI_VEILEDNING } from '../src/lib/kartStiler.js'
import { STROKE_GROUPS } from '../src/lib/strokeOverrides.js'
import { enrichRoute } from '../src/lib/routeEnrichment.js'
import { routeCues, extractNamedPointsFromSvg } from '../src/lib/routeCues.js'
import { buildTripReportSvg, buildTripReportMarkdown } from '../src/lib/tripReport.js'
import { collectRedListed } from '../src/lib/redListNo.js'
import { fetchFredaKulturminner } from '../src/lib/kulturminneWfs.js'
import { fetchProtectedArea } from '../src/lib/verneFetcher.js'
import { fetchSpeciesSummary } from '../src/lib/gbifSpecies.js'
import {
  fetchStationsForBbox, fetchStationLatest, pickStationInfo, sildreStationUrl,
} from '../src/lib/nveHydApi.js'
import { buildTour3dUrl } from '../src/lib/tour3dLink.js'

// Sist bygde kart + avledet tilstand, så rute-verktøyene slipper re-bygging.
const state = {
  map: null,        // { svg, dem, meta, counts, bbox, navn, svgPath }
  routingGraph: null,
  // Underlags-preferansen grafen i `routingGraph` er bygget MED. Faktorene
  // bakes inn i kantvektene, så to kall med ulikt underlag kan ikke dele graf —
  // uten denne ville det andre kallet i stillhet svart med det førstes valg.
  routingPref: null,
  routes: [],       // siste planlegg_rute-resultat, refereres av eksporter_gpx
  // Visnings-innstillinger (juster_kart) — MCP-ens motstykke til drawer-
  // tilstanden i appen (Kartlag-fanen + Strek-knott/-panel). Holdes på tvers
  // av kall og påføres hver SVG som skrives; state.map.svg forblir urørt
  // (som i appen, der kartet er komplett og drawer-en styrer visningen).
  innstillinger: null,  // { kartstil?, tema?, lag?, strekSkala?, strek?, stiFarger? } | null = urørt
}

// Påfør gjeldende innstillinger på en SVG som skal skrives til fil.
function svgForOutput(svg) {
  return state.innstillinger ? applyMapSettings(svg, state.innstillinger) : svg
}

// Dyplenke som åpner planlagt tur i appens immersive 3D-visning: mottakeren
// bygger samme kartutsnitt (/kart/nytt) og lander rett i 3D med ruta
// gjenskapt. LENDE_APP_URL overstyrer produksjons-URL-en (lokal dev).
function tour3dUrlFor(tour) {
  const { bbox, meta } = state.map
  return buildTour3dUrl({
    appBase: process.env.LENDE_APP_URL || undefined,
    map: {
      lat: (bbox.south + bbox.north) / 2,
      lon: (bbox.west + bbox.east) / 2,
      kmBredde: Math.round((meta.widthM / 1000) * 10) / 10,
      equidistanceM: meta.equidistance,
      aspekt: meta.heightM / meta.widthM,
    },
    tour,
  })
}

// SVG-meter ↔ WGS84 trenger kartets UTM-forankring (samme form som gpxExport).
function svgMeta() {
  const { meta } = state.map
  return {
    minE: meta.utmBbox.minE,
    minN: meta.utmBbox.minN,
    widthM: meta.widthM,
    heightM: meta.heightM,
  }
}

// v7.9.6: UTM-punktskalaen for arkets senter — rutemeter per bakkemeter.
// SVG-rommet er UTM32-RUTEmeter, og i Øst-Finnmark er det 0,77 % for mye.
// Verktøyene her brukes til felt-testing og feilsøking av Lende, så et svar
// som ikke stemmer med linjalen i appen er verre enn intet svar. Alle
// AVSTANDER som rapporteres deles på denne; koordinater og geometri er urørt.
function kartPunktSkala() {
  return punktSkalaForMeta(svgMeta())
}

function requireMap() {
  if (!state.map) {
    throw new Error('Ingen kart bygget ennå — kall bygg_kart først.')
  }
}

// User-Agent for Nominatim (kreves for ikke-nettleser-klienter).
const GEOCODE_UA = 'lende-mcp/0.1 (turkart-generator)'

// Øvre grense for halv kartbredde (km). 20 → 40×40 km, nok for store turområder
// og de fleste nasjonalparker. Over dette blir bygget tregt selv med grovere DEM.
const MAX_HALF_KM = 20
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

// Utled areal + anbefalt kartstørrelse fra en Nominatim bounding box
// [sør, nord, vest, øst] (grader). Arealet er bbox-rektangelet (ikke det ekte
// polygon-omrisset) projisert til UTM 32N; god nok til å foreslå en halfKm som
// dekker hele stedet. Returnerer null for manglende/degenerert bbox.
function extentInfo(bbox) {
  if (!Array.isArray(bbox) || bbox.length < 4) return null
  const [south, north, west, east] = bbox
  const ub = utm32BboxFromWgs84({ south, north, west, east })
  const breddeKm = (ub.maxE - ub.minE) / 1000
  const hoydeKm = (ub.maxN - ub.minN) / 1000
  if (!(breddeKm > 0) || !(hoydeKm > 0)) return null
  return {
    breddeKm: Number(breddeKm.toFixed(2)),
    hoydeKm: Number(hoydeKm.toFixed(2)),
    arealKm2: Number((breddeKm * hoydeKm).toFixed(2)),
    anbefaltHalfKm: Number(clamp(Math.max(breddeKm, hoydeKm) / 2, 0.5, MAX_HALF_KM).toFixed(2)),
  }
}

// Bygg (eller gjenbruk) routing-grafen for sist bygde kart. componentBridgeM=80
// kobler frakoblede sti-/vei-fragmenter til hovednettet (se lib/routing.js).
function ensureRoutingGraph(pref = null) {
  const nokkel = prefNokkel(pref)
  if (!state.routingGraph || state.routingPref !== nokkel) {
    // Én SVG-gjennomgang gir både stinettet og barriere-geometrien.
    const { features, barriers } = graphInputFromSvg(state.map.svg)
    if (!features.length) throw new Error('Kartet inneholder ingen stier eller veier å rute på.')
    // elevationAt + barriers gjør stup, hovedvei, jernbane, bygning og vann til
    // ekte hindre for hull-broingen (v5.6.0). Syntetisk DEM gir undefined →
    // terreng-regelen faller bort, barriere-regelen står.
    state.routingGraph = buildRoutingGraph(features, {
      ...RUTE_GRAF_OPTS,
      elevationAt: realElevationAt(state.map.dem),
      barriers,
      kostnad: kostnadsFaktorer(pref),
      punktSkala: kartPunktSkala(),
    })
    state.routingPref = nokkel
  }
  return state.routingGraph
}

// Rute-opsjonene preferansen krever. Prefiks-/uttur-leddene rutes på ren lengde
// som default, så uten dette ville et via-punkt i stillhet ignorert valget.
function ruteOpts(pref) {
  return erNoytral(pref) ? {} : { vektAttr: 'costNoMw' }
}

// Underlags-fasit for ÉN rute: hva ruteren faktisk fant, ikke hva den lette
// etter. Utelates for den nøytrale preferansen — der er det ingen påstand å
// måle mot.
function underlagFor(rg, r, pref) {
  if (erNoytral(pref)) return undefined
  const sum = oppsummerUnderlag(meterPerKode(rg, r.alleNodeIds ?? r.nodeIds), pref)
  if (!(sum.totalM > 0)) return undefined
  return { andel: +sum.andel.toFixed(2), oppfylt: sum.oppfylt, tekst: sum.tekst }
}

// Snap start/mål (WGS84) til grafen og planlegg ruter. Delt av planlegg_rute
// og tegn_rute_svg. Returnerer ruter + snappede noder (SVG-meter) + meta.
const MAX_SNAP_M = 150
function planBetween(start, maal, pref = null) {
  const rg = ensureRoutingGraph(pref)
  const meta = svgMeta()
  const a = wgs84ToSvg(start.lat, start.lon, meta)
  const b = wgs84ToSvg(maal.lat, maal.lon, meta)
  for (const [navn, p] of [['start', a], ['maal', b]]) {
    if (!insideMap(p)) throw new Error(`Punktet «${navn}» ligger utenfor kartet — bygg et større kart eller flytt punktet.`)
  }
  const aNode = rg.nearestNode([a.x, a.y])
  const bNode = rg.nearestNode([b.x, b.y])
  if (!aNode || aNode.distM > MAX_SNAP_M) throw new Error('Ingen sti/vei nær startpunktet (>150 m).')
  if (!bNode || bNode.distM > MAX_SNAP_M) throw new Error('Ingen sti/vei nær målpunktet (>150 m).')
  const found = medEndepunktSlakk(
    rg, [aNode.id, bNode.id], pref?.slakkM ?? 0,
    () => planRoutes(rg, aNode.id, bNode.id, ruteOpts(pref)),
  )
  if (!found.length) throw new Error('Fant ingen rute mellom punktene (frakoblede sti-nett?).')
  return { found, meta, a, b, aNode, bNode, rg }
}

// Rute gjennom en liste punkter [start, ...via, maal] (WGS84). Leddene før det
// siste rutes som korteste vei (fast prefiks som må innom hvert via-punkt);
// siste ledd gir 1–3 alternativer (planRoutes), så hvert forslag deler samme
// vei innom via-punktene men kan variere på siste strekk. Uten via-punkter
// oppfører den seg identisk med planBetween. Koordinater er i SVG-meter.
function planThrough(points, pref = null) {
  const rg = ensureRoutingGraph(pref)
  const meta = svgMeta()
  const snaps = points.map((ll, i) => {
    const p = wgs84ToSvg(ll.lat, ll.lon, meta)
    if (!insideMap(p)) throw new Error(`Punkt ${i + 1} ligger utenfor kartet — bygg et større kart eller flytt punktet.`)
    const node = rg.nearestNode([p.x, p.y])
    if (!node || node.distM > MAX_SNAP_M) throw new Error(`Ingen sti/vei nær punkt ${i + 1} (>150 m).`)
    return { p, node }
  })

  const ids = snaps.map(s => s.node.id)
  const found = medEndepunktSlakk(
    rg, ids, pref?.slakkM ?? 0, () => planRoutesThrough(rg, ids, ruteOpts(pref)),
  )
  if (!found.length) throw new Error('Fant ingen gjennomgående rute (frakoblet sti-nett eller via-punkt uten stiforbindelse?).')
  return { found, meta, snaps, rg }
}

function insideMap(p) {
  const { meta } = state.map
  return p.x >= 0 && p.y >= 0 && p.x <= meta.widthM && p.y <= meta.heightM
}

// WGS84-bbox for sist bygde kart, utledet fra de fire hjørnene (meta bærer
// ikke en ferdig lat/lon-bbox). Brukes av vannmalestasjoner uten eksplisitt
// område.
function mapBboxWgs84() {
  const meta = svgMeta()
  const corners = [
    svgToWgs84(0, 0, meta), svgToWgs84(meta.widthM, 0, meta),
    svgToWgs84(0, meta.heightM, meta), svgToWgs84(meta.widthM, meta.heightM, meta),
  ]
  const lats = corners.map(c => c.lat), lons = corners.map(c => c.lon)
  return { south: Math.min(...lats), north: Math.max(...lats), west: Math.min(...lons), east: Math.max(...lons) }
}

// Kvadratisk WGS84-bbox rundt et senter med radius i km (grov grad-omregning).
function bboxAround(lat, lon, radiusKm) {
  const dLat = radiusKm / 111
  const dLon = radiusKm / (111 * Math.max(0.1, Math.cos(lat * Math.PI / 180)))
  return { south: lat - dLat, north: lat + dLat, west: lon - dLon, east: lon + dLon }
}

// Gangtid etter Naismith — samme konstanter som useStifinner.estWalkMinutes.
function estWalkMinutes(lengthM, ascent = 0, descent = 0) {
  const min = lengthM / (4000 / 60) + ascent / 10 + descent / 30
  return Math.max(1, Math.round(min))
}

function climbFor(coordinates) {
  const profile = sampleProfile(
    { points: coordinates.map(([x, y]) => ({ x, y })) },
    state.map.dem,
    kartPunktSkala(),
  )
  return profile
    ? { ascent: Math.round(profile.totalAscent), descent: Math.round(profile.totalDescent) }
    : null
}

// Nedsampler en koordinatliste til maks n punkter (behold endepunktene).
function downsample(coords, n = 80) {
  if (coords.length <= n) return coords
  const out = []
  for (let i = 0; i < n; i++) {
    out.push(coords[Math.round((i * (coords.length - 1)) / (n - 1))])
  }
  return out
}

function jsonResult(obj) {
  return { content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }] }
}

// Rute-overlayets strekbredder skalert med én faktor (rutebreddeFaktor på
// tegn_rute_svg/turrapport_svg). Markører og etiketter beholder størrelsen.
function overlayStyleFor(faktor) {
  if (!Number.isFinite(faktor) || faktor === 1) return undefined
  const s = DEFAULT_OVERLAY_STYLE
  return {
    lineSelected: s.lineSelected * faktor,
    lineOther: s.lineOther * faktor,
    haloSelected: s.haloSelected * faktor,
    haloOther: s.haloOther * faktor,
    connector: s.connector * faktor,
  }
}

// Rødliste-oppslag fra disk (public/data/redlist-no.json, bygget av CI). Cachet;
// null hvis bundelen mangler → rødliste-seksjonen går i dvale (aldri oppdiktet).
let _redList
function loadRedListDisk() {
  if (_redList !== undefined) return _redList
  try {
    _redList = JSON.parse(readFileSync(new URL('../public/data/redlist-no.json', import.meta.url), 'utf8'))
  } catch { _redList = null }
  return _redList
}

// De ekte fetcherne pakket for enrichRoute (injiseres så lib-en er testbar).
// NVE-stasjonene går via Cloudflare-proxyen (standard-URL i nveHydApi) — Node
// ignorerer CORS, så ingen nøkkel trengs her.
const ENRICH_FETCHERS = {
  fetchFredaKulturminner: (bbox, o) => fetchFredaKulturminner(bbox, o),
  fetchProtectedArea: (lat, lon, o) => fetchProtectedArea(lat, lon, o),
  fetchSpeciesSummary: (geom, o) => fetchSpeciesSummary(geom, o),
  fetchHydroStations: (bbox, o) => fetchStationsForBbox(bbox, o),
  fetchStationLatest: (station, o) => fetchStationLatest(station, o),
}

// Normaliser en HydAPI-stasjon (+ siste måleverdier + korridor-posisjon) til
// MCP-retur. Tar bare med felt som faktisk finnes (aldri oppdiktet verdi).
function mapHydroStation(st, { distM, alongM, latest }) {
  const info = pickStationInfo(st)
  const o = {
    navn: st.stationName ?? 'NVE-stasjon',
    stasjonsId: st.stationId,
    lat: Number(Number(st.latitude).toFixed(6)),
    lon: Number(Number(st.longitude).toFixed(6)),
    avstandM: Math.round(distM),
    langsM: Math.round(alongM),
    sildreUrl: sildreStationUrl(st.stationId),
  }
  if (latest?.discharge) o.vannforing = { verdi: latest.discharge.value, tid: latest.discharge.time }
  if (latest?.waterLevel) o.vannstand = { verdi: latest.waterLevel.value, tid: latest.waterLevel.time }
  if (latest?.waterTemp) o.vanntemp = { verdi: latest.waterTemp.value, tid: latest.waterTemp.time }
  if (info.basinArea != null) o.nedborfeltKm2 = info.basinArea
  if (info.masl != null) o.moh = info.masl
  if (info.council) o.kommune = info.council
  if (info.stationType) o.stasjonstype = info.stationType
  if (info.owner) o.eier = info.owner
  return o
}

// Planlegg rute gjennom punktene [start, ...via, maal], velg én, og berik den
// langs traséen (kulturminner/vern/arter). Delt av berik_rute og turrapport_svg.
async function planAndEnrich(points, { bufferM = 150, ruteIndeks = 0 } = {}) {
  const { found, meta, snaps } = planThrough(points)
  const sel = Math.min(ruteIndeks, found.length - 1)
  const route = found[sel].coordinates
  const enrichment = await enrichRoute(route, {
    toWgs84: (x, y) => svgToWgs84(x, y, meta),
    toSvg: (lat, lon) => wgs84ToSvg(lat, lon, meta),
    bufferM,
    fetchers: ENRICH_FETCHERS,
    collectRedListed,
    redListLookup: loadRedListDisk(),
    mapHydroStation,
  })
  return { found, sel, route, meta, snaps, enrichment }
}

const server = new McpServer({ name: 'lende', version: '0.1.0' })

server.registerTool(
  'bygg_kart',
  {
    title: 'Bygg turkart',
    description:
      'Bygger et ISOM-inspirert turkart (SVG) for et område, med ekte Kartverket-terreng ' +
      '(DTM/DOM), OSM-stier/veier og N50-vann. Kartet holdes i minnet for planlegg_rute/' +
      'hoydeprofil/eksporter_gpx, og SVG-en skrives til fil. halfKm 1–5 gir rask respons; ' +
      '6–20 dekker store turområder/nasjonalparker (grovere terreng-oppløsning, lengre ' +
      'byggetid). Utelates halfKm når du bygger fra et «sted», auto-dimensjoneres kartet ' +
      'til stedets utstrekning (f.eks. «hele Vestmarka»). Oppgi enten lat+lon, ELLER et ' +
      'stedsnavn i «sted» (geokodes via Nominatim). Tips: kall sok_sted først for å se ' +
      'arealet og en anbefalt halfKm. Høydekurver: 20 m er turkart-standarden og default — ' +
      'be kun om finere ekvidistanse når brukeren eksplisitt vil ha ISOM-/sprint-detalj, ' +
      'og appens bredde-regler håndheves uansett (se equidistanceM).',
    inputSchema: {
      sted: z.string().optional().describe('Stedsnavn å geokode (f.eks. «Vardåsen, Asker») — alternativ til lat/lon'),
      lat: z.number().min(57).max(72).optional().describe('Senter-breddegrad (Norge)'),
      lon: z.number().min(4).max(32).optional().describe('Senter-lengdegrad (Norge)'),
      halfKm: z.number().min(0.5).max(MAX_HALF_KM).optional()
        .describe('Halv kartbredde i km (0.5–20). Utelates: auto fra stedets utstrekning, ellers 2 km'),
      equidistanceM: z.number().optional()
        .describe('Ekvidistanse i meter (5/10/20/25/50). Utelatt = 20 (turkart-standard). ' +
          'Appens bredde-regler håndheves: bredde > 4 km → min 10 m, > 6 km → min 20 m, > 10 km → min 25 m ' +
          '(for fine verdier justeres opp).'),
      navn: z.string().default('mcp-kart').describe('Kartnavn, brukes i filnavn'),
      filsti: z.string().optional().describe('Hvor SVG-en skrives (default: tmp)'),
    },
  },
  async ({ sted, lat, lon, halfKm, equidistanceM, navn, filsti }) => {
    let geokodet = null
    if (lat == null || lon == null) {
      if (!sted) throw new Error('Oppgi enten lat+lon eller et stedsnavn i «sted».')
      const treff = await searchPlaces(sted, { limit: 1, userAgent: GEOCODE_UA })
      if (!treff.length) throw new Error(`Fant ikke stedet «${sted}» via geokoding.`)
      geokodet = treff[0]
      lat = geokodet.lat
      lon = geokodet.lon
      if (navn === 'mcp-kart') navn = geokodet.shortName || sted
    }
    // Auto-størrelse: mangler halfKm og vi geokodet et sted med kjent utstrekning
    // → dekk hele stedet. Ellers fall tilbake til 2 km (dagens default).
    const extent = geokodet ? extentInfo(geokodet.bbox) : null
    const autoStorrelse = halfKm == null && !!extent
    const effHalfKm = halfKm ?? extent?.anbefaltHalfKm ?? 2
    // Ekvidistanse følger appens regler (minEquidistanceForWidthKm), selv om
    // MCP-en får bygge større kart enn appens 16 km-tak: default er turkart-
    // standarden 20 m (mapBuilder-defaulten på 5 m ga ISOM-tette kurver på
    // store kart), og en eksplisitt ønsket ekvidistanse justeres opp til
    // bredde-minimumet i stedet for å feile.
    const widthKm = effHalfKm * 2
    const minEq = minEquidistanceForWidthKm(widthKm)
    const effEq = Math.max(equidistanceM ?? DEFAULT_EQUIDISTANCE_M, minEq)
    const built = await buildMapHeadless({ lat, lon, halfKm: effHalfKm, equidistanceM: effEq, osm: 'fallback', osmKilde: 'auto' })
    const slug = navn.replace(/[^a-z0-9æøå]+/gi, '-').toLowerCase()
    const svgPath = resolve(filsti ?? resolve(tmpdir(), 'lende-mcp', `${slug}.svg`))
    mkdirSync(dirname(svgPath), { recursive: true })
    writeFileSync(svgPath, svgForOutput(built.svg))

    state.map = { ...built, navn, svgPath }
    state.routingGraph = null
    state.routingPref = null
    state.routes = []

    const { meta, counts } = built
    return jsonResult({
      status: 'ok',
      svgPath,
      // FAKTISK bygget bredde: tetthets-regelen kan ha klampet den (se
      // tetthetJustert under), og da ville den ønskede verdien vært en løgn.
      halfKm: Number((built.halfKm ?? effHalfKm).toFixed(2)),
      autoStorrelse,
      geokodet: geokodet
        ? { navn: geokodet.name, lat, lon, arealKm2: extent?.arealKm2 ?? null, bbox: geokodet.bbox ?? null }
        : null,
      svgKb: Math.round(built.svg.length / 1024),
      // Overpass nede → kartet er bygget av Kartverket-data (N50) alene.
      // Sies eksplisitt, ellers ser et ark uten veger og bygg ut som et svar.
      utenOsm: !!built.utenOsm,
      osm: { kilde: built.osmKilde ?? null, flisFeil: built.osmFlisFeil ?? null, feil: built.osmFeil ?? null },
      kartStorrelseM: { bredde: Math.round(meta.widthM), hoyde: Math.round(meta.heightM) },
      terreng: {
        kilde: meta.demSource,
        ekvidistanseM: meta.equidistance,
        hoydeM: meta.elevationRange
          ? { min: Math.round(meta.elevationRange.min), maks: Math.round(meta.elevationRange.max) }
          : null,
        kyst: meta.coastal,
        dybdekilde: meta.depthSource,
      },
      ekvidistanseJustert: equidistanceM != null && effEq !== equidistanceM
        ? { onsket: equidistanceM, brukt: effEq, grunn: `kartbredde ${widthKm.toFixed(1)} km krever minst ${minEq} m` }
        : undefined,
      // Datatetthets-justeringen (samme regler som appen, mapDensityRules).
      // Utelates helt når sonderingen ikke ga noe eller området er åpent nok at
      // ingenting ble endret — da er kartet bygget akkurat som før.
      tetthetJustert: built.tetthet && (meta.detaljNivaa !== 'full' || built.tetthet.tilBreddeKm !== built.tetthet.fraBreddeKm)
        ? {
            indeks: built.tetthet.indeks,
            klasse: built.tetthet.klasse,
            detaljNivaa: meta.detaljNivaa,
            breddeKm: { onsket: built.tetthet.fraBreddeKm, brukt: built.tetthet.tilBreddeKm },
            grunn: `${built.tetthet.klasse} område (${built.tetthet.indeks} kostnadsenheter/km²) — ` +
                   'tette punktlag klynges hardere og støylag droppes, slik at kartet holder seg responsivt',
          }
        : undefined,
      featureAntall: counts,
    })
  },
)

// UNDERLAGS-PARAMETRENE, delt av planlegg_rute, planlegg_rundtur og
// tegn_rute_svg. De er det MCP-siden har av eierens «foretrekk sti ELLER
// skogsveg»-valg: appen leser det fra Preferanser, men MCP-serveren har ingen
// bruker å lese fra, så kalleren må si det. Standarden er den nøytrale — sti
// uten krav — altså nøyaktig oppførselen fra før parametrene fantes.
const UNDERLAG_FELT = {
  underlag: z.enum(['sti', 'veg']).optional().describe(
    'Underlag ruten skal foretrekke: «sti» (fottur, standard) eller «veg» = skogsveg og ' +
    'småveg i marka — det man vil ha på terrengsykkel («sykkelrute», grus, kjørbar). ' +
    'Utelates: sti, som før.'),
  underlagKrav: z.boolean().optional().describe(
    'Strengt krav: det andre underlaget brukes bare der det ønskede er brutt. Dette er en ' +
    'KOSTNAD og ikke et forbud — ruter finnes fortsatt, de legges bare om — så lov aldri ' +
    'at ruten blir 100 % på ønsket underlag. Se «underlag» per rute i svaret.'),
  underlagSlakkM: z.number().min(0).max(1000).optional().describe(
    'Fri sone i meter rundt start, mål og vendepunkt der korteste vei velges uansett ' +
    'underlag (default 250). Hytta ligger der den ligger.'),
}

server.registerTool(
  'planlegg_rute',
  {
    title: 'Planlegg fotrute',
    description:
      'Planlegger 1–3 fotruter mellom to punkter (valgfritt innom via-punkter) på sist bygde ' +
      'kart, langs stier og veier (ISOM-vektet Dijkstra — sti foretrekkes over vei, motorvei ' +
      'ekskluderes). Returnerer distanse, stigning/fall, estimert gangtid (Naismith), ' +
      'rutepunkter i WGS84 og tur3dUrl — en lenke som åpner turen i appens immersive ' +
      '3D-visning (terreng, avspilling, severdigheter). Foreslå gjerne 3D-lenken for brukeren ' +
      'når ruten er planlagt.',
    inputSchema: {
      start: z.object({ lat: z.number(), lon: z.number() }).describe('Startpunkt'),
      maal: z.object({ lat: z.number(), lon: z.number() }).describe('Målpunkt'),
      via: z.array(z.object({ lat: z.number(), lon: z.number(), navn: z.string().optional() }))
        .optional().describe('Via-punkter ruten må innom, i rekkefølge'),
      maalNavn: z.string().optional()
        .describe('Navn på målet — gir turen (og mottakerens kart via tur3dUrl) navnet «Tur til <navn>»'),
      ...UNDERLAG_FELT,
    },
  },
  async ({ start, maal, via, maalNavn, underlag, underlagKrav, underlagSlakkM }) => {
    requireMap()
    const pref = normaliserRutePref({ underlag, krav: underlagKrav, slakkM: underlagSlakkM })
    const viaPts = via ?? []
    let found, meta, startDist, maalDist, rg
    if (viaPts.length) {
      const r = planThrough([start, ...viaPts, maal], pref)
      found = r.found; meta = r.meta; rg = r.rg
      startDist = r.snaps[0].node.distM
      maalDist = r.snaps[r.snaps.length - 1].node.distM
    } else {
      const r = planBetween(start, maal, pref)
      found = r.found; meta = r.meta; rg = r.rg
      startDist = r.aNode.distM; maalDist = r.bNode.distM
    }

    state.routes = found
    const turNavn = maalNavn?.trim() ? `Tur til ${maalNavn.trim()}`
      : viaPts.find(v => v.navn?.trim())?.navn?.trim()
        ? `Tur om ${viaPts.find(v => v.navn?.trim()).navn.trim()}` : null
    return jsonResult({
      status: 'ok',
      underlagsvalg: erNoytral(pref) ? undefined : { ...pref, tekst: prefTekst(pref) },
      tur3dUrl: tour3dUrlFor({ origin: start, dest: maal, via: viaPts, routeIdx: 0, name: turNavn }),
      snappingM: { start: Math.round(startDist), maal: Math.round(maalDist) },
      ruter: found.map((r, i) => {
        const climb = climbFor(r.coordinates)
        return {
          indeks: i,
          type: r.shortest ? 'kortest' : 'sti-foretrukket',
          underlag: underlagFor(rg, r, pref),
          lengdeM: Math.round(r.lengthM),
          stigningM: climb?.ascent ?? null,
          fallM: climb?.descent ?? null,
          estimertGangtidMin: estWalkMinutes(r.lengthM, climb?.ascent, climb?.descent),
          punkterWgs84: downsample(r.coordinates).map(([x, y]) => {
            const ll = svgToWgs84(x, y, meta)
            return [Number(ll.lon.toFixed(6)), Number(ll.lat.toFixed(6))]
          }),
        }
      }),
    })
  },
)

server.registerTool(
  'planlegg_rundtur',
  {
    title: 'Planlegg rundtur (sløyfe)',
    description:
      'Planlegger en RUNDTUR (sløyfe) fra et startpunkt innom ett eller flere vendepunkt og ' +
      'tilbake til start på sist bygde kart. Hjemveien straffes mot utturen, så det blir en ekte ' +
      'runde og ikke tur/retur der en alternativ sti finnes. Returnerer 1–3 sløyfe-alternativer ' +
      '(lengde, stigning/fall, gangtid, rutepunkter i WGS84) og kan valgfritt tegne sløyfen inn i ' +
      'kart-SVG-en (som tegn_rute_svg, med gule vendepunkt-markører). Ruten kan eksporteres med ' +
      'eksporter_gpx etterpå. Returnerer også tur3dUrl — en lenke som åpner rundturen i appens ' +
      'immersive 3D-visning; foreslå den gjerne for brukeren.',
    inputSchema: {
      origo: z.object({ lat: z.number(), lon: z.number() }).describe('Startpunkt = mål (sløyfens origo)'),
      via: z.array(z.object({ lat: z.number(), lon: z.number(), navn: z.string().optional() }))
        .min(1).describe('Vendepunkt sløyfen må innom (minst ett), i rekkefølge'),
      tegnSvg: z.boolean().default(false).describe('Tegn sløyfen inn i kart-SVG og skriv fil'),
      ruteIndeks: z.number().int().min(0).default(0).describe('Hvilken sløyfe som markeres (ved tegnSvg)'),
      visAlle: z.boolean().default(true).describe('Tegn alle sløyfe-alternativer (ellers kun den valgte)'),
      origoNavn: z.string().optional().describe('Etikett ved startpunktet'),
      rutebreddeFaktor: z.number().min(0.1).max(3).default(1)
        .describe('Skalerer rutestrekens bredde (1 = appens standard)'),
      navn: z.string().default('mcp-kart-rundtur').describe('Kartnavn, brukes i filnavn'),
      filsti: z.string().optional().describe('Hvor SVG-en skrives (default: tmp)'),
      ...UNDERLAG_FELT,
    },
  },
  async ({ origo, via, tegnSvg, ruteIndeks, visAlle, origoNavn, rutebreddeFaktor, navn, filsti,
           underlag, underlagKrav, underlagSlakkM }) => {
    requireMap()
    const pref = normaliserRutePref({ underlag, krav: underlagKrav, slakkM: underlagSlakkM })
    const rg = ensureRoutingGraph(pref)
    const meta = svgMeta()
    // Snap origo + vendepunkt til grafen (samme mønster som planThrough).
    const snaps = [origo, ...via].map((ll, i) => {
      const p = wgs84ToSvg(ll.lat, ll.lon, meta)
      if (!insideMap(p)) throw new Error(`Punkt ${i + 1} ligger utenfor kartet — bygg et større kart eller flytt punktet.`)
      const node = rg.nearestNode([p.x, p.y])
      if (!node || node.distM > MAX_SNAP_M) throw new Error(`Ingen sti/vei nær punkt ${i + 1} (>150 m).`)
      return { p, node }
    })
    const ids = snaps.map(s => s.node.id)
    const loops = medEndepunktSlakk(
      rg, ids, pref.slakkM,
      () => planLoop(rg, ids[0], ids.slice(1), ruteOpts(pref)),
    )
    if (!loops.length) throw new Error('Fant ingen rundtur (vendepunkt uten stiforbindelse eller blindvei?).')
    state.routes = loops

    // Turnavn til dyplenken: mottakerens kart bygges med dette navnet i stedet
    // for «Uten navn». Første navngitte vendepunkt er turens naturlige navn.
    const viaNavn = via.find(v => v.navn?.trim())?.navn?.trim()
    const turNavn = viaNavn ? `Rundtur ${viaNavn}`
      : origoNavn?.trim() ? `Rundtur fra ${origoNavn.trim()}` : null

    const svar = {
      status: 'ok',
      underlagsvalg: erNoytral(pref) ? undefined : { ...pref, tekst: prefTekst(pref) },
      tur3dUrl: tour3dUrlFor({ origin: origo, via, routeIdx: ruteIndeks ?? 0, name: turNavn }),
      snappingM: { origo: Math.round(snaps[0].node.distM) },
      ruter: loops.map((r, i) => {
        const climb = climbFor(r.coordinates)
        return {
          indeks: i,
          type: r.shortest ? 'korteste sløyfe' : 'sløyfe',
          underlag: underlagFor(rg, r, pref),
          lengdeM: Math.round(r.lengthM),
          stigningM: climb?.ascent ?? null,
          fallM: climb?.descent ?? null,
          estimertGangtidMin: estWalkMinutes(r.lengthM, climb?.ascent, climb?.descent),
          punkterWgs84: downsample(r.coordinates).map(([x, y]) => {
            const ll = svgToWgs84(x, y, meta)
            return [Number(ll.lon.toFixed(6)), Number(ll.lat.toFixed(6))]
          }),
        }
      }),
    }

    if (tegnSvg) {
      const sel = Math.min(ruteIndeks, loops.length - 1)
      const routes = visAlle ? loops : [loops[sel]]
      const selectedIndex = visAlle ? sel : 0
      const o = snaps[0].p
      const connectors = [{ from: [o.x, o.y], to: snaps[0].node.pos }]
      const markers = []
      if (origoNavn) markers.push({ x: o.x, y: o.y, color: '#16a34a', label: origoNavn, anchor: 'start' })
      via.forEach((v, i) => {
        const s = snaps[i + 1]
        markers.push({ x: s.p.x, y: s.p.y, color: '#f59e0b', label: v.navn, anchor: 'start' })
      })
      const overlay = buildRouteOverlaySvg({
        routes: routes.map(r => ({ coordinates: r.coordinates, shortest: r.shortest })),
        selectedIndex, connectors, markers,
        start: [o.x, o.y], dest: [o.x, o.y],
        style: overlayStyleFor(rutebreddeFaktor),
      })
      const svg = injectOverlay(svgForOutput(state.map.svg), overlay)
      const slug = navn.replace(/[^a-z0-9æøå]+/gi, '-').toLowerCase()
      const svgPath = resolve(filsti ?? resolve(tmpdir(), 'lende-mcp', `${slug}.svg`))
      mkdirSync(dirname(svgPath), { recursive: true })
      writeFileSync(svgPath, svg)
      svar.svgPath = svgPath
      svar.svgKb = Math.round(svg.length / 1024)
      svar.antallRuterTegnet = routes.length
    }

    return jsonResult(svar)
  },
)

server.registerTool(
  'analyser_stinett',
  {
    title: 'Analyser stinettet',
    description:
      'Analyserer stinettet i sist bygde kart: total km sti (sti + skogsbilvei, hvert segment ' +
      'telt én gang), lengste sammenhengende turstrekning, og tur-kandidater (A→B eller ' +
      'rundtur, minst minTurKm) med lengde, gangtid, stigning/fall og bratteste/slakeste ' +
      'parti. Korte småveg-strekk regnes som bindeledd mellom stier men teller ikke i ' +
      'sti-summen; korte isolerte stumper ekskluderes (dynamisk minstelengde etter ' +
      'sti-tetthet). Hver tur returnerer koordinater som kan sendes videre: start/slutt/via → ' +
      'planlegg_rute, origo/via → planlegg_rundtur. treff kan være 0 når nettet bare har ' +
      'korte fragmenter.',
    inputSchema: {
      minTurKm: z.number().min(0.5).max(20).default(0.5)
        .describe('Minste turlengde i km for tur-kandidater (standard 0,5)'),
      maksKoblerM: z.number().min(0).max(1000).default(300)
        .describe('Lengste småveg-strekk (meter) som godtas som bindeledd mellom stinett'),
    },
  },
  async ({ minTurKm, maksKoblerM }) => {
    requireMap()
    const meta = svgMeta()
    // Egen graf med componentBridgeM: 0 inne i analysen — state.routingGraph
    // (80 m-komponentbroer) ville forfalsket konnektiviteten som skal måles.
    const features = routableFeaturesFromSvg(state.map.svg)
    const dem = state.map.dem?.source?.startsWith?.('synthetic') ? null : state.map.dem
    const analyse = analyserStinett(features, {
      dem,
      arealKm2: (meta.widthM * meta.heightM) / 1e6,
      minTurM: minTurKm * 1000,
      maksKoblerM,
      punktSkala: kartPunktSkala(),
    })
    return jsonResult({
      status: 'ok',
      kart: state.map.navn,
      kartKm: { bredde: +(meta.widthM / 1000).toFixed(1), hoyde: +(meta.heightM / 1000).toFixed(1) },
      ...formatStinettSvar(analyse, { toWgs84: (x, y) => svgToWgs84(x, y, meta) }),
    })
  },
)

server.registerTool(
  'finn_stinett_brudd',
  {
    title: 'Finn brudd i stinettet',
    description:
      'Feilsøkings-verktøy for «hvorfor foreslår Stifinneren en absurd omvei her?». Finner ' +
      'steder i sist bygde kart der en sti ender noen få meter fra en annen sti, men der ' +
      'ruteren må gå langt rundt (eller ikke kommer fram). Grafen bygges med NØYAKTIG samme ' +
      'opsjoner som ruteren, så treffene er hull som faktisk står igjen etter alle ' +
      'reparasjonspassene. Hvert treff gir hullets størrelse, omveien det koster, ' +
      'forholdstallet mellom dem, koordinater for stienden og nærmeste sti, og hva som skulle ' +
      'til for å tette det. Lite hull + stor omvei = nesten alltid hull i kartdataene; stor ' +
      'omvei + stort hull kan være ekte (motorvei eller elv mellom stiene). 0 treff er et ' +
      'gyldig svar.',
    inputSchema: {
      maksHullM: z.number().min(1).max(200).default(60)
        .describe('Største hull (meter) mellom stiende og nærmeste sti som regnes som brudd'),
      minOmveiM: z.number().min(50).max(20000).default(500)
        .describe('Minste omvei (meter) ruteren må ta før det telles som brudd'),
      maksTreff: z.number().int().min(1).max(100).default(25)
        .describe('Maks antall treff i svaret (verst først)'),
    },
  },
  async ({ maksHullM, minOmveiM, maksTreff }) => {
    requireMap()
    const meta = svgMeta()
    const { features, barriers } = graphInputFromSvg(state.map.svg)
    const res = finnStinettBrudd(features, {
      maksHullM, minOmveiM, maksTreff, barriers,
      elevationAt: realElevationAt(state.map.dem),
      punktSkala: kartPunktSkala(),
    })
    return jsonResult({
      status: 'ok',
      kart: state.map.navn,
      kartKm: { bredde: +(meta.widthM / 1000).toFixed(1), hoyde: +(meta.heightM / 1000).toFixed(1) },
      ...formatBruddSvar(res, { toWgs84: (x, y) => svgToWgs84(x, y, meta) }),
    })
  },
)

server.registerTool(
  'hoydeprofil',
  {
    title: 'Høydeprofil',
    description:
      'Sampler terrenghøyde langs en linje av WGS84-punkter mot sist bygde karts DEM. ' +
      'Returnerer total stigning/fall, min/maks høyde og samplede høyder langs linjen.',
    inputSchema: {
      punkter: z
        .array(z.object({ lat: z.number(), lon: z.number() }))
        .min(2)
        .describe('Linje å profilere (minst 2 punkter)'),
    },
  },
  async ({ punkter }) => {
    requireMap()
    const meta = svgMeta()
    const points = punkter.map(p => {
      const s = wgs84ToSvg(p.lat, p.lon, meta)
      return { x: s.x, y: s.y }
    })
    if (!points.every(insideMap)) throw new Error('Minst ett punkt ligger utenfor kartet.')
    const profile = sampleProfile({ points }, state.map.dem, kartPunktSkala())
    if (!profile) throw new Error('Klarte ikke å sample profil (mangler DEM?).')
    return jsonResult({
      status: 'ok',
      distanseM: Math.round(profile.totalDistM),
      stigningM: Math.round(profile.totalAscent),
      fallM: Math.round(profile.totalDescent),
      minHoydeM: Math.round(profile.minElev),
      maksHoydeM: Math.round(profile.maxElev),
      samples: profile.samples
        .filter((_, i) => i % 4 === 0)
        .map(s => ({ distM: Math.round(s.distM), hoydeM: s.elev == null ? null : Math.round(s.elev) })),
    })
  },
)

server.registerTool(
  'eksporter_gpx',
  {
    title: 'Eksporter GPX',
    description:
      'Eksporterer en rute fra siste planlegg_rute som GPX 1.1 (<rte> med <ele>), ' +
      'klar for Garmin/Strava/OsmAnd. Skriver filen til disk og returnerer stien.',
    inputSchema: {
      ruteIndeks: z.number().int().min(0).default(0).describe('Indeks fra planlegg_rute-svaret'),
      navn: z.string().default('MCP-rute').describe('Rutenavn i GPX-en'),
      filsti: z.string().optional().describe('Hvor GPX-en skrives (default: tmp)'),
    },
  },
  async ({ ruteIndeks, navn, filsti }) => {
    requireMap()
    const route = state.routes[ruteIndeks]
    if (!route) throw new Error(`Ingen rute med indeks ${ruteIndeks} — kall planlegg_rute først.`)
    const meta = svgMeta()
    const points = route.coordinates.map(([x, y]) => {
      const ll = svgToWgs84(x, y, meta)
      const ele = sampleElevation(state.map.dem, x, y)
      return [ll.lon, ll.lat, Number.isFinite(ele) ? ele : undefined]
    })
    const gpx = buildRouteGpx({ points, navn, opprettet: Date.now() })
    const slug = navn.replace(/[^a-z0-9æøå]+/gi, '-').toLowerCase()
    const gpxPath = resolve(filsti ?? resolve(tmpdir(), 'lende-mcp', `${slug}.gpx`))
    mkdirSync(dirname(gpxPath), { recursive: true })
    writeFileSync(gpxPath, gpx)
    return jsonResult({
      status: 'ok',
      gpxPath,
      punkter: points.length,
      lengdeM: Math.round(route.lengthM),
    })
  },
)

server.registerTool(
  'sok_sted',
  {
    title: 'Søk sted (geokoding)',
    description:
      'Geokoder et fritekst-stedsnavn til koordinater ved å flette Kartverket SSR ' +
      '(autoritativt norsk stedsnavnregister) og OpenStreetMap Nominatim (begrenset til Norge). ' +
      'Returnerer inntil `antall` treff med lat/lon OG stedets utstrekning: bredde/høyde/areal ' +
      'i km² (fra Nominatims bounding box; SSR-treff er punkt og gir null her) og en anbefalt ' +
      '«halfKm» som dekker hele stedet. Bruk anbefaltHalfKm rett i bygg_kart for store ' +
      'områder (f.eks. «hele Vestmarka» eller en nasjonalpark). Slipper manuell koordinat-oppslag.',
    inputSchema: {
      sok: z.string().min(2).describe('Stedsnavn å søke etter (f.eks. «Wentzelhytta»)'),
      antall: z.number().int().min(1).max(20).default(5).describe('Maks antall treff'),
    },
  },
  async ({ sok, antall }) => {
    const treff = await searchPlaces(sok, { limit: antall, userAgent: GEOCODE_UA })
    if (!treff.length) throw new Error(`Ingen treff for «${sok}».`)
    return jsonResult({
      status: 'ok',
      treff: treff.map(t => {
        const ext = extentInfo(t.bbox)
        return {
          navn: t.name,
          kortnavn: t.shortName,
          type: t.type,
          lat: Number(t.lat.toFixed(6)),
          lon: Number(t.lon.toFixed(6)),
          breddeKm: ext?.breddeKm ?? null,
          hoydeKm: ext?.hoydeKm ?? null,
          arealKm2: ext?.arealKm2 ?? null,
          anbefaltHalfKm: ext?.anbefaltHalfKm ?? null,
        }
      }),
    })
  },
)

server.registerTool(
  'tegn_rute_svg',
  {
    title: 'Tegn rute inn i kart-SVG',
    description:
      'Planlegger en fotrute mellom to punkter (valgfritt innom via-punkter) på sist bygde ' +
      'kart og tegner stiforslaget inn i kart-SVG-en i samme stil som appens Stifinner ' +
      '(hvit halo + semitransparent farget linje, grønn start / gule via / rød mål, stiplet ' +
      'connector til nærmeste sti). Skriver en ny SVG-fil og returnerer stien. Ett kall = ' +
      'ferdig kart med rute.',
    inputSchema: {
      start: z.object({ lat: z.number(), lon: z.number() }).describe('Startpunkt'),
      maal: z.object({ lat: z.number(), lon: z.number() }).describe('Målpunkt'),
      via: z.array(z.object({
        lat: z.number(), lon: z.number(),
        navn: z.string().optional(),
      })).optional().describe('Via-punkter ruten må innom (f.eks. en hytte/topp), i rekkefølge'),
      visAlle: z.boolean().default(true).describe('Tegn alle alternative ruter (ellers kun den valgte)'),
      ruteIndeks: z.number().int().min(0).default(0).describe('Hvilken rute som markeres/velges'),
      startNavn: z.string().optional().describe('Etikett ved startpunktet'),
      maalNavn: z.string().optional().describe('Etikett ved målpunktet'),
      rutebreddeFaktor: z.number().min(0.1).max(3).default(1)
        .describe('Skalerer rutestrekens bredde (1 = appens standard, 0.33 = tredjedel)'),
      navn: z.string().default('mcp-kart-rute').describe('Kartnavn, brukes i filnavn'),
      filsti: z.string().optional().describe('Hvor SVG-en skrives (default: tmp)'),
      ...UNDERLAG_FELT,
    },
  },
  async ({ start, maal, via, visAlle, ruteIndeks, startNavn, maalNavn, rutebreddeFaktor, navn, filsti,
           underlag, underlagKrav, underlagSlakkM }) => {
    requireMap()
    const pref = normaliserRutePref({ underlag, krav: underlagKrav, slakkM: underlagSlakkM })
    const viaPts = via ?? []
    const points = [start, ...viaPts, maal]
    const { found, meta, snaps, rg } = planThrough(points, pref)
    state.routes = found

    const sel = Math.min(ruteIndeks, found.length - 1)
    const routes = visAlle ? found : [found[sel]]
    const selectedIndex = visAlle ? sel : 0

    const startSnap = snaps[0], maalSnap = snaps[snaps.length - 1]
    const a = startSnap.p, b = maalSnap.p

    // Connector-streker: valgt punkt → snappet sti-node (som i Stifinner).
    const connectors = [
      { from: [a.x, a.y], to: startSnap.node.pos },
      { from: [b.x, b.y], to: maalSnap.node.pos },
    ]
    const markers = []
    if (startNavn) markers.push({ x: a.x, y: a.y, color: '#16a34a', label: startNavn, anchor: 'start' })
    // Via-punkter: gul markør med etikett (Wentzelhytta osv.).
    viaPts.forEach((v, i) => {
      const s = snaps[i + 1]
      markers.push({ x: s.p.x, y: s.p.y, color: '#f59e0b', label: v.navn, anchor: 'start' })
    })
    if (maalNavn) markers.push({ x: b.x, y: b.y, color: '#dc2626', label: maalNavn, anchor: 'end' })

    const overlay = buildRouteOverlaySvg({
      routes: routes.map(r => ({ coordinates: r.coordinates, shortest: r.shortest })),
      selectedIndex,
      connectors,
      markers,
      start: [a.x, a.y],
      dest: [b.x, b.y],
      style: overlayStyleFor(rutebreddeFaktor),
    })
    const svg = injectOverlay(svgForOutput(state.map.svg), overlay)

    const slug = navn.replace(/[^a-z0-9æøå]+/gi, '-').toLowerCase()
    const svgPath = resolve(filsti ?? resolve(tmpdir(), 'lende-mcp', `${slug}.svg`))
    mkdirSync(dirname(svgPath), { recursive: true })
    writeFileSync(svgPath, svg)

    const valgt = found[sel]
    const climb = climbFor(valgt.coordinates)
    return jsonResult({
      status: 'ok',
      svgPath,
      svgKb: Math.round(svg.length / 1024),
      antallRuterTegnet: routes.length,
      underlagsvalg: erNoytral(pref) ? undefined : { ...pref, tekst: prefTekst(pref) },
      valgtRute: {
        indeks: sel,
        type: valgt.shortest ? 'kortest' : 'sti-foretrukket',
        underlag: underlagFor(rg, valgt, pref),
        lengdeM: Math.round(valgt.lengthM),
        stigningM: climb?.ascent ?? null,
        fallM: climb?.descent ?? null,
        estimertGangtidMin: estWalkMinutes(valgt.lengthM, climb?.ascent, climb?.descent),
      },
      snappingM: { start: Math.round(startSnap.node.distM), maal: Math.round(maalSnap.node.distM) },
    })
  },
)

server.registerTool(
  'berik_rute',
  {
    title: 'Berik rute (kulturminner / vern / arter)',
    description:
      'Planlegger en rute (evt. innom via-punkter) på sist bygde kart og finner hva som ' +
      'ligger LANGS den: fredede kulturminner (Riksantikvaren), verneområder ruten går ' +
      'gjennom (Naturbase), og rødlistede arter i korridoren (GBIF × norsk rødliste). ' +
      'Hver kilde faller pent tilbake til tomt hvis den er utilgjengelig (se «kilder»).',
    inputSchema: {
      start: z.object({ lat: z.number(), lon: z.number() }).describe('Startpunkt'),
      maal: z.object({ lat: z.number(), lon: z.number() }).describe('Målpunkt'),
      via: z.array(z.object({ lat: z.number(), lon: z.number(), navn: z.string().optional() }))
        .optional().describe('Via-punkter ruten må innom, i rekkefølge'),
      bufferM: z.number().min(20).max(1000).default(150).describe('Korridor-bredde (halv) i meter'),
    },
  },
  async ({ start, maal, via, bufferM }) => {
    requireMap()
    const { found, sel, route, enrichment } = await planAndEnrich([start, ...(via ?? []), maal], { bufferM })
    const climb = climbFor(route)
    return jsonResult({
      status: 'ok',
      rute: {
        lengdeM: Math.round(found[sel].lengthM),
        stigningM: climb?.ascent ?? null,
        fallM: climb?.descent ?? null,
        estimertGangtidMin: estWalkMinutes(found[sel].lengthM, climb?.ascent, climb?.descent),
      },
      kulturminner: enrichment.kulturminner,
      reservater: enrichment.reservater,
      arter: enrichment.arter,
      vannstasjoner: enrichment.vannstasjoner,
      kilder: enrichment.kilder,
    })
  },
)

server.registerTool(
  'turrapport_svg',
  {
    title: 'Turrapport (samle-SVG)',
    description:
      'Lager én komplett turrapport som SVG: kartutsnitt med ruten tegnet inn, høydeprofil, ' +
      'funn langs ruten (kulturminner / verneområder / rødlistede arter) og en veibeskrivelse ' +
      'med sti-kryss-varsler («ta til venstre ved …»). Skriver både SVG-en og en delbar ' +
      'Markdown-versjon (.md) til disk og returnerer stiene. Ett kall = ferdig oppsummering.',
    inputSchema: {
      start: z.object({ lat: z.number(), lon: z.number() }).describe('Startpunkt'),
      maal: z.object({ lat: z.number(), lon: z.number() }).describe('Målpunkt'),
      via: z.array(z.object({ lat: z.number(), lon: z.number(), navn: z.string().optional() }))
        .optional().describe('Via-punkter ruten må innom, i rekkefølge'),
      bufferM: z.number().min(20).max(1000).default(150).describe('Korridor-bredde (halv) i meter for funn'),
      ruteIndeks: z.number().int().min(0).default(0).describe('Hvilket rute-alternativ som brukes'),
      startNavn: z.string().optional().describe('Etikett ved start'),
      maalNavn: z.string().optional().describe('Etikett ved mål'),
      rutebreddeFaktor: z.number().min(0.1).max(3).default(1)
        .describe('Skalerer rutestrekens bredde (1 = appens standard, 0.33 = tredjedel)'),
      tittel: z.string().optional().describe('Rapport-tittel'),
      navn: z.string().default('turrapport').describe('Kartnavn, brukes i filnavn'),
      filsti: z.string().optional().describe('Hvor SVG-en skrives (default: tmp)'),
    },
  },
  async ({ start, maal, via, bufferM, ruteIndeks, startNavn, maalNavn, rutebreddeFaktor, tittel, navn, filsti }) => {
    requireMap()
    const viaPts = via ?? []
    const { found, sel, route, snaps, enrichment } = await planAndEnrich(
      [start, ...viaPts, maal], { bufferM, ruteIndeks })

    // Rute-overlay på kartet (samme stil som tegn_rute_svg).
    const startSnap = snaps[0], maalSnap = snaps[snaps.length - 1]
    const a = startSnap.p, b = maalSnap.p
    const connectors = [
      { from: [a.x, a.y], to: startSnap.node.pos },
      { from: [b.x, b.y], to: maalSnap.node.pos },
    ]
    const markers = []
    if (startNavn) markers.push({ x: a.x, y: a.y, color: '#16a34a', label: startNavn, anchor: 'start' })
    viaPts.forEach((v, i) => markers.push({ x: snaps[i + 1].p.x, y: snaps[i + 1].p.y, color: '#f59e0b', label: v.navn, anchor: 'start' }))
    if (maalNavn) markers.push({ x: b.x, y: b.y, color: '#dc2626', label: maalNavn, anchor: 'end' })
    const overlay = buildRouteOverlaySvg({
      routes: [{ coordinates: route, shortest: found[sel].shortest }],
      selectedIndex: 0, connectors, markers, start: [a.x, a.y], dest: [b.x, b.y],
      style: overlayStyleFor(rutebreddeFaktor),
    })
    const mapSvg = injectOverlay(svgForOutput(state.map.svg), overlay)

    // Høydeprofil + sti-kryss-varsler.
    const profile = sampleProfile({ points: route.map(([x, y]) => ({ x, y })) }, state.map.dem, kartPunktSkala())
    const rg = ensureRoutingGraph()
    // POI-ene har transform-korrekte posisjoner (bedre kryss-anker enn rå
    // <text>-x/y); faller tilbake til alle tekst-etiketter om ingen POI finnes.
    const poi = extractMapPoiFromSvg(state.map.svg).map(p => ({ x: p.x, y: p.y, name: p.navn }))
    const namedPoints = poi.length ? poi : extractNamedPointsFromSvg(state.map.svg)
    const junctionAt = ([x, y]) => { const id = rg.nodeAt([x, y], 5); return id ? rg.graph.degree(id) >= 3 : false }
    const cues = routeCues(route, { junctionAt, namedPoints })

    const climb = climbFor(route)
    const lengthM = found[sel].lengthM
    const reportArgs = {
      title: tittel ?? `${startNavn ?? 'Start'} → ${maalNavn ?? 'Mål'}`,
      summary: {
        distanceM: lengthM, ascentM: climb?.ascent, descentM: climb?.descent,
        timeMin: estWalkMinutes(lengthM, climb?.ascent, climb?.descent),
        viaNavn: viaPts.map(v => v.navn).filter(Boolean),
      },
      enrichment, cues,
    }
    const svg = buildTripReportSvg({ ...reportArgs, mapSvg, profile })
    const md = buildTripReportMarkdown(reportArgs)

    const slug = navn.replace(/[^a-z0-9æøå]+/gi, '-').toLowerCase()
    const svgPath = resolve(filsti ?? resolve(tmpdir(), 'lende-mcp', `${slug}.svg`))
    const mdPath = svgPath.replace(/\.svg$/i, '') + '.md'
    mkdirSync(dirname(svgPath), { recursive: true })
    writeFileSync(svgPath, svg)
    writeFileSync(mdPath, md)

    return jsonResult({
      status: 'ok',
      svgPath,
      mdPath,
      svgKb: Math.round(svg.length / 1024),
      rute: {
        lengdeM: Math.round(lengthM),
        stigningM: climb?.ascent ?? null,
        estimertGangtidMin: estWalkMinutes(lengthM, climb?.ascent, climb?.descent),
      },
      funn: {
        kulturminner: enrichment.kulturminner.length,
        reservater: enrichment.reservater.length,
        rodliste: enrichment.arter?.rodliste?.antall ?? null,
        vannstasjoner: enrichment.vannstasjoner.length,
        veibeskrivelseSteg: cues.length,
      },
      kilder: enrichment.kilder,
    })
  },
)

// Gyldige nøkler listes i beskrivelsen så klienten slipper prøving/feiling —
// hentet fra SAMME katalog som appens drawer (mapLayerCatalog/strokeOverrides).
const LAG_DOC = LAYERS.map(l => `${l.key} (${l.label})`).join(', ')
const KARTSTIL_KEYS = KARTSTILER.map(s => s.key)
const KARTSTIL_DOC = KARTSTILER.map(s => `«${s.key}» (${s.label}): ${s.beskrivelse}`).join(' ')
const STREK_DOC = STROKE_GROUPS.map(g => `${g.id} (${g.label})`).join(', ')
const THEMES = listThemes()
const TEMA_KEYS = THEMES.map(t => t.key)
const TEMA_DOC = THEMES
  .map(t => `«${t.key}» (${t.label}, ${t.group}): ${t.beskrivelse}${t.autoHideLayers ? ' Skjuler automatisk alle lag unntatt høydekurver.' : ''}`)
  .join(' ')

server.registerTool(
  'juster_kart',
  {
    title: 'Juster kartvisning (kartstil / lag / strek)',
    description:
      'Justerer visningen av sist bygde kart med SAMME valg som en bruker har i appens ' +
      'drawer: kartstil, tema, lag-toggles fra Kartlag-fanen, global strek-skala ' +
      '(Strek-knotten) og per-gruppe strektykkelse (Strek-panelet). Innstillingene huskes og ' +
      'påføres alle senere SVG-er (tegn_rute_svg / turrapport_svg / bygg_kart) til de ' +
      'nullstilles — som drawer-tilstand i appen. Kart-SVG-en på disk skrives om med ' +
      'innstillingene bakt inn. ' +
      `Kartstiler (ETT valg som setter tema, lag, strek og sti-farger samtidig — start her): ${KARTSTIL_DOC} ` +
      `Temaer (finjustering av fargene alene): ${TEMA_DOC} ` +
      `Lag-nøkler: ${LAG_DOC}, dybde (Sjøkart-dybde på hovedkartet). ` +
      `${SKI_VEILEDNING} ` +
      `Strek-grupper: ${STREK_DOC}.`,
    inputSchema: {
      tema: z.enum(TEMA_KEYS).optional()
        .describe('Fargetema (som Tema-knappene i appen) — «light» er default ISOM'),
      kartstil: z.enum(KARTSTIL_KEYS).optional()
        .describe('Kartstil (som Kartstil-fanen i appen): setter tema, lag, strek-profil og '
          + 'sti-farger i én operasjon. Nullstiller tidligere lag-valg. Eksplisitte felter '
          + 'under overstyrer stilens verdier.'),
      lag: z.record(z.boolean()).optional()
        .describe('Enkelt-lag av/på oppå kartstil/default, f.eks. {"kontur": false}'),
      strekSkala: z.number().min(0.1).max(3).optional()
        .describe('Global strek-skala (--stroke-scale), 1 = som bygget'),
      strek: z.record(z.number().min(0.4).max(3)).optional()
        .describe('Per-gruppe strek-multiplikator, f.eks. {"sti": 0.6} (0.4–3, 1 = nøytral)'),
      stiFarger: z.object({
        fg: z.string().optional().describe('Farge på den stiplede sti-streken (505/506/507)'),
        bg: z.string().optional().describe('Farge på den kontinuerlige underlinja (505/506)'),
      }).optional()
        .describe('Sti-farger som 6-sifret hex, f.eks. {"fg": "#7a4fa3"} — utelatt = følg temaet'),
      nullstill: z.boolean().default(false)
        .describe('Fjern alle innstillinger først (som «Nullstill» i Lag-fanen)'),
    },
  },
  async ({ tema, kartstil, lag, strekSkala, strek, stiFarger, nullstill }) => {
    const prev = nullstill ? {} : (state.innstillinger ?? {})
    // Tema-bytte nullstiller enkelt-lag-valg når temaet auto-skjuler lag
    // (Curves) — speiler appens onThemeChange.
    const nextTema = tema ?? prev.tema
    const temaResetsLag = tema && THEMES.find(t => t.key === tema)?.autoHideLayers
    const next = {
      tema: nextTema === 'light' ? undefined : nextTema,
      kartstil: kartstil ?? (temaResetsLag ? undefined : prev.kartstil),
      // Kartstil-bytte nullstiller enkelt-lag-valg (samme semantikk som appen).
      lag: (kartstil || temaResetsLag) ? { ...(lag ?? {}) } : { ...(prev.lag ?? {}), ...(lag ?? {}) },
      strekSkala: strekSkala ?? prev.strekSkala,
      strek: { ...(prev.strek ?? {}), ...(strek ?? {}) },
      stiFarger: { ...(prev.stiFarger ?? {}), ...(stiFarger ?? {}) },
    }
    // Validerer nøkler (kaster med liste over gyldige ved feil).
    const visible = resolveVisibleLayers(next)
    buildSettingsCss(next)

    const neutral = !next.tema && !next.kartstil && !Object.keys(next.lag).length
      && next.strekSkala == null && !Object.keys(next.strek).length
      && !Object.keys(next.stiFarger).length
    state.innstillinger = neutral ? null : next

    let svgPath = null
    if (state.map) {
      svgPath = state.map.svgPath
      writeFileSync(svgPath, svgForOutput(state.map.svg))
    }
    const skjulteLag = LAYERS.filter(l => !visible.has(l.key)).map(l => l.key)
    return jsonResult({
      status: 'ok',
      svgPath,
      innstillinger: state.innstillinger ?? 'nullstilt (som bygget)',
      skjulteLag,
      merknad: state.map
        ? 'Kart-SVG-en er skrevet om; innstillingene påføres også senere rute-/rapport-SVG-er.'
        : 'Ingen kart bygget ennå — innstillingene påføres når et kart bygges.',
    })
  },
)

server.registerTool(
  'finn_poi_paa_kart',
  {
    title: 'Finn interessepunkter på kartet',
    description:
      'Leser navngitte interessepunkter fra sist bygde kart — topper, hytter, vann, ' +
      'steder, områder og naturreservat — med koordinater. Bruk til å oppdage mål og ' +
      'via-punkter uten manuell koordinat-oppslag (mat rett inn i planlegg_rute / ' +
      'tegn_rute_svg / turrapport_svg). Filtrer på type og/eller fritekst-søk.',
    inputSchema: {
      typer: z.array(z.enum(Object.values(POI_LABELS)))
        .optional().describe('Begrens til typer, f.eks. ["topp","hytte","vann"]'),
      sok: z.string().optional().describe('Fritekst-filter på navnet'),
      maks: z.number().int().min(1).max(200).default(60).describe('Maks antall treff'),
    },
  },
  async ({ typer, sok, maks }) => {
    requireMap()
    const meta = svgMeta()
    const all = extractMapPoiFromSvg(state.map.svg)
    const filtered = filterPoi(all, { typer, sok })
      .map(p => {
        const ll = svgToWgs84(p.x, p.y, meta)
        return { navn: p.navn, type: p.type, lat: Number(ll.lat.toFixed(6)), lon: Number(ll.lon.toFixed(6)) }
      })
      .slice(0, maks)
    // Antall pr type (av alt funnet, før maks-cap) for en rask oversikt.
    const perType = {}
    for (const p of all) perType[p.type] = (perType[p.type] ?? 0) + 1
    return jsonResult({ status: 'ok', antall: filtered.length, perType, poi: filtered })
  },
)

server.registerTool(
  'sok_kart',
  {
    title: 'Søk på kartet (vann / topp / navn)',
    description:
      'Søker i sist bygde kart med SAMME logikk som appens søkefelt. Fritekst matcher ' +
      'stedsnavn / vann / topper / områder. Spesial-nøkkelord gir rangerte oversikter: ' +
      '«vann» (også «innsjø» / «tjern») lister ALLE ferskvann i utsnittet, navnløse ' +
      'inkludert, sortert på areal (størst først); «topp» (også «topper») lister de ' +
      'høyeste toppene sortert på moh; «parkering» (også «utfart») lister utfarts-' +
      'parkeringer. Returnerer navn, type, koordinat (WGS84) og — der det finnes — høyde ' +
      '(moh) og areal. Mat treff rett inn i planlegg_rute / tegn_rute_svg / turrapport_svg.',
    inputSchema: {
      sok: z.string().min(1)
        .describe('Fritekst-navn ELLER nøkkelord: «vann», «topp», «parkering» (m. synonymer)'),
      maks: z.number().int().min(1).max(200).default(30)
        .describe('Maks antall treff for fritekst-søk (nøkkelord-oversikter lister alt uansett)'),
    },
  },
  async ({ sok, maks }) => {
    requireMap()
    const meta = svgMeta()
    const treff = searchMapSvg(state.map.svg, sok, maks).map(r => {
      const ll = svgToWgs84(r.x, r.y, meta)
      const o = {
        navn: r.name,
        type: r.label ?? r.kind,
        lat: Number(ll.lat.toFixed(6)),
        lon: Number(ll.lon.toFixed(6)),
      }
      if (Number.isFinite(r.ele)) o.moh = Math.round(r.ele)
      if (Number.isFinite(r.areaM2) && r.areaM2 > 0) {
        o.arealM2 = Math.round(r.areaM2)
        o.areal = formatAreaShort(r.areaM2)
      }
      return o
    })
    return jsonResult({ status: 'ok', sok, antall: treff.length, treff })
  },
)

server.registerTool(
  'vannmalestasjoner',
  {
    title: 'NVE vannmålestasjoner (sanntid)',
    description:
      'Henter hydrologiske målestasjoner (NVE HydAPI) i et område med SISTE vannføring ' +
      '(m³/s), vannstand (m) og vanntemperatur (°C), pluss nedbørfelt-areal, moh, kommune og ' +
      'eier + lenke til NVEs Sildre-side. Område velges på én av tre måter: (1) utelat alt → ' +
      'bruk sist bygde kart sitt utsnitt, (2) senter {lat,lon} + radiusKm, eller (3) eksplisitt ' +
      'bbox. Går via Cloudflare-proxyen (ingen nøkkel nødvendig); tom liste ved nettfeil.',
    inputSchema: {
      senter: z.object({ lat: z.number(), lon: z.number() }).optional()
        .describe('Senterpunkt for søket (brukes med radiusKm)'),
      radiusKm: z.number().min(0.5).max(50).default(10)
        .describe('Søkeradius i km rundt senter (default 10)'),
      bbox: z.object({
        south: z.number(), west: z.number(), north: z.number(), east: z.number(),
      }).optional().describe('Eksplisitt WGS84-bbox — overstyrer senter/kart'),
      maks: z.number().int().min(1).max(200).default(60).describe('Maks antall stasjoner'),
    },
  },
  async ({ senter, radiusKm, bbox, maks }) => {
    const omrade = bbox
      ? bbox
      : senter
        ? bboxAround(senter.lat, senter.lon, radiusKm)
        : (requireMap(), mapBboxWgs84())
    const stations = await fetchStationsForBbox(omrade)
    const stasjoner = (await Promise.all(
      stations.slice(0, maks).map(async st => {
        const latest = await fetchStationLatest(st).catch(() => ({}))
        const info = pickStationInfo(st)
        const o = {
          navn: st.stationName ?? 'NVE-stasjon',
          stasjonsId: st.stationId,
          lat: Number(Number(st.latitude).toFixed(6)),
          lon: Number(Number(st.longitude).toFixed(6)),
          sildreUrl: sildreStationUrl(st.stationId),
        }
        if (latest?.discharge) o.vannforing = { verdi: latest.discharge.value, tid: latest.discharge.time }
        if (latest?.waterLevel) o.vannstand = { verdi: latest.waterLevel.value, tid: latest.waterLevel.time }
        if (latest?.waterTemp) o.vanntemp = { verdi: latest.waterTemp.value, tid: latest.waterTemp.time }
        if (info.basinArea != null) o.nedborfeltKm2 = info.basinArea
        if (info.masl != null) o.moh = info.masl
        if (info.council) o.kommune = info.council
        if (info.stationType) o.stasjonstype = info.stationType
        if (info.owner) o.eier = info.owner
        return o
      }),
    ))
    return jsonResult({ status: 'ok', omrade, antall: stasjoner.length, stasjoner })
  },
)

const transport = new StdioServerTransport()
await server.connect(transport)
console.error('lende MCP-server kjører (stdio)')

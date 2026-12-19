// Vann-sammenslåingen: hvordan OSM-vann og de autoritative norske kildene
// (N50/NVE-innsjø, Sjøkart) slås sammen til ÉN vann-stack.
//
// Delt av appen (createMapFlow) og den headless kart-byggingen (mcp/headless,
// som MCP-serveren og fasit-suiten bygger gjennom). De to hadde hver sin
// versjon, og de sprikte: appen gjorde per-flate-dekningstester og beholdt
// elveløp, mens headless kastet ALT OSM-vann i det kilden returnerte én eneste
// innsjø. Resultatet var at MCP-bygde kart mistet elvene sine — Rondvassbu gikk
// fra 72,7 til 14,6 km elv, Kolstadøya fra 7,5 til 0. Nå er det én kode.
//
// PRINSIPPET: en kilde er autoritativ for DET DEN FAKTISK LEVERER, og ikke for
// noe mer. NVE Innsjødatabasen leverer stillestående ferskvann — innsjøer og
// magasiner, med korrekte øy-hull — og INGENTING annet: ingen elveløp, ingen
// bekker, ingen havflate. Derfor avledes hvert undertrykkelses-flagg av hva
// kilden inneholder, ikke av at den svarte i det hele tatt.
//
// Det siste var den konkrete feilen (v5.18.3). Fram til da het flagget
// `n50HasFreshwater` og styrte BÅDE innsjø-flater og bekke-LINJER. Den gang
// hentet kilden hele N50-vannstacken (Havflate + Innsjø + ElvBekk), så det
// stemte. Da kilden ble lagt om til NVE Innsjødatabasen (innsjøer alene),
// beholdt flagget navnet og konsumentene sin oppførsel — og OSM-bekkene ble
// undertrykt av en kilde som ikke har en eneste bekk å erstatte dem med.

import { isOsmWaterSalty, isFlowingWaterArea } from './symbolizer.js'
import { pointInRing } from './marineTopology.js'
import { bassengPunkt } from './vannEtikett.js'

// Areal-vektet sentroid (lon/lat) for en ring av {lat,lon}- eller [lon,lat]-
// punkter. Faller til punkt-gjennomsnitt for degenererte ringer.
export function ringCentroidLonLat(pts) {
  if (!Array.isArray(pts) || pts.length === 0) return null
  const lon = (p) => (p.lon ?? p[0]); const lat = (p) => (p.lat ?? p[1])
  const n = pts.length
  let a = 0, cx = 0, cy = 0
  for (let i = 0; i < n; i++) {
    const p1 = pts[i], p2 = pts[(i + 1) % n]
    const x1 = lon(p1), y1 = lat(p1), x2 = lon(p2), y2 = lat(p2)
    const cross = x1 * y2 - x2 * y1
    a += cross; cx += (x1 + x2) * cross; cy += (y1 + y2) * cross
  }
  if (a !== 0 && Number.isFinite(cx)) return [cx / (3 * a), cy / (3 * a)]
  let sx = 0, sy = 0, c = 0
  for (const p of pts) { sx += lon(p); sy += lat(p); c++ }
  return c ? [sx / c, sy / c] : null
}

// Representativt indre punkt [lon,lat] for et OSM-vann-element (way eller
// multipolygon-relation). Brukes til å teste om en kilde faktisk dekker flata.
export function elementRepPoint(el) {
  if (Array.isArray(el?.geometry) && el.geometry.length) {
    return ringCentroidLonLat(el.geometry)
  }
  if (Array.isArray(el?.members)) {
    let best = null
    for (const m of el.members) {
      if ((m.role === 'outer' || !m.role) && Array.isArray(m.geometry) && m.geometry.length >= 3) {
        if (!best || m.geometry.length > best.length) best = m.geometry
      }
    }
    if (best) return ringCentroidLonLat(best)
  }
  return null
}

/**
 * Ytre ringer (lon/lat) fra en liste kart-elementer — dekningsflaten en kilde
 * er autoritativ innenfor.
 *
 * `inkluderWays` er med fordi appen har hentet ringene på to ulike måter for
 * de to kildene sine: N50-vann fra både `way.geometry` og relations-medlemmer,
 * NVE-innsjøer BARE fra medlemmer. Det siste betyr at en hull-løs NVE-innsjø
 * (som er en `way`) ikke gir dekning. Det ser ut som en forglemmelse, men å
 * rette den her ville endret appens vann-rendring uten at noen måler det —
 * fasit-suiten bygger gjennom headless, som ikke henter NVE-laget i det hele
 * tatt. Derfor er asymmetrien beholdt og synlig i stedet for stilltiende rettet.
 */
export function ytreRinger(elementer, { inkluderWays = true } = {}) {
  const ringer = []
  for (const el of elementer ?? []) {
    if (inkluderWays && el?.type === 'way' && Array.isArray(el.geometry) && el.geometry.length >= 3) {
      ringer.push(el.geometry.map(g => [g.lon, g.lat]))
    } else if (Array.isArray(el?.members)) {
      for (const m of el.members) {
        if ((m.role === 'outer' || !m.role) && Array.isArray(m.geometry) && m.geometry.length >= 3) {
          ringer.push(m.geometry.map(g => [g.lon, g.lat]))
        }
      }
    }
  }
  return ringer
}

/**
 * Hva inneholder den autoritative kilden faktisk?
 *
 * `harElveflate` kom til i v7.9.0 med N50-elveflatene, og den er avledet på
 * nøyaktig samme måte som de tre andre — av INNHOLDET, ikke av at kilden
 * svarte. Det er hele lærdommen fra v5.18.3: da kilden ble lagt om fra hele
 * N50-vannstacken til NVE Innsjødatabasen, beholdt flaggene navnene sine og
 * konsumentene sin oppførsel, og OSM-bekkene ble undertrykt av en kilde uten
 * én eneste bekk å erstatte dem med.
 *
 * @param {Array} kilde  elementene kilden leverte (N50-vann / NVE-innsjø)
 * @returns {{harSjo: boolean, harInnsjo: boolean, harBekk: boolean, harElveflate: boolean}}
 */
export function vannKildeFlagg(kilde) {
  const els = kilde ?? []
  return {
    harSjo: els.some(el => el.tags?.water === 'sea' || el.tags?.salt === 'yes'),
    harInnsjo: els.some(el => el.tags?.natural === 'water' && el.tags?.salt !== 'yes'),
    harBekk: els.some(el => el.tags?.waterway === 'stream' || el.tags?.waterway === 'ditch'),
    harElveflate: els.some(el => isFlowingWaterArea(el.tags ?? {})),
  }
}

const dekketAv = (el, ringer) => {
  if (!ringer || ringer.length === 0) return false
  const p = elementRepPoint(el)
  if (!p) return false
  for (const ring of ringer) if (pointInRing(p[0], p[1], ring)) return true
  return false
}

// Per-element OSM-vann-filter. De autoritative norske kildene (N50 vann, NVE
// innsjø-flater, Sjøkart) er foretrukket der de finnes, men de dekker bare
// deler av vann-stacken:
//   • Saltvann → behold kun hvis kilden ikke har sjø (ellers er den autoritativ).
//   • Elve-/kanal-/bekke-FLATER (isFlowingWaterArea) → behold, UNNTATT der en
//     kilde med ekte elveflater dekker dem (`n50ElvRings`). Fram til v7.9.0 sto
//     det «behold ALLTID», og det var riktig så lenge: NVE Innsjødatabasen har
//     ingen elver, så en undertrykkelse der ville droppet brede elver
//     (Drammenselva, tagget natural=water+water=river) og latt bare den
//     hårtynne waterway=river-senterlinja (304) stå igjen. Regelen var aldri
//     «elveflater er hellige» — den var «kilden er autoritativ for DET DEN
//     LEVERER». N50 Arealdekke leverer 21 313 elveflater, og da gjelder samme
//     per-flate-dekningstest som for innsjøene. Uten ringene oppfører den seg
//     nøyaktig som før.
//   • Innsjø-flate → undertrykk KUN der kilden faktisk har en innsjø som dekker
//     flata (sentroiden ligger i en kilde-ring). NVEs respons er ofte
//     UFULLSTENDIG (ArcGIS-record-cap returnerer bare de første N flatene i
//     bbox-en), så en blanket «NVE finnes → dropp ALT OSM-ferskvann» slettet
//     innsjøer NVE ikke returnerte (Ulvenvatnet i Dikemark forsvant helt, og
//     Rondvassbu mistet 37 navnløse høyfjells-tjern). Per-flate-dekning gjør
//     kilden autoritativ DER den har data og lar OSM fylle hullene. Mistaggede
//     flom-innsjøer (Røssvatnet) dekkes fortsatt av sin NVE-innsjø →
//     undertrykt som før.
//   • Bekke-/grøfte-LINJER → undertrykk kun når kilden SELV har bekker
//     (`n50HasStreams`). NVE Innsjødatabasen har ingen, så der beholdes OSM.
// I nettleseren feiler WFS-kildene ofte (CORS) → alle flagg false → alt
// OSM-vann beholdes uendret.
export function filterOsmWaterElements(elements, flags = {}) {
  const {
    n50HasSea = false, n50HasStreams = false,
    nveLakeRings = null, n50WaterRings = null, n50ElvRings = null,
  } = flags
  const nveRings = Array.isArray(nveLakeRings) ? nveLakeRings : null
  const n50Rings = Array.isArray(n50WaterRings) ? n50WaterRings : null
  const elvRings = Array.isArray(n50ElvRings) ? n50ElvRings : null
  return (elements ?? []).filter(el => {
    const tags = el.tags ?? {}
    const isWaterPolygon = tags.natural === 'water' || !!tags.water ||
                           tags.natural === 'bay' || tags.natural === 'strait' ||
                           tags.place === 'sea' || tags.place === 'ocean'
    if (isWaterPolygon) {
      if (isOsmWaterSalty(tags)) return !n50HasSea
      // Elveløp som flate: undertrykk KUN der en kilde med ekte elveflater
      // dekker den. Uten `n50ElvRings` er dette «behold alltid», som før.
      if (isFlowingWaterArea(tags)) return !dekketAv(el, elvRings)
      // N50 (FGB) er autoritativ DER den har innsjøen, og har de riktige øy-
      // hullene. Overlappende OSM-innsjø (også NAVNGITT, f.eks. Setten) droppes
      // så den hull-løse OSM-kopien ikke males opakt over øya (Kolstadøya).
      if (dekketAv(el, n50Rings)) return false
      // Ferskvanns-polygon: kilden er autoritativ KUN der den har innsjøen.
      // Dekker den ikke flata, er OSM eneste kilde til at vannet finnes — da
      // skal det stå, navngitt eller ei. Fram til v5.18.3 falt navnløse tjern
      // gjennom til en blankett-regel («kilden har ferskvann → dropp resten»),
      // og et høyfjellskart der de fleste tjern er navnløse mistet dem i bunt:
      // Rondvassbu gikk fra 50 til 13 vannflater. Blankett-regelen er arven
      // etter designet FØR per-flate-dekningstesten; nå avgjør dekningen alene.
      if (dekketAv(el, nveRings)) return false
      return true
    }
    if (tags.waterway === 'stream' || tags.waterway === 'ditch') {
      return !n50HasStreams
    }
    return true
  })
}

const normNavn = (t) => String(t?.name ?? t?.navn ?? '').trim().toLowerCase()

const ringArealM2 = (pts) => {
  if (!Array.isArray(pts) || pts.length < 3) return 0
  const k = Math.cos(pts[0].lat * Math.PI / 180) * 111320
  let a = 0
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length]
    a += (p.lon * q.lat - q.lon * p.lat)
  }
  return Math.abs(a) / 2 * k * 111320
}

const SAMME_VANN_ANDEL = 0.7

function delvannNode(el, p) {
  const tags = el.tags
  const ytre = el.geometry ??
    el.members?.filter(m => m.role === 'outer' || !m.role)
      .sort((a, b) => (b.geometry?.length ?? 0) - (a.geometry?.length ?? 0))[0]?.geometry
  // Midt i bassenget, ikke i tyngdepunktet. Lengdegradene skaleres så
  // avstandene er like i begge akser.
  const k = Math.cos(p[1] * Math.PI / 180)
  const bp = ytre?.length >= 3 ? bassengPunkt(ytre.map(g => [g.lon * k, g.lat])) : null
  const sted = bp ? [bp.x / k, bp.y] : p
  return {
    type: 'node', id: `delvann-${el.id}`, lon: sted[0], lat: sted[1],
    tags: { 'lende:delvann': 'yes', name: String(tags.name ?? tags.navn).trim(),
            'lende:arealM2': String(Math.round(ringArealM2(ytre))) },
  }
}

/**
 * Navn på DELBASSENG. Kilden kan levere flere navngitte vann som én flate med
 * ett navn: NVE har Verkensvannet, Ulvenvannet og Svinesjøen på Dikemark som
 * én innsjø («Verkensvannet», 0,96 km²). OSM-flatene undertrykkes riktig — men
 * navnene deres gikk med. De reddes her som rene navnepunkter
 * (`lende:delvann`), som mapBuilder tegner som vann-navn med høyde.
 * Flata er fortsatt kildens; bare navnet er OSMs.
 */
export function delvannNavn(osm, beholdt, kilder) {
  const igjen = new Set(beholdt)
  const kildeRinger = []
  for (const k of kilder ?? []) {
    const navn = normNavn(k.tags)
    for (const ring of ytreRinger([k])) {
      kildeRinger.push({ ring, navn, areal: ringArealM2(ring.map(([lon, lat]) => ({ lon, lat }))) })
    }
  }
  if (!kildeRinger.length) return []
  const ut = []
  const sett = new Set()
  const hoved = new Map()
  const medDelvann = new Set()
  for (const el of osm ?? []) {
    if (igjen.has(el) || el.type === 'node') continue
    const tags = el.tags ?? {}
    const navn = normNavn(tags)
    if (!navn || sett.has(navn)) continue
    const erInnsjo = (tags.natural === 'water' || !!tags.water) &&
                     !isOsmWaterSalty(tags) && !isFlowingWaterArea(tags)
    if (!erInnsjo) continue
    const p = elementRepPoint(el)
    if (!p) continue
    const kilde = kildeRinger.find(k => pointInRing(p[0], p[1], k.ring))
    if (!kilde) continue
    const node = delvannNode(el, p)
    if (kilde.navn === navn) {
      if (!hoved.has(kilde)) hoved.set(kilde, node)
      continue
    }
    // Dekker OSM-vannet nesten hele flata, er det samme innsjø med en annen
    // skrivemåte (Svarteputt/Svartputten), ikke et delbasseng.
    if (Number(node.tags['lende:arealM2']) > SAMME_VANN_ANDEL * kilde.areal) continue
    sett.add(navn)
    medDelvann.add(kilde)
    ut.push(node)
  }
  // Kildens eget navn står ellers i bassengpunktet for HELE flata, som i et
  // sammenhengende basseng kan ligge i et av delbassengene (Dikemarkvannene:
  // «Verkensvannet» oppå «Ulvenvannet»). mapBuilder flytter det hit.
  for (const [kilde, node] of hoved) {
    if (!medDelvann.has(kilde)) continue
    node.tags['lende:delvann'] = 'hoved'
    ut.push(node)
  }
  return ut
}

/**
 * Slå sammen OSM-vann med de autoritative kildene. ÉN funksjon for begge
 * pipelinene — appen og headless skal produsere samme vann av samme data.
 *
 * @param {{osm: Array, n50Water?: Array, nveLakes?: Array, n50Rivers?: Array}} arg
 *   osm        alle OSM-elementer (ikke bare vann — resten passerer uberørt)
 *   n50Water   N50/NVE-innsjø-flater (fetchN50Water)
 *   nveLakes   NVE-innsjøer fra identify-fallbacken (fetchNveLakePolygons)
 *   n50Rivers  N50-elveflater fra de bakte flisene (fetchN50Vann)
 * @returns {Array} elementlista, klar for buildSvg
 */
export function slaaSammenVann({ osm = [], n50Water = [], nveLakes = [], n50Rivers = [] }) {
  const flagg = vannKildeFlagg(n50Water)
  const n50WaterRings = ytreRinger(n50Water)
  // Se ytreRinger: NVE-ringene hentes bare fra relations, som i appen.
  const nveLakeRings = ytreRinger(nveLakes, { inkluderWays: false })
  // Elveringene er EGNE og blandes ikke inn i n50WaterRings. De to
  // undertrykker hver sin ting — elveflater mot innsjøflater — og en felles
  // liste ville latt en elv drepe en innsjø ved sitt eget utløp, og omvendt.
  // `harElveflate` er porten: har kilden ingen elveflater, sendes ingen ringer,
  // og «behold alltid»-oppførselen fra før v7.9.0 står.
  const elvFlagg = vannKildeFlagg(n50Rivers)
  const n50ElvRings = elvFlagg.harElveflate ? ytreRinger(n50Rivers) : null

  // `harInnsjo` mates BEVISST ikke inn: for innsjø-flater er det DEKNINGEN
  // (ringene) som avgjør, ikke om kilden har innsjøer i det hele tatt.
  const ut = filterOsmWaterElements(osm, {
    n50HasSea: flagg.harSjo,
    n50HasStreams: flagg.harBekk,
    nveLakeRings,
    n50WaterRings,
    n50ElvRings,
  })
  ut.push(...delvannNavn(osm, ut, [...n50Water, ...nveLakes]))
  if (n50Water.length) ut.push(...n50Water)
  // NVE-innsjøer som N50 alt dekker droppes (N50 har de korrekte øy-hullene).
  const nveBeholdt = n50WaterRings.length
    ? nveLakes.filter(l => !dekketAv(l, n50WaterRings))
    : nveLakes
  if (nveBeholdt.length) ut.push(...nveBeholdt)
  // Elveflatene legges til SIST, og de filtreres ikke mot innsjø-kildene:
  // bekke- og elveLINJENE fra OSM står urørt uansett (de er 304, ikke flater),
  // og det er nettopp de smale løpene N50 ikke har som flate.
  if (n50Rivers.length) ut.push(...n50Rivers)
  return ut
}

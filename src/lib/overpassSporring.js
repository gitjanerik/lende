// Spørringene kartet stiller Overpass. Skilt fra kartbyggeren så OSM-workeren og
// hovedmenyen, som bare trenger utvalget, ikke drar den med seg.
import {
  raceOverpassMirrors, fetchOverpassWithRetry,
  OVERPASS_TIMEOUT_MS, OVERPASS_TIMEOUT_MAX_MS,
} from './overpassClient.js'

// Skaler klient-taket med kart-arealet. ~16 km² (4×4) → 60 s; ~200 km² (≈14 km)
// → 120 s; klampet til [60, 120] s. Et større utsnitt = flere OSM-elementer =
// lengre lovlig server-tid, så taket må følge med ellers avbryter vi gyldige svar.
export function bboxAreaKm2(bbox) {
  if (!bbox) return 0
  const midLat = (bbox.north + bbox.south) / 2
  const heightKm = Math.abs(bbox.north - bbox.south) * 111
  const widthKm = Math.abs(bbox.east - bbox.west) * 111 * Math.cos(midLat * Math.PI / 180)
  return heightKm * widthKm
}

export function overpassTimeoutForBbox(bbox) {
  if (!bbox) return OVERPASS_TIMEOUT_MS
  const areaKm2 = bboxAreaKm2(bbox)
  // 60 s baseline + 0.5 s per km² over 16 km² → 84 s ved 8 × 8 km, tak 120 s.
  const scaled = OVERPASS_TIMEOUT_MS + Math.max(0, areaKm2 - 16) * 500
  return Math.round(Math.min(OVERPASS_TIMEOUT_MAX_MS, Math.max(OVERPASS_TIMEOUT_MS, scaled)))
}

// timeoutS: server-timeouten skal matche klient-taket (overpassTimeoutForBbox)
// — en fast [timeout:90] lot en zombie-kjøring fortsette å okkupere server-slots
// i opptil 90 s etter at klienten ga opp ved 30 s, og blokkere våre egne retries.
// includeBuildings=false: way["building"] (den suverent tyngste selektoren i
// tette byområder) flyttes til en egen parallell spørring for store kart —
// se fetchOverpass.
export function buildOverpassQuery(bbox, { timeoutS = 90, includeBuildings = true } = {}) {
  return `
[out:json][timeout:${timeoutS}][bbox:${bbox.south},${bbox.west},${bbox.north},${bbox.east}];
(
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|service|living_street)$"];
  way["highway"~"^(motorway_link|trunk_link|primary_link|secondary_link|tertiary_link)$"];
  way["highway"~"^(path|track|bridleway|steps)$"];
  way["highway"~"^(footway|cycleway)$"]["bridge"]["bridge"!~"^no$"];
  way["route"="ferry"];
  way["natural"="water"];
  way["water"];
  way["natural"="coastline"];
  way["waterway"~"^(stream|river|canal|ditch)$"];
  way["natural"="wetland"];
  way["natural"~"^(wood|scree|bare_rock)$"];
  way["landuse"~"^(forest|meadow|grass|farmland)$"];
  way["natural"="glacier"];
  relation["natural"="glacier"];
  node["natural"="glacier"]["name"];
${includeBuildings ? '  way["building"];' : ''}
  way["leisure"~"^(park|pitch|playground|stadium|sports_centre|track|horse_racing|ice_rink)$"];
  way["landuse"="cemetery"];
  way["amenity"="grave_yard"];
  relation["landuse"="cemetery"];
  relation["amenity"="grave_yard"];
  way["aeroway"~"^(aerodrome|apron|helipad)$"];
  relation["aeroway"="aerodrome"];
  way["landuse"="recreation_ground"];
  way["building"="stadium"];
  way["sport"="ski_jumping"];
  node["sport"="ski_jumping"];
  relation["leisure"~"^(stadium|sports_centre|track|horse_racing|pitch|ice_rink)$"];
  relation["landuse"="recreation_ground"];
  way["leisure"="nature_reserve"]["name"];
  way["boundary"="protected_area"]["protect_class"~"^(1|1a|1b|4)$"]["name"];
  way["boundary"="national_park"]["name"];
  way["barrier"~"^(fence|wall)$"];
  way["power"~"^(line|minor_line)$"];
  way["place"~"^(island|islet)$"];
  way["aerialway"];
  way["railway"~"^(rail|tram|narrow_gauge|light_rail|subway|funicular|monorail)$"];
  way["piste:type"];
  way["leisure"="track"]["sport"="skiing"];
  node["natural"="peak"];
  node["natural"="saddle"];
  node["natural"="cave_entrance"];
  node["man_made"~"^(adit|mineshaft)$"];
  node["historic"~"^(mine)$"];
  node["place"~"^(locality|hamlet|village|town|city|suburb|neighbourhood|quarter|isolated_dwelling|farm)$"];
  node["amenity"="place_of_worship"];
  node["building"~"^(church|chapel)$"];
  way["amenity"="place_of_worship"];
  way["building"~"^(church|chapel)$"];
  node["amenity"="parking"];
  way["amenity"="parking"];
  node["barrier"~"^(gate|lift_gate|swing_gate|bollard|block|cycle_barrier|cattle_grid)$"];
  node["man_made"="lighthouse"];
  way["man_made"="lighthouse"];
  node["seamark:type"];
  node["leisure"="marina"];
  way["leisure"="marina"];
  node["leisure"="slipway"];
  way["leisure"="slipway"];
  way["natural"="beach"];
  node["amenity"="toilets"];
  node["amenity"="drinking_water"];
  node["highway"="bus_stop"];
  node["railway"~"^(station|halt|tram_stop)$"];
  node["public_transport"="station"];
  node["natural"~"^(bay|cape|strait|shoal|reef|peninsula|isthmus)$"]["name"];
  way["natural"~"^(bay|cape|strait|shoal|reef|peninsula|isthmus)$"]["name"];
  node["place"~"^(island|islet)$"]["name"];
  relation["natural"="water"];
  relation["natural"~"^(bay|strait)$"];
  relation["place"~"^(sea|ocean)$"];
  relation["place"~"^(island|islet)$"];
  relation["piste:type"];
  relation["leisure"="nature_reserve"]["name"];
  relation["boundary"="protected_area"]["protect_class"~"^(1|1a|1b|4)$"]["name"];
  relation["boundary"="national_park"]["name"];
);
out geom;
`.trim()
}

// Bygninger i egen spørring for store kart: way["building"] er den suverent
// tyngste selektoren i tette byområder (alle bygningsfotavtrykk) og dominerte
// både server-tid og respons-størrelse. Terskelen 100 km² tilsvarer ~8×12 km.
const BUILDINGS_SPLIT_KM2 = 100

export function buildBuildingsQuery(bbox, { timeoutS = 90 } = {}) {
  return `
[out:json][timeout:${timeoutS}][bbox:${bbox.south},${bbox.west},${bbox.north},${bbox.east}];
(
  way["building"];
);
out geom;
`.trim()
}

export async function fetchOverpass(bbox, { signal, query, onProgress } = {}) {
  // Areal-skalert klient-tak: store kyst-/by-kart trenger mer tid på serveren
  // enn et lite kart, ellers avbryter vi et gyldig (men tregt) svar for tidlig.
  // Server-timeouten i spørringen settes til samme verdi — en fast 90 s lot
  // zombie-kjøringer blokkere serverens slots lenge etter at klienten ga opp.
  const timeoutMs = overpassTimeoutForBbox(bbox)
  const timeoutS = Math.ceil(timeoutMs / 1000)
  // `query` lar kalleren be om en alternativ spørring (f.eks. den lette
  // periferi-spørringen for 3×3-fliser); default er den fulle — da splittes
  // bygninger ut i en parallell spørring nr. 2 for store kart, med
  // catch → tomt (feilet bygg-spørring gir kart uten bygninger, ikke feilet kart).
  const splitBuildings = !query && bboxAreaKm2(bbox) > BUILDINGS_SPLIT_KM2
  const mainBody = 'data=' + encodeURIComponent(
    query ?? buildOverpassQuery(bbox, { timeoutS, includeBuildings: !splitBuildings }),
  )
  const mainP = fetchOverpassWithRetry(mainBody, { signal, timeoutMs, onProgress })
  if (!splitBuildings) return mainP
  const bldBody = 'data=' + encodeURIComponent(buildBuildingsQuery(bbox, { timeoutS }))
  const bldP = fetchOverpassWithRetry(bldBody, { signal, timeoutMs }).catch(e => {
    console.warn(`[Overpass] bygnings-spørringen feilet (${e?.message ?? e}) — kartet bygges uten bygninger`)
    return null
  })
  const [main, bld] = await Promise.all([mainP, bldP])
  if (bld?.elements?.length) {
    const seen = new Set((main.elements ?? []).map(el => `${el.type}/${el.id}`))
    const extra = bld.elements.filter(el => !seen.has(`${el.type}/${el.id}`))
    main.elements = [...(main.elements ?? []), ...extra]
  }
  return main
}

// Mini-kystlinje-probe: en bitteliten Overpass-spørring (out ids, maks 1
// element, ~200 B svar) som avgjør «finnes OSM-saltvann i bbox?» på 1–3 s i
// stedet for å vente på hele hoved-spørringen. Selektorene MÅ speile
// bboxHasOsmSaltwater-predikatet (natural=coastline + isOsmWaterSalty i
// symbolizer.js): salt/tidal=yes, place=sea/ocean, natural=bay/strait
// (navngitt for node/way — hovedspørringen henter kun navngitte),
// water=sea/bay/strait/lagoon/cove. Paritet håndheves av enhetstest.
export function buildCoastProbeQuery(bbox) {
  return `
[out:json][timeout:10][bbox:${bbox.south},${bbox.west},${bbox.north},${bbox.east}];
(
  way["natural"="coastline"];
  nwr["salt"="yes"];
  nwr["tidal"="yes"];
  nwr["place"~"^(sea|ocean)$"];
  node["natural"~"^(bay|strait)$"]["name"];
  way["natural"~"^(bay|strait)$"]["name"];
  relation["natural"~"^(bay|strait)$"];
  nwr["water"~"^(sea|bay|strait|lagoon|cove)$"];
);
out ids qt 1;
`.trim()
}

// Kjør kystlinje-proben: returnerer true/false, kaster ved nettverksfeil
// (kalleren faller da tilbake til det autoritative Overpass-svaret).
// Ett kappløp, ingen retries — dette er en optimalisering, ikke en kilde.
export async function probeCoastline(bbox, { signal } = {}) {
  const body = 'data=' + encodeURIComponent(buildCoastProbeQuery(bbox))
  const data = await raceOverpassMirrors(body, { signal, timeoutMs: 12000 })
  return (data?.elements?.length ?? 0) > 0
}

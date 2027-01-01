// WGS84 ↔ UTM 32N (EPSG:25832-kompatibel ved disse breddegradene).
// Avviket WGS84 vs ETRS89 er <1 m for Norge — godt nok for visning.

const A = 6378137
const F = 1 / 298.257223563
const K0 = 0.9996
const E2 = F * (2 - F)
const EP2 = E2 / (1 - E2)
const FALSE_EASTING = 500000
const ZONE = 32
const LON0 = ((ZONE * 6) - 183) * Math.PI / 180  // 9° for sone 32

export function wgs84ToUtm32(lat, lon) {
  return wgs84ToUtmZone(lat, lon, LON0)
}

// UTM 33N (EPSG:25833-kompatibel) — Vegvesenets Vegkart bruker sone 33 i
// kart-hashen sin (@easting,northing,zoom). Samme serie-formler, annen
// sentralmeridian (15°).
export function wgs84ToUtm33(lat, lon) {
  return wgs84ToUtmZone(lat, lon, ((33 * 6) - 183) * Math.PI / 180)
}

// v12.1.64: Snyder-serien er byttet med 6. ordens Krüger-serie (Karney 2011 /
// GeographicLib, samme metode som proj sin etmerc). Snyder-forward var god nær
// sentralmeridianen men hadde systematisk bias i sone-utvidelsen vi bruker:
// ~0 i Sør-Norge, −0,26 m i Alta, −4,0 m i Kirkenes, −5,4 m i Vardø (mot sann
// UTM32). Siden Kartverket-rastre (DEM/WCS) ligger i SANN UTM32 mens OSM-lag
// projiseres med denne funksjonen, ble hele OSM-innholdet tegnet ~4 m vest for
// terrenget i Øst-Finnmark. Krüger-serien matcher proj/etmerc < 1 mm i hele
// Norge inkl. sone-utvidelsen (verifisert mot proj4 i utm.test.js).
const N3 = F / (2 - F)  // tredje flattening
const KRUGER_A = (A / (1 + N3)) * (1 + N3 ** 2 / 4 + N3 ** 4 / 64 + N3 ** 6 / 256)
const KRUGER_ALPHA = [
  N3 / 2 - 2 / 3 * N3 ** 2 + 5 / 16 * N3 ** 3 + 41 / 180 * N3 ** 4 - 127 / 288 * N3 ** 5 + 7891 / 37800 * N3 ** 6,
  13 / 48 * N3 ** 2 - 3 / 5 * N3 ** 3 + 557 / 1440 * N3 ** 4 + 281 / 630 * N3 ** 5 - 1983433 / 1935360 * N3 ** 6,
  61 / 240 * N3 ** 3 - 103 / 140 * N3 ** 4 + 15061 / 26880 * N3 ** 5 + 167603 / 181440 * N3 ** 6,
  49561 / 161280 * N3 ** 4 - 179 / 168 * N3 ** 5 + 6601661 / 7257600 * N3 ** 6,
  34729 / 80640 * N3 ** 5 - 3418889 / 1995840 * N3 ** 6,
  212378941 / 319334400 * N3 ** 6,
]
const ECC = Math.sqrt(E2)

function wgs84ToUtmZone(lat, lon, lon0) {
  const phi = lat * Math.PI / 180
  const dlam = lon * Math.PI / 180 - lon0
  const sphi = Math.sin(phi)
  // Konform breddegrad: tan(chi) via Gauss-Schreiber
  const t = Math.sinh(Math.atanh(sphi) - ECC * Math.atanh(ECC * sphi))
  const cosl = Math.cos(dlam)
  const xip = Math.atan2(t, cosl)
  const etap = Math.asinh(Math.sin(dlam) / Math.sqrt(t * t + cosl * cosl))
  // Leddene i serien er multipler av samme vinkel, så de regnes med addisjons-
  // formlene. Et kart projiserer hundretusener av punkter.
  const s1 = Math.sin(2 * xip), c1 = Math.cos(2 * xip)
  const sh1 = Math.sinh(2 * etap), ch1 = Math.cosh(2 * etap)
  let s = s1, c = c1, sh = sh1, ch = ch1
  let xi = xip
  let eta = etap
  for (let j = 0; j < 6; j++) {
    xi += KRUGER_ALPHA[j] * s * ch
    eta += KRUGER_ALPHA[j] * c * sh
    const s2 = s * c1 + c * s1
    c = c * c1 - s * s1
    s = s2
    const sh2 = sh * ch1 + ch * sh1
    ch = ch * ch1 + sh * sh1
    sh = sh2
  }
  return { e: K0 * KRUGER_A * eta + FALSE_EASTING, n: K0 * KRUGER_A * xi }
}

// Akse-justert UTM 32N-bboks som omslutter HELE WGS84-bboksens lat/lon-rektangel.
// Bruker alle FIRE hjørner — ikke bare SW+NE-diagonalen — fordi UTM-rutenettet
// roterer ift. lat/lon (meridiankonvergens). Med bare to diagonale hjørner under-
// estimeres øst-vest-utstrekningen, så et kart som er kvadratisk i bakke-avstand
// (det velgeren viser) ble rendret PORTRETT (smalere enn høyt), økende vekk fra
// sentralmeridianen og mot polene (Oslo ~5 %, Tromsø ~28 %). Fire hjørner gir et
// tilnærmet kvadratisk meter-rom for en kvadratisk bbox. (v10.1.x)
export function utm32BboxFromWgs84(bbox) {
  const corners = [
    wgs84ToUtm32(bbox.south, bbox.west),
    wgs84ToUtm32(bbox.south, bbox.east),
    wgs84ToUtm32(bbox.north, bbox.west),
    wgs84ToUtm32(bbox.north, bbox.east),
  ]
  let minE = Infinity, maxE = -Infinity, minN = Infinity, maxN = -Infinity
  for (const p of corners) {
    if (p.e < minE) minE = p.e
    if (p.e > maxE) maxE = p.e
    if (p.n < minN) minN = p.n
    if (p.n > maxN) maxN = p.n
  }
  return { minE, maxE, minN, maxN }
}

// Den andre veien: lat/lon-boksen som dekker HELE UTM-rektangelet. Det er den
// datakildene skal spørres med. Lat/lon-boksen rektangelet ble regnet ut fra,
// er for liten: hjørnene stikker utenfor, mer jo lenger øst man er.
export function wgs84BboxFromUtm32({ minE, maxE, minN, maxN }) {
  const cs = [
    utm32ToWgs84(minE, minN), utm32ToWgs84(maxE, minN),
    utm32ToWgs84(minE, maxN), utm32ToWgs84(maxE, maxN),
  ]
  return {
    south: Math.min(...cs.map(c => c.lat)), north: Math.max(...cs.map(c => c.lat)),
    west: Math.min(...cs.map(c => c.lon)), east: Math.max(...cs.map(c => c.lon)),
  }
}

// Gitt UTM-bbox lagret i kartets metadata, regn om en posisjon
// til SVG-koordinater (1 SVG-enhet = 1 m, y-aksen flippet).
export function utmToSvg(utm, meta) {
  return {
    x: utm.e - meta.minE,
    y: meta.heightM - (utm.n - meta.minN),
  }
}

export function wgs84ToSvg(lat, lon, meta) {
  return utmToSvg(wgs84ToUtm32(lat, lon), meta)
}

// Inverse — UTM 32N → WGS84.
//
// v12.1.52: Snyder-serien alene DIVERGERER langt fra sentralmeridianen —
// roundtrip-feilen er ~0 ved Oslo, men ~18 m i Alta, ~310 m i Kirkenes og
// ~440 m i Vardø (Δλ = 21–22° fra 9°E, langt utenfor serienes gyldighets-
// område på ±3–4°). Forward-serien holder seg derimot god (< 6 m selv i
// Vardø). Symptom i felt: Terrarium-fyllet samplet høyder ~300 m øst for
// riktig posisjon i Kirkenes → DEM-kystlinjen forskjøvet mot OSM-data
// (naturreservat-grensa), og Overpass-bboksen (utledet via inversen) mistet
// en ~300 m-stripe i vest. Fiks: bruk serien som startgjett og iterér mot
// vår EGEN forward til residualen er < 1 mm — inversen er da per definisjon
// konsistent med forward i hele sone-utvidelsen vi bruker (5–31°E).
// Residualen roteres med meridiankonvergensen γ ≈ (λ−λ0)·sin(φ) (opptil
// ~20° i Øst-Finnmark) før grader↔meter-skalering — uten rotasjonen
// kontraherer iterasjonen bare ~0.36 pr steg der; med den konvergerer
// selv Vardø på ~4 iterasjoner (1–2 innenfor normal sonebredde).
export function utm32ToWgs84(e, n) {
  let { lat, lon } = utm32ToWgs84Series(e, n)
  for (let i = 0; i < 25; i++) {
    const p = wgs84ToUtm32(lat, lon)
    const dE = e - p.e
    const dN = n - p.n
    if (Math.abs(dE) < 1e-3 && Math.abs(dN) < 1e-3) break
    const g = (lon * Math.PI / 180 - LON0) * Math.sin(lat * Math.PI / 180)
    const cg = Math.cos(g), sg = Math.sin(g)
    lat += (dN * cg - dE * sg) / 111132
    lon += (dE * cg + dN * sg) / (111320 * Math.cos(lat * Math.PI / 180))
  }
  return { lat, lon }
}

function utm32ToWgs84Series(e, n) {
  const x = e - FALSE_EASTING
  const y = n
  const M = y / K0
  const mu = M / (A * (1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 ** 3 / 256))
  const e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2))
  const phi1 = mu
    + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu)
    + (21 * e1 * e1 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu)
    + (151 * e1 ** 3 / 96) * Math.sin(6 * mu)
    + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu)
  const C1 = EP2 * Math.cos(phi1) ** 2
  const T1 = Math.tan(phi1) ** 2
  const N1 = A / Math.sqrt(1 - E2 * Math.sin(phi1) ** 2)
  const R1 = A * (1 - E2) / (1 - E2 * Math.sin(phi1) ** 2) ** 1.5
  const D = x / (N1 * K0)

  const phi = phi1 - (N1 * Math.tan(phi1) / R1) * (
    D * D / 2
    - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * EP2) * D ** 4 / 24
    + (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * EP2 - 3 * C1 * C1) * D ** 6 / 720
  )

  const lam = LON0 + (
    D
    - (1 + 2 * T1 + C1) * D ** 3 / 6
    + (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * EP2 + 24 * T1 * T1) * D ** 5 / 120
  ) / Math.cos(phi1)

  return { lat: phi * 180 / Math.PI, lon: lam * 180 / Math.PI }
}

// Inverse av utmToSvg + utm32ToWgs84 — SVG-koordinater til WGS84.
export function svgToWgs84(x, y, meta) {
  const e = x + meta.minE
  const n = meta.minN + (meta.heightM - y)
  return utm32ToWgs84(e, n)
}

/**
 * WGS84-bbox for HELE kart-rektangelet, regnet fra de fire hjørnene i
 * SVG-meterrommet. Kartet er UTM-projisert, så kantene er ikke helt parallelle
 * med lengde-/breddegrader — derfor min/max over alle fire hjørner og ikke bare
 * to. Brukes av alle lag som spør en WFS/API om «hva finnes i dette utsnittet»
 * (kulturminner, NVE-stasjoner, offline-pakking); den lå i tre like kopier fram
 * til v5.20.0.
 *
 * @param {{widthM:number, heightM:number}} meta
 * @returns {{south:number, west:number, north:number, east:number}}
 */
export function wgs84BboxFromMeta(meta) {
  const cs = [
    svgToWgs84(0, 0, meta), svgToWgs84(meta.widthM, 0, meta),
    svgToWgs84(0, meta.heightM, meta), svgToWgs84(meta.widthM, meta.heightM, meta),
  ]
  let south = Infinity, west = Infinity, north = -Infinity, east = -Infinity
  for (const c of cs) {
    if (c.lat < south) south = c.lat
    if (c.lat > north) north = c.lat
    if (c.lon < west) west = c.lon
    if (c.lon > east) east = c.lon
  }
  return { south, west, north, east }
}

// ── Sann nord vs kartnord ──────────────────────────────────────────────────
//
// Et Lende-ark er UTM 32N-projisert, og «opp» i arket er KARTNORD (rutenettets
// nord), ikke sann nord. Vinkelen mellom dem er meridiankonvergensen, og den er
// null bare på sentralmeridianen (9°Ø). Den vokser med avstanden dit og med
// breddegraden: +3,2° i Bergen, −1,5° i Oslo, −19,8° i Kirkenes.
//
// Over ét 2 × 2 km-ark er konvergensen praktisk talt konstant, så den er en REN
// ROTASJON av hele arket — ikke en forvrengning. Det er derfor kartet kan vises
// og eksporteres med sann nord opp uten å røre en eneste koordinat.
//
// TALLET REGNES GJENNOM VÅR EGEN PROJEKSJON, ikke av en lukket formel. Den
// vanlige tilnærmingen γ ≈ (λ − λ0)·sin φ bommer med 6 bueminutter i Kirkenes,
// og — viktigere — den ville vært en ANDRE mening om hvor nord ligger. Her går
// spørsmålet gjennom `wgs84ToUtm32`, så svaret kan per konstruksjon ikke drifte
// fra der kartet faktisk tegner ting.

const NORD_STEG_DEG = 0.0005   // ~55 m; sentraldifferansen gjør steget uviktig

/**
 * Hvor sann nord ligger, sett fra kartnord, i grader — positiv MED KLOKKA på
 * skjermen (sann nord øst for kartnord), negativ mot vest.
 *
 * Dette er tallet man beskriver for en bruker («sann nord 19,8° mot vest»).
 * Rotasjonen kartet skal legges i er den motsatte; se `sannNordRotasjonForMeta`.
 */
export function nordavvikDeg(lat, lon) {
  return nordavvikISoneDeg(lat, lon, 32)
}

/**
 * Samme tall for en VALGFRI sone. Finnes fordi «Om appen» skal kunne vise hva
 * Lendes sone 32 koster mot sonen Kartverket ville brukt — og et sammenlikningstall
 * regnet med en annen METODE (den vanlige tilnærmingen γ ≈ (λ − λ0)·sin φ) ville
 * vært en sammenlikning av to regnestykker og ikke av to soner. Derfor én kropp,
 * og `nordavvikDeg` er den med sone 32 satt inn.
 */
export function nordavvikISoneDeg(lat, lon, sone) {
  const la = Number(lat), lo = Number(lon), s = Number(sone)
  if (!Number.isFinite(la) || !Number.isFinite(lo) || !Number.isFinite(s)) return 0
  const lon0 = ((s * 6) - 183) * Math.PI / 180
  const a = wgs84ToUtmZone(la - NORD_STEG_DEG, lo, lon0)
  const b = wgs84ToUtmZone(la + NORD_STEG_DEG, lo, lon0)
  // Kartrommet har y NEDOVER, så en vektor mot nord er (ΔE, −ΔN) på skjermen.
  // Vinkelen fra «opp» med klokka er da atan2(ΔE, ΔN).
  const t = Math.atan2(b.e - a.e, b.n - a.n) * 180 / Math.PI
  return Number.isFinite(t) ? t : 0
}

// Nordavvik i arkets SENTER. Konvergensen varierer så lite over et ark at
// senterets verdi gjelder hele flata — å regne den per punkt ville gitt et kart
// som ikke lenger var én stiv rotasjon.
export function nordavvikForMeta(meta) {
  if (!meta || !(meta.widthM > 0) || !(meta.heightM > 0)) return 0
  const c = svgToWgs84(meta.widthM / 2, meta.heightM / 2, meta)
  return nordavvikDeg(c.lat, c.lon)
}

/**
 * Rotasjonen som legges på kartet (CSS/SVG-grader, positiv med klokka) for at
 * SANN NORD skal peke opp. Alle kallsteder skal bruke denne og ikke negere
 * `nordavvikDeg` selv — et fortegn på et kallsted er et fortegn som kan bli
 * borte i en opprydning.
 */
export function sannNordRotasjonForMeta(meta) {
  return -nordavvikForMeta(meta)
}

// «19,8° mot vest» / «3,2° mot øst» — retningsordet bærer fortegnet, slik
// himmelens «under horisonten» gjør (v6.5.6). Et minustegn i en kolofon på et
// papirark er ikke til å tyde.
export function nordavvikTekst(avvikDeg) {
  const v = Number(avvikDeg) || 0
  const grader = Math.abs(v).toFixed(1).replace('.', ',')
  return `${grader}° mot ${v >= 0 ? 'øst' : 'vest'}`
}

// ── Målestokksforvrengning (punktskala) ────────────────────────────────────
//
// Konvergensen over er den ene prisen for å projisere; dette er den andre. En
// transversal Mercator er KONFORM — vinkler og former er riktige — men lengder
// er det bare langs to linjer. Overalt ellers er en rutemeter ikke en
// bakkemeter, og forholdet mellom dem er punktskalaen k.
//
// k = 0,9996 på sentralmeridianen (sekantfaktoren, som sprer feilen ut over
// sonen i stedet for å la den bare vokse) og stiger med avstanden dit. I sone
// 32: −0,03 % i Oslo, +0,14 % i Tromsø, +0,77 % i Vardø — det siste fordi Lende
// blir i sone 32 over hele landet (se `nordavvikISoneDeg` for den andre
// halvparten av det valget; i sone 35 ville Vardø hatt −0,01 %).
//
// MÅL ALDRI k MOT EN HAVERSINE. Det ble gjort én gang under arbeidet med denne
// funksjonen og ga 1,18 % i Vardø — 0,4 prosentpoeng for høyt, fordi haversine
// ligger på en KULE (R = 6 371 km) mens UTM ligger på ellipsoiden, og
// breddesirkelens radius skiller seg med nettopp det på 70°N. Feilen er stor nok
// til å snu en konklusjon og liten nok til å se riktig ut. Nevneren her er
// meridianbuen på ellipsoiden.
//
// FORSKJELLEN FRA KONVERGENSEN ER HVA MAN KAN GJØRE MED DEN. Konvergensen er en
// ren rotasjon, så den fjernes ved å dreie arket. Skalaen er en FAKTOR, og over
// ett ark er den praktisk talt konstant — så den fjernes ved å dele. Det er
// derfor målinger kan være eksakte uten at en eneste koordinat røres: geometrien
// blir liggende i sanne rutemeter (den MÅ det, den deler rom med DEM-rasteret
// fra WCS), og bare tallene som vises til brukeren regnes om.
//
// TALLET MÅLES GJENNOM VÅR EGEN PROJEKSJON, av samme grunn som nordavviket: en
// lukket formel ville vært en ANDRE mening om hvor langt kartet tegner en meter.
// Nevneren er meridianbuen, som er eksakt for et rent nord–sør-steg — og siden
// projeksjonen er konform, er k den samme i alle retninger, så ett steg holder.

const SKALA_STEG_DEG = 0.0005  // ~55 m, som nordavviket

/**
 * Punktskala i sone 32: RUTEMETER PER BAKKEMETER. > 1 vekk fra sentral-
 * meridianen, 0,9996 på den.
 *
 * Bakkeavstand = rutemeteravstand / punktSkala. Areal deles på k².
 */
export function punktSkala(lat, lon) {
  return punktSkalaISone(lat, lon, 32)
}

/**
 * Samme tall for en VALGFRI sone — finnes for at «Om appen» skal kunne vise hva
 * sone 32 koster mot sonen Kartverket ville brukt, med samme metode på begge
 * sider av sammenlikningen. Se `nordavvikISoneDeg`, som gjør det samme for nord.
 */
export function punktSkalaISone(lat, lon, sone) {
  const la = Number(lat), lo = Number(lon), s = Number(sone)
  if (!Number.isFinite(la) || !Number.isFinite(lo) || !Number.isFinite(s)) return 1
  const lon0 = ((s * 6) - 183) * Math.PI / 180
  const a = wgs84ToUtmZone(la - SKALA_STEG_DEG, lo, lon0)
  const b = wgs84ToUtmZone(la + SKALA_STEG_DEG, lo, lon0)
  const rute = Math.hypot(b.e - a.e, b.n - a.n)
  // Meridianens krumningsradius i midtpunktet — steget er sentrert om `la`, så
  // dette er buen til andre orden.
  const sphi = Math.sin(la * Math.PI / 180)
  const M = A * (1 - E2) / Math.pow(1 - E2 * sphi * sphi, 1.5)
  const bakke = M * (2 * SKALA_STEG_DEG * Math.PI / 180)
  const k = rute / bakke
  return Number.isFinite(k) && k > 0 ? k : 1
}

/**
 * Punktskalaen i arkets SENTER — den som gjelder hele flata.
 *
 * Variasjonen over et ark er liten nok til å ignoreres, og det er nettopp det
 * som gjør ett tall lovlig: på et 16 × 16 km-ark i Øst-Finnmark spriker k 0,04 %
 * fra hjørne til hjørne, mot de 0,77 % selve nivået utgjør — altså under en
 * tjuedel. Testen i utm.test.js holder den påstanden fast.
 */
export function punktSkalaForMeta(meta) {
  if (!meta || !(meta.widthM > 0) || !(meta.heightM > 0)) return 1
  const c = svgToWgs84(meta.widthM / 2, meta.heightM / 2, meta)
  return punktSkala(c.lat, c.lon)
}

/**
 * Rutemeter → bakkemeter. Egen funksjon og ikke en divisjon på kallstedet, av
 * samme grunn som `sannNordRotasjonForMeta`: en deling som skrives ut for hånd
 * fem steder er fem steder den kan bli en multiplikasjon i en opprydning.
 */
export function bakkeMeter(ruteM, k) {
  const m = Number(ruteM), s = Number(k)
  if (!Number.isFinite(m)) return 0
  return Number.isFinite(s) && s > 0 ? m / s : m
}

/** Rutemeter² → bakkemeter². Arealet deles på k², ikke på k. */
export function bakkeAreal(ruteM2, k) {
  const m = Number(ruteM2), s = Number(k)
  if (!Number.isFinite(m)) return 0
  return Number.isFinite(s) && s > 0 ? m / (s * s) : m
}

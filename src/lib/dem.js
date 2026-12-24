// DEM (Digital Elevation Model) håndtering — konturer, helling,
// og deriverte features for ISOM-symbolisering.
//
// Inn: RasterGrid med Float32Array av høydeverdier i meter, sammen
// med en AffineTransform som plasserer grid-en i UTM-rommet.
//
// API:
//   buildContours(dem, intervalM, indexEvery)
//   detectCliffs(dem, slopeDegThreshold, minLengthM)
//   syntheticDEM(bbox, options)            for testing uten ekte data
//
// For ekte DTM 1m fra Kartverket: bruk demFetcher.js (krever serverside)

import { isolinjer } from './hoydekurveSpor.js'
import { simplifyDP, chaikin, polylineLength } from './pathUtils.js'
import { zhangSuenSkeletonize, vectorizeSkeleton } from './skeleton.js'

/**
 * @typedef {Object} AffineTransform
 * @property {number} originX
 * @property {number} originY
 * @property {number} pixelWidth   meter pr piksel (positiv)
 * @property {number} pixelHeight  meter pr piksel (typisk negativ)
 */

/**
 * @typedef {Object} DEM
 * @property {Float32Array} data
 * @property {number} cols
 * @property {number} rows
 * @property {AffineTransform} transform
 * @property {number} noData
 * @property {number} resolution
 */

/** Grid-koord → UTM via AffineTransform */
function gridToWorld([col, row], t) {
  return [
    t.originX + col * t.pixelWidth,
    t.originY + row * t.pixelHeight,
  ]
}

/**
 * Fyll noData-celler før marching squares.
 *
 * Kartverket-DTM-en markerer dekningsfri/utenfor-modell (og sjø-fyll) som
 * noData (-9999, se demFetcher). Når DEM-et har slike celler i periferien —
 * typisk auto-kart som er scrollet inn i et hjørne med delvis WCS-dekning, der
 * flis-cachen attpåtil kan ha lagret noData-fliser — gir buildContours en
 * konsentrisk «blink» av høydekurver rundt hver noData-klynge: -9999 ligger
 * langt under terrenget, så HVER terskel (40, 60, … 200 m) krysser
 * -9999↔terreng-spranget og legger en ring. Det er de røde sirklene i
 * kartutsnittets periferi.
 *
 * Fiks: dilatér gyldige verdier inn i noData-cellene (snitt av 4-naboer,
 * vekslende scan-retning så fyllet propagerer jevnt fra alle kanter). Resultatet
 * er en glatt flate uten -9999-klippe → ingen blink. Store void faller mot et
 * konstant snitt (flatt → ingen kurver). Ingen noData = uendret data-referanse,
 * så innlands-kart med full dekning er byte-identiske.
 *
 * @param {DEM} dem
 * @returns {{ data: Float32Array, hadNoData: boolean }}
 */
export function fillNoData(dem) {
  const { data, cols, rows, noData } = dem
  // Tell FØR vi kopierer: full WCS-dekning er normaltilfellet, og da er hele
  // kopien bortkastet (200–850 ms målt på store rutenett, hvert kontur-pass).
  let remaining = 0
  for (let i = 0; i < data.length; i++) {
    const v = data[i]
    if (v === noData || !Number.isFinite(v)) remaining++
  }
  if (remaining === 0) return { data, hadNoData: false }

  const out = Float32Array.from(data, v =>
    (v === noData || !Number.isFinite(v)) ? NaN : v)

  const total = out.length
  for (let iter = 0; remaining > 0 && iter < 80; iter++) {
    let filled = 0
    const fwd = (iter % 2) === 0   // alternér retning → jevn propagering
    for (let s = 0; s < total; s++) {
      const i = fwd ? s : total - 1 - s
      if (!Number.isNaN(out[i])) continue
      const x = i % cols, y = (i / cols) | 0
      let sum = 0, n = 0
      if (x > 0 && !Number.isNaN(out[i - 1])) { sum += out[i - 1]; n++ }
      if (x < cols - 1 && !Number.isNaN(out[i + 1])) { sum += out[i + 1]; n++ }
      if (y > 0 && !Number.isNaN(out[i - cols])) { sum += out[i - cols]; n++ }
      if (y < rows - 1 && !Number.isNaN(out[i + cols])) { sum += out[i + cols]; n++ }
      if (n > 0) { out[i] = sum / n; filled++ }
    }
    if (filled === 0) break   // isolert region uten gyldige naboer
    remaining -= filled
  }
  // Rest (stort indre void uten kant-kontakt innen iter-taket): globalt snitt.
  if (remaining > 0) {
    let sum = 0, n = 0
    for (let i = 0; i < total; i++) if (!Number.isNaN(out[i])) { sum += out[i]; n++ }
    const mean = n ? sum / n : 0
    for (let i = 0; i < total; i++) if (Number.isNaN(out[i])) out[i] = mean
  }
  return { data: out, hadNoData: true }
}

/**
 * Separabel gaussisk uskarphet på et høyde-rutenett. Kant-celler klampes
 * (nærmeste gyldige indeks). Antar en void-fylt grid (ingen NaN/noData) — kall
 * etter fillNoData. Returnerer en NY Float32Array; sigma ≤ 0.3 celler → uendret
 * referanse (for svakt til å telle).
 *
 * @param {Float32Array} data
 * @param {number} cols
 * @param {number} rows
 * @param {number} sigmaCells   standardavvik i celler
 * @returns {Float32Array}
 */
export function smoothGridGaussian(data, cols, rows, sigmaCells) {
  if (!(sigmaCells > 0.3)) return data
  const radius = Math.max(1, Math.ceil(sigmaCells * 3))
  const kernel = new Float32Array(radius * 2 + 1)
  let sum = 0
  for (let i = -radius; i <= radius; i++) {
    const w = Math.exp(-(i * i) / (2 * sigmaCells * sigmaCells))
    kernel[i + radius] = w
    sum += w
  }
  for (let i = 0; i < kernel.length; i++) kernel[i] /= sum

  const tmp = new Float32Array(data.length)
  for (let r = 0; r < rows; r++) {
    const base = r * cols
    for (let c = 0; c < cols; c++) {
      let acc = 0
      for (let k = -radius; k <= radius; k++) {
        let cc = c + k
        if (cc < 0) cc = 0
        else if (cc >= cols) cc = cols - 1
        acc += data[base + cc] * kernel[k + radius]
      }
      tmp[base + c] = acc
    }
  }
  const out = new Float32Array(data.length)
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      let acc = 0
      for (let k = -radius; k <= radius; k++) {
        let rr = r + k
        if (rr < 0) rr = 0
        else if (rr >= rows) rr = rows - 1
        acc += tmp[rr * cols + c] * kernel[k + radius]
      }
      out[r * cols + c] = acc
    }
  }
  return out
}

/**
 * Generer konturer fra et DEM. Bruker marching squares (d3-contour).
 * Returnerer features med polylines i UTM-koordinater.
 *
 * @param {DEM} dem
 * @param {number} intervalM        Ekvidistanse, typisk 5 m for ISOM
 * @param {number} indexEvery       Hver N-te kontur er indekskontur (5 → hver 25 m)
 * @param {{ smoothingM?: number }} [options]  Gaussisk rutenett-glatting (bakke-meter) før konturering; 0 = av
 * @returns {{
 *   features: Array,
 *   intervalM: number,
 *   indexEvery: number,
 *   minElevM: number,
 *   maxElevM: number
 * }}
 */
export function buildContours(dem, intervalM = 20, indexEvery = 5, options = {}) {
  const { smoothingM = 0 } = options
  // Med `kant` (én celle rundt utsnittet, se demTileCache) regnes kurvene på
  // det utvidede rutenettet og klippes mot utsnittet. Naboflisa gjør det samme
  // med de samme cellene, så kurvene ender i samme punkt på hver side av skjøten.
  const utvidet = medKant(dem)
  const klipp = utvidet
    ? [dem.transform.originX, dem.transform.originY,
      dem.transform.originX + dem.cols * dem.transform.pixelWidth,
      dem.transform.originY + dem.rows * dem.transform.pixelHeight]
    : null
  if (utvidet) dem = utvidet
  const { cols, rows, transform, noData } = dem
  // Glatt ut noData FØR marching squares så periferien ikke får konsentriske
  // høydekurve-blink rundt -9999-klyngene (se fillNoData). Ingen noData → samme
  // array, og resten av funksjonen er uendret.
  const { data: filled } = fillNoData(dem)
  // Lett gaussisk lavpass på høyde-rutenettet FØR marching squares. Kartverkets
  // NHM_DTM er nativt 1 m; på fine rutenett (2 m) gir ekte mikro-relieff (grøfter,
  // steinblokker, rotvelt) bølgete «spaghetti»-konturer på slake partier. Et lett
  // glattepass gir kartografisk glatte kurver uten å miste terrengform — som de
  // profesjonelle kurvene på UT.no. smoothingM (bakke-meter) → sigma i celler via
  // pikselstørrelsen. Default 0 (av) ⇒ eksisterende 10 m/syntetiske kart er byte-
  // identiske; mapBuilder skrur den kun på for fine rutenett.
  const sigmaCells = smoothingM > 0
    ? smoothingM / Math.abs(transform.pixelWidth || 1)
    : 0
  const data = sigmaCells > 0.3
    ? smoothGridGaussian(filled, cols, rows, sigmaCells)
    : filled

  // Periferi-maske (v9.3.37): fillNoData dilaterer gyldige verdier inn i
  // noData-voids ved snitt av naboer. Det fjerner blink-ringene, men når et
  // void ligger MELLOM to ulike-høye gyldige kanter (typisk delvis WCS-dekning
  // i kart-periferien) blir fyllet en kunstig RAMPE — og rampens konturer er
  // lange, nær-rette linjer som vifter ut mot hjørnene («periferifeilen»). Vi
  // bygger derfor en maske av ORIGINALE noData-celler og klipper bort
  // kontur-punkter som faller på dem: ringer splittes i åpne løp av ekte
  // punkter, så ekte konturer ved datagrensen beholdes mens void-rampens
  // spøkelseslinjer droppes. (v10.1.x: grid-ytterkanten klippes på samme måte —
  // se onEdge under — så også full-dekning-kart slipper kant-spaghettien fra
  // d3-contours kant-lukking.)
  const orig = dem.data
  const isVoid = new Uint8Array(orig.length)
  let voidCount = 0
  for (let i = 0; i < orig.length; i++) {
    if (orig[i] === noData || !Number.isFinite(orig[i])) { isVoid[i] = 1; voidCount++ }
  }
  const hasVoid = voidCount > 0
  // Et kontur-punkt ligger i grid-rom (col,row) mellom celler; regn det som
  // void hvis NOEN av de 4 omkransende originale cellene er void (1-celles
  // dilatasjon → ren klipping langs void-kanten, dropper også grense-blink).
  const pointInVoid = (col, row) => {
    const c0 = Math.max(0, Math.min(cols - 1, Math.floor(col)))
    const c1 = Math.max(0, Math.min(cols - 1, Math.ceil(col)))
    const r0 = Math.max(0, Math.min(rows - 1, Math.floor(row)))
    const r1 = Math.max(0, Math.min(rows - 1, Math.ceil(row)))
    return isVoid[r0 * cols + c0] || isVoid[r0 * cols + c1] ||
           isVoid[r1 * cols + c0] || isVoid[r1 * cols + c1]
  }
  // Grid-YTTERKANT (v10.1.x): d3-contour lukker konturer som forlater kartet
  // LANGS rute-kanten (col/row = 0 eller cols/rows). Disse kant-følgende
  // segmentene males ellers som falske, rette konturlinjer som bunter seg langs
  // kantene og spesielt i hjørnene — «kontur-spaghetti i periferien». De er en
  // ren artefakt (ikke ekte iso-linjer), så vi behandler ytterkant-punkter som
  // klippe-punkter på linje med void: ringen splittes, og det ekte indre løpet
  // beholdes som en åpen linje som ender ved kanten. Toleranse 1e-6 treffer KUN
  // den faktiske ytterkanten — indre celle-kryssinger ligger på heltalls col/row
  // > 0 og berøres ikke.
  const EDGE = 1e-6
  const onEdge = (col, row) =>
    col <= EDGE || col >= cols - EDGE || row <= EDGE || row >= rows - EDGE
  const pointClipped = (col, row) => onEdge(col, row) || (hasVoid && pointInVoid(col, row))
  // Splitt en (lukket) d3-ring i segmenter av sammenhengende ekte punkter.
  // Helt-ekte ring → ett lukket segment (uendret). Ellers åpne løp; ringen er
  // syklisk, så vi starter ved en void-celle og samler ikke-void-løp.
  const splitRingByClip = (ring) => {
    const n = ring.length
    if (n < 2) return []
    const flags = new Array(n)
    let anyClipped = false
    for (let i = 0; i < n; i++) { flags[i] = pointClipped(ring[i][0], ring[i][1]); if (flags[i]) anyClipped = true }
    if (!anyClipped) return [{ pts: ring, closed: true }]
    // Syklisk: dropp duplikat siste punkt (d3-ringer er lukket, first==last).
    const last = ring[n - 1], first = ring[0]
    const uniqN = (last[0] === first[0] && last[1] === first[1]) ? n - 1 : n
    let start = 0
    while (start < uniqN && !flags[start]) start++
    if (start === uniqN) return [{ pts: ring, closed: true }]  // ingen void blant unike
    const runs = []
    let cur = []
    for (let k = 1; k <= uniqN; k++) {
      const i = (start + k) % uniqN
      if (flags[i]) { if (cur.length >= 2) runs.push({ pts: cur, closed: false }); cur = [] }
      else cur.push(ring[i])
    }
    if (cur.length >= 2) runs.push({ pts: cur, closed: false })
    return runs
  }

  // Finn min/max
  let minE = Infinity, maxE = -Infinity
  for (let i = 0; i < data.length; i++) {
    const v = data[i]
    if (v === noData || !Number.isFinite(v)) continue
    if (v < minE) minE = v
    if (v > maxE) maxE = v
  }
  const floorTo = (v, m) => Math.floor(v / m) * m
  const ceilTo = (v, m) => Math.ceil(v / m) * m

  const thresholds = []
  for (let e = floorTo(minE, intervalM); e <= ceilTo(maxE, intervalM); e += intervalM) {
    thresholds.push(e)
  }

  // `isolinjer` gir d3-contours ringer uten ett fullt pass per nivå (v9.0.49).
  // `data` er alt void-fylt (fillNoData over).
  const polys = isolinjer(data, cols, rows, thresholds)

  // Konverter MultiPolygon → polylines (kun ytre konturlinjer)
  const features = []
  for (const level of polys) {
    const elevation = level.value
    const isIndex = Math.round(elevation / intervalM) % indexEvery === 0
    for (const poly of level.coordinates) {
      // poly er Array<Ring> der ring[0] = ytre, øvrige = hull
      // Vi vil ha alle ringer som linjer (kontur er jo linje uansett)
      for (const ring of poly) {
        // Klipp ringen mot void-masken (v9.3.37) OG grid-ytterkanten (v10.1.x).
        // Helt indre ring (ingen void/kant) → ett lukket segment, uendret.
        const segments = splitRingByClip(ring)
        for (const seg of segments) {
          const helRing = seg.pts.map(p => gridToWorld(p, transform))
          // Min-lengde 4× ekvidistanse for å beholde lokale konturer i bratte
          // områder (stupkant-soner) og rundt små topper, men fortsatt fjerne
          // ren støy. Måles FØR klippingen mot utsnittet: en kurve som fortsetter
          // i naboflisa skal ikke falle fordi biten på denne sida er kort.
          if (polylineLength(helRing) < intervalM * 4) continue
          const biter = klipp ? klippLinje(helRing, seg.closed, klipp) : [{ pts: helRing, closed: seg.closed }]
          for (const bit of biter) {
            // Mildere simplification (2.5m → 1.0m) bevarer nyanser i tette
            // kontur-regioner (bratte sider) uten å overdrive antall punkter.
            const simplified = simplifyDP(bit.pts, 2.5)
            const smoothed = chaikin(simplified, 2, bit.closed)
            // v9.1.7: final DP 1.0 → 1.5 m. Chaikin 4-dobler punkttallet; en
            // strammere etter-DP kuttet for lite. 1.5 m = 0.15 mm @ 1:10 000 —
            // usynlig på en allerede glattet kurve, men færre path-punkter ⇒
            // lavere per-frame rasteriseringskost på de kontur-tunge S22-kartene.
            const final = simplifyDP(smoothed, 1.5)
            // Lukket ring trenger ≥4 punkter (areal); åpent løp ≥2 (linje).
            if (final.length < (bit.closed ? 4 : 2)) continue
            features.push({
              type: 'contour',
              isomCode: isIndex ? '102' : '101',
              elevation,
              isIndex,
              closed: bit.closed,
              coordinates: final,
            })
          }
        }
      }
    }
  }

  return { features, intervalM, indexEvery, minElevM: minE, maxElevM: maxE }
}

function medKant(dem) {
  const { data, cols, rows, transform: t, kant } = dem
  if (!kant || kant.n?.length !== cols + 2 || kant.s?.length !== cols + 2 ||
      kant.v?.length !== rows || kant.o?.length !== rows) return null
  const c2 = cols + 2, r2 = rows + 2
  const ut = new Float32Array(c2 * r2)
  ut.set(kant.n, 0)
  ut.set(kant.s, (r2 - 1) * c2)
  for (let r = 0; r < rows; r++) {
    const fra = (r + 1) * c2
    ut[fra] = kant.v[r]
    ut.set(data.subarray(r * cols, (r + 1) * cols), fra + 1)
    ut[fra + c2 - 1] = kant.o[r]
  }
  return {
    ...dem, data: ut, cols: c2, rows: r2, kant: undefined,
    transform: { ...t, originX: t.originX - t.pixelWidth, originY: t.originY - t.pixelHeight },
  }
}

/**
 * Klipper en linje mot et akse-rett rektangel [x0, y0, x1, y1] (hjørnene i
 * vilkårlig rekkefølge). En lukket ring helt innenfor står urørt; ellers er
 * svaret åpne biter som ender nøyaktig på kanten.
 */
export function klippLinje(pts, closed, rekt) {
  const minX = Math.min(rekt[0], rekt[2]), maxX = Math.max(rekt[0], rekt[2])
  const minY = Math.min(rekt[1], rekt[3]), maxY = Math.max(rekt[1], rekt[3])
  const inne = (p) => p[0] >= minX && p[0] <= maxX && p[1] >= minY && p[1] <= maxY
  let liste = pts
  if (closed) {
    const n = pts.length
    const unike = n > 1 && pts[0][0] === pts[n - 1][0] && pts[0][1] === pts[n - 1][1] ? n - 1 : n
    let start = 0
    while (start < unike && inne(pts[start])) start++
    if (start === unike) return [{ pts, closed: true }]
    liste = []
    for (let k = 0; k <= unike; k++) liste.push(pts[(start + k) % unike])
  }
  const ut = []
  let cur = null
  const avslutt = () => { if (cur && cur.length >= 2) ut.push({ pts: cur, closed: false }); cur = null }
  for (let i = 1; i < liste.length; i++) {
    const a = liste[i - 1], b = liste[i]
    const dx = b[0] - a[0], dy = b[1] - a[1]
    let t0 = 0, t1 = 1, ok = true
    for (const [p, q] of [[-dx, a[0] - minX], [dx, maxX - a[0]], [-dy, a[1] - minY], [dy, maxY - a[1]]]) {
      if (p === 0) { if (q < 0) { ok = false; break } continue }
      const r = q / p
      if (p < 0) { if (r > t1) { ok = false; break } if (r > t0) t0 = r }
      else { if (r < t0) { ok = false; break } if (r < t1) t1 = r }
    }
    if (!ok) { avslutt(); continue }
    const fra = t0 > 0 ? [a[0] + dx * t0, a[1] + dy * t0] : a
    const til = t1 < 1 ? [a[0] + dx * t1, a[1] + dy * t1] : b
    if (t0 > 0 || !cur) { avslutt(); cur = [fra] }
    if (til[0] !== fra[0] || til[1] !== fra[1]) cur.push(til)
    if (t1 < 1) avslutt()
  }
  avslutt()
  return ut
}

/**
 * Detekter EKTE topper (lokale høyde-maksima) direkte fra DEM-en. I motsetning
 * til kontur-etiketter — som bare er ekvidistanse-tall langs en kurve og like
 * gjerne ligger midt i en li «på vei opp» mot noe høyere — er disse faktiske
 * topp-punkter: ingen celle innen `windowM` er høyere.
 *
 * Brukes som kilde for «topp»-søket på kart UTEN OSM-toppmarkører (typisk
 * høyfjell der få topper er navngitt i OSM). Returnerer punkter sortert på
 * høyde desc, maks `maxCount`.
 *
 *   - windowM:        radius (meter) en celle må være maks innenfor for å regnes
 *                     som topp. Styrer også min-avstand mellom to topper.
 *   - minProminenceM: toppen må stige minst så mye over det laveste i vinduet —
 *                     luker bort platå-/rygg-støy (der «ingen nabo er høyere»
 *                     ellers gjør hver flate-celle til en falsk topp).
 */
export function detectSummits(dem, { windowM = 250, minProminenceM = 15, maxCount = 60 } = {}) {
  const { data, cols, rows, transform, noData } = dem
  const cellSize = Math.abs(transform.pixelWidth) || 10
  const win = Math.max(2, Math.round(windowM / cellSize))
  const cand = []
  // Vinduets maks og min regnes separabelt (rad, så kolonne) med glidende kø:
  // O(celler) uansett vindu. Det gamle dobbeltløpet over vinduet brøt bare av
  // når en nabo var HØYERE, så en flat havflate leste hele vinduet per celle —
  // 28,8 s på én kystflis.
  const n = cols * rows
  const gyldig = (v) => v !== noData && Number.isFinite(v)
  const glid = (inn, ut, lengde, antall, steg, hopp, storst) => {
    const ko = new Int32Array(lengde)
    for (let l = 0; l < antall; l++) {
      const base = l * hopp
      let hode = 0, hale = 0
      for (let i = 0; i < lengde; i++) {
        const v = inn[base + i * steg]
        while (hale > hode && (storst ? inn[base + ko[hale - 1] * steg] <= v : inn[base + ko[hale - 1] * steg] >= v)) hale--
        ko[hale++] = i
        const m = i - win
        if (m < 0) continue
        if (ko[hode] < m - win) hode++
        if (m >= win) ut[base + m * steg] = inn[base + ko[hode] * steg]
      }
    }
  }
  const vindu = (storst) => {
    const tom = storst ? -Infinity : Infinity
    const kilde = new Float32Array(n)
    for (let i = 0; i < n; i++) kilde[i] = gyldig(data[i]) ? data[i] : tom
    const rad = new Float32Array(n).fill(tom)
    glid(kilde, rad, cols, rows, 1, cols, storst)
    const ut = new Float32Array(n).fill(tom)
    glid(rad, ut, rows, cols, cols, 1, storst)
    return ut
  }
  // Hopp over en `win`-bred kant-margin: en celle der vinduet stikker utenfor
  // griddet kan ikke bekreftes som maks (terrenget kan stige videre forbi
  // kartkanten — nettopp «på vei opp»-feilen). Krev fullt vindu i bounds.
  if (rows > 2 * win && cols > 2 * win) {
    const maks = vindu(true), min = vindu(false)
    for (let y = win; y < rows - win; y++) {
      for (let x = win; x < cols - win; x++) {
        const i = y * cols + x
        const c = data[i]
        if (!gyldig(c) || maks[i] > c) continue
        // Platå/rygg-vakt: en ekte topp faller merkbart av mot vindus-kanten.
        if ((c - min[i]) < minProminenceM) continue
        const [wx, wy] = gridToWorld([x, y], transform)
        cand.push({ x: wx, y: wy, gx: x, gy: y, ele: c })
      }
    }
  }
  // Høyeste først, så grådig romlig dedup: like-høye nabo-maksima (platå-topp,
  // eller to celler i samme topp) kollapses til én innen `windowM`.
  cand.sort((a, b) => b.ele - a.ele)
  const minSep2 = (windowM * windowM)
  const kept = []
  for (const s of cand) {
    if (kept.every(k => (k.x - s.x) ** 2 + (k.y - s.y) ** 2 >= minSep2)) {
      kept.push(s)
      if (kept.length >= maxCount) break
    }
  }
  return kept
}

/**
 * Detekter stupkanter via slope-terskel + skeletonization + vectorisering.
 *
 * Algoritme:
 *   1. Beregn slope per pixel (Horn 1981 sentrale differanser)
 *   2. Threshold → binær mask (1 hvor helling > terskel)
 *   3. Morphological close (én iter) for å bro små gap
 *   4. Zhang-Suen skeletonization → 1-pixel-bred centerline
 *   5. Vectorize skeleton fra endepunkter → polylines i grid-koord
 *   6. Reproject til UTM, simplifiser med DP, filtrer på lengde
 *
 * @param {DEM} dem
 * @param {number} slopeDegThreshold  ISOM 203 (upassérbar): typisk 55-65°
 * @param {number} minLengthM         minimum stupkant-lengde for å beholde
 * @returns {Array}
 */
export function detectCliffs(dem, slopeDegThreshold = 45, minLengthM = 10) {
  const { data, cols, rows, transform, noData } = dem

  // Terskelen settes rett på gradienten: helning ≥ θ ⇔ |∇z|² ≥ tan²θ. Da
  // slipper hver celle en atan og en hypot, som var en
  // tredjedel av stup-passet.
  let mask = new Uint8Array(data.length)
  const tan = Math.tan(slopeDegThreshold * Math.PI / 180)
  const grense = tan * tan * 4 * transform.pixelWidth * transform.pixelWidth
  for (let y = 1; y < rows - 1; y++) {
    for (let i = y * cols + 1, slutt = y * cols + cols - 1; i < slutt; i++) {
      if (data[i] === noData) continue
      const dx = data[i + 1] - data[i - 1]
      const dy = data[i + cols] - data[i - cols]
      if (dx * dx + dy * dy >= grense) mask[i] = 1
    }
  }

  // Morphological close (dilate → erode) for å bro små diskontinuiteter
  mask = morphClose(mask, cols, rows)

  // Skeletonize
  const skeleton = zhangSuenSkeletonize(mask, cols, rows)

  // Vectorize til polylines i grid-koord
  const minPx = Math.max(3, Math.round(minLengthM / Math.abs(transform.pixelWidth)))
  const lines = vectorizeSkeleton(skeleton, cols, rows, { minPx })

  // Reproject + forenkle + filtrer
  const features = []
  for (const line of lines) {
    const worldLine = line.map(([x, y]) => gridToWorld([x, y], transform))
    if (polylineLength(worldLine) < minLengthM) continue
    const simplified = simplifyDP(worldLine, Math.max(1, Math.abs(transform.pixelWidth) * 0.6))
    if (simplified.length < 2) continue
    features.push({
      type: 'cliff',
      isomCode: '203',
      coordinates: simplified,
    })
  }
  return features
}

/** Morphological close (dilate + erode) på binær mask, 3x3-kjerne. */
function morphClose(mask, cols, rows) {
  const dilated = new Uint8Array(mask.length)
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      if (mask[i]) { dilated[i] = 1; continue }
      let any = 0
      for (let dy = -1; dy <= 1 && !any; dy++) {
        for (let dx = -1; dx <= 1 && !any; dx++) {
          const ny = y + dy, nx = x + dx
          if (ny < 0 || ny >= rows || nx < 0 || nx >= cols) continue
          if (mask[ny * cols + nx]) any = 1
        }
      }
      dilated[i] = any
    }
  }
  const closed = new Uint8Array(mask.length)
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      if (!dilated[i]) { closed[i] = 0; continue }
      let all = 1
      for (let dy = -1; dy <= 1 && all; dy++) {
        for (let dx = -1; dx <= 1 && all; dx++) {
          const ny = y + dy, nx = x + dx
          if (ny < 0 || ny >= rows || nx < 0 || nx >= cols) { all = 0; break }
          if (!dilated[ny * cols + nx]) all = 0
        }
      }
      closed[i] = all
    }
  }
  return closed
}

/**
 * Generer en plausible synthetic DEM for testing. Lager en bbox-fyllende
 * grid med en eller flere "topper" som ligner Vardåsen-topografi.
 *
 * @param {number} widthM
 * @param {number} heightM
 * @param {AffineTransform} transform
 * @param {Array<{x:number,y:number,h:number,sigma:number}>} peaks
 * @returns {DEM}
 */
export function syntheticDEM(widthM, heightM, transform, peaks = [], baseElevM = 50) {
  const cols = Math.round(widthM / Math.abs(transform.pixelWidth))
  const rows = Math.round(heightM / Math.abs(transform.pixelHeight))
  const data = new Float32Array(cols * rows)
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      let v = baseElevM
      const wx = col * Math.abs(transform.pixelWidth)
      const wy = row * Math.abs(transform.pixelHeight)
      for (const p of peaks) {
        // Gaussian peak
        const dx = wx - p.x
        const dy = wy - p.y
        v += p.h * Math.exp(-(dx * dx + dy * dy) / (2 * p.sigma * p.sigma))
      }
      // Litt støy for å unngå perfekt sirkulære konturer
      v += (Math.sin(wx * 0.05) * Math.cos(wy * 0.05)) * 1.5
      data[row * cols + col] = v
    }
  }
  return {
    data, cols, rows, transform, noData: -9999, resolution: Math.abs(transform.pixelWidth),
  }
}


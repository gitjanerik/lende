// tileCache.js — bounded cache for auto-genererte kart-fliser (tiles).
//
// Bakgrunn: auto-kart bygger et nytt kart-utsnitt når du drar forbi kanten.
// Tidligere slettet MapView forrige auto-kart umiddelbart (router.replace +
// deleteMap) for å unngå opphopning — men da var det umulig å «scrolle tilbake»
// til der man kom fra. Nå beholder vi de siste flisene som en mosaikk-cache, og
// kapper de FJERNESTE (fra der man er nå) når cachen vokser forbi MAX_AUTO_TILES.
//
// Kun fliser markert `isAuto: true` (satt i createMapFlow.buildEntry via
// auto-kart-flyten) regnes som cache. Brukerens egne kart fra picker/hjem-FAB
// og innebygde kart har ikke flagget → telles aldri og slettes aldri her.

import { listMaps, deleteMap } from './mapStorage.js'

// Hvor mange auto-fliser vi beholder i IndexedDB. SVG-en er ~1–5 MB per flis +
// ~160 KB pakket DEM, så 16 fliser ≈ 20–80 MB — godt innenfor IndexedDB-kvoten.
// Rendering begrenses separat (kun naboflisene tegnes), så lagrings-cap kan være
// raus uten å koste framerate.
export const MAX_AUTO_TILES = 16

// Equirektangulær tilnærming til avstand mellom to lat/lon-punkter. Distansene
// her er på km-skala (nabofliser), så vi trenger ikke ekte haversine — bare et
// monotont mål for «hvilken flis er lengst unna». lon vektes med cos(lat) så
// øst-vest ikke overvurderes på høye breddegrader.
export function tileDistance(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return Infinity
  const dLat = a.lat - b.lat
  const dLon = (a.lon - b.lon) * Math.cos((a.lat + b.lat) * Math.PI / 360)
  return Math.hypot(dLat, dLon)
}

/**
 * Ren utvelging (ingen I/O): gitt metadata for auto-fliser, et senter og en cap,
 * returnér id-ene som skal slettes — de fjerneste fra senteret først, men aldri
 * en beskyttet id (typisk den vi nettopp bygde / skal vise). Hvis alt utenom de
 * beskyttede må slettes for å nå cap, kan cap overskrides marginalt (vi sletter
 * aldri en beskyttet flis).
 *
 * @param {Array<{id:string, center?:{lat:number,lon:number}}>} autoTiles
 * @param {{lat:number,lon:number}} center
 * @param {number} max
 * @param {string[]} [protectIds]
 * @returns {string[]} ids å slette
 */
export function selectTilesToEvict(autoTiles, center, max, protectIds = []) {
  if (!Array.isArray(autoTiles) || autoTiles.length <= max) return []
  const protect = new Set(protectIds)
  const evictable = autoTiles
    .filter(t => !protect.has(t.id))
    .sort((a, b) => tileDistance(b.center, center) - tileDistance(a.center, center))
  const nEvict = autoTiles.length - max
  return evictable.slice(0, nEvict).map(t => t.id)
}

/**
 * Kapp auto-flis-cachen til MAX_AUTO_TILES (eller `max`) ved å slette de fjerneste
 * fra `center`. Fire-and-forget-vennlig; svelger slette-feil per flis.
 *
 * @returns {Promise<{total:number, evicted:number}>}
 */
export async function pruneAutoTiles({ center, max = MAX_AUTO_TILES, protectIds = [] } = {}) {
  const all = await listMaps()
  const autos = all.filter(m => m.isAuto)
  const victims = selectTilesToEvict(autos, center, max, protectIds)
  for (const id of victims) {
    try { await deleteMap(id) } catch { /* noop — best effort */ }
  }
  return { total: autos.length, evicted: victims.length }
}

/** Antall auto-fliser i cachen (for debug-readout). */
export async function countAutoTiles() {
  const all = await listMaps()
  return all.filter(m => m.isAuto).length
}

/**
 * Utvidelses-fliser som ikke lenger hører til noe kart brukeren har.
 *
 * En flis bærer ingen peker til kartet den ble bygd fra; tilhørigheten er
 * gitteret. Slettes kartet, blir flisene liggende — usynlige i «Mine kart» —
 * og et nytt kart på samme sted (samme søketreff gir samme senter og dermed
 * samme gitter) fikk hele det gamle arket tegnet rundt seg (v9.0.24).
 *
 * Mangler ett eneste brukerkart `utmBbox`, returneres ingenting: da kan vi ikke
 * vite hvem flisene hører til.
 */
export function foreldreloseFliser(alle, { radiusTiles = 64 } = {}) {
  const boks = (m) => {
    const b = m?.utmBbox
    if (!b || b.minE == null || b.maxE == null) return null
    const widthM = b.maxE - b.minE, heightM = b.maxN - b.minN
    return widthM > 0 && heightM > 0 ? { minE: b.minE, minN: b.minN, widthM, heightM } : null
  }
  const kart = []
  for (const m of alle ?? []) {
    if (m.isAuto) continue
    const b = boks(m)
    if (!b) return []
    kart.push(b)
  }
  const ut = []
  for (const t of alle ?? []) {
    if (!t.isAuto) continue
    const f = boks(t)
    if (!f) continue
    const eid = kart.some(k => tilesAreGridCompatible(k, f)
      && Math.abs(f.minE - k.minE) <= radiusTiles * k.widthM
      && Math.abs(f.minN - k.minN) <= radiusTiles * k.heightM)
    if (!eid) ut.push(t.id)
  }
  return ut
}

export async function ryddForeldreloseFliser() {
  let slettet = 0
  try {
    for (const id of foreldreloseFliser(await listMaps())) {
      try { await deleteMap(id); slettet++ } catch { /* best effort */ }
    }
  } catch { /* best effort */ }
  return slettet
}

// ── Mosaikk-geometri (steg 2) ──────────────────────────────────────────────
// Fliser deler UTM-rutenett (bbox snappes til res-grid i createMapFlow), så en
// nabo-flis kan plasseres i den aktive flisas SVG-meter-rom via et rent offset.

/**
 * Offset (i meter = SVG-brukerenheter) for å plassere en nabo-flis i den aktive
 * flisas koordinatrom. SVG-y vokser nedover mens UTM-nord vokser oppover, så
 * y speiles om maxN.
 *
 * @param {{minE:number, maxN:number}} active  aktiv flis' UTM-hjørne
 * @param {{minE:number, maxN:number}} ghost    nabo-flis' UTM-hjørne
 * @returns {{dx:number, dy:number}|null}
 */
export function tileOffset(active, ghost) {
  if (!active || !ghost) return null
  if (active.minE == null || active.maxN == null || ghost.minE == null || ghost.maxN == null) return null
  return { dx: ghost.minE - active.minE, dy: active.maxN - ghost.maxN }
}

/**
 * Kan nabo-flisa `ghost` legges sømløst inntil `active` som spøkelses-mosaikk?
 * Krever (1) SAMME størrelse (widthM/heightM innen `tolM`) og (2) at den ligger
 * på SAMME flis-gitter — origo-deltaene må være ~heltalls-multipla av flis-
 * størrelsen. Uten dette tegnes ulik-bygde kart (innebygd demo, eldre brukerkart
 * med annen halfKm/aspect) som feiljusterte spøkelser som «smelter sammen» i
 * trappetrinn. Ren funksjon (enhetstestet); UTM-meter-rom.
 *
 * @param {{minE:number, minN:number, widthM:number, heightM:number}} active
 * @param {{minE:number, minN:number, widthM:number, heightM:number}} ghost
 * @param {{tolM?:number}} [opts]  toleranse i meter (default 1)
 * @returns {boolean}
 */
export function tilesAreGridCompatible(active, ghost, { tolM = 1 } = {}) {
  if (!active || !ghost) return false
  if (!(active.widthM > 0) || !(active.heightM > 0)) return false
  if (!(ghost.widthM > 0) || !(ghost.heightM > 0)) return false
  if (Math.abs(ghost.widthM - active.widthM) > tolM) return false
  if (Math.abs(ghost.heightM - active.heightM) > tolM) return false
  // Samme gitter: delta ≡ 0 (mod flis-størrelse). Håndterer negativt offset
  // (vest/sør-nabo) og wrap-around (delta like under en hel flis ≈ 0).
  const onLattice = (delta, size) => {
    const r = ((delta % size) + size) % size
    return Math.min(r, size - r) <= tolM
  }
  if (!onLattice(ghost.minE - active.minE, active.widthM)) return false
  if (!onLattice(ghost.minN - active.minN, active.heightM)) return false
  return true
}

/**
 * Finn HULL i en flis-mosaikk: manglende rutenett-celler med en bygd flis på
 * alle fire sider. Slike celler er ekte hull midt inne i kartet — typisk etter
 * en flis som ble slettet, eller et ark som ble ødelagt før bokføringen
 * (ventendeFliser) fantes.
 *
 * Hvorfor ikke «alle tomme celler i mosaikkens omsluttende rektangel»: et ark
 * bygd bit for bit er ikke rektangulært, og bounding-box-fyllet meldte da
 * fantom-hull for celler brukeren aldri bygde. Hvorfor ikke «flis på begge
 * sider langs én akse» (regelen til v9.0.20): et hakk i ytterkanten med fliser
 * nord og sør er en KANT, og det ble meldt som en avbrutt utvidelse hver gang
 * kartet ble åpnet. Presisjon (ingen falske hull) veier tyngst.
 *
 * Alle rektangler er i den aktive flisas meter-rom (aktiv flis = origo 0,0), og
 * deler samme W×H (kun gitter-kompatible spøkelser tegnes, se buildGhostSvg).
 * Ren funksjon (enhetstestet).
 *
 * @param {{w:number,h:number}} activeRect  aktiv flis' størrelse (x/y antas 0)
 * @param {Array<{x:number,y:number}>} ghostRects  nabo-flisenes offset-rektangler
 * @param {{tolFrac?:number}} [opts]  hvor nær gitteret en celle må ligge (andel av W/H)
 * @returns {Array<{col:number,row:number,x:number,y:number}>}  manglende celler
 */
export function findGridGaps(activeRect, ghostRects, { tolFrac = 0.25 } = {}) {
  const W = activeRect?.w, H = activeRect?.h
  if (!(W > 0) || !(H > 0)) return []
  const occupied = new Set()   // "col,row"
  const mark = (x, y) => {
    const col = Math.round(x / W)
    const row = Math.round(y / H)
    // Kun celler som faktisk ligger på gitteret (ellers ikke en mosaikk-nabo).
    if (Math.abs(x - col * W) > W * tolFrac) return
    if (Math.abs(y - row * H) > H * tolFrac) return
    occupied.add(`${col},${row}`)
  }
  mark(0, 0)
  for (const r of ghostRects ?? []) mark(r.x, r.y)
  if (occupied.size < 2) return []   // bare aktiv flis → ingen mosaikk, ingen hull
  const has = (col, row) => occupied.has(`${col},${row}`)
  let minCol = Infinity, maxCol = -Infinity, minRow = Infinity, maxRow = -Infinity
  for (const key of occupied) {
    const [col, row] = key.split(',').map(Number)
    if (col < minCol) minCol = col
    if (col > maxCol) maxCol = col
    if (row < minRow) minRow = row
    if (row > maxRow) maxRow = row
  }
  const gaps = []
  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      if (has(col, row)) continue
      // Innelukket = flis på ALLE fire sider (v9.0.21). Kravet var én akse, og
      // da ble et hakk i ytterkanten av et ark bygd bit for bit meldt som «hull
      // etter en avbrutt utvidelse» ved hver åpning. Avbrutte utvidelser fanges
      // av bokføringen (ventendeFliser); kant-hakk hører til «Gjør arket
      // firkantet».
      const spannedH = has(col - 1, row) && has(col + 1, row)
      const spannedV = has(col, row - 1) && has(col, row + 1)
      if (spannedH && spannedV) gaps.push({ col, row, x: col * W, y: row * H })
    }
  }
  return gaps
}

/**
 * Andel av rektangel `a` som overlappes av `b` (0..1). Brukes for å avgjøre om
 * et nytt auto-kart (sentrert der man ser) ville duplisere en flis vi allerede
 * har — da skal auto-kart-triggeren undertrykkes (man «scroller tilbake», ikke
 * bygger nytt). Rektangler: {x, y, w, h}.
 */
export function rectOverlapFraction(a, b) {
  if (!a || !b || !(a.w > 0) || !(a.h > 0)) return 0
  const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x))
  const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
  return (ix * iy) / (a.w * a.h)
}

/**
 * Hvor stort er ARKET et lagret kart tilhører — ikke bare flisa selv?
 *
 * «Mine kart» viste fram til v5.19.1 `halfKm × 2` fra kart-posten, altså den
 * ENE flisa brukeren opprinnelig bygde. Utvider man den til et 3×3-ark med
 * kanthåndtakene, står raden fortsatt og påstår 8 km mens arket er 24. Naboene
 * er egne poster (og skjules i lista fordi de er `isAuto`), så tallet var ikke
 * feil — det svarte bare på et annet spørsmål enn det brukeren stiller.
 *
 * Fra v5.19.0 bærer hver post sin egen `utmBbox`, og den følger med i den lette
 * meta-projeksjonen. Da kan unionen regnes ut fra lista alene — ingen SVG-parsing.
 *
 * Bare gitter-kompatible fliser innenfor `radiusTiles` teller. To urelaterte kart
 * kan i prinsippet ligge på samme gitter, men da må de også ligge tett inntil
 * hverandre for å komme med — og da ER de i praksis ett ark.
 *
 * @param {{utmBbox?:object}} entry            kartet raden gjelder
 * @param {Array<{utmBbox?:object}>} alle      alle lagrede poster (inkl. auto-fliser)
 * @param {{radiusTiles?:number}} [opts]
 * `bytes` er summen av `sizeBytes` for flisene som teller med — altså hele
 * arkets datamengde, ikke midtflisas (v6.5.72). Km-tallet beskrev arket mens
 * MB-tallet beskrev flisa, så MB sto stille mens brukeren utvidet kartet.
 *
 * @returns {{widthM:number, heightM:number, fliser:number, bytes:number}|null}
 */
export function arkExtentFor(entry, alle, { radiusTiles = 4 } = {}) {
  const b = entry?.utmBbox
  if (!b || b.minE == null || b.maxE == null) return null
  const W = b.maxE - b.minE, H = b.maxN - b.minN
  if (!(W > 0) || !(H > 0)) return null
  const selv = { minE: b.minE, minN: b.minN, widthM: W, heightM: H }
  let minE = b.minE, maxE = b.maxE, minN = b.minN, maxN = b.maxN
  let fliser = 1
  let bytes = entry?.sizeBytes ?? 0
  for (const t of alle ?? []) {
    const o = t?.utmBbox
    if (!o || o === b || o.minE == null) continue
    if (t.id && entry.id && t.id === entry.id) continue
    const oW = o.maxE - o.minE, oH = o.maxN - o.minN
    if (!tilesAreGridCompatible(selv, { minE: o.minE, minN: o.minN, widthM: oW, heightM: oH })) continue
    if (Math.abs(o.minE - b.minE) > radiusTiles * W) continue
    if (Math.abs(o.minN - b.minN) > radiusTiles * H) continue
    if (o.minE < minE) minE = o.minE
    if (o.maxE > maxE) maxE = o.maxE
    if (o.minN < minN) minN = o.minN
    if (o.maxN > maxN) maxN = o.maxN
    fliser++
    bytes += t.sizeBytes ?? 0
  }
  return { widthM: maxE - minE, heightM: maxN - minN, fliser, bytes }
}

/**
 * Cellene som mangler for at arket skal bli et RETTVINKLET rektangel.
 *
 * Dette er bevisst den samme «alle tomme celler i mosaikkens omsluttende
 * rektangel»-regelen som `findGridGaps` en gang brukte og som ble forkastet i
 * v1.0.28 — den rapporterte fantom-hull under vanlig panorering og bygde utsnitt
 * ingen hadde bedt om. Forskjellen som gjør den trygg her er ikke geometrien,
 * det er HVEM SOM UTLØSER DEN: `findGridGaps` mater et varsel som dukker opp av
 * seg selv, mens denne mater en knapp brukeren trykker med kostnaden («+N
 * fliser») skrevet på. Automatikken bygger fortsatt bare én flis om gangen, i
 * den retningen du faktisk beveget deg.
 *
 * Ikke koble denne til noe som bygger uten et trykk.
 *
 * @param {{w:number,h:number}} activeRect        aktiv flis' størrelse (x/y antas 0)
 * @param {Array<{x:number,y:number}>} ghostRects nabo-flisenes offset-rektangler
 * @param {{tolFrac?:number}} [opts]
 * @returns {Array<{col:number,row:number,x:number,y:number}>} celler som mangler
 */
export function findRectangleGaps(activeRect, ghostRects, { tolFrac = 0.25 } = {}) {
  const W = activeRect?.w, H = activeRect?.h
  if (!(W > 0) || !(H > 0)) return []
  const occupied = new Set()
  const mark = (x, y) => {
    const col = Math.round(x / W)
    const row = Math.round(y / H)
    if (Math.abs(x - col * W) > W * tolFrac) return
    if (Math.abs(y - row * H) > H * tolFrac) return
    occupied.add(`${col},${row}`)
  }
  mark(0, 0)
  for (const r of ghostRects ?? []) mark(r.x, r.y)
  if (occupied.size < 2) return []   // én flis ER et rektangel
  let minCol = Infinity, maxCol = -Infinity, minRow = Infinity, maxRow = -Infinity
  for (const key of occupied) {
    const [col, row] = key.split(',').map(Number)
    if (col < minCol) minCol = col
    if (col > maxCol) maxCol = col
    if (row < minRow) minRow = row
    if (row > maxRow) maxRow = row
  }
  const ut = []
  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      if (!occupied.has(`${col},${row}`)) ut.push({ col, row, x: col * W, y: row * H })
    }
  }
  return ut
}

// ── ARKET HAR ET AREAL-TAK, IKKE ET FLIS-TAK (v8.0.6) ─────────────────────────
// Ni fliser var et tak satt da hver flis tok et halvt minutt å bygge. Med
// bakte OSM-fliser er byggingen rask, og det som faktisk koster er MINNET —
// og det følger arealet, ikke antallet: en 2 km-flis er en brøkdel av en 8 km.
// Et fast antall ga dessuten et 18 × 18 km-ark med 6 km-fliser og et
// 48 × 48 km-ark med 16 km-fliser. Taket er nå 32 × 32 km uansett flisstørrelse,
// omregnet til fliser fordi resten av maskineriet (porten, pilene, node-taket)
// teller fliser. Gulvet er et 2 × 2-ark, så en stor flis alltid kan utvides; et
// fast øvre tak holder antallet IndexedDB-lesinger og noder i sjakk for små.
export const MAKS_ARK_KM2 = 32 * 32
export const MIN_ARK_FLISER = 4
export const MAKS_ARK_FLISER = 64

/** Hvor mange fliser av denne størrelsen arket rommer. */
export function flisTakForAreal(widthM, heightM) {
  const a = Number(widthM) * Number(heightM)
  if (!(a > 0)) return MIN_ARK_FLISER
  const n = Math.floor((MAKS_ARK_KM2 * 1e6) / a + 1e-9)
  return Math.min(MAKS_ARK_FLISER, Math.max(MIN_ARK_FLISER, n))
}

/**
 * Hvor mange RUTENETT-CELLER arket dekker, aktiv flis medregnet.
 *
 * Telles celler og ikke fliser, fordi to lagrede kart kan ligge i samme celle —
 * typisk et «Nytt turkart» bygd to ganger på samme sted. Det ene dekker det
 * andre, og telte vi begge, sa porten «bare plass til 2 av 3» på et ark med seks
 * synlige fliser og ni plasser (v8.0.6).
 *
 * @param {Array<{x:number,y:number,w:number,h:number}>} rects modell-rektangler
 *   i aktiv flis' meter-rom (aktiv flis ligger i 0,0)
 */
export function arkCelleAntall(rects) {
  const celler = new Set(['0,0'])
  for (const r of rects ?? []) {
    if (!(r?.w > 0) || !(r?.h > 0)) continue
    celler.add(`${Math.round(r.x / r.w)},${Math.round(r.y / r.h)}`)
  }
  return celler.size
}

/**
 * Har arket plass til `nye` fliser innenfor flis-taket (`maxTiles` i MapView,
 * regnet av flisTakForAreal fra v8.0.6)?
 *
 * Grunnen til at dette er en PORT og ikke bare et tak på utkastingen: fram til
 * v6.5.75 bygde utvidelsen så mange fliser den ble bedt om, og lot
 * pruneAutoTiles slette de fjerneste rett etterpå. På et ark som alt var på
 * grensa betydde det at flisene brukeren nettopp ventet på ble bygd og slettet
 * i samme operasjon — og «Fyll hullene» bygde dem opp igjen for at neste
 * kapping skulle ta dem, altså en tredemølle. En port som sier NEI før
 * byggingen koster ingenting og er til å forstå.
 *
 * @param {object} p arkFliser = fliser arket ALT består av (aktiv flis med),
 *   nye = fliser vi vil bygge, max = flis-taket.
 * @returns {{ ok:boolean, ledig:number, tak:number, mangler:number }}
 */
export function plassIArket({ arkFliser, nye, max } = {}) {
  const har = Math.max(0, Math.floor(Number(arkFliser)) || 0)
  const vil = Math.max(0, Math.floor(Number(nye)) || 0)
  const tak = Math.max(1, Math.floor(Number(max)) || MAX_AUTO_TILES)
  const ledig = Math.max(0, tak - har)
  return { ok: vil <= ledig, ledig, tak, mangler: Math.max(0, vil - ledig) }
}

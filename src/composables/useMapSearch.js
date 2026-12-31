import { ref, computed, shallowRef } from 'vue'
import { lesSpokelsesNavn, readPeakLabel, NUMERIC_RE } from '../lib/kartNavn.js'
import { parkCoversBbox } from '../lib/nasjonalparkData.js'
import { wgs84ToSvg } from '../lib/utm.js'
import {
  ringerFraPath, ringSenter, finnStrandVann, avstandTilFlate, strandLengde, lengdeTekst, boksForRinger, boksNaer,
} from '../lib/strandSok.js'

// Re-eksporteres for de som alt importerer den herfra.
export { readPeakLabel }

/**
 * useMapSearch — bygger en søkeindeks over navngitte elementer i en SVG-kart-
 * DOM og tilbyr live-filtrering med live-resultater.
 *
 * ── TO indekser, med vilje (v5.19.x) ────────────────────────────────────────
 * `index` er AKTIV FLIS, lest fra kartfila (kartflatas lesedokument) og ikke
 * fra DOM-en: bare utsnittet står montert.
 *
 * `naboIndex` er ARKETS ØVRIGE FLISER, bygget av navnelabelene i naboflisene
 * (se lib/kartNavn.lesSpokelsesNavn). Oppføringene har `el: null` — de skal
 * ALDRI havne i en DOM-toggling. `arkIndex` er de to flettet, og det er den
 * SØKET filtrerer mot. LOD-en ser den aldri.
 *
 * En oppføring bærer IKKE hvilken flis den kom fra, og det er en beslutning
 * (v6.5.81): fram til da fikk nabo-treffene merkelappen «i naboflis» i lista.
 * Den forklarte kartets indre topologi i stedet for å svare på det brukeren
 * lurer på — «hvor langt unna er det?» — og på et ark på 36 fliser sto den på
 * hver eneste rad. Avstanden fra utsnittet (`avstandM`, satt av `filterIndex`)
 * betyr det samme i et ett-flis-kart som i en mosaikk, og er derfor det ENESTE
 * som skal si noe om hvor treffet ligger.
 *
 * Indeksen plukker:
 *   - <text>-noder med data-label (stedsnavn, vann-navn, peak osv) — bruker
 *     tekstinnholdet som navn
 *   - <path data-name="..."> (lakes/elver/øyer/relations) — bruker bbox-senter
 *     som anker
 *   - Unavngitte vann-polygoner i ferskvann-lag (ISOM 301 / 302) ekstrahert
 *     fra de kombinerte sti-elementene som v8.10.4 emitterer. Disse får
 *     syntetiske navn ("Innsjø uten navn", "Tjern uten navn") og dukker
 *     bare opp ved kategori-søk ("vann"/"innsjø"/"tjern"). Saltvann (303)
 *     og sjøkart-dybdeareal (307) tas ikke med.
 *
 * Posisjonene returneres i user-units (meter, samme som viewBoxen).
 *
 * Indeksen er ikke reaktiv på SVG-endringer — kall `rebuild(svgEl)` etter
 * map-load eller når annoteringer/lag endrer DOM-en på en måte som vil
 * legge til nye navngitte features.
 */

// data-label-verdier vi alltid hopper over fordi de bare er tall (høydekurve-
// labels, dybdetall, fyltehøyder osv).
const SKIP_LABELS = new Set([
  'kontur-tall', 'peak-ele', 'vann-tall', 'dybde-tall',
])

const LABEL_LUT = {
  'stedsnavn':   'Sted',
  'vann-navn':   'Vann',
  'peak':        'Topp',
  'sted':        'Sted',
  'parkering':   'Parkering',
  'hoydepunkt':  'Høyde',
  'strand':      'Strand',
}

function labelFor(kind) {
  return LABEL_LUT[kind] ?? 'Stedsnavn'
}

// Kategori-søkeord — eksakt-match (etter folding) på disse listet alle
// entries med matchende `categories`-tag, slik at brukeren kan få oversikt
// over alle blå ferskvann-områder uten å vite navnet. «vann», «innsjø» og
// «tjern» behandles som synonymer og mapper alle til canonical 'vann'-tag.
const CATEGORY_ALIASES = {
  'vann':    'vann',
  'innsjoe': 'vann',
  'innsjo':  'vann',
  'tjern':   'vann',
  'parkering': 'parkering',
  'utfartsparkering': 'parkering',
  'utfart':  'parkering',
  'strand': 'strand',
  'strender': 'strand',
  'stranden': 'strand',
  'badestrand': 'strand',
  'badestrender': 'strand',
  'badeplass': 'strand',
  'badeplasser': 'strand',
  'bade': 'strand',
  'kultur': 'kultur',
  'kulturminne': 'kultur',
  'kulturminner': 'kultur',
  'nve': 'nve',
  'maalestasjon': 'nve',
  'maalestasjoner': 'nve',
  'vannstasjon': 'nve',
  'vannstasjoner': 'nve',
  'natur': 'natur',
  'naturvern': 'natur',
  'verneomraade': 'natur',
  'verneomraader': 'natur',
  'naturreservat': 'natur',
  'nasjonalpark': 'natur',
}

/**
 * Søketipsene når panelet åpnes. Ett vises om gangen, og bare for en liste som
 * faktisk har innhold i kartet — et tips om målestasjoner i et kart uten dem
 * er et løfte som gir en tom liste.
 */
export const SOK_TIPS = [
  { kategori: 'vann', ord: 'vann', tekst: 'for å se alle innsjøer og tjern i kartet' },
  { kategori: 'parkering', ord: 'parkering', tekst: 'for å liste utfartsparkeringene' },
  { kategori: 'topp', ord: 'topp', tekst: 'for kartets ti høyeste punkter' },
  { kategori: 'strand', ord: 'strand', tekst: 'for å liste strendene i kartet, med vannet de ligger ved' },
  { kategori: 'kultur', ord: 'kultur', tekst: 'for å liste kulturminnene i kartet' },
  { kategori: 'nve', ord: 'nve', tekst: 'for NVEs målestasjoner for vannføring og vannstand' },
  { kategori: 'natur', ord: 'natur', tekst: 'for naturreservater, landskapsvernområder, nasjonalparker og andre verneområder' },
]

export function tilgjengeligeTips(index) {
  const har = new Set()
  for (const r of index ?? []) {
    for (const k of r.categories ?? []) har.add(k)
    if (r.kind === 'peak' || r.kind === 'hoydepunkt') har.add('topp')
  }
  return SOK_TIPS.filter(t => har.has(t.kategori))
}

/** Et tilfeldig tips, men ikke det samme som sist når det finnes andre. */
export function velgTips(tips, sist, tilfeldig = Math.random) {
  if (!tips?.length) return null
  const kandidater = tips.length > 1 ? tips.filter(t => t.ord !== sist) : tips
  return kandidater[Math.floor(tilfeldig() * kandidater.length)] ?? kandidater[0]
}

// «Snøheim naturreservat» → «Naturreservat». Navnet bærer verneformen i OSM.
export function verneformFor(navn) {
  const n = foldName(navn)
  if (n.includes('nasjonalpark')) return 'Nasjonalpark'
  if (n.includes('landskapsvern')) return 'Landskapsvernområde'
  if (/biotop|plantefred|dyrefred|fuglefred/.test(n)) return 'Biotopvern'
  if (n.includes('naturminne')) return 'Naturminne'
  return 'Naturreservat'
}

// Naturbase skriver verneformen med liten forbokstav («landskapsvernområde»).
export function verneformTittel(verneform) {
  const v = String(verneform ?? '').trim()
  if (!v) return 'Verneområde'
  return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase()
}

// Spesial-søkeord for «kartets høyeste punkter». Eksakt-match (etter folding)
// på disse lister de N høyeste toppene sortert på høyde desc, hver med moh +
// navn. Et eget modus (ikke en vanlig kategori) fordi resultatet er en
// rangert topp-liste, ikke «alle entries med en tag».
const PEAK_KEYWORDS = new Set(['topp', 'topper'])
// «Topp 10» er et innarbeidet begrep i lokale turarrangementer, så vi lister
// de ti høyeste (ikke fem).
const TOP_PEAKS_COUNT = 10

// Hvor nær et navngitt sted må ligge en navnløs topp for at vi låner navnet.
const PEAK_NAME_RADIUS_M = 50

// To like høydetall innen denne radiusen regnes som samme høydepunkt (kontur-
// etiketter gjentar samme tall langs en kurve / rundt en topp). Brukes i
// kontur-tall-fallbacken for «topp»-søket når kartet mangler ekte topp-markører.
const DUP_HEIGHT_RADIUS_M = 200

/**
 * Klynge-dedupliser høydepunkter: grupper punkter med samme (avrundede) høyde
 * som ligger innen DUP_HEIGHT_RADIUS_M av hverandre (transitivt), og behold ett
 * pr klynge — det «midterste» (nærmest klynge-sentroiden). Ren funksjon
 * (testbar). `points`: [{ x, y, ele }] → samme form, redusert.
 */
export function dedupeHeightPoints(points, radiusM = DUP_HEIGHT_RADIUS_M) {
  const byEle = new Map()
  for (const p of points) {
    if (!Number.isFinite(p.ele)) continue
    const key = Math.round(p.ele)
    if (!byEle.has(key)) byEle.set(key, [])
    byEle.get(key).push(p)
  }
  const r2 = radiusM * radiusM
  const out = []
  for (const group of byEle.values()) {
    const used = new Array(group.length).fill(false)
    for (let i = 0; i < group.length; i++) {
      if (used[i]) continue
      const cluster = [i]
      used[i] = true
      // BFS: dra inn alle like-høyde-punkter innen radius av klyngen.
      for (let qi = 0; qi < cluster.length; qi++) {
        const a = group[cluster[qi]]
        for (let j = 0; j < group.length; j++) {
          if (used[j]) continue
          const b = group[j]
          if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= r2) {
            used[j] = true
            cluster.push(j)
          }
        }
      }
      let cx = 0, cy = 0
      for (const idx of cluster) { cx += group[idx].x; cy += group[idx].y }
      cx /= cluster.length; cy /= cluster.length
      let best = cluster[0], bestD2 = Infinity
      for (const idx of cluster) {
        const d2 = (group[idx].x - cx) ** 2 + (group[idx].y - cy) ** 2
        if (d2 < bestD2) { bestD2 = d2; best = idx }
      }
      out.push(group[best])
    }
  }
  return out
}

/**
 * Foldec ASCII-substitusjon for fuzzy match: ALT enkel diakritikk
 * normaliseres til ASCII, æ/ø/å → ae/oe/aa. Brukerinput og index normaliseres
 * likt slik at f.eks. "tarn" matcher "Tärn" og "trondheimsfjorden" matcher
 * "Trondheimsfjorden".
 */
export function foldName(s) {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'oe')
    .replace(/å/g, 'aa')
    .trim()
}

function bestKindRank(kind) {
  // Foretrekk stedsnavn > peak > vann-navn > path-name (omrade) > unavngitt vann
  if (kind === 'stedsnavn') return 0
  if (kind === 'peak') return 1
  if (kind === 'vann-navn') return 2
  if (kind === 'omrade') return 5
  if (kind === 'vann-omrade') return 8
  return 10
}

// Parsererer `transform="translate(x, y)"` (det eneste mapBuilder skriver
// på label-grupper). Returnerer [dx, dy] eller [0, 0] hvis ikke matchet.
const TRANSLATE_RE = /translate\s*\(\s*([\-0-9.eE]+)[\s,]+([\-0-9.eE]+)\s*\)/

function parseTranslate(transformStr) {
  if (!transformStr) return null
  const m = TRANSLATE_RE.exec(transformStr)
  if (!m) return null
  const dx = parseFloat(m[1])
  const dy = parseFloat(m[2])
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null
  return [dx, dy]
}

/**
 * Akkumuler `transform="translate(...)"` opp parent-kjeden fra `el` til
 * `stopEl` (eksklusiv). Vi bruker dette istedenfor `getCTM()` fordi getCTM
 * returnerer matrise til SVG-viewportens CSS-pikselsystem, ikke til viewBox-
 * koordinatene (meter). For vårt formål — finne ankerpunkt i user-units —
 * må vi walke trærd selv. Kun translate støttes; mapBuilder skriver ingen
 * rotate/scale på label-grupper, så det er trygt.
 */
function ancestorTranslate(el, stopEl) {
  let dx = 0, dy = 0
  let p = el.parentElement
  while (p && p !== stopEl && p.nodeType === 1) {
    const t = parseTranslate(p.getAttribute('transform'))
    if (t) { dx += t[0]; dy += t[1] }
    p = p.parentElement
  }
  return [dx, dy]
}

/**
 * Pluck en representativ (x, y) i SVG-rotens koordinatsystem (user-units).
 *
 * For <text>: bruker x/y-attributtene som ankerpunkt og legger til
 * akkumulerte translate fra parent-chain. Fungerer også når elementet er i
 * et display:none-lag (stedsnavn-overlayet sendes med inline display:none
 * og toggles av MapView.applyLayerVisibility — getBBox() ville gitt (0,0)
 * for skjulte elementer; getCTM() ville gitt CSS-piksler).
 *
 * For path/polygon med data-name: getBBox() gir lokal bbox i ELEMENTETS
 * eget koordinatsystem (FØR dets egen transform). Vi legger til både
 * elementets EGEN translate og parent-translates for å mappe til root.
 * Egen-translate er kritisk for punkt-grupper som holdeplass/parkering/
 * sjø-POI: `<g data-name="…" transform="translate(x,y)"><use x="-3mm" …>`
 * har hele posisjonen i sin egen transform og bbox-senter ≈ (0,0) lokalt —
 * uten egen-translate havnet søketreff på slike i kartets NV-hjørne
 * («Bondivann»-buggen: togholdeplassen markertes på (0,0)).
 */
export function elementPosition(svgEl, el) {
  try {
    if ((el.tagName ?? '').toLowerCase() === 'text') {
      // parseFloat strips ev. mm-suffiks (peak-labels bruker "2mm"); 2 user-
      // units = 2 m, neglisjerbart relativt til parent-gruppens translate
      // som inneholder den ekte posisjonen.
      const ax = parseFloat(el.getAttribute('x') ?? '') || 0
      const ay = parseFloat(el.getAttribute('y') ?? '') || 0
      const [dx, dy] = ancestorTranslate(el, svgEl)
      return { x: ax + dx, y: ay + dy }
    }
    // Lokalt bbox-senter i elementets EGET koordinatsystem (før egen transform).
    // Nettleser: getBBox(). Headless (linkedom har ingen getBBox): utled fra
    // path-geometrien, ellers (0,0) for punkt-grupper der hele posisjonen ligger
    // i transform-kjeden — se geometryCenter.
    let lx, ly
    // Et dokument som ikke vises (parset, men aldri montert) har getBBox, men
    // ingen layout: der gjelder samme utledning som headless.
    if (typeof el.getBBox === 'function' && !(el.ownerDocument && !el.ownerDocument.defaultView)) {
      const bb = el.getBBox()
      if (!Number.isFinite(bb.x) || !Number.isFinite(bb.y)) return null
      // Degenerert bbox (display:none / tomt polygon) — skip
      if (bb.width <= 0 && bb.height <= 0) return null
      lx = bb.x + bb.width / 2
      ly = bb.y + bb.height / 2
    } else {
      const c = geometryCenter(el)
      if (!c) return null
      lx = c.x
      ly = c.y
    }
    const own = parseTranslate(el.getAttribute('transform')) ?? [0, 0]
    const [dx, dy] = ancestorTranslate(el, svgEl)
    return { x: lx + own[0] + dx, y: ly + own[1] + dy }
  } catch {
    return null
  }
}

/**
 * Headless erstatning for getBBox-senter (linkedom mangler getBBox). For
 * <path>: union-bbox fra parsePathSubpaths → senter i elementets egne (lokale)
 * koordinater, samme rom getBBox ville gitt. For <g>/andre uten egen `d`:
 * (0,0) lokalt, siden posisjonen for punkt-grupper (parkering/sjø-POI) ligger i
 * egen/forelder-transform (kommentaren over gjelder). Returnerer null når
 * ingen geometri kan utledes.
 */
function geometryCenter(el) {
  const tag = (el.tagName ?? '').toLowerCase()
  if (tag === 'path') {
    const subs = parsePathSubpaths(el.getAttribute('d'))
    if (!subs.length) return null
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    for (const s of subs) {
      if (s.bbox.minX < minX) minX = s.bbox.minX
      if (s.bbox.minY < minY) minY = s.bbox.minY
      if (s.bbox.maxX > maxX) maxX = s.bbox.maxX
      if (s.bbox.maxY > maxY) maxY = s.bbox.maxY
    }
    if (!Number.isFinite(minX)) return null
    return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 }
  }
  return { x: 0, y: 0 }
}

function pushRaw(out, name, kind, pos, el, extra = {}) {
  if (!name || !pos) return
  out.push({
    // id-en må være unik på tvers av BEGGE indeksene — `filterIndex` dedup-er
    // på den, og Vue bruker den som `:key`. Nabo-indeksen sender derfor inn en
    // prefiks; uten den kolliderte «stedsnavn-3» i aktiv flis med «stedsnavn-3»
    // i nabo-indeksen, og ett av de to treffene forsvant.
    id: `${extra.idPrefix ?? ''}${kind}-${out.length}`,
    name,
    folded: foldName(name),
    kind,
    label: extra.label ?? labelFor(kind),
    x: pos.x,
    y: pos.y,
    el,
    categories: extra.categories ?? null,
    areaM2: extra.areaM2 ?? null,
    ele: extra.ele ?? null,
    // Rennende vann tegnet som flate (elv/kanal) — blå flate som en innsjø,
    // men ikke et vann i norsk forstand. Se isFlowingWaterArea i symbolizer.
    elv: extra.elv ?? false,
    iso: extra.iso ?? null,
    kilde: extra.kilde ?? null,
    // Strender: navnet på vannet de ligger ved, og flata (bare ferskvann)
    // som en NVE-stasjon for vanntemperatur måles mot — se useKartSok.
    vann: extra.vann ?? null,
    vannflate: extra.vannflate ?? null,
  })
}

// Mapper ISOM-kode til kategori-tags. 301 = Innsjø, 302 = Tjern. Begge
// regnes likt som ferskvann («vann»). Søke-keywordsne «innsjø» og «tjern»
// fungerer som synonymer for «vann» (se CATEGORY_ALIASES).
function categoriesForIsom(iso) {
  if (iso === '301' || iso === '302') return ['vann']
  return null
}

function isomFromAncestor(el) {
  let p = el
  while (p && p.nodeType === 1) {
    if ((p.tagName ?? '').toLowerCase() === 'g' && p.hasAttribute('data-iso')) {
      return p.getAttribute('data-iso')
    }
    p = p.parentElement
  }
  return null
}

/**
 * Parse en kombinert path-d ("M..L..Z M..L..Z ...") til en liste sub-paths,
 * hver med beregnet sentroid, bbox og polygon-areal (shoelace). Brukes til
 * å trekke ut individuelle unavngitte vann-polygoner fra v8.10.4-stilen
 * der mapBuilder slår sammen unnamed features per data-src i én <path>.
 *
 * Vi forventer kun M og L kommandoer (+ avsluttende Z) — mapBuilder
 * skriver ingen andre. Tall er separert med komma og kommando-bokstaver.
 */
function parsePathSubpaths(d) {
  if (!d || typeof d !== 'string') return []
  const out = []
  // Lookahead-split bevarer hvert sub-path som starter med 'M'
  const parts = d.split(/(?=M)/)
  const numRe = /(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/g
  for (const part of parts) {
    if (!part || part[0] !== 'M') continue
    const coords = []
    let m
    numRe.lastIndex = 0
    while ((m = numRe.exec(part)) !== null) {
      const x = parseFloat(m[1])
      const y = parseFloat(m[2])
      if (Number.isFinite(x) && Number.isFinite(y)) coords.push([x, y])
    }
    if (coords.length < 3) continue
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    let cx = 0, cy = 0
    for (const [x, y] of coords) {
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
      cx += x; cy += y
    }
    cx /= coords.length; cy /= coords.length
    // Shoelace-areal (absolutt). Polygoner i SVG-units = meter, så
    // areaM2 er ekte kvadratmeter.
    let a = 0
    for (let i = 0; i < coords.length; i++) {
      const [x1, y1] = coords[i]
      const [x2, y2] = coords[(i + 1) % coords.length]
      a += x1 * y2 - x2 * y1
    }
    const areaM2 = Math.abs(a) / 2
    out.push({
      cx, cy,
      bbox: { minX, minY, maxX, maxY },
      areaM2,
    })
  }
  return out
}

/**
 * Areal for et NAVNGITT vann-polygon, lest rett fra path-geometrien (samme
 * shoelace som de unavngitte). Én innsjø kan være syt sammen av flere ringer
 * (multipolygon med øyer/hull) — vi tar den STØRSTE ringen, som er selve
 * vannflaten; en sum ville blåst arealet opp med hullene.
 */
function namedPolygonAreaM2(el) {
  const d = el?.getAttribute?.('d')
  if (!d) return null
  let max = 0
  for (const s of parsePathSubpaths(d)) {
    if (s.areaM2 > max) max = s.areaM2
  }
  return max > 0 ? max : null
}

function lakeLabelForIsom(iso) {
  if (iso === '302') return 'Tjern uten navn'
  return 'Innsjø uten navn'
}

export function formatAreaShort(m2) {
  if (!Number.isFinite(m2) || m2 <= 0) return ''
  if (m2 >= 1_000_000) return `~${(m2 / 1_000_000).toFixed(1).replace('.0', '')} km²`
  if (m2 >= 10_000) return `~${Math.round(m2 / 10_000)} ha`
  return `~${Math.round(m2)} m²`
}

// Minimum-areal for å regnes som «et vann». Mindre enn dette er typisk
// dam/grøft/støy — ikke noe brukeren vil se i en oversikt.
const MIN_LAKE_AREA_M2 = 300

// Maks antall unavngitte vann vi tar med per kart. Begrenser pollution
// fra LiDAR-støy eller mange små dammer i myr-områder.
const MAX_UNNAMED_LAKES = 60

export function buildSearchIndex(svgEl) {
  if (!svgEl) return []
  const out = []

  // 1) Tekst-labels — alle som har data-label og ikke er rene tall.
  for (const t of svgEl.querySelectorAll('text[data-label]')) {
    const kind = t.getAttribute('data-label') ?? ''
    if (!kind || SKIP_LABELS.has(kind)) continue
    // Topper håndteres i et dedikert pass under — de trenger høyden (moh)
    // fra sin søsken-label `peak-ele`, og navnløse topper (label = bare
    // tallet) skal også med i topp-rangeringen.
    if (kind === 'peak') continue
    // data-name-full holder det fulle flerspråklige navnet (norsk - samisk -
    // finsk) når MapView viser kun det norske leddet. Indekser det fulle navnet
    // så søk treffer alle språk uansett hva som vises på kartet.
    const name = (t.getAttribute('data-name-full') ?? t.textContent ?? '').trim()
    if (!name) continue
    if (NUMERIC_RE.test(name)) continue
    const pos = elementPosition(svgEl, t)
    if (!pos) continue
    // Vann-navn-labels får kategori-tag så de matcher på "vann"-søk
    // selv om søkeordet ikke står i navnet.
    let categories = null
    if (kind === 'vann-navn') categories = ['vann']
    if (kind === 'naturreservat-navn') {
      pushRaw(out, name, kind, pos, t, { categories: ['natur'], label: verneformFor(name) })
      continue
    }
    pushRaw(out, name, kind, pos, t, { categories })
  }

  // 1b) Utfartsparkering (ISOM 534u) — mapBuilder emitterer data-name med
  //    nærmeste natur-feature ("Knivåsen Utfartsparkering"). Egen kind/label
  //    + 'parkering'-kategori så et søk på "parkering" lister dem (selv om
  //    navnet alltid inneholder ordet uansett). Kjøres FØR den generiske
  //    data-name-runden, som hopper over 534u for å unngå dubletter.
  for (const g of svgEl.querySelectorAll('g[data-iso="534u"][data-name]')) {
    const name = g.getAttribute('data-name')?.trim()
    if (!name) continue
    const pos = elementPosition(svgEl, g)
    if (!pos) continue
    pushRaw(out, name, 'parkering', pos, g, { categories: ['parkering'] })
  }

  // 2) Navngitte polygoner (data-name) — typisk innsjøer/elver/øyer som er
  //    syt sammen fra OSM relations. Mange har egen vann-navn label allerede,
  //    så vi deduper på navn+omtrentlig posisjon under.
  for (const p of svgEl.querySelectorAll('[data-name]')) {
    // 534u-markørene plukkes i 1b — skip dem her så vi ikke dobbelt-indekserer.
    if ((p.tagName ?? '').toLowerCase() === 'g' && p.getAttribute('data-iso') === '534u') continue
    const name = p.getAttribute('data-name')?.trim()
    if (!name) continue
    const pos = elementPosition(svgEl, p)
    if (!pos) continue
    const iso = isomFromAncestor(p)
    // Strendene har sitt eget pass (3b), som også finner vannet de ligger ved.
    if (iso === '556') continue
    const categories = categoriesForIsom(iso)
    // Navngitte vann får ekte areal, slik de unavngitte alltid har hatt
    // (runde 3). Uten det kan «det største vannet i kartet» ikke besvares:
    // kategori-lista er alfabetisk, så første treff var «Andedammen» —
    // omtrent det minste vannet i kartet (v4.8.10-feilen).
    const areaM2 = categories?.includes('vann') ? namedPolygonAreaM2(p) : null
    const elv = categories?.includes('vann') && p.getAttribute?.('data-vanntype') === 'elv'
    pushRaw(out, name, 'omrade', pos, p, {
      categories, areaM2, elv, iso, kilde: p.getAttribute?.('data-src') ?? null,
    })
  }

  // 3) Unavngitte ferskvann-polygoner (ISOM 301 + 302). Mapbuilder slår
  //    sammen alle unavngitte vann i samme bucket i ÉN kombinert <path>,
  //    så vi må parse sub-paths fra d-attributtet for å få per-vann
  //    treff. Saltvann (303) og sjøkart (307) ekskluderes med vilje.
  const unnamedLakes = []
  for (const iso of ['301', '302']) {
    const groups = svgEl.querySelectorAll(`g[data-iso="${iso}"]`)
    for (const g of groups) {
      const [dx, dy] = ancestorTranslate(g, svgEl)
      // Sjekk alle paths i gruppen. Navngitte er allerede plukket i runde 2,
      // så skip dem her. Tomt data-name="" teller som ikke-navngitt.
      for (const path of g.querySelectorAll(':scope > path')) {
        const nameAttr = path.getAttribute('data-name')
        if (nameAttr && nameAttr.trim()) continue
        const d = path.getAttribute('d')
        if (!d) continue
        const elv = path.getAttribute('data-vanntype') === 'elv'
        const subs = parsePathSubpaths(d)
        for (const s of subs) {
          if (s.areaM2 < MIN_LAKE_AREA_M2) continue
          unnamedLakes.push({
            x: s.cx + dx,
            y: s.cy + dy,
            areaM2: s.areaM2,
            iso,
            elv,
          })
        }
      }
    }
  }
  // Sorter desc på areal og cap så vi ikke spammer listen
  unnamedLakes.sort((a, b) => b.areaM2 - a.areaM2)
  const capped = unnamedLakes.slice(0, MAX_UNNAMED_LAKES)
  for (const lake of capped) {
    const baseName = lake.elv ? 'Elveflate uten navn' : lakeLabelForIsom(lake.iso)
    const areaLabel = formatAreaShort(lake.areaM2)
    const name = areaLabel ? `${baseName} (${areaLabel})` : baseName
    const categories = categoriesForIsom(lake.iso)
    pushRaw(out, name, 'vann-omrade', { x: lake.x, y: lake.y }, null, {
      categories,
      areaM2: lake.areaM2,
      elv: lake.elv,
    })
  }

  indekserStrender(svgEl, out)

  // 4) Topper. mapBuilder emitterer hver topp som <g transform="translate(x,y)">
  //    med et symbol og enten navn+høyde, bare navn eller bare høyde. Vi samler
  //    dem per gruppe så vi får BÅDE høyde og posisjon, og indekserer hver topp
  //    med `ele` slik at «topp»-søket kan rangere kartets høyeste punkter.
  //    Navnløse topper låner navnet til nærmeste navngitte sted innenfor 50 m
  //    (jf. spesial-søk-spesifikasjonen). Selve tolkningen av label-formatene
  //    (inline-tspan fra v12.0.7, søsken-<text> fra eldre kart) ligger i
  //    readPeakLabel.
  const peakRecs = new Map()   // <g> → { g, name, ele, nameEl }
  for (const t of svgEl.querySelectorAll('text[data-label="peak"], text[data-label="peak-ele"]')) {
    const g = t.parentElement
    if (!g) continue
    let rec = peakRecs.get(g)
    if (!rec) { rec = { g, name: null, ele: NaN, nameEl: null }; peakRecs.set(g, rec) }
    const info = readPeakLabel(t)
    if (info.ele != null) rec.ele = info.ele
    if (info.name) {
      rec.name = info.name
      rec.nameEl = t
    }
  }
  // Snapshot av navngitte steder samlet så langt — brukes til 50 m-oppslaget
  // for navnløse topper (toppen selv er ikke lagt til ennå).
  const namedForPeaks = out.filter(
    r => r.kind === 'stedsnavn' || r.kind === 'vann-navn' || r.kind === 'omrade'
  )
  const nearestNamedName = (x, y) => {
    let best = null
    let bestD2 = PEAK_NAME_RADIUS_M * PEAK_NAME_RADIUS_M
    for (const r of namedForPeaks) {
      const d2 = (r.x - x) ** 2 + (r.y - y) ** 2
      if (d2 <= bestD2) { bestD2 = d2; best = r }
    }
    return best ? best.name : null
  }
  for (const rec of peakRecs.values()) {
    // Navngitte topper indekseres også UTEN høyde (OSM-peaks mangler av og
    // til ele-tag) — bare topper uten både navn og høyde hoppes over.
    if (!rec.name && !Number.isFinite(rec.ele)) continue
    const own = parseTranslate(rec.g.getAttribute('transform')) ?? [0, 0]
    const [dx, dy] = ancestorTranslate(rec.g, svgEl)
    const x = own[0] + dx, y = own[1] + dy
    const name = rec.name ?? nearestNamedName(x, y) ?? 'Topp'
    // El for navngitte topper = navn-teksten (så name-LOD/forced-visible
    // kan vise den ved treff). Navnløse: ingen tekst å toggle → el = null.
    pushRaw(out, name, 'peak', { x, y }, rec.nameEl, {
      categories: ['topp'],
      ele: Number.isFinite(rec.ele) ? rec.ele : null,
    })
  }

  // 5) Høydepunkt-fallback for «topp»-søket NÅR kartet ikke har ekte
  //    topp-markører (brun skrift / OSM-peaks).
  //
  //    PRIMÆRT: DEM-deriverte EKTE topper — skjult <g data-label="dem-topp">,
  //    lokale høyde-maksima funnet i mapBuilder (detectSummits). Dette er
  //    faktiske topper, ikke kontur-tall midt i en li «på vei opp» mot noe
  //    høyere (kontur-etiketter er bare ekvidistanse-tall langs en kurve).
  //
  //    SEKUNDÆRT (eldre kart bygget før dem-topp fantes): de høyeste
  //    kontur-tallene, dedup'et. Dårligere — kan vise hellings-tall som «topp»
  //    — men bedre enn ingenting til kartet bygges på nytt.
  //
  //    Begge ligger som <g data-label="…"><text>540</text>…> (data-label på
  //    GRUPPEN, ikke hvert <text>), så pass 1 plukker dem ikke.
  const readHeightTexts = (sel) => {
    const pts = []
    for (const t of svgEl.querySelectorAll(sel)) {
      const ele = parseFloat((t.textContent || '').trim())
      if (!Number.isFinite(ele)) continue
      const pos = elementPosition(svgEl, t)
      if (!pos) continue
      pts.push({ x: pos.x, y: pos.y, ele })
    }
    return pts
  }
  const demTopPts = readHeightTexts('[data-label="dem-topp"] text')
  // detectSummits har allerede romlig dedup; kontur-fallbacken må dedup'es.
  const heightPts = demTopPts.length
    ? demTopPts
    : dedupeHeightPoints(readHeightTexts('[data-label="kontur-tall"] text'))
  for (const p of heightPts) {
    const name = nearestNamedName(p.x, p.y) ?? 'Høyde'
    // el = null: ingen egen tekst-node å tvinge synlig / LOD-toggle (toppen
    // er ikke rendret som markør på kartet); søk panner bare dit.
    pushRaw(out, name, 'hoydepunkt', { x: p.x, y: p.y }, null, { ele: p.ele })
  }

  // Dedupe på navn: samme folded navn = samme «sted» for søke-formål. Beholder
  // FØRSTE forekomst i indekseringsrekkefølgen — viktig for elver/bekker
  // som har samme navn-label gjentatt langs path-en (typisk hver ~2 km i
  // OSM). Tidligere brukte vi en 50 m bucket sammen med navnet, men det
  // beholdt alle de gjentatte rivernavn-labels og spammet resultatlisten.
  //
  // Unavngitte vann-polygoner får syntetiske navn med areal-suffiks som
  // kan kollidere (to ulike små vann begge runder til "~300 m²"); for dem
  // bruker vi den unike id-en som nøkkel slik at vi ikke filtrerer bort
  // ekte ulike features.
  const seen = new Map()
  for (const r of out) {
    // Topper og unavngitte vann er distinkte punkter (flere kan dele navn,
    // f.eks. en topp og et tettsted som heter det samme, eller flere
    // navnløse «Topp») → dedupe på unik id så ingen forsvinner. Andre
    // entries deduperes på navn (samme folded navn = samme sted).
    // En strand deler ofte navn med stedet rundt (Hvalstrand), og skal stå
    // som sin egen rad; to flater med samme strandnavn er derimot én strand.
    const key = (r.kind === 'vann-omrade' || r.kind === 'peak' || r.kind === 'hoydepunkt')
      ? r.id
      : r.kind === 'strand' ? (r.utenNavn ? r.id : `strand:${r.folded}`) : r.folded
    const existing = seen.get(key)
    if (existing) {
      // Bevar kategori-tags fra senere entries hvis vi første gang så
      // dem på en variant uten tag (f.eks. omrade-polygon kommer etter
      // vann-navn-tekstlabelen i pass-rekkefølgen).
      if (r.categories && !existing.categories) existing.categories = r.categories
      // Samme grunn for arealet: navne-LABELEN indekseres i runde 1 (uten
      // geometri), polygonet i runde 2 (med). Uten denne flettingen mistet
      // det navngitte vannet arealet sitt igjen.
      if (r.areaM2 != null && existing.areaM2 == null) existing.areaM2 = r.areaM2
      // Elv-flagget bor på polygonet, navnet på labelen — samme fletting.
      if (r.elv && !existing.elv) existing.elv = true
      if (r.iso && !existing.iso) existing.iso = r.iso
      if (r.kilde && !existing.kilde) existing.kilde = r.kilde
      continue
    }
    seen.set(key, r)
  }
  return Array.from(seen.values())
}

const MAX_STRENDER_UTEN_NAVN = 60
const SJONAVN_MAKS_M = 3000
const ELVENAVN_MAKS_M = 300
const BUKT_MAKS_M = 600
const BUKT_RE = /(bukt|poll|vik|kil|våg|botn)(a|en)?$/i
const FERSK_ISO = ['301', '302']
const SALT_ISO = ['303', '307']
const ELV_ISO = ['304', '305']

// 3b) Strender (556, OSM natural=beach). Navngitte står som egne paths med
//     data-name; de navnløse er slått sammen per bucket og leses ring for ring.
//     Bare vannflatene ved en strand parses: sjøkartet kan være 15 MB med stier.
function indekserStrender(svgEl, out) {
  const strender = []
  let utenNavn = 0
  for (const g of svgEl.querySelectorAll('g[data-iso="556"]')) {
    const [dx, dy] = ancestorTranslate(g, svgEl)
    for (const path of g.querySelectorAll('path')) {
      const ringer = ringerFraPath(path.getAttribute('d'), dx, dy).filter(r => r.length >= 3)
      if (!ringer.length) continue
      const navn = path.getAttribute('data-name')?.trim()
      if (navn) strender.push({ navn, ringer, el: path })
      else {
        for (const ring of ringer) {
          if (utenNavn++ < MAX_STRENDER_UTEN_NAVN) strender.push({ navn: null, ringer: [ring], el: null })
        }
      }
    }
  }
  if (!strender.length) return

  const strandBokser = strender.map(s => boksForRinger(s.ringer))
  const vedStrand = (path, dx, dy) => {
    const [x0, y0, x1, y1] = (path.getAttribute('data-bbox') ?? '').split(/[\s,]+/).map(Number)
    if (!Number.isFinite(y1)) return true
    const boks = { minX: x0 + dx, minY: y0 + dy, maxX: x1 + dx, maxY: y1 + dy }
    return strandBokser.some(b => boksNaer(b, boks, ELVENAVN_MAKS_M))
  }

  const vannflater = []
  const les = (isoer, ekstra, bareNavngitte = false) => {
    for (const iso of isoer) {
      for (const g of svgEl.querySelectorAll(`g[data-iso="${iso}"]`)) {
        // Dybdebåndene ligger oppå sjøflata og gjentar den.
        if (g.getAttribute('data-src') === 'dem-sea-band') continue
        const [dx, dy] = ancestorTranslate(g, svgEl)
        for (const path of g.querySelectorAll('path')) {
          const navn = path.getAttribute('data-name')?.trim() || null
          if (bareNavngitte && !navn) continue
          if (!vedStrand(path, dx, dy)) continue
          const ringer = ringerFraPath(path.getAttribute('d'), dx, dy)
          if (ringer.length) vannflater.push({ navn, ringer, ...ekstra })
        }
      }
    }
  }
  les(FERSK_ISO, { salt: false })
  les(SALT_ISO, { salt: true })
  les(ELV_ISO, { salt: false, linje: true }, true)

  // Navnet på en flate uten data-name: etiketten som står i den. Sjøen er én
  // flate med mange navn, så der gjelder nærmeste sjønavn.
  const vannNavn = out.filter(r => r.kind === 'vann-navn')
  const navnFor = (flate, punkt) => {
    if (flate.navn) return flate.navn
    let best = null, bestD = flate.salt ? SJONAVN_MAKS_M : Infinity
    for (const r of vannNavn) {
      const iSjoLag = r.el?.closest?.('[data-layer="sjo-navn"]') != null
      if (flate.salt !== iSjoLag) continue
      if (!flate.salt) {
        const b = flate.boks
        if (r.x < b.minX || r.x > b.maxX || r.y < b.minY || r.y > b.maxY) continue
        if (avstandTilFlate(flate, r.x, r.y) > 0) continue
      }
      const d = Math.hypot(r.x - punkt.x, r.y - punkt.y)
      if (d < bestD) { bestD = d; best = r }
    }
    if (best) return best.name
    if (flate.salt) return null
    // En elveflate bærer sjelden navn; det gjør senterlinja som går i den.
    let elv = null, elvD = ELVENAVN_MAKS_M
    for (const f of vannflater) {
      if (!f.linje || !f.navn) continue
      const d = avstandTilFlate(f, punkt.x, punkt.y)
      if (d < elvD) { elvD = d; elv = f }
    }
    return elv?.navn ?? null
  }

  const steder = out.filter(r => r.kind === 'stedsnavn')
  const naermesteSted = (punkt) => {
    let best = null, bestD = Infinity
    for (const r of steder) {
      const d = Math.hypot(r.x - punkt.x, r.y - punkt.y)
      if (d < bestD) { bestD = d; best = r }
    }
    return best?.name ?? null
  }

  // Bukta eller pollen stranda ligger i går foran både fjordnavnet og stedet
  // på land. Laget skiller ikke bukt fra nes og skjær, så navnet avgjør.
  const bukter = out.filter(r => (r.kind === 'vann-navn' || r.kind === 'stedsnavn') && BUKT_RE.test(r.name))
  const bukt = (punkt) => {
    let best = null, bestD = BUKT_MAKS_M
    for (const r of bukter) {
      const d = Math.hypot(r.x - punkt.x, r.y - punkt.y)
      if (d < bestD) { bestD = d; best = r }
    }
    return best?.name ?? null
  }

  for (const s of strender) {
    const pos = ringSenter(s.ringer)
    if (!pos) continue
    const flate = finnStrandVann(s.ringer, vannflater)
    const vann = flate ? navnFor(flate, pos) : null
    // En navnløs strand heter bukta eller vannet den ligger i, ellers nærmeste sted.
    const navn = s.navn ?? (flate?.salt ? bukt(pos) ?? vann : vann ?? bukt(pos)) ?? naermesteSted(pos) ?? 'Strand'
    pushRaw(out, navn, 'strand', pos, s.el, {
      categories: ['strand'],
      vann: s.navn ? vann ?? (flate?.salt ? 'Sjøen' : null) : null,
      vannflate: flate && !flate.salt ? flate : null,
    })
    out[out.length - 1].lengde = lengdeTekst(strandLengde(s.ringer))
    if (!s.navn) out[out.length - 1].utenNavn = true
  }
}

// Markørene i de runtime-tegnede lagene står i `translate(x,y)` på gruppa.
function markorPosisjon(svgEl, g) {
  const own = parseTranslate(g.getAttribute('transform'))
  if (!own) return null
  const [dx, dy] = ancestorTranslate(g, svgEl)
  return { x: own[0] + dx, y: own[1] + dy }
}

/**
 * Søkeindeks for LAGENE som ikke er navn i arket: kulturminner (innbakte og
 * fredede), NVEs målestasjoner og nasjonalparker. De to første er markører som
 * tegnes etter at kartet er lastet, så indeksen leses når søket ÅPNES — det
 * som vises da, er det man finner. Nasjonalparkene tegnes aldri; punktet er
 * kartets midte når parken dekker den, ellers et grensepunkt inne i arket.
 *
 * @param {Element} svgEl aktiv flis' `<svg>`
 * @param {Array} parker   hele park-datasettet (loadNasjonalparker), med ringer
 * @param {object} meta    kartets meta (bbox, widthM, heightM, projeksjon)
 * @param {Array} verneomrader verneområder fra Naturbase
 * @param {Element} [bakt] aktiv flis som helt dokument, når `svgEl` bare har
 *   utsnittet montert (kartflata)
 */
export function buildLagSearchIndex(svgEl, parker = [], meta = null, verneomrader = [], bakt = null) {
  const out = []
  // Verneområder som alt står som navn i arket (OSM) eller som nasjonalpark
  // fra datasettet, skal ikke stå to ganger.
  const sett = new Set()
  for (const t of svgEl?.querySelectorAll?.('text[data-label="naturreservat-navn"]') ?? []) {
    sett.add(foldName((t.getAttribute('data-name-full') ?? t.textContent ?? '').trim()))
  }
  // Med `bakt` står flisene som nestede <svg> under rota: aktiv flis leses da
  // av det hele dokumentet, og rota gir bare lagene som er tegnet oppå arket.
  const eget = (g) => g.parentElement?.closest('svg') === svgEl
  const kilder = bakt ? [[svgEl, eget], [bakt, () => true]] : [[svgEl, eget]]
  const marker = (sel, navnFor, label, kategori) => {
    for (const [rot, med] of kilder) {
      for (const g of rot?.querySelectorAll?.(sel) ?? []) {
        if (!med(g)) continue
        const pos = markorPosisjon(rot, g)
        if (!pos) continue
        pushRaw(out, navnFor(g), kategori, pos, null, { categories: [kategori], label, idPrefix: 'lag-' })
      }
    }
  }
  marker('[data-kulturminne-id]', g => g.getAttribute('data-tittel') || 'Kulturminne', 'Kulturminne', 'kultur')
  marker('[data-fredet-id]',
    g => g.getAttribute('data-navn') || g.getAttribute('data-kategori-label') || 'Fredet kulturminne',
    'Fredet kulturminne', 'kultur')
  marker('[data-hydro-station-id]', g => g.getAttribute('data-navn') || 'Målestasjon', 'Målestasjon', 'nve')
  if (meta?.bbox && meta.widthM && parker?.length) {
    for (const park of parker) {
      if (!parkCoversBbox(park, meta.bbox)) continue
      const pos = parkPunkt(park, meta)
      if (!pos) continue
      const navn = /nasjonalpark/i.test(park.navn) ? park.navn : `${park.navn} nasjonalpark`
      sett.add(foldName(navn))
      pushRaw(out, navn, 'natur', pos, null, { categories: ['natur'], label: 'Nasjonalpark', idPrefix: 'lag-' })
    }
  }
  if (meta?.bbox && meta.widthM) {
    for (const v of verneomrader ?? []) {
      if (!v?.navn || !v.punkt) continue
      const form = verneformTittel(v.verneform)
      const navn = foldName(v.navn).includes(foldName(form).slice(0, 8)) ? v.navn : `${v.navn} ${form.toLowerCase()}`
      const nokkel = foldName(navn)
      if (sett.has(nokkel)) continue
      sett.add(nokkel)
      const pos = wgs84ToSvg(v.punkt[1], v.punkt[0], meta)
      if (!pos) continue
      pushRaw(out, navn, 'natur', pos, null, { categories: ['natur'], label: form, idPrefix: 'lag-' })
    }
  }
  return out
}

function parkPunkt(park, meta) {
  const { bbox } = meta
  const midt = [(bbox.west + bbox.east) / 2, (bbox.south + bbox.north) / 2]
  if (park.rings.some(r => punktIRing(r, midt))) return wgs84ToSvg(midt[1], midt[0], meta)
  let best = null, bestD = Infinity
  for (const ring of park.rings) {
    for (const [lon, lat] of ring) {
      if (lon < bbox.west || lon > bbox.east || lat < bbox.south || lat > bbox.north) continue
      const d = (lon - midt[0]) ** 2 + (lat - midt[1]) ** 2
      if (d < bestD) { bestD = d; best = [lon, lat] }
    }
  }
  return best ? wgs84ToSvg(best[1], best[0], meta) : null
}

function punktIRing(ring, [x, y]) {
  let inne = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inne = !inne
  }
  return inne
}

/**
 * Søkeindeks for NABOFLISENE — resten av arket brukeren har bygd rundt seg.
 *
 * Fattigere enn `buildSearchIndex` med vilje, fordi kilden er fattigere:
 * `buildGhostSvg` stripper `data-name`/`data-detail` fra naboflisene, så det
 * finnes ingen polygoner å måle areal på og ingen navnløse tjern å finne. Igjen
 * står navnelabelene — som er nettopp det et navnesøk trenger.
 *
 * `el` er ALLTID null. Et spøkelses-tekstelement skal aldri havne i
 * `forcedVisibleNameEls` eller i en `name-lod-off`-toggling; naboflisene har
 * ingen navn-LOD, og declutter-matematikken håndterer ikke nestede `<svg>`.
 *
 * Kall inne i `medAlleSpokelserFestet(...)` — en flis kan være demontert.
 *
 * @param {Element} svgEl aktiv flis' `<svg>`
 */
export function buildNaboSearchIndex(svgEl) {
  return buildNaboSearchIndexFraNavn(lesSpokelsesNavn(svgEl))
}

/** Samme indeks av ferdig leste navn — se useArkFliser.alleArkNavn. */
export function buildNaboSearchIndexFraNavn(navn) {
  const out = []
  for (const n of navn ?? []) {
    const kind = n.label
    if (SKIP_LABELS.has(kind)) continue
    if (NUMERIC_RE.test(n.name)) continue
    const extra = { idPrefix: 'nabo-' }
    if (kind === 'peak') {
      extra.categories = ['topp']
      extra.ele = n.ele
    } else if (kind === 'vann-navn') {
      extra.categories = ['vann']
    } else if (kind === 'naturreservat-navn') {
      extra.categories = ['natur']
      extra.label = verneformFor(n.name)
    }
    pushRaw(out, n.name, kind, { x: n.x, y: n.y }, null, extra)
  }
  // Samme navn i to nabofliser (et vann som strekker seg over flisekanten får
  // én label per flis) skal bli ÉN oppføring — se slaaSammenArkIndeks for
  // hvorfor toleransen er som den er.
  return dedupPaaNavnOgSted([], out)
}

// Hvor nær to labels med samme navn må ligge for å regnes som samme sted.
//
// Tallet er en avveining mot norsk stedsnavn-tetthet. Et vann som krysser en
// flisekant får én label per flis, plassert i hver flis' del av vannet — de kan
// derfor ligge et godt stykke fra hverandre, og en for stram toleranse gir
// «Langvatnet» to ganger i lista. Motsatt finnes det tre Langvatn i et vanlig
// turkart-utsnitt, og en for slapp toleranse skjuler to av dem. 1 500 m er
// under en halv flisbredde i det vanligste formatet (4 km), og godt over
// avstanden mellom to labels for samme vann.
export const NAVN_DEDUP_RADIUS_M = 1500

/**
 * Legg `nye` oppføringer til `basis`, men hopp over dem som har samme foldede
 * navn som en oppføring vi allerede har, innenfor `radiusM`. Basis vinner
 * alltid. Ren funksjon.
 */
function dedupPaaNavnOgSted(basis, nye, radiusM = NAVN_DEDUP_RADIUS_M) {
  const r2 = radiusM * radiusM
  const perNavn = new Map()
  const ut = []
  const leggTil = (e) => {
    ut.push(e)
    const arr = perNavn.get(e.folded)
    if (arr) arr.push(e)
    else perNavn.set(e.folded, [e])
  }
  for (const e of basis ?? []) leggTil(e)
  for (const e of nye ?? []) {
    const arr = perNavn.get(e.folded)
    if (arr && arr.some(a => (a.x - e.x) ** 2 + (a.y - e.y) ** 2 <= r2)) continue
    leggTil(e)
  }
  return ut
}

/**
 * Hele arkets indeks: aktiv flis først, så naboflisene der de ikke gjentar noe
 * aktiv flis allerede har. Aktiv flis vinner fordi den er rikere (areal,
 * elv-flagg, et `el` å tvinge synlig) — og fordi den er den brukeren ser på.
 *
 * @param {Array} aktiv fra buildSearchIndex
 * @param {Array} nabo  fra buildNaboSearchIndex
 */
export function slaaSammenArkIndeks(aktiv, nabo, radiusM = NAVN_DEDUP_RADIUS_M) {
  if (!nabo?.length) return aktiv ?? []
  return dedupPaaNavnOgSted(aktiv ?? [], nabo, radiusM)
}

// Avstand fra utsnittet, som den vises i trefflista. Avrundet til 10 m under
// kilometeren av samme grunn som linjalen i Fritt lende: et siste siffer som
// teller opp og ned leses som støy, ikke som avstand.
export function avstandKort(m) {
  if (!Number.isFinite(m)) return ''
  if (m >= 1000) return `${(m / 1000).toFixed(1).replace('.', ',')} km`
  return `${Math.round(m / 10) * 10} m`
}

// Legger avstanden fra `senter` på en KOPI av oppføringen. Kopi og ikke mutasjon:
// indeks-objektene deles av navn-LOD-en og lever mellom søk, og en avstand bakt
// inn der ville vært et tall fra et utsnitt brukeren for lengst har forlatt.
function medAvstand(r, senter) {
  if (!senter) return r
  const d = Math.hypot(r.x - senter.x, r.y - senter.y)
  // Tallet sorterer, teksten vises. Formateringen bor her og ikke i overlegget
  // fordi overlegget er rent presentasjonelt — og fordi «1,2 km» da er testet.
  return { ...r, avstandM: d, avstand: avstandKort(d) }
}

// ── Tolerant navnesøk og navnevarianter ──────────────────────────────────
//
// `losForm` er en grovere folding enn `foldName`: mellomrom og bindestrek
// faller bort, og å/ø/æ kan skrives som a/o/a. «ramsasen» treffer da
// «Rams-åsen» uten at noen må vite hvordan navnet er skrevet.
export function losForm(folded) {
  return String(folded ?? '')
    .replace(/[^a-z0-9]/g, '')
    .replace(/aa/g, 'a')
    .replace(/oe/g, 'o')
    .replace(/ae/g, 'a')
}

export function redigeringsavstand(a, b, tak = Infinity) {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > tak) return tak + 1
  let forrige = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const rad = [i]
    let min = i
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(forrige[j] + 1, rad[j - 1] + 1,
        forrige[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      rad.push(v)
      if (v < min) min = v
    }
    if (min > tak) return tak + 1
    forrige = rad
  }
  return forrige[b.length]
}

function skrivefeilTak(lengde) {
  if (lengde >= 8) return 2
  if (lengde >= 5) return 1
  return 0
}

/**
 * Hvor godt et navn treffer søket: 0 eksakt, 1 starten av navnet, 2 starten
 * av et ord, 3 inni navnet, 4 nesten likt (skrivefeil). null = ikke treff.
 * Navnevarianter (`aliaser`) teller som navnet selv.
 */
function navneTreff(r, q, ql) {
  let best = null
  for (const folded of [r.folded, ...(r.aliasFolded ?? [])]) {
    const t = treffEttNavn(folded, q, ql)
    if (t != null && (best == null || t < best)) best = t
  }
  return best
}

function treffEttNavn(folded, q, ql) {
  if (folded === q) return 0
  if (folded.startsWith(q)) return 1
  const idx = folded.indexOf(q)
  if (idx > 0 && /[^a-z0-9]/.test(folded[idx - 1])) return 2
  if (idx >= 0) return 3
  const los = losForm(folded)
  if (!ql) return null
  if (los.startsWith(ql)) return 1
  if (los.includes(ql)) return 3
  const tak = skrivefeilTak(ql.length)
  if (!tak) return null
  for (const ord of [los, ...folded.split(/[^a-z0-9]+/).map(losForm)]) {
    if (!ord) continue
    // Mot hele ordet («svarteputen» → «svarteputt») og mot starten av det,
    // så et halvskrevet ord med en skrivefeil også treffer.
    if (redigeringsavstand(ql, ord, tak) <= tak) return 4
    if (ql.length >= 6 && ord.length > ql.length && redigeringsavstand(ql, ord.slice(0, ql.length), tak) <= tak) return 4
  }
  return null
}

// To vann-treff nærmere enn dette, med nesten samme navn, er ett vann med to
// skrivemåter (Svarteputt i N50, Svartputten i OSM). To ulike vann med nesten
// like navn ligger sjelden så tett — og må dessuten starte likt.
export const VARIANT_RADIUS_M = 200

function erNavngittVann(r) {
  return r.kind !== 'vann-omrade' && !!r.categories?.includes('vann')
}

export function erNavnevariant(a, b) {
  const la = losForm(a.folded), lb = losForm(b.folded)
  if (la === lb) return true
  // «Tjern 1» og «Tjern 2» er to tjern, ikke to skrivemåter.
  if ((la.match(/\d+/g) ?? []).join() !== (lb.match(/\d+/g) ?? []).join()) return false
  if (la.slice(0, 3) !== lb.slice(0, 3)) return false
  const tak = Math.min(3, Math.max(1, Math.floor(Math.min(la.length, lb.length) * 0.3)))
  return redigeringsavstand(la, lb, tak) <= tak
}

// Det offisielle navnet vinner: N50/NVE (Kartverket) foran OSM, så aktiv flis
// foran naboflis (rikere oppføring), så det største arealet.
function variantRang(r) {
  return (r.kilde === 'n50' || r.kilde === 'nve' ? 0 : 4) +
         (String(r.id).startsWith('nabo-') ? 2 : 0) +
         (r.areaM2 != null ? 0 : 1)
}

/**
 * Slå sammen navnevarianter av samme vann til ÉN oppføring med `aliaser`.
 * Ren, og memoisert per indeks-array: indeksen er den samme mellom tastetrykk.
 */
const variantCache = new WeakMap()
export function medNavnevarianter(index) {
  if (!Array.isArray(index)) return []
  const lagret = variantCache.get(index)
  if (lagret) return lagret
  const vann = index.filter(erNavngittVann)
  const r2 = VARIANT_RADIUS_M ** 2
  const fjernet = new Set()
  const hoved = new Map()
  for (let i = 0; i < vann.length; i++) {
    const a = vann[i]
    if (fjernet.has(a)) continue
    const gruppe = [a]
    for (let j = i + 1; j < vann.length; j++) {
      const b = vann[j]
      if (fjernet.has(b) || b.folded === a.folded) continue
      if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 > r2) continue
      if (!gruppe.some(g => erNavnevariant(g, b))) continue
      gruppe.push(b)
    }
    if (gruppe.length < 2) continue
    gruppe.sort((x, y) => variantRang(x) - variantRang(y))
    const [forst, ...andre] = gruppe
    for (const g of andre) fjernet.add(g)
    const navn = [...new Set(andre.map(g => g.name).filter(n => foldName(n) !== forst.folded))]
    hoved.set(forst, {
      ...forst,
      areaM2: forst.areaM2 ?? andre.find(g => g.areaM2 != null)?.areaM2 ?? null,
      iso: forst.iso ?? andre.find(g => g.iso)?.iso ?? null,
      aliaser: navn,
      aliasFolded: navn.map(foldName),
    })
  }
  const ut = fjernet.size || hoved.size
    ? index.filter(r => !fjernet.has(r)).map(r => hoved.get(r) ?? r)
    : index
  variantCache.set(index, ut)
  return ut
}

// Typen på raden: «Tjern»/«Innsjø»/«Elv» der flata er kjent, ellers kindens
// merkelapp. Arealet står ved siden av for navngitte vann.
function visning(r) {
  if (!erNavngittVann(r)) return r
  const type = r.elv ? 'Elv' : r.iso === '302' ? 'Tjern' : r.iso === '301' ? 'Innsjø' : r.label
  const areal = r.elv ? '' : formatAreaShort(r.areaM2)
  return { ...r, label: type, areal: areal.replace(/^~/, '').replace('.', ',') }
}

/**
 * Filtrer indeksen mot et søk. Returnerer maks `limit` treff.
 *
 * Kategori-søk: når query er nøyaktig "vann", "innsjo" eller "tjern" (etter
 * folding), inkluderes alle entries med matchende `categories`-tag, ikke
 * bare de der søkeordet står i navnet. Slik får brukeren oversikt over
 * alle blå ferskvann-områder i kartet — inkludert navngitte hvis navn
 * ikke inneholder ordet "vann".
 *
 * `senter` er utsnittets midtpunkt i samme meter-rom som oppføringene (fra
 * useMapExtend.visibleCenterSvg). Er det kjent, sorteres treffene NÆRMEST
 * FØRST og hver rad bærer avstanden. Det er svaret på at et ark kan være én
 * flis eller trettiseks: alfabetisk rekkefølge over 500 tjern er en liste man
 * ikke leser, mens «nærmest først» betyr det samme uansett hvor stort arket er.
 * Uten senter (test, eller et utsnitt vi ikke har målt) står den gamle
 * alfabetiske rekkefølgen — funksjonen er fortsatt ren.
 */
export function filterIndex(index, query, limit = 60, senter = null) {
  const q = foldName(query)
  if (!q) return []
  // «topp»-søk: kartets N høyeste punkter, sortert på høyde desc. Egen gren
  // (returnerer før den vanlige navne-/kategori-filtreringen) fordi resultatet
  // er en rangert topp-liste, ikke et substring-/kategori-treff. Har kartet ekte
  // topp-markører (brun skrift) bruker vi dem; ellers faller vi tilbake til de
  // høyeste kontur-tallene (røde tall) — det navnløse innlandskartet uten OSM-
  // peaks får da likevel en topp-liste.
  if (PEAK_KEYWORDS.has(q)) {
    const peaks = index.filter(r => r.kind === 'peak' && Number.isFinite(r.ele))
    const pool = peaks.length
      ? peaks
      : index.filter(r => r.kind === 'hoydepunkt' && Number.isFinite(r.ele))
    // Topp-lista er RANGERT på høyde og skal ikke sorteres om av avstand —
    // spørsmålet er «hva er høyest», ikke «hva er nærmest». Avstanden er
    // likevel med på raden, fordi den er svaret på «rekker jeg dit i dag».
    return pool
      .slice()
      .sort((a, b) => b.ele - a.ele || a.name.localeCompare(b.name, 'no'))
      .slice(0, TOP_PEAKS_COUNT)
      .map(r => medAvstand(r, senter))
  }
  const categoryTag = CATEGORY_ALIASES[q] ?? null
  // Kategori-søk ("vann"/"innsjø"/"tjern"/"parkering") er en OVERSIKT — UI-en
  // lover «alle ferskvann i utsnittet». Et tett norsk skogskart har lett >60
  // navngitte tjern; siden treffene sorteres alfabetisk kappet limit=60 lista
  // rundt bokstaven H, så f.eks. «Landfalltjern» (L) aldri dukket opp.
  // Resultatlista ligger i en scroll-container, så vi kapper IKKE kategori-
  // søk. Fritekst-navnesøk beholder limit (man vil ha topp-N, ikke alt).
  const effLimit = categoryTag != null ? Infinity : limit
  const out = []
  const seenIds = new Set()
  const ql = losForm(q)
  for (const r of medNavnevarianter(index)) {
    // Kontur-deriverte høydepunkter er KUN for «topp»-fallbacken — de skal
    // aldri dukke opp i vanlig navne-/kategori-søk (de har syntetiske navn).
    if (r.kind === 'hoydepunkt') continue
    const catMatch = categoryTag != null && r.categories && r.categories.includes(categoryTag)
    let treff = catMatch ? 0 : navneTreff(r, q, ql)
    if (treff == null) continue
    if (seenIds.has(r.id)) continue
    seenIds.add(r.id)
    out.push({ r, treff })
  }
  // Navngitte først, så de unavngitte vannene etter areal. Blant de
  // navngitte: beste treff (eksakt, starten av navnet, starten av et ord,
  // inni, nesten-likt), så nærmest, så alfabetisk.
  const ut = out.map(({ r, treff }) => ({ ...visning(medAvstand(r, senter)), treff }))
  ut.sort((a, b) => {
    const aUnnamed = a.kind === 'vann-omrade' ? 1 : 0
    const bUnnamed = b.kind === 'vann-omrade' ? 1 : 0
    if (aUnnamed !== bUnnamed) return aUnnamed - bUnnamed
    if (aUnnamed) {
      // Et navnløst tjern velges på størrelse, ikke på navn eller avstand.
      const aArea = a.areaM2 ?? 0
      const bArea = b.areaM2 ?? 0
      if (aArea !== bArea) return bArea - aArea
    } else {
      if (a.treff !== b.treff) return a.treff - b.treff
      if (a.avstandM != null && b.avstandM != null && a.avstandM !== b.avstandM) {
        return a.avstandM - b.avstandM
      }
    }
    return a.name.localeCompare(b.name, 'no')
  })
  return ut.slice(0, effLimit)
}

/**
 * Finn beste treff på et eksakt navn (case-insensitivt + diakritikk-foldet).
 * Brukes når URL inneholder ?hl=<navn> og vi skal auto-highlighte. Foretrekker
 * eksakt match; fall tilbake til første prefix-treff hvis ingen eksakte finnes.
 */
export function findByName(index, name) {
  const q = foldName(name)
  if (!q) return null
  let exact = null
  let prefix = null
  let any = null
  for (const r of index) {
    if (r.folded === q) {
      if (!exact || bestKindRank(r.kind) < bestKindRank(exact.kind)) exact = r
    } else if (!prefix && r.folded.startsWith(q)) {
      prefix = r
    } else if (!any && r.folded.includes(q)) {
      any = r
    }
  }
  return exact ?? prefix ?? any
}

/**
 * @param {{ senter?: import('vue').Ref<{x:number,y:number}|null> }} opts
 *   `senter` er utsnittets midtpunkt i kartets meter-rom. Den er en REF og ikke
 *   en getter som leser transform-tilstanden direkte: `results` er en computed,
 *   og en getter over translate/scale ville gjort hele trefflista reaktiv på
 *   hver eneste touchmove. Kalleren tar et øyeblikksbilde når søket åpnes.
 */
export function useMapSearch({ senter } = {}) {
  // shallowRef siden vi bytter hele array-referansen ved rebuild og ikke
  // muterer enkeltelementer — sparer Vue for deep-tracking.
  const index = shallowRef([])       // aktiv flis — også navn-LOD-ens budsjett
  const naboIndex = shallowRef([])   // resten av arket — kun søk
  const lagIndex = shallowRef([])    // kulturminner, målestasjoner, nasjonalparker
  const query = ref('')

  function rebuild(svgEl) {
    index.value = buildSearchIndex(svgEl)
    // Ny SVG-DOM: nabo-oppføringene peker på et koordinatrom som kan være et
    // helt annet (ny aktiv flis = nytt nullpunkt). Tøm, og la den bygges på
    // nytt ved neste søk.
    naboIndex.value = []
  }

  function rebuildNabo(svgEl) {
    naboIndex.value = buildNaboSearchIndex(svgEl)
    return naboIndex.value.length
  }
  function rebuildNaboFraNavn(navn) {
    naboIndex.value = buildNaboSearchIndexFraNavn(navn)
    return naboIndex.value.length
  }

  function rebuildLag(svgEl, parker, meta, verneomrader, bakt) {
    lagIndex.value = buildLagSearchIndex(svgEl, parker, meta, verneomrader, bakt)
    return lagIndex.value.length
  }

  function clear() {
    query.value = ''
  }

  // Det søket faktisk filtrerer mot. Naboflisene er IKKE i `index` — se
  // notatet øverst i fila om hvorfor de to må holdes fra hverandre.
  const arkIndex = computed(() => {
    const ark = slaaSammenArkIndeks(index.value, naboIndex.value)
    return lagIndex.value.length ? [...ark, ...lagIndex.value] : ark
  })
  const results = computed(() => filterIndex(arkIndex.value, query.value, 60, senter?.value ?? null))

  return {
    query, results, index, naboIndex, lagIndex, arkIndex,
    rebuild, rebuildNabo, rebuildNaboFraNavn, rebuildLag, clear,
  }
}

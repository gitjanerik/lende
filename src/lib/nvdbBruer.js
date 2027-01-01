// Broer fra Nasjonal vegdatabank (Statens vegvesen), objekttype 60. Ett kall per
// kartark, uten nøkkel og rett fra nettleseren.
//
// Utsnittet må spørres i UTM 33 uansett `srid`; svaret kommer i UTM 32, som kartet.

import { cacheGet, cacheGetStale, cacheSet, TTL } from './protectedAreaCache.js'
import { orientertRektangel } from './byggRektangel.js'
import { svgToWgs84, wgs84ToUtm33 } from './utm.js'

const URL_BRUER = 'https://nvdbapiles.atlas.vegvesen.no/vegobjekter/60'
const SIDE = 1000
const MAKS_SIDER = 6
const KATEGORIER = new Set(['Vegbru', 'G/S-bru', 'Jernbanebru'])
const I_BRUK = new Set(['', 'Trafikkert', 'Nybygd, ikke trafikkert'])
const NAAL_FRA_M = 20
// Vegen broen er stedfestet på, er ofte den UNDER den. Da passer ikke lengdene.
const MIN_LENGDEFORHOLD = 0.6
const MAKS_LENGDEFORHOLD = 1.7

export const vegkartUrl = (id) => `https://vegkart.atlas.vegvesen.no/#valgt:${id}:60`

export const FORMNAVN = {
  bjelke: 'Bjelkebro', plate: 'Platebro', kasse: 'Kassebro', hvelv: 'Hvelvbro', bue: 'Buebro',
  fagverk: 'Fagverksbro', sprengverk: 'Sprengverksbro', heng: 'Hengebro', skraastag: 'Skråstagbro',
  flyte: 'Flytebro', bevegelig: 'Bevegelig bro', ukjent: 'Bro',
}
const BANEBRUER = { Jernbanebru: 'Jernbanebro', 'T-banebru': 'T-banebro', Trikkebru: 'Trikkebro' }
export const erBanebru = (b) => b.kategori in BANEBRUER
export const UTEN_NAVN = 'Bro uten navn'

const LANDEMERKE = new Set(['hvelv', 'bue', 'fagverk', 'sprengverk', 'heng', 'skraastag', 'flyte', 'bevegelig'])

/**
 * Formen av NVDBs byggverkstype, «Hengebru (731)». Tallet er en kode der første
 * siffer er familien. null = ikke en bro (kulvert, kai, mur, tunnelportal). Ren.
 */
export function bruform(type) {
  const k = /\((\d{1,3})\)/.exec(type ?? '')?.[1]
  if (!k) return 'ukjent'
  const to = k.slice(0, 2)
  switch (k[0]) {
    case '2': return 'plate'
    case '3': return 'bjelke'
    case '4': return 'kasse'
    case '5': return ['56', '57'].includes(to) ? 'hvelv' : 'bue'
    case '6': return to === '66' ? 'sprengverk' : 'fagverk'
    case '7':
      if (['71', '72', '73'].includes(to)) return 'heng'
      if (['74', '75'].includes(to)) return 'skraastag'
      return to === '76' ? 'flyte' : 'ukjent'
    case '8':
      if (['85', '86', '87'].includes(to)) return 'bevegelig'
      return to === '88' ? 'bjelke' : null
    default: return null
  }
}

/** WKT → lister av [e, n, z|null]. NVDB skriver -999999 for ukjent høyde. Ren. */
export function lesWkt(wkt) {
  return [...String(wkt ?? '').matchAll(/\(([^()]+)\)/g)].map(([, s]) => s.split(',').map((p) => {
    const [e, n, z] = p.trim().split(/\s+/).map(Number)
    return [e, n, z > -500 && z < 3000 ? z : null]
  }).filter(([e, n]) => Number.isFinite(e) && Number.isFinite(n)))
    .filter((l) => l.length)
}

export const linjeLengde = (l) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0)

function inni(ring, [x, y]) {
  let inne = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inne = !inne
  }
  return inne
}

/** Strekket av linja som ligger inne i flaten, målt i meterskritt. Ren. */
export function klippTilFlate(linje, ring) {
  let ut = []
  let best = []
  for (let i = 1; i < linje.length; i++) {
    const a = linje[i - 1], b = linje[i]
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])))
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const t = k / n
      const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
        a[2] != null && b[2] != null ? a[2] + (b[2] - a[2]) * t : null]
      if (inni(ring, p)) { ut.push(p); if (ut.length > best.length) best = ut } else ut = []
    }
  }
  return best
}

/** Færre punkter, men aldri mer enn `tol` meter feil i plan eller høyde. Ren. */
export function tynnLinje(linje, tol = 0.4) {
  if (linje.length < 3) return linje
  const a = linje[0], b = linje[linje.length - 1]
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-9
  let maks = 0, hvor = 0
  for (let i = 1; i < linje.length - 1; i++) {
    const p = linje[i]
    const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2))
    const plan = Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t)
    const opp = p[2] != null && a[2] != null && b[2] != null ? Math.abs(p[2] - a[2] - (b[2] - a[2]) * t) : 0
    const d = Math.max(plan, opp)
    if (d > maks) { maks = d; hvor = i }
  }
  if (maks <= tol) return [a, b]
  return [...tynnLinje(linje.slice(0, hvor + 1), tol).slice(0, -1), ...tynnLinje(linje.slice(hvor), tol)]
}

const passer = (linje, lengde) => {
  const f = linjeLengde(linje) / lengde
  return f >= MIN_LENGDEFORHOLD && f <= MAKS_LENGDEFORHOLD
}

/** Broens midtlinje og bredden flaten viser, eller null når kilden ikke vet hvor den går. Ren. */
function midtlinje({ flate, egen, veg, lengde }) {
  if (flate) {
    const r = orientertRektangel(flate.map(([e, n]) => [e, n]))
    const langs = veg ? klippTilFlate(veg, flate) : []
    if (r && linjeLengde(langs) > r.lengde * MIN_LENGDEFORHOLD) return { linje: langs, flatebredde: null }
    if (!r || r.bredde < 0.5) return null
    const c = (Math.cos(r.vinkel) * r.lengde) / 2, s = (Math.sin(r.vinkel) * r.lengde) / 2
    const z = (x, y) => {
      const naer = flate.filter((p) => p[2] != null && Math.hypot(p[0] - x, p[1] - y) < r.bredde + 2)
      return naer.length ? naer.reduce((a, p) => a + p[2], 0) / naer.length : null
    }
    const ende = (f) => [r.senter[0] + c * f, r.senter[1] + s * f]
    return { linje: [-1, 1].map((f) => [...ende(f), z(...ende(f))]), flatebredde: r.bredde }
  }
  const maal = lengde ?? null
  if (egen && egen.length > 1 && (!maal || passer(egen, maal))) {
    if (egen.every((p) => p[2] != null) || !veg || !maal || !passer(veg, maal)) return { linje: egen, flatebredde: null }
    return { linje: egen.map(([e, n]) => [e, n, naermesteZ(veg, e, n)]), flatebredde: null }
  }
  return veg && veg.length > 1 && maal && passer(veg, maal) ? { linje: veg, flatebredde: null } : null
}

function naermesteZ(linje, e, n) {
  let best = 15, z = null
  for (const p of linje) {
    const d = Math.hypot(p[0] - e, p[1] - n)
    if (p[2] != null && d < best) { best = d; z = p[2] }
  }
  return z
}

const rund = (v) => (v == null ? null : Math.round(v * 10) / 10)
const pos = (v) => (Number.isFinite(v) && v > 0 ? v : null)

/** Ett NVDB-objekt → broen appen bruker, eller null når det ikke er en bro i bruk. Ren. */
export function tolkBru(o) {
  const e = Object.fromEntries((o?.egenskaper ?? []).map((x) => [x.navn, x.verdi]))
  const form = bruform(e.Byggverkstype)
  if (!form || !KATEGORIER.has(e.Brukategori) || !I_BRUK.has((e.Status ?? '').trim())) return null
  const g = o.geometri ?? {}
  const egen = g.egengeometri ? lesWkt(g.wkt) : []
  const erFlate = /^(MULTI)?POLYGON/.test(g.wkt ?? '')
  const veger = lesWkt(o.lokasjon?.geometri?.wkt)
  const veg = veger.length === 1 ? veger[0] : null
  const lengde = pos(e.Lengde)
  const funn = midtlinje({
    flate: egen.length && erFlate ? egen[0] : null, egen: erFlate ? null : egen[0], lengde,
    // Veien går UNDER en jernbanebro, så den sier ikke hvor broen går.
    veg: e.Brukategori === 'Jernbanebru' ? null : veg,
  })
  const alt = (erFlate ? egen[0] : funn?.linje ?? egen[0] ?? veg) ?? []
  if (!alt.length) return null
  const linje = funn ? tynnLinje(funn.linje).map((p) => p.map(rund)) : null
  const m = linje ? linjeMidt(linje) : alt[Math.floor(alt.length / 2)]
  return {
    id: o.id,
    navn: e.Navn?.trim() || UTEN_NAVN,
    form,
    kategori: e.Brukategori,
    materiale: e.Materialtype ?? null,
    lengde,
    spenn: pos(e['Lengste spenn']),
    bredde: pos(e.Bredde) ?? rund(funn?.flatebredde),
    byggeaar: pos(e.Byggeår),
    midt: m.slice(0, 2).map(rund),
    linje,
  }
}

function linjeMidt(linje) {
  let igjen = linjeLengde(linje) / 2
  for (let i = 1; i < linje.length; i++) {
    const a = linje[i - 1], b = linje[i]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (l >= igjen && l > 0) return [a[0] + ((b[0] - a[0]) * igjen) / l, a[1] + ((b[1] - a[1]) * igjen) / l]
    igjen -= l
  }
  return linje[0]
}

/** «Hengebro», og «Trebro» når materialet sier mer enn formen. Ren. */
export function bruNavn({ form, materiale, kilde, kategori }) {
  const vanlig = ['bjelke', 'plate', 'kasse', 'ukjent'].includes(form)
  if (vanlig && BANEBRUER[kategori]) return BANEBRUER[kategori]
  if (vanlig && kilde === 'kart') return 'Enkel bro'
  if (vanlig && materiale === 'Tre') return 'Trebro'
  return FORMNAVN[form] ?? FORMNAVN.ukjent
}

/** Fortjener broen en nål? Lange broer og særpregede typer. Ren. */
export const harNaal = (b) => !b.utenNaal && (LANDEMERKE.has(b.form) || b.navngitt
  || (b.materiale === 'Tre' && b.kilde !== 'kart') || (b.lengde ?? 0) >= NAAL_FRA_M)

function utsnitt33({ widthM, heightM, ...meta }) {
  const m = { widthM, heightM, ...meta }
  const h = [[0, 0], [widthM, 0], [0, heightM], [widthM, heightM]].map(([x, y]) => {
    const { lat, lon } = svgToWgs84(x, y, m)
    return wgs84ToUtm33(lat, lon)
  })
  const e = h.map((p) => p.e), n = h.map((p) => p.n)
  return [Math.min(...e), Math.min(...n), Math.max(...e), Math.max(...n)].map(Math.round)
}

const nokkel = (m) => `bruer1:${[m.minE, m.minN, m.widthM, m.heightM].map(Math.round).join(',')}`

async function hent(meta, signal) {
  let url = `${URL_BRUER}?kartutsnitt=${utsnitt33(meta).join(',')}&srid=5972`
    + `&inkluder=egenskaper,geometri,lokasjon&antall=${SIDE}`
  const ut = []
  for (let i = 0; i < MAKS_SIDER; i++) {
    const r = await fetch(url, { signal, headers: { 'X-Client': 'turkart' } })
    if (!r.ok) throw new Error(`NVDB svarte ${r.status}`)
    const j = await r.json()
    for (const o of j.objekter ?? []) { const b = tolkBru(o); if (b) ut.push(b) }
    const neste = j.metadata?.neste?.href
    if (!neste || (j.objekter?.length ?? 0) < SIDE) break
    url = neste
  }
  return ut
}

/** Flytter broene fra UTM 32 til arkets meter. De med midten utenfor arket er ute. Ren. */
export function bruerPaaArket(bruer, { minE, minN, widthM, heightM }) {
  const til = ([e, n, z]) => [e - minE, heightM - (n - minN), z ?? null]
  return bruer.map((b) => {
    const [x, y] = til(b.midt)
    return { ...b, x, y, linje: b.linje?.map(til) ?? null }
  }).filter((b) => b.x >= 0 && b.y >= 0 && b.x <= widthM && b.y <= heightM)
}

/** Broene på arket, fra lageret når de er hentet før. Uten nett brukes også en gammel henting. */
export async function hentBruer(meta, { signal } = {}) {
  const key = nokkel(meta)
  let bruer = await cacheGet(key)
  if (!bruer) {
    try {
      bruer = await hent(meta, signal)
      cacheSet(key, bruer, TTL.bruer)
    } catch (e) {
      bruer = await cacheGetStale(key)
      if (!bruer) throw e
    }
  }
  return bruerPaaArket(bruer, meta)
}

const RUTE_M = 1000

/**
 * Broene rundt ett punkt, i arkets meter. Spør om en kilometerrute med naboene, så
 * et nytt trykk i nærheten svares fra lageret, og trykk på nabofliser virker også.
 */
export async function hentBruerVed({ minE, minN, heightM }, x, y, valg) {
  const rute = (v) => (Math.floor(v / RUTE_M) - 1) * RUTE_M
  const e0 = rute(minE + x), n0 = rute(minN + heightM - y)
  const maal = RUTE_M * 3
  const bruer = await hentBruer({ minE: e0, minN: n0, widthM: maal, heightM: maal }, valg)
  const dx = e0 - minE, dy = heightM + minN - n0 - maal
  return bruer.map((b) => ({
    ...b, x: b.x + dx, y: b.y + dy, linje: b.linje?.map(([px, py, z]) => [px + dx, py + dy, z]) ?? null,
  }))
}

const ENKELTSPOR_M = 5.5
/** Bredden sporene trenger, eller null når broen ikke bærer kjente spor. Ren. */
export const sporbredde = (b) => (b.spor?.length ? b.spor.at(-1) - b.spor[0] + ENKELTSPOR_M : null)

const TREFF_M = 12

function avstandTilLinje(linje, x, y) {
  let best = Infinity
  for (let i = 1; i < linje.length; i++) {
    const [ax, ay] = linje[i - 1]
    const dx = linje[i][0] - ax, dy = linje[i][1] - ay
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
    best = Math.min(best, Math.hypot(ax + dx * t - x, ay + dy * t - y))
  }
  return best
}

/** Broen et trykk traff, eller null. Uten kjent linje gjelder avstanden til midten. Ren. */
export function bruVed(bruer, x, y) {
  let best = TREFF_M, funn = null
  for (const b of bruer) {
    const d = b.linje
      ? Math.max(0, avstandTilLinje(b.linje, x, y) - Math.max(b.bredde ?? 0, sporbredde(b) ?? 0) / 2)
      : Math.hypot(b.x - x, b.y - y)
    if (d < best) { best = d; funn = b }
  }
  return funn
}

/** Stedet 3D åpner på når man kommer fra broen i 2D: sett fra siden, litt på skrå. Ren. */
export function stedForBru(b, bakkeMoh = null) {
  const [a, c] = [b.linje[0], b.linje.at(-1)]
  const langs = (Math.atan2(-(c[1] - a[1]), c[0] - a[0]) * 180) / Math.PI
  const side = [langs + 90, langs - 90].find((v) => Math.sin((v * Math.PI) / 180) <= 0) ?? langs + 90
  const topp = Math.max(...b.linje.map((p) => p[2] ?? -Infinity))
  return {
    x: b.x, y: b.y, navn: b.navn, modell: true,
    loft: Number.isFinite(topp) && Number.isFinite(bakkeMoh) ? Math.max(0, topp - bakkeMoh) : 3,
    radiusM: Math.max(35, linjeLengde(b.linje) * 0.7),
    vinkelFra: side + 25,
  }
}

const meter = (v) => `${v.toLocaleString('nb-NO', { maximumFractionDigits: v < 20 ? 1 : 0 })} m`

/** Det kilden vet om broen, som [navn, verdi]. Likt i 2D og 3D. Ren. */
export const bruFakta = (b) => [
  ['Lengde', b.lengde && meter(b.lengde)],
  ['Lengste spenn', b.spenn && meter(b.spenn)],
  ['Bredde', b.bredde && meter(b.bredde)],
  ['Spor', b.spor?.length > 1 && b.spor.length],
  ['Materiale', (b.kilde !== 'kart' || b.kjent) && b.materiale],
  ['Bygget', b.byggeaar],
].filter(([, v]) => v)

export const bruKilde = (b) => (b.kjent ? 'OpenStreetMap og Wikipedia' : b.kilde === 'kart' ? 'OpenStreetMap' : 'Statens vegvesen')

/** Nålene 3D viser for broene. Ren. */
export function bruNaaler(bruer) {
  return bruer.filter(harNaal).map(bruFeature)
}

export function bruFeature(b) {
  const z = (b.linje ?? []).map((p) => p[2]).filter((v) => v != null)
  return {
    name: b.navn,
    kind: 'bru',
    x: b.x,
    y: b.y,
    ele: z.length ? Math.max(...z) : null,
    areaM2: null,
    categories: null,
    detail: { bru: b },
  }
}

/** Målene modellen må gjette fordi NVDB ikke har dem, i ord til infokortet. Ren. */
export function bruAnslag(b) {
  if (!b.linje) return []
  const ut = []
  if (b.kilde === 'kart' && !b.kjent) ut.push('materialet')
  if (!b.bredde) ut.push('bredden')
  if (!b.spenn && !['ukjent', 'plate'].includes(b.form)) ut.push('spennet')
  if (b.linje.some((p) => p[2] == null)) ut.push('høyden over bakken')
  const form = {
    heng: 'tårnene og kablene', skraastag: 'tårnet og stagene', bue: 'buen', fagverk: 'fagverket',
    hvelv: !b.kjent ? 'hvelvene' : b.rekkefolgeKjent ? 'pilarene' : 'pilarene og rekkefølgen på hvelvene', sprengverk: 'skråstøttene', flyte: 'pontongene',
  }[b.form]
  if (form) ut.push(form)
  else if (b.kilde !== 'kart' || erBanebru(b)) ut.push('pilarene')
  return ut
}

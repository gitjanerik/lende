// Broene kartet selv kjenner (509), lest ut igjen til 3D. Vegdatabanken har nesten
// ingen broer på stier og få på jernbanen, men OSM har dem.
//
// Kartet lagrer en bro som to rekkverk, og 3D trenger midtlinja mellom dem. Nye
// kart merker det første rekkverket med `data-bro`; på gamle kart avgjør stien under.

import { erBanebru, linjeLengde, UTEN_NAVN } from './nvdbBruer.js'
import { kjentBro } from './kjenteBroer.js'
import { parsePathSubpaths } from './pathUtils.js'
import { nestedSvgOffset } from './svgNestedOffset.js'

/** Lagene som avgjør hva slags vei som går over en umerket bro. */
export const STIBRU_KODER = ['501', '502', '503', '504', '505', '506', '507', '515']
const VEIKODER = new Set(['501', '502', '503'])
const MIN_LENGDE_M = 2
const MAKS_LENGDE_M = 600
const MAKS_BANE_M = 2500
const NAER_STI_M = 3
const SAMME_RETNING = Math.cos((25 * Math.PI) / 180)

/** Nærmeste punkt på linja: avstand og linjas retning der. */
function naermest(linje, x, y) {
  let best = { d: Infinity, dx: 1, dy: 0, px: x, py: y }
  for (let i = 1; i < linje.length; i++) {
    const a = linje[i - 1]
    const dx = linje[i][0] - a[0], dy = linje[i][1] - a[1], l = Math.hypot(dx, dy)
    if (!l) continue
    const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (l * l)))
    const px = a[0] + dx * t, py = a[1] + dy * t
    const d = Math.hypot(px - x, py - y)
    if (d < best.d) best = { d, dx: dx / l, dy: dy / l, px, py }
  }
  return best
}

/** Midtpunktet langs linja, med retningen der. */
function midten(linje) {
  let igjen = linjeLengde(linje) / 2
  for (let i = 1; i < linje.length; i++) {
    const a = linje[i - 1]
    const dx = linje[i][0] - a[0], dy = linje[i][1] - a[1], l = Math.hypot(dx, dy)
    if (l && l >= igjen) return { x: a[0] + (dx * igjen) / l, y: a[1] + (dy * igjen) / l, dx: dx / l, dy: dy / l }
    igjen -= l
  }
  return { x: linje[0][0], y: linje[0][1], dx: 1, dy: 0 }
}

const parallell = (a, b) => Math.abs(a.dx * b.dx + a.dy * b.dy) > SAMME_RETNING

/** Hva slags vei går over broen på et kart uten merking? */
function slagAvStien(m, stier) {
  let best = NAER_STI_M, kode = null
  for (const { coordinates, isomCode, boks } of stier) {
    if (m.x < boks[0] - best || m.y < boks[1] - best || m.x > boks[2] + best || m.y > boks[3] + best) continue
    const n = naermest(coordinates, m.x, m.y)
    if (n.d < best && parallell(n, m)) { best = n.d; kode = isomCode }
  }
  if (kode === '515') return 'jernbane'
  if (!kode || VEIKODER.has(kode)) return 'vei'
  return kode === '504' ? 'traktorvei' : 'sti'
}

const SLAG = {
  sti: { kategori: 'Stibro', navn: 'Bro på sti', materiale: 'Tre', form: 'plate' },
  traktorvei: { kategori: 'Traktorbro', navn: 'Bro på traktorvei', materiale: 'Tre', form: 'plate' },
  jernbane: { kategori: 'Jernbanebru', navn: 'Jernbanebro', materiale: null, form: 'bjelke' },
  tbane: { kategori: 'T-banebru', navn: 'T-banebro', materiale: null, form: 'bjelke' },
  trikk: { kategori: 'Trikkebru', navn: 'Trikkebro', materiale: null, form: 'bjelke' },
}

const SKJOT_M = 1
const NABOSPOR_M = 7

const retning = (l, slutt) => {
  const [a, b] = slutt ? [l.at(-2), l.at(-1)] : [l[0], l[1]]
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  return { dx: (b[0] - a[0]) / d, dy: (b[1] - a[1]) / d }
}

/** To deler av samme spor som én linje, eller null når de ikke henger sammen. */
function skjot(a, b) {
  for (const p of [a, [...a].reverse()]) {
    for (const q of [b, [...b].reverse()]) {
      if (Math.hypot(p.at(-1)[0] - q[0][0], p.at(-1)[1] - q[0][1]) > SKJOT_M) continue
      const r = retning(p, true), s = retning(q, false)
      if (r.dx * s.dx + r.dy * s.dy > SAMME_RETNING) return [...p, ...q.slice(1)]
    }
  }
  return null
}

/**
 * OSM tegner hvert spor for seg og deler dem der fartsgrensen skifter. Her blir
 * delene hele igjen, og nabospor blir én bro med flere spor. Ren.
 */
export function samleSpor(deler) {
  const hele = []
  for (const del of deler) {
    let ny = del
    for (let i = 0; i < hele.length; i++) {
      const linje = hele[i].kategori === ny.kategori ? skjot(hele[i].linje, ny.linje) : null
      if (!linje) continue
      ny = medNavn({ ...hele[i], linje }, ny)
      hele.splice(i, 1)
      i = -1
    }
    hele.push(ny)
  }
  const grupper = []
  for (const b of hele.sort((x, y) => linjeLengde(y.linje) - linjeLengde(x.linje))) {
    const m = midten(b.linje)
    const g = grupper.find(({ spor }) => spor.some((s) => {
      const n = s.kategori === b.kategori ? naermest(s.linje, m.x, m.y) : null
      return n && n.d < NABOSPOR_M && parallell(n, m)
    }))
    if (g) g.spor.push(b)
    else grupper.push({ spor: [b] })
  }
  return grupper.map(({ spor }) => {
    const forst = spor[0].linje
    const avvik = spor.map(({ linje }) => {
      const m = midten(linje), n = naermest(forst, m.x, m.y)
      return (m.x - n.px) * -n.dy + (m.y - n.py) * n.dx
    })
    const senter = (Math.min(...avvik) + Math.max(...avvik)) / 2
    return {
      ...spor.reduce(medNavn),
      linje: Math.abs(senter) < 0.1 ? forst : forskyv(forst, senter),
      spor: avvik.map((v) => Math.round((v - senter) * 10) / 10).sort((a, b) => a - b)
        .filter((v, i, alle) => !i || v - alle[i - 1] > 1),
    }
  })
}

const medNavn = (a, b) => (a.navngitt || !b.navngitt ? a : { ...a, navn: b.navn, navngitt: true })

function forskyv(linje, v) {
  return linje.map(([x, y], i) => {
    const a = linje[Math.max(0, i - 1)], b = linje[Math.min(linje.length - 1, i + 1)]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [x - ((b[1] - a[1]) / l) * v, y + ((b[0] - a[0]) / l) * v, null]
  })
}

/**
 * Broene på stier, traktorveier og baner, i arkets meter, nabofliser med.
 * @param {Array<{coordinates, isomCode}>} veier  stier OG veier, for kart uten merking
 * @param {{minE, minN, heightM}|null} meta  arkets plass, til broene i kjenteBroer.js
 */
export function stibruerFraSvgEl(svgEl, veier = [], meta = null) {
  const medBoks = veier.filter((v) => v.isomCode !== '509' && !v.tunnel).map((v) => {
    const b = [Infinity, Infinity, -Infinity, -Infinity]
    for (const [x, y] of v.coordinates) {
      b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y)
    }
    return { ...v, boks: b }
  })
  const ut = []
  const baner = []
  const ferdig = ({ linje, ...b }) => {
    const m = midten(linje)
    return {
      id: `kart:${Math.round(m.x)},${Math.round(m.y)}`,
      kilde: 'kart',
      ...b,
      lengde: Math.round(linjeLengde(linje) * 10) / 10,
      spenn: null,
      bredde: null,
      byggeaar: null,
      x: m.x,
      y: m.y,
      linje,
      ...(b.kategori === 'Jernbanebru' ? kjentBro({ x: m.x, y: m.y, linje }, meta) : null),
    }
  }
  for (const g of svgEl?.querySelectorAll?.('[data-layer="bro"]') ?? []) {
    const { dx, dy } = nestedSvgOffset(g, svgEl)
    const rekkverk = [...g.querySelectorAll('path')].map((el) => ({ el, p: parsePathSubpaths(el.getAttribute('d') ?? '')[0] ?? [] }))
    for (let i = 0; i + 1 < rekkverk.length; i += 2) {
      const { el, p: a } = rekkverk[i]
      const b = rekkverk[i + 1].p
      if (a.length < 2 || a.length !== b.length) continue
      const linje = a.map(([x, y], k) => [(x + b[k][0]) / 2 + dx, (y + b[k][1]) / 2 + dy, null])
      const lengde = linjeLengde(linje)
      if (lengde < MIN_LENGDE_M || lengde > MAKS_BANE_M) continue
      const m = midten(linje)
      const merke = el.getAttribute('data-bro')
      const slag = merke && merke !== 'annet' ? merke : slagAvStien(m, medBoks)
      const info = SLAG[slag]
      const bane = slag !== 'sti' && slag !== 'traktorvei'
      if (!info || (merke === 'annet' && !bane) || (!bane && lengde > MAKS_LENGDE_M)) continue
      // En bro over flisekanten står i begge flisene.
      if ((bane ? baner : ut).some((o) => Math.hypot(o.x - m.x, o.y - m.y) < 4 && Math.abs(o.lengde - lengde) < 4)) continue
      const navn = el.getAttribute('data-bro-navn')
      const banenavn = el.getAttribute('data-bro-bane')
      const funn = {
        navn: navn || (banenavn ? `Bro på ${banenavn}` : info.navn),
        navngitt: !!navn,
        form: el.getAttribute('data-bro-form') || info.form,
        kategori: info.kategori,
        materiale: info.materiale,
        linje,
      }
      if (bane) baner.push({ ...funn, x: m.x, y: m.y, lengde })
      else ut.push(ferdig(funn))
    }
  }
  return [...ut, ...samleSpor(baner).map(ferdig)]
}

/**
 * Stibroene vegdatabanken ikke alt har. Har den broen uten å vite hvor den går,
 * tegnes kartets, men nåla er vegdatabankens (`utenNaal`). Ren.
 */
export function utenDoble(stibruer, nvdb) {
  const ut = []
  for (const s of stibruer) {
    const m = midten(s.linje)
    let utenNaal = false
    const dobbel = nvdb.some((b) => {
      if (Math.hypot(b.x - s.x, b.y - s.y) > ((b.lengde ?? 0) + s.lengde) / 2 + 25) return false
      if (!b.linje) { utenNaal ||= Math.hypot(b.x - s.x, b.y - s.y) < 15; return false }
      const naer = (b.bredde ?? 8) / 2 + 5
      const bm = midten(b.linje)
      const paa = naermest(b.linje, m.x, m.y), av = naermest(s.linje, bm.x, bm.y)
      return (paa.d < naer && parallell(paa, m)) || (av.d < naer && parallell(av, bm))
    })
    if (!dobbel) ut.push(utenNaal ? { ...s, utenNaal } : s)
  }
  return ut
}

const NVDB_NAER_M = 20

/**
 * Alle broene, hver bro én gang. På veier og stier vinner vegdatabanken. På banen
 * vet den navn og mål, men stedfester broen på veien UNDER, så der er linja kartets. Ren.
 */
export function samleBruer(kartbruer, nvdb) {
  const igjen = new Set(nvdb)
  const baner = kartbruer.filter(erBanebru).map((k) => {
    let best = NVDB_NAER_M, funn = null
    for (const b of igjen) {
      if (!erBanebru(b)) continue
      const d = naermest(k.linje, b.x, b.y).d
      if (d < best) { best = d; funn = b }
    }
    if (!funn) return k
    igjen.delete(funn)
    if (k.kjent) return k
    return {
      ...funn,
      navn: k.navngitt || funn.navn === UTEN_NAVN ? k.navn : funn.navn,
      form: funn.form === 'ukjent' ? k.form : funn.form,
      lengde: funn.lengde ?? k.lengde,
      kategori: k.kategori,
      x: k.x, y: k.y, linje: k.linje, spor: k.spor,
    }
  })
  return [...igjen, ...baner, ...utenDoble(kartbruer.filter((b) => !erBanebru(b)), nvdb.filter((b) => !erBanebru(b)))]
}

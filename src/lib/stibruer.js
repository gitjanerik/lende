// Broene kartet selv kjenner (509), lest ut igjen til 3D. Vegdatabanken har nesten
// ingen broer på stier, men OSM har dem.
//
// Kartet lagrer en bro som to rekkverk, og 3D trenger midtlinja mellom dem. Nye
// kart merker det første rekkverket med `data-bro`; på gamle kart avgjør stien under.

import { linjeLengde } from './nvdbBruer.js'
import { parsePathSubpaths } from './pathUtils.js'
import { nestedSvgOffset } from './svgNestedOffset.js'

/** Lagene som avgjør hva slags vei som går over en umerket bro. */
export const STIBRU_KODER = ['501', '502', '503', '504', '505', '506', '507']
const VEIKODER = new Set(['501', '502', '503'])
const MIN_LENGDE_M = 2
const MAKS_LENGDE_M = 600
const NAER_STI_M = 3
const SAMME_RETNING = Math.cos((25 * Math.PI) / 180)

/** Nærmeste punkt på linja: avstand og linjas retning der. */
function naermest(linje, x, y) {
  let best = { d: Infinity, dx: 1, dy: 0 }
  for (let i = 1; i < linje.length; i++) {
    const a = linje[i - 1]
    const dx = linje[i][0] - a[0], dy = linje[i][1] - a[1], l = Math.hypot(dx, dy)
    if (!l) continue
    const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (l * l)))
    const d = Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y)
    if (d < best.d) best = { d, dx: dx / l, dy: dy / l }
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
  if (!kode || VEIKODER.has(kode)) return 'annet'
  return kode === '504' ? 'traktorvei' : 'sti'
}

/**
 * Broene på stier og traktorveier, i arkets meter, nabofliser med.
 * @param {Array<{coordinates, isomCode}>} veier  stier OG veier, for kart uten merking
 */
export function stibruerFraSvgEl(svgEl, veier = []) {
  const medBoks = veier.filter((v) => v.isomCode !== '509').map((v) => {
    const b = [Infinity, Infinity, -Infinity, -Infinity]
    for (const [x, y] of v.coordinates) {
      b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y)
    }
    return { ...v, boks: b }
  })
  const ut = []
  for (const g of svgEl?.querySelectorAll?.('[data-layer="bro"]') ?? []) {
    const { dx, dy } = nestedSvgOffset(g, svgEl)
    const rekkverk = [...g.querySelectorAll('path')].map((el) => ({ el, p: parsePathSubpaths(el.getAttribute('d') ?? '')[0] ?? [] }))
    for (let i = 0; i + 1 < rekkverk.length; i += 2) {
      const { el, p: a } = rekkverk[i]
      const b = rekkverk[i + 1].p
      if (a.length < 2 || a.length !== b.length) continue
      const linje = a.map(([x, y], k) => [(x + b[k][0]) / 2 + dx, (y + b[k][1]) / 2 + dy, null])
      const lengde = linjeLengde(linje)
      if (lengde < MIN_LENGDE_M || lengde > MAKS_LENGDE_M) continue
      const m = midten(linje)
      const slag = el.getAttribute('data-bro') ?? slagAvStien(m, medBoks)
      if (slag === 'annet') continue
      // En bro over flisekanten står i begge flisene.
      if (ut.some((o) => Math.hypot(o.x - m.x, o.y - m.y) < 4 && Math.abs(o.lengde - lengde) < 4)) continue
      const navn = el.getAttribute('data-bro-navn')
      ut.push({
        id: `kart:${Math.round(m.x)},${Math.round(m.y)}`,
        kilde: 'kart',
        navn: navn || (slag === 'sti' ? 'Bro på sti' : 'Bro på traktorvei'),
        navngitt: !!navn,
        form: el.getAttribute('data-bro-form') || 'plate',
        kategori: slag === 'sti' ? 'Stibro' : 'Traktorbro',
        materiale: 'Tre',
        lengde: Math.round(lengde * 10) / 10,
        spenn: null,
        bredde: null,
        byggeaar: null,
        x: m.x,
        y: m.y,
        linje,
      })
    }
  }
  return ut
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

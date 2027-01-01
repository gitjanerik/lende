// Modellene, i byggets egne akser og moh. Tallene er lest av laserdata (DOM) langs
// aksene i registeret. Vinduer, søyler og farger er tegnet etter bygget.

import { byggesett } from './byggesett.js'
import { LANDEMERKER } from './register.js'
import FORMER from './former.json' with { type: 'json' }

const etasjer = (h0, h1, n, andel = 0.6) => {
  const e = (h1 - h0) / n
  return Array.from({ length: n }, (_, i) => [h0 + e * (i + (1 - andel) / 2), h0 + e * (i + (1 + andel) / 2)])
}

function slottet(b) {
  const gul = '#ead9a8', hvit = '#f4efe2', tak = '#75807b', sokkel = '#c9c0ab', glass = '#4a5560'
  const B = 31
  b.kloss(-45, -29, 58, -3, B, 58.4, gul)
  b.kloss(-45.3, -29.3, 58.3, -2.7, B, 36, sokkel)
  b.kloss(-45.5, -29.5, 58.5, -2.5, 57.6, 58.6, hvit)
  b.valmtakU(-45.5, -29.5, 58.5, -2.5, 58.6, 61, tak, { valm: [9, 9] })
  for (const [u0, u1] of [[-45, -28], [42, 58]]) {
    b.kloss(u0, -3, u1, 37, B, 50, gul)
    b.kloss(u0 - 0.4, -3, u1 + 0.4, 37.4, 49.6, 50.5, hvit)
    b.valmtakV(u0 - 0.4, -3, u1 + 0.4, 37.4, 50.5, 51.5, tak, { valm: [0, 5] })
    b.kloss(u0 - 0.2, -3, u1 + 0.2, 37.2, B, 36, sokkel)
  }
  // Midtpartiet: terrasse på buer, seks søyler og gavl mot Karl Johan.
  b.kloss(-5, -3, 18, 0.5, B, 58.6, gul)
  b.valmtakV(-6, -36.5, 19, 0.8, 58.6, 61.2, tak, { gavl: hvit })
  b.kloss(-7, -37, 20, -29, B, 42.3, hvit)
  b.kloss(-5.5, -36.3, 18.5, -29, 54.6, 58.6, hvit)
  for (let i = 0; i < 6; i++) {
    const u = -4.1 + i * 4.24
    b.kloss(u - 1, -36.2, u + 1, -34.2, 42.3, 42.9, hvit)
    b.soyle(u, -35.2, 0.78, 42.9, 53.6, hvit, { kanter: 10, r1: 0.66 })
    b.kloss(u - 0.95, -36.1, u + 0.95, -34.3, 53.6, 54.6, hvit)
  }
  b.vinduer([-7, -37], [20, -37], [[34.6, 40.2]], { antall: 5, bredde: 3.2, farge: '#5b5347' })
  for (let u = -6.6; u < 20; u += 0.9) b.soyle(u, -36.7, 0.12, 42.3, 43.3, hvit, { kanter: 4, ut: b.detalj })
  b.kloss(-7, -36.9, 20, -36.5, 43.3, 43.5, hvit, hvit, b.detalj)
  const rader = [[37.6, 40.6], [43.2, 47.6], [51, 54]]
  const v = { bredde: 1.5, farge: glass, kant: hvit }
  b.vinduer([-45, -29], [-7, -29], rader, { ...v, antall: 10 })
  b.vinduer([20, -29], [58, -29], rader, { ...v, antall: 10 })
  b.vinduer([-5, -29], [18, -29], rader.slice(1), { ...v, antall: 7 })
  b.vinduer([58, -29], [58, -3], rader, { ...v, antall: 7 })
  b.vinduer([-45, -3], [-45, -29], rader, { ...v, antall: 7 })
  b.vinduer([42, -3], [18, -3], rader, { ...v, antall: 6 })
  b.vinduer([-5, -3], [-28, -3], rader, { ...v, antall: 6 })
  const lav = [[37.6, 40.4], [43.6, 46.8]]
  for (const [p, q] of [[[58, -3], [58, 37]], [[42, 37], [42, -3]], [[-28, -3], [-28, 37]], [[-45, 37], [-45, -3]]]) b.vinduer(p, q, lav, { ...v, antall: 10 })
  for (const [p, q] of [[[58, 37], [42, 37]], [[-28, 37], [-45, 37]]]) b.vinduer(p, q, lav, { ...v, antall: 4 })
  b.soyle(6.5, -10, 0.16, 60, 71, '#e9e6dc', { kanter: 5 })
  b.flate([[6.6, -10, 68.2], [10.6, -10, 68.2], [10.6, -10, 70.8], [6.6, -10, 70.8]], '#c8102e')
  b.flate([[6.6, -9.98, 70.8], [10.6, -9.98, 70.8], [10.6, -9.98, 68.2], [6.6, -9.98, 68.2]], '#c8102e')
}

function operaen(b) {
  const marmor = '#f1f0ec', vegg = '#dfe1e1', alu = '#c4cacd', glass = '#7fa0ad', morkt = '#5c6b73'
  const B = -2
  // Marmorplata som stiger fra vannet. Høyden er ett plan, målt i laserdata.
  const plan = (u, v) => 14.1 + 0.083 * (u - 15) - 0.137 * (v - 63)
  const paa = (r) => r.map(([u, v]) => plan(u, v))
  const plate = (r) => b.prisme(r, B, paa(r), marmor)
  plate([[-50, 66], [-16, 66], [13, 66], [-14, 99], [-60, 99], [-60, 66]])
  b.prisme([[-60, -66], [-50, -66], [-50, 66], [-60, 66]], B, [23, 23, 9.2, 9.2], marmor)
  plate([[-16, 66], [9, 20], [41, 20], [41, 35], [13, 66]])
  b.prisme([[9, 20], [-12, 20], [-12, -28], [47, -22], [41, 20]], B, [21.4, 22.3, 21.4, 21.9, 20.4], vegg, marmor)
  b.prisme([[-50, -28], [-12, -28], [-12, 20], [-50, 20]], B, [21.4, 21.4, 22.3, 23.2], vegg, marmor)
  // Foajeen: kilen av glass under det øverste taket.
  b.vegger([[-50, 20], [8, 20], [-17, 66], [-50, 66]], 9, [23.2, 21.4, 24.6, 25.4], glass)
  b.flate([[-51, 19, 23.4], [9, 19, 21.7], [-16, 67.5, 24.9], [-51, 67.5, 25.7]], marmor)
  b.vegger([[-51, 19], [9, 19], [-16, 67.5], [-51, 67.5]], 22.2, [23.4, 21.7, 24.9, 25.7], marmor)
  b.kloss(-40, -1, -9, 23, 20, 36.1, alu, '#d9dcdc')
  b.kloss(-40, -1, -9, 1.5, 36, 38.3, alu)
  b.kloss(6, -20, 30, 1, 20, 26.5, alu, '#d9dcdc')
  // Verkstedene bak, med det åpne gårdsrommet.
  b.prisme([[-60, -95], [-42, -92], [-42, -66], [-60, -66]], B, 20, vegg, alu)
  b.kloss(-50, -66, -42, -28, B, 22.3, vegg, marmor)
  b.prisme([[-42, -92], [-12, -88], [-12, -62], [-42, -62]], B, 24.4, alu, '#cfd3d4')
  b.kloss(-42, -35, -16, -28, B, 23, vegg, alu)
  b.kloss(-16, -62, -12, -28, B, 24.6, alu)
  b.prisme([[-12, -88], [4, -86], [4, -35], [-12, -35]], B, 20, alu)
  b.kloss(-12, -35, 20, -26, B, 21.9, vegg, marmor)
  b.prisme([[4, -76], [50, -80], [50, -24], [20, -35], [4, -35]], B, 16.9, alu, '#cfd3d4')
  b.kloss(-42, -62, -16, -35, B, 2.9, vegg, '#b9bcba')
  b.vinduer([8, 20], [-17, 66], [[12, 22.6]], { antall: 20, bredde: 2.3, farge: '#9dbac4' })
  b.vinduer([-17, 66], [-50, 66], [[11, 23.4]], { antall: 13, bredde: 2.2, farge: '#9dbac4' })
  b.vinduer([-50, 66], [-50, 20], [[15, 23]], { antall: 16, bredde: 2.5, farge: '#9dbac4' })
  const band = { bredde: 2.6, farge: morkt }
  b.vinduer([50, -80], [50, -24], [[4.6, 6.6], [8.6, 10.6], [12.6, 14.6]], { ...band, antall: 15 })
  b.vinduer([4, -76], [50, -80], [[4.6, 6.6], [8.6, 10.6], [12.6, 14.6]], { ...band, antall: 12 })
  b.vinduer([-42, -92], [-12, -88], [[4.6, 6.6], [9, 11], [13.4, 15.4], [18, 20]], { ...band, antall: 8 })
  b.vinduer([-60, -66], [-60, -95], [[4.6, 6.6], [9, 11], [13.4, 15.4]], { ...band, antall: 8 })
}

function munch(b) {
  const alu = '#b6bcbf', lys = '#cfd4d6', tak = '#9aa1a4', glass = '#8ca3ad'
  b.prisme([[-35, -18], [44, -30], [44, 22.5], [4, 22.5], [-35, 17.5]], -1, 16.7, glass, '#c6c9c7')
  b.prisme([[-35.4, -18.4], [44.4, -30.4], [44.4, 22.9], [4, 22.9], [-35.4, 17.9]], 15.2, 16.9, '#d8dad8', '#c6c9c7')
  // Tårnet står rett til 38 moh og lener seg så inn mot byen.
  const [u0, u1, k, t] = [-27.5, 38.5, 38, 60.3]
  const lag = (h) => { const d = h <= k ? 0 : ((h - k) / (t - k)) * 10; return [-30 + d, -4 + d] }
  for (const [h0, h1] of [[-1, k], [k, t]]) {
    const [a0, c0] = lag(h0), [a1, c1] = lag(h1)
    b.flate([[u0, a0, h0], [u1, a0, h0], [u1, a1, h1], [u0, a1, h1]], alu)
    b.flate([[u1, c0, h0], [u0, c0, h0], [u0, c1, h1], [u1, c1, h1]], alu)
    b.flate([[u1, a0, h0], [u1, c0, h0], [u1, c1, h1], [u1, a1, h1]], lys)
    b.flate([[u0, c0, h0], [u0, a0, h0], [u0, a1, h1], [u0, c1, h1]], lys)
  }
  b.flate([[u0, -20, t], [u1, -20, t], [u1, 6, t], [u0, 6, t]], tak)
  // Bølgeplatene i fasaden leses som vannrette bånd.
  for (let h = 19; h < 59; h += 4.1) {
    const [a0, c0] = lag(h), [a1, c1] = lag(h + 1.5)
    const e = 0.15
    b.flate([[u0, a0 - e, h], [u1, a0 - e, h], [u1, a1 - e, h + 1.5], [u0, a1 - e, h + 1.5]], '#87949b', b.detalj)
    b.flate([[u1, c0 + e, h], [u0, c0 + e, h], [u0, c1 + e, h + 1.5], [u1, c1 + e, h + 1.5]], '#87949b', b.detalj)
    b.flate([[u1 + e, a0, h], [u1 + e, c0, h], [u1 + e, c1, h + 1.5], [u1 + e, a1, h + 1.5]], '#98a4aa', b.detalj)
    b.flate([[u0 - e, c0, h], [u0 - e, a0, h], [u0 - e, a1, h + 1.5], [u0 - e, c1, h + 1.5]], '#98a4aa', b.detalj)
  }
  b.vinduer([44, 22.5], [4, 22.5], [[4, 13.5]], { antall: 14, bredde: 2.4, farge: '#5f747e' })
  b.vinduer([44, -30], [44, 22.5], [[4, 13.5]], { antall: 18, bredde: 2.4, farge: '#5f747e' })
}

function plaza(b) {
  const glass = '#8fa6b3', lys = '#a9bcc6', tak = '#7c919d', B = 1
  const lav = [[-21.5, -5.5], [30, -5.5], [30, 0], [-21.5, 0]]
  b.prisme(lav, B, 103.1, glass, tak)
  b.prisme([[-25, 0], [37.5, 0], [37.5, 5], [34, 10], [34, 14.5], [-22, 14.5], [-22, 10], [-25, 5]], B,
    [113.5, 113.5, 109.3, 104, 100.1, 100.1, 104, 109.3], lys, tak)
  const striper = Array.from({ length: 31 }, (_, i) => [6 + i * 3.1, 7.5 + i * 3.1])
  const v = { antall: 1, marg: 0.3, farge: '#64808f' }
  b.vinduer([-21.5, -5.5], [30, -5.5], striper, { ...v, bredde: 50.5 })
  b.vinduer([34, 14.5], [-22, 14.5], striper.slice(0, 30), { ...v, bredde: 55 })
  b.vinduer([37.5, 0], [37.5, 5], striper, { ...v, bredde: 4.2 })
  b.vinduer([-25, 5], [-25, 0], striper, { ...v, bredde: 4.2 })
  b.vinduer([34, 10], [34, 14.5], striper.slice(0, 30), { ...v, bredde: 3.8 })
  b.vinduer([-22, 14.5], [-22, 10], striper.slice(0, 30), { ...v, bredde: 3.8 })
}

function posthuset(b) {
  const plate = '#c9ccc9', lys = '#dcdedb', tak = '#a3a8a6', glass = '#4d5d68', B = 1
  b.kloss(-9.5, -11, 9.5, 25, B, 111.3, lys, tak)
  b.kloss(-13.5, -2, 13.5, 25, B, 107.7, plate, tak)
  b.kloss(-9.5, 25, 9.5, 31, B, 100.1, glass, tak)
  b.kloss(-13.5, 31, 13.5, 58, B, 100.4, plate, tak)
  b.kloss(-6, 46, 5, 54, 100, 102.9, lys, tak)
  const rader = (n) => Array.from({ length: n }, (_, i) => [8 + i * 3.72, 10 + i * 3.72])
  const v = { antall: 1, marg: 0.3, farge: glass }
  b.vinduer([13.5, -2], [13.5, 25], rader(26), { ...v, bredde: 25 })
  b.vinduer([-13.5, 25], [-13.5, -2], rader(26), { ...v, bredde: 25 })
  b.vinduer([13.5, 31], [13.5, 58], rader(24), { ...v, bredde: 25 })
  b.vinduer([-13.5, 58], [-13.5, 31], rader(24), { ...v, bredde: 25 })
  b.vinduer([13.5, 58], [-13.5, 58], rader(24), { ...v, antall: 2, bredde: 11 })
  b.vinduer([-9.5, -11], [9.5, -11], rader(27), { ...v, antall: 2, bredde: 7.5 })
}

function raadhuset(b) {
  const tegl = '#8d4c3b', mork = '#7c4133', stein = '#b9ab98', tak = '#7b7f78', glass = '#3f4649', B = 1
  b.kloss(-37, -31, -33.5, 30.5, B, 11.2, stein)
  b.kloss(-33.5, -31, 14.5, 30.5, B, 31.5, tegl, tak)
  b.valmtakU(-25, -20, 14.5, 16, 33, 34.2, '#8b9a8f')
  b.vegger(b.firkant(-25, -20, 14.5, 16), 31, 33, mork)
  b.kloss(14.5, -15.5, 35, 14.5, B, 38.2, tegl, tak)
  b.kloss(35, -15.5, 49, -12.5, B, 16, tegl, tak)
  b.kloss(35, 9.5, 49, 14.5, B, 17, tegl, tak)
  for (const [v0, v1, topp] of [[-32.5, -15.5, 79], [14.5, 31, 70.4]]) {
    b.kloss(14.5, v0, 48.5, v1, B, 66.4, tegl, tak)
    b.vegger(b.firkant(14.5, v0, 48.5, v1), 66.4, 70.3, mork)
    b.vegger(b.firkant(15.1, v0 + 0.6, 47.9, v1 - 0.6).reverse(), 66.4, 70.3, mork)
    b.flate([[14.5, v0, 70.3], [48.5, v0, 70.3], [48.5, v0 + 0.6, 70.3], [14.5, v0 + 0.6, 70.3]], stein)
    b.flate([[14.5, v1 - 0.6, 70.3], [48.5, v1 - 0.6, 70.3], [48.5, v1, 70.3], [14.5, v1, 70.3]], stein)
    b.flate([[14.5, v0, 70.3], [15.1, v0, 70.3], [15.1, v1, 70.3], [14.5, v1, 70.3]], stein)
    b.flate([[47.9, v0, 70.3], [48.5, v0, 70.3], [48.5, v1, 70.3], [47.9, v1, 70.3]], stein)
    b.kloss(22, v0 + 4.5, 42, v1 - 5, 66.4, 71, mork, tak)
    if (topp > 72) b.kloss(39.5, v0 + 5, 45.5, v0 + 9, 66.4, topp, mork, tak)
    const r = etasjer(12, 63, 14, 0.5), o = { bredde: 1.3, farge: glass }
    b.vinduer([14.5, v0], [48.5, v0], r, { ...o, antall: 11 })
    b.vinduer([48.5, v1], [14.5, v1], r, { ...o, antall: 11 })
    b.vinduer([48.5, v0], [48.5, v1], r, { ...o, antall: 5 })
    b.vinduer([14.5, v1], [14.5, v0], r.slice(5), { ...o, antall: 5 })
  }
  // Tårnuret mot borggården.
  const ur = (u, v, n) => {
    const p = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return [Math.cos(a), Math.sin(a)] })
    b.flate(p.map(([c, s]) => [u + n * 0.25, v + c * 4.1 * n, 58 + s * 4.1]), '#d9c68f')
    b.flate(p.map(([c, s]) => [u + n * 0.4, v + c * 3.2 * n, 58 + s * 3.2]), '#4b3a30')
  }
  ur(48.5, 22.7, 1)
  ur(14.5, -24, -1)
  const o = { bredde: 1.5, farge: glass, kant: stein }
  b.vinduer([-33.5, 30.5], [-33.5, -31], [[14, 20], [23, 27.5]], { ...o, antall: 14, bredde: 2 })
  b.vinduer([-33.5, -31], [14.5, -31], etasjer(6, 30, 6, 0.5), { ...o, antall: 12 })
  b.vinduer([14.5, 30.5], [-33.5, 30.5], etasjer(6, 30, 6, 0.5), { ...o, antall: 12 })
  b.vinduer([35, -12.5], [35, 9.5], etasjer(12, 36, 5, 0.55), { ...o, antall: 6 })
}

/** Formen er utledet av laserdata (takform.js, scripts/bak-landemerker.mjs). Fargene er satt for hånd. */
function fraLaser(b, l) {
  const { tak, vegger } = FORMER[l.id]
  const { vegg, takfarge = '#9a9f9d', glass = '#56646e', etasje = 3.8, vindu = 2.4, spir = [] } = l.laser
  const avstand = (r, u, v) => Math.hypot(...[0, 1].map((k) => {
    const a = r.map((p) => p[k]), q = k ? v : u
    return Math.max(0, Math.min(...a) - q, q - Math.max(...a))
  }))
  const farge = (u, v) => (Array.isArray(vegg)
    ? vegg[l.fot.map((r, i) => [avstand(r, u, v), i]).sort((a, b) => a[0] - b[0])[0][1]] : vegg)
  for (const [u, v, r, h0, h1] of spir) {
    b.kloss(u - r, v - r, u + r, v + r, h0 - 10, h0, farge(u, v))
    b.soyle(u, v, r * 1.25, h0, h1, takfarge, { r1: 0.1 })
  }
  for (let i = 0; i < tak.length; i += 9) {
    b.flate([0, 3, 6].map((k) => [tak[i + k] / 10, tak[i + k + 1] / 10, tak[i + k + 2] / 10]), takfarge)
  }
  for (let i = 0; i < vegger.length; i += 8) {
    const [u0, v0, u1, v1, b0, b1, t0, t1] = vegger.slice(i, i + 8).map((q) => (q === null ? null : q / 10))
    const bunn = [b0 ?? l.bakke - 4, b1 ?? l.bakke - 4]
    b.flate([[u0, v0, bunn[0]], [u1, v1, bunn[1]], [u1, v1, t1], [u0, v0, t0]], farge((u0 + u1) / 2, (v0 + v1) / 2))
    const L = Math.hypot(u1 - u0, v1 - v0), fra = Math.max(...bunn, l.bakke) + 1.2, til = Math.min(t0, t1) - 0.8
    const n = Math.floor((til - fra) / etasje)
    if (!vindu || L < 6 || n < 1) continue
    const rader = Array.from({ length: n }, (_, k) => [fra + k * etasje, fra + k * etasje + etasje * 0.55])
    b.vinduer([u0, v0], [u1, v1], rader, { antall: 1, bredde: L - 1.6, farge: glass })
  }
}

function holmenkollen(b) {
  const staal = '#c3c8ca', lys = '#e2e5e5', glass = '#7f95a0', bane = '#f3f5f4', under = '#8e9699'
  // Tilløpet: [u, overkant, underkant]. Underkanten står i lufta fra hodet og ned til fjellet.
  const snitt = [[-21, 421, 406], [-12, 415.5, 402], [0, 408, 395.5], [12, 399.5, 388], [24, 390, 379], [36, 382.5, 371], [48, 377, 364], [60, 375.5, 364]]
  for (let i = 1; i < snitt.length; i++) {
    const [u0, t0, n0] = snitt[i - 1], [u1, t1, n1] = snitt[i]
    for (const v of [-6, 5]) {
      b.flate([[u0, v, n0], [u1, v, n1], [u1, v, t1 + 2.5], [u0, v, t0 + 2.5]], staal)
      b.flate([[u1, v + 1, n1], [u0, v + 1, n0], [u0, v + 1, t0 + 2.5], [u1, v + 1, t1 + 2.5]], staal)
      b.flate([[u0, v, t0 + 2.5], [u1, v, t1 + 2.5], [u1, v + 1, t1 + 2.5], [u0, v + 1, t0 + 2.5]], lys)
    }
    b.flate([[u0, -5, t0], [u1, -5, t1], [u1, 5, t1], [u0, 5, t0]], bane)
    b.flate([[u0, 5, n0], [u1, 5, n1], [u1, -5, n1], [u0, -5, n0]], under)
  }
  b.flate([[60, -6, 364], [60, 6, 364], [60, 6, 375.5], [60, -6, 375.5]], staal)
  // Hodet på toppen, med utsiktsplata.
  b.vegger([[-37, -6.5], [-20, -6.5], [-20, 6.5], [-37, 6.5]], 408, 423.4, staal)
  b.flate([[-37, -6.5, 423.4], [-20, -6.5, 423.4], [-20, 6.5, 423.4], [-37, 6.5, 423.4]], lys)
  b.flate([[-37, 6.5, 408], [-20, 6.5, 408], [-20, -6.5, 408], [-37, -6.5, 408]], under)
  const rad = { antall: 1, farge: glass, marg: 0.6 }
  b.vinduer([-37, -6.5], [-20, -6.5], [[418, 421.5]], { ...rad, bredde: 15 })
  b.vinduer([-20, 6.5], [-37, 6.5], [[418, 421.5]], { ...rad, bredde: 15 })
  b.vinduer([-37, 6.5], [-37, -6.5], [[411, 421.5]], { ...rad, bredde: 11 })
  // Vindskjermene som åpner seg på hver side av unnarennet.
  for (const side of [[[36, -6], [54, -10.5], [66, -14], [78, -19], [96, -26]], [[36, 6], [54, 11], [66, 16], [78, 20], [96, 28]]]) {
    const topp = [382.5, 384, 386, 388, 386]
    for (let i = 1; i < side.length; i++) {
      const [p, q] = [side[i - 1], side[i]]
      const f = [[...p, 360], [...q, 360], [...q, topp[i]], [...p, topp[i - 1]]]
      b.flate(f, lys)
      b.flate([...f].reverse(), lys)
    }
  }
}

function ishavskatedralen(b) {
  const betong = '#eef0ee', kant = '#cfd4d3', glass = '#4f6a78', B = 22
  const halv = (h) => (h - 25) / 2.4
  // Elleve betongskiver som faller mot midten og stiger igjen, med en glasstripe i hvert sprang.
  const topp = [57, 55.5, 52.5, 49.5, 47.5, 45, 43, 43.5, 44.5, 46, 47.5]
  const u = (i) => -25 + i * 4.55
  topp.forEach((h, i) => {
    const a = u(i), c = u(i + 1), w = halv(h)
    b.flate([[a, -w, B], [c, -w, B], [c, -0.8, h], [a, -0.8, h]], betong)
    b.flate([[c, w, B], [a, w, B], [a, -0.8, h], [c, -0.8, h]], betong)
    for (const [x, o] of [[a, 1], [c, -1]]) {
      const ramme = [[x, w, B], [x, -w, B], [x, -0.8, h]]
      b.flate(o === 1 ? ramme : [...ramme].reverse(), i === 0 || i === 10 ? glass : kant)
    }
  })
  // Korset og sprossene på fasaden mot sundet.
  const x = -25.25
  const stolpe = (v0, v1, h0, h1) => b.flate([[x, v1, h0], [x, v0, h0], [x, v0, h1], [x, v1, h1]], betong)
  stolpe(-1.3, -0.3, 27, 54.5)
  stolpe(-4.6, 3, 43, 44)
  for (const h of [30, 35]) stolpe(-halv(56.5 - (h - 25)) + 0.6, halv(56.5 - (h - 25)) - 0.6, h, h + 0.35)
}

function vikingskipet(b) {
  const tre = '#a98a63', glass = '#5d6f78', bord = ['#b9bdbb', '#cbcfcc', '#bcc0be', '#cdd1ce', '#c0c4c2']
  // [u, mønet, gesimsen, halv bredde], lest på tvers av taket.
  const spant = [[-127, 130, 129, 0.5], [-120, 136, 130.5, 9], [-110, 141, 132, 16], [-100, 144, 133, 23], [-80, 151, 135.5, 35.5], [-60, 155, 137, 44.5], [-40, 156.5, 138, 50], [-20, 158, 138.5, 52.5], [0, 158.3, 138.5, 53], [20, 157.3, 138.3, 51.5], [40, 156, 137.5, 48], [60, 153.3, 136.5, 42.5], [80, 148.3, 135, 33.5], [100, 141.3, 132, 20], [110, 136.5, 130.5, 11.5], [120, 132, 129, 4], [126, 129.5, 128.5, 0.5]]
  const andel = [0, 0.05, 0.28, 0.5, 0.72, 1], fall = [1, 0.87, 0.74, 0.55, 0.32, 0]
  for (let i = 1; i < spant.length; i++) {
    for (const side of [-1, 1]) {
      const p = ([u, m, g, w], k, ned = 0) => [u, side * andel[k] * w, g + (m - g) * fall[k] - ned * Math.min(1, w / 20)]
      const legg = (a, c, d, e, f) => b.flate(side < 0 ? [a, c, d, e] : [e, d, c, a], f)
      const [s, t] = [spant[i - 1], spant[i]]
      for (let k = 1; k < andel.length; k++) {
        // Hvert bord ligger over det neste, som huden på en klinkbygd båt.
        legg(p(s, k), p(t, k), p(t, k - 1, k > 1 ? 1.1 : 0), p(s, k - 1, k > 1 ? 1.1 : 0), bord[k - 1])
        if (k > 1) legg(p(s, k - 1, 1.1), p(t, k - 1, 1.1), p(t, k - 1), p(s, k - 1), tre)
      }
      const vegg = ([u, , , w], h) => [u, side * Math.max(0.3, w - 1.5), h]
      legg(vegg(s, 124), vegg(t, 124), vegg(t, t[2]), vegg(s, s[2]), glass)
      legg([s[0], side * s[3], s[2]], vegg(s, s[2] - 0.3), vegg(t, t[2] - 0.3), [t[0], side * t[3], t[2]], tre)
    }
  }
}

function hamardomen(b) {
  const glass = '#a9c6cf', lys = '#bcd5dc', staal = '#e6ecec', B = 135
  // Høyt glasstelt over ruinene, med to lave fløyer og et hakk imellom.
  const skip = [[6.8, B], [5.2, 149], [0.5, 153], [-5, 150.5], [-7, 148.5], [-7, B]]
  const flater = (profil, u0, u1, f) => {
    for (let i = 1; i < profil.length; i++) {
      const [v0, h0] = profil[i - 1], [v1, h1] = profil[i]
      b.flate([[u1, v0, h0], [u1, v1, h1], [u0, v1, h1], [u0, v0, h0]], f)
      const n = Math.round((u1 - u0) / 3.5)
      for (let k = 0; k <= n; k++) {
        const u = u0 + ((u1 - u0) * k) / n
        b.flate([[u + 0.15, v0, h0 + 0.12], [u + 0.15, v1, h1 + 0.12], [u - 0.15, v1, h1 + 0.12], [u - 0.15, v0, h0 + 0.12]], staal, b.detalj)
      }
    }
    b.flate(profil.map(([v, h]) => [u1, v, h]), lys)
    b.flate(profil.map(([v, h]) => [u0, v, h]).reverse(), lys)
  }
  flater(skip, -31, 31, glass)
  flater([[-7, 148.5], [-25, 138.5], [-25.5, B], [-7, B]], -31, -2, glass)
  flater([[-7, 148.5], [-20, 138.8], [-20.5, B], [-7, B]], 9, 31, glass)
}

function garmo(b) {
  const vegg = '#5b4030', tak = '#453229', moene = '#6d4f3c', B = 249.5
  b.kloss(-8.5, -3, 5.5, 3.6, B, 254.8, vegg)
  b.valmtakU(-9, -3.7, 6, 4.3, 254.3, 260.3, tak, { gavl: vegg })
  b.kloss(5.5, -2.2, 10, 2.8, B, 254.2, vegg)
  b.valmtakU(5.5, -2.8, 10.5, 3.4, 253.8, 258.3, tak, { gavl: vegg })
  b.kloss(-1.8, -6, 2.4, 7, B, 254.6, vegg)
  b.valmtakV(-2.4, -6.5, 3, 7.5, 254.2, 258.4, tak, { gavl: vegg })
  b.kloss(-1.1, -0.9, 1.3, 1.5, 258, 262.3, vegg)
  b.soyle(0.1, 0.3, 1.9, 262.2, 266.5, tak, { kanter: 4, r1: 0.05 })
  b.kloss(-9, 0.15, 6, 0.45, 260.1, 260.5, moene)
}

function mjostaarnet(b) {
  const tre = '#a9835c', lys = '#c39d74', glass = '#55636b', B = 125, T = 201.5
  b.kloss(-5, 7, 20, 9, B, 133, tre)
  b.kloss(-19, -9, 19, 7.5, B, T, tre, '#8d9193')
  const rader = etasjer(133, T, 17, 0.5), v = { farge: glass, bredde: 1.5 }
  b.vinduer([-19, -9], [19, -9], rader, { ...v, antall: 12 })
  b.vinduer([19, 7.5], [-19, 7.5], rader, { ...v, antall: 12 })
  b.vinduer([19, -9], [19, 7.5], rader, { ...v, antall: 4 })
  b.vinduer([-19, 7.5], [-19, -9], rader, { ...v, antall: 4 })
  // Balkongene mot sørvest og treverket som stikker opp over taket.
  for (let i = 1; i < 17; i++) b.kloss(-18, -11, 18, -9, 133 + i * 4.03, 133.4 + i * 4.03, lys)
  for (let u = -19; u <= 19; u += 7.6) for (const w of [-9, 6.7]) b.kloss(u - 0.4, w, u + 0.4, w + 0.8, T, 212, lys)
  for (const w of [-9, 6.7]) b.kloss(-19.4, w, 19.4, w + 0.8, 211.4, 212.6, lys)
  for (let u = -19; u <= 19; u += 3.8) b.kloss(u - 0.25, -9, u + 0.25, 7.5, 211.8, 212.5, lys)
}

function heddal(b) {
  const vegg = '#6a4630', tak = '#4a3628', B = 20
  // Svalgang, sideskip, midtskip og tre takryttere, trinn for trinn innover.
  const trinn = (u0, v0, u1, v1, h0, h1, m) => { b.kloss(u0, v0, u1, v1, B, h0, vegg); b.valmtakU(u0 - 0.5, v0 - 0.5, u1 + 0.5, v1 + 0.5, h0 - 0.2, h1, tak, m) }
  trinn(-9, -7, 5, 6.5, 25, 31, { valm: [3, 3] })
  trinn(-6.5, -4.6, 4, 4.6, 30.5, 35, { valm: [1, 1] })
  trinn(-5, -3, 3.4, 3, 34.5, 39.5, { gavl: vegg })
  b.valmtakV(-2.4, -8.6, 1.4, 8, 26.5, 31, tak, { gavl: vegg })
  trinn(4, -4.4, 14, 3.8, 24.5, 27.5, { valm: [0, 3] })
  trinn(4, -2.4, 11.5, 2, 29, 33.5, { gavl: vegg })
  const rytter = (u, r, h0, h1, h2) => { b.kloss(u - r, -r, u + r, r, h0, h1, vegg); b.soyle(u, 0, r * 1.6, h1 - 0.1, h2, tak, { kanter: 4, r1: 0.05 }) }
  rytter(-0.8, 1.9, 37, 41.5, 44)
  rytter(-0.8, 1.1, 42, 44.5, 48.3)
  rytter(8, 0.9, 32, 35, 38.5)
  b.soyle(13, 0, 1.6, 25, 29, vegg)
  b.soyle(13, 0, 2, 28.8, 32.5, tak, { r1: 0.05 })
}

function lindesnes(b) {
  const hvit = '#f2f1ec', roed = '#b3322a', tak = '#4b4f52'
  b.kloss(-4.2, -10.2, 5.2, -3.6, 34, 42.6, hvit)
  b.valmtakU(-4.6, -10.6, 5.6, -3.2, 42.4, 45, tak, { gavl: hvit })
  b.soyle(0, 0.5, 2.9, 34, 48.5, hvit, { kanter: 16, r1: 2.3 })
  b.soyle(0, 0.5, 3.1, 48.3, 49, roed, { kanter: 16 })
  b.flate(Array.from({ length: 16 }, (_, i) => [3.1 * Math.cos(i * Math.PI / 8), 0.5 + 3.1 * Math.sin(i * Math.PI / 8), 49]), roed)
  b.soyle(0, 0.5, 2, 49, 52, '#8fb0bb', { kanter: 16 })
  b.soyle(0, 0.5, 2.3, 51.9, 54.2, roed, { kanter: 16, r1: 0.1 })
}

function nordlyskatedralen(b) {
  const titan = '#bdb39c', lys = '#cfc6b0', skygge = '#a79d87', B = 48, S = [5, -1]
  // Ytterveggen stiger i en spiral rundt kirkerommet og ender i tårnet.
  const ytre = LANDEMERKER.find((l) => l.id === 'nordlyskatedralen').fot[0]
  const hoyde = (p, h0, h1, start) => {
    const v = (Math.atan2(p[1] - S[1], p[0] - S[0]) * 180) / Math.PI
    return h0 + ((h1 - h0) * (((start - v) % 360) + 360) % 360) / 360
  }
  const ring = (r, h0, h1, start, f) => {
    const t = r.map((p) => hoyde(p, h0, h1, start))
    b.vegger(r, B, t, f)
    r.forEach((p, i) => { const j = (i + 1) % r.length; b.flate([[...p, t[i]], [...r[j], t[j]], [...S, (t[i] + t[j]) / 2]], skygge) })
  }
  ring(ytre, 55, 62.5, -125, titan)
  ring([[-9, -16], [-1.5, -16], [10.5, -8.5], [10.5, -2], [8, 3], [4, 5], [-2, 7.5], [-5, 6], [-7, 1], [-9, -6]], 65, 69.5, -115, lys)
  b.soyle(...S, 4.2, 66, 84, titan, { kanter: 14, r1: 2.6 })
  b.soyle(...S, 2.6, 84, 97.3, lys, { kanter: 14, r1: 0.1 })
}

function hammerfestkirke(b) {
  const betong = '#dfddd5', tak = '#77807f', glass = '#5c7c8c', B = 14
  const telt = (u0, u1, halv, topp, f) => {
    b.flate([[u0, 2 - halv, B], [u1, 2 - halv, B], [u1, 2, topp], [u0, 2, topp]], f)
    b.flate([[u1, 2 + halv, B], [u0, 2 + halv, B], [u0, 2, topp], [u1, 2, topp]], f)
    b.flate([[u1, 2 - halv, B], [u1, 2 + halv, B], [u1, 2, topp]], betong)
    b.flate([[u0, 2 + halv, B], [u0, 2 - halv, B], [u0, 2, topp]], betong)
  }
  telt(-23, 14, 8.8, 32.5, tak)
  b.flate([[-23.1, 7, 18], [-23.1, -3, 18], [-23.1, 2, 29.5]], glass)
  telt(13, 20, 6, 48, betong)
  b.flate([[20.1, -0.5, 19], [20.1, 4.5, 19], [20.1, 2, 31]], glass)
}

function svolvaerkirke(b) {
  const hvit = '#eceae2', tak = '#5a6164', glass = '#55636b', B = 9
  b.kloss(-7.5, -5.8, 15, 7.8, B, 22, hvit)
  b.valmtakU(-7.5, -6.3, 15.5, 8.3, 21.8, 30, tak, { gavl: hvit })
  b.kloss(-16.5, -2.3, -7.3, 6.5, B, 38, hvit)
  b.valmtakU(-16.9, -2.7, -6.9, 6.9, 37.8, 45, tak, { valm: [4.8, 4.8] })
  const v = { farge: glass, bredde: 1.2 }
  b.vinduer([-7, -5.8], [15, -5.8], [[15, 20]], { ...v, antall: 6 })
  b.vinduer([15, 7.8], [-7, 7.8], [[15, 20]], { ...v, antall: 6 })
  for (const [p, q] of [[[-16.5, -2.3], [-7.3, -2.3]], [[-7.3, 6.5], [-16.5, 6.5]], [[-16.5, 6.5], [-16.5, -2.3]]]) b.vinduer(p, q, [[31, 35]], { ...v, antall: 3 })
}

function vardohus(b) {
  const stein = '#8f8d80', gress = '#9db07a', hvit = '#eeebe0', gul = '#d9b65c', tak = '#8b5140'
  // Stjernen: en voll med steinkledd utside, åpen gårdsplass i midten.
  const ytre = LANDEMERKER.find((l) => l.id === 'vardohus').fot[0]
  const indre = ytre.map(([u, v]) => { const k = 26 / Math.hypot(u, v); return [u * k, v * k] })
  b.vegger(ytre, 5, 13.6, stein)
  ytre.forEach((p, i) => {
    const j = (i + 1) % ytre.length
    for (const t of [[p, ytre[j], indre[j]], [p, indre[j], indre[i]]]) b.flate(t.map((q) => [...q, 13.6]), gress)
    b.flate([[...indre[j], 7], [...indre[i], 7], [...indre[i], 13.6], [...indre[j], 13.6]], stein)
  })
  const hus = (u0, v0, u1, v1, h, langsV, f) => {
    b.kloss(u0, v0, u1, v1, 7, h - 2.6, f)
    b[langsV ? 'valmtakV' : 'valmtakU'](u0 - 0.5, v0 - 0.5, u1 + 0.5, v1 + 0.5, h - 2.8, h, tak, { gavl: f })
  }
  hus(-12.5, 18, 12.5, 27, 16.5, false, gul)
  hus(16.5, -16, 23.5, 27, 15.5, true, hvit)
  hus(-21, -1, -15, 10, 14.5, true, hvit)
  hus(-8, -12.5, 8.5, -4.5, 16, false, gul)
  hus(-22, -17, -10, -9.5, 13.9, false, hvit)
}

const MODELLER = { mjostaarnet, heddal, lindesnes, nordlyskatedralen, hammerfestkirke, svolvaerkirke, vardohus, ishavskatedralen, vikingskipet, hamardomen, garmo, slottet, operaen, munch, plaza, posthuset, raadhuset, holmenkollen }

/** @returns {{form: {pos, nor, col}, detalj: {pos, nor, col}}} i [u, v, moh]. Ren. */
export function byggModell(id) {
  const b = byggesett()
  const l = LANDEMERKER.find((q) => q.id === id)
  if (l.laser) fraLaser(b, l)
  else MODELLER[id](b)
  return { form: b.form, detalj: b.detalj }
}

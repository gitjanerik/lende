// Broene som egne former over terrenget. Linja, lengden og typen er fra NVDB;
// tårn, buer, pilarer og fagverk er anslått av spennet (se bruAnslag).

import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshBasicMaterial } from 'three'
import { sampleElevation } from '../demSampling.js'
import { erBanebru, linjeLengde, sporbredde, tynnLinje } from '../nvdbBruer.js'
import { festLys } from './kartmodell.js'
import { husAlfa } from './modellSkygge.js'

export const MAKS_BRUER = 1500
const PER_BUNT = 40
const klem = (v, min, maks) => Math.min(maks, Math.max(min, v))

const farge = (h) => new Color(h)
const MATERIALE = {
  Betong: farge('#c8c4ba'), Spennbetong: farge('#c8c4ba'), Stål: farge('#6f8794'), Aluminium: farge('#aeb8bd'),
  Tre: farge('#96633a'), Stein: farge('#958d82'),
}
const UKJENT = farge('#b8b5ad')
const ASFALT = farge('#6a6c70')
const TREDEKKE = farge('#b98a58')
const STEINKANT = farge('#a8a096')
const PUKK = farge('#7d766c')
const SKINNE = farge('#4b4744')
const KABEL = farge('#e3e6e6')

const BREDDE = { Stibro: 1.6, Traktorbro: 3.2, 'G/S-bru': 3.5, Jernbanebru: 6 }

const LANG_FORM = new Set(['heng', 'skraastag', 'bue', 'fagverk', 'flyte'])
/** Synlig på avstand, som landemerke. Resten kommer når man er tett på, som husene. Ren. */
export const erStorBru = (b) => !!b.kjent || (b.lengde ?? 0) >= 100
  || (LANG_FORM.has(b.form) && Math.max(b.spenn ?? 0, (b.lengde ?? 0) * 0.6) >= 40)

const MAKS_STIGNING = 0.12
/**
 * Kilden har hopp i høyden (Askøybrua: 10 m over 39 m). Er en stigning umulig for
 * en vei, byttes høydene mot én jevn bue mellom endene. `p`: [x, y, z, s]. Ren.
 */
export function glattHoyder(p) {
  const k = p.filter((q) => q[2] != null)
  const hopp = k.some((q, i) => i && Math.abs(q[2] - k[i - 1][2]) > MAKS_STIGNING * (q[3] - k[i - 1][3]) + 0.5)
  if (!hopp || k.length < 3) return p
  const a = k[0], b = k.at(-1), L = b[3] - a[3]
  const rett = (t) => a[2] + (b[2] - a[2]) * t
  const c = k.map((q) => [(q[3] - a[3]) / L, q[2]]).filter(([t]) => t > 0.1 && t < 0.9)
    .map(([t, z]) => (z - rett(t)) / (4 * t * (1 - t))).sort((x, y) => x - y)
  const pil = c.length ? c[c.length >> 1] : 0
  return p.map((q) => {
    const t = (q[3] - a[3]) / L
    return [q[0], q[1], rett(t) + pil * 4 * Math.max(0, t * (1 - t)), q[3]]
  })
}

/** Hvelvene langs broen: midten `c`, radien `r` og stykket fra–til hvert av dem bærer. Ren. */
export function hvelvdeling(L, S, hvelv) {
  if (!hvelv) {
    const n = klem(Math.round(L / S), 1, 20), b = L / n
    return Array.from({ length: n }, (_, k) => ({ fra: k * b, til: (k + 1) * b, c: (k + 0.5) * b, r: Math.min(S, b * 0.86) / 2 }))
  }
  const sum = hvelv.reduce((a, v) => a + v, 0)
  const skala = Math.min(1, (L * 0.92) / sum)
  const mur = (L - sum * skala) / (hvelv.length + 1)
  let s = mur
  return hvelv.map((v, i) => {
    const r = (v * skala) / 2, c = s + r
    s += 2 * r + mur
    return { fra: i ? c - r - mur / 2 : 0, til: i < hvelv.length - 1 ? c + r + mur / 2 : L, c, r }
  })
}

/** Brobanens høyde langs linja: kildens egen, ellers rett mellom endene. Aldri under terrenget. Ren. */
export function broprofil(linje, bakke) {
  const L = linjeLengde(linje)
  const steg = klem(L / 24, 3, 30)
  let p = []
  let s = 0
  linje.forEach((b, i) => {
    if (i) {
      const a = linje[i - 1]
      const l = Math.hypot(b[0] - a[0], b[1] - a[1])
      const n = Math.max(1, Math.ceil(l / steg))
      for (let k = 1; k < n; k++) {
        const t = k / n
        p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t,
          a[2] != null && b[2] != null ? a[2] + (b[2] - a[2]) * t : null, s + l * t])
      }
      s += l
    }
    p.push([b[0], b[1], b[2], s])
  })
  p = glattHoyder(p)
  const g = p.map(([x, y]) => bakke(x, y))
  const forste = g.find(Number.isFinite), siste = g.findLast(Number.isFinite)
  if (forste === undefined) return null
  const g0 = Number.isFinite(g[0]) ? g[0] : forste, g1 = Number.isFinite(g.at(-1)) ? g.at(-1) : siste
  const kjent = p.filter((q) => q[2] != null)
  const z = p.map((q) => {
    if (q[2] != null) return q[2]
    const foer = kjent.findLast((k) => k[3] <= q[3]), etter = kjent.find((k) => k[3] >= q[3])
    if (foer && etter) return foer[2] + ((etter[2] - foer[2]) * (q[3] - foer[3])) / (etter[3] - foer[3] || 1)
    return foer?.[2] ?? etter?.[2] ?? g0 + 0.5 + ((g1 - g0) * q[3]) / (L || 1)
  })
  // Terrengnettet i 3D er grovere enn målingen, så endene løftes opp til det som tegnes.
  const d0 = Math.max(0, g0 + 0.3 - z[0]), d1 = Math.max(0, g1 + 0.3 - z.at(-1))
  return p.map((q, i) => [q[0], q[1],
    Math.max(z[i] + d0 + ((d1 - d0) * q[3]) / (L || 1), Number.isFinite(g[i]) ? g[i] + 0.4 : -Infinity)])
}

/**
 * Én bro som trekanter: posisjon i verdensrommet, normal og farge med høyden over
 * bakken i alfa, som husene. Ren.
 */
export function bruGeometri(bru, bakke, coords) {
  const ut = { pos: [], nor: [], col: [] }
  if (!bru.linje || bru.linje.length < 2) return ut
  const profil = broprofil(bru.linje, bakke)
  if (!profil) return ut
  const P = tynnLinje(profil, 0.3)
  const sum = [0]
  for (let i = 1; i < P.length; i++) sum.push(sum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
  const L = sum.at(-1)
  if (!(L > 1)) return ut

  const lavest = Math.min(...profil.map(([x, y]) => bakke(x, y)).filter(Number.isFinite))
  const grunn = (x, y) => { const e = bakke(x, y); return Number.isFinite(e) ? e : lavest }
  const punkt = ([x, y, h], n, c) => {
    ut.pos.push(...coords.toWorld(x, y, h))
    ut.nor.push(n[0], n[2], n[1], 0)
    ut.col.push(c.r, c.g, c.b, husAlfa(h - grunn(x, y)))
  }
  const firkant = (a, b, c, d, n, f) => { for (const q of [a, b, c, a, c, d]) punkt(q, n, f) }

  /** Stedet `s` meter ut på broen: punkt, retning og høyre side. Går rett videre utenfor endene. */
  const ved = (s) => {
    let i = 1
    while (i < P.length - 1 && sum[i] < s) i++
    const a = P[i - 1], b = P[i], l = sum[i] - sum[i - 1] || 1
    const t = (s - sum[i - 1]) / l
    let dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l
    // I et knekkpunkt halveres vinkelen, ellers glipper brobanen på yttersiden.
    const k = s - sum[i - 1] < 1e-3 ? i - 1 : sum[i] - s < 1e-3 ? i : 0
    if (k > 0 && k < P.length - 1) {
      const nx = P[k + 1][0] - P[k - 1][0], ny = P[k + 1][1] - P[k - 1][1], nl = Math.hypot(nx, ny) || 1
      dx = nx / nl
      dy = ny / nl
      return { x: P[k][0], y: P[k][1], z: P[k][2], dx, dy }
    }
    return { x: a[0] + dx * l * t, y: a[1] + dy * l * t, z: a[2] + (b[2] - a[2]) * klem(t, 0, 1), dx, dy }
  }
  const til = (s, v, h) => { const q = ved(s); return [q.x - q.dy * v, q.y + q.dx * v, h] }

  /** Et langt legeme langs broen. `snitt`: [s, under, over] i moh. */
  const baand = (snitt, v0, v1, f, topp = f, tak = true) => {
    for (let i = 1; i < snitt.length; i++) {
      const [s0, u0, o0] = snitt[i - 1], [s1, u1, o1] = snitt[i]
      const q = ved((s0 + s1) / 2)
      const n = [-q.dy, q.dx, 0], m = [q.dy, -q.dx, 0]
      const [a, b] = [(v, h) => til(s0 + 1e-4, v, h), (v, h) => til(s1 - 1e-4, v, h)]
      firkant(a(v1, u0), b(v1, u1), b(v1, o1), a(v1, o0), n, f)
      firkant(a(v0, u0), b(v0, u1), b(v0, o1), a(v0, o0), m, f)
      firkant(a(v0, u0), b(v0, u1), b(v1, u1), a(v1, u0), [0, 0, -1], f)
      if (tak) firkant(a(v0, o0), b(v0, o1), b(v1, o1), a(v1, o0), [0, 0, 1], topp)
    }
  }
  /** En stav mellom to punkter, `t` meter tykk. */
  const stav = (a, b, t, f, t2 = t) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const l = Math.hypot(...d)
    if (!(l > 0.05)) return
    const [dx, dy, dz] = d.map((v) => v / l)
    const flat = Math.hypot(dx, dy)
    const q = ved(L / 2)
    const u = flat > 0.02 ? [-dy / flat, dx / flat, 0] : [-q.dy, q.dx, 0]
    const v = [u[1] * dz, -u[0] * dz, u[0] * dy - u[1] * dx]
    const h = (p, i, j) => p.map((w, k) => w + (u[k] * i * t2 + v[k] * j * t) / 2)
    for (const [i, j, k, m, n] of [[1, 1, 1, -1, u], [-1, 1, -1, -1, u.map((w) => -w)],
      [1, 1, -1, 1, v], [1, -1, -1, -1, v.map((w) => -w)]]) {
      firkant(h(a, i, j), h(a, k, m), h(b, k, m), h(b, i, j), n, f)
    }
  }
  const soyle = (s, v, fra, tilH, t, f, t2) => stav(til(s, v, fra), til(s, v, tilH), t, f, t2)

  const tre = bru.materiale === 'Tre'
  const mat = MATERIALE[bru.materiale] ?? (bru.form === 'hvelv' ? MATERIALE.Stein : UKJENT)
  const gange = bru.kategori === 'G/S-bru' || bru.kategori === 'Stibro'
  const w = klem((erBanebru(bru) ? Math.max(bru.bredde ?? 0, sporbredde(bru) ?? 0) || null : bru.bredde) ?? BREDDE[bru.kategori] ?? 8, 1.2, 45)
  const h = w / 2
  const form = bru.form
  const S = klem(bru.spenn ?? (LANG_FORM.has(form) ? L * (L > 120 ? 0.5 : 0.8) : Math.min(L, 22)), 2, L)
  const midt = L / 2
  const tykk = ['heng', 'skraastag', 'bue', 'fagverk', 'sprengverk', 'flyte'].includes(form)
    ? klem(S / 120, 0.5, 3.5)
    : form === 'kasse' ? klem(S / 18, 1, 5) : form === 'plate' ? klem(S / 22, 0.4, 1.4) : klem(S / 18, 0.5, 2.6)
  const bane = erBanebru(bru)
  const dekke = bane ? PUKK : tre || (gange && form === 'heng') ? TREDEKKE : ASFALT
  const sz = P.map((p, i) => [sum[i], p[2]])
  const bakkeVed = (s) => { const q = ved(s); return grunn(q.x, q.y) }

  if (bane) {
    for (const v of bru.spor ?? [0]) {
      for (const r of [-0.75, 0.75]) baand(sz.map(([s, z]) => [s, z, z + 0.25]), v + r - 0.15, v + r + 0.15, SKINNE)
    }
  }

  if (form === 'hvelv') {
    const snitt = []
    for (const { fra, til: slutt, c, r } of hvelvdeling(L, S, bru.hvelv)) {
      const krone = ved(c).z - klem(r * 0.16, 0.5, 1.2)
      const fot = Math.max(Math.min(bakkeVed(c - r), bakkeVed(c), bakkeVed(c + r)) - 1, krone - r * 1.05)
      const ned = (s) => Math.min(fot, bakkeVed(s)) - 2
      snitt.push([fra, ned(fra), ved(fra).z], [c - r - 0.01, ned(c - r), ved(c - r).z])
      for (let i = 0; i <= 12; i++) {
        const s = c - r * Math.cos((Math.PI * i) / 12)
        snitt.push([s, fot + (krone - fot) * Math.sin((Math.PI * i) / 12), ved(s).z])
      }
      snitt.push([c + r + 0.01, ned(c + r), ved(c + r).z], [slutt, ned(slutt), ved(slutt).z])
    }
    baand(snitt, -h, h, mat, dekke)
    for (const v of [-1, 1]) baand(sz.map(([s, z]) => [s, z, z + 0.9]), v > 0 ? h - 0.4 : -h, v > 0 ? h : -h + 0.4, STEINKANT)
    return ut
  }

  baand(sz.map(([s, z]) => [s, z - tykk, z]), -h, h, mat, dekke)
  if (tre || gange) {
    const t = 0.16
    const n = Math.max(1, Math.round(L / 3))
    for (const v of [-h + t, h - t]) {
      for (let i = 0; i <= n && n < 120; i++) { const q = ved((i / n) * L); soyle((i / n) * L, v, q.z, q.z + 1.2, t, mat) }
      baand(sz.map(([s, z]) => [s, z + 1.05, z + 1.25]), v - t / 2, v + t / 2, mat)
    }
  } else {
    for (const v of [-1, 1]) baand(sz.map(([s, z]) => [s, z, z + 0.8]), v > 0 ? h - 0.3 : -h, v > 0 ? h : -h + 0.3, mat)
  }
  for (const s of [0, L]) {
    const z = ved(s).z - tykk
    if (z - bakkeVed(s) > 0.3) {
      const t = Math.min(1.5, L / 6)
      baand([[s ? L - t : 0, bakkeVed(s) - 2, z], [s ? L : t, bakkeVed(s) - 2, z]], -h, h, mat)
    }
  }

  const pilar = (s, bredde = w * 0.7) => {
    const z = ved(s).z - tykk, g = bakkeVed(s)
    if (s > 1 && s < L - 1 && z - g > 0.8) soyle(s, 0, g - 2, z, klem(S / 22, 0.6, 3.5), tre ? mat : MATERIALE.Betong, bredde)
  }
  const pilarerMellom = (fra, slutt, spenn) => {
    const n = Math.round((slutt - fra) / spenn)
    for (let i = 1; i < n; i++) pilar(fra + ((slutt - fra) * i) / n)
  }
  const sidespenn = klem(S * 0.45, 12, 60)
  const a = midt - S / 2, b = midt + S / 2
  const utenfor = () => {
    for (const [fra, slutt] of [[0, a], [b, L]]) {
      if (slutt - fra < 4) continue
      pilarerMellom(fra, slutt, sidespenn)
    }
    for (const s of [a, b]) pilar(s)
  }

  if (form === 'heng') {
    const topp = klem(S / 9.5, 2.5, 150)
    const t = klem(S / 75, 0.35, 8)
    const kabel = klem(S / 260, 0.12, 2)
    const v = h + t / 2
    const hoyde = Math.max(ved(a).z, ved(b).z) + topp
    for (const s of [a, b]) {
      for (const side of [-v, v]) soyle(s, side, Math.min(bakkeVed(s), ved(s).z) - 2, hoyde + t * 0.3, t, tre ? mat : bru.materiale === 'Stål' && S < 120 ? mat : MATERIALE.Betong)
      for (const z of [hoyde - t * 0.5, ved(s).z - tykk - t * 0.5]) stav(til(s, -v, z), til(s, v, z), t * 0.9, tre ? mat : MATERIALE.Betong)
    }
    const n = klem(Math.round(S / Math.max(3, S / 28)), 6, 28)
    const lav = ved(midt).z + Math.min(1.3, topp * 0.3)
    for (const side of [-v, v]) {
      let foer = null
      for (let i = 0; i <= n; i++) {
        const s = a + (S * i) / n
        const nu = til(s, side, lav + (hoyde - lav) * (2 * i / n - 1) ** 2)
        if (foer) stav(foer, nu, kabel, KABEL)
        if (i && i < n) stav(nu, til(s, side, ved(s).z), kabel * 0.45, KABEL)
        foer = nu
      }
      const ankre = Math.max(a, topp * 2.2)
      for (const [s, ut2] of [[a, a - ankre], [b, b + ankre]]) {
        const q = ved(ut2)
        const feste = ut2 < 0 || ut2 > L ? grunn(q.x, q.y) : q.z
        stav(til(s, side, hoyde), til(ut2, side, feste), kabel, KABEL)
      }
    }
    utenfor()
  } else if (form === 'skraastag') {
    const ett = L < S * 1.7
    const taarn = ett ? [klem(L - S, L * 0.12, L * 0.5)] : [a, b]
    const rekk = ett ? S : S / 2
    const topp = klem(rekk / 2.1, 6, 160)
    const t = klem(S / 70, 0.5, 7)
    const kabel = klem(S / 420, 0.1, 0.8)
    for (const s of taarn) {
      const q = ved(s)
      for (const v of [-h, h]) stav(til(s, v * 1.15, Math.min(bakkeVed(s), q.z) - 2), til(s, v * 0.35, q.z + topp), t, mat === UKJENT ? MATERIALE.Betong : mat)
      for (let i = 1; i <= 8; i++) {
        for (const r of [-1, 1]) {
          const ut2 = s + (r * rekk * i) / 8.3
          if (ut2 < 0 || ut2 > L) continue
          for (const v of [-h, h]) stav(til(s, v * (1.15 - 0.8 * (0.45 + i * 0.065)), q.z + topp * (0.45 + i * 0.065)), til(ut2, v, ved(ut2).z), kabel, KABEL)
        }
      }
    }
    for (const [fra, slutt] of ett ? [] : [[0, a - S * 0.45], [b + S * 0.45, L]]) if (slutt - fra > 15) pilarerMellom(fra, slutt, 35)
  } else if (form === 'bue') {
    const klaring = ved(midt).z - tykk - bakkeVed(midt)
    const under = klaring >= Math.max(4, S / 9)
    const t = klem(S / 60, 0.45, 4)
    const n = 16
    const [fot, topp] = under
      ? [Math.max(ved(midt).z - tykk - S * 0.32, Math.max(bakkeVed(a), bakkeVed(b), bakkeVed(midt)) - 1), ved(midt).z - tykk - t / 2]
      : [Math.min(ved(a).z, ved(b).z), ved(midt).z + klem(S / 6, 2.5, 60)]
    const bue = (s) => fot + (topp - fot) * (1 - ((s - midt) / (S / 2)) ** 2)
    for (const v of under ? [-h * 0.75, h * 0.75] : [-h - t / 2, h + t / 2]) {
      for (let i = 0; i < n; i++) {
        const s0 = a + (S * i) / n, s1 = a + (S * (i + 1)) / n
        stav(til(s0, v, bue(s0)), til(s1, v, bue(s1)), t, mat)
        if (i) stav(til(s0, v, bue(s0)), til(s0, v, ved(s0).z - (under ? tykk : 0)), under ? t * 0.6 : klem(S / 300, 0.15, 0.6), mat)
      }
    }
    if (!under && S > 35) for (const i of [5, 6.5, 8, 9.5, 11]) { const s = a + (S * i) / n; stav(til(s, -h - t / 2, bue(s)), til(s, h + t / 2, bue(s)), t * 0.7, mat) }
    utenfor()
  } else if (form === 'fagverk') {
    const n0 = klem(Math.round(L / S), 1, 12)
    const H = klem(S / 7.5, 2.2, 13)
    const t = klem(S / 120, 0.25, 1)
    for (let k = 0; k < n0; k++) {
      const fra = (L * k) / n0, l = L / n0
      const felt = klem(Math.round(l / (H * 1.1)), 3, 16)
      const s = (i) => fra + (l * i) / felt
      for (const v of [-h - t / 2, h + t / 2]) {
        for (let i = 0; i < felt; i++) {
          const ytterst = i === 0 || i === felt - 1
          if (!ytterst) stav(til(s(i), v, ved(s(i)).z + H), til(s(i + 1), v, ved(s(i + 1)).z + H), t, mat)
          const [x0, x1] = i === 0 || (i >= felt / 2 && !ytterst) ? [0, H] : [H, 0]
          stav(til(s(i), v, ved(s(i)).z + x0), til(s(i + 1), v, ved(s(i + 1)).z + x1), t, mat)
          if (i) soyle(s(i), v, ved(s(i)).z, ved(s(i)).z + H, t * 0.8, mat)
        }
      }
      if (H > 4.5) for (let i = 1; i < felt; i++) stav(til(s(i), -h - t / 2, ved(s(i)).z + H), til(s(i), h + t / 2, ved(s(i)).z + H), t * 0.8, mat)
      if (k) pilar(fra)
    }
  } else if (form === 'sprengverk') {
    for (const [fot, oppe] of [[a, a + S * 0.3], [b, b - S * 0.3]]) {
      const z = ved(oppe).z - tykk
      const nede = Math.max(bakkeVed(fot + (oppe - fot) * 0.15) - 0.5, z - S * 0.35)
      for (const v of [-h * 0.8, h * 0.8]) stav(til(fot + (oppe - fot) * 0.1, v, nede), til(oppe, v, z), klem(S / 45, 0.3, 1.6), mat)
    }
    utenfor()
  } else if (form === 'flyte') {
    const n = klem(Math.round(L / 110), 2, 24)
    for (let i = 1; i < n; i++) {
      const s = (L * i) / n, g = bakkeVed(s)
      const l = klem(L / n / 5, 3, 22)
      if (ved(s).z - g < 1) continue
      baand([[s - l / 2, g - 1, g + 2.5], [s + l / 2, g - 1, g + 2.5]], -h - l * 0.6, h + l * 0.6, MATERIALE.Betong)
      for (const v of [-h * 0.5, h * 0.5]) soyle(s, v, g, ved(s).z - tykk, klem(w / 8, 0.5, 2), MATERIALE.Betong)
    }
  } else if (L > S * 1.25) {
    pilarerMellom(0, L, S)
  }
  return ut
}

/** Brolinja i verdensrommet, til trykk. Ren. */
function trykklinje(bru, bakke, coords) {
  const p = broprofil(bru.linje, bakke)
  return p ? tynnLinje(p, 1.5).map((q) => coords.toWorld(...q)) : null
}

/** @returns {Promise<object|null>} to deler, store og små, med samme form som byggHus */
export async function byggBruer({ bruer, dem, coords, uniforms }) {
  const bakke = (x, y) => sampleElevation(dem, x, y)
  const med = bruer.filter((b) => b.linje?.length > 1)
    .sort((a, b) => (b.lengde ?? 0) - (a.lengde ?? 0)).slice(0, MAKS_BRUER)
  const trykk = []
  const deler = []
  for (const stor of [true, false]) {
    const utvalg = med.filter((b) => erStorBru(b) === stor)
    const uVekst = { value: stor ? 1 : 0 }
    const material = new MeshBasicMaterial({ vertexColors: true, side: 2 })
    festLys(material, { ...uniforms, uVekst }, coords, { skygge: 0.95 })
    const mesh = new Group()
    let antall = 0
    for (let i = 0; i < utvalg.length; i += PER_BUNT) {
      await new Promise((ferdig) => { setTimeout(ferdig, 0) })
      const g = { pos: [], nor: [], col: [] }
      for (const b of utvalg.slice(i, i + PER_BUNT)) {
        const ny = bruGeometri(b, bakke, coords)
        if (!ny.pos.length || !ny.pos.every(Number.isFinite)) continue
        for (const k of ['pos', 'nor', 'col']) for (const v of ny[k]) g[k].push(v)
        trykk.push({ bru: b, stor, linje: trykklinje(b, bakke, coords) })
        antall++
      }
      if (!g.pos.length) continue
      const geometry = new BufferGeometry()
      geometry.setAttribute('position', new BufferAttribute(new Float32Array(g.pos), 3))
      geometry.setAttribute('normal', new BufferAttribute(Int8Array.from(g.nor, (v) => Math.round(v * 127)), 4, true))
      geometry.setAttribute('color', new BufferAttribute(Uint8Array.from(g.col, (v) => Math.round(v * 255)), 4, true))
      mesh.add(new Mesh(geometry, material))
    }
    if (!antall) { material.dispose(); continue }
    deler.push({
      mesh,
      antall,
      oppdater() {
        if (stor) return
        uVekst.value = uniforms.uVekst.value
        mesh.visible = uVekst.value > 0.001
      },
      dispose() {
        for (const m of mesh.children) m.geometry.dispose()
        material.dispose()
      },
    })
  }
  return { deler, trykk, antall: deler.reduce((n, d) => n + d.antall, 0) }
}

/** Broen nærmest fingeren på skjermen, innen `terskel` piksler. Ren. */
export function naermesteBru(trykk, project, fx, fy, { terskel = 20, medSmaa = true } = {}) {
  let best = null
  let bestD = terskel
  for (const t of trykk) {
    if (!t.linje || (!t.stor && !medSmaa)) continue
    const s = t.linje.map((p) => project(...p))
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i]
      if (a.behind || b.behind) continue
      const dx = b.x - a.x, dy = b.y - a.y
      const k = klem(((fx - a.x) * dx + (fy - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1)
      const d = Math.hypot(a.x + dx * k - fx, a.y + dy * k - fy)
      if (d < bestD) {
        bestD = d
        const [p, q] = [t.linje[i - 1], t.linje[i]]
        best = { bru: t.bru, world: p.map((v, j) => v + (q[j] - v) * k) }
      }
    }
  }
  return best
}

/** Kameraet som viser broen fra siden, fra den siden man alt er på. `fra`: [øst, sør]. Ren. */
export function broSikt({ linje, lengde }, fra) {
  const radiusM = Math.max(30, (lengde ?? (linje ? linjeLengde(linje) : 30)) * 0.55)
  if (!linje) return { radiusM }
  const a = linje[0], b = linje.at(-1)
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy)
  if (!l) return { radiusM }
  const side = -dy * fra[0] + dx * fra[1] > 0 ? -1 : 1
  return { radiusM, headingXY: [(-dy / l) * side, (dx / l) * side] }
}

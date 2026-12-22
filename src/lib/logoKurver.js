export const LOGO_STORRELSE = 512
export const LOGO_STREK = 9
export const LOGO_TOPP = { x: 272, y: 231, r: 13 }

const KANT = 10

// Én høydekurve i enhetsrommet: fire ankere med hver sin inn- og ut-hendel.
// Tallene er `d` i public/icon.svg; en test leser fila og krever at de er like.
const BLOB = [
  { x: 0, y: -100, inn: { x: -58, y: -100 }, ut: { x: 58, y: -100 } },
  { x: 97, y: -4, inn: { x: 100, y: -58 }, ut: { x: 94, y: 50 } },
  { x: 2, y: 97, inn: { x: 58, y: 99 }, ut: { x: -54, y: 95 } },
  { x: -97, y: -2, inn: { x: -99, y: 52 }, ut: { x: -99, y: -56 } },
]

const PLASSERING = [
  { tx: 252, ty: 272, s: 1.55 },
  { tx: 255, ty: 263, s: 1.18 },
  { tx: 259, ty: 252, s: 0.84 },
  { tx: 266, ty: 240, s: 0.5 },
]

const klem = (v) => Math.min(LOGO_STORRELSE - KANT, Math.max(KANT, v))
const tall = (v) => String(Math.round(v * 100) / 100)

export function logoRinger() {
  return PLASSERING.map(({ tx, ty, s }) => BLOB.map((a) => {
    const til = (p) => ({ x: tx + p.x * s, y: ty + p.y * s })
    return { ...til(a), inn: til(a.inn), ut: til(a.ut) }
  }))
}

export function ringSti(ring) {
  const biter = [`M${tall(ring[0].x)},${tall(ring[0].y)}`]
  for (let i = 0; i < ring.length; i++) {
    const fra = ring[i], til = ring[(i + 1) % ring.length]
    biter.push(`C${tall(fra.ut.x)},${tall(fra.ut.y)} ${tall(til.inn.x)},${tall(til.inn.y)} ${tall(til.x)},${tall(til.y)}`)
  }
  return `${biter.join(' ')} Z`
}

function medPunkt(ringer, r, p, nytt) {
  return ringer.map((ring, i) => i !== r ? ring : ring.map((a, j) => j !== p ? a : nytt(a)))
}

export function flyttPunkt(ringer, r, p, x, y) {
  return medPunkt(ringer, r, p, (a) => {
    const nx = klem(x), ny = klem(y)
    const dx = nx - a.x, dy = ny - a.y
    return {
      x: nx, y: ny,
      inn: { x: a.inn.x + dx, y: a.inn.y + dy },
      ut: { x: a.ut.x + dx, y: a.ut.y + dy },
    }
  })
}

// Ankrene er GLATTE: den andre hendelen snur seg etter den man drar i, men
// beholder sin egen lengde — ellers ville ett drag endret kurven på begge sider.
export function flyttHendel(ringer, r, p, hvilken, x, y) {
  const annen = hvilken === 'inn' ? 'ut' : 'inn'
  return medPunkt(ringer, r, p, (a) => {
    const ny = { x: klem(x), y: klem(y) }
    const vx = ny.x - a.x, vy = ny.y - a.y
    const lengde = Math.hypot(vx, vy)
    if (lengde < 1e-6) return { ...a, [hvilken]: ny }
    const motLengde = Math.hypot(a[annen].x - a.x, a[annen].y - a.y)
    return {
      ...a,
      [hvilken]: ny,
      [annen]: { x: a.x - (vx / lengde) * motLengde, y: a.y - (vy / lengde) * motLengde },
    }
  })
}

export function flyttTopp(x, y) {
  return { x: klem(x), y: klem(y) }
}

/**
 * Nærmeste kandidat innen `maks`. `vekt` trekkes fra avstanden, så hendlene til
 * et valgt punkt vinner over et anker som ligger like nær fingeren.
 * @param {{x:number, y:number, vekt?:number}[]} kandidater
 */
export function naermeste(kandidater, x, y, maks) {
  let best = null, bestScore = Infinity
  for (const k of kandidater) {
    const d = Math.hypot(k.x - x, k.y - y)
    if (d > maks) continue
    const score = d - (k.vekt ?? 0)
    if (score < bestScore) { best = k; bestScore = score }
  }
  return best
}

const bland = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

export function blandRinger(fra, til, t) {
  return fra.map((ring, r) => ring.map((a, p) => {
    const b = til[r][p]
    return { ...bland(a, b, t), inn: bland(a.inn, b.inn, t), ut: bland(a.ut, b.ut, t) }
  }))
}

export function blandTopp(fra, til, t) {
  return bland(fra, til, t)
}

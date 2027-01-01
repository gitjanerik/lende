// Utleder formen på et bygg av laserdata. Takflatene er plan som dekker hver sin
// del av et rutenett langs byggets akse, og veggene står der høyden hopper.
// Grensene deles av flatene på begge sider, så det aldri blir glipper mellom dem.

const NABO = [[1, 0], [0, 1], [-1, 0], [0, -1]]

function median(a) {
  const s = a.slice().sort((x, y) => x - y)
  return s[s.length >> 1]
}

/** Minste kvadraters plan h = a·u + b·v + c gjennom cellene. Ren. */
export function tilpassPlan(celler) {
  const n = celler.length
  let mu = 0, mv = 0, mh = 0
  for (const [u, v, h] of celler) { mu += u / n; mv += v / n; mh += h / n }
  let uu = 0, vv = 0, uv = 0, uh = 0, vh = 0
  for (const [u, v, h] of celler) {
    const x = u - mu, y = v - mv, z = h - mh
    uu += x * x; vv += y * y; uv += x * y; uh += x * z; vh += y * z
  }
  const det = uu * vv - uv * uv
  if (det < 1e-6 * n * n) return [0, 0, mh]
  const a = (uh * vv - vh * uv) / det, b = (vh * uu - uh * uv) / det
  return [a, b, mh - a * mu - b * mv]
}

/** Forenkler en linje, men beholder endene. */
function forenkle(p, tol) {
  if (p.length < 3) return p
  const [a, b] = [p[0], p.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy)
  let maks = 0, k = 0
  for (let i = 1; i < p.length - 1; i++) {
    const d = L < 1e-9 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / L
    if (d > maks) { maks = d; k = i }
  }
  if (maks <= tol) return [a, b]
  return [...forenkle(p.slice(0, k + 1), tol).slice(0, -1), ...forenkle(p.slice(k), tol)]
}

/**
 * @param {{b: number, h: number, hoyde: ArrayLike<number>, celle?: number}} rute
 *   `hoyde` i moh, rad for rad, NaN utenfor bygget
 * @returns {{flater: Array<{plan: number[], ringer: number[][][], spenn: number[]}>, grenser: Array<{p: number[][], v: number, h: number}>}}
 *   Koordinatene er i celler. `v` og `h` er flatene til venstre og høyre, −1 er utenfor.
 */
export function utledForm({ b, h, hoyde, celle = 1 }, { avvik = 0.45, minFlateM2 = 14, tolM = 1.05 } = {}) {
  const N = b * h
  const glatt = new Float32Array(N).fill(NaN)
  for (let i = 0; i < N; i++) {
    if (!Number.isFinite(hoyde[i])) continue
    const x = i % b, y = (i / b) | 0, a = []
    for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++) {
      for (let xx = Math.max(0, x - 1); xx <= Math.min(b - 1, x + 1); xx++) if (Number.isFinite(hoyde[yy * b + xx])) a.push(hoyde[yy * b + xx])
    }
    glatt[i] = median(a)
  }
  const naboer = (i) => {
    const x = i % b, y = (i / b) | 0, ut = []
    for (const [dx, dy] of NABO) if (x + dx >= 0 && x + dx < b && y + dy >= 0 && y + dy < h) ut.push(i + dx + dy * b)
    return ut
  }
  const rundt = (i, r) => {
    const x = i % b, y = (i / b) | 0, ut = []
    for (let yy = Math.max(0, y - r); yy <= Math.min(h - 1, y + r); yy++) {
      for (let xx = Math.max(0, x - r); xx <= Math.min(b - 1, x + r); xx++) {
        const z = glatt[yy * b + xx]
        if (Number.isFinite(z)) ut.push([xx, yy, z])
      }
    }
    return ut
  }

  // De jevneste cellene starter flatene, så en takkant aldri får definere et plan.
  const fro = []
  for (let i = 0; i < N; i++) {
    if (!Number.isFinite(glatt[i])) continue
    const c = rundt(i, 2), p = tilpassPlan(c)
    fro.push([i, Math.max(...c.map(([x, y, z]) => Math.abs(z - p[0] * x - p[1] * y - p[2]))), p])
  }
  fro.sort((p, q) => p[1] - q[1])
  const merke = new Int32Array(N).fill(-1)
  const flater = []
  for (const [start, feil, plan0] of fro) {
    if (merke[start] >= 0 || feil > avvik * 1.5) continue
    const id = flater.length
    let plan = plan0, neste = 40
    const med = []
    const ko = [start]
    merke[start] = id
    for (let q = 0; q < ko.length; q++) {
      const i = ko[q]
      med.push([i % b, (i / b) | 0, glatt[i]])
      if (med.length === neste) { plan = tilpassPlan(med); neste = Math.ceil(neste * 1.6) }
      for (const j of naboer(i)) {
        if (merke[j] >= 0 || !Number.isFinite(glatt[j])) continue
        if (Math.abs(glatt[j] - plan[0] * (j % b) - plan[1] * ((j / b) | 0) - plan[2]) < avvik) { merke[j] = id; ko.push(j) }
      }
    }
    flater.push({ plan: tilpassPlan(med), n: med.length })
  }

  // Små rester og takkanter går til nabolaget de ligner mest på.
  for (let i = 0; i < N; i++) if (merke[i] >= 0 && flater[merke[i]].n * celle * celle < minFlateM2) merke[i] = -1
  for (let runde = 0, igjen = true; igjen && runde < 60; runde++) {
    igjen = false
    const nye = []
    for (let i = 0; i < N; i++) {
      if (merke[i] >= 0 || !Number.isFinite(glatt[i])) continue
      let best = -1, d = Infinity
      for (const j of naboer(i)) {
        if (merke[j] < 0) continue
        const p = flater[merke[j]].plan
        const f = Math.abs(glatt[i] - p[0] * (i % b) - p[1] * ((i / b) | 0) - p[2])
        if (f < d) { d = f; best = merke[j] }
      }
      if (best >= 0) nye.push([i, best])
    }
    for (const [i, m] of nye) { merke[i] = m; igjen = true }
  }
  for (let runde = 0; runde < 3; runde++) {
    const for_ = merke.slice()
    for (let i = 0; i < N; i++) {
      const x = i % b, y = (i / b) | 0, antall = new Map()
      for (let yy = y - 1; yy <= y + 1; yy++) {
        for (let xx = x - 1; xx <= x + 1; xx++) {
          const m = xx < 0 || yy < 0 || xx >= b || yy >= h ? -1 : for_[yy * b + xx]
          antall.set(m, (antall.get(m) ?? 0) + 1)
        }
      }
      const [m, n] = [...antall].sort((p, q) => q[1] - p[1])[0]
      if (n >= 6) merke[i] = m
    }
  }
  const celler = flater.map(() => [])
  for (let i = 0; i < N; i++) if (merke[i] >= 0 && Number.isFinite(glatt[i])) celler[merke[i]].push([i % b + 0.5, ((i / b) | 0) + 0.5, glatt[i]])
  const plan = celler.map((c) => {
    if (!c.length) return null
    const midt = median(c.map((q) => q[2]))
    const p = tilpassPlan(c.filter((q) => Math.abs(q[2] - midt) < 15))
    return Math.hypot(p[0], p[1]) / celle < 0.03 ? [0, 0, midt] : p
  })
  // Et skrått plan kan stikke langt utenfor målingene i et hjørne, så det holdes innenfor dem.
  const spenn = celler.map((c) => {
    const s = c.map((q) => q[2]).sort((x, y) => x - y)
    return [s[Math.floor(s.length * 0.02)], s[Math.floor(s.length * 0.98)]]
  })

  // Grensene mellom flatene, gått langs cellekantene fra knutepunkt til knutepunkt.
  const merkeVed = (x, y) => (x < 0 || y < 0 || x >= b || y >= h ? -1 : merke[y * b + x])
  const B = b + 1
  const kanter = new Map()
  const leggTil = (p, q, v, hoyre) => {
    for (const [fra, til, a, c] of [[p, q, v, hoyre], [q, p, hoyre, v]]) {
      if (!kanter.has(fra)) kanter.set(fra, [])
      kanter.get(fra).push({ til, v: a, h: c, brukt: false })
    }
  }
  for (let y = 0; y <= h; y++) {
    for (let x = 0; x <= b; x++) {
      const over = merkeVed(x, y - 1), her = merkeVed(x, y), vest = merkeVed(x - 1, y)
      if (x < b && over !== her) leggTil(y * B + x, y * B + x + 1, her, over)
      if (y < h && vest !== her) leggTil(y * B + x, (y + 1) * B + x, vest, her)
    }
  }
  const pkt = (k) => [k % B, (k / B) | 0]
  const grenser = []
  const gaa = (start, k0) => {
    const p = [start]
    let k = k0, fra = start
    for (;;) {
      k.brukt = true
      kanter.get(k.til).find((q) => q.til === fra && q.v === k.h && q.h === k.v).brukt = true
      p.push(k.til)
      const ut = kanter.get(k.til)
      if (ut.length !== 2 || k.til === start) break
      fra = k.til
      const n = ut.find((q) => !q.brukt)
      if (!n) break
      k = n
    }
    const punkter = p.map(pkt)
    const lukket = p[0] === p.at(-1)
    let enkel
    if (lukket) {
      // En lukket grense har ingen faste ender, så den deles der den er lengst fra start.
      let m = 0, d = 0
      punkter.forEach(([x, y], i) => { const q = Math.hypot(x - punkter[0][0], y - punkter[0][1]); if (q > d) { d = q; m = i } })
      enkel = [...forenkle(punkter.slice(0, m + 1), tolM / celle).slice(0, -1), ...forenkle(punkter.slice(m), tolM / celle)]
      if (enkel.length < 4) enkel = punkter
    } else enkel = forenkle(punkter, tolM / celle)
    grenser.push({ p: enkel, v: k0.v, h: k0.h, a: p[0], b: p.at(-1) })
  }
  for (const [k, ut] of kanter) if (ut.length !== 2) for (const q of ut) if (!q.brukt) gaa(k, q)
  for (const [k, ut] of kanter) for (const q of ut) if (!q.brukt) gaa(k, q)

  const ferdige = []
  const nyId = new Map()
  plan.forEach((p, id) => {
    if (!p) return
    const deler = grenser.filter((g) => g.v !== g.h && (g.v === id || g.h === id))
      .map((g) => (g.v === id ? { p: g.p, a: g.a, b: g.b } : { p: [...g.p].reverse(), a: g.b, b: g.a }))
    const ringer = []
    while (deler.length) {
      const d = deler.pop()
      const ring = d.p.slice()
      let slutt = d.b
      while (slutt !== d.a) {
        const i = deler.findIndex((q) => q.a === slutt)
        if (i < 0) break
        const [q] = deler.splice(i, 1)
        ring.push(...q.p.slice(1))
        slutt = q.b
      }
      if (slutt === d.a && ring.length > 3) ringer.push(ring.slice(0, -1))
    }
    if (!ringer.length) return
    nyId.set(id, ferdige.length)
    ferdige.push({ plan: p, ringer, spenn: spenn[id] })
  })
  return {
    flater: ferdige,
    grenser: grenser.map(({ p, v, h: hoyre }) => ({ p, v: nyId.get(v) ?? -1, h: nyId.get(hoyre) ?? -1 })).filter((g) => g.v !== g.h),
  }
}

/**
 * Formen som trekanter og vegger i desimeter, klar til å lagres. Ren.
 * @param {{flater: object[], grenser: object[]}} form  fra utledForm
 * @param {{origo: [number, number], celle?: number, triangulate: Function}} valg
 *   `origo` er rutenettets hjørne i byggets akser
 * @returns {{tak: number[], vegger: number[]}} tak: u v h per hjørne. vegger: u0 v0 u1 v1 bunn0 bunn1 topp0 topp1,
 *   der bunn er null mot bakken og utsiden er til høyre fra 0 til 1
 */
export function pakkForm({ flater, grenser }, { origo, celle = 1, triangulate }) {
  const dm = (v) => Math.round(v * 10)
  const moh = ({ plan: [a, b, c], spenn: [lav, hoy] }, [x, y]) => Math.min(hoy, Math.max(lav, a * x + b * y + c))
  const sted = ([x, y]) => [dm(origo[0] + x * celle), dm(origo[1] + y * celle)]
  const areal = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0) / 2
  const tak = [], vegger = []
  for (const f of flater) {
    const ringer = [...f.ringer].sort((p, q) => Math.abs(areal(q)) - Math.abs(areal(p)))
    const alle = ringer.flat()
    for (const t of triangulate(ringer[0], ringer.slice(1))) {
      const p = t.map((i) => alle[i])
      if (areal(p) < 0) p.reverse()
      for (const q of p) tak.push(...sted(q), dm(moh(f, q)))
    }
  }
  for (const g of grenser) {
    for (let i = 1; i < g.p.length; i++) {
      // Flata `v` ligger til venstre når man går fra a til b.
      let [a, b, inne, ute] = [g.p[i - 1], g.p[i], flater[g.v], flater[g.h]]
      if (!inne || (ute && moh(ute, a) + moh(ute, b) > moh(inne, a) + moh(inne, b))) [a, b, inne, ute] = [b, a, ute, inne]
      const topp = [moh(inne, a), moh(inne, b)], bunn = ute ? [moh(ute, a), moh(ute, b)] : [null, null]
      if (ute && Math.max(Math.abs(topp[0] - bunn[0]), Math.abs(topp[1] - bunn[1])) < 0.1) continue
      vegger.push(...sted(a), ...sted(b), ...bunn.map((h) => (h === null ? null : dm(h))), ...topp.map(dm))
    }
  }
  return { tak, vegger }
}

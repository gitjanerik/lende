// Marching squares for MANGE nivåer i ett gjennomløp. d3-contour går over hele
// rutenettet én gang per nivå — 60 nivåer er 60 fulle pass, og målt på et
// 8 km-ark i Rondane var det 1,4 av byggets 2,9 sekunder. Her sorteres hver
// celle først inn under de nivåene den faktisk krysser, og hvert nivå sporer
// bare sine egne celler.
//
// Resultatet er d3-contours, ring for ring og punkt for punkt: cellene besøkes
// i samme rekkefølge, og en celle uten kryssing gir uansett ingen segmenter.
// Stitching, glatting og hull-tilordning er d3-contour 4.0.2 (ISC, M. Bostock).
// Testen sammenlikner mot d3 direkte.

const CASES = [
  [],
  [[[1.0, 1.5], [0.5, 1.0]]],
  [[[1.5, 1.0], [1.0, 1.5]]],
  [[[1.5, 1.0], [0.5, 1.0]]],
  [[[1.0, 0.5], [1.5, 1.0]]],
  [[[1.0, 1.5], [0.5, 1.0]], [[1.0, 0.5], [1.5, 1.0]]],
  [[[1.0, 0.5], [1.0, 1.5]]],
  [[[1.0, 0.5], [0.5, 1.0]]],
  [[[0.5, 1.0], [1.0, 0.5]]],
  [[[1.0, 1.5], [1.0, 0.5]]],
  [[[0.5, 1.0], [1.0, 0.5]], [[1.5, 1.0], [1.0, 1.5]]],
  [[[1.5, 1.0], [1.0, 0.5]]],
  [[[0.5, 1.0], [1.5, 1.0]]],
  [[[1.0, 1.5], [1.5, 1.0]]],
  [[[0.5, 1.0], [1.0, 1.5]]],
  [],
]

function ringAreal(ring) {
  let i = 0
  const n = ring.length
  let a = ring[n - 1][1] * ring[0][0] - ring[n - 1][0] * ring[0][1]
  while (++i < n) a += ring[i - 1][1] * ring[i][0] - ring[i - 1][0] * ring[i][1]
  return a
}

function ringInneholderPunkt(ring, x, y) {
  let inne = -1
  for (let i = 0, n = ring.length, j = n - 1; i < n; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1]
    if ((xj - xi) * (y - yi) === (x - xi) * (yj - yi)) {
      const loddrett = xi === xj
      const p = loddrett ? yi : xi, q = loddrett ? y : x, r = loddrett ? yj : xj
      if ((p <= q && q <= r) || (r <= q && q <= p)) return 0
    }
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inne = -inne
  }
  return inne
}

function inneholder(ring, hull) {
  for (let i = 0; i < hull.length; i++) {
    const c = ringInneholderPunkt(ring, hull[i][0], hull[i][1])
    if (c) return c
  }
  return 0
}

const gyldig = (v) => (v == null || Number.isNaN(v = +v) ? -Infinity : v)

function glatt1(x, v0, v1, verdi) {
  const a = verdi - v0
  const b = v1 - v0
  const d = Number.isFinite(a) || Number.isFinite(b) ? a / b : Math.sign(a) / Math.sign(b)
  return Number.isNaN(d) ? x : x + d - 0.5
}

/**
 * @param {ArrayLike<number>} verdier  rad-ordnet rutenett, dx × dy
 * @param {number} dx
 * @param {number} dy
 * @param {number[]} nivaaer  stigende
 * @returns {Array<{type:'MultiPolygon', value:number, coordinates:Array}>}  som d3-contour
 */
export function isolinjer(verdier, dx, dy, nivaaer, { tettMaks = 8_000_000 } = {}) {
  const T = nivaaer.length
  const bredde = dx + 1
  const bottene = Array.from({ length: T }, () => [])
  // Første nivå > v, og siste nivå <= v (−1 om ingen).
  const forsteOver = (v) => {
    let lo = 0, hi = T
    while (lo < hi) { const m = (lo + hi) >> 1; if (nivaaer[m] > v) hi = m; else lo = m + 1 }
    return lo
  }
  const jevnt = T > 1 ? nivaaer[1] - nivaaer[0] : 0
  const erJevnt = T > 2 && nivaaer.every((t, i) => i === 0 || Math.abs(t - nivaaer[i - 1] - jevnt) < 1e-9)
  const over = erJevnt
    ? (v) => {
        let k = Math.floor((v - nivaaer[0]) / jevnt) + 1
        if (k < 0) k = 0; else if (k > T) k = T
        while (k > 0 && nivaaer[k - 1] > v) k--
        while (k < T && nivaaer[k] <= v) k++
        return k
      }
    : forsteOver

  for (let y = -1; y < dy; y++) {
    for (let x = -1; x < dx; x++) {
      if (x >= 0 && y >= 0 && x < dx - 1 && y < dy - 1) {
        // Indre celle: fire hjørner rett fra rutenettet.
        const i = y * dx + x
        const a = verdier[i], b = verdier[i + 1], c = verdier[i + dx], d = verdier[i + dx + 1]
        if (a === b && b === c && c === d) continue
        const lav = Math.min(a, b, c, d), hoy = Math.max(a, b, c, d)
        if (lav === lav && hoy === hoy) {
          let k = over(lav)
          if (k < T && nivaaer[k] <= hoy) {
            const kode = (y + 1) * bredde + (x + 1)
            do bottene[k].push(kode); while (++k < T && nivaaer[k] <= hoy)
          }
          continue
        }
      }
      let min = Infinity, maks = -Infinity, ute = false
      for (let h = 0; h < 4; h++) {
        const cx = x + (h === 1 || h === 2 ? 1 : 0)
        const cy = y + (h < 2 ? 1 : 0)
        if (cx < 0 || cx >= dx || cy < 0 || cy >= dy) { ute = true; continue }
        const v = verdier[cy * dx + cx]
        if (v == null || Number.isNaN(+v)) { ute = true; continue }
        if (v < min) min = v
        if (v > maks) maks = v
      }
      if (maks === -Infinity) continue
      const fra = ute ? 0 : over(min)
      const til = over(maks)
      if (til <= fra) continue
      const kode = (y + 1) * bredde + (x + 1)
      for (let k = fra; k < til; k++) bottene[k].push(kode)
    }
  }

  const er = (cx, cy, verdi) => {
    if (cx < 0 || cx >= dx || cy < 0 || cy >= dy) return 0
    const v = verdier[cy * dx + cx]
    return v == null ? 0 : (+v >= verdi ? 1 : 0)
  }

  // Fragmentene er lenkede lister i flate tabeller: å legge til foran, bak
  // eller skjøte to er O(1). d3 bruker `unshift` og `concat` på punkt-arrays,
  // og oppslagene der går i glisne Array-er. Oppslagstabellene er tomme igjen
  // når et nivå er ferdig (hver ring lukkes), så de deles av alle nivåene.
  const plasser = (dy + 1) * bredde * 4 + 2 * dx + 4
  const tett = plasser <= tettMaks
  const lagTabell = () => {
    if (tett) return new Int32Array(plasser)
    const m = new Map()
    return { get: (i) => m.get(i) || 0, set: (i, v) => { if (v) m.set(i, v); else m.delete(i) } }
  }
  const startTab = lagTabell(), sluttTab = lagTabell()
  const hentS = tett ? (i) => startTab[i] : (i) => startTab.get(i)
  const settS = tett ? (i, v) => { startTab[i] = v } : (i, v) => startTab.set(i, v)
  const hentE = tett ? (i) => sluttTab[i] : (i) => sluttTab.get(i)
  const settE = tett ? (i, v) => { sluttTab[i] = v } : (i, v) => sluttTab.set(i, v)

  const ut = []
  for (let k = 0; k < T; k++) {
    const verdi = nivaaer[k]
    const polygoner = []
    const hull = []
    // Punkt-noder (1-basert) og fragmenter (1-basert; 0 = ingen).
    const px = [0], py = [0], neste = [0]
    const fStart = [0], fSlutt = [0], fHode = [0], fHale = [0]
    const node = (x, y) => { px.push(x); py.push(y); neste.push(0); return px.length - 1 }
    const ferdig = (f) => {
      const ring = []
      for (let n = fHode[f]; n; n = neste[n]) {
        let x = px[n], y = py[n]
        const xt = x | 0, yt = y | 0
        const v1 = gyldig(verdier[yt * dx + xt])
        const gx = (x > 0 && x < dx && xt === x) ? glatt1(x, gyldig(verdier[yt * dx + xt - 1]), v1, verdi) : x
        if (y > 0 && y < dy && yt === y) y = glatt1(y, gyldig(verdier[(yt - 1) * dx + xt]), v1, verdi)
        ring.push([gx, y])
      }
      if (ringAreal(ring) > 0) polygoner.push([ring]); else hull.push(ring)
    }
    for (const kode of bottene[k]) {
      const x = (kode % bredde) - 1
      const y = ((kode / bredde) | 0) - 1
      const linjer = CASES[er(x, y + 1, verdi) | er(x + 1, y + 1, verdi) << 1 |
                           er(x + 1, y, verdi) << 2 | er(x, y, verdi) << 3]
      for (const linje of linjer) {
        const sx = linje[0][0] + x, sy = linje[0][1] + y
        const ex = linje[1][0] + x, ey = linje[1][1] + y
        const si = sx * 2 + sy * bredde * 4
        const ei = ex * 2 + ey * bredde * 4
        let f, g
        if ((f = hentE(si))) {
          if ((g = hentS(ei))) {
            settE(fSlutt[f], 0)
            settS(fStart[g], 0)
            if (f === g) {
              const n = node(ex, ey)
              neste[fHale[f]] = n
              fHale[f] = n
              ferdig(f)
            } else {
              neste[fHale[f]] = fHode[g]
              fHale[f] = fHale[g]
              fSlutt[f] = fSlutt[g]
              settS(fStart[f], f)
              settE(fSlutt[f], f)
            }
          } else {
            settE(fSlutt[f], 0)
            const n = node(ex, ey)
            neste[fHale[f]] = n
            fHale[f] = n
            fSlutt[f] = ei
            settE(ei, f)
          }
        } else if ((f = hentS(ei))) {
          settS(fStart[f], 0)
          const n = node(sx, sy)
          neste[n] = fHode[f]
          fHode[f] = n
          fStart[f] = si
          settS(si, f)
        } else {
          const a = node(sx, sy), b = node(ex, ey)
          neste[a] = b
          fStart.push(si); fSlutt.push(ei); fHode.push(a); fHale.push(b)
          const id = fStart.length - 1
          settS(si, id)
          settE(ei, id)
        }
      }
    }
    for (const h of hull) {
      for (const polygon of polygoner) {
        if (inneholder(polygon[0], h) !== -1) { polygon.push(h); break }
      }
    }
    ut.push({ type: 'MultiPolygon', value: verdi, coordinates: polygoner })
  }
  return ut
}

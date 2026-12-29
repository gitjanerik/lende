// Lys på terrenget, regnet fra høydedata. Ren modul (ingen three, ingen DOM).
//
// `terrengNormaler` gir normalene og en myk søkk/rygg-faktor én gang.
// `kastSkygge` gir slagskyggen for én solretning, og er rask nok til å kjøres
// mens fingeren drar i klokka: den går over rutenettet én gang, i solas
// retning, i stedet for å følge en stråle per rute.

const GRADER = Math.PI / 180
const klem = (v, a, b) => (v < a ? a : v > b ? b : v)

function hoyder({ data, noData }) {
  const z = new Float32Array(data.length)
  for (let i = 0; i < z.length; i++) {
    const v = data[i]
    z[i] = v === noData || !Number.isFinite(v) ? 0 : v
  }
  return z
}

/** Retningen MOT sola som enhetsvektor [øst, opp, sør] — world-aksene i 3D. */
export function solVektor(azimut, hoyde) {
  const a = azimut * GRADER
  const h = hoyde * GRADER
  return [Math.sin(a) * Math.cos(h), Math.sin(h), -Math.cos(a) * Math.cos(h)]
}

/**
 * RGBA per rute: R/G = normalens øst/sør-del, B = søkk (mørkt) mot rygg (lyst).
 * @returns {{data: Uint8Array, cols: number, rows: number}}
 */
export function terrengNormaler(dem, { overdrivelse = 1.15, radius = 6 } = {}) {
  const { cols, rows, transform } = dem
  const dx = Math.abs(transform.pixelWidth)
  const dy = Math.abs(transform.pixelHeight)
  const z = hoyder(dem)
  const ut = new Uint8Array(cols * rows * 4)
  const snitt = boksSnitt(z, cols, rows, radius)
  const skala = radius * dx * 0.55
  for (let r = 0; r < rows; r++) {
    const n = Math.max(0, r - 1)
    const s = Math.min(rows - 1, r + 1)
    for (let c = 0; c < cols; c++) {
      const v = Math.max(0, c - 1)
      const o = Math.min(cols - 1, c + 1)
      const i = r * cols + c
      const nx = -((z[r * cols + o] - z[r * cols + v]) / ((o - v || 1) * dx)) * overdrivelse
      const nz = -((z[s * cols + c] - z[n * cols + c]) / ((s - n || 1) * dy)) * overdrivelse
      const l = Math.hypot(nx, 1, nz)
      ut[i * 4] = Math.round((nx / l) * 127 + 128)
      ut[i * 4 + 1] = Math.round((nz / l) * 127 + 128)
      ut[i * 4 + 2] = Math.round(klem(0.5 + (z[i] - snitt[i]) / skala, 0, 1) * 255)
      ut[i * 4 + 3] = 255
    }
  }
  return { data: ut, cols, rows }
}

function boksSnitt(z, cols, rows, r) {
  const rad = new Float32Array(z.length)
  const ut = new Float32Array(z.length)
  for (let y = 0; y < rows; y++) {
    let sum = 0
    let n = 0
    for (let x = -r; x < cols; x++) {
      if (x + r < cols) { sum += z[y * cols + x + r]; n++ }
      if (x - r - 1 >= 0) { sum -= z[y * cols + x - r - 1]; n-- }
      if (x >= 0) rad[y * cols + x] = sum / n
    }
  }
  for (let x = 0; x < cols; x++) {
    let sum = 0
    let n = 0
    for (let y = -r; y < rows; y++) {
      if (y + r < rows) { sum += rad[(y + r) * cols + x]; n++ }
      if (y - r - 1 >= 0) { sum -= rad[(y - r - 1) * cols + x]; n-- }
      if (y >= 0) ut[y * cols + x] = sum / n
    }
  }
  return ut
}

/**
 * Lager en funksjon `(azimut, hoyde, ut) → ut` som skriver 255 = sol og
 * 0 = skygge per rute. Bare terreng inne på arket kaster skygge.
 */
export function lagSkyggekaster(dem) {
  const { cols, rows, transform } = dem
  const dx = Math.abs(transform.pixelWidth)
  const dy = Math.abs(transform.pixelHeight)
  const z = hoyder(dem)
  const tak = new Float32Array(z.length)

  return function kastSkygge(azimut, hoyde, ut = new Uint8Array(z.length)) {
    if (hoyde <= 0) return ut.fill(0)
    const [sx, , sz] = solVektor(azimut, 0)
    // Ruteenheter per meter i solas retning. Den største aksen styrer gangen.
    const gx = sx / dx
    const gz = sz / dy
    const langsX = Math.abs(gx) >= Math.abs(gz)
    const stor = langsX ? gx : gz
    const steg = 1 / Math.abs(stor)
    const skraa = (langsX ? gz : gx) * steg
    const fall = Math.tan(hoyde * GRADER) * steg
    // Halvskyggen: sola er en halv grad bred, og rutene er grove.
    const myk = Math.max(2, fall * 0.8)

    const nA = langsX ? cols : rows
    const nB = langsX ? rows : cols
    const mot = Math.sign(stor)
    const heleB = Math.floor(skraa)
    const delB = skraa - heleB
    const idx = langsX ? (a, b) => b * cols + a : (a, b) => a * cols + b

    for (let k = 0; k < nA; k++) {
      const a = mot > 0 ? nA - 1 - k : k
      const foer = a + mot
      const utenfor = foer < 0 || foer >= nA
      for (let b = 0; b < nB; b++) {
        const i = idx(a, b)
        let t = -Infinity
        if (!utenfor) {
          const b0 = b + heleB
          if (b0 >= 0 && b0 + 1 < nB) {
            const p = idx(foer, b0)
            const q = idx(foer, b0 + 1)
            t = Math.max(tak[p], z[p]) * (1 - delB) + Math.max(tak[q], z[q]) * delB - fall
          } else if (b0 >= 0 && b0 < nB && delB < 1e-6) {
            const p = idx(foer, b0)
            t = Math.max(tak[p], z[p]) - fall
          }
        }
        tak[i] = t === -Infinity ? -1e6 : t
        ut[i] = Math.round(klem(1 - (tak[i] - z[i]) / myk, 0, 1) * 255)
      }
    }
    return ut
  }
}

/** Avstand til nærmeste rute utenfor masken, i ruter (chamfer 3-4, to pass). */
export function avstandTilKant(inne, cols, rows) {
  const d = new Float32Array(cols * rows)
  const STOR = 1e6
  for (let i = 0; i < d.length; i++) d[i] = inne[i] ? STOR : 0
  const DIAG = Math.SQRT2
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      if (!d[i]) continue
      let m = d[i]
      if (x) m = Math.min(m, d[i - 1] + 1)
      if (y) {
        m = Math.min(m, d[i - cols] + 1)
        if (x) m = Math.min(m, d[i - cols - 1] + DIAG)
        if (x + 1 < cols) m = Math.min(m, d[i - cols + 1] + DIAG)
      }
      d[i] = m
    }
  }
  for (let y = rows - 1; y >= 0; y--) {
    for (let x = cols - 1; x >= 0; x--) {
      const i = y * cols + x
      if (!d[i]) continue
      let m = d[i]
      if (x + 1 < cols) m = Math.min(m, d[i + 1] + 1)
      if (y + 1 < rows) {
        m = Math.min(m, d[i + cols] + 1)
        if (x) m = Math.min(m, d[i + cols - 1] + DIAG)
        if (x + 1 < cols) m = Math.min(m, d[i + cols + 1] + DIAG)
      }
      d[i] = m
    }
  }
  return d
}

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const FARGER = [
  // [solhøyde, sol, omgivelse, horisont, senit]
  [-1, [0.95, 0.42, 0.26], [0.34, 0.37, 0.52], '#e8b9a4', '#5f7fb0'],
  [5, [1.0, 0.62, 0.36], [0.38, 0.43, 0.57], '#f3d3b0', '#6f9bcb'],
  [16, [1.0, 0.86, 0.68], [0.41, 0.47, 0.58], '#e6e6dd', '#79acdb'],
  [35, [1.0, 0.97, 0.9], [0.42, 0.48, 0.57], '#dbe8f0', '#7db4e2'],
]
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255)

/** Lysfargene for en solhøyde i grader: varm og lav, eller hvit og høy. */
export function lysFarger(hoyde) {
  let i = 0
  while (i < FARGER.length - 2 && hoyde > FARGER[i + 1][0]) i++
  const a = FARGER[i]
  const b = FARGER[i + 1]
  const t = klem((hoyde - a[0]) / (b[0] - a[0]), 0, 1)
  return {
    sol: mix(a[1], b[1], t),
    omgivelse: mix(a[2], b[2], t),
    horisont: mix(hex(a[3]), hex(b[3]), t),
    senit: mix(hex(a[4]), hex(b[4]), t),
  }
}

// KARTLYSET er det kartografiske lyset: nordvest, 45°. Sola står aldri der i
// Norge, men øyet leser terreng riktig med lys ovenfra til venstre.
export const KARTLYS = Object.freeze({ azimut: 315, hoyde: 45 })

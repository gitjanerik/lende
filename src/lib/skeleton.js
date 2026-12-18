// Skeletonization og vectorisering av binær raster.
// Brukes til å trekke stupkant-linjer fra slope-terskel-områder.
//
// Implementerer Zhang-Suen thinning (1984) — klassisk to-pass algoritme
// som tynner et binært bilde til 1-pixel-bred skelet. Output er deretter
// vectorisert til polylines ved å traverser fra endepunkter og krysninger.

/**
 * Zhang-Suen skeletonization av et binært raster.
 * Input: Uint8Array hvor 1 = forgrunnspiksel, 0 = bakgrunn.
 * Returnerer ny Uint8Array av samme størrelse med tynnet skelett.
 *
 * @param {Uint8Array} src
 * @param {number} cols
 * @param {number} rows
 * @returns {Uint8Array}
 */
export function zhangSuenSkeletonize(src, cols, rows) {
  const out = new Uint8Array(src)
  // Bare forgrunnspikslene besøkes (v9.0.49). Stup er noen promille av et
  // rutenett, og hver runde gikk over alle cellene — med en ny nabo-array per
  // piksel. Hver deliterasjon tester fortsatt ALLE gjenværende piksler mot
  // samme øyeblikksbilde, så resultatet er uendret.
  let aktive = []
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      const i = y * cols + x
      if (out[i]) aktive.push(i)
    }
  }
  const fjernes = (i, andre) => {
    const p2 = out[i - cols], p3 = out[i - cols + 1], p4 = out[i + 1], p5 = out[i + cols + 1]
    const p6 = out[i + cols], p7 = out[i + cols - 1], p8 = out[i - 1], p9 = out[i - cols - 1]
    const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9
    if (B < 2 || B > 6) return false
    const A = (!p2 && p3) + (!p3 && p4) + (!p4 && p5) + (!p5 && p6) +
              (!p6 && p7) + (!p7 && p8) + (!p8 && p9) + (!p9 && p2)
    if (A !== 1) return false
    return andre
      ? (p2 * p4 * p8 === 0 && p2 * p6 * p8 === 0)
      : (p2 * p4 * p6 === 0 && p4 * p6 * p8 === 0)
  }
  const fjern = []
  let endret = true
  while (endret) {
    endret = false
    for (let del = 0; del < 2; del++) {
      fjern.length = 0
      for (const i of aktive) if (fjernes(i, del === 1)) fjern.push(i)
      if (!fjern.length) continue
      endret = true
      for (const i of fjern) out[i] = 0
      aktive = aktive.filter(i => out[i])
    }
  }
  return out
}

/**
 * Traverser et skelett-raster og produser polylines i grid-koordinater.
 * Følger linjer fra endepunkter (1-grads pixler) til endepunkter eller
 * forgreninger (3+ grads). Polyliner med færre enn `minPx` pixler droppes.
 *
 * @param {Uint8Array} skeleton  binær (0/1)
 * @param {number} cols
 * @param {number} rows
 * @param {object} [opts]
 * @param {number} [opts.minPx=4]    minimum antall pixler i en polyline
 * @returns {Array<Array<[number, number]>>}  liste av polylines (grid-koord)
 */
export function vectorizeSkeleton(skeleton, cols, rows, opts = {}) {
  const minPx = opts.minPx ?? 4
  const visited = new Uint8Array(skeleton.length)
  const result = []

  // Hjelpere
  const at = (x, y) => skeleton[y * cols + x]
  const degree = (x, y) => {
    let d = 0
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue
        const nx = x + dx, ny = y + dy
        if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue
        if (skeleton[ny * cols + nx]) d++
      }
    }
    return d
  }

  // 1) Trace fra alle endepunkter (deg === 1)
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      if (!at(x, y) || visited[y * cols + x]) continue
      if (degree(x, y) !== 1) continue
      const line = traceLine(x, y, skeleton, visited, cols, rows, degree)
      if (line.length >= minPx) result.push(line)
    }
  }

  // 2) Plukk opp ringer (lukket loop, ingen endepunkt)
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      if (!at(x, y) || visited[y * cols + x]) continue
      const line = traceLine(x, y, skeleton, visited, cols, rows, degree)
      if (line.length >= minPx) result.push(line)
    }
  }

  return result
}

function traceLine(startX, startY, skeleton, visited, cols, rows, degree) {
  const line = []
  let x = startX, y = startY
  let prevX = -1, prevY = -1
  while (true) {
    line.push([x, y])
    visited[y * cols + x] = 1
    let nextX = -1, nextY = -1
    // Foretrekker rett framover (samme retning som forrige steg)
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue
        const nx = x + dx, ny = y + dy
        if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue
        if (!skeleton[ny * cols + nx]) continue
        if (visited[ny * cols + nx]) continue
        nextX = nx; nextY = ny
        // Hvis dette er en forgrening, stopp her — ikke fortsett i flere retninger
        if (degree(nx, ny) >= 3) {
          line.push([nx, ny])
          visited[ny * cols + nx] = 1
          return line
        }
        break
      }
      if (nextX !== -1) break
    }
    if (nextX === -1) break
    prevX = x; prevY = y
    x = nextX; y = nextY
  }
  return line
}

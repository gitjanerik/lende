// Sjø fra OSM-kystlinja — reserven når høydemodellen mangler.
//
// DEM-havflaten er primærkilden for sjø (seaFromDem.js). Feiler WCS, er DEM-et
// syntetisk og gir ingen havflate, og fram til v9.0.13 ble da hele fjorden
// tegnet som land (Drammensfjorden, des. 2026). Kystlinja ligger alt i OSM-
// dataene: `natural=coastline` har LAND TIL VENSTRE og vann til høyre i
// tegneretningen, så sjøen er flata man får ved å følge kysten og lukke
// MED KLOKKA langs kartkanten.
//
// Ren og enhetstestet. Koordinatene er SVG-meter (y ned), og «med klokka» er
// det samme på skjermen som på kartet.
import polygonClipping from 'polygon-clipping'

const EPS = 1e-6

function klippSegment(a, b, w, h) {
  let t0 = 0, t1 = 1
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const kanter = [[-dx, a[0]], [dx, w - a[0]], [-dy, a[1]], [dy, h - a[1]]]
  for (const [p, q] of kanter) {
    if (p === 0) { if (q < 0) return null; continue }
    const r = q / p
    if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r }
    else { if (r < t0) return null; if (r < t1) t1 = r }
  }
  if (t1 - t0 < 1e-12) return null
  return {
    p: [a[0] + t0 * dx, a[1] + t0 * dy],
    q: [a[0] + t1 * dx, a[1] + t1 * dy],
    inn: t0 > 0, ut: t1 < 1,
  }
}

// Posisjon langs kartkanten, med klokka fra øvre venstre hjørne. null = ikke på kanten.
function kantParam([x, y], w, h, tol) {
  if (Math.abs(y) <= tol) return x
  if (Math.abs(x - w) <= tol) return w + y
  if (Math.abs(y - h) <= tol) return w + h + (w - x)
  if (Math.abs(x) <= tol) return 2 * w + h + (h - y)
  return null
}

const nokkel = (p) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`

// Sy enkelt-ways til kjeder: slutten på én way er starten på neste.
function syKjeder(linjer) {
  const fraStart = new Map()
  linjer.forEach((l, i) => { if (l.length >= 2) fraStart.set(nokkel(l[0]), i) })
  const harForgjenger = new Set()
  linjer.forEach((l) => {
    if (l.length < 2) return
    const neste = fraStart.get(nokkel(l[l.length - 1]))
    if (neste != null) harForgjenger.add(neste)
  })
  const brukt = new Set()
  const kjeder = []
  const bygg = (i) => {
    const kjede = [...linjer[i]]
    brukt.add(i)
    for (;;) {
      const neste = fraStart.get(nokkel(kjede[kjede.length - 1]))
      if (neste == null || brukt.has(neste)) break
      brukt.add(neste)
      kjede.push(...linjer[neste].slice(1))
    }
    kjeder.push(kjede)
  }
  linjer.forEach((l, i) => { if (l.length >= 2 && !harForgjenger.has(i)) bygg(i) })
  linjer.forEach((l, i) => { if (l.length >= 2 && !brukt.has(i)) bygg(i) })   // rene ringer
  return kjeder
}

/**
 * @param {Array<Array<[number, number]>>} linjer  kystlinje-ways i SVG-meter, i OSMs tegneretning
 * @param {number} w  kartbredde (m)
 * @param {number} h  karthøyde (m)
 * @returns {Array<Array<Array<[number, number]>>>|null}  sjø-polygoner ([ytre, ...hull]),
 *   eller null når kystlinja ikke gir et entydig svar (ingen linjer, eller en
 *   løs ende inne i kartet — da er et halvt svar verre enn ingen sjø).
 */
export function sjoFraKystlinje(linjer, w, h) {
  if (!linjer?.length || !(w > 0) || !(h > 0)) return null
  const tol = Math.max(w, h) * 1e-7 + 1e-4
  const inne = (p) => p[0] > tol && p[0] < w - tol && p[1] > tol && p[1] < h - tol
  const biter = []
  const oyer = []

  for (let kjede of syKjeder(linjer)) {
    const lukket = kjede.length > 3 && nokkel(kjede[0]) === nokkel(kjede[kjede.length - 1])
    if (lukket) {
      const ute = kjede.findIndex(p => !inne(p))
      if (ute === -1) { oyer.push([kjede]); continue }
      // Start utenfor, så sømmen ikke deler en bit som ligger inne i kartet.
      const ring = kjede.slice(0, -1)
      kjede = [...ring.slice(ute), ...ring.slice(0, ute), ring[ute]]
    }
    let bit = null
    for (let i = 0; i < kjede.length - 1; i++) {
      const k = klippSegment(kjede[i], kjede[i + 1], w, h)
      if (!k) { bit = null; continue }
      if (!bit || k.inn) { bit = [k.p]; biter.push(bit) }
      bit.push(k.q)
      if (k.ut) bit = null
    }
  }

  const stykker = []
  for (const pts of biter) {
    if (pts.length < 2) continue
    const tInn = kantParam(pts[0], w, h, tol)
    const tUt = kantParam(pts[pts.length - 1], w, h, tol)
    if (tInn == null || tUt == null) return null   // løs ende inne i kartet
    stykker.push({ pts, tInn, tUt })
  }
  if (!stykker.length && !oyer.length) return null

  const P = 2 * (w + h)
  const hjorner = [[0, [0, 0]], [w, [w, 0]], [w + h, [w, h]], [2 * w + h, [0, h]]]
  const fram = (fra, til) => { const d = (til - fra) % P; return d < 0 ? d + P : d }
  const flater = []
  const brukt = new Set()
  for (const start of stykker) {
    if (brukt.has(start)) continue
    const ring = []
    let cur = start
    for (let vakt = 0; vakt <= stykker.length; vakt++) {
      brukt.add(cur)
      ring.push(...cur.pts)
      let neste = null, best = Infinity
      for (const s of stykker) {
        if (s !== start && brukt.has(s)) continue
        const d = fram(cur.tUt, s.tInn)
        if (d < best) { best = d; neste = s }
      }
      for (const [t, hj] of hjorner) {
        const d = fram(cur.tUt, t)
        if (d > EPS && d < best - EPS) ring.push({ d, hj })
      }
      // Hjørnene ble lagt inn i fast rekkefølge — sorter dem etter avstand fra utgangen.
      const hale = []
      while (ring.length && ring[ring.length - 1].hj) hale.push(ring.pop())
      hale.sort((a, b) => a.d - b.d).forEach(x => ring.push(x.hj))
      if (!neste || neste === start) break
      cur = neste
    }
    if (ring.length >= 3) flater.push([[...ring, ring[0]]])
  }

  try {
    // Bare øyer og ingen kyst som krysser kanten: hele arket er sjø.
    let sjo = flater.length
      ? polygonClipping.union(...flater)
      : [[[[0, 0], [w, 0], [w, h], [0, h], [0, 0]]]]
    if (oyer.length) sjo = polygonClipping.difference(sjo, ...oyer)
    return sjo.length ? sjo : null
  } catch {
    return null
  }
}

import { describe, it, expect } from 'vitest'
import {
  solVektor, terrengNormaler, lagSkyggekaster, lagSiktMotSol, avstandTilKant, lysFarger, KARTLYS,
} from './solskygge.js'

const N = 40
const dem = (h) => {
  const data = new Float32Array(N * N)
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) data[r * N + c] = h(c, r)
  return { data, cols: N, rows: N, noData: -9999, transform: { originX: 0, originY: 0, pixelWidth: 10, pixelHeight: 10 } }
}

describe('sola', () => {
  it('peker dit himmelretningen sier (nord = −z, øst = +x)', () => {
    expect(solVektor(90, 0)[0]).toBeCloseTo(1)
    expect(solVektor(180, 0)[2]).toBeCloseTo(1)
    expect(solVektor(0, 90)[1]).toBeCloseTo(1)
    expect(KARTLYS).toEqual({ azimut: 315, hoyde: 45 })
  })
  it('blir varmere mot horisonten', () => {
    const lav = lysFarger(3).sol, hoy = lysFarger(50).sol
    expect(lav[0] / lav[2]).toBeGreaterThan(hoy[0] / hoy[2])
  })
})

describe('slagskygge', () => {
  const vegg = dem((c) => (c === 20 ? 100 : 0))
  const kast = lagSkyggekaster(vegg)
  const rad = 20 * N
  const mal = (az, h) => { const ut = new Uint8Array(N * N); kast(az, h, ut); return ut }
  it('faller på motsatt side av sola', () => {
    const fraVest = mal(270, 45)
    expect(fraVest[rad + 24]).toBeLessThan(80)
    expect(fraVest[rad + 14]).toBeGreaterThan(200)
    const fraOst = mal(90, 45)
    expect(fraOst[rad + 14]).toBeLessThan(80)
    expect(fraOst[rad + 24]).toBeGreaterThan(200)
  })
  it('blir lengre når sola står lavere', () => {
    const antall = (h) => mal(270, h).slice(rad, rad + N).filter((v) => v < 128).length
    expect(antall(20)).toBeGreaterThan(antall(60))
  })
  it('flatt land har ingen skygge', () => {
    const ut = new Uint8Array(N * N)
    lagSkyggekaster(dem(() => 100))(200, 10, ut)
    expect(Math.min(...ut)).toBe(255)
  })
})

// Et rutenett på 100 m, 4 km ut til alle kanter fra arket på 400 × 400 m.
const rundtMed = (h) => {
  const n = 84
  const data = new Float32Array(n * n)
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) data[r * n + c] = h(-4000 + (c + 0.5) * 100, -4000 + (r + 0.5) * 100)
  }
  return { data, cols: n, rows: n, noData: -9999, res: 100, x0: -4000, y0: -4000 }
}

describe('fjellene utenfor arket', () => {
  const flatt = dem(() => 100)
  const midt = 20 * N + 20
  // En rygg på 900 m, 2 km øst for arket: 800 m over det, altså rundt 19–22°.
  const rygg = rundtMed((x) => (x > 2300 && x < 2500 ? 900 : 100))
  it('en rygg i øst skygger arket når sola står lavt i øst, og bare da', () => {
    const kast = lagSkyggekaster(flatt, { rundt: rygg })
    expect(kast(90, 12)[midt]).toBe(0)
    expect(kast(90, 35)[midt]).toBe(255)
    expect(kast(270, 12)[midt]).toBe(255)
    expect(lagSkyggekaster(flatt)(90, 12)[midt]).toBe(255)
  })
  it('når inn fra alle sider, også på skrå', () => {
    const krans = rundtMed((x, y) => (Math.hypot(x - 200, y - 200) > 2000 ? 900 : 100))
    const kast = lagSkyggekaster(flatt, { rundt: krans })
    for (let az = 0; az < 360; az += 15) {
      expect(Math.max(...kast(az, 10)), `azimut ${az}`).toBe(0)
      expect(Math.min(...kast(az, 45)), `azimut ${az}`).toBe(255)
    }
  })
  it('de grove rutene på selve arket kaster ingen skygge', () => {
    const paaArket = rundtMed((x, y) => (x > 0 && x < 400 && y > 0 && y < 400 ? 900 : 100))
    expect(Math.min(...lagSkyggekaster(flatt, { rundt: paaArket })(200, 8))).toBe(255)
  })
  // Sveipet jevner skyggen litt utover fra rute til rute, så de to kan skille
  // seg noen grader akkurat i skyggekanten, men aldri ellers.
  it('sikten fra ett punkt svarer det samme som skyggen', () => {
    const kupert = dem((c, r) => 100 + 40 * Math.sin(c / 4) * Math.cos(r / 5))
    const rundt = rundtMed((x, y) => 300 + 250 * Math.sin(x / 700) * Math.cos(y / 900))
    const kast = lagSkyggekaster(kupert, { rundt })
    let like = 0
    let ulike = 0
    for (const [c, r] of [[8, 8], [20, 20], [31, 12], [12, 30], [33, 33]]) {
      const sikt = lagSiktMotSol(kupert, c * 10, r * 10, { rundt })
      for (let az = 5; az < 360; az += 20) {
        for (const h of [3, 8, 15, 25, 40]) {
          const s = kast(az, h)[r * N + c]
          if (s > 20 && s < 235) continue
          const iSol = s > 127
          if (iSol === sikt(az, h)) { like++; continue }
          ulike++
          expect(sikt(az, h + (iSol ? 5 : -5)), `${c},${r} mot ${az}° på ${h}°`).toBe(iSol)
        }
      }
    }
    expect(like).toBeGreaterThan(300)
    expect(ulike / (like + ulike)).toBeLessThan(0.05)
  })
  it('et punkt uten høydedata har ikke noe svar', () => {
    expect(lagSiktMotSol(dem(() => -9999), 200, 200)).toBeNull()
    expect(lagSiktMotSol(flatt, 9000, 200)).toBeNull()
  })
})

describe('normaler og strandavstand', () => {
  it('en helling mot øst lener normalen mot øst', () => {
    const { data } = terrengNormaler(dem((c) => 400 - c * 10), { overdrivelse: 1 })
    const i = (20 * N + 20) * 4
    expect(data[i]).toBeGreaterThan(190)
    expect(Math.abs(data[i + 1] - 127.5)).toBeLessThan(3)
  })
  it('avstanden regnes fra kanten og innover', () => {
    const inne = new Uint8Array(N * N)
    for (let r = 10; r < 30; r++) for (let c = 10; c < 30; c++) inne[r * N + c] = 1
    const a = avstandTilKant(inne, N, N)
    expect(a[20 * N + 20]).toBeGreaterThan(a[20 * N + 11])
    expect(a[0]).toBe(0)
  })
})

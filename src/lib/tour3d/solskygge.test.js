import { describe, it, expect } from 'vitest'
import { solVektor, terrengNormaler, lagSkyggekaster, avstandTilKant, lysFarger, KARTLYS } from './solskygge.js'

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

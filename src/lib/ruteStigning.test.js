import { describe, it, expect } from 'vitest'
import {
  stigningLangsRuta, trinnFor, hoydeOppslag, profilHoyde, profilFlate, avlesning, STIGNINGSTRINN,
} from './ruteStigning.js'
import { sampleProfile } from './elevationProfile.js'

const rute = (m) => [[0, 0], [m, 0]]
const trinnene = (r) => r.strekninger.map((s) => s.trinn)
// Fast, uryddig støy med ±0,8 m utslag.
const stoy = (x) => 0.8 * Math.sin(x * 12.9898) * Math.cos(x * 4.1414)

describe('stigningLangsRuta', () => {
  it('leser helling med fortegn og trinn', () => {
    const opp = stigningLangsRuta(rute(1000), (x) => x * 0.3)
    expect(opp.ved(500).stigning).toBeCloseTo(0.3, 6)
    expect(trinnene(opp)).toEqual([2])
    const ned = stigningLangsRuta(rute(1000), (x) => 500 - x * 0.15)
    expect(ned.ved(500).stigning).toBeCloseTo(-0.15, 6)
    expect(trinnene(ned)).toEqual([1])
  })

  it('støy på flat mark gir verken bakker eller bratte partier', () => {
    const r = stigningLangsRuta(rute(3000), (x) => 200 + stoy(x))
    expect(trinnene(r)).toEqual([0])
    for (let m = 0; m <= 3000; m += 10) expect(Math.abs(r.ved(m).stigning)).toBeLessThan(0.05)
  })

  it('en kant på 4 m midt på flata blir ikke en bratt strekning', () => {
    const r = stigningLangsRuta(rute(1000), (x) => (x > 500 ? 104 : 100))
    expect(trinnene(r)).toEqual([0])
  })

  it('en ekte bakke på 200 m finnes, og ligger der den er', () => {
    const r = stigningLangsRuta(rute(1000), (x) => Math.min(80, Math.max(0, (x - 400) * 0.4)))
    const bratt = r.strekninger.filter((s) => s.trinn === 2)
    expect(bratt).toHaveLength(1)
    expect(Math.abs(bratt[0].fra - 400)).toBeLessThan(40)
    expect(Math.abs(bratt[0].til - 600)).toBeLessThan(40)
  })

  it('strekningene dekker hele ruta uten hull, og beholder knekkpunktene', () => {
    const koord = [[0, 0], [300, 0], [300, 400], [900, 400]]
    const r = stigningLangsRuta(koord, (x, y) => y * 0.3)
    expect(r.strekninger[0].fra).toBe(0)
    expect(r.strekninger.at(-1).til).toBeCloseTo(1300, 6)
    for (let i = 1; i < r.strekninger.length; i++) {
      expect(r.strekninger[i].fra).toBe(r.strekninger[i - 1].til)
      expect(r.strekninger[i].koord[0]).toEqual(r.strekninger[i - 1].koord.at(-1))
    }
    expect(r.strekninger.flatMap((s) => s.koord)).toContainEqual([300, 400])
  })

  it('avstander er bakkemeter, stedet er arkets meter', () => {
    const r = stigningLangsRuta(rute(1010), (x) => x, 1.01)
    expect(r.totalM).toBeCloseTo(1000, 6)
    expect(r.ved(500).x).toBeCloseTo(505, 6)
    expect(r.ved(500).stigning).toBeCloseTo(1.01, 6)
  })

  it('uten høydedata er svaret null', () => {
    expect(stigningLangsRuta(rute(1000), null)).toBeNull()
    expect(stigningLangsRuta(rute(1000), () => NaN)).toBeNull()
    expect(stigningLangsRuta([[0, 0]], () => 1)).toBeNull()
    expect(stigningLangsRuta([[5, 5], [5, 5]], () => 1)).toBeNull()
  })

  it('et stykke uten høyde får trinn null og slukes ikke', () => {
    const r = stigningLangsRuta(rute(1000), (x) => (x > 400 && x < 450 ? NaN : 100))
    expect(trinnene(r)).toEqual([0, null, 0])
    expect(r.ved(425).stigning).toBeNull()
  })

  it('svært korte ruter tåles', () => {
    const r = stigningLangsRuta(rute(20), (x) => x * 0.2)
    expect(trinnene(r)).toEqual([1])
  })
})

describe('trinn og oppslag', () => {
  it('grensene hører til det bratte trinnet, i begge retninger', () => {
    expect([0, 0.099, 0.1, -0.1, 0.249, 0.25, -0.9].map(trinnFor)).toEqual([0, 0, 1, 1, 1, 2, 2])
    expect(trinnFor(null)).toBeNull()
  })

  it('trinnene skilles av mer enn fargen', () => {
    expect(new Set(STIGNINGSTRINN.map((t) => JSON.stringify(t.merke))).size).toBe(STIGNINGSTRINN.length)
  })

  const dem = (hoyde, source) => ({
    data: new Float32Array(121).fill(hoyde), cols: 11, rows: 11, noData: -9999, source,
    transform: { pixelWidth: 10, pixelHeight: 10 },
  })
  it('leser naboflisa der den første slipper, og aldri oppdiktet terreng', () => {
    const h = hoydeOppslag([{ dem: dem(50) }, { dem: dem(70), dx: 100, dy: 0 }])
    expect(h(20, 20)).toBe(50)
    expect(h(150, 20)).toBe(70)
    expect(h(500, 20)).toBeNaN()
    expect(hoydeOppslag([{ dem: dem(50, 'synthetic-x') }])).toBeNull()
    expect(hoydeOppslag([])).toBeNull()
  })
})

describe('profilen', () => {
  const profil = sampleProfile({ points: [{ x: 0, y: 0 }, { x: 1000, y: 0 }] }, (x) => x / 10)
  it('høyden leses på linja grafen tegner', () => {
    expect(profilHoyde(profil, 0)).toBeCloseTo(0, 6)
    expect(profilHoyde(profil, 333)).toBeCloseTo(33.3, 4)
    expect(profilHoyde(profil, 5000)).toBeCloseTo(100, 6)
  })

  it('flata brytes der høyden mangler', () => {
    const hull = sampleProfile({ points: [{ x: 0, y: 0 }, { x: 1000, y: 0 }] },
      (x) => (x > 400 && x < 600 ? NaN : x / 10))
    expect(profilFlate(hull, 0, 1000, 100, 50).flate.match(/Z/g)).toHaveLength(2)
    expect(profilFlate(profil, 0, 1000, 100, 50).flate.match(/Z/g)).toHaveLength(1)
  })

  it('avlesningen sier opp, ned og flatt, og «prosent» til skjermleseren', () => {
    const a = avlesning({ m: 1240, hoyde: 345.4, stigning: 0.123 })
    expect([a.hoyde, a.avstand, a.stigning]).toEqual(['345 moh', '1,24 km fra start', '12 % opp'])
    expect(a.tale).toBe('1,24 kilometer fra start, 345 meter over havet, 12 prosent opp')
    expect(avlesning({ m: 40, hoyde: 1, stigning: -0.3 }).stigning).toBe('30 % ned')
    expect(avlesning({ m: 40, hoyde: 1, stigning: 0.001 }).stigning).toBe('Flatt')
    expect(avlesning({ m: 40, hoyde: null, stigning: null }))
      .toMatchObject({ hoyde: null, stigning: null, tale: '40 meter fra start, høyden er ukjent her' })
  })
})

import { describe, it, expect } from 'vitest'
import { ruteUtsnitt } from './ruteUtsnitt.js'

const base = { fit: 0.1, friW: 300, friH: 500, skala: 4 }

describe('ruteUtsnitt', () => {
  it('sikter på midten av ruta', () => {
    const u = ruteUtsnitt({ ...base, koord: [[1000, 1000], [1200, 1400]] })
    expect(u.x).toBeCloseTo(1100)
    expect(u.y).toBeCloseTo(1200)
  })

  it('zoomer ut til hele ruta får plass i den frie flata', () => {
    // 4000 m bred og 1000 m høy: 400 × 100 px ved skala 1 → bredden bestemmer.
    const u = ruteUtsnitt({ ...base, koord: [[0, 0], [4000, 1000]] })
    expect(u.targetScale).toBeCloseTo(300 / 400)
    // … og høyden bestemmer for ei rute som er høyere enn den er bred.
    const v = ruteUtsnitt({ ...base, koord: [[0, 0], [1000, 10000]] })
    expect(v.targetScale).toBeCloseTo(500 / 1000)
  })

  it('zoomer aldri INN: en kort rute beholder skalaen kartet står i', () => {
    const u = ruteUtsnitt({ ...base, koord: [[0, 0], [50, 80]], skala: 2 })
    expect(u.targetScale).toBe(2)
  })

  it('måler boksen i SKJERMENS akser når kartet er rotert', () => {
    // Ei rute rett østover er 2000 m bred. Med kartet dreid 90° står den
    // loddrett på skjermen, og da er det den frie HØYDEN som bestemmer.
    const koord = [[0, 0], [2000, 0]]
    const rett = ruteUtsnitt({ ...base, koord, rotDeg: 0 })
    const dreid = ruteUtsnitt({ ...base, koord, rotDeg: 90 })
    expect(rett.targetScale).toBeCloseTo(300 / 200)
    expect(dreid.targetScale).toBeCloseTo(500 / 200)
    // Midtpunktet er det samme stedet på kartet uansett rotasjon.
    expect(dreid.x).toBeCloseTo(1000)
    expect(dreid.y).toBeCloseTo(0)
  })

  it('tar både [x, y] og {x, y}, og hopper over punkter uten tall', () => {
    const u = ruteUtsnitt({ ...base, koord: [{ x: 0, y: 0 }, [NaN, 5], null, { x: 100, y: 200 }] })
    expect(u.x).toBeCloseTo(50)
    expect(u.y).toBeCloseTo(100)
  })

  it('svarer null uten rute eller uten flate', () => {
    expect(ruteUtsnitt({ ...base, koord: [] })).toBeNull()
    expect(ruteUtsnitt({ ...base, koord: null })).toBeNull()
    expect(ruteUtsnitt({ ...base, koord: [[0, 0]], friW: 0 })).toBeNull()
    expect(ruteUtsnitt({ ...base, koord: [[0, 0]], fit: 0 })).toBeNull()
  })
})

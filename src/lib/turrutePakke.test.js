import { describe, it, expect } from 'vitest'
import { kodeTurruteFlis, lesTurruteFlis } from './turrutePakke.js'

const linje = (o) => ({
  type: 'fot', merket: false, bat: false, lys: false, navn: null, ansvarlig: null,
  geometry: [{ lat: 59.9, lon: 10.5 }, { lat: 59.90123, lon: 10.50456 }, { lat: 59.903, lon: 10.51 }],
  ...o,
})

describe('turrutePakke', () => {
  it('rundtur bevarer type, flagg, navn og geometri', () => {
    const inn = [
      linje({ merket: true, navn: 'Eiksetra – Svarvestolen', ansvarlig: 'DNT Drammen og Omegn' }),
      linje({ bat: true, navn: 'Eiksetra – Svarvestolen' }),
      linje({ type: 'ski', lys: true, navn: 'Lysløypa på Åsen' }),
      linje({}),
    ]
    expect(lesTurruteFlis(kodeTurruteFlis(inn))).toEqual(inn)
  })

  it('like strenger står én gang i flisa', () => {
    const navn = 'Et langt rutenavn som gjentas på hvert strekk'
    const en = kodeTurruteFlis([linje({ navn })]).length
    const ti = kodeTurruteFlis(Array.from({ length: 10 }, () => linje({ navn }))).length
    expect(ti - en).toBeLessThan(9 * (navn.length - 5))
  })

  it('dropper ukjente typer og for korte linjer ved koding', () => {
    const ut = lesTurruteFlis(kodeTurruteFlis([
      linje({ type: 'sykkel' }), linje({ geometry: [{ lat: 60, lon: 10 }] }), linje({}),
    ]))
    expect(ut).toHaveLength(1)
  })

  it('kaster på feil magic', () => {
    expect(() => lesTurruteFlis(new Uint8Array([1, 2, 3]))).toThrow(/turrute-flis/)
  })
})

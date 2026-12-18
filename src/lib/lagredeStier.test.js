import { describe, it, expect } from 'vitest'
import {
  autoStiNavn, lagSti, sammeSti, stierForChat, tynnProfil, innholdsTall, stiAntallTittel, stiNaerPunkt,
} from './lagredeStier.js'

const NAA = new Date(2026, 11, 17).getTime()
const rute = { coordinates: [[0, 0], [100, 0], [100, 250]], lengthM: 350.4 }

describe('autoStiNavn', () => {
  it('bruker stedsnavnene i endene', () => {
    expect(autoStiNavn({ startSted: 'Sandtjern', maalSted: 'Vardåsen' })).toBe('Sandtjern → Vardåsen')
    expect(autoStiNavn({ startSted: 'Vardåsen', maalSted: 'Vardåsen', naa: NAA })).toBe('Sti til Vardåsen')
    expect(autoStiNavn({ naa: NAA })).toBe('Sti 17. des.')
  })
  it('rundtur får lengde', () => {
    expect(autoStiNavn({ isLoop: true, startSted: 'Kolsås', lengdeM: 6230 })).toBe('Runde fra Kolsås · 6,2 km')
  })
})

describe('lagSti', () => {
  it('lagrer geometri, tall og oppskrift', () => {
    const s = lagSti(rute, {
      start: { svgX: 0, svgY: 0 }, maal: { svgX: 100, svgY: 250 }, via: [{ svgX: 100, svgY: 0 }],
      climb: { ascent: 12.4, descent: 3.6 }, gangtidMin: 6, navn: 'A → B', naa: NAA, id: 'x',
    })
    expect(s).toMatchObject({
      id: 'x', navn: 'A → B', type: 'sti', lengthM: 350, stigningM: 12, fallM: 4, gangtidMin: 6, synlig: true,
    })
    expect(s.oppskrift.via).toHaveLength(1)
  })
  it('rundtur har mål = start', () => {
    const s = lagSti(rute, { isLoop: true, start: { svgX: 1, svgY: 2 }, naa: NAA })
    expect(s.type).toBe('rundtur')
    expect(s.oppskrift.maal).toEqual({ svgX: 1, svgY: 2 })
  })
})

describe('sammeSti', () => {
  it('kjenner igjen samme geometri og skiller en annen', () => {
    const a = lagSti(rute, { naa: NAA })
    expect(sammeSti(a, rute)).toBe(true)
    expect(sammeSti(a, { ...rute, lengthM: 500 })).toBe(false)
    expect(sammeSti(a, { coordinates: [[0, 0], [100, 250]], lengthM: 350 })).toBe(false)
  })
})

describe('stierForChat', () => {
  const tilWgs = (x, y) => ({ lat: 59 + y / 1e5, lon: 10 + x / 1e5 })
  const stier = [lagSti(rute, { naa: NAA, id: 'a', navn: 'Første' }), lagSti(rute, { naa: NAA, id: 'b', navn: 'Andre', isLoop: true })]
  it('lister stiene og gir profil bare for den valgte', () => {
    const ut = stierForChat(stier, {
      tilWgs,
      naermeste: () => ({ name: 'Vardåsen' }),
      valgtId: 'b',
      profilFor: () => ({ minElev: 100, maxElev: 180, samples: [{ distM: 0, elev: 100 }, { distM: 300, elev: 180 }] }),
    })
    expect(ut.antall).toBe(2)
    expect(ut.stier[0]).toMatchObject({ nr: 1, navn: 'Første', lengdeM: 350, start: { naermesteSted: 'Vardåsen' } })
    expect(ut.stier[0].profil).toBeUndefined()
    expect(ut.stier[1].maal).toBeUndefined()
    expect(ut.valgt).toMatchObject({ nr: 2, navn: 'Andre', hoyesteM: 180, lavesteM: 100 })
    expect(ut.valgt.profil).toEqual([{ km: 0, moh: 100 }, { km: 0.3, moh: 180 }])
  })
  it('ingen stier gir null', () => {
    expect(stierForChat([], { tilWgs })).toBeNull()
  })
})

describe('tynnProfil', () => {
  it('tar ett punkt per steg, og alltid det siste', () => {
    const s = Array.from({ length: 11 }, (_, i) => ({ distM: i * 100, elev: i }))
    expect(tynnProfil(s, 250).map((p) => p.km)).toEqual([0, 0.3, 0.6, 0.9, 1])
  })
})

describe('innholdsTall og titler', () => {
  it('teller stier og stedsmerker', () => {
    expect(innholdsTall({ stier: [{}, {}], annotations: [{ isomCode: '999' }, { isomCode: '201' }] }))
      .toEqual({ antallStier: 2, antallStedsmerker: 1 })
    expect(innholdsTall({})).toEqual({ antallStier: 0, antallStedsmerker: 0 })
    expect(stiAntallTittel(1)).toBe('1 lagret sti')
    expect(stiAntallTittel(3)).toBe('3 lagrede stier')
  })
})

describe('stiNaerPunkt', () => {
  const a = { id: 'a', coordinates: [[0, 0], [100, 0]] }
  const b = { id: 'b', coordinates: [[0, 30], [100, 30]] }
  it('tar den nærmeste innen toleransen, målt mot segmentet og ikke punktene', () => {
    expect(stiNaerPunkt([a, b], 50, 8, 20)?.id).toBe('a')
    expect(stiNaerPunkt([a, b], 50, 22, 20)?.id).toBe('b')
    expect(stiNaerPunkt([a, b], 50, 60, 20)).toBeNull()
  })
  it('ser ikke skjulte stier eller den som følges', () => {
    expect(stiNaerPunkt([{ ...a, synlig: false }, b], 50, 8, 25)?.id).toBe('b')
    expect(stiNaerPunkt([a, b], 50, 8, 25, { utenom: 'a' })?.id).toBe('b')
  })
  it('måler forbi endene til endepunktet', () => {
    expect(stiNaerPunkt([a], 110, 0, 20)?.id).toBe('a')
    expect(stiNaerPunkt([a], 130, 0, 20)).toBeNull()
  })
})

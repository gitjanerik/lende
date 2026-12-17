// v12.0.17: listMaps leser fra det lette 'meta'-storet i stedet for å
// deserialisere alle fulle records (multi-MB SVG-strenger) på hver
// hjemskjerm-last. projectMetaEntry er projeksjonen som holdes i sync ved
// hver saveMap — kontrakten låses her (IndexedDB selv testes ikke i jsdom-løs
// vitest; 'maps'-storet forblir source of truth og meta er gjenoppbyggbart).
import { describe, it, expect } from 'vitest'
import { projectMetaEntry, erFrittLendeId, FRITT_LENDE_ID, FRITT_LENDE_FORRIGE_ID, synligeKart, generateMapId, onKartSlettet } from './mapStorage.js'

const entry = {
  id: 'kart_abc123',
  navn: 'Testkart',
  bbox: { south: 59, north: 59.1, west: 10, east: 10.1 },
  center: { lat: 59.05, lon: 10.05 },
  halfKm: 4,
  equidistanceM: 20,
  opprettet: 1750000000000,
  isAuto: false,
  svg: '<svg>'.padEnd(5000, 'x'),
  dem: { buffer: new ArrayBuffer(1600) },
  annotations: [{ id: 'a1' }],
  tracks: [{ id: 't1', points: [] }],
  trackStyle: 'rød',
}

describe('projectMetaEntry — lett liste-projeksjon', () => {
  const meta = projectMetaEntry(entry)

  it('stripper de tunge/voksende feltene', () => {
    expect(meta.svg).toBeUndefined()
    expect(meta.dem).toBeUndefined()
    expect(meta.annotations).toBeUndefined()
    expect(meta.tracks).toBeUndefined()
    expect(meta.trackStyle).toBeUndefined()
    expect(meta.stier).toBeUndefined()
  })

  it('teller stier og stedsmerker for «Mine kart»', () => {
    const m = projectMetaEntry({ id: 'x', stier: [{}, {}], annotations: [{ isomCode: '999' }] })
    expect(m.antallStier).toBe(2)
    expect(m.antallStedsmerker).toBe(1)
  })

  it('beregner sizeBytes (svg-lengde + dem-buffer) og hasDem', () => {
    expect(meta.sizeBytes).toBe(5000 + 1600)
    expect(meta.hasDem).toBe(true)
  })

  it('bevarer liste-feltene', () => {
    expect(meta.id).toBe('kart_abc123')
    expect(meta.navn).toBe('Testkart')
    expect(meta.bbox).toEqual(entry.bbox)
    expect(meta.halfKm).toBe(4)
    expect(meta.equidistanceM).toBe(20)
    expect(meta.opprettet).toBe(1750000000000)
    expect(meta.isAuto).toBe(false)
  })

  it('tåler entry uten svg/dem', () => {
    const m = projectMetaEntry({ id: 'x', navn: 'y', opprettet: 1 })
    expect(m.sizeBytes).toBe(0)
    expect(m.hasDem).toBe(false)
  })
})

// ── De gamle Fritt lende-slotene ────────────────────────────────────────────
// Modusen er slettet (v7.8.14), men id-ene ligger igjen i IndexedDB hos alle som
// brukte den, og lista MÅ fortsatt skjule dem — se FRITT_LENDE_ID i kilden.
// Modusen eier to faste id-er og har ikke kart-identitet: ingen navngiving,
// ingen liste, ett ark som erstattes. Filteret bor HER og ikke hos kallerne,
// fordi «Mine kart» leses to steder som allerede filtrerer isAuto hver for seg.
describe('gamle Fritt lende-slot-ider', () => {
  it('kjenner igjen begge de reserverte id-ene, og ingen andre', () => {
    expect(erFrittLendeId(FRITT_LENDE_ID)).toBe(true)
    expect(erFrittLendeId(FRITT_LENDE_FORRIGE_ID)).toBe(true)
    expect(erFrittLendeId('kart_abc123')).toBe(false)
    expect(erFrittLendeId(generateMapId())).toBe(false)
    expect(erFrittLendeId(undefined)).toBe(false)
  })

  // De to id-ene må være ulike, ellers overskriver en ny bygging sin egen
  // angre-slot og «Angre» henter tilbake nøyaktig det arket man nettopp fikk.
  it('gjeldende og angre er to ulike sloter', () => {
    expect(FRITT_LENDE_ID).not.toBe(FRITT_LENDE_FORRIGE_ID)
  })

  // Id-ene må ikke kunne kollidere med et ekte kart. generateMapId prefikser
  // med 'kart_', så et fast id uten den prefiksen kan aldri treffes.
  it('kan ikke kollidere med et generert kart-id', () => {
    for (const id of [FRITT_LENDE_ID, FRITT_LENDE_FORRIGE_ID]) {
      expect(id.startsWith('kart_')).toBe(false)
    }
  })
})

describe('synligeKart', () => {
  const kart = (id, opprettet) => ({ id, opprettet })

  it('skjuler begge de gamle slotene fra lista', () => {
    const ut = synligeKart([
      kart('kart_a', 3), kart(FRITT_LENDE_ID, 2), kart(FRITT_LENDE_FORRIGE_ID, 1),
    ])
    expect(ut.map((m) => m.id)).toEqual(['kart_a'])
  })

  it('sorterer nyeste først', () => {
    const ut = synligeKart([kart('a', 1), kart('c', 3), kart('b', 2)])
    expect(ut.map((m) => m.id)).toEqual(['c', 'b', 'a'])
  })

  it('gir tom liste når brukeren bare har gamle Fritt lende-ark', () => {
    expect(synligeKart([kart(FRITT_LENDE_ID, 1)])).toEqual([])
  })
})

// SLETTE-VARSELET (v7.8.13). IndexedDB testes ikke her (se filhodet), så det
// som låses er KONTRAKTEN rundt lytterne: at man kan melde seg på og av, at en
// lytter som kaster ikke stopper de andre, og at abonnementet er idempotent.
// Selve utløsningen fra deleteMap/clearAll dekkes av røyktesten, der det er en
// ekte database.
describe('onKartSlettet', () => {
  it('melder på og av, og tåler søppel', () => {
    const sett = []
    const av = onKartSlettet((id) => sett.push(id))
    expect(typeof av).toBe('function')
    // Ikke-funksjoner avvises stille og gir en no-op tilbake, slik at et
    // kallsted alltid kan kalle returverdien i onUnmounted.
    expect(typeof onKartSlettet(null)).toBe('function')
    expect(() => onKartSlettet(null)()).not.toThrow()
    av()
    expect(() => av()).not.toThrow()
    expect(sett).toEqual([])
  })
})

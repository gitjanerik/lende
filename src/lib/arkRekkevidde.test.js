import { describe, it, expect } from 'vitest'
import {
  velgFliserIFlata, velgAutoRydding, autoFliserIBildet, INN_MARG, UT_MARG, RYDD_ETTER_MS,
} from './arkRekkevidde.js'

const F = 8000
// 4 × 4 celler; aktiv flis står i (0, 0) og er ikke med i `rekter`.
const ark = () => {
  const ut = []
  for (let rad = 0; rad < 4; rad++) for (let kol = 0; kol < 4; kol++) {
    if (rad || kol) ut.push({ id: `${kol}-${rad}`, x: kol * F, y: rad * F, w: F, h: F })
  }
  return ut
}
const midtI = (kol, rad, halv = 1000) => [kol * F + F / 2 - halv, rad * F + F / 2 - halv, kol * F + F / 2 + halv, rad * F + F / 2 + halv]

describe('velgFliserIFlata', () => {
  it('tar inn flisa under utsnittet og lar de fjerne stå ute', () => {
    const { inn, ut } = velgFliserIFlata({ utsnitt: midtI(3, 3), rekter: ark(), inne: new Set(), flisM: F })
    expect(inn).toEqual(['3-3'])
    expect(ut).toEqual([])
  })

  it('tar inn naboen når utsnittet er innen marginen, nærmest først', () => {
    const u = midtI(1, 1)
    u[2] = 2 * F - INN_MARG * F + 10
    const { inn } = velgFliserIFlata({ utsnitt: u, rekter: ark(), inne: new Set(), flisM: F })
    expect(inn[0]).toBe('1-1')
    expect(inn).toContain('2-1')
    expect(inn).not.toContain('3-1')
  })

  it('tar ut en flis først når den er lenger unna enn ut-marginen', () => {
    const inne = new Set(['1-0', '2-0', '3-0', '3-3'])
    const { ut } = velgFliserIFlata({ utsnitt: midtI(0, 0), rekter: ark(), inne, flisM: F })
    // Naboen 1-0 begynner 3 km fra utsnittet og står; 2-0 er 11 km unna.
    expect(UT_MARG).toBeGreaterThan(INN_MARG)
    expect(ut.sort()).toEqual(['2-0', '3-0', '3-3'])
  })

  it('en flis som nettopp kom inn går ikke ut av et lite drag tilbake', () => {
    const u = midtI(1, 1)
    u[2] = 2 * F - INN_MARG * F + 10
    const rekter = ark()
    const inne = new Set(velgFliserIFlata({ utsnitt: u, rekter, inne: new Set(), flisM: F }).inn)
    u[2] -= 2000
    expect(velgFliserIFlata({ utsnitt: u, rekter, inne, flisM: F }).ut).toEqual([])
  })

  it('oversikten holder hele arket', () => {
    const { inn, ut } = velgFliserIFlata({ utsnitt: [0, 0, 4 * F, 4 * F], rekter: ark(), inne: new Set(), flisM: F })
    expect(inn).toHaveLength(15)
    expect(ut).toEqual([])
  })

  it('et lite ark holdes helt, uansett utsnitt', () => {
    const rekter = ark().slice(0, 3)
    const { inn, ut } = velgFliserIFlata({ utsnitt: midtI(40, 40), rekter, inne: new Set([rekter[0].id]), flisM: F })
    expect(inn).toEqual([rekter[1].id, rekter[2].id])
    expect(ut).toEqual([])
  })

  it('uten et gyldig utsnitt tas ingenting ut', () => {
    const rekter = ark()
    const { inn, ut } = velgFliserIFlata({ utsnitt: [0, 0, 0, 0], rekter, inne: new Set(['3-3']), flisM: F })
    expect(inn).toHaveLength(14)
    expect(ut).toEqual([])
  })
})

describe('autoFliserIBildet', () => {
  it('gir bare auto-bygde fliser i selve utsnittet', () => {
    const rekter = ark().map((r) => ({ ...r, autoBygd: r.id === '1-1' || r.id === '3-3' }))
    expect(autoFliserIBildet({ utsnitt: midtI(1, 1), rekter })).toEqual(['1-1'])
    expect(autoFliserIBildet({ utsnitt: midtI(2, 2), rekter })).toEqual([])
  })
})

describe('velgAutoRydding', () => {
  const naa = 1e12
  const gammel = naa - RYDD_ETTER_MS - 1
  const rekter = (n, felt) => Array.from({ length: n }, (_, i) => ({ id: `f${i}`, ...felt(i) }))

  it('rører ingenting så lenge arket har luft til taket', () => {
    const r = rekter(8, () => ({ autoBygd: true, sistSett: gammel }))
    expect(velgAutoRydding({ rekter: r, tak: 16, naa })).toEqual([])
  })

  it('velger aldri en flis brukeren har bestilt', () => {
    const r = rekter(15, () => ({ sistSett: gammel }))
    expect(velgAutoRydding({ rekter: r, tak: 16, naa })).toEqual([])
    const blandet = rekter(15, (i) => ({ autoBygd: i === 4, sistSett: gammel }))
    expect(velgAutoRydding({ rekter: blandet, tak: 16, naa })).toEqual(['f4'])
  })

  it('velger ikke en auto-flis som nylig har stått i bildet', () => {
    const r = rekter(15, (i) => ({ autoBygd: true, sistSett: i < 3 ? gammel : naa - 1000 }))
    expect(velgAutoRydding({ rekter: r, tak: 16, naa })).toEqual(['f0', 'f1'])
  })

  it('tar de eldste først, og bare så mange som trengs', () => {
    const r = rekter(15, (i) => ({ autoBygd: true, sistSett: gammel - i }))
    // 16 fliser med aktiv, tak 16, luft 2 → to for mange.
    expect(velgAutoRydding({ rekter: r, tak: 16, naa })).toEqual(['f14', 'f13'])
  })

  it('en flis som aldri er sett regnes fra da den ble bygd', () => {
    const r = rekter(15, (i) => ({ autoBygd: true, opprettet: i === 0 ? gammel : naa }))
    expect(velgAutoRydding({ rekter: r, tak: 16, naa })).toEqual(['f0'])
  })
})

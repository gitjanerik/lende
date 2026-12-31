import { describe, it, expect } from 'vitest'
import {
  ringerFraPath, avstandTilFlate, finnStrandVann, velgVannStasjon, tempTekst,
  ringSenter, STRAND_VANN_MAKS_M,
} from './strandSok.js'

const firkant = (x, y, s) => [[[x, y], [x + s, y], [x + s, y + s], [x, y + s]]]

describe('ringerFraPath', () => {
  it('leser hver delsti som en ring og legger til forskyvningen', () => {
    const r = ringerFraPath('M0,0L10,0L10,10ZM20,20L30,20L30,30Z', 100, 200)
    expect(r).toHaveLength(2)
    expect(r[0][0]).toEqual([100, 200])
    expect(r[1][2]).toEqual([130, 230])
  })
})

describe('avstandTilFlate', () => {
  const sjo = { ringer: [...firkant(0, 0, 100), ...firkant(40, 40, 20)] }
  it('er 0 i vannet og målt til kanten utenfor', () => {
    expect(avstandTilFlate(sjo, 10, 10)).toBe(0)
    expect(avstandTilFlate(sjo, 130, 50)).toBeCloseTo(30)
  })
  it('regner en øy som land', () => {
    expect(avstandTilFlate(sjo, 50, 50)).toBeCloseTo(10)
  })
  it('lukker ikke en strek, og en strek har ikke noe inne i', () => {
    const elv = { linje: true, ringer: [[[0, 0], [100, 0], [100, 100]]] }
    expect(avstandTilFlate(elv, 0, 100)).toBeCloseTo(100)
    expect(avstandTilFlate(elv, 60, 10)).toBeCloseTo(10)
  })
})

describe('finnStrandVann', () => {
  const tjern = { navn: 'Semsvannet', ringer: firkant(0, 0, 100) }
  const fjernt = { navn: 'Langvann', ringer: firkant(1000, 0, 100) }
  it('velger vannet stranda ligger inntil', () => {
    expect(finnStrandVann(firkant(100, 40, 15), [fjernt, tjern])).toBe(tjern)
  })
  it('svarer null når ingen flate er nær nok', () => {
    expect(finnStrandVann(firkant(100 + STRAND_VANN_MAKS_M + 20, 40, 15), [tjern, fjernt])).toBeNull()
  })
  it('lar en navngitt innsjø vinne over sjøflata den ligger oppå', () => {
    const sjo = { navn: null, salt: true, ringer: firkant(-500, -500, 1000) }
    expect(finnStrandVann(firkant(50, 50, 5), [sjo, tjern])).toBe(tjern)
  })
})

describe('finnStrandVann mot en stor sjøflate', () => {
  const N = 4000
  const kyst = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * 2 * Math.PI
    const r = 1000 + 40 * Math.sin(37 * a)
    return [r * Math.cos(a), r * Math.sin(a)]
  })
  const strand = [Array.from({ length: 60 }, (_, i) => [1060 + (i % 8), i - 30])]

  it('leser hvert hjørne noen få ganger, ikke én gang per punkt på stranda', () => {
    let lest = 0
    const ring = new Proxy(kyst, {
      get(t, k) {
        if (typeof k === 'string' && /^\d+$/.test(k)) lest++
        return t[k]
      },
    })
    const sjo = { navn: null, salt: true, ringer: [ring] }
    expect(finnStrandVann(strand, [sjo])).toBe(sjo)
    expect(lest).toBeLessThan(6 * N)
  })

  it('vet at en strand langt inne i sjøflata ligger i vannet', () => {
    const sjo = { navn: null, salt: true, ringer: [kyst] }
    expect(finnStrandVann(firkant(0, 0, 10), [sjo])).toBe(sjo)
  })
})

describe('velgVannStasjon', () => {
  const flate = { ringer: firkant(0, 0, 100) }
  it('tar stasjonen i eller ved vannet, ikke en lenger unna', () => {
    const i = { x: 50, y: 50 }, ved = { x: 150, y: 50 }, langt = { x: 900, y: 50 }
    expect(velgVannStasjon([langt, ved, i], flate)).toBe(i)
    expect(velgVannStasjon([langt, ved], flate)).toBe(ved)
    expect(velgVannStasjon([langt], flate)).toBeNull()
  })
})

describe('tempTekst', () => {
  const naa = Date.parse('2026-07-01T12:00:00Z')
  it('skriver én desimal med komma', () => {
    expect(tempTekst({ value: 17.26, time: '2026-07-01T11:00:00Z' }, naa)).toBe('17,3 °C')
  })
  it('viser ikke en måling som er flere dager gammel', () => {
    expect(tempTekst({ value: 17, time: '2026-06-20T11:00:00Z' }, naa)).toBeNull()
  })
  it('tåler manglende verdi', () => {
    expect(tempTekst(null, naa)).toBeNull()
    expect(tempTekst({ value: null }, naa)).toBeNull()
  })
})

describe('ringSenter', () => {
  it('er midt i ringen', () => {
    expect(ringSenter(firkant(0, 0, 10))).toEqual({ x: 5, y: 5 })
  })
})

describe('strandLengde', () => {
  it('er største avstand mellom to hjørner, og skrives i meter eller km', async () => {
    const { strandLengde, lengdeTekst } = await import('./strandSok.js')
    expect(strandLengde([[[0, 0], [120, 0], [120, 10], [0, 10]]])).toBeCloseTo(Math.hypot(120, 10))
    expect(lengdeTekst(63.2)).toBe('63 m')
    expect(lengdeTekst(124)).toBe('120 m')
    expect(lengdeTekst(1440)).toBe('1,4 km')
    expect(lengdeTekst(0)).toBeNull()
  })
})

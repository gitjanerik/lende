import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { LANDEMERKER, MANGLER, GODKJENTE_LISENSER, landemerkerPaaArket, landemerkeVed, utenLandemerkehus, stedForLandemerke } from './register.js'
import { byggModell } from './modeller.js'

const OSLO = { minE: 595000, minN: 6641000, widthM: 5000, heightM: 5000 }

describe('registeret', () => {
  it.each(LANDEMERKER.map((l) => [l.id, l]))('%s har lisens som tillater kommersiell bruk, og full kreditering', (_, l) => {
    expect(GODKJENTE_LISENSER).toHaveProperty(l.lisens)
    expect(l.kommersiell).toBe(true)
    for (const k of ['navn', 'kort', 'by', 'skaper', 'kilde', 'kildeUrl', 'kreditering', 'endringer']) expect(l[k], k).toBeTruthy()
  })

  it('står i ATTRIBUTION.md, også det som mangler', () => {
    const tekst = readFileSync(new URL('../../../ATTRIBUTION.md', import.meta.url), 'utf8')
    for (const l of [...LANDEMERKER, ...MANGLER]) expect(tekst, l.navn).toContain(l.navn)
  })
})

describe('modellene', () => {
  it.each(LANDEMERKER.map((l) => [l.id, l]))('%s er hel, lett og like høy som i registeret', (id, l) => {
    const m = byggModell(id)
    for (const d of [m.form, m.detalj]) {
      expect(d.pos.every(Number.isFinite) && d.nor.every(Number.isFinite)).toBe(true)
      expect(d.col.every((v) => v >= 0 && v <= 1)).toBe(true)
      expect(d.nor.length).toBe(d.pos.length)
    }
    expect((m.form.pos.length + m.detalj.pos.length) / 9).toBeLessThan(6000)
    let topp = -Infinity
    for (let i = 2; i < m.form.pos.length; i += 3) topp = Math.max(topp, m.form.pos[i])
    expect(Math.abs(topp - l.bakke - l.hoyde)).toBeLessThan(10)
    for (let i = 0; i < m.form.pos.length; i += 3) {
      const [u, v] = [m.form.pos[i], m.form.pos[i + 1]], alle = l.fot.flat()
      expect(u > Math.min(...alle.map((p) => p[0])) - 3 && u < Math.max(...alle.map((p) => p[0])) + 3
        && v > Math.min(...alle.map((p) => p[1])) - 3 && v < Math.max(...alle.map((p) => p[1])) + 3, `${u}, ${v}`).toBe(true)
    }
  })
})

describe('plassering', () => {
  const ark = landemerkerPaaArket(OSLO)
  const slottet = ark.find((l) => l.id === 'slottet')

  it('finner landemerkene på arket, og ingen på et ark uten', () => {
    expect(slottet.x).toBeGreaterThan(1500)
    expect(landemerkerPaaArket({ ...OSLO, minE: 500000 })).toEqual([])
  })

  it('tar ikke med et bygg som er delt av arkkanten', () => {
    expect(landemerkerPaaArket({ ...OSLO, widthM: slottet.x }).some((l) => l.id === 'slottet')).toBe(false)
  })

  it('svarer på et trykk i bygget, men ikke 100 m unna', () => {
    const [x, y] = slottet.omriss[0][0]
    expect(landemerkeVed(x - 5, y, OSLO)?.id).toBe('slottet')
    expect(landemerkeVed(x - 200, y, OSLO)?.id).not.toBe('slottet')
  })

  it('fjerner huset under, men ikke naboen', () => {
    const naboen = [[10, 10], [20, 10], [20, 20], [10, 20]]
    expect(utenLandemerkehus([slottet.omriss[0], naboen], ark)).toEqual([naboen])
    expect(utenLandemerkehus([naboen], [])).toEqual([naboen])
  })

  it('gir et blikk som rommer bygget', () => {
    expect(stedForLandemerke(slottet)).toMatchObject({ landemerke: 'slottet', x: slottet.x, y: slottet.y })
  })
})

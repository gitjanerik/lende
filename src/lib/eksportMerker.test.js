import { describe, it, expect } from 'vitest'
import { byggEksportMerker, byggStiForklaring, stiLinje, limInnFoerSlutt } from './eksportMerker.js'

const sti = { navn: 'Sandtjern → Vardåsen', coordinates: [[0, 0], [100, 50], [200, 80]], lengthM: 6240, stigningM: 320 }

describe('eksportMerker', () => {
  it('tomt innhold gir ingenting', () => {
    expect(byggEksportMerker({ widthM: 4000 })).toBe('')
    expect(byggStiForklaring({ widthM: 4000 })).toBe('')
  })

  it('streken er i print-mm: 0,6 mm ved 1:10 000 er 6 m på et 4 km-ark', () => {
    const g = byggEksportMerker({ stier: [sti], widthM: 4000, scaleDenom: 10000 })
    expect(g).toContain('id="eksport-merker"')
    expect(g).toContain('stroke="#a626ff" stroke-width="6"')
    expect(g).toContain('M0 0L100 50L200 80')
    expect(g).toContain('>1</text>')
  })

  it('vokser med arket som kolofonen', () => {
    const g = byggEksportMerker({ stier: [sti], widthM: 8000, scaleDenom: 10000 })
    expect(g).toContain('stroke="#a626ff" stroke-width="12"')
  })

  it('en rundtur får ingen målring', () => {
    const vanlig = byggEksportMerker({ stier: [sti], widthM: 4000 })
    const runde = byggEksportMerker({ stier: [{ ...sti, type: 'rundtur' }], widthM: 4000 })
    expect((vanlig.match(/<circle/g) ?? []).length).toBe((runde.match(/<circle/g) ?? []).length + 2)
  })

  it('stedsmerker får dråpe og escapet navn, og står rett når arket roteres', () => {
    const g = byggEksportMerker({ merker: [{ x: 10, y: 20, label: 'Bål & benk' }], widthM: 4000, rotDeg: 3 })
    expect(g).toContain('translate(10 20) rotate(-3)')
    expect(g).toContain('Bål &amp; benk')
  })

  it('tegnforklaringen nummererer stiene i samme rekkefølge', () => {
    expect(stiLinje(sti)).toBe('Sandtjern → Vardåsen  ·  6,2 km  ·  ↑320 m')
    const f = byggStiForklaring({ stier: [sti, { navn: 'B', lengthM: 900 }], widthM: 4000 })
    expect(f).toContain('data-sti-forklaring')
    expect(f.indexOf('>1</text>')).toBeLessThan(f.indexOf('>2</text>'))
    expect(f).toContain('B  ·  0,9 km<')
  })

  it('limes inn før siste </svg>', () => {
    expect(limInnFoerSlutt('<svg><svg></svg></svg>', '<g/>')).toBe('<svg><svg></svg><g/></svg>')
    expect(limInnFoerSlutt('<svg></svg>', '')).toBe('<svg></svg>')
  })
})

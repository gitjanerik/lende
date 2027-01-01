import { describe, expect, it } from 'vitest'
import { parseHTML } from 'linkedom'
import { buildSvg } from './mapBuilder.js'
import { broMerke } from './broMerke.js'
import { bruAnslag, bruNavn, harNaal } from './nvdbBruer.js'
import { stibruerFraSvgEl, utenDoble } from './stibruer.js'

const svg = (inni) => parseHTML(`<body><svg viewBox="0 0 1000 1000">${inni}</svg></body>`).document.querySelector('svg')
const bro = (x0, x1, y, attr = '') => `<path d="M${x0} ${y - 2} L${x1} ${y - 2}"${attr}/><path d="M${x0} ${y + 2} L${x1} ${y + 2}"/>`
const lag = (inni) => `<g data-layer="bro" data-iso="509">${inni}</g>`
const vei = (isomCode, ...coordinates) => ({ isomCode, coordinates })

describe('broMerke', () => {
  const esc = (s) => s.replace(/"/g, '&quot;')
  it('skiller sti, traktorvei og resten, og tar med form og navn', () => {
    expect(broMerke({ highway: 'track' }, esc)).toBe(' data-bro="traktorvei"')
    expect(broMerke({ highway: 'residential' }, esc)).toBe(' data-bro="annet"')
    expect(broMerke({ railway: 'rail' }, esc)).toBe(' data-bro="annet"')
    expect(broMerke({ highway: 'path', 'bridge:structure': 'simple-suspension', 'bridge:name': 'A"b' }, esc))
      .toBe(' data-bro="sti" data-bro-form="heng" data-bro-navn="A&quot;b"')
  })
})

describe('stibruerFraSvgEl', () => {
  it('finner midtlinja mellom rekkverkene', () => {
    const [b] = stibruerFraSvgEl(svg(lag(bro(100, 130, 200, ' data-bro="sti"'))))
    expect(b.linje).toEqual([[100, 200, null], [130, 200, null]])
    expect(b).toMatchObject({ lengde: 30, x: 115, y: 200, kategori: 'Stibro', navngitt: false })
  })

  it('på et gammelt kart avgjør stien under, og veibroer er ute', () => {
    const el = svg(lag(bro(100, 110, 200) + bro(300, 310, 200) + bro(500, 510, 200) + bro(700, 710, 200)))
    const ut = stibruerFraSvgEl(el, [
      vei('506', [0, 200], [200, 200]), vei('503', [250, 200], [400, 200]), vei('504', [450, 200], [600, 200]),
      vei('506', [705, 100], [705, 300]),
    ])
    expect(ut.map((b) => [Math.round(b.x), b.kategori])).toEqual([[105, 'Stibro'], [505, 'Traktorbro']])
  })

  it('flytter broer i nabofliser, og teller en bro over kanten én gang', () => {
    const el = svg(lag(bro(990, 1010, 50, ' data-bro="sti"'))
      + `<svg x="1000" y="0">${lag(bro(-10, 10, 50, ' data-bro="sti"') + bro(40, 50, 60, ' data-bro="sti"'))}</svg>`)
    expect(stibruerFraSvgEl(el).map((b) => b.x)).toEqual([1000, 1045])
  })

  it('leser det mapBuilder skriver', () => {
    const way = (id, tags, lat) => ({ type: 'way', id, tags: { bridge: 'yes', ...tags }, geometry: [{ lat, lon: 10.4 }, { lat, lon: 10.4006 }] })
    const { svg: tekst } = buildSvg([
      way(1, { highway: 'path', 'bridge:structure': 'suspension', 'bridge:name': 'Hengebrua' }, 59.8),
      way(2, { highway: 'residential' }, 59.801),
    ], { south: 59.79, west: 10.39, north: 59.81, east: 10.41 })
    const el = parseHTML(`<body>${tekst}</body>`).document.querySelector('svg')
    const broer = stibruerFraSvgEl(el)
    expect(broer).toHaveLength(1)
    expect(broer[0]).toMatchObject({ navn: 'Hengebrua', form: 'heng', navngitt: true })
    expect(broer[0].lengde).toBeGreaterThan(30)
  })
})

describe('utenDoble', () => {
  const sti = (y = 200) => stibruerFraSvgEl(svg(lag(bro(100, 130, y, ' data-bro="sti"'))))
  const nvdb = (o) => ({ x: 115, y: 200, lengde: 32, bredde: 4, linje: [[99, 200, 5], [131, 200, 5]], ...o })
  it('den samme broen vises én gang, også når fortauet ligger på siden', () => {
    expect(utenDoble(sti(), [nvdb()])).toEqual([])
    expect(utenDoble(sti(206), [nvdb()])).toEqual([])
  })
  it('en bro ved siden av eller på tvers er en annen bro', () => {
    expect(utenDoble(sti(230), [nvdb()])).toHaveLength(1)
    expect(utenDoble(sti(), [nvdb({ linje: [[115, 180, 5], [115, 220, 5]] })])).toHaveLength(1)
  })
  it('vet ikke vegdatabanken hvor den går, tegnes kartets uten egen nål', () => {
    const [b] = utenDoble(sti(), [nvdb({ linje: null })])
    expect(b.utenNaal).toBe(true)
    expect(harNaal(b)).toBe(false)
  })
})

describe('på kortet', () => {
  it('sier at materialet er anslått, og kaller den ikke trebro', () => {
    const [b] = stibruerFraSvgEl(svg(lag(bro(100, 110, 200, ' data-bro="sti"'))))
    expect(bruAnslag(b)).toEqual(['materialet', 'bredden', 'høyden over bakken'])
    expect(bruNavn(b)).toBe('Enkel bro')
    expect(harNaal(b)).toBe(false)
  })
})

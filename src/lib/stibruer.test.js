import { describe, expect, it } from 'vitest'
import { parseHTML } from 'linkedom'
import { buildSvg } from './mapBuilder.js'
import { broMerke } from './broMerke.js'
import { bruAnslag, bruNavn, harNaal } from './nvdbBruer.js'
import { samleBruer, stibruerFraSvgEl, utenDoble } from './stibruer.js'

const svg = (inni) => parseHTML(`<body><svg viewBox="0 0 1000 1000">${inni}</svg></body>`).document.querySelector('svg')
const bro = (x0, x1, y, attr = '') => `<path d="M${x0} ${y - 2} L${x1} ${y - 2}"${attr}/><path d="M${x0} ${y + 2} L${x1} ${y + 2}"/>`
const lag = (inni) => `<g data-layer="bro" data-iso="509">${inni}</g>`
const vei = (isomCode, ...coordinates) => ({ isomCode, coordinates })

describe('broMerke', () => {
  const esc = (s) => s.replace(/"/g, '&quot;')
  it('skiller sti, traktorvei og resten, og tar med form og navn', () => {
    expect(broMerke({ highway: 'track' }, esc)).toBe(' data-bro="traktorvei"')
    expect(broMerke({ highway: 'residential' }, esc)).toBe(' data-bro="vei"')
    expect(broMerke({ railway: 'rail', name: 'Raumabanen' }, esc)).toBe(' data-bro="jernbane" data-bro-bane="Raumabanen"')
    expect(broMerke({ railway: 'tram', highway: 'residential' }, esc)).toBe(' data-bro="vei"')
    expect(broMerke({ railway: 'abandoned' }, esc)).toBe(' data-bro="vei"')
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

describe('baner', () => {
  const les = (inni, veier) => stibruerFraSvgEl(svg(lag(inni)), veier)
  const J = ' data-bro="jernbane"'

  it('deler av samme spor blir én bro, og nabospor blir spor på den', () => {
    const ut = les(bro(100, 150, 200, J) + bro(150, 200, 200, ' data-bro="jernbane" data-bro-navn="Elvebrua"') + bro(102, 198, 204.6, J) + bro(100, 200, 230, J))
    expect(ut).toHaveLength(2)
    expect(ut[0]).toMatchObject({ navn: 'Elvebrua', lengde: 100, kategori: 'Jernbanebru', spor: [-2.3, 2.3] })
    expect(ut[0].linje[0][1]).toBeCloseTo(202.3)
    expect(ut[1].spor).toEqual([0])
  })

  it('finner banen under på kart som skrev «annet», men lar veibroer og nye kart være', () => {
    const veier = [vei('515', [0, 200], [1000, 200]), vei('502', [0, 300], [1000, 300]), vei('506', [0, 400], [1000, 400]),
      { ...vei('515', [0, 600], [1000, 600]), tunnel: true }]
    const ut = les([200, 300, 400, 600].map((y) => bro(100, 130, y, ' data-bro="annet"')).join('') + bro(500, 530, 200) + bro(700, 730, 200, ' data-bro="vei"'), veier)
    expect(ut.map((b) => [b.kategori, b.x])).toEqual([['Jernbanebru', 115], ['Jernbanebru', 515]])
  })

  it('vegdatabanken gir navn og mål, kartet sier hvor broen går', () => {
    const kart = les(bro(100, 130, 200, J))
    const fra = { id: 7, navn: 'Storler', kategori: 'Jernbanebru', form: 'fagverk', lengde: 31, x: 116, y: 205, linje: [[115, 180, 5], [115, 220, 5]] }
    const annen = { ...fra, id: 8, x: 600 }
    const veibro = { ...fra, id: 9, kategori: 'Vegbru' }
    const ut = samleBruer(kart, [fra, annen, veibro])
    expect(ut.map((b) => b.id)).toEqual([8, 9, 7])
    expect(ut[2]).toMatchObject({ navn: 'Storler', form: 'fagverk', lengde: 31, linje: kart[0].linje, spor: [0] })
  })

  it('kjente broer treffes på stedet, med hvelvene i riktig ende', () => {
    const sor = [455267, 6906158], nord = [455276, 6906211]
    const el = (a, b) => svg(lag(`<path d="M${a} L${b}" data-bro="annet"/><path d="M${a} L${b}"/>`))
    const p = ([e, n]) => `${e - 455000} ${6907000 - n}`
    const les2 = (a, b) => stibruerFraSvgEl(el(p(a), p(b)), [vei('515', [267, 842], [276, 789])], { minE: 455000, minN: 6906000, heightM: 1000 })[0]
    expect(les2(sor, nord)).toMatchObject({ navn: 'Stuguflåtbrua', form: 'hvelv', hvelv: [10.6, 30], spenn: 30 })
    expect(les2(nord, sor).hvelv).toEqual([30, 10.6])
    expect(bruAnslag(les2(sor, nord))).toEqual(['bredden', 'høyden over bakken', 'pilarene'])
    expect(samleBruer([les2(sor, nord)], [{ id: 7, kategori: 'Jernbanebru', form: 'plate', x: 272, y: 816 }])).toHaveLength(1)
    expect(les(bro(100, 130, 200, J))[0].hvelv).toBeUndefined()
  })

  it('kortet kaller den jernbanebro og sier hva som er anslått', () => {
    const [b] = les(bro(100, 130, 200, J))
    expect(bruNavn(b)).toBe('Jernbanebro')
    expect(bruAnslag(b)).toEqual(['materialet', 'bredden', 'spennet', 'høyden over bakken', 'pilarene'])
    expect(harNaal(b)).toBe(true)
  })
})

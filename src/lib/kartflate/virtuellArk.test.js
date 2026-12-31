import { describe, it, expect } from 'vitest'
import { parseHTML } from 'linkedom'
import {
  boksFraD, elementBoks, trinnRegler, skriftTabell, indekserFlis, VirtuellArk, TRINN,
} from './virtuellArk.js'
import { buildIsomCss } from '../symbolizer.js'

const NS = 'http://www.w3.org/2000/svg'

function flis(innhold, css = '') {
  const d = parseHTML('<html><body></body></html>').document
  const rot = d.createElementNS(NS, 'svg')
  rot.setAttribute('viewBox', '0 0 4000 4000')
  // linkedom leser innerHTML som HTML, der `<path/>` ikke lukker seg selv.
  rot.innerHTML = `<defs></defs><style>${css}</style>${innhold.replace(/<(\w+)([^>]*)\/>/g, '<$1$2></$1>')}`
  return rot
}

const HELE = [0, 0, 4000, 4000]
const rekkefolge = (el) => [...el.children].map((c) => c.getAttribute('id'))

describe('boksFraD', () => {
  it('leser absolutte M/L, med og uten komma', () => {
    expect(boksFraD('M10,20L30,5L-4,8Z')).toEqual([-4, 5, 30, 20])
    expect(boksFraD('M5251.3 7090.3 L5265.4 7087.9')).toEqual([5251.3, 7087.9, 5265.4, 7090.3])
  })

  // Relative kommandoer og kurver kan ikke leses som koordinatpar. Da er «vet
  // ikke» riktig svar: en gjettet boks ville tatt stien ut av utsnittet.
  it('gir null for relative kommandoer og kurver', () => {
    expect(boksFraD('M10,20l5,5')).toBeNull()
    expect(boksFraD('M0,0C1,1 2,2 3,3')).toBeNull()
    expect(boksFraD('')).toBeNull()
  })
})

describe('elementBoks', () => {
  it('foretrekker data-bbox, og faller ellers tilbake på geometrien', () => {
    const rot = flis(`
      <path id="a" d="M0,0L1,1" data-bbox="100,200,300,400"/>
      <path id="b" d="M10,10L50,90"/>
      <g id="c" transform="translate(500,600) rotate(20)"><use href="#x"/></g>
      <text id="d" x="1000" y="1200">Vardåsen</text>
      <path id="e" d="M0,0c1,1 2,2 3,3"/>`)
    const boks = (id) => elementBoks(rot.querySelector(`#${id}`), { punktPad: 10, tegnM: 10 })
    expect(boks('a')).toEqual([100, 200, 300, 400])
    expect(boks('b')).toEqual([10, 10, 50, 90])
    expect(boks('c')).toEqual([490, 590, 510, 610])
    expect(boks('d')).toEqual([960, 1160, 1040, 1240])
    expect(boks('e')).toBeNull()
  })
})

describe('stilarket som kilde', () => {
  const css = buildIsomCss(undefined, new Map(), {})

  // Trinnene leses av arkets EGET stilark. En ny zoom-gate i symbolizeren som
  // ikke fanges her ville fortsatt virke — CSS-en skjuler elementet — men det
  // ville stå i DOM-en og koste, uten at noe sa fra.
  it('finner hver display:none-gate symbolizeren skriver', () => {
    const skrevet = [...css.matchAll(/:not\(\.zoom(?:-near|ed-in)\)[^{]*\{\s*display:\s*none/g)].length
    expect(skrevet).toBeGreaterThan(3)
    expect(trinnRegler(css)).toHaveLength(skrevet)
  })

  it('leser skriftstørrelsen per etikett og rang', () => {
    const tab = skriftTabell(css)
    expect(tab.get('*|')).toBeGreaterThan(0)
    expect(tab.get('stedsnavn|major')).toBeGreaterThan(tab.get('stedsnavn|minor'))
  })
})

describe('indekserFlis', () => {
  it('tømmer gruppene og lar skjelettet stå', () => {
    const rot = flis(`
      <g id="bakgrunn"><rect width="4000" height="4000"/></g>
      <g data-layer="kontur"><g data-iso="101"><path d="M0,0L9,9" data-bbox="0,0,9,9"/></g><g data-label="kontur-tall"><text x="5" y="5">100</text></g></g>
      <g data-layer="bom"><g transform="translate(40,40)"><use href="#s"/></g></g>`)
    const f = indekserFlis(rot, { id: 'a', breddeM: 4000, hoydeM: 4000 })
    expect(f.blader).toHaveLength(4)
    expect(rot.querySelectorAll('path, text, use, rect')).toHaveLength(0)
    expect(rot.querySelectorAll('g')).toHaveLength(5)
    expect(f.utenfor.map((e) => e.localName)).toEqual(['defs', 'style'])
  })

  it('arver zoom-trinn fra gruppa regelen treffer', () => {
    const css = '.isom-map:not(.zoom-near) [data-label="kontur-tall"] { display: none; }'
      + '.isom-map:not(.zoomed-in) [data-rank="fylke"] { display: none; }'
    const rot = flis(`
      <g data-layer="kontur"><g data-label="kontur-tall"><text x="5" y="5">100</text></g></g>
      <g data-layer="navn"><text x="9" y="9" data-label="stedsnavn" data-rank="fylke">Asker</text><text x="1" y="1" data-label="stedsnavn">Dal</text></g>`, css)
    const f = indekserFlis(rot, { id: 'a', breddeM: 4000, hoydeM: 4000 })
    expect(f.blader.map((b) => b.trinn)).toEqual([TRINN.naer, TRINN.mellom, TRINN.fjern])
  })

  it('kjenner navn fra tall, og leser navnet uten høyden i en toppgruppe', () => {
    const rot = flis(`
      <g data-layer="navn">
        <g transform="translate(100,100)"><use href="#p"/><text data-label="peak" data-score="71">Blåfjell<tspan data-label="peak-ele">335</tspan></text></g>
        <text x="5" y="5" data-label="vann-tall">97</text>
        <text x="900" y="900" data-label="stedsnavn" data-rank="mid">Heggedal</text>
      </g>`)
    const f = indekserFlis(rot, { id: 'a', breddeM: 4000, hoydeM: 4000 })
    const navn = f.blader.map((b) => b.navn && [b.navn.tekst, b.navn.score, b.navn.gruppe, b.navn.iGruppe])
    expect(navn).toEqual([['Blåfjell', 71, 'priority', true], null, ['Heggedal', 55, 'quota', false]])
  })
})

describe('VirtuellArk', () => {
  function ark(innhold, css) {
    const rot = flis(innhold, css)
    const a = new VirtuellArk()
    a.leggTil(indekserFlis(rot, { id: 'a', breddeM: 4000, hoydeM: 4000 }))
    return { a, rot }
  }

  it('monterer bare det som ligger i utsnittet', () => {
    const { a, rot } = ark(`<g data-layer="sti">
      <path id="n" d="M0,0L1,1" data-bbox="100,100,200,200"/>
      <path id="f" d="M0,0L1,1" data-bbox="3000,3000,3100,3100"/></g>`)
    const r = a.oppdater({ indre: [0, 0, 500, 500] })
    expect(r).toMatchObject({ inn: 1, montert: 1, totalt: 2 })
    expect(rekkefolge(rot.querySelector('[data-layer="sti"]'))).toEqual(['n'])
  })

  // Hele poenget med hysteresen: et blad rett utenfor `indre` skal ikke ut og
  // inn igjen for hver piksel man panorerer.
  it('holder på et montert blad til det er forbi den ytre grensa', () => {
    const { a } = ark('<g data-layer="sti"><path d="M0,0L1,1" data-bbox="100,100,200,200"/></g>')
    a.oppdater({ indre: [0, 0, 500, 500] })
    expect(a.oppdater({ indre: [600, 600, 900, 900], ytre: [50, 50, 1500, 1500] }).montert).toBe(1)
    expect(a.oppdater({ indre: [600, 600, 900, 900], ytre: [300, 300, 1500, 1500] }).montert).toBe(0)
  })

  // Dokumentrekkefølgen er tegnerekkefølgen. Stien skrives som alle kantene
  // først og alle fyllene etterpå, og bladene kommer inn i vilkårlig rekkefølge
  // etter hvert som man panorerer.
  it('setter bladene inn på sin opprinnelige plass, uansett rekkefølge de kommer i', () => {
    const { a, rot } = ark(`<g data-layer="sti">
      <path id="k1" class="casing" d="M0,0" data-bbox="100,100,200,200"/>
      <path id="k2" class="casing" d="M0,0" data-bbox="1100,100,1200,200"/>
      <g id="under"><path id="u1" d="M0,0" data-bbox="2100,100,2200,200"/></g>
      <path id="f1" d="M0,0" data-bbox="100,100,200,200"/>
      <path id="f2" d="M0,0" data-bbox="1100,100,1200,200"/></g>`)
    const sti = rot.querySelector('[data-layer="sti"]')
    a.oppdater({ indre: [1000, 0, 1500, 500], ytre: HELE })
    expect(rekkefolge(sti)).toEqual(['k2', 'under', 'f2'])
    a.oppdater({ indre: [0, 0, 500, 500], ytre: HELE })
    expect(rekkefolge(sti)).toEqual(['k1', 'k2', 'under', 'f1', 'f2'])
  })

  // Et stort nytt utsnitt skal ikke monteres i ett bilde: det som står i
  // `kjerne` (skjermen) kommer alltid, resten porsjoneres.
  it('porsjonerer monteringen utenfor kjernen og sier hvor mye som står igjen', () => {
    const { a, rot } = ark(`<g data-layer="sti">
      <path id="a" d="M0,0" data-bbox="100,100,200,200"/>
      <path id="b" d="M0,0" data-bbox="150,150,250,250"/>
      <path id="c" d="M0,0" data-bbox="1100,100,1200,200"/>
      <path id="d" d="M0,0" data-bbox="2100,100,2200,200"/>
      <path id="e" d="M0,0" data-bbox="3100,100,3200,200"/></g>`)
    const sti = rot.querySelector('[data-layer="sti"]')
    const forste = a.oppdater({ indre: HELE, kjerne: [0, 0, 500, 500], maksInn: 1 })
    expect(forste).toMatchObject({ inn: 2, rest: 3, montert: 2 })
    expect(rekkefolge(sti)).toEqual(['a', 'b'])
    expect(forste.nye.map((b) => b.el.getAttribute('id')).sort()).toEqual(['a', 'b'])
    expect(a.oppdater({ indre: HELE, kjerne: [0, 0, 500, 500], maksInn: 2 })).toMatchObject({ inn: 2, rest: 1 })
    expect(a.oppdater({ indre: HELE, kjerne: [0, 0, 500, 500], maksInn: 2 })).toMatchObject({ inn: 1, rest: 0 })
    expect(rekkefolge(sti)).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  // Et vridd utsnitt har en akse-rett boks som er opptil dobbelt så stor som
  // skjermen. `innenfor` slipper bare inn det som faktisk ligger i utsnittet,
  // men et blad som alt står montert blir stående til det er forbi `ytre`.
  it('snevrer inn monteringen med `innenfor`, uten å kaste det som alt står', () => {
    const { a, rot } = ark(`<g data-layer="sti">
      <path id="a" d="M0,0" data-bbox="100,100,200,200"/>
      <path id="b" d="M0,0" data-bbox="1100,100,1200,200"/></g>`)
    const sti = rot.querySelector('[data-layer="sti"]')
    a.oppdater({ indre: HELE, innenfor: (b) => b.minX < 500 })
    expect(rekkefolge(sti)).toEqual(['a'])
    a.oppdater({ indre: HELE, innenfor: (b) => b.minX > 500 })
    expect(rekkefolge(sti)).toEqual(['a', 'b'])
    a.oppdater({ indre: HELE, ytre: [1000, 0, 4000, 4000], innenfor: (b) => b.minX > 500 })
    expect(rekkefolge(sti)).toEqual(['b'])
  })

  it('tar ut det zoom-trinnet skjuler, og henter det inn igjen', () => {
    const { a } = ark(
      '<g data-layer="kontur"><g data-label="kontur-tall"><text x="50" y="50">100</text></g><path d="M0,0L9,9"/></g>',
      '.isom-map:not(.zoom-near) [data-label="kontur-tall"] { display: none; }',
    )
    expect(a.oppdater({ indre: HELE, trinn: TRINN.mellom }).montert).toBe(1)
    expect(a.oppdater({ indre: HELE, trinn: TRINN.naer }).montert).toBe(2)
    expect(a.oppdater({ indre: HELE, trinn: TRINN.fjern }).montert).toBe(1)
  })

  it('monterer ikke lag som er slått av, og respekterer grupper arket selv skjuler', () => {
    const { a, rot } = ark(`
      <g data-layer="sti"><path d="M0,0L9,9"/></g>
      <g data-layer="skog"><path d="M0,0L9,9"/></g>
      <g data-label="dem-topp" style="display:none"><text x="5" y="5">360</text></g>`)
    a.settLag(new Set(['sti']), ['sti', 'skog'])
    expect(a.oppdater({ indre: HELE }).montert).toBe(1)
    expect(rot.querySelector('[data-layer="skog"]').getAttribute('style')).toBe('display:none')
    a.settLag(new Set(['sti', 'skog']), ['sti', 'skog'])
    expect(a.oppdater({ indre: HELE }).montert).toBe(2)
    expect(rot.querySelector('[data-layer="skog"]').hasAttribute('style')).toBe(false)
  })

  // Det som leser HELE arket (3D, eksport) skal finne det den gamle flata
  // hadde i DOM-en: alt, med det avslåtte skjult — ikke borte.
  it('monterer også avslåtte lag og navn med `helt`, skjult, og slipper dem igjen', () => {
    const { a, rot } = ark(`
      <g data-layer="sti"><path d="M0,0L9,9"/></g>
      <g data-layer="skog"><path id="teig" d="M0,0L9,9"/></g>
      <g data-layer="vann"><text id="tall" x="5" y="5" data-label="vann-navn">Vatnet</text></g>`)
    a.settLag(new Set(['sti', 'vann']), ['sti', 'skog', 'vann', 'navn'])
    expect(a.oppdater({ indre: HELE }).montert).toBe(1)
    expect(a.oppdater({ indre: HELE, helt: true }).montert).toBe(3)
    expect(rot.querySelector('#teig').closest('[data-layer]').getAttribute('style')).toBe('display:none')
    expect(rot.querySelector('#tall').getAttribute('style')).toBe('display:none')
    const navn = [...a.montert].find((b) => b.el.id === 'tall')
    a.slippHelt()
    expect(a.oppdater({ indre: HELE }).montert).toBe(1)
    expect(navn.el.hasAttribute('style')).toBe(false)
  })

  it('lar navnevelgeren avgjøre: løse navn tas ut, navn i en symbolgruppe skjules med klasse', () => {
    const { a, rot } = ark(`<g data-layer="navn">
      <g id="topp" transform="translate(100,100)"><use href="#p"/><text data-label="peak">Blåfjell</text></g>
      <text id="sted" x="300" y="300" data-label="stedsnavn">Heggedal</text></g>`)
    a.oppdater({ indre: HELE, velgNavn: () => new Set() })
    expect(rekkefolge(rot.querySelector('[data-layer="navn"]'))).toEqual(['topp'])
    expect(rot.querySelector('#topp text').classList.contains('name-lod-off')).toBe(true)
    a.oppdater({ indre: HELE, velgNavn: (k) => new Set(k) })
    expect(rekkefolge(rot.querySelector('[data-layer="navn"]'))).toEqual(['topp', 'sted'])
    expect(rot.querySelector('#topp text').classList.contains('name-lod-off')).toBe(false)
  })

  // Oversikten: et punktsymbol er to transform-noder for nettleseren, og hver
  // av dem koster for hvert bilde kartlaget flytter seg.
  it('holder punktsymboler under `minst.symbolMm` ute, og slipper dem inn igjen', () => {
    const { a, rot } = ark(`<g data-layer="bom">
      <g id="liten" transform="translate(100,100)"><use href="#s" x="-0.8mm" y="-0.8mm" width="1.6mm" height="1.6mm"/></g>
      <g id="stor" transform="translate(300,300)"><use href="#s" x="-3.6mm" y="-3.6mm" width="7.2mm" height="7.2mm"/></g>
      <g id="skilt" transform="translate(500,500)"><rect width="9" height="9"/><text>E18</text></g></g>`)
    const lag = () => rekkefolge(rot.querySelector('[data-layer="bom"]'))
    a.oppdater({ indre: HELE, minst: { symbolMm: 4 } })
    expect(lag()).toEqual(['stor', 'skilt'])
    a.oppdater({ indre: HELE })
    expect(lag()).toEqual(['liten', 'stor', 'skilt'])
  })

  it('holder streker kortere enn `minst.storM` ute, men ikke det den ikke kan måle', () => {
    const { a, rot } = ark(`<g data-layer="stupkant">
      <path id="kort" d="M100,100L130,120"/>
      <path id="lang" d="M100,100L900,120"/>
      <path id="kurve" d="M0,0C1,1 2,2 3,3"/></g>`)
    a.oppdater({ indre: HELE, minst: { storM: 50 } })
    expect(rekkefolge(rot.querySelector('[data-layer="stupkant"]'))).toEqual(['lang', 'kurve'])
  })

  // Uten slakken ville et symbol rett på grensa blinket for hver piksel
  // fingrene flytter seg under en knip.
  it('lar det som står montert stå til det er godt under grensa', () => {
    const { a, rot } = ark('<g data-layer="stupkant"><path id="p" d="M0,0L100,0"/></g>')
    const inne = () => rekkefolge(rot.querySelector('[data-layer="stupkant"]')).length === 1
    a.oppdater({ indre: HELE, minst: { storM: 110 } })
    expect(inne()).toBe(false)
    a.oppdater({ indre: HELE, minst: { storM: 90 } })
    expect(inne()).toBe(true)
    a.oppdater({ indre: HELE, minst: { storM: 110 } })
    expect(inne()).toBe(true)
    a.oppdater({ indre: HELE, minst: { storM: 130 } })
    expect(inne()).toBe(false)
  })

  it('holder detaljlagene ute i oversikten, og resten inne', () => {
    const p = (id) => `<path id="${id}" d="M100,100L900,900"/>`
    const { a, rot } = ark(`<g data-layer="vei-stor">${p('riksvei')}</g><g data-layer="vei-liten">${p('gate')}</g>
      <g data-layer="sti" data-iso="505">${p('sti')}</g><g data-layer="sti" data-iso="507">${p('tråkk')}</g>`)
    const inne = () => [...rot.querySelectorAll('path')].map((e) => e.getAttribute('id'))
    a.oppdater({ indre: HELE, minst: { oversikt: true } })
    expect(inne()).toEqual(['riksvei', 'sti'])
    a.oppdater({ indre: HELE })
    expect(inne()).toEqual(['riksvei', 'gate', 'sti', 'tråkk'])
    a.oppdater({ indre: HELE, minst: { oversikt: true } })
    expect(inne()).toEqual(['riksvei', 'sti'])
    expect(a.tett).toBe(false)
  })

  // Det som viker for et overlegg uten å være et navn. Tallet på en navnløs
  // topp skjules alene: symbolet er det man navigerer etter.
  it('lar `dekket` holde skilt og småbygg ute, og skjuler bare tallet på en topp', () => {
    const { a, rot } = ark(`<g data-layer="veinummer">
      <g id="skilt" transform="translate(100,100)"><rect width="9" height="9"/><text data-label="veinummer">E18</text></g></g>
      <g data-layer="bygning" data-iso="521"><path id="hytte" d="M300,300L310,300L310,310Z"/></g>
      <g data-layer="topp">
      <g id="topp" transform="translate(500,500)"><use href="#p"/><text x="2mm" y="1.4mm" data-label="peak-ele">472</text></g></g>
      <g data-layer="sti"><path id="sti" d="M0,0L900,900"/></g>`)
    const inne = (id) => !!rot.querySelector(`#${id}`)
    const sett = []
    a.oppdater({ indre: HELE, dekket: (b) => { sett.push(b.el.getAttribute('id')); return true } })
    expect([inne('skilt'), inne('hytte'), inne('topp'), inne('sti')]).toEqual([false, false, true, true])
    expect(rot.querySelector('#topp text').classList.contains('name-lod-off')).toBe(true)
    expect(new Set(sett)).toEqual(new Set(['skilt', 'hytte', 'topp']))

    a.oppdater({ indre: HELE, dekket: () => false })
    expect([inne('skilt'), inne('hytte')]).toEqual([true, true])
    expect(rot.querySelector('#topp text').classList.contains('name-lod-off')).toBe(false)

    a.oppdater({ indre: HELE, dekket: (b) => b.el.getAttribute('id') === 'hytte' })
    expect([inne('skilt'), inne('hytte')]).toEqual([true, false])
    expect(a.oppdater({ indre: HELE }).montert).toBe(4)
  })

  it('gir småbygg `helt`, så de bare viker når de ligger helt under', () => {
    const rot = flis(`<g data-layer="bygning" data-iso="521"><path id="hytte" d="M300,300L320,300L320,310Z"/></g>
      <g data-layer="parkering"><g id="p" transform="translate(100,100)"><use href="#p"/></g></g>`)
    const { blader } = indekserFlis(rot, { breddeM: 4000, hoydeM: 4000 })
    const viker = Object.fromEntries(blader.map((b) => [b.el.getAttribute('id'), b.viker]))
    expect(viker.hytte).toMatchObject({ x: 310, y: 305, bw: 20, bh: 10, helt: true })
    expect(viker.p).toMatchObject({ x: 100, y: 100, helt: false })
  })

  it('tar en flis ut av indeksen uten å røre de andre', () => {
    const { a, rot } = ark('<g data-layer="sti"><path id="egen" d="M0,0L9,9"/></g>')
    const nabo = flis('<g data-layer="sti"><path id="nabo" d="M0,0L9,9"/></g>')
    a.leggTil(indekserFlis(nabo, { id: 'b', dx: 4000, breddeM: 4000, hoydeM: 4000 }))
    const alt = [0, 0, 8000, 4000]
    expect(a.oppdater({ indre: alt })).toMatchObject({ montert: 2, totalt: 2 })
    expect(a.fjern('b')).toBe(true)
    expect(a.fjern('b')).toBe(false)
    expect(a.oppdater({ indre: alt })).toMatchObject({ inn: 0, montert: 1, totalt: 1 })
    expect(rekkefolge(rot.querySelector('[data-layer="sti"]'))).toEqual(['egen'])
  })
})

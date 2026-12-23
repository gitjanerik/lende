import { describe, it, expect } from 'vitest'
import { parseHTML } from 'linkedom'
import { klippTilArket, STI_ISO_KODER, STI_SELEKTOR, ARK_KLIPP_ID } from './kartVert.js'

const NS = 'http://www.w3.org/2000/svg'

function ark(innhold = '', viewBox = '0 0 2000 2000') {
  const doc = parseHTML('<html><body></body></html>').document
  const svg = doc.createElementNS(NS, 'svg')
  if (viewBox) svg.setAttribute('viewBox', viewBox)
  svg.innerHTML = innhold
  return { svg, doc }
}

describe('klippTilArket', () => {
  // Flatene klippes ikke av byggeren, og roten har overflow: visible for
  // naboflisene — uten klippet dekket arkets skog relieffet i naboflisa.
  it('klipper hvert lag til arket og lar dem stå som direkte barn av rota', () => {
    const { svg, doc } = ark('<defs></defs><style></style><g data-layer="skog"></g><g data-layer="vann"></g>')
    klippTilArket(svg, doc)
    const rekt = svg.querySelector(`#${ARK_KLIPP_ID} rect`)
    expect(['x', 'y', 'width', 'height'].map((k) => rekt.getAttribute(k))).toEqual(['0', '0', '2000', '2000'])
    expect(svg.querySelectorAll('defs').length).toBe(1)
    for (const lag of svg.querySelectorAll('[data-layer]')) {
      expect(lag.getAttribute('clip-path')).toBe(`url(#${ARK_KLIPP_ID})`)
      expect(lag.parentNode).toBe(svg)
    }
    expect(svg.querySelector('style').hasAttribute('clip-path')).toBe(false)
  })

  it('lager <defs> når arket ikke har en, og setter den først', () => {
    const { svg, doc } = ark('<g data-layer="skog"></g>')
    klippTilArket(svg, doc)
    expect(svg.firstElementChild.localName).toBe('defs')
    expect(svg.querySelector(`defs > #${ARK_KLIPP_ID}`)).not.toBe(null)
  })

  it('rører ikke et lag som alt har et klipp, og bare lagene det får', () => {
    const { svg, doc } = ark('<g id="a" clip-path="url(#eget)"></g><g id="b"></g><g id="c"></g>')
    klippTilArket(svg, doc, [svg.querySelector('#a'), svg.querySelector('#b')])
    expect(svg.querySelector('#a').getAttribute('clip-path')).toBe('url(#eget)')
    expect(svg.querySelector('#b').getAttribute('clip-path')).toBe(`url(#${ARK_KLIPP_ID})`)
    expect(svg.querySelector('#c').hasAttribute('clip-path')).toBe(false)
  })

  it('gjør ingenting uten en brukbar viewBox', () => {
    for (const vb of [null, '0 0 0 2000', 'tull']) {
      const { svg, doc } = ark('<g data-layer="skog"></g>', vb)
      klippTilArket(svg, doc)
      expect(svg.querySelector(`#${ARK_KLIPP_ID}`)).toBe(null)
      expect(svg.querySelector('g').hasAttribute('clip-path')).toBe(false)
    }
  })
})

describe('STI_SELEKTOR', () => {
  it('treffer routbare sti-lag på alle ISOM-kodene, og ikke annet', () => {
    expect(ark('<g data-layer="vann"></g><path data-iso="401"/>').svg.querySelector(STI_SELEKTOR)).toBe(null)
    for (const kode of STI_ISO_KODER) {
      expect(ark(`<path data-iso="${kode}"/>`).svg.querySelector(STI_SELEKTOR), `ISOM ${kode}`).not.toBe(null)
    }
  })
})

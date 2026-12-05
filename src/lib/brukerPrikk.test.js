import { describe, it, expect, beforeEach } from 'vitest'
import { parseHTML } from 'linkedom'
import { tegnBrukerPrikk, PRIKK_BLA, PULS_VARIGHET_MS } from './brukerPrikk.js'

const NS = 'http://www.w3.org/2000/svg'
let doc, layer
const px = (n) => n * 2   // 1 CSS-px = 2 brukerenheter

beforeEach(() => {
  doc = parseHTML('<html><body></body></html>').document
  const svg = doc.createElementNS(NS, 'svg')
  layer = doc.createElementNS(NS, 'g')
  svg.appendChild(layer)
  doc.body.appendChild(svg)
})

const prikk = () => layer.querySelector('[data-prikk]')
const nese = () => layer.querySelector('[data-kurs]')
const puls = () => layer.querySelector('.bruker-puls')

describe('tegnBrukerPrikk', () => {
  it('tegner skive, kontur og prikk — med prikken øverst', () => {
    tegnBrukerPrikk(layer, { x: 100, y: 200, accuracyM: 30, pxToUserUnits: px })
    const barn = [...layer.children]
    expect(barn).toHaveLength(3)
    expect(barn[0].getAttribute('fill')).toBe('rgba(37, 99, 235, 0.12)')
    // Konturen ligger UTENFOR prikkens hvite ring — den er kontrast mot lys
    // kartbunn, ikke pynt.
    expect(Number(barn[1].getAttribute('r'))).toBeGreaterThan(
      Number(barn[2].getAttribute('r')) + Number(barn[2].getAttribute('stroke-width')) / 2 - 1e-9)
    expect(barn[2]).toBe(prikk())
    expect(barn[2].getAttribute('fill')).toBe(PRIKK_BLA)
    expect(barn[2].getAttribute('cx')).toBe('100')
    expect(barn[2].getAttribute('cy')).toBe('200')
  })

  it('prikken er minst 18 px bred, og 23 px med ring og kontur', () => {
    tegnBrukerPrikk(layer, { x: 0, y: 0, accuracyM: 30, pxToUserUnits: px })
    const r = Number(prikk().getAttribute('r'))
    const ring = Number(prikk().getAttribute('stroke-width'))
    expect(r * 2).toBeGreaterThanOrEqual(px(18))
    expect((r + ring / 2) * 2).toBeGreaterThanOrEqual(px(21))
  })

  it('tømmer laget først, så prikken ikke hoper seg opp', () => {
    tegnBrukerPrikk(layer, { x: 1, y: 1, accuracyM: 30, pxToUserUnits: px })
    tegnBrukerPrikk(layer, { x: 2, y: 2, accuracyM: 30, pxToUserUnits: px })
    expect(layer.children).toHaveLength(3)
  })

  it('tømmer laget og tegner ingenting uten posisjon', () => {
    tegnBrukerPrikk(layer, { x: 1, y: 1, accuracyM: 30, pxToUserUnits: px })
    tegnBrukerPrikk(layer, { x: null, y: null, accuracyM: 30, pxToUserUnits: px })
    expect(layer.children).toHaveLength(0)
  })

  // Dårlig GPS skal ikke sprenge skiva utover halve skjermen.
  it('klamper skiva mellom 16 og 36 CSS-px radius', () => {
    const ringR = (acc) => {
      tegnBrukerPrikk(layer, { x: 0, y: 0, accuracyM: acc, pxToUserUnits: px })
      return Number(layer.children[0].getAttribute('r'))
    }
    expect(ringR(5000)).toBe(px(36))
    expect(ringR(2)).toBe(px(16))
    expect(ringR(50)).toBe(50)
  })

  it('bruker 30 m som fallback når nøyaktighet mangler', () => {
    tegnBrukerPrikk(layer, { x: 0, y: 0, accuracyM: null, pxToUserUnits: (n) => n })
    expect(Number(layer.children[0].getAttribute('r'))).toBe(30)
  })

  it('skalerer strekbredder med samme omregner som radius', () => {
    tegnBrukerPrikk(layer, { x: 0, y: 0, accuracyM: 30, pxToUserUnits: px })
    expect(Number(prikk().getAttribute('stroke-width'))).toBe(px(3))
    expect(Number(layer.children[0].getAttribute('stroke-width'))).toBe(px(1))
  })

  describe('kurs-nesa', () => {
    it('tegnes ikke uten kurs — stillstand har ingen retning', () => {
      tegnBrukerPrikk(layer, { x: 0, y: 0, pxToUserUnits: px })
      expect(nese()).toBeNull()
      tegnBrukerPrikk(layer, { x: 0, y: 0, pxToUserUnits: px, kursDeg: NaN })
      expect(nese()).toBeNull()
    })

    it('peker mot nord i hvile og dreies med kursen rundt prikken', () => {
      tegnBrukerPrikk(layer, { x: 10, y: 20, pxToUserUnits: px, kursDeg: 90 })
      const n = nese()
      expect(n.getAttribute('transform')).toBe('rotate(90 10 20)')
      // Spissen ligger OVER prikken (mindre y) og utenfor den hvite ringen.
      const [, mx, my] = /^M([-\d.]+),([-\d.]+)/.exec(n.getAttribute('d'))
      expect(Number(mx)).toBe(10)
      expect(20 - Number(my)).toBeGreaterThan(px(9 + 3))
    })

    it('ligger under prikken i tegnerekkefølgen', () => {
      tegnBrukerPrikk(layer, { x: 0, y: 0, pxToUserUnits: px, kursDeg: 0 })
      const barn = [...layer.children]
      expect(barn.indexOf(nese())).toBeLessThan(barn.indexOf(prikk()))
    })
  })

  describe('pulsen', () => {
    it('tegnes bare mens den varer', () => {
      tegnBrukerPrikk(layer, { x: 0, y: 0, pxToUserUnits: px })
      expect(puls()).toBeNull()
      tegnBrukerPrikk(layer, { x: 0, y: 0, pxToUserUnits: px, pulsAlderMs: 0 })
      expect(puls()).not.toBeNull()
      tegnBrukerPrikk(layer, { x: 0, y: 0, pxToUserUnits: px, pulsAlderMs: PULS_VARIGHET_MS })
      expect(puls()).toBeNull()
    })

    // Laget tegnes om for hver fix; uten forskyvningen ville pulsen startet på
    // nytt hver gang og aldri kommet lenger enn første bilde.
    it('fortsetter der den var når laget tegnes om', () => {
      tegnBrukerPrikk(layer, { x: 0, y: 0, pxToUserUnits: px, pulsAlderMs: 1234.4 })
      expect(puls().getAttribute('style')).toBe('animation-delay: -1234ms')
    })
  })

  it('tåler at laget mangler', () => {
    expect(() => tegnBrukerPrikk(null, { x: 0, y: 0, pxToUserUnits: px })).not.toThrow()
  })
})

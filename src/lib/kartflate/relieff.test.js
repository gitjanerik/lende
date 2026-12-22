import { describe, it, expect, vi, beforeEach } from 'vitest'
import { parseHTML } from 'linkedom'

vi.mock('../hillshade.js', () => ({
  computeHillshade: vi.fn((dem) => ({ av: dem })),
  hillshadeToDataURL: vi.fn((_skygge, { mode }) => `data:image/webp;base64,${mode}`),
}))
vi.mock('../relieffBandKlient.js', () => ({
  byggRelieffBaand: vi.fn(),
  relieffJobbInfo: () => ({}),
}))

import { computeHillshade } from '../hillshade.js'
import { byggRelieffBaand } from '../relieffBandKlient.js'
import { indekserFlis, VirtuellArk } from './virtuellArk.js'
import { lagRelieff } from './relieff.js'

const NS = 'http://www.w3.org/2000/svg'
const HELE = [0, 0, 4000, 4000]
const BORTE = [9000, 9000, 9500, 9500]
const baand = (blend) => [{ d: 'M0,0L1,1', fill: blend === 'screen' ? '#fff' : '#000', fillOpacity: 0.5 }]
const lag = (rot) => [...rot.children].map((c) => c.getAttribute('data-layer') ?? c.getAttribute('id') ?? c.localName)
const ferdig = () => new Promise((ok) => setTimeout(ok, 0))

function flis(innhold) {
  const d = parseHTML('<html><body></body></html>').document
  const rot = d.createElementNS(NS, 'svg')
  rot.innerHTML = innhold.replace(/<(\w+)([^>]*)\/>/g, '<$1$2></$1>')
  const f = { ...indekserFlis(rot, { id: 'a', breddeM: 4000, hoydeM: 4000 }), breddeM: 4000, hoydeM: 4000 }
  const ark = new VirtuellArk()
  ark.leggTil(f)
  return { f, rot, ark }
}

const MED_VANN = `
  <path id="for" d="M0,0" data-bbox="100,100,200,200"/>
  <g data-layer="skog"><path d="M0,0" data-bbox="100,100,200,200"/></g>
  <g data-layer="vann"><path d="M0,0" data-bbox="100,100,200,200"/></g>
  <path id="etter" d="M0,0" data-bbox="100,100,200,200"/>`

describe('relieffet i kartflata', () => {
  let tema
  const ny = (meld) => lagRelieff({ blanding: () => tema, meld })

  beforeEach(() => {
    tema = 'multiply'
    vi.mocked(byggRelieffBaand).mockReset().mockImplementation(async (_s, { blend }) => baand(blend))
    vi.mocked(computeHillshade).mockClear()
  })

  // Dokumentrekkefølgen er tegnerekkefølgen: relieffet skal ligge over
  // vegetasjonen og under vannet, også når bladene rundt monteres etterpå.
  it('står rett foran vann-laget, og bladene som kommer etterpå holder plassen sin', async () => {
    const { f, rot, ark } = flis(MED_VANN)
    const r = ny()
    r.settDem(f, {})
    r.sett({ paa: true })
    r.folg({ indre: HELE, ytre: HELE })
    await ferdig()
    expect(lag(rot)).toEqual(['skog', 'hillshade', 'vann'])
    ark.oppdater({ indre: HELE })
    expect(lag(rot)).toEqual(['for', 'skog', 'hillshade', 'vann', 'etter'])
    expect(rot.querySelector('[data-layer="hillshade"]').getAttribute('opacity')).toBe('0.35')
  })

  it('legges sist i flisa når arket ikke har vann, og blir stående sist', async () => {
    const { f, rot, ark } = flis('<g data-layer="skog"></g><path id="etter" d="M0,0" data-bbox="1,1,2,2"/>')
    const r = ny()
    r.settDem(f, {})
    r.sett({ paa: true, stil: 'mjuk' })
    r.folg({ indre: HELE, ytre: HELE })
    ark.oppdater({ indre: HELE })
    expect(lag(rot)).toEqual(['skog', 'etter', 'hillshade'])
    expect(rot.querySelector('image').getAttribute('href')).toBe('data:image/webp;base64,multiply')
  })

  it('tas ut når flisa forlater utsnittet, og settes inn igjen uten ny utregning', async () => {
    const { f, rot } = flis(MED_VANN)
    const r = ny()
    r.settDem(f, {})
    r.sett({ paa: true })
    r.folg({ indre: HELE, ytre: HELE })
    await ferdig()
    r.folg({ indre: BORTE, ytre: BORTE })
    expect(r.montert).toBe(0)
    expect(lag(rot)).toEqual(['skog', 'vann'])
    r.folg({ indre: HELE, ytre: HELE }, { bygg: false })
    expect(r.montert).toBe(1)
    expect(byggRelieffBaand).toHaveBeenCalledTimes(1)
    expect(computeHillshade).toHaveBeenCalledTimes(1)
  })

  it('regner ingenting under en gest', () => {
    const { f } = flis(MED_VANN)
    const r = ny()
    r.settDem(f, {})
    r.sett({ paa: true })
    r.folg({ indre: HELE, ytre: HELE }, { bygg: false })
    expect(computeHillshade).not.toHaveBeenCalled()
    expect(r.montert).toBe(0)
  })

  // Workeren svarer for temaet den ble spurt om. Har temaet byttet i
  // mellomtida, skal svaret ikke tegnes: båndene ville hatt feil blanding.
  it('tegner ikke et svar for et tema som alt er forlatt', async () => {
    const { f, rot } = flis(MED_VANN)
    const r = ny()
    r.settDem(f, {})
    r.sett({ paa: true })
    r.folg({ indre: HELE, ytre: HELE })
    tema = 'screen'
    await ferdig()
    await ferdig()
    expect(vi.mocked(byggRelieffBaand).mock.calls.map((k) => k[1].blend)).toEqual(['multiply', 'screen'])
    expect(rot.querySelector('[data-layer="hillshade"] path').getAttribute('fill')).toBe('#fff')
  })

  it('bytter stil og styrke, og kan slås av', async () => {
    const { f, rot } = flis(MED_VANN)
    const meldt = []
    const r = ny((m) => meldt.push(m.stil))
    r.settDem(f, {})
    r.sett({ paa: true })
    r.folg({ indre: HELE, ytre: HELE })
    await ferdig()
    r.sett({ stil: 'mjuk', styrke: 0.6 })
    const bilde = rot.querySelector('[data-layer="hillshade"]')
    expect(bilde.localName).toBe('image')
    expect(bilde.getAttribute('opacity')).toBe('0.6')
    expect(rot.querySelectorAll('[data-layer="hillshade"]').length).toBe(1)
    r.sett({ paa: false })
    expect(lag(rot)).toEqual(['skog', 'vann'])
    expect(meldt).toEqual(['vektor', 'mjuk'])
  })

  it('en flis som fjernes tar relieffet med seg', async () => {
    const { f, rot } = flis(MED_VANN)
    const r = ny()
    r.settDem(f, {})
    r.sett({ paa: true })
    r.folg({ indre: HELE, ytre: HELE })
    await ferdig()
    r.fjern('a')
    expect(lag(rot)).toEqual(['skog', 'vann'])
    expect(r.montert).toBe(0)
  })
})

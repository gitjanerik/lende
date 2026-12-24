import { describe, it, expect } from 'vitest'
import { parseHTML } from 'linkedom'
import { pakkUtArk } from './eksport.js'
import { ARK_KLIPP_ID } from '../kartVert.js'

function rot() {
  const d = parseHTML('<html><body></body></html>').document
  const svg = d.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'ark isom-map zoomed-in')
  svg.setAttribute('viewBox', '0 0 4000 3000')
  svg.setAttribute('aria-hidden', 'true')
  svg.innerHTML = `
    <defs><symbol id="iso-sym-a"></symbol></defs>
    <style data-nabostil="">.n{}</style><style>.a{}</style>
    <svg class="isom-map" data-areal="skog" x="-0.5" y="-0.5" width="4001" height="3001" viewBox="-0.5 -0.5 4001 3001">
      <g id="bakgrunn"><rect x="-0.5" y="-0.5" width="4001" height="3001"></rect></g>
      <g data-layer="skog"><path d="M0 0L9000 0"></path></g>
      <g data-layer="sti" clip-path="url(#eget)"><path d="M0 0L1 1"></path></g>
    </svg>
    <svg class="isom-map" data-nabo="" x="3999.5" y="-0.5" width="4001" height="3001" viewBox="-0.5 -0.5 4001 3001">
      <g id="bakgrunn"><rect></rect></g>
    </svg>
    <g id="user-layer"><circle r="3"></circle></g>`
  return svg
}

describe('pakkUtArk', () => {
  it('pakker aktiv flis ut på rota, i rekkefølgen den sto', () => {
    const svg = rot()
    pakkUtArk(svg)
    const barn = [...svg.children].map((c) => c.getAttribute('id') ?? c.getAttribute('data-layer') ?? c.localName)
    expect(barn).toEqual(['defs', 'style', 'style', 'bakgrunn', 'skog', 'sti', 'user-layer'])
    expect(svg.querySelector('svg')).toBeNull()
  })

  it('løfter naboene ut med plassen sin, og gir de delte defs tilbake', () => {
    const svg = rot()
    const { naboer, defs } = pakkUtArk(svg)
    expect(naboer).toHaveLength(1)
    expect(naboer[0].getAttribute('x')).toBe('3999.5')
    expect(naboer[0].parentNode).toBeNull()
    expect(defs.querySelector('#iso-sym-a')).not.toBeNull()
  })

  it('klipper innholdslagene mot arket, men ikke overleggene', () => {
    const svg = rot()
    pakkUtArk(svg)
    const klipp = svg.querySelector(`#${ARK_KLIPP_ID} rect`)
    expect(klipp.getAttribute('width')).toBe('4000')
    expect(svg.querySelector('[data-layer="skog"]').getAttribute('clip-path')).toBe(`url(#${ARK_KLIPP_ID})`)
    expect(svg.querySelector('[data-layer="sti"]').getAttribute('clip-path')).toBe('url(#eget)')
    expect(svg.querySelector('#user-layer').hasAttribute('clip-path')).toBe(false)
  })

  it('gir rota kartfilas attributter og bakgrunnen arkets mål', () => {
    const svg = rot()
    pakkUtArk(svg)
    expect(svg.getAttribute('class')).toBe('isom-map zoomed-in')
    expect(svg.getAttribute('data-areal')).toBe('skog')
    expect(svg.hasAttribute('aria-hidden')).toBe(false)
    expect(svg.getAttribute('xmlns')).toBe('http://www.w3.org/2000/svg')
    const bunn = svg.querySelector('#bakgrunn rect')
    expect([bunn.getAttribute('x'), bunn.getAttribute('width'), bunn.getAttribute('height')]).toEqual([null, '4000', '3000'])
  })

  it('legger navnelagene tilbake i flisa de hører til', () => {
    const svg = rot()
    const lag = (x, nabo) => {
      const n = svg.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'svg')
      n.setAttribute('data-navnelag', '')
      if (nabo) n.setAttribute('data-nabo', '')
      n.setAttribute('x', x)
      n.setAttribute('y', '-0.5')
      n.innerHTML = `<g data-layer="navn"><text>${nabo ? 'Nabo' : 'Aktiv'}</text></g>`
      svg.insertBefore(n, svg.querySelector('#user-layer'))
    }
    lag('-0.5', false)
    lag('3999.5', true)
    const { naboer } = pakkUtArk(svg)
    expect(svg.querySelector('[data-navnelag]')).toBeNull()
    expect([...svg.children].find((c) => c.getAttribute('data-layer') === 'navn')?.textContent).toBe('Aktiv')
    expect(naboer).toHaveLength(1)
    expect(naboer[0].querySelector('[data-layer="navn"]').textContent).toBe('Nabo')
  })
})

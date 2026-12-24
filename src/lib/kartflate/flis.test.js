import { describe, it, expect } from 'vitest'
import { parseHTML } from 'linkedom'
import { byggFlis } from './flis.js'
import { VirtuellArk } from './virtuellArk.js'

function kilde() {
  const d = parseHTML('<html><body></body></html>').document
  const svg = d.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 1000 1000')
  svg.innerHTML = `
    <g id="bakgrunn"><rect width="1000" height="1000"></rect></g>
    <g data-layer="vann" data-iso="301"></g>
    <g data-layer="navn"><g transform="translate(990 500)"><use width="2mm" height="2mm"></use><text data-label="peak">Topp</text></g></g>
    <g data-layer="sti" data-iso="505"><path d="M0 0L10 10"></path></g>
    <g data-layer="stedsnavn-major"><text x="995" y="200" data-label="stedsnavn" data-rank="major">Billingstad</text></g>
    <g data-layer="kulturminne"><g transform="translate(5 5)"><use width="2mm" height="2mm"></use></g></g>`
  return svg
}

describe('byggFlis — navnelaget', () => {
  it('løfter lagene som bare bærer tekst ut i en uklippet <svg> på samme plass', () => {
    const flis = byggFlis(kilde(), { id: 'a', dx: 1000, dy: 0 })
    const lag = (rot) => [...rot.children].map((c) => c.getAttribute('data-layer') ?? c.getAttribute('id'))
    expect(lag(flis.navnRot)).toEqual(['navn', 'stedsnavn-major'])
    expect(lag(flis.rot)).toEqual(['bakgrunn', 'vann', 'sti', 'kulturminne'])
    for (const n of ['x', 'y', 'width', 'height', 'viewBox', 'class']) {
      expect(flis.navnRot.getAttribute(n)).toBe(flis.rot.getAttribute(n))
    }
    expect(flis.navnRot.getAttribute('style')).toContain('overflow:visible')
  })

  it('monterer navnene i navnelaget og resten i flisa', () => {
    const flis = byggFlis(kilde(), { id: 'a' })
    const ark = new VirtuellArk()
    ark.leggTil(flis)
    ark.oppdater({ indre: [-100, -100, 1100, 1100] })
    expect(flis.navnRot.querySelectorAll('text')).toHaveLength(2)
    expect(flis.rot.querySelectorAll('text')).toHaveLength(0)
    expect(flis.rot.querySelectorAll('path')).toHaveLength(1)
  })
})

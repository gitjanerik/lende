import { indekserFlis } from './virtuellArk.js'
import { arkSkriftSkala } from '../zoomKomp.js'

export const NS = 'http://www.w3.org/2000/svg'

// To nabofliser klipper på samme koordinat, og med en ikke-heltallig skala blir
// skjøten en hårfin strek. Hver flis blør derfor et halvmeters-hakk ut over
// cellen sin, som i hovedappens mosaikk.
const BLO_M = 0.5

// Et lag som bare bærer tekst: hvert blad er en tekst, eller en gruppe med en.
function bareTekst(beh) {
  let antall = 0
  const ga = (b) => {
    for (const e of b.barn) {
      if (e.fast) { if (!ga(e)) return false; continue }
      if (e.el.localName !== 'text' && !e.el.querySelector?.('text')) return false
      antall++
    }
    return true
  }
  return ga(beh) && antall > 0
}

/**
 * Løfter navne-lagene ut av flisa til en egen, uklippet <svg> på samme plass.
 * Flisa klipper alt i kanten, og kartflata legger navnelaget over ALLE flisene,
 * så et navn som stikker ut over kanten står helt, oppå naboflisa.
 */
function loftNavn(flis) {
  const rot = flis.rot
  const navnRot = rot.ownerDocument.createElementNS(NS, 'svg')
  navnRot.setAttribute('data-navnelag', '')
  navnRot.setAttribute('style', 'overflow:visible')
  for (const beh of flis.rotBeholder.barn) {
    if (!beh.fast || beh.el.hasAttribute('data-iso') || !bareTekst(beh)) continue
    beh.loftet = true
    navnRot.append(beh.el)
  }
  return navnRot
}

/**
 * Gjør en lagret kart-SVG til en flis: rota blir en nestet <svg> på sin plass i
 * arkets meter, tømt for blader og indeksert. `kilde` er teksten eller en
 * ferdig parset rot, som da BRUKES OPP.
 */
export function byggFlis(kilde, { id, dx = 0, dy = 0 }) {
  const rot = typeof kilde === 'string'
    ? new DOMParser().parseFromString(kilde, 'image/svg+xml').documentElement
    : kilde
  if (rot?.localName !== 'svg' || rot.firstElementChild?.localName === 'parsererror') {
    throw new Error('Kartfila kunne ikke leses')
  }
  let meta = {}
  try { meta = JSON.parse(rot.getAttribute('data-meta') || '{}') } catch { /* eldre kart */ }
  const vb = (rot.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number)
  const breddeM = meta.widthM > 0 ? meta.widthM : vb[2]
  const hoydeM = meta.heightM > 0 ? meta.heightM : vb[3]
  if (!(breddeM > 0) || !(hoydeM > 0)) throw new Error('Kartet mangler mål')

  // Detalj-lagene (dybdepunkt og -kurver) står ikke i arket: de er kilden et
  // eget lag kloner fra, som i hovedappen.
  const detaljLag = [...rot.querySelectorAll('[data-detail="1"]')]
  for (const g of detaljLag) g.remove()

  const flis = indekserFlis(rot, { id, dx, dy, breddeM, hoydeM, skriftSkala: arkSkriftSkala(breddeM) })

  rot.removeAttribute('data-meta')
  rot.setAttribute('class', 'isom-map')
  rot.setAttribute('x', dx - BLO_M)
  rot.setAttribute('y', dy - BLO_M)
  rot.setAttribute('width', breddeM + 2 * BLO_M)
  rot.setAttribute('height', hoydeM + 2 * BLO_M)
  rot.setAttribute('viewBox', `${-BLO_M} ${-BLO_M} ${breddeM + 2 * BLO_M} ${hoydeM + 2 * BLO_M}`)
  rot.setAttribute('preserveAspectRatio', 'none')
  const navnRot = loftNavn(flis)
  for (const n of ['class', 'x', 'y', 'width', 'height', 'viewBox', 'preserveAspectRatio']) {
    navnRot.setAttribute(n, rot.getAttribute(n))
  }
  const bunn = flis.beholdere.find((b) => b.el.getAttribute('id') === 'bakgrunn')?.barn[0]?.el
  if (bunn?.localName === 'rect') {
    bunn.setAttribute('x', -BLO_M)
    bunn.setAttribute('y', -BLO_M)
    bunn.setAttribute('width', breddeM + 2 * BLO_M)
    bunn.setAttribute('height', hoydeM + 2 * BLO_M)
  }
  return { ...flis, navnRot, meta, breddeM, hoydeM, detaljLag }
}

function regler(css) {
  const ark = new CSSStyleSheet()
  ark.replaceSync(css)
  return [...ark.cssRules].map((r) => r.cssText)
}

/**
 * Ett sett <defs> og ett stilark for hele arket. Hver flis har bare reglene for
 * kodene den selv bruker, så en nabo kan trenge regler aktiv flis mangler. De
 * legges FORAN aktiv flis' stilark, som dermed vinner der de to overlapper.
 */
export class StilSamler {
  constructor(svg) {
    const lag = (navn) => svg.ownerDocument.createElementNS(NS, navn)
    this.defs = lag('defs')
    this.ekstra = lag('style')
    this.ekstra.setAttribute('data-nabostil', '')
    this.hoved = lag('style')
    this.ider = new Set()
    this.forsteCss = null
    this.regelSett = null
    svg.append(this.defs, this.ekstra, this.hoved)
  }

  taInn(flis) {
    for (const el of flis.utenfor) {
      if (el.localName === 'style') this.#stil(el.textContent)
      if (el.localName !== 'defs') continue
      for (const d of [...el.children]) {
        const id = d.getAttribute('id')
        if (!id || this.ider.has(id)) continue
        this.ider.add(id)
        this.defs.append(d)
      }
    }
  }

  /** Ny aktiv flis: stilarket bygges på nytt med dens regler som hoved. */
  byttForste(flis, andre) {
    this.forsteCss = null
    this.regelSett = null
    this.hoved.textContent = ''
    this.ekstra.textContent = ''
    this.taInn(flis)
    for (const f of andre) for (const el of f.utenfor) if (el.localName === 'style') this.#stil(el.textContent)
  }

  #stil(css) {
    if (this.forsteCss == null) {
      this.forsteCss = css
      this.hoved.textContent = css
      return
    }
    if (css === this.forsteCss) return
    this.regelSett ??= new Set(regler(this.forsteCss))
    const nye = regler(css).filter((r) => !this.regelSett.has(r))
    if (!nye.length) return
    for (const r of nye) this.regelSett.add(r)
    this.ekstra.textContent += `${nye.join('\n')}\n`
  }
}

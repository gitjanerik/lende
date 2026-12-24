import { klippTilArket } from '../kartVert.js'

const NS = 'http://www.w3.org/2000/svg'
const XLINK_NS = 'http://www.w3.org/1999/xlink'

/**
 * Gjør en KLONE av kartflatas rot til et frittstående ark i kartfilas form:
 * aktiv flis pakkes ut på rota og klippes mot arket, og naboflisene løftes ut.
 * Returnerer naboene, som fortsatt bærer plassen sin (`x`, `y`, `viewBox`), og
 * de delte <defs> en nabo trenger for å stå alene.
 */
export function pakkUtArk(klon) {
  const plass = (el) => `${el.getAttribute('x')}|${el.getAttribute('y')}`
  const alle = [...klon.children].filter((c) => c.localName === 'svg')
  const fliser = alle.filter((c) => !c.hasAttribute('data-navnelag'))
  // Navnelagene står løftet ut over flisene (flis.js). Fila har dem i flisa.
  for (const navn of alle) {
    if (!navn.hasAttribute('data-navnelag')) continue
    fliser.find((f) => plass(f) === plass(navn))?.append(...navn.childNodes)
    navn.remove()
  }
  const aktiv = fliser.find((f) => !f.hasAttribute('data-nabo'))
  const naboer = fliser.filter((f) => f !== aktiv)
  for (const n of naboer) n.remove()

  if (aktiv) {
    const [, , w, h] = (klon.getAttribute('viewBox') ?? '').split(/[\s,]+/).map(Number)
    const areal = aktiv.getAttribute('data-areal')
    if (areal) klon.setAttribute('data-areal', areal)
    const lag = [...aktiv.children]
    // Flisa blør et halvt meter ut over cellen. Arket gjør ikke det.
    const bunn = lag.find((c) => c.getAttribute('id') === 'bakgrunn')?.firstElementChild
    if (bunn?.localName === 'rect' && w > 0 && h > 0) {
      bunn.removeAttribute('x')
      bunn.removeAttribute('y')
      bunn.setAttribute('width', String(w))
      bunn.setAttribute('height', String(h))
    }
    aktiv.replaceWith(...aktiv.childNodes)
    // Den nestede flisa klippet innholdet selv. Uten den må lagene klippes,
    // ellers stikker flater ut over arkkanten i ei fil som er vridd til nord.
    klippTilArket(klon, klon.ownerDocument, lag)
  }

  klon.classList.remove('ark')
  klon.removeAttribute('aria-hidden')
  // Serialisert fra et HTML-dokument får rota ikke navnerommet med av seg selv,
  // og ei fil uten det er ikke en SVG.
  klon.setAttribute('xmlns', NS)
  klon.setAttribute('xmlns:xlink', XLINK_NS)
  klon.setAttribute('width', '100%')
  klon.setAttribute('height', '100%')
  const defs = [...klon.children].find((c) => c.localName === 'defs') ?? null
  return { naboer, defs }
}

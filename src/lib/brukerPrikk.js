// GPS-merket: blå prikk med hvit ring, nøyaktighetsskive, kurs-nese og puls.
//
// Ren DOM-funksjon — tar laget den skal tegne i og en px→brukerenhet-omregner,
// så den kan testes med linkedom.
//
// STØRRELSENE ER SKJERM-PIKSLER (via pxToUserUnits), også strekbreddene:
// non-scaling-stroke virker ikke når SVG-en CSS-transformeres av pinch-zoom.
//
// v9.0.0 — MERKET ER STØRRE OG KAN SI FRA. Det var 14 px og forsvant i et tett
// stinett, der alt annet også er små streker og prikker. Tre grep:
//   • Prikken er 18 px med 3 px hvit ring (23 px med konturen), i en mettet blå
//     ingen annen ting på et turkart har.
//   • PULSEN er tre ringer som brer seg ut når kallstedet ber om oppmerksomhet
//     (posisjonen ble slått på, eller man ba om å bli sentrert). Bevegelse er
//     det eneste øyet finner av seg selv i et tett kart — men den varer i fem
//     sekunder og ikke evig: en ring som alltid pulserer er en ring man slutter
//     å se, og den holder skjermen opptatt hele turen.
//   • KURS-NESA peker dit man GÅR. Den leser GPS-kursen (`coords.heading`), som
//     bare finnes i fart. Kompass-kjegla fra før v5.2.2 er IKKE tilbake: den
//     drev hit og dit når man sto stille, som er nettopp når kartet leses.
//     Kallstedet eier fartsterskelen; uten `kursDeg` tegnes ingen nese.

const NS = 'http://www.w3.org/2000/svg'

export const PRIKK_BLA = '#2563eb'
/** Tre pulser à 1,6 s. Må stemme med `.bruker-puls` i MapViews stilark. */
export const PULS_VARIGHET_MS = 4800

function sirkel(doc, x, y, r, attr) {
  const el = doc.createElementNS(NS, 'circle')
  el.setAttribute('cx', x)
  el.setAttribute('cy', y)
  el.setAttribute('r', r)
  for (const [k, v] of Object.entries(attr)) el.setAttribute(k, v)
  return el
}

/**
 * @param {Element} layer
 * @param {object} o
 * @param {number|null} o.x, o.y           posisjon i brukerenheter (bakke-meter)
 * @param {number} [o.accuracyM]           GPS-nøyaktighet i meter
 * @param {(px:number)=>number} o.pxToUserUnits
 * @param {number|null} [o.kursDeg]        kurs over bakken, grader med klokka fra
 *                                         KARTETS nord; null = ingen nese
 * @param {number|null} [o.pulsAlderMs]    ms siden pulsen ble bedt om; null = ingen
 */
export function tegnBrukerPrikk(layer, { x, y, accuracyM, pxToUserUnits, kursDeg = null, pulsAlderMs = null }) {
  if (!layer) return
  layer.replaceChildren()
  if (x == null || y == null) return
  const acc = accuracyM ?? 30

  const dotR = pxToUserUnits(9)
  const dotStroke = pxToUserUnits(3)
  const ytre = dotR + dotStroke / 2
  // Skiva blir aldri mindre enn merket selv, og dårlig GPS (by, tog, tunnel)
  // får ikke sprenge den utover kartet.
  const minRingR = pxToUserUnits(16)
  const maxRingR = pxToUserUnits(36)
  const ringR = Math.min(maxRingR, Math.max(minRingR, acc))

  const doc = layer.ownerDocument
  layer.appendChild(sirkel(doc, x, y, ringR, {
    fill: 'rgba(37, 99, 235, 0.12)',
    stroke: 'rgba(37, 99, 235, 0.45)',
    'stroke-width': pxToUserUnits(1),
  }))

  if (pulsAlderMs != null && pulsAlderMs < PULS_VARIGHET_MS) {
    const puls = sirkel(doc, x, y, ytre, {
      fill: 'none',
      stroke: PRIKK_BLA,
      'stroke-width': pxToUserUnits(2.5),
      class: 'bruker-puls',
    })
    // Laget tegnes om for hver fix og hvert zoom-hakk. Negativ forsinkelse lar
    // animasjonen fortsette der den var, i stedet for å starte på nytt.
    puls.setAttribute('style', `animation-delay: -${Math.max(0, Math.round(pulsAlderMs))}ms`)
    layer.appendChild(puls)
  }

  if (Number.isFinite(kursDeg)) {
    const spiss = pxToUserUnits(21)
    const rot = pxToUserUnits(12.5)
    const halv = pxToUserUnits(6.5)
    const nese = doc.createElementNS(NS, 'path')
    nese.setAttribute('d',
      `M${x},${y - spiss} L${x + halv},${y - rot} L${x - halv},${y - rot} Z`)
    nese.setAttribute('transform', `rotate(${kursDeg} ${x} ${y})`)
    nese.setAttribute('fill', PRIKK_BLA)
    nese.setAttribute('stroke', '#fff')
    nese.setAttribute('stroke-width', pxToUserUnits(1.5))
    nese.setAttribute('stroke-linejoin', 'round')
    nese.setAttribute('data-kurs', '')
    layer.appendChild(nese)
  }

  // Mørk kontur UTENFOR den hvite ringen: hvitt alene måler 1,05:1 mot kartets
  // lyse bunn, altså ingen kant der prikken oftest står.
  layer.appendChild(sirkel(doc, x, y, ytre + pxToUserUnits(0.5), {
    fill: 'none',
    stroke: 'rgba(15, 23, 42, 0.6)',
    'stroke-width': pxToUserUnits(1),
  }))

  layer.appendChild(sirkel(doc, x, y, dotR, {
    fill: PRIKK_BLA,
    stroke: '#fff',
    'stroke-width': dotStroke,
    'data-prikk': '',
  }))
}

// «Lagret» (v9.0.45): ett ark for alt brukeren har tatt vare på i kartet —
// stier, stedsmerker, GPS-spor og stjernemerkede kulturminner. Snarveiene som
// LAGER dem (Rute, Runde, Merk, Spor) er handlinger; dette er arkivet.
//
// Ren og DOM-fri. Fanene står i samme rekkefølge som «Ta med i fila».

import { bearingDeg, bearingToCompass } from './mapContext.js'

export const LAGRET_FANER = [
  { id: 'stier', tekst: 'Stier', tom: 'Ingen lagrede stier. Finn en med Rute eller Runde og trykk Lagre.' },
  { id: 'steder', tekst: 'Steder', tom: 'Ingen stedsmerker. Sett et med Merk.' },
  { id: 'spor', tekst: 'Spor', tom: 'Ingen GPS-spor. Ta opp et med Spor.' },
  { id: 'stjerner', tekst: 'Stjerner', tom: 'Ingen stjernemerkede kulturminner. Trykk på et kulturminne og velg stjerna.' },
]
const IDER = LAGRET_FANER.map((f) => f.id)

export function erLagretFane(id) {
  return IDER.includes(id)
}

/** Fana arket åpner på: den ønskede, ellers første med innhold, ellers Stier. */
export function startFane(antall = {}, onsket = null) {
  if (erLagretFane(onsket)) return onsket
  return IDER.find((id) => (antall[id] ?? 0) > 0) ?? 'stier'
}

/** Neste fane for piltastene i fane-rada (wrapper rundt). */
export function nabofane(id, steg) {
  const i = Math.max(0, IDER.indexOf(id))
  return IDER[(i + steg + IDER.length) % IDER.length]
}

function meter(m) {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`
}

/**
 * Radene i Steder-fana. Et stedsmerke har sjelden eget navn, så tittelen
 * faller tilbake på nærmeste stedsnavn — «Stedsmerke 3» sier ingenting om hvor.
 *
 * @param {Array} merker  stedsmerker ({ id, x, y, label?, opprettet })
 * @param {{ hoydeVed?: Function, naermeste?: Function }} hjelp
 */
export function stedsmerkeRader(merker, { hoydeVed, naermeste } = {}) {
  if (!Array.isArray(merker)) return []
  return merker
    .filter((a) => Number.isFinite(a?.x) && Number.isFinite(a?.y))
    .map((a, i) => {
      const sted = naermeste?.(a.x, a.y)
      const hoyde = hoydeVed?.(a.x, a.y)
      const harSted = !!sted?.name
      const naer = harSted && sted.distM < 75
      const navn = a.label?.trim()
        || (harSted ? (naer ? sted.name : `Ved ${sted.name}`) : `Stedsmerke ${i + 1}`)
      const under = [
        Number.isFinite(hoyde) ? `${Math.round(hoyde)} moh` : '',
        harSted && !naer && !a.label?.trim()
          ? `${meter(sted.distM)} ${bearingToCompass(bearingDeg(sted.x, sted.y, a.x, a.y))} for ${sted.name}`
          : '',
        harSted && a.label?.trim() ? `ved ${sted.name}` : '',
      ].filter(Boolean).join(' · ')
      return { id: a.id, x: a.x, y: a.y, navn, under, harEgetNavn: !!a.label?.trim() }
    })
}

/**
 * Radene i Stjerner-fana. Posisjon og navn står bare på markøren i kartet, så
 * et merke i et lag som ikke er bygget ennå får en rad uten «Vis i kartet».
 *
 * @param {string[]} nokler  stjernenøkler (`k:<id>` | `f:<id>`)
 * @param {(nokkel: string) => ({ x, y, navn } | null)} oppslag
 */
export function stjerneRader(nokler, oppslag) {
  if (!Array.isArray(nokler)) return []
  return [...new Set(nokler.filter((n) => typeof n === 'string' && n))].map((nokkel) => {
    const treff = oppslag?.(nokkel) ?? null
    const fredet = nokkel.startsWith('f:')
    return {
      nokkel,
      navn: treff?.navn || (fredet ? 'Fredet kulturminne' : 'Kulturminne'),
      under: fredet ? 'Fredet kulturminne' : 'Kulturminne',
      x: treff?.x ?? null,
      y: treff?.y ?? null,
      iKartet: !!treff,
    }
  })
}

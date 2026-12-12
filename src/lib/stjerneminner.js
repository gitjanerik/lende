// Stjernemerkede kulturminner — brukerens egne markeringer PÅ ETT TURKART.
//
// Merkingene bor i kart-recorden (`entry.stjerneminner`), ikke i et eget
// bibliotek på tvers av kart. Det er en bevisst avgrensning: et kulturminne er
// interessant fordi det ligger på turen man planlegger, og et kart som slettes
// tar merkingene sine med seg. Uten kart-eierskapet ville sletting etterlatt
// foreldreløse rader ingen kan finne igjen, og lista ville trengt sitt eget
// vedlikehold — en hel funksjon til for noe brukeren aldri ba om.
//
// Fila er REN (ingen DOM, ingen IndexedDB) fordi det er reglene her som er lette
// å ta feil av: nøkkelen må skille de to kildene, og en vekslet stjerne må ikke
// kunne legge inn en dublett.

// De to kildene har HVER SIN id-rom, og de kan kollidere: brukerminnene fra
// api.ra.no og de fredede lokalitetene fra Geonorge WFS er begge tall-lignende
// strenger fra Riksantikvaren, men peker på ulike ting. Prefikset er derfor
// ikke pynt — uten det ville en stjerne på et brukerminne kunne dukke opp på et
// arkeologisk minne med samme id.
export const KILDE_BRUKER = 'k'
export const KILDE_FREDET = 'f'

/**
 * Nøkkelen en stjerne lagres under. Returnerer null når id-en mangler — da har
 * vi ingenting stabilt å feste merkingen til, og kallstedet skal droppe
 * stjerne-knappen framfor å lagre noe som ikke finnes igjen neste gang.
 *
 * @param {string} kilde  KILDE_BRUKER | KILDE_FREDET
 * @param {string|null|undefined} id
 * @returns {string|null}
 */
export function minneNokkel(kilde, id) {
  if (kilde !== KILDE_BRUKER && kilde !== KILDE_FREDET) return null
  const rein = String(id ?? '').trim()
  if (!rein) return null
  return `${kilde}:${rein}`
}

/** Er dette minnet stjernemerket? Tåler at lista mangler helt. */
export function harStjerne(liste, nokkel) {
  if (!nokkel || !Array.isArray(liste)) return false
  return liste.includes(nokkel)
}

/**
 * Slå stjerna av eller på. Returnerer ALLTID en ny liste (aldri den samme
 * referansen), så et kallsted som sammenligner med === ser endringen — og
 * aldri en dublett, uansett hvor mange ganger den kalles.
 */
export function veksleStjerne(liste, nokkel) {
  const nå = Array.isArray(liste) ? liste.filter((n) => typeof n === 'string' && n) : []
  if (!nokkel) return nå
  return nå.includes(nokkel) ? nå.filter((n) => n !== nokkel) : [...nå, nokkel]
}

/** Antall stjernemerker på et kart. 0 når feltet mangler (eldre kart). */
export function stjerneAntall(liste) {
  if (!Array.isArray(liste)) return 0
  return new Set(liste.filter((n) => typeof n === 'string' && n)).size
}

/** Kartlaget et stjernemerke hører til, eller null for en ukjent nøkkel. */
export function lagForNokkel(nokkel) {
  const kilde = String(nokkel ?? '').split(':')[0]
  if (kilde === KILDE_BRUKER) return 'kulturminne'
  if (kilde === KILDE_FREDET) return 'fredet-kulturminne'
  return null
}

/**
 * Første stjernemerke som faktisk står i kartet. Lista er i lagret rekkefølge
 * (`veksleStjerne` legger til bakerst), så første treff er det eldste.
 *
 * Returnerer `undefined` når svaret ikke kan gis ennå: et tidligere merke
 * mangler i kartet, men laget dets er ikke ferdig bygget. Uten det skillet
 * ville et sent lag sendt brukeren til merke nummer to.
 *
 * @param {string[]} liste
 * @param {(nokkel: string) => boolean} finnes
 * @param {(nokkel: string) => boolean} lagFerdig
 * @returns {string|null|undefined}
 */
export function forsteStjerneIKartet(liste, finnes, lagFerdig) {
  if (!Array.isArray(liste)) return null
  for (const n of liste) {
    if (typeof n !== 'string' || !n) continue
    if (finnes(n)) return n
    if (!lagFerdig(n)) return undefined
  }
  return null
}

/**
 * Ringens farge. Den skal LESES som en markering på både et kremgult ISOM-ark
 * og et natt-tema, og gult er appens farge for «brukerens egen
 * vurdering». Derfor samme familie, men to valører:
 * en lys gulltone forsvinner mot kremgult papir, og en mørk forsvinner i natta.
 *
 * @param {boolean} morktTema
 * @returns {string}
 */
export function stjerneRingFarge(morktTema) {
  return morktTema ? '#ffd24a' : '#8a5f00'
}

// Ringen er 8 mm mot ikonets 3,2–3,6 mm: den skal leses som en markering RUNDT
// symbolet og ikke som en del av det, og pulsen vokser utover herfra.
export const RING_MM = 8
/** Minste diameter på skjermen, i CSS-px. */
export const RING_MIN_PX = 40
const MM_TIL_ENHET = 96 / 25.4

/**
 * Faktoren ringen blåses opp med for å holde RING_MIN_PX på skjermen.
 *
 * Ringen er mm i et rom av bakke-meter, altså ~30 m i terrenget. Et lagret
 * turkart åpner zoomet ut til hele arket, og der er 30 m halvannen piksel:
 * markeringen fantes, men kunne ikke ses (meldt fra felt, v9.0.2). Under gulvet
 * er ringen derfor en SKJERM-størrelse; over det følger den kartet som før.
 *
 * @param {number} pxPerM  skjerm-px per bakke-meter
 * @returns {number}
 */
export function stjerneRingSkala(pxPerM) {
  if (!(pxPerM > 0)) return 1
  const px = RING_MM * MM_TIL_ENHET * pxPerM
  return px >= RING_MIN_PX ? 1 : RING_MIN_PX / px
}

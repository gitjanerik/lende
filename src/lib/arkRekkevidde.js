// Hvilke av arkets fliser som står i kartflatas indeks, og hvilke auto-bygde
// fliser som kan slettes. Ren.
//
// En flis i indeksen koster 11–22 MB (målt i v10.0.3, docs/PLAN_V10.md): bladene
// er løsrevne DOM-elementer, og høydemodellen står utpakket. Fliser langt fra
// utsnittet tas derfor ut og hentes inn igjen fra lagringen når utsnittet
// nærmer seg.

// Marger rundt utsnittet, i flis-bredder. Avstanden mellom dem er hysteresen:
// en flis som nettopp kom inn går ikke ut igjen av et lite drag tilbake.
// Midt i en flis står da bare den i indeksen; en halv flis ville alltid nådd
// alle åtte naboene, og et ark på ni fliser ville aldri sluppet noen.
export const INN_MARG = 0.25
export const UT_MARG = 0.75

// Et ark med så få naboer holdes helt: gevinsten er liten, og de nærmeste
// naboene står uansett i margen.
export const HOLDES_HELT = 3

const treffer = (r, u, m) => r.x < u[2] + m && r.x + r.w > u[0] - m && r.y < u[3] + m && r.y + r.h > u[1] - m

/**
 * @param {{ utsnitt: number[], rekter: {id, x, y, w, h}[], inne: Set<string>, flisM: number }} valg
 *   `utsnitt` er [x0, y0, x1, y1] i arkets meter, `inne` id-ene som står i indeksen.
 * @returns {{ inn: string[], ut: string[] }} `inn` er sortert nærmest utsnittet først.
 */
export function velgFliserIFlata({ utsnitt, rekter, inne, flisM }) {
  const gyldig = Array.isArray(utsnitt) && utsnitt.every(Number.isFinite)
    && utsnitt[2] > utsnitt[0] && utsnitt[3] > utsnitt[1] && flisM > 0
  if (!gyldig || rekter.length <= HOLDES_HELT) {
    return { inn: rekter.filter((r) => !inne.has(r.id)).map((r) => r.id), ut: [] }
  }
  const cx = (utsnitt[0] + utsnitt[2]) / 2, cy = (utsnitt[1] + utsnitt[3]) / 2
  const avstand = (r) => Math.hypot(r.x + r.w / 2 - cx, r.y + r.h / 2 - cy)
  const inn = rekter
    .filter((r) => !inne.has(r.id) && treffer(r, utsnitt, INN_MARG * flisM))
    .sort((a, b) => avstand(a) - avstand(b))
    .map((r) => r.id)
  const ut = rekter
    .filter((r) => inne.has(r.id) && !treffer(r, utsnitt, UT_MARG * flisM))
    .map((r) => r.id)
  return { inn, ut }
}

/** Auto-bygde fliser som står i selve utsnittet (uten marg). */
export function autoFliserIBildet({ utsnitt, rekter }) {
  if (!Array.isArray(utsnitt) || !utsnitt.every(Number.isFinite)) return []
  return rekter.filter((r) => r.autoBygd && treffer(r, utsnitt, 0)).map((r) => r.id)
}

export const RYDD_ETTER_MS = 7 * 24 * 3600 * 1000
export const RYDD_LUFT = 2

/**
 * Auto-bygde fliser på DETTE arket som kan slettes fra lagringen: arket er
 * innen `luft` fliser fra taket, og flisa har ikke stått i bildet på `etterMs`.
 * Fliser brukeren har bestilt (`autoBygd` ikke satt) velges aldri, og
 * `rekter` er bare dette arkets — andre ark er ikke med i regnestykket.
 *
 * @param {{ rekter: {id, autoBygd?, sistSett?, opprettet?}[], tak: number, naa: number }} valg
 * @returns {string[]} eldst først, og ikke flere enn det som trengs for lufta.
 */
export function velgAutoRydding({ rekter, tak, naa, etterMs = RYDD_ETTER_MS, luft = RYDD_LUFT }) {
  if (!(tak > 0) || !Number.isFinite(naa)) return []
  const over = rekter.length + 1 - (tak - luft)
  if (over <= 0) return []
  const sett = (r) => r.sistSett ?? r.opprettet ?? naa
  return rekter
    .filter((r) => r.autoBygd === true && naa - sett(r) > etterMs)
    .sort((a, b) => sett(a) - sett(b))
    .slice(0, over)
    .map((r) => r.id)
}

const VINDU = 8
const FOR_TREGT_MS = 60
const LAV_NOK_PIKSLER = 0.55

/**
 * Senker tegneoppløsningen når maskinen ikke holder tritt, så trykk og drag
 * svarer. Går bare ned: en vakt som også går opp, pendler mellom to trinn.
 * Dag og natt koster ulikt og har hvert sitt trinn.
 */
export function lagSkarphetsvakt({ start, sett }) {
  const forhold = { dag: start, natt: start }
  const gulv = Math.min(start, LAV_NOK_PIKSLER)
  let modus = 'dag'
  let tider = []
  return {
    get forhold() { return forhold[modus] },
    settModus(ny) {
      tider = []
      if (ny === modus) return
      modus = ny
      sett(forhold[modus])
    },
    /** Tiden siden forrige bilde, i millisekunder. */
    bilde(ms) {
      if (forhold[modus] <= gulv) return
      tider.push(ms)
      if (tider.length < VINDU) return
      const midt = [...tider].sort((a, b) => a - b)[VINDU >> 1]
      tider = []
      if (midt < FOR_TREGT_MS) return
      // Kostnaden følger antall piksler, altså kvadratet av forholdet.
      const faktor = Math.max(0.6, Math.min(0.85, Math.sqrt(FOR_TREGT_MS / 2 / midt)))
      forhold[modus] = Math.max(gulv, forhold[modus] * faktor)
      sett(forhold[modus])
    },
  }
}

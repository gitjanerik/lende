// Er dette et TRYKK på kartet — og ikke slutten på et drag eller halve av et
// dobbelttrykk? (v9.0.0, «ren kartflate».)
//
// `click` alene kan ikke svare: en mus-panorering ender også i `click`, og et
// dobbelttrykk er to. Vakta mates med hvert `pointerdown` og spørres ved
// `click`. Ren, med klokka som argument, så reglene kan testes uten en
// nettleser.

export const TAPP_MAKS_PX = 8
export const TAPP_MAKS_MS = 450
/** Dobbelttrykk-vinduet i kartflatas kamera er 300 ms; vippen venter det ut. */
export const DOBBEL_VENT_MS = 320
export const DOBBEL_AVSTAND_PX = 40

export function lagTappVakt() {
  let start = null
  let dobbel = false
  return {
    /** Kalles på hvert `pointerdown`. */
    ned(x, y, t) {
      dobbel = !!start && t - start.t < DOBBEL_VENT_MS + 40
        && Math.hypot(x - start.x, y - start.y) < DOBBEL_AVSTAND_PX
      start = { x, y, t }
    },
    /** Kalles på `click`: var det ett rent trykk? */
    erRent(x, y, t) {
      return !!start && !dobbel
        && Math.hypot(x - start.x, y - start.y) <= TAPP_MAKS_PX
        && t - start.t <= TAPP_MAKS_MS
    },
  }
}

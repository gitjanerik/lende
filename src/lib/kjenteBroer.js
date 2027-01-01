// Jernbanebroer der formen er kjent, men ikke står i OSM eller vegdatabanken.
// Treffes på stedet og ikke navnet, for eldre kart husker ikke navnet på broen.
//
// `midt` er i UTM 32, målt på OSMs brolinje. `hvelv` er spennviddene i meter, i
// rekkefølge fra enden i retning `fra` ([øst, nord]). Nye broer trenger en kilde.

const TREFF_M = 25

export const KJENTE_BROER = [
  {
    navn: 'Kylling bru', midt: [451293, 6912199], form: 'hvelv', materiale: 'Stein',
    // Kilden sier ikke hvilken side hvert av de små hvelvene står på.
    hvelv: [10, 42, 8], fra: [1, 0], rekkefolgeKjent: false, spenn: 42, byggeaar: 1921,
    kilde: 'https://no.wikipedia.org/wiki/Kylling_bru',
  },
  {
    navn: 'Stuguflåtbrua', midt: [455272, 6906184], form: 'hvelv', materiale: 'Stein',
    hvelv: [10.6, 30], fra: [0, -1], rekkefolgeKjent: true, spenn: 30, byggeaar: 1923,
    kilde: 'https://no.wikipedia.org/wiki/Stuguflåtbrua',
  },
]

/** Det listen vet om en bro på kartet, med hvelvene i linjas retning, eller null. Ren. */
export function kjentBro({ x, y, linje }, meta) {
  if (!Number.isFinite(meta?.minE)) return null
  const e = meta.minE + x, n = meta.minN + meta.heightM - y
  const k = KJENTE_BROER.find(({ midt }) => Math.hypot(midt[0] - e, midt[1] - n) < TREFF_M)
  if (!k) return null
  const a = linje[0], b = linje.at(-1)
  const motsatt = (b[0] - a[0]) * k.fra[0] - (b[1] - a[1]) * k.fra[1] > 0
  return {
    navn: k.navn, navngitt: true, kjent: true, form: k.form, materiale: k.materiale,
    spenn: k.spenn, byggeaar: k.byggeaar, rekkefolgeKjent: k.rekkefolgeKjent,
    hvelv: motsatt ? [...k.hvelv].reverse() : k.hvelv,
  }
}

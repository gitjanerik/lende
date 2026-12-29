// Strek-kompensasjon ved dyp zoom (v8.0.35).
//
// Strekbreddene er mm i et koordinatrom av bakke-METER, så en strek er like
// mange meter bred uansett zoom — og vokser derfor på skjermen i takt med alt
// annet. Det er riktig ned til kartets egen detaljgrad; forbi den zoomer man
// inn for å få PLASS mellom stiene, og da er en strek som vokser like fort som
// avstanden mellom dem nettopp det som spiser plassen (meldt fra en hage med
// tett stinett: 10 px brede stier ved 50 m på linjalen).
//
// Under knekket er faktoren 1, altså uendret kart. Over det vokser streken bare
// med VEKST-potensen av zoomen. Ikke 0: en strek som står helt stille leses som
// at zoomen har sluttet å virke.
//
// Ren modul. Faktoren ganges inn i --stroke-scale av useKartKnotter; stiplingen
// følger med fordi den regnes av bredden (strekMonster.js).

/** Skjerm-px per bakke-meter der kompensasjonen begynner (~400 m over en telefon). */
export const STREK_KNEKK_PX_PER_M = 1
/** Andelen av zoomen streken fortsatt følger over knekket. */
export const STREK_VEKST = 0.25

export function strekZoomKomp(pxPerM) {
  if (!(pxPerM > STREK_KNEKK_PX_PER_M)) return 1
  return Math.pow(STREK_KNEKK_PX_PER_M / pxPerM, 1 - STREK_VEKST)
}

// ── TEKST (v9.0.0) ──────────────────────────────────────────────────────────
// Skriften er også mm i bakke-meter: et stedsnavn på 5,8 mm er 22 m høyt på
// bakken, og 88 px på skjermen når man står zoomet inn til 4 px per meter. Det
// er den samme feilen som streken, bare større — navnet dekker det det navngir.
//
// Knekket er der skriften er blitt LESBAR, ikke der zoomen er dyp: måles i
// skjerm-px per skrift-mm, så det følger arkets egen skriftskala (store ark har
// større skrift, se `labelScale` i symbolizer). 3,4 px/mm gir stedsnavn på
// ~20 px og høydetall på ~8 px i knekket; derfra vokser skriften bare med
// VEKST-potensen, så de små tallene fortsatt blir større når man zoomer inn mot
// dem, mens de store navnene aldri blir plakater.
export const TEKST_KNEKK_PX_PER_MM = 3.4
export const TEKST_VEKST = 0.15
/** Gloria rundt kompensert skrift, i skjerm-px. */
export const TEKST_GLORIE_PX = 2.4
const MM_TIL_ENHET = 96 / 25.4

// I oversikten er problemet det motsatte: hele arket på en telefon gir navn på
// to–fire piksler. Under gulvet holdes skriften på en lesbar skjermstørrelse, og
// navnevalget (som regner med samme faktor) slipper fram færre av dem.
export const TEKST_GULV_PX_PER_MM = 2.7
export const TEKST_MAKS_LOFT = 6

/** Arkets skriftskala — samme regel som symbolizerens `labelScale`. */
export function arkSkriftSkala(arkBreddeM) {
  return Number.isFinite(arkBreddeM) && arkBreddeM > 0
    ? Math.min(3, Math.max(1, arkBreddeM / 4000))
    : 1
}

export function tekstZoomKomp(pxPerM, arkBreddeM) {
  const pxPerMm = pxPerM * MM_TIL_ENHET * arkSkriftSkala(arkBreddeM)
  if (pxPerMm > 0 && pxPerMm < TEKST_GULV_PX_PER_MM) {
    return Math.min(TEKST_MAKS_LOFT, TEKST_GULV_PX_PER_MM / pxPerMm)
  }
  if (!(pxPerMm > TEKST_KNEKK_PX_PER_MM)) return 1
  return Math.pow(TEKST_KNEKK_PX_PER_MM / pxPerMm, 1 - TEKST_VEKST)
}

// En klone av kart-SVG-en (eksport, 3D-tekstur) arver rotas inline-stil, og
// skal ikke arve hvor langt inn brukeren tilfeldigvis sto zoomet.
export function nullstillZoomKomp(svgEl) {
  const bruker = svgEl?.style?.getPropertyValue('--strek-bruker')
  if (bruker) svgEl.style.setProperty('--stroke-scale', bruker)
  const tekst = svgEl?.style?.getPropertyValue('--tekst-bruker')
  if (tekst) svgEl.style.setProperty('--label-scale', tekst)
  svgEl?.classList?.remove('navn-komp')
}

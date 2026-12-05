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

// En klone av kart-SVG-en (eksport, 3D-tekstur) arver rotas inline-stil, og
// skal ikke arve hvor langt inn brukeren tilfeldigvis sto zoomet.
export function nullstillZoomKomp(svgEl) {
  const bruker = svgEl?.style?.getPropertyValue('--strek-bruker')
  if (bruker) svgEl.style.setProperty('--stroke-scale', bruker)
}

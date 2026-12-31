// Skriftstørrelsen brukeren har valgt i telefonen eller nettleseren, som faktor
// av standarden. Tre kilder, fordi ingen av dem finnes overalt:
//   medium                      nettleserens egen skriftstørrelse (desktop, Firefox på Android)
//   env(preferred-text-scale)   Android-innstillingen i Chrome
//   -apple-system-body          «Større tekst» på iPhone og iPad (17 px er standard)
const STANDARD_PX = 16
const APPLE_STANDARD_PX = 17

/** Største av kildene, aldri under 1. Største og ikke produkt: to kan speile samme valg. */
export function systemSkalaFra({ medium, env, apple } = {}) {
  const gyldige = [medium / STANDARD_PX, env / STANDARD_PX, apple / APPLE_STANDARD_PX]
    .filter(n => Number.isFinite(n) && n > 0)
  return Math.max(1, ...gyldige)
}

export function lesSystemSkala(dok = globalThis.document) {
  try {
    const el = dok.createElement('span')
    dok.documentElement.appendChild(el)
    const maal = (stil) => {
      el.style.cssText = `position:absolute;visibility:hidden;${stil}`
      return parseFloat(getComputedStyle(el).fontSize)
    }
    try {
      return systemSkalaFra({
        medium: maal('font-family:sans-serif;font-size:medium'),
        env: maal(`font-size:calc(${STANDARD_PX}px * env(preferred-text-scale, 1))`),
        apple: globalThis.CSS?.supports?.('font', '-apple-system-body') ? maal('font:-apple-system-body') : undefined,
      })
    } finally { el.remove() }
  } catch { return 1 }
}

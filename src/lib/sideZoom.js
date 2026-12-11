const TERSKEL = 1.02

export function sideZoomet(vv = globalThis.visualViewport) {
  return (vv?.scale ?? 1) > TERSKEL
}

// Nettleseren har ikke noe API for å sette sidezoomen. Chromium bruker
// `initial-scale` på nytt når verdien ENDRES (målt: maximum-scale alene gjør
// ingenting der); Safari klemmer mot `maximum-scale`. Derfor begge, og så
// tilbake til det opprinnelige innholdet så brukeren kan zoome igjen.
export function nullstillSideZoom(doc = globalThis.document, vv = globalThis.visualViewport) {
  if (!doc || !sideZoomet(vv)) return false
  const meta = doc.querySelector('meta[name="viewport"]')
  if (!meta) return false
  const opprinnelig = meta.getAttribute('content') ?? ''
  const uten = opprinnelig.split(',').map(s => s.trim())
    .filter(s => s && !/^(initial|maximum|minimum)-scale\b/i.test(s) && !/^user-scalable\b/i.test(s))
  meta.setAttribute('content', [...uten, 'initial-scale=1.001', 'maximum-scale=1.001'].join(', '))
  const tilbake = () => meta.setAttribute('content', opprinnelig)
  const raf = globalThis.requestAnimationFrame
  if (raf) raf(() => raf(tilbake)); else tilbake()
  return true
}

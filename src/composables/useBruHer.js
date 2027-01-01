// Broen man har trykket på i 2D, med de samme opplysningene som kortet i 3D.
import { shallowRef, watch, onScopeDispose } from 'vue'

export function useBruHer({ contextMenuPoint, contextMenuOpen, meta, lesSvg }) {
  /** Broen i arkets meter, eller null. */
  const bruHer = shallowRef(null)
  const stibruer = new WeakMap()
  let token = 0
  let avbryt = null

  async function lesStibruer() {
    const svg = lesSvg()
    if (!svg) return []
    if (!stibruer.has(svg)) {
      const [{ stibruerFraSvgEl, STIBRU_KODER }, { stinettFeaturesFromSvgEl }] = await Promise.all([
        import('../lib/stibruer.js'), import('../lib/stinettAnalyse.js'),
      ])
      stibruer.set(svg, stibruerFraSvgEl(svg, stinettFeaturesFromSvgEl(svg, new Set(STIBRU_KODER))))
    }
    return stibruer.get(svg)
  }

  watch([contextMenuPoint, contextMenuOpen], async ([p, apen]) => {
    const min = ++token
    avbryt?.abort()
    bruHer.value = null
    const m = meta.value
    if (!p || !apen || !m) return
    avbryt = new AbortController()
    const { signal } = avbryt
    try {
      const [{ hentBruerVed, bruVed }, { utenDoble }, sti] = await Promise.all([
        import('../lib/nvdbBruer.js'), import('../lib/stibruer.js'), lesStibruer(),
      ])
      if (min !== token) return
      bruHer.value = bruVed(sti, p.svgX, p.svgY)
      const fraVegen = await hentBruerVed(m, p.svgX, p.svgY, { signal })
      if (min !== token) return
      bruHer.value = bruVed([...fraVegen, ...utenDoble(sti, fraVegen)], p.svgX, p.svgY)
    } catch (e) {
      if (min === token) console.warn('[bro] Vegdatabanken svarte ikke:', e)
    }
  })
  onScopeDispose(() => { token++; avbryt?.abort() })

  return { bruHer }
}

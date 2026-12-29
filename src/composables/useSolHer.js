// «Sol her fra 07:40 til 19:15» i punkt-arket. Regnes først når arket står, og
// med fjellene rundt når de er framme innen fristen.
import { ref, watch, onScopeDispose } from 'vue'
import { nordavvikForMeta } from '../lib/utm.js'

// Arket glir inn på rundt 200 ms.
const ETTER_ARKET_MS = 300
const VENT_PAA_FJELL_MS = 6000

const vent = (ms) => new Promise((ferdig) => { setTimeout(ferdig, ms) })
const naarLedig = () => new Promise((ferdig) => {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(() => ferdig(), { timeout: 500 })
  else setTimeout(ferdig, 0)
})

export function useSolHer({
  contextMenuPoint, contextMenuOpen, contextMenuInfo, meta, storedDem, ensureDem,
}) {
  /** null | { status: 'loading' } | { status: 'done', tekst, fjell: 'med'|'delvis'|'uten' } */
  const solHer = ref(null)
  let token = 0

  watch(contextMenuPoint, async (p) => {
    const min = ++token
    solHer.value = null
    const m = meta.value
    if (!p || !contextMenuOpen.value || !contextMenuInfo.value?.inside || !m) return
    if (m.kystStatus?.demKilde?.startsWith('synthetic')) return
    solHer.value = { status: 'loading' }
    const gjelder = () => min === token
    try {
      await vent(ETTER_ARKET_MS)
      if (!gjelder()) return
      await ensureDem()
      if (!gjelder()) return
      const dem = storedDem.value
      const info = contextMenuInfo.value
      // Innsjøer uten målt flate står som 0 m i høydedataene, altså nede i et hull.
      if (!dem || !info || (info.isWater && !(info.vannflateM > 0.5))) {
        solHer.value = null
        return
      }
      const [{ solHer: regn, solTekst }, { hentFjellRundt }] = await Promise.all([
        import('../lib/tour3d/solHer.js'),
        import('../lib/fjellRundt.js'),
      ])
      if (!gjelder()) return
      const vis = async (rundt) => {
        await naarLedig()
        if (!gjelder()) return
        const tekst = solTekst(regn({
          dem, x: p.svgX, y: p.svgY, lat: info.lat, lon: info.lon,
          nordavvik: nordavvikForMeta(m), rundt,
        }))
        solHer.value = tekst
          ? { status: 'done', tekst, fjell: !rundt ? 'uten' : rundt.hull ? 'delvis' : 'med' }
          : null
      }
      const fjell = hentFjellRundt(m)
      const iTide = await Promise.race([fjell, vent(VENT_PAA_FJELL_MS).then(() => undefined)])
      if (!gjelder()) return
      await vis(iTide ?? null)
      if (iTide !== undefined) return
      const sent = await fjell
      if (sent && gjelder()) await vis(sent)
    } catch {
      if (gjelder()) solHer.value = null
    }
  })
  onScopeDispose(() => { token++ })

  return { solHer }
}

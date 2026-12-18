// Fokus på én rad i en «Lagret»-liste (v9.0.46): raden rulles fram og første
// knapp får fokus når `fokusId` settes — fra et trykk på elementet i kartet.
import { watch, nextTick } from 'vue'
import { rullTilRad } from '../lib/rullTilRad.js'

export function useFokusRad(fokusId, rotRef) {
  watch(fokusId, async (id) => {
    if (!id) return
    await nextTick()
    const rad = rotRef.value?.querySelector(`[data-rad-id="${CSS.escape(id)}"]`)
    if (!rad) return
    rullTilRad(rad)
    rad.querySelector('button:not([disabled])')?.focus({ preventScroll: true })
  }, { immediate: true, flush: 'post' })
}

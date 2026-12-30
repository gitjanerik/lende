import { ref, watch } from 'vue'

// De små 3D-flaggene i localStorage. De går ikke gjennom en prop-kjede fordi 3D-viseren,
// som leser dem, monteres først etterpå. Den leser nøklene ved MONTERING og ikke reaktivt:
// et bytte virker først ved neste 3D-økt.
//
// Refen caches per nøkkel, så to kallsteder på samme flagg deler tilstand.
const lager = new Map()

function les(nokkel) {
  try { return localStorage.getItem(nokkel) === '1' } catch { return false }
}

/**
 * @param {string} nokkel localStorage-nøkkelen (prefikses `lende-` som resten)
 * @returns {{ pa: import('vue').Ref<boolean>, sett: (v: boolean) => void }}
 */
export function useDemoFlagg(nokkel) {
  if (!lager.has(nokkel)) {
    const pa = ref(les(nokkel))
    watch(pa, (v) => {
      try { localStorage.setItem(nokkel, v ? '1' : '0') } catch { /* privat modus */ }
    })
    lager.set(nokkel, pa)
  }
  const pa = lager.get(nokkel)
  return { pa, sett: (v) => { pa.value = !!v } }
}

// Nøklene samlet, så et navn ikke skrives av for hånd på to steder. Viewer3D
// har sine egne konstanter med samme verdier — den leser ved montering og skal
// ikke importere en reaktiv modul for det — og en test holder de to settene
// like.
export const DEMO_NOKLER = {
  vaer: 'lende-3d-vaerdemo',
  nordlys: 'lende-3d-nordlysdemo',
  himmelTvang: 'lende-3d-himmel-tvang',
}

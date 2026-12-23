import { ref, watch } from 'vue'

// Autofliser (v10.1.0): preferansen er en modulnivå-singleton, så Preferanser
// og kartet leser samme tilstand. Av som standard — et autobygg bruker nett og
// lagring uten et trykk.
export const AUTOFLIS_NOKKEL = 'lende-autofliser'

function les() {
  try { return localStorage.getItem(AUTOFLIS_NOKKEL) === '1' } catch { return false }
}

const pa = ref(les())

watch(pa, (v) => {
  try {
    if (v) localStorage.setItem(AUTOFLIS_NOKKEL, '1')
    else localStorage.removeItem(AUTOFLIS_NOKKEL)
  } catch { /* privat modus / kvote */ }
})

export function useAutofliser() {
  return { pa }
}

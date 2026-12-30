import { ref, watch, computed } from 'vue'
import { useUiTheme } from './useUiTheme.js'
import { kontrast } from '../lib/uiKontrast.js'
import { HOVEDFARGER, STANDARD_FARGE, gyldigFarge, hovedfargeCss, lagPalett } from '../lib/hovedfarge.js'

export const HOVEDFARGE_NOKKEL = 'lende-hovedfarge'

function les() {
  try {
    const v = localStorage.getItem(HOVEDFARGE_NOKKEL)
    return gyldigFarge(v) ? v.toLowerCase() : STANDARD_FARGE
  } catch { return STANDARD_FARGE }
}

const farge = ref(les())

function mal(hex) {
  if (typeof document === 'undefined') return
  let stil = document.getElementById('lende-hovedfarge')
  if (!stil) {
    stil = document.createElement('style')
    stil.id = 'lende-hovedfarge'
    document.head.append(stil)
  }
  stil.textContent = hovedfargeCss(hex)
}

watch(farge, (v) => {
  try {
    if (v === STANDARD_FARGE) localStorage.removeItem(HOVEDFARGE_NOKKEL)
    else localStorage.setItem(HOVEDFARGE_NOKKEL, v)
  } catch { /* privat modus / kvote */ }
  mal(v)
})
mal(farge.value)

export function useHovedfarge() {
  const { resolved } = useUiTheme()
  const vist = (hex) => (hex === STANDARD_FARGE
    ? { fyll: hex, on: '#1f1a05', justert: false }
    : lagPalett(hex, resolved.value))
  return {
    farge,
    resolved,
    // Prøvene viser fargen slik den er valgt. Justert til lyst tema blir flere av dem for like.
    valg: HOVEDFARGER.map((v) => ({ ...v, hake: kontrast(v.hex, '#111111') >= 4.5 ? '#111111' : '#ffffff' })),
    egen: computed(() => !HOVEDFARGER.some((v) => v.hex === farge.value)),
    naa: computed(() => vist(farge.value)),
    velg(hex) { if (gyldigFarge(hex)) farge.value = hex.toLowerCase() },
  }
}

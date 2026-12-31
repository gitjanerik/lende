import { ref, watch } from 'vue'

const NOKKEL = 'lende-show-full-names'

const fulleNavn = ref((() => {
  try { return localStorage.getItem(NOKKEL) === '1' } catch { return false }
})())
watch(fulleNavn, (v) => {
  try { localStorage.setItem(NOKKEL, v ? '1' : '0') } catch { /* privat modus */ }
})

export function useFulleNavn() { return { fulleNavn } }

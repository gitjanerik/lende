import { computed, nextTick, ref, watch } from 'vue'

// Nøkkelen lagrer SEKSJONEN, med de samme verdiene som da hver seksjon var en
// egen fane. Derfor lander gamle brukere der de sist var, uten migrering.
export const VALG_NOKKEL = 'lende-mapview-active-tab'

// «app» gjelder brukeren og ikke arket. Den står bak en egen knapp og ikke i
// fanerada.
export const VALG_FANER = [
  { key: 'vis', label: 'Vis', seksjoner: [{ key: 'lag', label: 'Detaljer' }] },
  { key: 'stil', label: 'Stil', seksjoner: [{ key: 'kartstil', label: 'Stil' }] },
  { key: 'del', label: 'Del', seksjoner: [{ key: 'eksport', label: 'Eksport' }] },
  { key: 'app', label: 'Preferanser', utenforRada: true, seksjoner: [
    { key: 'pref', label: 'Appen' },
    { key: 'om', label: 'Nye kart' },
    { key: 'utvikler', label: 'Utvikler', kunEgne: true },
  ] },
]

export function faneForSeksjon(seksjon, faner = VALG_FANER) {
  return faner.find(f => f.seksjoner.some(s => s.key === seksjon))?.key ?? null
}

export function synligeFaner(egetKart) {
  return VALG_FANER.map(f => ({
    ...f, seksjoner: f.seksjoner.filter(s => egetKart || !s.kunEgne),
  }))
}

export function nesteFane(tast, naa, keys) {
  const i = keys.indexOf(naa)
  if (tast === 'ArrowRight' || tast === 'ArrowDown') return keys[(i + 1) % keys.length]
  if (tast === 'ArrowLeft' || tast === 'ArrowUp') return keys[(i - 1 + keys.length) % keys.length]
  if (tast === 'Home') return keys[0]
  if (tast === 'End') return keys[keys.length - 1]
  return null
}

export function useValgFaner({ egetKart, rulleflate }) {
  const alle = computed(() => synligeFaner(egetKart()))
  const faner = computed(() => alle.value.filter(f => !f.utenforRada))
  const appSeksjoner = computed(() => alle.value.find(f => f.utenforRada).seksjoner)

  const seksjon = ref('lag')
  try {
    const lagret = localStorage.getItem(VALG_NOKKEL)
    if (faner.value.some(f => f.key === faneForSeksjon(lagret))) seksjon.value = lagret
  } catch { /* privat modus */ }

  const fane = computed(() => faneForSeksjon(seksjon.value))
  const iAppen = computed(() => fane.value === 'app')
  let kartSeksjon = seksjon.value

  watch(seksjon, (v) => {
    // Preferanser huskes ikke: skuffa skal åpne på kartet man ser på.
    if (faneForSeksjon(v) !== 'app') {
      kartSeksjon = v
      try { localStorage.setItem(VALG_NOKKEL, v) } catch { /* full kvote */ }
    }
    // `post` og ikke `nextTick`: tannhjulene i dokka ruller til en seksjon i
    // `nextTick`, og en nullstilling etter den ville tatt rullingen tilbake.
    if (rulleflate.value) rulleflate.value.scrollTop = 0
  }, { flush: 'post' })
  watch(alle, (liste) => {
    if (!faneForSeksjon(seksjon.value, liste)) seksjon.value = 'lag'
  })

  function velgFane(key) {
    const f = faner.value.find(x => x.key === key)
    if (f) seksjon.value = f.seksjoner[0].key
  }
  function fokus(id) {
    nextTick(() => document.getElementById(id)?.focus({ preventScroll: true }))
  }
  function apneAppen() {
    seksjon.value = 'pref'
    fokus('valg-tilbake')
  }
  function tilKartet() {
    seksjon.value = kartSeksjon
    fokus('valg-til-appen')
  }

  function onFaneTast(e) {
    const neste = nesteFane(e.key, fane.value, faner.value.map(f => f.key))
    if (!neste) return
    e.preventDefault()
    velgFane(neste)
    fokus(`valg-fane-${neste}`)
  }

  return {
    valgFaner: faner, valgFane: fane, activeTab: seksjon, valgIAppen: iAppen,
    appSeksjoner, velgFane, apneAppen, tilKartet, onFaneTast,
  }
}

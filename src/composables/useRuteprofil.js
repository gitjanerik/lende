// Høydeprofilen til ruta som vises: profil og stigning per forslag, om
// profilpanelet er åpent, og merket som følger fingeren langs ruta i kartet.
// Regnestykkene bor i lib/ruteStigning.js og lib/elevationProfile.js.
import { ref, computed, watch, nextTick, onScopeDispose } from 'vue'
import { sampleProfile } from '../lib/elevationProfile.js'
import { hoydeOppslag, stigningLangsRuta } from '../lib/ruteStigning.js'

// Så lenge må fingeren stå stille før kartet flytter seg etter merket.
const RO_MS = 250
const KANT_PX = 28

/**
 * @param {{
 *   sti: object, flate: object, storedDem: import('vue').Ref, punktSkala: () => number,
 *   friFlate: () => {topp:number, bunn:number, venstre:number, hoyre:number}|null,
 *   panTo: Function,
 * }} deps  `friFlate` er delen av kartet panelene ikke dekker, i flatas piksler
 */
export function useRuteprofil({ sti, flate, storedDem, punktSkala, friFlate, panTo }) {
  const onsket = ref(false)
  const sted = ref(0)
  const merkeEl = ref(null)
  const vises = computed(() => sti.mode.value === 'showing' || sti.mode.value === 'following')

  const profiler = computed(() => {
    if (!vises.value) return []
    // Aktiv flis først fra storedDem: kartflata får den et øyeblikk senere.
    const hoydeVed = hoydeOppslag([{ dem: storedDem.value }, ...(flate.kf.value?.hoydedata() ?? [])])
    if (!hoydeVed) return []
    return sti.routes.value.map((r) => {
      if (!r?.coordinates?.length) return null
      const profil = sampleProfile({ points: r.coordinates.map(([x, y]) => ({ x, y })) }, hoydeVed, punktSkala())
      return profil?.samples.some((s) => s.elev != null) ? { profil, hoydeVed, koord: r.coordinates } : null
    })
  })
  const stiRouteClimbs = computed(() => profiler.value.map((p) =>
    (p ? { ascent: p.profil.totalAscent, descent: p.profil.totalDescent } : null)))
  const stiSelectedClimb = computed(() => stiRouteClimbs.value[sti.selectedRouteIdx.value] ?? null)

  const ruteprofil = computed(() => {
    const p = profiler.value[sti.selectedRouteIdx.value]
    const stigning = p && stigningLangsRuta(p.koord, p.hoydeVed, punktSkala())
    return stigning ? { profil: p.profil, stigning } : null
  })
  const profilApen = computed(() => onsket.value && !!ruteprofil.value)

  function plasserMerke() {
    const kf = flate.kf.value, el = merkeEl.value
    if (!profilApen.value || !kf || !el) return null
    const p = ruteprofil.value.stigning.ved(sted.value)
    const [x, y] = kf.tilSkjerm(p.x, p.y)
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    return { p, x, y }
  }

  // Merket kan ligge utenfor bildet eller bak et panel. Kartet følger først når
  // fingeren hviler, så det ikke rykker under et raskt drag.
  let roTimer = 0
  function hentFram() {
    clearTimeout(roTimer)
    const m = plasserMerke(), f = friFlate()
    if (!m || !f) return
    if (m.x >= f.venstre + KANT_PX && m.x <= f.hoyre - KANT_PX
        && m.y >= f.topp + KANT_PX && m.y <= f.bunn - KANT_PX) return
    panTo(m.p.x, m.p.y, {
      keepRotation: true, focusX: (f.venstre + f.hoyre) / 2, focusY: (f.topp + f.bunn) / 2,
    })
  }

  let bilde = 0, neste = 0
  function flyttTil(m) {
    neste = m
    bilde ||= requestAnimationFrame(() => {
      bilde = 0
      sted.value = neste
      plasserMerke()
      clearTimeout(roTimer)
      roTimer = setTimeout(hentFram, RO_MS)
    })
  }

  function settProfil(apen) {
    onsket.value = !!apen && !!ruteprofil.value
    sted.value = 0
  }

  flate.pa('endring', plasserMerke)
  flate.pa('ro', plasserMerke)
  watch(profilApen, (apen) => { if (apen) nextTick(plasserMerke); else clearTimeout(roTimer) })
  watch(() => sti.mode.value, () => { if (!vises.value) onsket.value = false })
  watch(ruteprofil, () => { sted.value = 0; nextTick(plasserMerke) })
  onScopeDispose(() => { clearTimeout(roTimer); cancelAnimationFrame(bilde) })

  return {
    stiRouteClimbs, stiSelectedClimb, ruteprofil, profilApen, profilSted: sted, profilMerkeEl: merkeEl,
    settProfil, flyttProfilTil: flyttTil,
    ruteStrekninger: () => (profilApen.value ? ruteprofil.value.stigning.strekninger : null),
  }
}

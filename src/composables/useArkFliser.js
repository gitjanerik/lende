// Naboflisene i kartflata (lib/kartflate): samme navn og samme modell som
// useGhostTiles, men flisene er FULLE ark i samme virtualiserte flate. Det
// finnes derfor ingen festing og ingen node-kø — kartflata monterer bare det
// som står i utsnittet, uansett hvilken flis det ligger i.

import { ref } from 'vue'
import { listMaps as listStoredMaps, loadMap as loadStoredMap } from '../lib/mapStorage.js'
import { unpackDem } from '../lib/demSampling.js'
import { tileOffset, tilesAreGridCompatible } from '../lib/tileCache.js'
import { lesNavnIFlis } from '../lib/kartNavn.js'
import { logPerf } from '../lib/perfLog.js'

const MIN_TAK = 12

function flisBytes(e) {
  if (Number.isFinite(e?.sizeBytes)) return e.sizeBytes
  return (e?.svg?.length ?? 0) + (e?.dem?.buffer?.byteLength ?? 0)
}

// En flis som bygges om beholder id og plass: N50-arket blir OSM-arket. Uten
// størrelsen og `utenOsm` i nøkkelen ville flata beholdt det gamle arket.
export function flisVersjon(e, rekt) {
  return `${rekt.x},${rekt.y}|${flisBytes(e)}|${e?.utenOsm ? 'n50' : 'osm'}`
}

function pakkUt(dem) {
  if (!dem) return null
  try { return unpackDem(dem) } catch { return null }
}

function parse(tekst) {
  let rot
  try { rot = new DOMParser().parseFromString(tekst, 'image/svg+xml').documentElement } catch { return null }
  if (rot?.localName !== 'svg' || rot.querySelector('parsererror')) return null
  return rot
}

export function useArkFliser({ kf, meta, mapId, isAlive, maxTiles, hooks = {} }) {
  const ghostRects = ref([])
  const mosaikkStats = ref({ modellert: 0, noder: 0, festet: 0, tak: 0 })
  const GHOST_TRIGGER_SUPPRESS_FRAC = 0.35
  const radiusFliser = () => Math.max(3, maxTiles?.value ?? 3)
  const flisTak = () => Math.max(MIN_TAK, maxTiles?.value ?? MIN_TAK)
  const navnCache = new Map()
  const plass = new Map()
  let token = 0
  let pagar = Promise.resolve()

  const iFlata = (id) => !!kf.value?.fliser.some((f) => f.id === id)

  function rektFraBbox(ub, m) {
    if (!ub || ub.minE == null || ub.maxN == null) return null
    const w = Math.round(ub.maxE - ub.minE)
    const h = Math.round(ub.maxN - ub.minN)
    if (!(w > 0) || !(h > 0)) return null
    if (!tilesAreGridCompatible(
      { minE: m.minE, minN: m.minN, widthM: m.widthM, heightM: m.heightM },
      { minE: ub.minE, minN: ub.minN, widthM: w, heightM: h })) return null
    const off = tileOffset({ minE: m.minE, maxN: m.maxN }, { minE: ub.minE, maxN: ub.maxN })
    if (!off) return null
    // Hele meter: flisene er snappet til rutenettet, og en float-rest i
    // UTM-subtraksjonen ville gitt en hårfin søm.
    const x = Math.round(off.dx)
    const y = Math.round(off.dy)
    if (Math.abs(x) > radiusFliser() * m.widthM || Math.abs(y) > radiusFliser() * m.heightM) return null
    return { x, y, w, h }
  }

  function oppdaterStats() {
    const inne = ghostRects.value.filter((r) => iFlata(r.id)).length
    mosaikkStats.value = { modellert: ghostRects.value.length, noder: inne, festet: inne, tak: flisTak() }
  }

  // Legger én lagret flis i flata. Navnene leses av den parsede fila FØR
  // kartflata tar den: der blir bladene løsrevet, og søket skal ha hele arket.
  function settInn(flate, post, rekt) {
    const rot = parse(post.svg)
    if (!rot) return false
    navnCache.set(post.id, lesNavnIFlis(rot).map((n) => ({ ...n, el: null, x: n.x + rekt.x, y: n.y + rekt.y })))
    try {
      flate.leggTilFlis(rot, { id: post.id, dx: rekt.x, dy: rekt.y, dem: pakkUt(post.dem) })
    } catch (feil) {
      console.warn('Naboflis hoppet over', post.id, feil)
      navnCache.delete(post.id)
      return false
    }
    plass.set(post.id, flisVersjon(post, rekt))
    return true
  }

  async function renderGhostTiles() {
    const mitt = ++token
    const gyldig = () => mitt === token && isAlive() && kf.value === flate
    const flate = kf.value
    const m = meta.value
    if (!flate || !m || m.minE == null) { ghostRects.value = []; return }

    let lagret
    try { lagret = await listStoredMaps() } catch { return }
    if (!gyldig()) return

    const senter = m.bbox
      ? { lat: (m.bbox.south + m.bbox.north) / 2, lon: (m.bbox.west + m.bbox.east) / 2 }
      : null
    const radiusGrader = senter ? (radiusFliser() + 1) * (m.widthM / 111320) : Infinity
    const naer = lagret
      .filter((t) => t.id !== mapId.value && t.center && (!senter || Math.abs(t.center.lat - senter.lat) < radiusGrader))
      .map((t) => ({ t, d: senter ? Math.hypot(t.center.lat - senter.lat, t.center.lon - senter.lon) : 0 }))
      .sort((a, b) => a.d - b.d)

    const rekter = []
    for (const { t } of naer) {
      if (rekter.length >= flisTak()) break
      const rekt = rektFraBbox(t.utmBbox, m)
      if (rekt) rekter.push({ id: t.id, isAuto: !!t.isAuto, bytes: flisBytes(t), versjon: flisVersjon(t, rekt), ...rekt })
    }

    const skalSta = new Set(rekter.map((r) => r.id))
    for (const f of flate.fliser.slice(1)) {
      if (skalSta.has(f.id)) continue
      flate.fjernFlis(f.id)
      navnCache.delete(f.id)
    }
    ghostRects.value = rekter
    oppdaterStats()
    hooks.arkEndret?.()

    const t0 = performance.now()
    let nye = 0
    for (const r of rekter) {
      if (iFlata(r.id)) {
        if (plass.get(r.id) === r.versjon) continue
        flate.fjernFlis(r.id)
      }
      let post
      try { post = await loadStoredMap(r.id) } catch { continue }
      if (!gyldig()) return
      if (!post?.svg) continue
      if (settInn(flate, post, r)) nye++
      oppdaterStats()
    }
    if (nye) logPerf(`[mosaikk] kartflate: ${nye} fliser inn på ${Math.round(performance.now() - t0)} ms, ${rekter.length} i arket`)
  }

  function render() {
    pagar = renderGhostTiles().catch(() => {})
    return pagar
  }

  async function leggTilSpokelse(tileId) {
    const flate = kf.value
    const m = meta.value
    if (!flate || !m || m.minE == null || !tileId || iFlata(tileId)) return false
    const mitt = token
    let post
    try { post = await loadStoredMap(tileId) } catch { return false }
    if (mitt !== token || !isAlive() || kf.value !== flate || !post?.svg) return false
    const rekt = rektFraBbox(post.utmBbox, m)
    if (!rekt || !settInn(flate, post, rekt)) return false
    ghostRects.value = [
      ...ghostRects.value.filter((r) => r.id !== tileId),
      { id: tileId, isAuto: !!post.isAuto, bytes: flisBytes(post), ...rekt },
    ]
    oppdaterStats()
    hooks.arkEndret?.()
    return true
  }

  async function alleArkNavn(vedDel) {
    const samle = () => ghostRects.value.flatMap((r) => navnCache.get(r.id) ?? [])
    if (typeof vedDel === 'function') vedDel(samle())
    await pagar
    if (typeof vedDel === 'function') vedDel(samle())
    return samle()
  }

  const medHele = (fn) => (kf.value ? kf.value.medHeleArket(fn) : fn())

  function teardownGhostTiles() {
    token++
    ghostRects.value = []
    navnCache.clear()
    plass.clear()
  }

  return {
    ghostRects, GHOST_TRIGGER_SUPPRESS_FRAC, mosaikkStats,
    renderGhostTiles: render,
    leggTilSpokelse,
    alleArkNavn,
    medAlleSpokelserFestet: medHele,
    medAlleSpokelserFestetAsync: async (fn) => (kf.value ? kf.value.medHeleArketAsync(fn) : fn()),
    updateGhostReliefOpacity: () => {},
    retoneGhostRelieff: () => {},
    scheduleGhostFeste: () => {},
    anvendGhostFeste: () => {},
    teardownGhostTiles,
  }
}

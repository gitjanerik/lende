// Naboflisene i kartflata (lib/kartflate). Flisene er FULLE ark i samme
// virtualiserte flate, så det finnes ingen festing og ingen node-kø —
// kartflata monterer bare det som står i utsnittet, uansett hvilken flis det
// ligger i. Navnene (`ghostRects`, `renderGhostTiles`, `…Spokelse…`) er arvet
// fra mosaikken dette avløste.
//
// `ghostRects` er HELE arket; i kartflatas indeks står bare flisene nær
// utsnittet (lib/arkRekkevidde.js). Det som trenger alle, holder arket helt
// med `holdHeleArket()`.

import { ref } from 'vue'
import { listMaps as listStoredMaps, loadMap as loadStoredMap } from '../lib/mapStorage.js'
import { unpackDem } from '../lib/demSampling.js'
import { tileOffset, tilesAreGridCompatible } from '../lib/tileCache.js'
import { lesNavnIFlis } from '../lib/kartNavn.js'
import { deleteMap, updateMap } from '../lib/mapStorage.js'
import { velgFliserIFlata, velgAutoRydding, autoFliserIBildet } from '../lib/arkRekkevidde.js'
import { logPerf } from '../lib/perfLog.js'

const MIN_TAK = 12
// Under en gest hentes fliser inn høyst så ofte: en flis er megabyte å parse.
const GEST_MS = 300
const SETT_MS = 24 * 3600 * 1000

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

export function useArkFliser({ kf, meta, mapId, isAlive, maxTiles, pa = null, hooks = {} }) {
  const ghostRects = ref([])
  const mosaikkStats = ref({ modellert: 0, noder: 0, festet: 0, tak: 0 })
  const GHOST_TRIGGER_SUPPRESS_FRAC = 0.35
  const radiusFliser = () => Math.max(3, maxTiles?.value ?? 3)
  const flisTak = () => Math.max(MIN_TAK, maxTiles?.value ?? MIN_TAK)
  const navnCache = new Map()
  const plass = new Map()
  const navnVer = new Map()
  let token = 0
  let pagar = Promise.resolve()
  let hold = 0
  let folger = null
  let igjen = false
  let sistGest = 0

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
  const lesNavn = (rot, rekt) => lesNavnIFlis(rot).map((n) => ({ ...n, el: null, x: n.x + rekt.x, y: n.y + rekt.y }))

  function settInn(flate, post, rekt) {
    const rot = parse(post.svg)
    if (!rot) return false
    navnCache.set(post.id, lesNavn(rot, rekt))
    navnVer.set(post.id, rekt.versjon)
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
      if (rekt) rekter.push({ id: t.id, isAuto: !!t.isAuto, autoBygd: t.autoBygd === true, sistSett: t.sistSett ?? null, opprettet: t.opprettet ?? null, bytes: flisBytes(t), versjon: flisVersjon(t, rekt), ...rekt })
    }

    // En flis som ikke lenger hører til arket, eller er bygd om, tas ut.
    const versjon = new Map(rekter.map((r) => [r.id, r.versjon]))
    for (const f of flate.fliser.slice(1)) {
      if (versjon.get(f.id) === plass.get(f.id)) continue
      flate.fjernFlis(f.id)
      plass.delete(f.id)
      navnCache.delete(f.id)
    }
    for (const id of [...navnCache.keys()]) if (versjon.get(id) !== navnVer.get(id)) navnCache.delete(id)
    ghostRects.value = rekter
    flate.settPlasser(rekter.map((r) => [r.x, r.y, r.x + r.w, r.y + r.h]))
    oppdaterStats()
    hooks.arkEndret?.()

    await folg()
    if (gyldig()) void ryddAuto(rekter)
  }

  // Auto-bygde fliser som har stått usett, slettes når arket nærmer seg taket.
  // Bare dette arkets fliser er med, og aldri en flis brukeren har bestilt.
  async function ryddAuto(rekter) {
    const ut = velgAutoRydding({ rekter, tak: maxTiles?.value ?? 0, naa: Date.now() })
    if (!ut.length) return
    for (const id of ut) { try { await deleteMap(id) } catch { /* neste runde */ } }
    logPerf(`[mosaikk] ryddet ${ut.length} auto-bygde fliser`)
    render()
  }

  function merkSett(utsnitt) {
    const naa = Date.now()
    for (const id of autoFliserIBildet({ utsnitt, rekter: ghostRects.value })) {
      const r = ghostRects.value.find((x) => x.id === id)
      if (naa - (r.sistSett ?? 0) < SETT_MS) continue
      r.sistSett = naa
      updateMap(id, { sistSett: naa }).catch(() => {})
    }
  }

  // Tar flisene nær utsnittet inn i indeksen og de fjerne ut. Ett løp om
  // gangen; et kall mens det går, gir ett løp til.
  async function folgEn({ bareInn = false } = {}) {
    const mitt = token
    const flate = kf.value
    const m = meta.value
    const gyldig = () => mitt === token && isAlive() && kf.value === flate
    if (!flate || !m) return
    if (flate.bareAktiv && !hold) return
    const rekter = ghostRects.value
    const utsnitt = flate.kamera.utsnitt()
    const inne = new Set(flate.fliser.slice(1).map((f) => f.id))
    const { inn, ut } = hold
      ? { inn: rekter.filter((r) => !inne.has(r.id)).map((r) => r.id), ut: [] }
      : velgFliserIFlata({ utsnitt, rekter, inne, flisM: Math.max(m.widthM, m.heightM) })
    if (!bareInn) {
      for (const id of ut) { flate.fjernFlis(id); plass.delete(id) }
      merkSett(utsnitt)
    }
    const t0 = performance.now()
    let nye = 0
    for (const id of inn) {
      const r = rekter.find((x) => x.id === id)
      let post
      try { post = await loadStoredMap(id) } catch { continue }
      if (!gyldig()) return
      if (!post?.svg || iFlata(id)) continue
      if (settInn(flate, post, r)) nye++
      oppdaterStats()
    }
    oppdaterStats()
    if (nye || (!bareInn && ut.length)) {
      logPerf(`[mosaikk] kartflate: ${nye} inn på ${Math.round(performance.now() - t0)} ms, ${bareInn ? 0 : ut.length} ut, ${flate.fliser.length - 1} av ${rekter.length} i indeksen`)
    }
  }

  function folg(valg) {
    if (folger) { igjen = true; return folger }
    folger = folgEn(valg).catch(() => {}).finally(() => {
      folger = null
      if (igjen) { igjen = false; return folg() }
    })
    return folger
  }

  pa?.('ro', () => { void folg() })
  pa?.('endring', () => {
    const naa = performance.now()
    if (naa - sistGest < GEST_MS) return
    sistGest = naa
    void folg({ bareInn: true })
  })

  /**
   * Holder HELE arket i indeksen til den returnerte funksjonen kalles. For det
   * som leser eller kloner alle flisene: Stifinneren, 3D, eksporten.
   */
  async function holdHeleArket() {
    hold++
    let sluppet = false
    const slipp = () => {
      if (sluppet) return
      sluppet = true
      if (!--hold) void folg()
    }
    try {
      await pagar
      do { await folg() } while (folger)
    } catch { /* det som kom inn, står */ }
    return slipp
  }

  function render() {
    pagar = renderGhostTiles().catch(() => {})
    return pagar
  }

  // Navnene i hele arket. En flis som ikke har stått i indeksen parses én gang,
  // leses og kastes; navnene er små, flisa er megabyte.
  async function alleArkNavn(vedDel) {
    const mitt = token
    const samle = () => ghostRects.value.flatMap((r) => navnCache.get(r.id) ?? [])
    const si = () => { if (typeof vedDel === 'function') vedDel(samle()) }
    si()
    await pagar
    si()
    for (const r of ghostRects.value) {
      if (navnCache.has(r.id)) continue
      let post
      try { post = await loadStoredMap(r.id) } catch { continue }
      if (mitt !== token) break
      const rot = post?.svg ? parse(post.svg) : null
      if (!rot || navnCache.has(r.id)) continue
      navnCache.set(r.id, lesNavn(rot, r))
      navnVer.set(r.id, r.versjon)
      si()
    }
    return samle()
  }

  const medHele = (fn) => (kf.value ? kf.value.medHeleArket(fn) : fn())

  function teardownGhostTiles() {
    token++
    ghostRects.value = []
    navnCache.clear()
    navnVer.clear()
    plass.clear()
  }

  return {
    ghostRects, GHOST_TRIGGER_SUPPRESS_FRAC, mosaikkStats,
    renderGhostTiles: render,
    alleArkNavn,
    medAlleSpokelserFestet: medHele,
    medAlleSpokelserFestetAsync: async (fn) => {
      if (!kf.value) return fn()
      const slipp = await holdHeleArket()
      try { return await kf.value.medHeleArketAsync(fn) } finally { slipp() }
    },
    holdHeleArket,
    teardownGhostTiles,
  }
}

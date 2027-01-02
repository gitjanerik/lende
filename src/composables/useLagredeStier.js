// Lagrede stier på et kart (v9.0.43). Data og regler bor i lib/lagredeStier.js;
// her er lagringen (entry.stier i IndexedDB, som sporene), tegningen på kartet,
// og toasten med Angre / Gi navn.
//
// Å FØLGE en lagret sti går gjennom Stifinner (`sti.brukLagret`), ikke en egen
// modus: da virker følge-pillen, delingen, 3D og chattens `aktivTur` uten en
// linje til. `fulgtId` sier hvilken lagret sti som følges nå.

import { ref, computed } from 'vue'
import { loadMap, saveMap } from '../lib/mapStorage.js'
import { polylineToPath } from '../lib/pathUtils.js'
import { lagSti, sammeSti } from '../lib/lagredeStier.js'

// «Mine kart» åpner et kart med riktig ark: { id, ark: 'stier' | 'stedsmerker' }.
// Et kart fra en delt tur bestiller 'folg': den første stien følges med en gang.
// Modul-global som `stjerneFokus`, fordi lista og kartet er to ulike visninger.
export const arkBestilling = ref(null)
export function bestillArk(kartId, ark) {
  arkBestilling.value = kartId ? { id: kartId, ark } : null
}

// Orienteringens løypefiolett — «planlagt løype» på et ISOM-kart.
export const STI_FARGE = '#a626ff'
const TOAST_MS = 6000

export function useLagredeStier({ mapId, svgHostRef, scale, pxToUserUnits, stifinnerAktiv = () => false }) {
  const stier = ref([])
  const fulgtId = ref(null)
  const redigerId = ref(null)
  // { tekst, handling, kjor } — én om gangen; en ny erstatter den forrige.
  const toast = ref(null)
  let toastTimer = null

  const kanLagre = () => !!mapId && !mapId.startsWith('vardasen')

  async function load(preloaded) {
    if (!kanLagre()) { stier.value = []; fulgtId.value = null; return }
    const entry = preloaded ?? await loadMap(mapId)
    stier.value = Array.isArray(entry?.stier) ? entry.stier : []
    // Kartet lastes på nytt når detaljene er ferdige, og da følges stien fortsatt.
    if (!stier.value.some((s) => s.id === fulgtId.value)) fulgtId.value = null
  }

  async function persist() {
    if (!kanLagre()) return
    const entry = await loadMap(mapId)
    if (!entry) return
    entry.stier = JSON.parse(JSON.stringify(stier.value))
    await saveMap(entry)
  }

  function visToast(t) {
    clearTimeout(toastTimer)
    toast.value = t
    toastTimer = setTimeout(() => { toast.value = null }, TOAST_MS)
  }
  function lukkToast() {
    clearTimeout(toastTimer)
    toast.value = null
  }

  const finnLagret = (rute) => (rute ? stier.value.find((s) => sammeSti(s, rute)) ?? null : null)

  /** Lagrer ruta; finnes samme geometri fra før, returneres den i stedet for en kopi. */
  async function lagre(rute, opts, { onGiNavn } = {}) {
    if (!kanLagre() || !rute?.coordinates?.length) return null
    const finnes = finnLagret(rute)
    if (finnes) {
      if (finnes.synlig === false) await veksleSynlig(finnes.id)
      return finnes
    }
    const ny = lagSti(rute, opts)
    stier.value = [...stier.value, ny]
    await persist()
    visToast({
      tekst: `Lagret som «${ny.navn}»`,
      handling: 'Gi navn',
      kjor: () => { lukkToast(); onGiNavn?.(ny.id) },
    })
    return ny
  }

  async function slett(id) {
    const i = stier.value.findIndex((s) => s.id === id)
    if (i < 0) return
    const borte = stier.value[i]
    stier.value = stier.value.filter((s) => s.id !== id)
    if (fulgtId.value === id) fulgtId.value = null
    await persist()
    visToast({
      tekst: `Slettet «${borte.navn}»`,
      handling: 'Angre',
      kjor: async () => {
        lukkToast()
        const neste = [...stier.value]
        neste.splice(Math.min(i, neste.length), 0, borte)
        stier.value = neste
        await persist()
      },
    })
  }

  async function giNavn(id, navn) {
    const rent = String(navn ?? '').trim().slice(0, 80)
    if (!rent) return
    stier.value = stier.value.map((s) => (s.id === id ? { ...s, navn: rent } : s))
    await persist()
  }

  async function veksleSynlig(id) {
    stier.value = stier.value.map((s) => (s.id === id ? { ...s, synlig: s.synlig === false } : s))
    await persist()
  }

  async function settAlleSynlig(synlig) {
    stier.value = stier.value.map((s) => ({ ...s, synlig }))
    await persist()
  }

  const fulgt = computed(() => stier.value.find((s) => s.id === fulgtId.value) ?? null)

  function render() {
    const svg = svgHostRef.value?.querySelector('svg')
    if (!svg) return
    const ns = 'http://www.w3.org/2000/svg'
    let layer = svg.querySelector('#lagrede-stier-layer')
    if (!layer) {
      layer = document.createElementNS(ns, 'g')
      layer.setAttribute('id', 'lagrede-stier-layer')
      layer.setAttribute('data-layer', 'lagrede-stier')
      layer.setAttribute('pointer-events', 'none')
      // Under ruteforslagene, sporene og GPS-prikken.
      const ref = svg.querySelector('#stifinner-layer') ?? svg.querySelector('#track-layer')
        ?? svg.querySelector('#user-layer') ?? svg.querySelector('#annotation-layer')
      if (ref) svg.insertBefore(layer, ref)
      else svg.appendChild(layer)
    }
    layer.replaceChildren()
    const s = scale.value || 1
    // Mens Stifinneren viser forslag, tones de lagrede ned: ett av forslagene
    // er også fiolett, og det er forslagene man velger mellom.
    const dempet = stifinnerAktiv()
    const mk = (d, stroke, w, extra = {}) => {
      const p = document.createElementNS(ns, 'path')
      p.setAttribute('d', d)
      p.setAttribute('fill', 'none')
      p.setAttribute('stroke', stroke)
      p.setAttribute('stroke-width', String(w / s))
      p.setAttribute('stroke-linecap', 'round')
      p.setAttribute('stroke-linejoin', 'round')
      for (const [k, v] of Object.entries(extra)) p.setAttribute(k, v)
      return p
    }
    const sirkel = (x, y, rPx, fill, stroke, w) => {
      const c = document.createElementNS(ns, 'circle')
      c.setAttribute('cx', x); c.setAttribute('cy', y)
      c.setAttribute('r', String(pxToUserUnits(rPx)))
      c.setAttribute('fill', fill)
      c.setAttribute('stroke', stroke)
      c.setAttribute('stroke-width', String(w / s))
      return c
    }
    for (const sti of stier.value) {
      if (sti.synlig === false || sti.id === fulgtId.value || !sti.coordinates?.length) continue
      const g = document.createElementNS(ns, 'g')
      g.setAttribute('data-sti-id', sti.id)
      if (dempet) g.setAttribute('opacity', '0.4')
      const d = polylineToPath(sti.coordinates, false)
      g.appendChild(mk(d, 'rgba(255,255,255,0.85)', 6.5))
      g.appendChild(mk(d, STI_FARGE, 3))
      const [ax, ay] = sti.coordinates[0]
      const [bx, by] = sti.coordinates.at(-1)
      g.appendChild(sirkel(ax, ay, 5, STI_FARGE, '#fff', 2))
      // Mål: dobbel ring, som ISOM-målet. En rundtur har mål i start.
      if (sti.type !== 'rundtur') {
        g.appendChild(sirkel(bx, by, 7, 'none', '#fff', 5))
        g.appendChild(sirkel(bx, by, 7, 'none', STI_FARGE, 2.2))
        g.appendChild(sirkel(bx, by, 3.5, 'none', STI_FARGE, 2.2))
      }
      layer.appendChild(g)
    }
  }

  return {
    stier, fulgtId, fulgt, redigerId, toast,
    kanLagre, load, persist, lagre, slett, giNavn, veksleSynlig, settAlleSynlig, finnLagret,
    visToast, lukkToast, render,
  }
}

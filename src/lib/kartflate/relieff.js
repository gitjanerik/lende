import { computeHillshade, hillshadeToDataURL } from '../hillshade.js'
import { byggRelieffBaand, relieffJobbInfo } from '../relieffBandKlient.js'
import { RELIEF_BANDS } from '../relieffStyrke.js'
import { NS } from './flis.js'

const overlapper = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3])

/**
 * Relieffet per flis: DEM → skygge → skarpe bånd (worker) eller mjukt bilde.
 * Noden står i DOM-en bare mens flisa er i utsnittet, rett under første
 * vann-lag, som i appen.
 *
 * @param {{ blanding: () => 'multiply'|'screen', meld?: (info: object) => void }} o
 */
export function lagRelieff({ blanding, meld = () => {} }) {
  const tilstand = new Map()
  let valg = { paa: false, stil: 'vektor', styrke: 0.35 }
  let sisteUtsnitt = null

  function anker(flis) {
    const vann = flis.beholdere.find((b) => b.forelder && b.egetLag === 'vann')
    return vann ?? null
  }

  function hent(flis) {
    let t = tilstand.get(flis.id)
    if (!t) {
      t = { flis, dem: null, skygge: null, baand: new Map(), bilde: null, el: null, nokkel: null, anker: anker(flis), venter: false, feilet: null, bestilt: null }
      tilstand.set(flis.id, t)
    }
    return t
  }

  function taUt(t) {
    if (!t.el?.parentNode) return
    t.el.remove()
    if (t.anker) t.anker.foran = null
    else t.flis.rotBeholder.hale = null
  }

  function settInn(t) {
    const el = t.el
    if (t.anker) {
      t.anker.forelder.el.insertBefore(el, t.anker.el)
      t.anker.foran = el
    } else {
      t.flis.rot.append(el)
      t.flis.rotBeholder.hale = el
    }
  }

  function nyNode(t, navn) {
    taUt(t)
    const el = t.flis.rot.ownerDocument.createElementNS(NS, navn)
    el.setAttribute('data-layer', 'hillshade')
    // Navnene appen kjenner relieffet på: det som kloner arket (eksport,
    // 3D-tekstur) stripper det ut på dem.
    if (t.flis.hoved) el.setAttribute('id', 'hillshade-layer')
    else el.setAttribute('data-ghost-relief', '')
    el.setAttribute('pointer-events', 'none')
    t.el = el
    return el
  }

  function byggVektor(t, baand, nokkel) {
    const g = nyNode(t, 'g')
    const dok = g.ownerDocument
    for (const b of baand) {
      const p = dok.createElementNS(NS, 'path')
      p.setAttribute('d', b.d)
      p.setAttribute('fill', b.fill)
      p.setAttribute('fill-rule', 'evenodd')
      p.setAttribute('fill-opacity', String(b.fillOpacity))
      g.append(p)
    }
    t.nokkel = nokkel
  }

  function byggBilde(t, url, nokkel) {
    const img = nyNode(t, 'image')
    img.setAttribute('preserveAspectRatio', 'none')
    img.setAttribute('decoding', 'async')
    img.setAttribute('x', '0')
    img.setAttribute('y', '0')
    img.setAttribute('width', String(t.flis.breddeM))
    img.setAttribute('height', String(t.flis.hoydeM))
    img.setAttribute('href', url)
    t.nokkel = nokkel
  }

  function vis(t) {
    const styrke = String(valg.styrke)
    if (t.el.getAttribute('opacity') !== styrke) t.el.setAttribute('opacity', styrke)
    if (!t.el.parentNode) settInn(t)
  }

  function ferdig(t, stil, t0, baand = null) {
    vis(t)
    meld({ flis: t.flis.id, stil, ms: Math.round(performance.now() - (t.bestilt ?? t0)), ...relieffJobbInfo(baand) })
    t.bestilt = null
  }

  async function sorgFor(t) {
    const blend = blanding()
    const nokkel = `${valg.stil}|${blend}`
    if (t.el && t.nokkel === nokkel) { vis(t); return }
    const t0 = performance.now()
    t.skygge ??= computeHillshade(t.dem)
    if (valg.stil !== 'vektor') {
      if (t.bilde?.blend !== blend) t.bilde = { blend, url: hillshadeToDataURL(t.skygge, { mode: blend }) }
      byggBilde(t, t.bilde.url, nokkel)
      ferdig(t, 'mjuk', t0)
      return
    }
    const baand = t.baand.get(blend)
    if (baand) {
      byggVektor(t, baand, nokkel)
      ferdig(t, 'vektor', t0, baand)
      return
    }
    if (t.venter || t.feilet === blend) return
    t.venter = true
    t.bestilt = t0
    const dem = t.dem
    let nye = null
    try {
      nye = await byggRelieffBaand(t.skygge, {
        bands: RELIEF_BANDS, blend, widthM: t.flis.breddeM, heightM: t.flis.hoydeM,
      })
    } catch { /* tegnes uten relieff */ }
    t.venter = false
    if (tilstand.get(t.flis.id) !== t) return
    if (t.dem === dem) {
      if (nye) t.baand.set(blend, nye)
      else t.feilet = blend
    }
    // Stilen, temaet eller utsnittet kan ha byttet mens workeren regnet, så
    // svaret tegnes ikke direkte: utsnittet tas på nytt.
    if (sisteUtsnitt) folg(sisteUtsnitt)
  }

  /**
   * Bringer relieff-nodene i samsvar med utsnittet. Med `bygg: false` (under
   * en gest) settes bare ferdige noder inn; skyggen regnes når kartet er i ro.
   */
  function folg(utsnitt, { bygg = true } = {}) {
    sisteUtsnitt = utsnitt
    const nokkel = `${valg.stil}|${blanding()}`
    for (const t of tilstand.values()) {
      const onsket = valg.paa && valg.styrke > 0 && !!t.dem
      const utelatt = utsnitt.bareFlis != null && t.flis.id !== utsnitt.bareFlis
      if (!onsket || utelatt || !overlapper(t.flis.boks, utsnitt.ytre)) { taUt(t); continue }
      if (!overlapper(t.flis.boks, utsnitt.indre)) continue
      if (bygg || (t.el && t.nokkel === nokkel)) sorgFor(t)
    }
  }

  return {
    folg,
    get valg() { return valg },
    demFor(flisId) { return tilstand.get(flisId)?.dem ?? null },

    settDem(flis, dem) {
      const t = hent(flis)
      if (t.dem === dem) return
      taUt(t)
      Object.assign(t, { dem, skygge: null, bilde: null, el: null, nokkel: null, feilet: null })
      t.baand.clear()
    },

    sett(nytt) {
      valg = { ...valg, ...nytt }
      if (sisteUtsnitt) folg(sisteUtsnitt)
    },

    fjern(flisId) {
      const t = tilstand.get(flisId)
      if (!t) return
      taUt(t)
      tilstand.delete(flisId)
    },

    /** Antall fliser med relieffet i DOM-en. */
    get montert() {
      let n = 0
      for (const t of tilstand.values()) if (t.el?.parentNode) n++
      return n
    },
  }
}

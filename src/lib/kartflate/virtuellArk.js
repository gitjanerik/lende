// Virtualisert SVG: arket ligger INDEKSERT i minnet, og bare det som står i
// utsnittet er i DOM-en. Stilberegningen i nettleseren følger antall noder i
// dokumentet, ikke antall noder på skjermen — så et ark på 9 800 noder betaler
// for alle 9 800 hver gang en klasse eller CSS-variabel endres over det.
//
// Ren modul: ingen globale DOM-oppslag, så den kjører i linkedom under test.
// Kalleren parser arket, gir rota til `indekserFlis` og monterer skjelettet.

import RBush from 'rbush'

const LOVLIG_D = /^[MLZz\d\s,.\-+eE]*$/
const TALL = /-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g
const TRANSLATE = /translate\(\s*(-?[\d.eE+-]+)[\s,]+(-?[\d.eE+-]+)/
const TRINN_REGEL = /\.isom-map:not\(\.(zoom-near|zoomed-in)\)\s+([^{}]+?)\s*\{\s*display:\s*none;?\s*\}/g
const SKRIFT_REGEL = /\.isom-map \[data-label(?:="([^"]+)")?\](?:\[data-rank="([^"]+)"\])?\s*\{[^}]*?font-size:\s*calc\(([\d.]+)mm/g
const MM_TIL_ENHET = 96 / 25.4
// Det som står montert, står til det er godt under grensa, så det ikke blinker
// når zoomen står og vipper på den.
const SMAATT_HYSTERESE = 0.85
// Et ark med flere elementer enn dette er tett. Vardåsen på 8 km har 4 400,
// Oslo på 8 km 5 700 med laveste detaljnivå og 8 800 med fullt.
const TETT_BLADER = 5000
// Det et tett ark venter med til man har zoomet inn (`minst.oversikt`).
const DETALJ_LAG = new Set(['bro', 'bom', 'parkering', 'holdeplass', 'bygning', 'vei-liten', 'stupkant', 'sjo-poi', 'linje'])
const DETALJ_ISO = new Set(['506', '507'])
const STREKER = new Set(['path', 'line'])

// Størrelsen i print-mm på et punktsymbol: en gruppe som bare plasserer `<use>`.
// Hvert slikt symbol er to transform-noder for nettleseren, og hver transform-
// node koster ved HVER flytting av kartlaget, også når DOM-en står stille.
function symbolMm(el) {
  if (el.localName !== 'g' || !el.children.length) return 0
  let mm = 0
  for (const c of el.children) {
    if (c.localName !== 'use') return 0
    const b = c.getAttribute('width') ?? '', h = c.getAttribute('height') ?? ''
    if (!b.endsWith('mm') || !h.endsWith('mm')) return 0
    mm = Math.max(mm, parseFloat(b) || 0, parseFloat(h) || 0)
  }
  return mm
}

const UTENFOR_FLISA = new Set(['defs', 'style', 'title', 'desc', 'metadata'])
const TALL_ETIKETTER = new Set(['kontur-tall', 'peak-ele', 'vann-tall', 'dybde-tall', 'veinummer'])
const PRIORITERTE_NAVN = new Set(['vann-navn', 'peak', 'omrade-navn', 'naturreservat-navn'])

export const TRINN = Object.freeze({ fjern: 0, mellom: 1, naer: 2 })

/** Omsluttende boks for en sti med absolutte M/L — null for alt annet. */
export function boksFraD(d) {
  if (!d || !LOVLIG_D.test(d)) return null
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  let erX = true, x = 0, m
  TALL.lastIndex = 0
  while ((m = TALL.exec(d))) {
    const v = +m[0]
    if (erX) x = v
    else {
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (v < minY) minY = v
      if (v > maxY) maxY = v
    }
    erX = !erX
  }
  return minX <= maxX ? [minX, minY, maxX, maxY] : null
}

/**
 * Boksen et element dekker, i flisas egne meter. null betyr «vet ikke», og et
 * slikt element står montert så lenge flisa er i utsnittet.
 */
export function elementBoks(el, { punktPad = 60, tegnM = 14 } = {}) {
  const bb = el.getAttribute('data-bbox')
  if (bb) {
    const t = bb.split(/[\s,]+/).map(Number)
    if (t.length === 4 && t.every(Number.isFinite)) return t
  }
  const tall = (n) => {
    const v = parseFloat(el.getAttribute(n))
    return Number.isFinite(v) ? v : 0
  }
  const rundt = (x, y, halv) => [x - halv, y - halv, x + halv, y + halv]
  switch (el.localName) {
    case 'path':
      return boksFraD(el.getAttribute('d'))
    case 'line': {
      const x1 = tall('x1'), y1 = tall('y1'), x2 = tall('x2'), y2 = tall('y2')
      return [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)]
    }
    case 'rect':
      return [tall('x'), tall('y'), tall('x') + tall('width'), tall('y') + tall('height')]
    case 'circle':
      return rundt(tall('cx'), tall('cy'), tall('r') + punktPad)
    case 'text':
      return rundt(tall('x'), tall('y'), Math.max(punktPad, (el.textContent.length * tegnM) / 2))
    case 'g':
    case 'use':
    case 'image': {
      const t = TRANSLATE.exec(el.getAttribute('transform') ?? '')
      if (!t) return null
      // Teksten i en symbolgruppe starter ved symbolet og går én vei, så hele
      // lengden må med som halvbredde.
      return rundt(+t[1], +t[2], Math.max(punktPad, el.textContent.trim().length * tegnM))
    }
    default:
      return null
  }
}

/** Zoom-trinnene arkets eget stilark gater med `display: none`. */
export function trinnRegler(css) {
  const ut = []
  for (const m of (css ?? '').matchAll(TRINN_REGEL)) {
    ut.push({ trinn: m[1] === 'zoom-near' ? TRINN.naer : TRINN.mellom, selektor: m[2] })
  }
  return ut
}

/** Skriftstørrelse i mm per etikett-type, lest av arkets eget stilark. */
export function skriftTabell(css) {
  const tab = new Map()
  for (const m of (css ?? '').matchAll(SKRIFT_REGEL)) tab.set(`${m[1] ?? '*'}|${m[2] ?? ''}`, +m[3])
  return tab
}

function skriftMm(tab, etikett, rang) {
  return tab.get(`${etikett}|${rang ?? ''}`) ?? tab.get(`${etikett}|`) ?? tab.get('*|') ?? 8
}

function reserveScore(etikett, rang) {
  if (etikett === 'peak') return 60
  if (etikett === 'vann-navn') return 55
  if (etikett === 'stedsnavn') return rang === 'major' ? 70 : rang === 'mid' ? 55 : 35
  if (etikett === 'hytte-navn') return 20
  return 45
}

function erSkjultInline(el) {
  return /display:\s*none/.test(el.getAttribute('style') ?? '')
}

function settSkjultInline(el, skjult) {
  const rest = (el.getAttribute('style') ?? '').replace(/display:\s*none;?\s*/g, '').trim()
  const ny = skjult ? `${rest}${rest && !rest.endsWith(';') ? ';' : ''}display:none` : rest
  if (ny) el.setAttribute('style', ny)
  else el.removeAttribute('style')
}

function navnAv(el, skrift) {
  const tekstEl = el.localName === 'text' ? el : el.localName === 'g' ? el.querySelector('text[data-label]') : null
  const etikett = tekstEl?.getAttribute('data-label')
  if (!etikett || TALL_ETIKETTER.has(etikett)) return null
  let tekst = ''
  for (const n of tekstEl.childNodes) if (n.nodeType === 3) tekst += n.nodeValue
  tekst = tekst.trim()
  if (!tekst) return null
  const rang = tekstEl.getAttribute('data-rank')
  const score = parseInt(tekstEl.getAttribute('data-score'), 10)
  return {
    tekst,
    etikett,
    tekstEl,
    // Et navn inne i en symbolgruppe skjules med klasse: symbolet skal stå.
    iGruppe: tekstEl !== el,
    score: Number.isFinite(score) ? score : reserveScore(etikett, rang),
    gruppe: PRIORITERTE_NAVN.has(etikett) ? 'priority' : 'quota',
    hoydeM: skriftMm(skrift, etikett, rang) * MM_TIL_ENHET,
  }
}

const VIKENDE_LAG = new Set(['veinummer', 'parkering', 'holdeplass'])
const SYMBOL_RESERVE_M = 26

/**
 * Det som viker for et overlegg (snarvei-raden) uten å være et navn: høydetall
 * på navnløse topper, skilt og symboler, og småbygg som ligger HELT under.
 * Boksen er i arkets meter; `tekst` følger tekstskalaen.
 */
function vikerAv(el, beh, b, skrift) {
  const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2
  if (el.localName === 'text' && el.getAttribute('data-label') === 'peak-ele') {
    const h = skriftMm(skrift, 'peak-ele') * MM_TIL_ENHET
    return { x: cx, y: cy - h * 0.35, bw: el.textContent.trim().length * h * 0.58, bh: h, tekst: true, helt: false }
  }
  if (el.localName === 'g') {
    // En navnløs topp er symbolet pluss tallet ved siden av. Bare tallet viker.
    for (const t of el.children) {
      if (t.localName !== 'text' || t.getAttribute('data-label') !== 'peak-ele') continue
      const h = skriftMm(skrift, 'peak-ele') * MM_TIL_ENHET
      const bw = t.textContent.trim().length * h * 0.58
      const mm = (n) => (parseFloat(t.getAttribute(n)) || 0) * MM_TIL_ENHET
      return { x: cx + mm('x') + bw / 2, y: cy + mm('y') - h * 0.35, bw, bh: h, tekst: true, helt: false, tekstEl: t, av: false }
    }
  }
  if (el.localName === 'g' && VIKENDE_LAG.has(beh.egetLag)) {
    return { x: cx, y: cy, bw: SYMBOL_RESERVE_M, bh: SYMBOL_RESERVE_M, tekst: false, helt: false }
  }
  if (el.localName === 'path' && beh.egetLag === 'bygning' && beh.el.getAttribute('data-iso') === '521') {
    return { x: cx, y: cy, bw: b[2] - b[0], bh: b[3] - b[1], tekst: false, helt: true }
  }
  return null
}

/**
 * Tømmer en parset flis for blader og gir tilbake skjelettet (gruppene) pluss
 * en indeks over bladene. Rota og gruppene beholder sine attributter, så arkets
 * eget stilark treffer dem nøyaktig som før.
 *
 * @param {Element} rot  flisas <svg>, fra DOMParser
 * @param {{ id?: string, dx?: number, dy?: number, breddeM: number, hoydeM: number, skriftSkala?: number }} o
 *   dx/dy er flisas plass i arkets meter-rom
 */
export function indekserFlis(rot, { id = '', dx = 0, dy = 0, breddeM, hoydeM, skriftSkala = 1 }) {
  const css = [...rot.children].filter((c) => c.localName === 'style').map((c) => c.textContent).join('\n')
  const skrift = skriftTabell(css)
  const pad = { punktPad: 40 * skriftSkala, tegnM: 9.5 * skriftSkala }

  const trinnAv = new Map()
  for (const r of trinnRegler(css)) {
    let treff
    try { treff = rot.querySelectorAll(r.selektor) } catch { continue }
    for (const el of treff) trinnAv.set(el, Math.max(trinnAv.get(el) ?? 0, r.trinn))
  }

  const blader = []
  const beholdere = []
  const utenfor = []

  function ga(el, forelder, arvetTrinn, arvetEtikett) {
    const egetLag = el.getAttribute('data-layer')
    const beh = {
      fast: true, el, forelder, barn: [],
      egetLag,
      lag: egetLag ?? forelder?.lag ?? null,
      detalj: !!forelder?.detalj || DETALJ_LAG.has(egetLag) || DETALJ_ISO.has(el.getAttribute('data-iso')),
      skjultSelv: forelder ? erSkjultInline(el) : false,
      skjult: false,
    }
    beh.skjult = beh.skjultSelv || !!forelder?.skjult
    beholdere.push(beh)
    const egenEtikett = el.getAttribute('data-label')
    const etikett = arvetEtikett || (!!egenEtikett && egenEtikett !== 'stedsnavn')
    for (const c of [...el.children]) {
      if (!forelder && UTENFOR_FLISA.has(c.localName)) { utenfor.push(c); continue }
      const trinn = Math.max(arvetTrinn, trinnAv.get(c) ?? 0)
      if (c.localName === 'g' && !c.hasAttribute('transform')) {
        beh.barn.push(ga(c, beh, trinn, etikett))
        continue
      }
      const b = elementBoks(c, pad) ?? [0, 0, breddeM, hoydeM]
      const cEtikett = c.getAttribute('data-label')
      const blad = {
        el: c, beholder: beh, rekke: beh.barn.length, trinn, flis: id,
        minX: b[0] + dx, minY: b[1] + dy, maxX: b[2] + dx, maxY: b[3] + dy,
        etikett: etikett || (!!cEtikett && cEtikett !== 'stedsnavn'),
        navn: navnAv(c, skrift),
        montert: false, gen: 0,
      }
      if (!blad.navn) {
        blad.symbolMm = symbolMm(c)
        blad.viker = vikerAv(c, beh, [blad.minX, blad.minY, blad.maxX, blad.maxY], skrift)
      }
      if (STREKER.has(c.localName)) blad.storM = Math.max(b[2] - b[0], b[3] - b[1])
      if (blad.navn) {
        blad.navn.id = `${id}:${blader.length}`
        blad.navn.x = (blad.minX + blad.maxX) / 2
        blad.navn.y = (blad.minY + blad.maxY) / 2
      }
      beh.barn.push(blad)
      blader.push(blad)
    }
    el.replaceChildren(...beh.barn.filter((e) => e.fast).map((e) => e.el))
    return beh
  }

  const rotBeholder = ga(rot, null, 0, false)
  return { id, rot, rotBeholder, beholdere, blader, utenfor, boks: [dx, dy, dx + breddeM, dy + hoydeM] }
}

function overlapper(b, r) {
  return !(b.maxX < r[0] || b.minX > r[2] || b.maxY < r[1] || b.minY > r[3])
}

export class VirtuellArk {
  constructor() {
    this.tre = new RBush()
    this.fliser = new Map()
    this.montert = new Set()
    this.skjultHelt = new Set()
    this.totalt = 0
    this.gen = 0
    this.utenEtiketter = false
    // Er den satt, monteres bare blader fra denne flisa.
    this.bareFlis = null
  }

  leggTil(flis) {
    this.fliser.set(flis.id, flis)
    this.tre.load(flis.blader)
    this.totalt += flis.blader.length
  }

  /** Står det et tett ark i indeksen? Gjelder alle flisene, så naboer ser like ut. */
  get tett() {
    for (const f of this.fliser.values()) if (f.blader.length > TETT_BLADER) return true
    return false
  }

  /** Tar en flis ut av indeksen. Kalleren fjerner flisas rot fra dokumentet. */
  fjern(id) {
    const flis = this.fliser.get(id)
    if (!flis) return false
    this.fliser.delete(id)
    for (const b of flis.blader) {
      if (!b.montert) continue
      b.montert = false
      this.montert.delete(b)
    }
    this.totalt -= flis.blader.length
    this.tre.clear()
    for (const f of this.fliser.values()) this.tre.load(f.blader)
    return true
  }

  /**
   * @param {Set<string>} synlige  lag-nøkler som er på
   * @param {Iterable<string>} kjente  nøklene vi styrer — andre grupper beholder
   *   den synligheten arket ga dem
   */
  settLag(synlige, kjente) {
    const styrt = new Set(kjente)
    this.utenEtiketter = styrt.has('navn') && !synlige.has('navn')
    for (const flis of this.fliser.values()) {
      for (const beh of flis.beholdere) {
        if (beh.forelder && beh.egetLag && styrt.has(beh.egetLag)) {
          const skjul = !synlige.has(beh.egetLag)
          if (skjul !== beh.skjultSelv) { settSkjultInline(beh.el, skjul); beh.skjultSelv = skjul }
        }
        beh.skjult = beh.skjultSelv || !!beh.forelder?.skjult
      }
    }
  }

  /** Etter en `oppdater({ helt })`: navnene som ble montert skjult, slippes igjen. */
  slippHelt() {
    for (const b of this.skjultHelt) settSkjultInline(b.el, false)
    this.skjultHelt.clear()
  }

  #synlig(b, trinn, { symbolMm = 0, storM = 0, oversikt = false } = {}) {
    if (oversikt && b.beholder.detalj) return false
    if (this.bareFlis != null && b.flis !== this.bareFlis) return false
    const slakk = b.montert ? SMAATT_HYSTERESE : 1
    if (b.symbolMm && b.symbolMm < symbolMm * slakk) return false
    if (b.storM < storM * slakk) return false
    return b.trinn <= trinn && !b.beholder.skjult && !(b.etikett && this.utenEtiketter)
  }

  /**
   * Bringer DOM-en i samsvar med utsnittet. `indre` er det som SKAL stå,
   * `ytre` er grensa et montert blad må forbi før det tas ut — avstanden
   * mellom dem er det som hindrer at kanten flimrer under panorering.
   *
   * @param {{
   *   indre: number[], ytre?: number[], navnBoks?: number[], trinn?: number,
   *   velgNavn?: (kandidater: object[]) => Set<object>,
   *   kjerne?: number[], maksInn?: number, innenfor?: (blad: object) => boolean,
   *   minst?: { symbolMm?: number, storM?: number, oversikt?: boolean },
   *   dekket?: (blad: object) => boolean,
   * }} o  bokser som [minX, minY, maxX, maxY] i arkets meter. Med `maksInn`
   *   monteres høyst så mange blader utenfor `kjerne` per kall; `rest` sier hvor
   *   mange som står igjen, og kalleren tar dem i et senere bilde. `innenfor`
   *   snevrer inn `indre` til noe annet enn en akse-rett boks (et vridd utsnitt).
   *   `minst` holder smått ute av DOM-en i oversikten: punktsymboler under
   *   `symbolMm` print-mm, og streker og flater kortere enn `storM` meter.
   *   `oversikt` holder detaljlagene ute.
   *   `dekket` spørres for blader med `viker` og holder dem ute mens den svarer ja.
   *   `helt` monterer også det som er skjult — lag som er av og navn uten
   *   navne-laget — med `display:none`, så en leser finner hele arket slik det
   *   sto før virtualiseringen. `slippHelt()` rydder opp etterpå.
   * @returns {{ inn: number, ut: number, rest: number, nye: object[], montert: number, totalt: number }}
   */
  oppdater({
    indre, ytre = indre, navnBoks = indre, trinn = TRINN.naer, velgNavn = null, kjerne = indre, maksInn = Infinity,
    innenfor = null, minst = undefined, dekket = null, helt = false,
  }) {
    const gen = ++this.gen
    const iBoks = this.tre.search({ minX: indre[0], minY: indre[1], maxX: indre[2], maxY: indre[3] })
    const treff = innenfor ? iBoks.filter(innenfor) : iBoks

    let vist = null
    if (velgNavn) {
      const kandidater = []
      for (const b of treff) {
        if (b.navn && this.#synlig(b, trinn, minst) && overlapper(b, navnBoks)) kandidater.push(b)
      }
      vist = velgNavn(kandidater)
    }

    const nye = []
    const venter = []
    for (const b of treff) {
      if (helt) {
        if (b.etikett && this.utenEtiketter && !this.skjultHelt.has(b)) {
          settSkjultInline(b.el, true)
          this.skjultHelt.add(b)
        }
      } else if (!this.#synlig(b, trinn, minst)) continue
      if (b.viker) {
        const av = !!dekket?.(b)
        if (!b.viker.tekstEl) { if (av) continue }
        else if (av !== b.viker.av) {
          b.viker.tekstEl.classList.toggle('name-lod-off', av)
          b.viker.av = av
        }
      }
      if (b.navn && vist) {
        const pa = vist.has(b)
        if (b.navn.iGruppe) b.navn.tekstEl.classList.toggle('name-lod-off', !pa)
        else if (!pa) continue
      }
      b.gen = gen
      if (b.montert) continue
      if (overlapper(b, kjerne)) nye.push(b)
      else venter.push(b)
    }
    const plass = Math.max(0, Math.min(venter.length, maksInn - nye.length))
    for (let i = 0; i < plass; i++) nye.push(venter[i])
    const rest = venter.length - plass

    const inn = new Map()
    for (const b of nye) {
      let liste = inn.get(b.beholder)
      if (!liste) inn.set(b.beholder, (liste = []))
      liste.push(b)
    }

    let antallUt = 0
    for (const b of this.montert) {
      if (b.gen === gen) continue
      const beholdes = this.#synlig(b, trinn, minst) && overlapper(b, ytre) && !(b.navn && vist && !b.navn.iGruppe) &&
        !(b.viker && !b.viker.tekstEl && dekket?.(b))
      if (beholdes) continue
      b.el.remove()
      b.montert = false
      this.montert.delete(b)
      antallUt++
    }

    // Bladene settes inn på sin OPPRINNELIGE plass blant søsknene. Rekkefølgen i
    // dokumentet er tegnerekkefølgen, og en stikant som havner over fyllet til
    // nabostrekket er synlig som et hakk i hvert stikryss.
    for (const [beh, liste] of inn) {
      liste.sort((a, b) => b.rekke - a.rekke)
      const barn = beh.barn
      // `foran` og `hale` er noder kartflata selv har satt inn (relieffet):
      // rett foran en gruppe, eller sist i den. Et `loftet` lag står ikke i
      // flisa (navnelaget, se flis.js) og kan ikke være anker.
      let p = barn.length - 1
      let neste = beh.hale ?? null
      for (const b of liste) {
        for (; p > b.rekke; p--) {
          const e = barn[p]
          if (e.fast) { if (!e.loftet) neste = e.foran ?? e.el }
          else if (e.montert) neste = e.el
        }
        beh.el.insertBefore(b.el, neste)
        b.montert = true
        this.montert.add(b)
        neste = b.el
        p = b.rekke - 1
      }
    }

    return { inn: nye.length, ut: antallUt, rest, nye, montert: this.montert.size, totalt: this.totalt }
  }
}

import { KART_VIPP, oyeAvstandPx, tolkToFingre, flatTilVippet, vippetTilFlat, vippVedZoom } from '../vippBro.js'

const TRYKK_PX = 8
const TRYKK_MS = 350
const DOBBELTRYKK_MS = 300
const DOBBELTRYKK_PX = 32
const RO_MS = 140
const MAKS_PX_PER_M = 12
const TREGHET_START = 0.25
const TREGHET_STOPP = 0.02
const TREGHET_TAU_MS = 320
const VRI_DODSONE = 1.5 * Math.PI / 180
const GULV_MAKS = 0.5
const GULV_MIN = 0.06
const GULV_LUFT = 0.82
const ANKER_FAKTOR = 1.5
// Hvor stor del av flata fingrene må gå for å vippe arket helt.
const VIPP_VEI = 0.26
const VIPP_NOK = 0.4
// Det skrå kartet tegnes litt utenfor flata, og på nytt når zoomen er så mye
// endret at tegningen ellers blir uklar eller unødig stor.
const TEGN_MARG = 0.25
const TEGN_ZOOM = 1.5

const klem = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const utMykt = (t) => 1 - Math.pow(1 - t, 3)
const tilCss = ({ tx, ty, s, grader }) =>
  `translate(${tx.toFixed(3)}px, ${ty.toFixed(3)}px) rotate(${grader.toFixed(4)}deg) scale(${s.toFixed(5)})`
const kortesteVinkel = (a) => Math.atan2(Math.sin(a), Math.cos(a))

/**
 * Kartets kamera. (cx, cy) er punktet i arkets meter som står midt i flata,
 * `s` er zoom der 1 = aktiv flis innenfor flata, `r` er rotasjon i radianer.
 * Laget flyttes som ett composited lag under en gest; alt som koster
 * (montering, zoom-trinn, strek) skjer i `paRo`.
 */
export class Kamera {
  // `nord` er arkets hvilevinkel: vridningen som setter sann nord opp.
  // `taster: false` lar verten eie tastaturet på flata.
  constructor(flate, lag, { breddeM, hoydeM, nord = 0, taster = true }) {
    this.flate = flate
    this.lag = lag
    this.klipp = lag.firstElementChild
    this.arkholder = this.klipp.firstElementChild
    this.tegnet = null
    this.breddeM = breddeM
    this.hoydeM = hoydeM
    this.grenser = [0, 0, breddeM, hoydeM]
    this.cx = breddeM / 2
    this.cy = hoydeM / 2
    this.s = 1
    this.nord = nord
    this.r = nord
    this.paStart = () => {}
    this.paEndring = () => {}
    this.paRo = () => {}
    this.paTrykk = () => {}
    this.paAnker = () => {}
    this.vippLov = () => false
    this.paVipp = () => {}
    // Hvor langt arket er reist, 0 til 1. Selve vinkelen følger zoomen (`vipp`).
    this.reist = 0
    // Reisningen utsnittet skal dekke: settes før arket reiser seg, så det som
    // kommer til syne øverst alt er montert.
    this.vippMaal = 0
    this.vippAnim = 0

    this.pekere = new Map()
    this.iGest = false
    this.anim = 0
    this.roTimer = 0
    this.skrivBedt = false
    this.sisteTrykk = null
    this.fart = { x: 0, y: 0, t: 0 }
    this.knip = null
    this.etterKnip = false
    this.rolig = matchMedia('(prefers-reduced-motion: reduce)').matches

    this.maal()
    this.s = this.dekning
    this.lyttere = new AbortController()
    const o = { signal: this.lyttere.signal }
    flate.addEventListener('pointerdown', (e) => this.#ned(e), o)
    flate.addEventListener('pointermove', (e) => this.#flytt(e), o)
    flate.addEventListener('pointerup', (e) => this.#opp(e), o)
    flate.addEventListener('pointercancel', (e) => this.#opp(e, true), o)
    flate.addEventListener('wheel', (e) => this.#hjul(e), { ...o, passive: false })
    if (taster) flate.addEventListener('keydown', (e) => this.#tast(e), o)
    this.observer = new ResizeObserver(() => this.#nyStorrelse())
    this.observer.observe(flate)
    this.skriv()
  }

  avslutt() {
    this.lyttere.abort()
    this.observer.disconnect()
    cancelAnimationFrame(this.anim)
    cancelAnimationFrame(this.vippAnim)
    clearTimeout(this.roTimer)
  }

  maal() {
    this.W = this.flate.clientWidth
    this.H = this.flate.clientHeight
    this.fit = Math.min(this.W / this.breddeM, this.H / this.hoydeM)
    this.ox = (this.W - this.breddeM * this.fit) / 2
    this.oy = (this.H - this.hoydeM * this.fit) / 2
  }

  get pxPerM() { return this.fit * this.s }

  /** Vippen nå, som andel av KART_VIPP. */
  get vipp() { return this.vippVed(this.s) }

  /** Vippen arket har ved zoom `s`. */
  vippVed(s) { return this.reist ? this.reist * vippVedZoom(s) : 0 }

  tilSkjerm(mx, my) {
    const k = this.pxPerM, c = Math.cos(this.r), n = Math.sin(this.r)
    const dx = (mx - this.cx) * k, dy = (my - this.cy) * k
    const [x, y] = flatTilVippet(dx * c - dy * n, dx * n + dy * c, this.#vippRom())
    return [this.W / 2 + x, this.H / 2 + y]
  }

  tilKart(px, py) {
    const k = this.pxPerM, c = Math.cos(this.r), n = Math.sin(this.r)
    const [dx, dy] = this.#flat(px, py)
    return [this.cx + (dx * c + dy * n) / k, this.cy + (dy * c - dx * n) / k]
  }

  #vippRom(vipp = this.vipp) { return { w: this.W, h: this.H, vipp } }

  /** Skjermpunktet på det flate arket, i piksler fra midten av flata. */
  #flat(px, py) {
    return vippetTilFlat(px - this.W / 2, py - this.H / 2, this.#vippRom())
  }

  /**
   * Boksen flata dekker på det flate arket, i piksler: halv bredde, midtpunktets
   * loddrette avstand fra flatas midte og halv høyde. Vippet er den skjev,
   * fordi man ser lengst øverst.
   */
  get ramme() {
    const rom = this.#vippRom(Math.max(this.reist, this.vippMaal) * vippVedZoom(this.s))
    const [hw, topp] = vippetTilFlat(this.W / 2, -this.H / 2, rom)
    const bunn = vippetTilFlat(0, this.H / 2, rom)[1]
    return { hw, y: (topp + bunn) / 2, hh: (bunn - topp) / 2 }
  }

  /** Halve utstrekningen den flate flata dekker i arkets meter ved zoom 1. */
  #halv() {
    const c = Math.abs(Math.cos(this.r)), n = Math.abs(Math.sin(this.r)), k = this.fit
    return [(c * this.W + n * this.H) / (2 * k), (n * this.W + c * this.H) / (2 * k)]
  }

  utsnitt() {
    const { hw, hh, y } = this.ramme
    const c = Math.cos(this.r), n = Math.sin(this.r), k = this.pxPerM
    const bx = (Math.abs(c) * hw + Math.abs(n) * hh) / k, by = (Math.abs(n) * hw + Math.abs(c) * hh) / k
    const mx = this.cx + (y * n) / k, my = this.cy + (y * c) / k
    return [mx - bx, my - by, mx + bx, my + by]
  }

  /** Zoomen der arket akkurat dekker flata — der kartet åpner. */
  get dekning() {
    const [x0, y0, x1, y1] = this.grenser
    const [hw, hh] = this.#halv()
    return Math.max((2 * hw) / (x1 - x0), (2 * hh) / (y1 - y0))
  }

  settGrenser(g) {
    this.grenser = g
    this.#klem()
    this.#be()
  }

  /** Gulvet man kan zoome ut til: hele arket i flata med luft rundt, som i appen. */
  get gulv() {
    const [x0, y0, x1, y1] = this.grenser
    const helt = GULV_LUFT * Math.min(this.W / (x1 - x0), this.H / (y1 - y0)) / this.fit
    return klem(helt, GULV_MIN, GULV_MAKS)
  }

  /** Taket man kan zoome inn til. */
  get tak() {
    return Math.max(this.gulv, MAKS_PX_PER_M / this.fit)
  }

  // Grensene gjelder skjermens MIDTPUNKT, med en halv flis slakk, og avhenger
  // verken av zoom eller rotasjon. En grense på flatas KANTER dyttet kartet
  // bort fra fingrene hver gang et knip nådde arkkanten, og lot en vridning
  // endre zoomen.
  #klem() {
    this.s = klem(this.s, this.gulv, this.tak)
    const [x0, y0, x1, y1] = this.grenser
    const mx = this.breddeM / 2, my = this.hoydeM / 2
    this.cx = klem(this.cx, x0 - mx, x1 + mx)
    this.cy = klem(this.cy, y0 - my, y1 + my)
  }

  /** Flytter senteret så kartpunktet (mx, my) står i skjermpunktet (px, py). */
  #fest(mx, my, px, py) {
    const k = this.pxPerM, c = Math.cos(this.r), n = Math.sin(this.r)
    const [dx, dy] = this.#flat(px, py)
    this.cx = mx - (dx * c + dy * n) / k
    this.cy = my - (dy * c - dx * n) / k
  }

  /** Skyver kartet (dx, dy) piksler der skjermpunktet `ved` står. */
  #skyv(dx, dy, ved = { x: this.W / 2, y: this.H / 2 }) {
    const [mx, my] = this.tilKart(ved.x, ved.y)
    this.#fest(mx, my, ved.x + dx, ved.y + dy)
  }

  #sett(mx, my, s) {
    this.s = s
    this.cx = mx
    this.cy = my
    this.#klem()
  }

  sentrer(mx, my, s = this.s) {
    cancelAnimationFrame(this.anim)
    this.anim = 0
    this.#sett(mx, my, s)
    this.#start()
    this.#rort()
  }

  zoomRundt(px, py, faktor) {
    const [mx, my] = this.tilKart(px, py)
    this.s *= faktor
    this.#klem()
    this.#fest(mx, my, px, py)
    this.#klem()
    this.#be()
  }

  zoomSteg(faktor) {
    const fra = this.s
    this.s = fra * faktor
    this.#klem()
    const til = this.s
    this.s = fra
    if (this.rolig) { this.s = til; this.#klem(); this.#start(); return this.#rort() }
    this.#animer(220, (t) => { this.s = fra + (til - fra) * utMykt(t); this.#klem() })
  }

  flyTil(mx, my, pxPerM = this.pxPerM, ms = 450) {
    const fra = { s: this.s, cx: this.cx, cy: this.cy }
    this.#sett(mx, my, Math.max(this.s, pxPerM / this.fit))
    const til = { s: this.s, cx: this.cx, cy: this.cy }
    if (this.rolig) { this.#start(); return this.#rort() }
    Object.assign(this, fra)
    this.#animer(ms, (t) => {
      const k = utMykt(t)
      this.s = fra.s + (til.s - fra.s) * k
      this.cx = fra.cx + (til.cx - fra.cx) * k
      this.cy = fra.cy + (til.cy - fra.cy) * k
    })
  }

  /**
   * Flytter kameraet så kartpunktet (x, y) står i skjermpunktet (px, py) —
   * midt i flata uten dem — med zoom `s` og vridning `r`. Det som utelates står.
   * Svarer med transformen kameraet ender i.
   */
  gaTil({ x = null, y = null, s = this.s, r = this.r, px = this.W / 2, py = this.H / 2, ms = 200 } = {}) {
    const fra = { s: this.s, cx: this.cx, cy: this.cy, r: this.r }
    const [mx, my] = x == null || y == null ? this.tilKart(px, py) : [x, y]
    this.s = s
    this.r = r
    this.#klem()
    this.#fest(mx, my, px, py)
    this.#klem()
    const til = { s: this.s, cx: this.cx, cy: this.cy, r: this.r }
    const maal = this.transform
    if (this.rolig || !(ms > 0)) {
      cancelAnimationFrame(this.anim)
      this.anim = 0
      this.#start()
      this.#rort()
      return maal
    }
    Object.assign(this, fra)
    const dr = kortesteVinkel(til.r - fra.r)
    this.#animer(ms, (t) => {
      const k = utMykt(t)
      this.s = fra.s + (til.s - fra.s) * k
      this.cx = fra.cx + (til.cx - fra.cx) * k
      this.cy = fra.cy + (til.cy - fra.cy) * k
      this.r = t === 1 ? til.r : fra.r + dr * k
    })
    return maal
  }

  /** Transformen `skriv` setter, som tall: translate(tx, ty) rotate(grader) scale(s). */
  get transform() {
    const lx = this.ox + this.fit * this.cx, ly = this.oy + this.fit * this.cy
    const c = Math.cos(this.r), n = Math.sin(this.r)
    return {
      tx: this.W / 2 - this.s * (lx * c - ly * n),
      ty: this.H / 2 - this.s * (lx * n + ly * c),
      s: this.s,
      grader: (this.r * 180) / Math.PI,
    }
  }

  /** Setter kameraet fra en transform på samme form, uten animasjon. */
  settTransform({ tx, ty, s, grader }) {
    cancelAnimationFrame(this.anim)
    this.anim = 0
    const t = this.transform
    this.s = s ?? t.s
    this.r = ((grader ?? t.grader) * Math.PI) / 180
    const c = Math.cos(this.r), n = Math.sin(this.r)
    const ax = (this.W / 2 - (tx ?? t.tx)) / this.s, ay = (this.H / 2 - (ty ?? t.ty)) / this.s
    this.cx = (ax * c + ay * n - this.ox) / this.fit
    this.cy = (ay * c - ax * n - this.oy) / this.fit
    this.#klem()
    this.#start()
    this.#rort()
  }

  roterTil(r, ms = 300) {
    const fra = this.r
    const delta = kortesteVinkel(r - fra)
    if (Math.abs(delta) < 1e-4) return
    if (this.rolig) { this.r = r; this.#klem(); this.#start(); return this.#rort() }
    this.#animer(ms, (t) => {
      this.r = t === 1 ? kortesteVinkel(r) : fra + delta * utMykt(t)
      this.#klem()
    })
  }

  #animer(ms, steg) {
    cancelAnimationFrame(this.anim)
    this.#start()
    const t0 = performance.now()
    const tikk = (na) => {
      const t = Math.min(1, (na - t0) / ms)
      steg(t)
      this.#be()
      if (t < 1) this.anim = requestAnimationFrame(tikk)
      else { this.anim = 0; this.#rort() }
    }
    this.anim = requestAnimationFrame(tikk)
  }

  #start() {
    clearTimeout(this.roTimer)
    if (this.iGest) return
    this.iGest = true
    this.lag.style.willChange = 'transform'
    this.ankerS = this.s
    this.paStart()
  }

  // Med `will-change: transform` låser nettleseren lagets raster-oppløsning til
  // zoomen gesten startet på. Zoomer man UT, må hvert nytt utsnitt da rasteriseres
  // i den gamle, høye oppløsningen — (start/nå)² skjermflater — og hovedtråden
  // står i Commit og venter. Å slippe hintet i ett bilde gir laget en ny oppløsning.
  #ankre() {
    if (this.tegnet || this.s >= this.ankerS / ANKER_FAKTOR) return
    this.ankerS = this.s
    this.paAnker()
    this.lag.style.willChange = ''
    requestAnimationFrame(() => { if (this.iGest) this.lag.style.willChange = 'transform' })
  }

  #rort() {
    this.#be()
    clearTimeout(this.roTimer)
    this.roTimer = setTimeout(() => {
      if (this.pekere.size || this.anim || this.vippAnim) return
      this.iGest = false
      this.lag.style.willChange = ''
      if (this.tegnet) { this.tegnet = null; this.skriv() }
      this.paRo()
    }, RO_MS)
  }

  #be() {
    if (this.skrivBedt) return
    this.skrivBedt = true
    requestAnimationFrame(() => {
      this.skrivBedt = false
      this.#knipSteg()
      this.skriv()
      if (this.iGest) this.#ankre()
      this.paEndring()
    })
  }

  // Samme form som hovedappen alltid har skrevet: én translate utenfor
  // rotasjonen, så «venstre» er venstre på skjermen.
  skriv() {
    if (this.vipp > 0) return this.#skrivSkraa()
    if (this.tegnet) {
      this.tegnet = null
      this.klipp.style.clipPath = ''
      this.arkholder.style.transform = ''
    }
    this.lag.style.transform = tilCss(this.transform)
  }

  // Et lag med perspektiv rasteriseres uten hensyn til kartets zoom, og et kart
  // på 10x blir da en grøt. Zoomen ligger derfor på arkholderen INNI laget, som
  // males skarpt, og laget bærer bare perspektivet og det som er endret siden
  // sist arket ble tegnet. Klippet holder laget lite; uten det setter Chrome
  // oppløsningen ned igjen.
  #skrivSkraa() {
    let d = this.tegnet && this.#sidenTegnet()
    if (!d) {
      // Hjørnene øverst er lengst fra midten, og de sveiper sidelengs i en vridning.
      const px = Math.max(...this.#synligeHjorner().map(([x, y]) => Math.hypot(x, y))) * (1 + TEGN_MARG)
      const boks = [this.W / 2 - px, this.H / 2 - px, this.W / 2 + px, this.H / 2 + px]
      this.tegnet = { t: this.transform, boks }
      this.arkholder.style.transform = tilCss(this.tegnet.t)
      this.klipp.style.clipPath = `inset(${[boks[1], this.W - boks[2], this.H - boks[3], boks[0]].map((v) => `${v.toFixed(1)}px`).join(' ')})`
      d = { tx: 0, ty: 0, grader: 0, s: 1 }
    }
    this.lag.style.transform = this.#vippForan() + tilCss(d)
  }

  /** Endringen siden arket ble tegnet, eller null når det må tegnes på nytt. */
  #sidenTegnet() {
    const { t: fra, boks } = this.tegnet, til = this.transform
    const s = til.s / fra.s
    if (s > TEGN_ZOOM || s < 1 / TEGN_ZOOM) return null
    const grader = til.grader - fra.grader, v = (grader * Math.PI) / 180
    const c = Math.cos(v), n = Math.sin(v)
    const tx = til.tx - s * (fra.tx * c - fra.ty * n), ty = til.ty - s * (fra.tx * n + fra.ty * c)
    for (const [hx, hy] of this.#synligeHjorner()) {
      const x = this.W / 2 + hx - tx, yy = this.H / 2 + hy - ty
      const px = (x * c + yy * n) / s, py = (yy * c - x * n) / s
      if (px < boks[0] || py < boks[1] || px > boks[2] || py > boks[3]) return null
    }
    return { tx, ty, grader, s }
  }

  // Det som vises av et skrått ark er et trapes: bredt øverst og smalt nederst.
  #synligeHjorner() {
    const rom = this.#vippRom(Math.max(this.reist, this.vippMaal) * vippVedZoom(this.s))
    const w = this.W / 2, h = this.H / 2
    return [[-w, -h], [w, -h], [-w, h], [w, h]].map(([x, y]) => vippetTilFlat(x, y, rom))
  }

  // Vippen ligger utenfor kartets egen transform og dreier om midten av flata.
  // Perspektivet er 3D-kameraets, så 3D kan ta over i samme bilde.
  #vippForan() {
    const x = this.W / 2, y = this.H / 2
    return `translate(${x}px, ${y}px) perspective(${oyeAvstandPx(this.W, this.H).toFixed(1)}px) `
      + `rotateX(${(this.vipp * KART_VIPP).toFixed(5)}rad) translate(${-x}px, ${-y}px) `
  }

  /** Reiser arket til k (0 = flatt, 1 = så skrått som zoomen tilsier). */
  vippTil(k, ms = 220) {
    cancelAnimationFrame(this.vippAnim)
    this.vippAnim = 0
    const fra = this.reist
    this.vippMaal = k
    if (fra === k) return
    this.#start()
    if (this.rolig || !(ms > 0)) {
      this.reist = k
      this.skriv()
      this.#rort()
      return
    }
    const t0 = performance.now()
    const tikk = (na) => {
      const t = klem((na - t0) / ms, 0, 1)
      this.reist = fra + (k - fra) * utMykt(t)
      this.#be()
      if (t < 1) this.vippAnim = requestAnimationFrame(tikk)
      else { this.vippAnim = 0; this.#rort() }
    }
    this.vippAnim = requestAnimationFrame(tikk)
  }

  #vippSteg() {
    const v = this.knip.vipp
    const a = this.pekere.get(this.knip.a), b = this.pekere.get(this.knip.b)
    if (!a || !b) return
    v.k = klem(v.fra + (v.y0 - (a.y + b.y) / 2) / (this.H * VIPP_VEI), 0, 1)
    // Ved redusert bevegelse står arket stille, og slippet avgjør.
    if (!this.rolig) this.reist = v.k
  }

  #avgjorVipp() {
    const k = this.knip
    if (k.avgjort) return
    const a = this.pekere.get(k.a), b = this.pekere.get(k.b)
    if (!a || !b) return
    const hva = tolkToFingre(k.start.pa, k.start.pb, a, b)
    if (!hva) return
    k.avgjort = true
    const fra = this.vippMaal
    if (hva !== (fra ? 'ned' : 'opp') || (!fra && !this.vippLov())) return
    cancelAnimationFrame(this.vippAnim)
    this.vippAnim = 0
    // Kartet fulgte fingrene til gesten var kjent igjen; det skal stå der det sto.
    Object.assign(this, k.start.kamera)
    k.vipp = { y0: (a.y + b.y) / 2, fra, k: fra }
    this.vippMaal = 1
    this.paVipp()
  }

  #punkt(e) {
    const b = this.flate.getBoundingClientRect()
    return { x: e.clientX - b.left, y: e.clientY - b.top }
  }

  #ned(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    // Knapper som ligger på flata (piler, merker) eier sine egne trykk.
    if (e.target !== this.flate && !this.lag.contains(e.target)) return
    cancelAnimationFrame(this.anim)
    this.anim = 0
    // En peker som alt er sluppet kan ikke fanges; gesten virker uten.
    try { this.flate.setPointerCapture(e.pointerId) } catch { /* ikke aktiv */ }
    const p = this.#punkt(e)
    this.pekere.set(e.pointerId, p)
    if (this.pekere.size === 1) {
      this.ned = { ...p, t: performance.now(), flyttet: false }
      this.fart = { x: 0, y: 0, t: performance.now() }
      this.etterKnip = false
    } else {
      this.ned = null
      if (!this.knip) this.#parKnip()
      this.#start()
    }
  }

  #parKnip() {
    const [[a, pa], [b, pb]] = [...this.pekere]
    const { cx, cy, s, r } = this
    this.knip = { a, b, pa, pb, start: { pa, pb, kamera: { cx, cy, s, r } }, avgjort: false }
    this.etterKnip = false
  }

  // Pekerhendelser kommer én finger om gangen. Knipet regnes derfor én gang per
  // bilde, fra forrige bilde til dette, så vridningen måles som appen måler den:
  // under 1,5° per bilde er skjelving og kastes. Et vanlig knip vrir da aldri
  // arket, mens en bevisst vridning gjør det.
  #knipSteg() {
    const k = this.knip
    if (!k) return
    const a1 = this.pekere.get(k.a), b1 = this.pekere.get(k.b)
    const { pa: a0, pb: b0 } = k
    if (!a1 || !b1 || (a1 === a0 && b1 === b0)) return
    k.pa = a1
    k.pb = b1
    this.#avgjorVipp()
    if (k.vipp) return this.#vippSteg()
    // Målt på det flate arket: på et vippet kart forvrenger perspektivet både
    // avstanden og vinkelen mellom fingrene.
    const [fra, til] = [[a0, b0], [a1, b1]].map(([a, b]) => {
      const [ax, ay] = this.#flat(a.x, a.y), [bx, by] = this.#flat(b.x, b.y)
      return { x: bx - ax, y: by - ay }
    })
    const d0 = Math.hypot(fra.x, fra.y) || 1
    const d1 = Math.hypot(til.x, til.y) || 1
    const dv = kortesteVinkel(Math.atan2(til.y, til.x) - Math.atan2(fra.y, fra.x))
    const [mx, my] = this.tilKart((a0.x + b0.x) / 2, (a0.y + b0.y) / 2)
    this.s *= d1 / d0
    if (Math.abs(dv) > VRI_DODSONE) this.r = kortesteVinkel(this.r + dv)
    this.#klem()
    this.#fest(mx, my, (a1.x + b1.x) / 2, (a1.y + b1.y) / 2)
    this.#klem()
  }

  #flytt(e) {
    const forrige = this.pekere.get(e.pointerId)
    if (!forrige) return
    const p = this.#punkt(e)
    if (this.knip || this.etterKnip) {
      this.pekere.set(e.pointerId, p)
      if (this.knip) this.#be()
      return
    }
    if (this.ned && !this.ned.flyttet) {
      if (Math.hypot(p.x - this.ned.x, p.y - this.ned.y) < TRYKK_PX) return
      this.ned.flyttet = true
      this.#start()
    }
    const dx = p.x - forrige.x, dy = p.y - forrige.y
    this.#skyv(dx, dy, forrige)
    const na = performance.now()
    const dt = Math.max(1, na - this.fart.t)
    this.fart = { x: 0.7 * (dx / dt) + 0.3 * this.fart.x, y: 0.7 * (dy / dt) + 0.3 * this.fart.y, t: na }
    this.pekere.set(e.pointerId, p)
    this.#klem()
    this.#be()
  }

  #opp(e, avbrutt = false) {
    if (!this.pekere.has(e.pointerId)) return
    const p = this.#punkt(e)
    this.#knipSteg()
    this.pekere.delete(e.pointerId)
    const ned = this.ned
    this.ned = null
    // Fingeren som blir igjen etter et knip flytter ikke kartet: de to løftes
    // aldri i samme øyeblikk, og den siste ville dratt kartet med seg.
    if (this.knip && (e.pointerId === this.knip.a || e.pointerId === this.knip.b)) {
      const vipp = this.knip.vipp
      this.knip = null
      if (vipp) {
        const nok = !avbrutt && Math.abs(vipp.k - vipp.fra) >= VIPP_NOK
        this.vippTil(nok ? 1 - vipp.fra : vipp.fra)
        this.etterKnip = true
      } else if (this.pekere.size >= 2) this.#parKnip()
      else this.etterKnip = true
    }
    if (this.pekere.size) return this.#be()
    const na = performance.now()
    if (ned && !ned.flyttet && !avbrutt && na - ned.t < TRYKK_MS) return this.#trykk(p, na)
    const v = Math.hypot(this.fart.x, this.fart.y)
    if (!avbrutt && !this.rolig && ned?.flyttet && na - this.fart.t < 60 && v > TREGHET_START) return this.#gli(p)
    this.#rort()
  }

  #trykk(p, na) {
    const forrige = this.sisteTrykk
    if (forrige && na - forrige.t < DOBBELTRYKK_MS && Math.hypot(p.x - forrige.x, p.y - forrige.y) < DOBBELTRYKK_PX) {
      this.sisteTrykk = null
      const [mx, my] = this.tilKart(p.x, p.y)
      const fra = this.s
      const til = klem(fra * 2, this.gulv, MAKS_PX_PER_M / this.fit)
      if (this.rolig) { this.#start(); this.zoomRundt(p.x, p.y, til / fra); return this.#rort() }
      return this.#animer(260, (t) => {
        this.s = fra + (til - fra) * utMykt(t)
        this.#fest(mx, my, p.x, p.y)
        this.#klem()
      })
    }
    this.sisteTrykk = { ...p, t: na }
    this.paTrykk(p)
  }

  #gli(ved) {
    let { x: vx, y: vy } = this.fart
    let forrige = performance.now()
    const tikk = (na) => {
      const dt = Math.min(48, na - forrige)
      forrige = na
      const fx = this.cx, fy = this.cy
      this.#skyv(vx * dt, vy * dt, ved)
      this.#klem()
      // Stanset mot arkkanten: ikke la farten stå og dytte.
      if (Math.hypot(this.cx - fx, this.cy - fy) * this.pxPerM < 0.2) vx = vy = 0
      const demp = Math.exp(-dt / TREGHET_TAU_MS)
      vx *= demp
      vy *= demp
      this.#be()
      if (Math.hypot(vx, vy) > TREGHET_STOPP) this.anim = requestAnimationFrame(tikk)
      else { this.anim = 0; this.#rort() }
    }
    this.anim = requestAnimationFrame(tikk)
  }

  #hjul(e) {
    e.preventDefault()
    const p = this.#punkt(e)
    const enhet = e.deltaMode === 1 ? 16 : 1
    // En flytur som fortsatte ville kastet zoomen brukeren nettopp ga.
    cancelAnimationFrame(this.anim)
    this.anim = 0
    this.#start()
    this.zoomRundt(p.x, p.y, Math.exp(-e.deltaY * enhet * (e.ctrlKey ? 0.01 : 0.0015)))
    this.#rort()
  }

  #tast(e) {
    if (e.target !== this.flate) return
    const steg = 80
    const pil = { ArrowLeft: [steg, 0], ArrowRight: [-steg, 0], ArrowUp: [0, steg], ArrowDown: [0, -steg] }[e.key]
    if (pil && e.shiftKey && pil[0]) {
      e.preventDefault()
      return this.roterTil(this.r + Math.sign(pil[0]) * (Math.PI / 12), 160)
    }
    if (pil) this.#skyv(pil[0], pil[1])
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); return this.zoomSteg(1.5) }
    else if (e.key === '-') { e.preventDefault(); return this.zoomSteg(1 / 1.5) }
    else if (e.key === 'n' || e.key === 'N') { e.preventDefault(); return this.roterTil(this.nord) }
    else return
    e.preventDefault()
    this.#start()
    this.#klem()
    this.#rort()
  }

  #nyStorrelse() {
    if (!this.flate.clientWidth) return
    if (this.flate.clientWidth === this.W && this.flate.clientHeight === this.H) return
    const k = this.pxPerM
    this.maal()
    this.s = k / this.fit
    this.#klem()
    this.#start()
    this.#rort()
  }
}

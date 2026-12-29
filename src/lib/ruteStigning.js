// Stigningen langs en rute: hvor bratt det er hvert sted, og ruta delt i
// strekninger etter bratthet. Ren kjerne for kartstreken og høydeprofilen.
import { sampleElevation } from './demSampling.js'

// Stigningen er hellingen på en rett linje tilpasset høydene i et vindu på
// 100 m. Høydemodellen er lagret med 10 m ruter, og stien kan ligge noen meter
// feil i kartet: i en li gir det 1–2 m høydefeil. Over 100 m blir det 2–3
// prosentpoeng, godt under avstanden mellom trinnene. Over 30 m ville det blitt
// 7, altså falske bakker på flat sti.
export const VINDU_M = 100
const STEG_M = 10
const MAKS_PUNKTER = 3000
// En strekning kortere enn dette går inn i naboen. Ellers blir streken konfetti.
const MIN_STREKNING_M = 80

// Under 10 % går man i vanlig fart; over 25 % (14°) korter de fleste inn steget.
// Fargene går fra lys til mørk, så rekkefølgen kan leses uten fargesyn.
// `merke` er tverrstrekene på streken: [strek, mellomrom] i skjerm-px.
export const STIGNINGSTRINN = Object.freeze([
  { id: 'slakt', navn: 'Slakt', omfang: 'under 10 %', fra: 0, farge: '#ffd43b', merke: null },
  { id: 'middels', navn: 'Middels', omfang: '10–25 %', fra: 0.10, farge: '#ee6c12', merke: { farge: '#1c1917', monster: [1.5, 9] } },
  { id: 'bratt', navn: 'Bratt', omfang: 'over 25 %', fra: 0.25, farge: '#a3123a', merke: { farge: '#ffffff', monster: [1.5, 3.5] } },
])
export const KANT_FARGE = '#1c1917'

export function trinnFor(stigning) {
  if (!Number.isFinite(stigning)) return null
  let i = 0
  while (i + 1 < STIGNINGSTRINN.length && Math.abs(stigning) >= STIGNINGSTRINN[i + 1].fra) i++
  return i
}

/**
 * Ett høydeoppslag over flere fliser. Fliser med oppdiktet terreng tas ikke med.
 * @param {Array<{dem: object, dx?: number, dy?: number}>} kilder
 * @returns {((x:number, y:number) => number)|null}
 */
export function hoydeOppslag(kilder) {
  const ekte = kilder.filter((k) => k?.dem && !k.dem.source?.startsWith?.('synthetic'))
  if (!ekte.length) return null
  return (x, y) => {
    for (const { dem, dx = 0, dy = 0 } of ekte) {
      const h = sampleElevation(dem, x - dx, y - dy)
      if (Number.isFinite(h)) return h
    }
    return NaN
  }
}

/** Indeksen til siste element <= verdi, i en stigende liste. */
function plass(liste, verdi) {
  let lo = 0, hi = liste.length - 1
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1
    if (liste[m] <= verdi) lo = m
    else hi = m - 1
  }
  return lo
}

function langs(koord, kum, d) {
  const i = Math.min(plass(kum, d), koord.length - 2)
  const lengde = kum[i + 1] - kum[i]
  const t = lengde > 0 ? Math.min(1, Math.max(0, (d - kum[i]) / lengde)) : 0
  const [ax, ay] = koord[i], [bx, by] = koord[i + 1]
  return [ax + (bx - ax) * t, ay + (by - ay) * t]
}

// Minste kvadraters helling i vinduet rundt punkt i. Null når for lite av
// vinduet har høyde til at tallet betyr noe.
function helling(d, h, i, halv) {
  if (h[i] == null) return null
  let n = 0, sd = 0, sh = 0, fra = Infinity, til = -Infinity
  let a = i, b = i
  while (a > 0 && d[i] - d[a - 1] <= halv && h[a - 1] != null) a--
  while (b < d.length - 1 && d[b + 1] - d[i] <= halv && h[b + 1] != null) b++
  for (let j = a; j <= b; j++) { n++; sd += d[j]; sh += h[j]; fra = Math.min(fra, d[j]); til = Math.max(til, d[j]) }
  if (n < 3 || til - fra < halv / 2) return null
  const md = sd / n, mh = sh / n
  let t = 0, nev = 0
  for (let j = a; j <= b; j++) { t += (d[j] - md) * (h[j] - mh); nev += (d[j] - md) ** 2 }
  return nev > 0 ? t / nev : null
}

function samle(trinn, d, minM) {
  let lop = []
  for (let i = 0; i < trinn.length; i++) {
    const siste = lop.at(-1)
    if (siste && siste.trinn === trinn[i]) siste.til = d[i]
    else {
      const grense = i ? (d[i - 1] + d[i]) / 2 : 0
      if (siste) siste.til = grense
      lop.push({ trinn: trinn[i], fra: grense, til: d[i] })
    }
  }
  const lengde = (s) => s.til - s.fra
  for (;;) {
    // Manglende høyde er ikke støy, og verken slukes eller sluker.
    const kan = lop.map((s, i) => i).filter((i) => lop[i].trinn != null && lengde(lop[i]) < minM
      && (lop[i - 1]?.trinn != null || lop[i + 1]?.trinn != null))
    if (!kan.length) return lop
    const i = kan.reduce((m, j) => (lengde(lop[j]) < lengde(lop[m]) ? j : m))
    const naboer = [i - 1, i + 1].filter((j) => lop[j]?.trinn != null)
    const nabo = naboer.reduce((m, j) => (lengde(lop[j]) > lengde(lop[m]) ? j : m))
    lop[i].trinn = lop[nabo].trinn
    lop = lop.reduce((ut, s) => {
      if (ut.length && ut.at(-1).trinn === s.trinn) ut.at(-1).til = s.til
      else ut.push(s)
      return ut
    }, [])
  }
}

/**
 * @param {Array<[number,number]>} koord  ruta i arkets meter
 * @param {((x:number,y:number)=>number)|null} hoydeVed
 * @param {number} [punktSkala]  arkets meter per bakkemeter
 * @returns {null | {
 *   totalM: number,
 *   strekninger: Array<{trinn: number|null, fra: number, til: number, koord: Array<[number,number]>}>,
 *   ved: (m: number) => {x: number, y: number, stigning: number|null},
 * }} avstander i bakkemeter; null når ruta ikke har høydedata
 */
export function stigningLangsRuta(koord, hoydeVed, punktSkala = 1) {
  if (!hoydeVed || !(koord?.length >= 2)) return null
  const kum = [0]
  for (let i = 1; i < koord.length; i++) {
    kum.push(kum[i - 1] + Math.hypot(koord[i][0] - koord[i - 1][0], koord[i][1] - koord[i - 1][1]))
  }
  const total = kum.at(-1)
  if (!(total > 0)) return null
  const totalM = total / punktSkala

  const antall = Math.min(MAKS_PUNKTER, Math.max(8, Math.ceil(totalM / STEG_M))) + 1
  const d = [], h = []
  for (let i = 0; i < antall; i++) {
    const f = i / (antall - 1)
    const z = hoydeVed(...langs(koord, kum, total * f))
    d.push(totalM * f)
    h.push(Number.isFinite(z) ? z : null)
  }
  const halv = Math.min(totalM, Math.max(VINDU_M, 3 * totalM / (antall - 1))) / 2
  const stigning = d.map((_, i) => helling(d, h, i, halv))
  if (stigning.every((s) => s == null)) return null

  const strekninger = samle(stigning.map(trinnFor), d, Math.max(MIN_STREKNING_M, totalM / 100))
    .filter((s) => s.til > s.fra)
    .map((s) => ({ ...s, koord: delRute(koord, kum, s.fra * punktSkala, s.til * punktSkala) }))

  return {
    totalM,
    strekninger,
    ved(m) {
      const mm = Math.min(totalM, Math.max(0, m))
      const [x, y] = langs(koord, kum, mm * punktSkala)
      return { x, y, stigning: stigning[Math.round((mm / totalM) * (antall - 1))] }
    },
  }
}

function delRute(koord, kum, fra, til) {
  const ut = [langs(koord, kum, fra)]
  for (let i = 0; i < koord.length; i++) if (kum[i] > fra && kum[i] < til) ut.push([koord[i][0], koord[i][1]])
  ut.push(langs(koord, kum, til))
  return ut
}

/** Høyden i en profil fra sampleProfile, lest på samme linje som grafen tegner. */
export function profilHoyde(profil, m) {
  const s = profil?.samples
  if (!s?.length) return null
  const f = Math.min(1, Math.max(0, m / profil.totalDistM)) * (s.length - 1)
  const i = Math.min(Math.floor(f), s.length - 2)
  const a = s[i]?.elev, b = s[i + 1]?.elev
  if (a == null || b == null) return (f - i < 0.5 ? a : b) ?? null
  return a + (b - a) * (f - i)
}

/** Laveste og høyeste punkt på linja grafen tegner. `minElev`/`maxElev` i profilen er glattet. */
export function hoydespenn(profil) {
  let min = Infinity, maks = -Infinity
  for (const { elev } of profil.samples) {
    if (elev == null) continue
    if (elev < min) min = elev
    if (elev > maks) maks = elev
  }
  return { min, maks }
}

/** Flata under profilen mellom to avstander, som lukkede baner i (0,0)–(b,h). Brytes der høyden mangler. */
export function profilFlate(profil, fra, til, b, h, luft = 4) {
  const { min, maks } = hoydespenn(profil)
  const spenn = Math.max(1, maks - min)
  const px = (m) => (m / profil.totalDistM) * b
  const py = (z) => h - luft - ((z - min) / spenn) * (h - 2 * luft)
  const punkter = [fra, ...profil.samples.map((s) => s.distM).filter((m) => m > fra && m < til), til]
    .map((m) => [m, profilHoyde(profil, m)])
  const flater = [], linjer = []
  let del = []
  const lukk = () => {
    if (del.length > 1) {
      const linje = 'M' + del.map(([m, z]) => `${px(m).toFixed(1)},${py(z).toFixed(1)}`).join('L')
      linjer.push(linje)
      flater.push(`${linje}L${px(del.at(-1)[0]).toFixed(1)},${h}L${px(del[0][0]).toFixed(1)},${h}Z`)
    }
    del = []
  }
  for (const p of punkter) { if (p[1] == null) lukk(); else del.push(p) }
  lukk()
  return { flate: flater.join(''), linje: linjer.join('') }
}

const tall = (n, d) => n.toLocaleString('nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d })
export const avstandTekst = (m) => (m < 1000 ? `${Math.round(m)} m` : `${tall(m / 1000, 2)} km`)

/** Avlesningen på et sted langs ruta, til skjermen og til skjermleseren. */
export function avlesning({ m, hoyde, stigning }) {
  const pst = Number.isFinite(stigning) ? Math.round(Math.abs(stigning) * 100) : null
  const retning = !pst ? 'flatt' : stigning > 0 ? 'opp' : 'ned'
  return {
    hoyde: hoyde == null ? null : `${Math.round(hoyde)} moh`,
    avstand: `${avstandTekst(m)} fra start`,
    stigning: pst == null ? null : pst ? `${pst} % ${retning}` : 'Flatt',
    tale: [
      `${m < 1000 ? `${Math.round(m)} meter` : `${tall(m / 1000, 2)} kilometer`} fra start`,
      hoyde == null ? 'høyden er ukjent her' : `${Math.round(hoyde)} meter over havet`,
      pst == null ? null : pst ? `${pst} prosent ${retning}` : 'flatt',
    ].filter(Boolean).join(', '),
  }
}

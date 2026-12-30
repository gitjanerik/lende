import { kontrast, relativLuminans, overBunn, UI_FLATER } from './uiKontrast.js'
import { hexTilOklch, oklchTilHex, utenforGamut, MENY_FLATER, MENY_TEKSTFLATER } from './systemAksent.js'
import { HOVEDFARGER, STANDARD_FARGE } from './hovedfarger.js'

export { HOVEDFARGER, STANDARD_FARGE }

// WCAG 2.2 AA: 4,5:1 for tekst (1.4.3) og 3:1 for kontroller (1.4.11).
export const KRAV_TEKST = 4.5
export const KRAV_FLATE = 3
// Søket sikter litt over kravet, fordi systemaksenten kan tone flatene en anelse.
const MARGIN = 1.03
// Det sterkeste aksentfyllet det står tekst på er `bg-aksent-500/25`.
export const TONET = [0, 0.25]

const TRINN = {
  dark: { 50: '#fffbe6', 100: '#fff4c2', 200: '#ffec9c', 300: '#ffe273' },
  light: { 50: '#6b4e00', 100: '#6b4e00', 200: '#7a5a00', 300: '#6b4e00', 400: '#6b4e00' },
}
const DYPE = { 800: '#9a7a08', 900: '#6b5406', 950: '#3d3003' }

export const FLATER = Object.fromEntries(['dark', 'light'].map((tema) => [tema, [...new Set([
  ...Object.values(UI_FLATER[tema]), ...MENY_TEKSTFLATER.map((f) => MENY_FLATER[tema][f]),
])]]))

export function gyldigFarge(v) {
  return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)
}

const minst = (farge, bunner) => Math.min(...bunner.map((b) => kontrast(farge, b)))

function maling(l, c, h) {
  let metning = c
  while (metning > 0.001 && utenforGamut(l, metning, h) > 0.5) metning -= 0.004
  return oklchTilHex(l, Math.max(0, metning), h)
}

function naermest(hex, godkjent, retninger = [1, -1]) {
  if (godkjent(hex)) return hex
  const { l, c, h } = hexTilOklch(hex)
  for (let d = 0.004; d <= 1; d += 0.004) {
    for (const r of retninger) {
      const nyL = l + r * d
      if (nyL < 0 || nyL > 1) continue
      const kandidat = maling(nyL, c, h)
      if (godkjent(kandidat)) return kandidat
    }
  }
  return retninger[0] > 0 ? '#ffffff' : '#000000'
}

function medLuminans(mal, c, h) {
  const oenske = relativLuminans(mal)
  let lav = 0, hoy = 1
  for (let i = 0; i < 24; i++) {
    const midt = (lav + hoy) / 2
    if (relativLuminans(maling(midt, c, h)) < oenske) lav = midt
    else hoy = midt
  }
  return maling(hoy, c, h)
}

/** Alle aksent-tokens for et tema, utledet av én valgt farge. */
export function lagPalett(valgt, tema) {
  const farge = valgt.toLowerCase()
  const { c, h } = hexTilOklch(farge)
  const flater = FLATER[tema]
  const mork = maling(0.17, Math.min(c, 0.03), h)
  const fyll = naermest(farge, (f) => minst(f, flater) >= KRAV_FLATE * MARGIN
    && Math.max(kontrast(f, mork), kontrast(f, '#ffffff')) >= KRAV_TEKST * MARGIN)
  const on = kontrast(fyll, mork) >= kontrast(fyll, '#ffffff') ? mork : '#ffffff'

  const bunner = flater.flatMap((b) => TONET.map((a) => overBunn(fyll, a, b)))
  const lesbar = (f) => minst(f, bunner) >= KRAV_TEKST * MARGIN
  const retning = tema === 'dark' ? [1] : [-1]
  const trinn = {}
  for (const [t, mal] of Object.entries(TRINN[tema])) {
    trinn[t] = naermest(medLuminans(mal, Math.min(c, hexTilOklch(mal).c + 0.02), h), lesbar, retning)
  }
  if (tema === 'dark') trinn[400] = naermest(fyll, lesbar, retning)
  for (const t of [500, 600, 700]) trinn[t] = fyll
  for (const [t, mal] of Object.entries(DYPE)) trinn[t] = medLuminans(mal, Math.min(c, hexTilOklch(mal).c), h)

  return { fyll, on, trinn, justert: fyll !== farge }
}

const erklaer = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}`).join(';')

function tokens({ on, trinn }) {
  return erklaer({
    ...Object.fromEntries(Object.entries(trinn).map(([t, f]) => [`--color-aksent-${t}`, f])),
    '--color-on-aksent': on,
  })
}

function paaFyll({ on }) {
  return erklaer(Object.fromEntries([
    'ink', 'ink-2', 'ink-3', 'ink-4', 'focus-ring', 'border-strong',
    ...[50, 100, 200, 300, 400].flatMap((t) => [`aksent-${t}`, `orange-${t}`]),
  ].map((n) => [`--color-${n}`, on])))
}

/** Stilarket som legger fargen oppå style.css. Tomt for standardfargen. */
export function hovedfargeCss(valgt) {
  if (valgt.toLowerCase() === STANDARD_FARGE) return ''
  const m = lagPalett(valgt, 'dark'), l = lagPalett(valgt, 'light')
  const lys = ':root:root[data-theme="light"]'
  return [
    `:root:root{${tokens(m)}}`,
    `${lys}{${tokens(l)}}`,
    `:root:root .on-accent,:root:root .paa-morkt{${tokens(m)}}`,
    `:root:root .on-aksent,${lys} .paa-morkt .on-aksent{${paaFyll(m)}}`,
    `${lys} .on-aksent:not(.paa-morkt *){${paaFyll(l)}}`,
  ].join('\n')
}

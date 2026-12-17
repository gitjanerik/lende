// Brukerens eget innhold tegnet INN I en eksportert fil: lagrede stier og
// stedsmerker, pluss en tegnforklaring for stiene.
//
// Skjerm-lagene kan ikke bare følge med. De er tegnet i SKJERM-piksler
// (strek delt på zoomen), så et ark eksportert fra et nærbilde ville fått
// hårtynne streker og et fra et oversiktsbilde tjukke pølser. Her bygges de på
// nytt i print-mm, med samme mm→meter-regel som kolofonen (mapColophon), og
// vokser med arket på samme kurve (`colophonScale`).
//
// Ren streng-bygging, ingen DOM — samme grunn som kolofonen.

import { colophonScale } from './mapColophon.js'

export const STI_FARGE = '#a626ff'
const MERKE_FARGE = '#dc2626'
const FONT = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif"

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&apos;')
const f = (n) => Number(Number(n).toFixed(2))

function enhet(widthM, scaleDenom) {
  const k = colophonScale(widthM)
  const denom = Number(scaleDenom) > 0 ? Number(scaleDenom) : 10000
  return (mm) => f(mm * k * denom / 1000)
}

export const kmTekst = (m) => `${(Math.max(0, Number(m) || 0) / 1000).toFixed(1).replace('.', ',')} km`

/** «Sandtjern → Vardåsen · 6,2 km · ↑320 m» */
export function stiLinje(sti) {
  const deler = [String(sti?.navn || 'Sti').trim(), kmTekst(sti?.lengthM)]
  if (Number(sti?.stigningM) >= 1) deler.push(`↑${Math.round(sti.stigningM)} m`)
  return deler.join('  ·  ')
}

/**
 * @param {{ stier?: Array<{coordinates:number[][], navn?:string, type?:string}>,
 *           merker?: Array<{x:number, y:number, label?:string}>,
 *           widthM: number, scaleDenom?: number, rotDeg?: number }} o
 *   `rotDeg` er rotasjonen arket får etterpå (sann nord); tekstene dreies
 *   tilbake så de står rett på arket.
 * @returns {string} `<g id="eksport-merker">…</g>`, eller '' når det er tomt
 */
export function byggEksportMerker({ stier = [], merker = [], widthM, scaleDenom = 10000, rotDeg = 0 } = {}) {
  if (!(Number(widthM) > 0)) return ''
  const u = enhet(widthM, scaleDenom)
  const rett = (x, y) => (Math.abs(rotDeg) > 0.05 ? ` transform="rotate(${f(-rotDeg)} ${f(x)} ${f(y)})"` : '')
  const deler = []

  stier.forEach((sti, i) => {
    const pts = (sti?.coordinates ?? []).filter((p) => Number.isFinite(p?.[0]) && Number.isFinite(p?.[1]))
    if (pts.length < 2) return
    const d = 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')
    const [sx, sy] = pts[0]
    const [mx, my] = pts[pts.length - 1]
    deler.push(
      `<g data-eksport-sti="${i + 1}">`,
      `<path d="${d}" fill="none" stroke="#ffffff" stroke-opacity="0.85" stroke-width="${u(1.1)}" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<path d="${d}" fill="none" stroke="${STI_FARGE}" stroke-width="${u(0.6)}" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<circle cx="${f(sx)}" cy="${f(sy)}" r="${u(0.9)}" fill="${STI_FARGE}" stroke="#ffffff" stroke-width="${u(0.3)}"/>`,
    )
    if (sti?.type !== 'rundtur') {
      deler.push(
        `<circle cx="${f(mx)}" cy="${f(my)}" r="${u(1.5)}" fill="none" stroke="${STI_FARGE}" stroke-width="${u(0.35)}"/>`,
        `<circle cx="${f(mx)}" cy="${f(my)}" r="${u(0.75)}" fill="none" stroke="${STI_FARGE}" stroke-width="${u(0.35)}"/>`,
      )
    }
    // Nummeret står ved starten, BAK stien (motsatt første strekk), og svarer
    // til raden i tegnforklaringen.
    const [ax, ay] = pts.find(([x, y]) => x !== sx || y !== sy) ?? [sx + 1, sy]
    const len = Math.hypot(ax - sx, ay - sy) || 1
    const nx = sx - ((ax - sx) / len) * u(2.8), ny = sy - ((ay - sy) / len) * u(2.8)
    deler.push(
      `<g${rett(nx, ny)}>`,
      `<circle cx="${f(nx)}" cy="${f(ny)}" r="${u(1.7)}" fill="${STI_FARGE}" stroke="#ffffff" stroke-width="${u(0.3)}"/>`,
      `<text x="${f(nx)}" y="${f(ny + u(0.8))}" font-size="${u(2.3)}" text-anchor="middle" style="font-family:${FONT};font-weight:700;fill:#ffffff">${i + 1}</text>`,
      `</g>`,
      `</g>`,
    )
  })

  for (const m of merker) {
    if (!Number.isFinite(m?.x) || !Number.isFinite(m?.y)) continue
    // Dråpe med spissen PÅ punktet, som skjermens stedsmerke.
    const r = u(1.4), h = u(3.6)
    const dråpe = `M0 0C${f(-r * 0.35)} ${f(-h * 0.45)} ${f(-r)} ${f(-h + r * 1.2)} ${f(-r)} ${f(-h + r)}`
      + `A${r} ${r} 0 1 1 ${r} ${f(-h + r)}C${r} ${f(-h + r * 1.2)} ${f(r * 0.35)} ${f(-h * 0.45)} 0 0Z`
    deler.push(
      `<g data-eksport-stedsmerke="1" transform="translate(${f(m.x)} ${f(m.y)})${Math.abs(rotDeg) > 0.05 ? ` rotate(${f(-rotDeg)})` : ''}">`,
      `<path d="${dråpe}" fill="${MERKE_FARGE}" stroke="#ffffff" stroke-width="${u(0.3)}"/>`,
      `<circle cx="0" cy="${f(-h + r)}" r="${u(0.5)}" fill="#ffffff"/>`,
    )
    const navn = String(m.label ?? '').trim()
    if (navn) {
      deler.push(
        `<text x="${u(2)}" y="${f(-h + r + u(0.9))}" font-size="${u(2.6)}"`
        + ` style="font-family:${FONT};font-weight:600;fill:#1a1a1a;paint-order:stroke;stroke:#ffffff;stroke-width:${u(0.7)};stroke-linejoin:round">${esc(navn)}</text>`,
      )
    }
    deler.push(`</g>`)
  }

  if (!deler.length) return ''
  return `<g id="eksport-merker" style="pointer-events:none">${deler.join('')}</g>`
}

/**
 * Tegnforklaring for stiene, øverst til venstre på arket (kolofonen står
 * nederst). Legges UTENFOR en eventuell sann-nord-rotasjon, som kolofonen.
 */
export function byggStiForklaring({ stier = [], widthM, scaleDenom = 10000 } = {}) {
  if (!stier.length || !(Number(widthM) > 0)) return ''
  const u = enhet(widthM, scaleDenom)
  const FS = 2.6, RAD = 4.2, PAD = 2.5, MARG = 5
  const linjer = stier.map(stiLinje)
  const lengst = Math.max(...linjer.map((l) => l.length))
  const breddeMm = PAD * 2 + 5 + lengst * FS * 0.5
  const hoydeMm = PAD * 2 + RAD * linjer.length - (RAD - FS)
  const rader = linjer.map((l, i) => {
    const y = PAD + FS * 0.8 + i * RAD
    return `<circle cx="${u(PAD + 1.4)}" cy="${u(y - FS * 0.32)}" r="${u(1.4)}" fill="${STI_FARGE}"/>`
      + `<text x="${u(PAD + 1.4)}" y="${u(y - FS * 0.32 + 0.65)}" font-size="${u(1.9)}" text-anchor="middle" style="font-family:${FONT};font-weight:700;fill:#ffffff">${i + 1}</text>`
      + `<text x="${u(PAD + 4)}" y="${u(y)}" font-size="${u(FS)}" style="font-family:${FONT};font-weight:500;fill:#1a1a1a">${esc(l)}</text>`
  })
  return [
    `<g data-sti-forklaring="1" transform="translate(${u(MARG)} ${u(MARG)})" style="pointer-events:none">`,
    `<rect x="0" y="0" width="${u(breddeMm)}" height="${u(hoydeMm)}" rx="${u(0.8)}" fill="#ffffff" fill-opacity="0.88"`,
    ` stroke="#1a1a1a" stroke-opacity="0.45" stroke-width="${u(0.18)}"/>`,
    rader.join(''),
    `</g>`,
  ].join('')
}

/** Lim en ferdig `<g>`-streng inn rett før `</svg>`. */
export function limInnFoerSlutt(svg, g) {
  if (!g || typeof svg !== 'string') return svg
  const i = svg.lastIndexOf('</svg>')
  return i < 0 ? svg : svg.slice(0, i) + g + svg.slice(i)
}

// Vektorkartet lest som maske: hvor er det vann, skog og noe bygd?
//
// Kart-SVG-en vet det nøyaktig, og da slipper 3D å gjette ut fra farger.
// Flisene tegnes en gang til med et stilark som maler vann rødt, skog grønt og
// veger, stier og hus blått; resten er skjult.

import { stripBalancedGroups } from '../svgLayerStrip.js'
import { cleanSvgForTexture, withPixelSize } from './mapTexture.js'
import { avstandTilKant } from './solskygge.js'

const BYGD = ['bygning', 'bymasse', 'vei-stor', 'vei-liten', 'vei-skogs', 'sti', 'tog',
  'baner', 'idrettsanlegg', 'kirkegard', 'flyplass', 'lysloype', 'slalombakke']
const lag = (navn) => navn.map((n) => `svg [data-layer="${n}"]`).join(',')

// `vector-effect:none` MÅ stå: kartets eget stilark har non-scaling-stroke, og da
// er 7 px skjermpiksler, ikke meter. `lighten` legger blått TIL rødt, så en bro
// ikke visker ut vannet under seg.
export const MASKE_STIL = `
svg{background:#000!important}
svg text,svg use,svg image{display:none!important}
svg [data-layer]{display:none!important}
svg>rect{fill:#000!important}
svg [data-layer="vann"],svg [data-layer="skog"],${lag(BYGD)}{display:inline!important;opacity:1!important}
svg [data-layer="skog"] *{fill:#0f0!important;stroke:none!important;opacity:1!important}
svg [data-layer="vann"] *{fill:#f00!important;stroke:none!important;opacity:1!important}
${lag(BYGD).split(',').map((s) => `${s} *`).join(',')}{fill:none!important;stroke:#00f!important;stroke-width:7px!important;vector-effect:none!important;stroke-dasharray:none!important;opacity:1!important}
svg [data-layer="bygning"] *,svg [data-layer="bymasse"] *{fill:#00f!important}
${lag(BYGD)}{mix-blend-mode:lighten!important}
`

/** Flisas SVG gjort om til en maske-SVG. */
export function maskeSvg(svg) {
  let s = cleanSvgForTexture(svg)
  s = stripBalancedGroups(s, /<g\b[^>]*data-label="[^"]*"[^>]*>/)
  const slutt = s.lastIndexOf('</svg>')
  if (slutt < 0) return s
  return `${s.slice(0, slutt)}<style>${MASKE_STIL}</style>${s.slice(slutt)}`
}

async function lastBilde(svg) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = new Image()
    await new Promise((ja, nei) => {
      img.onload = ja
      img.onerror = () => nei(new Error('Masken kunne ikke tegnes'))
      img.src = url
    })
    return { img, slipp: () => URL.revokeObjectURL(url) }
  } catch (e) {
    URL.revokeObjectURL(url)
    throw e
  }
}

/**
 * @returns {Promise<{data: Uint8Array, px: number, harVann: boolean, harSkog: boolean}>}
 *   data er RGBA: R = vann, G = avstand til land i 4 m-steg, B = skog, A = bygd.
 */
export async function byggTerrengMaske({ tiles, widthM, heightM }, { px = 1024 } = {}) {
  const lerret = document.createElement('canvas')
  lerret.width = px
  lerret.height = px
  const ctx = lerret.getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, px, px)
  for (const t of tiles) {
    const w = (t.w / widthM) * px
    const h = (t.h / heightM) * px
    try {
      const { img, slipp } = await lastBilde(withPixelSize(maskeSvg(t.svg), w, h))
      ctx.drawImage(img, (t.x / widthM) * px, (t.y / heightM) * px, w, h)
      slipp()
    } catch { /* en flis uten maske får vanlig kartvann og ingen trær */ }
  }
  return pakkMaske(ctx.getImageData(0, 0, px, px).data, px, (widthM + heightM) / 2 / px)
}

/** Rå RGB-maske → den pakkede. Ren, så den kan testes uten lerret. */
export function pakkMaske(rgba, px, mPerPx) {
  const n = px * px
  const vann = new Uint8Array(n)
  const data = new Uint8Array(n * 4)
  let antVann = 0
  let antSkog = 0
  for (let i = 0; i < n; i++) {
    // Papiret kan være hvitt, så hver kanal måles MOT de andre og ikke alene.
    const [kr, kg, kb] = [rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]]
    const r = Math.max(0, kr - kg)
    const g = Math.max(0, kg - Math.max(kr, kb))
    if (r > 127) { vann[i] = 1; antVann++ }
    if (g > 127) antSkog++
    data[i * 4] = r
    data[i * 4 + 2] = g
    data[i * 4 + 3] = Math.max(0, kb - Math.max(kr, kg))
  }
  if (antVann) {
    const d = avstandTilKant(vann, px, px)
    for (let i = 0; i < n; i++) data[i * 4 + 1] = Math.min(255, Math.round((d[i] * mPerPx) / 4))
  }
  return { data, px, harVann: antVann > 0, harSkog: antSkog > 0 }
}

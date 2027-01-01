// Bildene i «Om» som viser hvordan et bygg går fra lasermåling til 3D-modell:
//   public/landemerker/serie-punkter.webp, -flater.webp og -modell.webp
// Bruk: node scripts/bak-laserserie.mjs [id]. Trenger nett mot Kartverket og Playwright.

import { existsSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { LANDEMERKER } from '../src/lib/landemerker/register.js'
import { byggModell } from '../src/lib/landemerker/modeller.js'
import { fetchWCSDtm } from '../src/lib/demFetcher.js'

const B = 960, H = 640, SKALA = 7.4, RUNDT_M = 62, HELNING = 34
const l = LANDEMERKER.find((q) => q.id === (process.argv[2] ?? 'stortinget'))
const grader = (v) => (v * Math.PI) / 180

const bb = { minE: l.midt[0] - RUNDT_M, maxE: l.midt[0] + RUNDT_M, minN: l.midt[1] - RUNDT_M, maxN: l.midt[1] + RUNDT_M }
const hent = (t) => fetchWCSDtm(bb, 1, {
  url: `https://wcs.geonorge.no/skwms1/wcs.hoyde-${t}-nhm-25832`, coverage: `NHM_${t.toUpperCase()}_25832`, bboxCrs: 'EPSG:25832',
}, {})
const [dom, dtm] = await Promise.all([hent('dom'), hent('dtm')])
const n = RUNDT_M * 2
const punkter = (r, steg = 1) => {
  const ut = []
  for (let y = 0; y < n; y += steg) for (let x = 0; x < n; x += steg) ut.push([x + 0.5 - RUNDT_M, RUNDT_M - y - 0.5, r.data[y * n + x]])
  return ut.filter(([x, y]) => Math.hypot(x, y) < RUNDT_M - 1)
}

const a = grader(l.front + 24), e = grader(HELNING)
const d = [Math.cos(a), Math.sin(a)]
const midtZ = l.bakke + l.hoyde * 0.3
function projiser([x, y, z]) {
  const mot = x * d[0] + y * d[1], h = z - midtZ
  return [B / 2 + (-x * d[1] + y * d[0]) * SKALA, H / 2 - (h * Math.cos(e) - mot * Math.sin(e)) * SKALA, mot * Math.cos(e) + h * Math.sin(e)]
}

function lerret(bunn) {
  const rgba = new Uint8ClampedArray(B * H * 4), dybde = new Float32Array(B * H).fill(-Infinity)
  for (let i = 0; i < B * H; i++) rgba.set([...bunn, 255], i * 4)
  const sett = (x, y, z, f) => {
    if (x < 0 || y < 0 || x >= B || y >= H || z <= dybde[y * B + x]) return
    dybde[y * B + x] = z
    rgba.set(f, (y * B + x) * 4)
  }
  return {
    rgba,
    prikk(p, f, r) {
      const [x, y, z] = projiser(p)
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + 0.5) sett(Math.round(x) + dx, Math.round(y) + dy, z, f)
    },
    trekant(t, f) {
      const [p, q, r] = t.map(projiser)
      const A = (q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])
      if (Math.abs(A) < 1e-6) return
      for (let y = Math.floor(Math.min(p[1], q[1], r[1])); y <= Math.max(p[1], q[1], r[1]); y++) {
        for (let x = Math.floor(Math.min(p[0], q[0], r[0])); x <= Math.max(p[0], q[0], r[0]); x++) {
          const v = ((x - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (y - p[1])) / A
          const w = ((q[0] - p[0]) * (y - p[1]) - (x - p[0]) * (q[1] - p[1])) / A
          if (v >= 0 && w >= 0 && v + w <= 1) sett(x, y, p[2] + v * (q[2] - p[2]) + w * (r[2] - p[2]), f)
        }
      }
    },
  }
}

const MORK = [15, 23, 32], LYS = [238, 235, 225]
const bland = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t)
const TRINN = [[38, 70, 110], [34, 139, 160], [120, 200, 150], [250, 225, 120]]
function hoydefarge(z) {
  const t = Math.min(0.999, Math.max(0, (z - l.bakke) / (l.hoyde * 1.05))) * (TRINN.length - 1)
  return bland(TRINN[Math.floor(t)], TRINN[Math.floor(t) + 1], t % 1)
}

const v = grader(l.vinkel)
const iVerden = ([x, y, z]) => [x * Math.cos(v) - y * Math.sin(v), x * Math.sin(v) + y * Math.cos(v), z]
const { form, detalj } = byggModell(l.id)
const trekanter = ({ pos, nor, col }) => Array.from({ length: pos.length / 9 }, (_, i) => ({
  p: [0, 3, 6].map((k) => iVerden(pos.slice(i * 9 + k, i * 9 + k + 3))),
  nor: iVerden(nor.slice(i * 9, i * 9 + 3)), col: Array.from(col.slice(i * 9, i * 9 + 3)),
}))
const srgb = (c) => 255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)
const sol = [Math.cos(a + 0.9) * 0.6, Math.sin(a + 0.9) * 0.6, 0.55]
const lys = (nor) => 0.62 + 0.42 * Math.max(0, nor[0] * sol[0] + nor[1] * sol[1] + nor[2] * sol[2])

const bilder = {}
bilder.punkter = lerret(MORK)
for (const p of punkter(dom)) bilder.punkter.prikk(p, [...hoydefarge(p[2]), 255], 2)

bilder.flater = lerret(MORK)
for (const p of punkter(dtm, 3)) bilder.flater.prikk(p, [52, 72, 92, 255], 1)
const PALETT = [[250, 204, 90], [94, 200, 190], [240, 138, 104], [140, 170, 245], [170, 214, 110], [226, 150, 210]]
const plan = new Map()
for (const t of trekanter(form)) {
  const vegg = Math.abs(t.nor[2]) < 0.05
  const nokkel = [...t.nor.map((q) => Math.round(q * 40)), Math.round(t.nor.reduce((s, q, i) => s + q * t.p[0][i], 0))].join()
  if (!vegg && !plan.has(nokkel)) plan.set(nokkel, plan.size)
  bilder.flater.trekant(t.p, [...(vegg ? [70, 92, 114] : PALETT[plan.get(nokkel) % PALETT.length]).map((c) => c * lys(t.nor)), 255])
}

bilder.modell = lerret(LYS)
for (const t of [...trekanter(form), ...trekanter(detalj)]) bilder.modell.trekant(t.p, [...t.col.map((c) => srgb(c) * lys(t.nor)), 255])

const nettleser = await chromium.launch({
  executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined,
})
const side = await nettleser.newPage()
for (const [navn, { rgba }] of Object.entries(bilder)) {
  const url = await side.evaluate(async ([tekst, b, h]) => {
    const raa = Uint8ClampedArray.from(atob(tekst), (c) => c.charCodeAt(0))
    const stor = new OffscreenCanvas(b, h)
    stor.getContext('2d').putImageData(new ImageData(raa, b, h), 0, 0)
    const c = document.createElement('canvas')
    c.width = 720; c.height = 480
    const k = c.getContext('2d')
    k.imageSmoothingQuality = 'high'
    k.drawImage(stor, 0, 0, 720, 480)
    return c.toDataURL('image/webp', 0.8)
  }, [Buffer.from(rgba.buffer).toString('base64'), B, H])
  const data = Buffer.from(url.split(',')[1], 'base64')
  writeFileSync(new URL(`../public/landemerker/serie-${navn}.webp`, import.meta.url), data)
  console.log(`${navn}: ${Math.round(data.length / 1024)} kB`)
}
await nettleser.close()

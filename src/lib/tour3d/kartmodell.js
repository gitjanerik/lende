// Trær og hus som egne former oppå terrenget, plassert av vektorkartet.
// Trærne er kartsymboler og ikke enkelttrær: ett tre per rute i et gitter som
// blir grovere med arket, så antallet er det samme på 2 km som på 24.

import {
  BufferAttribute, BufferGeometry, Color, ConeGeometry, Group,
  InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, ShapeUtils, Vector2,
} from 'three'
import { sampleElevation } from '../demSampling.js'
import { HUSHOYDE_GLSL, husAlfa } from './modellSkygge.js'

export const MAKS_TRAER = 16000
const MAKS_TRE_STR = 1.3
const SKOGRUTER = 10
// Under så mange piksler er et tre støy over kotene, og shaderen krymper det til
// ingenting. Skogruter som er lenger unna enn det, tegnes ikke.
const TRE_MIN_PX = 4.5
const HALV_SKJERM_PX = 400
// Rundt 0,8 kB per hus på skjermkortet. Over taket vinner de største.
export const MAKS_HUS = 20000
const HUSRUTER = 4
const SALTAK_MAKS_M2 = 600
const VOKS_MS = 700
// Trærne dekker stier og koter, så de kommer først når man er helt tett på.
const TRAER_FULLT_M = 450
const TRAER_BORTE_M = 900
const TRAER_REKKEVIDDE_M = 2200

/** Hvor mye av trær og hus som vises, 0–1: tett på, eller når en nål er valgt. Ren. */
export function treAndel({ avstandM, valgtNaal = false, fri = true }) {
  if (valgtNaal) return 1
  if (!fri || !Number.isFinite(avstandM)) return 0
  return Math.min(1, Math.max(0, (TRAER_BORTE_M - avstandM) / (TRAER_BORTE_M - TRAER_FULLT_M)))
}

const tilfeldig = (a, b) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** Hvor trærne står: [x, y, størrelse, tone] per tre, i kartets meter. Ren. */
export function plasserTraer({ maske, widthM, heightM, maks = MAKS_TRAER }) {
  const { data, px } = maske
  let skog = 0
  for (let i = 0; i < px * px; i++) if (data[i * 4 + 2] > 127) skog++
  const skogM2 = (skog / (px * px)) * widthM * heightM
  if (!skogM2) return { traer: new Float32Array(0), avstand: 0 }
  const avstand = Math.max(17, Math.sqrt(skogM2 / maks) * 1.04)
  const kol = Math.floor(widthM / avstand)
  const rad = Math.floor(heightM / avstand)
  const ut = []
  for (let r = 0; r < rad && ut.length < maks * 4; r++) {
    for (let k = 0; k < kol && ut.length < maks * 4; k++) {
      const x = (k + 0.5 + (tilfeldig(k, r) - 0.5) * 0.9) * avstand
      const y = (r + 0.5 + (tilfeldig(r + 31, k + 7) - 0.5) * 0.9) * avstand
      const i = (Math.min(px - 1, Math.floor((y / heightM) * px)) * px
        + Math.min(px - 1, Math.floor((x / widthM) * px))) * 4
      if (data[i + 2] < 128 || data[i] > 40 || data[i + 3] > 40) continue
      ut.push(x, y, MAKS_TRE_STR - tilfeldig(k + 3, r + 17) * 0.6, tilfeldig(k + 91, r + 5))
    }
  }
  return { traer: new Float32Array(ut), avstand }
}

/** Trærnes indekser, samlet per rute i arket. Tomme ruter er ute. Ren. */
export function delISkogruter(traer, widthM, heightM, delt = SKOGRUTER) {
  const ruter = Array.from({ length: delt * delt }, () => [])
  const rute = (v, maks) => Math.min(delt - 1, Math.max(0, Math.floor((v / maks) * delt)))
  for (let i = 0; i < traer.length / 4; i++) {
    ruter[rute(traer[i * 4 + 1], heightM) * delt + rute(traer[i * 4], widthM)].push(i)
  }
  return ruter.filter((r) => r.length)
}

/** Hvor langt unna et tre på `hoyde` meter fortsatt er synlig. Ren. */
export const synligTilM = (hoyde, proj11) => (hoyde * proj11 * HALV_SKJERM_PX) / TRE_MIN_PX

export function festLys(material, uniforms, coords, { krymp = 0, skygge = 0.62 } = {}) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, {
      uArk: { value: new Vector2(coords.widthM, coords.heightM) },
      uKrymp: { value: krymp },
    })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uSlagskygge;
        uniform vec2 uArk, uRuteSkala, uRuteForskyv;
        uniform vec3 uSol, uSolFarge, uOmgivelse;
        uniform float uNatt, uSkydekke, uKrymp, uVekst;
        varying vec3 vLys;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          vec4 fot = vec4(0.0, 0.0, 0.0, 1.0);
          vec3 nv = normal;
          #ifdef USE_INSTANCING
            fot = instanceMatrix * fot;
            nv = mat3(instanceMatrix) * nv;
            transformed *= uVekst;
            if (uKrymp > 0.0) {
              float langt = distance((modelMatrix * fot).xyz, cameraPosition);
              float hoydePx = length(instanceMatrix[1].xyz) * projectionMatrix[1][1] * ${HALV_SKJERM_PX}.0 / max(langt, 1.0);
              transformed *= smoothstep(${TRE_MIN_PX}, 9.0, hoydePx)
                * (1.0 - smoothstep(${(TRAER_REKKEVIDDE_M * 0.6).toFixed(1)}, ${TRAER_REKKEVIDDE_M.toFixed(1)}, langt));
            }
          #else
            transformed.y -= ${HUSHOYDE_GLSL} * ${coords.exaggeration.toFixed(2)} * (1.0 - uVekst);
            fot = vec4(position, 1.0);
          #endif
          vec2 rute = (fot.xz / uArk + 0.5) * uRuteSkala + uRuteForskyv;
          float s = mix(texture2D(uSlagskygge, rute).r, 0.75, uSkydekke);
          vec3 n = normalize(nv);
          vLys = uOmgivelse * (${skygge.toFixed(2)} + ${(1 - skygge).toFixed(2)} * n.y) + uSolFarge * max(dot(n, uSol) * 0.85 + 0.15, 0.0) * s;
          vLys = mix(vLys, vec3(0.10, 0.13, 0.20), uNatt);
        }`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vLys;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= vLys;`)
  }
}

export function byggSkog({ maske, dem, coords, uniforms }) {
  const { traer, avstand } = plasserTraer({
    maske, widthM: coords.widthM, heightM: coords.heightM,
  })
  const n = traer.length / 4
  if (!n) return null
  const hoyde = Math.min(46, Math.max(15, avstand * 0.72))
  const geometry = new ConeGeometry(0.3, 1, 6, 1, true).translate(0, 0.46, 0)
  const material = new MeshBasicMaterial()
  festLys(material, uniforms, coords, { krymp: 1 })
  const mesh = new Group()
  const m = new Matrix4()
  const farge = new Color()
  let antall = 0
  for (const indekser of delISkogruter(traer, coords.widthM, coords.heightM)) {
    const rute = new InstancedMesh(geometry, material, indekser.length)
    let k = 0
    for (const i of indekser) {
      const [x, y, str, tone] = traer.subarray(i * 4, i * 4 + 4)
      const e = sampleElevation(dem, x, y)
      if (!Number.isFinite(e)) continue
      const h = hoyde * str
      m.makeScale(h, h * 1.05, h).setPosition(...coords.toWorld(x, y, e))
      rute.setMatrixAt(k, m)
      rute.setColorAt(k, farge.setHSL(0.29 + tone * 0.07, 0.30, 0.30 + tone * 0.10))
      k++
    }
    if (!k) { rute.dispose(); continue }
    rute.count = k
    rute.computeBoundingSphere()
    antall += k
    mesh.add(rute)
  }
  return {
    mesh,
    antall,
    oppdater(camera) {
      mesh.visible = uniforms.uVekst.value > 0.001
      if (!mesh.visible) return
      const grense = Math.min(TRAER_REKKEVIDDE_M,
        synligTilM(hoyde * MAKS_TRE_STR * 1.05, camera.projectionMatrix.elements[5]))
      uniforms.uTreRekk.value = grense
      for (const rute of mesh.children) {
        const { center, radius } = rute.boundingSphere
        rute.visible = camera.position.distanceTo(center) - radius < grense
      }
    },
    dispose() {
      for (const rute of mesh.children) rute.dispose()
      geometry.dispose()
      material.dispose()
    },
  }
}

const areal = (p) => {
  let a = 0
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j].x * p[i].y) - (p[i].x * p[j].y)
  return a / 2
}

const VEGGER = ['#f1ece2', '#efe6d8', '#ead9b0', '#d8b06a', '#a65a45', '#c9ccca'].map((c) => new Color(c))
const TAK = ['#b0644a', '#9c4f3c', '#5a5450', '#6e5a4c'].map((c) => new Color(c))
const VEGG_STOR = new Color('#efe6d8')
const TAK_STOR = new Color('#8c8a86')

/** Flatene klare til bygging: uten lukkepunkt, med areal, de største først over taket. Ren. */
export function velgHus(flater, maks = MAKS_HUS) {
  const ut = []
  for (const flate of flater) {
    let p = flate.map(([x, y]) => new Vector2(x, y))
    if (p.length > 3 && p[0].distanceTo(p[p.length - 1]) < 0.05) p = p.slice(0, -1)
    if (p.length < 3) continue
    if (areal(p) < 0) p.reverse()
    const a = areal(p)
    if (a >= 12) ut.push({ p, a, flate })
  }
  return ut.length > maks ? ut.sort((x, y) => y.a - x.a).slice(0, maks) : ut
}

/**
 * Takets høyde over foten: målt når det finnes, ellers anslått av grunnflaten.
 * Et lite hus under store trær måles som trærne, så det får ikke bli høyere enn
 * det er bredt. Ren.
 */
export function husHoyde({ a, fot, topp }) {
  const maalt = topp - fot
  if (!(maalt >= 2)) return a < 45 ? 4 : a < 400 ? 7.5 : a < 2500 ? 11 : 14
  return a < 400 ? Math.min(maalt, 1.1 * Math.sqrt(a)) : maalt
}

/**
 * Vegger og tak. Småhus får saltak med mønet langs den lange siden, resten flatt.
 * @param {Array<Array<[number,number]>>} flater
 * @param {Map|null} tak  målte tak per flate, fra husHoyder.js
 */
export function husGeometri(flater, dem, coords, tak = null) {
  return byggFlater(velgHus(flater), dem, coords, tak)
}

function byggFlater(hus, dem, coords, tak) {
  const pos = []
  const nor = []
  const col = []
  let fot = 0
  const punkt = (x, y, h, nx, ny, nz, c) => {
    const [wx, wy, wz] = coords.toWorld(x, y, h)
    pos.push(wx, wy, wz)
    // Fire byte per punkt: skjermkort vil ha hvert attributt på en 4-byte-grense.
    // Alfa er ikke gjennomsikt, men høyden over foten: den styrer veksten og skyggen.
    nor.push(nx, ny, nz, 0)
    col.push(c.r, c.g, c.b, husAlfa(h - fot))
  }
  let antall = 0
  let maalte = 0
  const kasse = (p, topp, vegg, takfarge) => {
    p.forEach((s, i) => {
      const r = p[(i + 1) % p.length]
      const l = Math.hypot(r.x - s.x, r.y - s.y) || 1
      const nx = (r.y - s.y) / l
      const nz = -(r.x - s.x) / l
      for (const [t, h] of [[s, fot - 3], [s, topp], [r, fot - 3], [r, fot - 3], [s, topp], [r, topp]]) {
        punkt(t.x, t.y, h, nx, 0, nz, vegg)
      }
    })
    for (const [i, j, k] of ShapeUtils.triangulateShape(p, [])) {
      for (const t of [p[i], p[k], p[j]]) punkt(t.x, t.y, topp, 0, 1, 0, takfarge)
    }
  }
  for (const { p, a, flate } of hus) {
    fot = Infinity
    for (const q of p) {
      const e = sampleElevation(dem, q.x, q.y)
      if (Number.isFinite(e)) fot = Math.min(fot, e)
    }
    if (!Number.isFinite(fot)) continue
    const maalt = tak?.get(flate)
    if (maalt) maalte++
    const topp = fot + husHoyde({ a, fot, topp: maalt?.topp })
    const saltak = p.length === 4 && a < SALTAK_MAKS_M2
    const lott = tilfeldig(Math.round(p[0].x), Math.round(p[0].y))
    const vegg = saltak ? VEGGER[Math.floor(lott * VEGGER.length)] : VEGG_STOR
    const takfarge = saltak ? TAK[Math.floor(((lott * 97) % 1) * TAK.length)] : a < SALTAK_MAKS_M2 ? TAK[0] : TAK_STOR
    antall++
    if (!saltak) {
      kasse(p, topp, vegg, takfarge)
      for (const t of maalt?.tarn ?? []) kasse(velgHus([t.ring])[0].p, t.topp, vegg, takfarge)
      continue
    }

    // q[0]–q[1] og q[2]–q[3] er langsidene, mønet går mellom kortsidene.
    const q = p[0].distanceTo(p[1]) < p[1].distanceTo(p[2]) ? [p[1], p[2], p[3], p[0]] : p
    const halv = q[1].distanceTo(q[2]) / 2
    const reising = Math.min(5, halv * 0.7, (topp - fot) * 0.5)
    const gesims = topp - reising
    for (let i = 0; i < q.length; i++) {
      const s = q[i]
      const r = q[(i + 1) % q.length]
      const l = Math.hypot(r.x - s.x, r.y - s.y) || 1
      const nx = (r.y - s.y) / l
      const nz = -(r.x - s.x) / l
      for (const [t, h] of [[s, fot - 3], [s, gesims], [r, fot - 3], [r, fot - 3], [s, gesims], [r, gesims]]) {
        punkt(t.x, t.y, h, nx, 0, nz, vegg)
      }
      const midt = (u, v) => ({ x: (u.x + v.x) / 2, y: (u.y + v.y) / 2 })
      if (i % 2) {
        const m = midt(s, r)
        for (const [t, h] of [[s, gesims], [m, topp], [r, gesims]]) punkt(t.x, t.y, h, nx, 0, nz, vegg)
      } else {
        const m1 = midt(r, q[(i + 2) % 4])
        const m0 = midt(s, q[(i + 3) % 4])
        const n = Math.hypot(reising, halv) || 1
        for (const [t, h] of [[s, gesims], [m0, topp], [r, gesims], [r, gesims], [m0, topp], [m1, topp]]) {
          punkt(t.x, t.y, h, (nx * reising) / n, halv / n, (nz * reising) / n, takfarge)
        }
      }
    }
  }
  return {
    antall,
    maalte,
    position: new Float32Array(pos),
    normal: Int8Array.from(nor, (v) => Math.round(v * 127)),
    color: Uint8Array.from(col, (v) => Math.round(v * 255)),
  }
}

/** @param {boolean} [opts.voks]  la husene reise seg når de vises første gang */
export async function byggHus({ flater, tak = null, dem, coords, uniforms, voks = false }) {
  const ruter = new Map()
  const rute = (v, maks) => Math.min(HUSRUTER - 1, Math.max(0, Math.floor((v / maks) * HUSRUTER)))
  for (const h of velgHus(flater)) {
    const k = rute(h.p[0].y, coords.heightM) * HUSRUTER + rute(h.p[0].x, coords.widthM)
    if (!ruter.has(k)) ruter.set(k, [])
    ruter.get(k).push(h)
  }
  const material = new MeshBasicMaterial({ vertexColors: true, side: 2 })
  // Kartlyset står i nordvest og blikket mot nord, så veggene man ser, er skyggesiden.
  const uVekst = { value: 0 }
  festLys(material, { ...uniforms, uVekst }, coords, { skygge: 0.95 })
  const mesh = new Group()
  let antall = 0
  let maalte = 0
  for (const hus of ruter.values()) {
    await new Promise((ferdig) => { setTimeout(ferdig, 0) })
    const g = byggFlater(hus, dem, coords, tak)
    if (!g.antall) continue
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(g.position, 3))
    geometry.setAttribute('normal', new BufferAttribute(g.normal, 4, true))
    geometry.setAttribute('color', new BufferAttribute(g.color, 4, true))
    mesh.add(new Mesh(geometry, material))
    antall += g.antall
    maalte += g.maalte
  }
  if (!antall) { material.dispose(); return null }
  return {
    mesh,
    antall,
    maalte,
    oppdater() {
      const vekst = uniforms.uVekst.value
      mesh.visible = vekst > 0.001
      if (!mesh.visible) voks = false
      if (voks === true) voks = performance.now()
      const k = voks ? Math.min(1, (performance.now() - voks) / VOKS_MS) : 1
      uVekst.value = vekst * (1 - (1 - k) ** 3)
    },
    dispose() {
      for (const m of mesh.children) m.geometry.dispose()
      material.dispose()
    },
  }
}

/** Gruppa som bærer begge, så «Skog og hus» er én bryter. */
export function lagKartmodell(scene) {
  const group = new Group()
  scene.add(group)
  const deler = []
  return {
    group,
    leggTil(del) {
      if (!del) return
      deler.push(del)
      group.add(del.mesh)
    },
    fjern(del) {
      if (!del) return
      deler.splice(deler.indexOf(del), 1)
      group.remove(del.mesh)
      del.dispose()
    },
    oppdater(camera) { if (group.visible) for (const d of deler) d.oppdater?.(camera) },
    dispose() { for (const d of deler) d.dispose() },
  }
}

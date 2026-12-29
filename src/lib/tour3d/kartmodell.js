// Trær og hus som egne former oppå terrenget, plassert av vektorkartet.
// Trærne er kartsymboler og ikke enkelttrær: ett tre per rute i et gitter som
// blir grovere med arket, så antallet er det samme på 2 km som på 24.

import {
  BufferAttribute, BufferGeometry, Color, ConeGeometry, Group,
  InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, ShapeUtils, Vector2,
} from 'three'
import { sampleElevation } from '../demSampling.js'

export const MAKS_TRAER = 16000
const MAKS_TRE_STR = 1.3
const SKOGRUTER = 10
// Under så mange piksler er et tre støy over kotene, og shaderen krymper det til
// ingenting. Skogruter som er lenger unna enn det, tegnes ikke.
const TRE_MIN_PX = 4.5
const HALV_SKJERM_PX = 400
const MAKS_HUS = 9000
// Trærne dekker stier og koter, så de kommer først når man er helt tett på.
const TRAER_FULLT_M = 450
const TRAER_BORTE_M = 900
const TRAER_REKKEVIDDE_M = 2200

/** Hvor mye av skogen som vises, 0–1: tett på, eller når en nål er valgt. Ren. */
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

function festLys(material, uniforms, coords, { krymp = 0 } = {}) {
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
            fot = vec4(position, 1.0);
          #endif
          vec2 rute = (fot.xz / uArk + 0.5) * uRuteSkala + uRuteForskyv;
          float s = mix(texture2D(uSlagskygge, rute).r, 0.75, uSkydekke);
          vec3 n = normalize(nv);
          vLys = uOmgivelse * (0.62 + 0.38 * n.y) + uSolFarge * max(dot(n, uSol) * 0.85 + 0.15, 0.0) * s;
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

/** Vegger og tak av bygningsflatene. @param {Array<Array<[number,number]>>} flater */
export function husGeometri(flater, dem, coords) {
  const pos = []
  const nor = []
  const col = []
  const VEGG = new Color('#efe6d8')
  const TAK = new Color('#b0644a')
  const TAK_STOR = new Color('#8c8a86')
  const punkt = (x, y, h, nx, ny, nz, c) => {
    const [wx, wy, wz] = coords.toWorld(x, y, h)
    pos.push(wx, wy, wz)
    nor.push(nx, ny, nz)
    col.push(c.r, c.g, c.b)
  }
  let antall = 0
  for (const flate of flater) {
    if (antall >= MAKS_HUS) break
    let p = flate.map(([x, y]) => new Vector2(x, y))
    if (p.length > 3 && p[0].distanceTo(p[p.length - 1]) < 0.05) p = p.slice(0, -1)
    if (p.length < 3) continue
    if (areal(p) < 0) p.reverse()
    const a = areal(p)
    if (a < 12) continue
    let fot = Infinity
    for (const q of p) {
      const e = sampleElevation(dem, q.x, q.y)
      if (Number.isFinite(e)) fot = Math.min(fot, e)
    }
    if (!Number.isFinite(fot)) continue
    const topp = fot + (a < 45 ? 4 : a < 400 ? 7.5 : a < 2500 ? 11 : 14)
    const tak = a < 600 ? TAK : TAK_STOR
    for (let i = 0; i < p.length; i++) {
      const q = p[i]
      const r = p[(i + 1) % p.length]
      const l = Math.hypot(r.x - q.x, r.y - q.y) || 1
      const nx = (r.y - q.y) / l
      const nz = -(r.x - q.x) / l
      for (const [t, h] of [[q, fot - 3], [q, topp], [r, fot - 3], [r, fot - 3], [q, topp], [r, topp]]) {
        punkt(t.x, t.y, h, nx, 0, nz, VEGG)
      }
    }
    for (const [i, j, k] of ShapeUtils.triangulateShape(p, [])) {
      for (const t of [p[i], p[k], p[j]]) punkt(t.x, t.y, topp, 0, 1, 0, tak)
    }
    antall++
  }
  return {
    antall,
    position: new Float32Array(pos),
    normal: new Float32Array(nor),
    color: new Float32Array(col),
  }
}

export function byggHus({ flater, dem, coords, uniforms }) {
  const g = husGeometri(flater, dem, coords)
  if (!g.antall) return null
  const geometry = new BufferGeometry()
  for (const navn of ['position', 'normal', 'color']) {
    geometry.setAttribute(navn, new BufferAttribute(g[navn], 3))
  }
  const material = new MeshBasicMaterial({ vertexColors: true, side: 2 })
  festLys(material, uniforms, coords)
  const mesh = new Mesh(geometry, material)
  return { mesh, antall: g.antall, dispose() { geometry.dispose(); material.dispose() } }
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
    oppdater(camera) { if (group.visible) for (const d of deler) d.oppdater?.(camera) },
    dispose() { for (const d of deler) d.dispose() },
  }
}

// Skyggene hus og trær kaster på bakken. Hvert punkt dyttes langs solstrålen ned
// på flat mark og tegnes rett ovenfra i en tekstur over hele arket, som terrengets
// shader leser: R = hus, G = trær. De ligger i hver sin kanal fordi
// trærnes skygger også tones ut med avstanden.

import {
  Camera, CustomBlending, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Mesh,
  OneFactor, RawShaderMaterial, RGFormat, Scene, Vector2, WebGLRenderTarget,
} from 'three'

// Husenes høyde over foten ligger i én byte i fargens alfa. Den er lagret som
// kvadratrot, så småhus får trinn på et par desimeter og høyhusene likevel plass.
const HUSHOYDE_MAKS = 150
export const husAlfa = (hoydeM) => Math.sqrt(Math.min(1, Math.max(0, hoydeM) / HUSHOYDE_MAKS))
export const HUSHOYDE_GLSL = `(color.a * color.a * ${HUSHOYDE_MAKS}.0)`
const GROV_PX = 1024
const MAKS_PX = 3072
const SKARP_ETTER_MS = 220
// Tiden alene holder ikke: tar hvert bilde lenger enn den, tegnes de skarpe midt i draget.
const SKARP_ETTER_BILDER = 3
// Lavere sol enn dette gir ikke lengre skygger, ellers dekker de hele nabolaget.
const MIN_TAN = Math.tan((8 * Math.PI) / 180)

/** Hvor langt skyggen flytter seg [øst, sør] per meter høyde, eller null uten sol. Ren. */
export function skyggeForskyv([x, y, z]) {
  const flat = Math.hypot(x, z)
  if (y <= 0) return null
  if (flat < 1e-6) return [0, 0]
  const lengde = 1 / Math.max(y / flat, MIN_TAN)
  return [(-x / flat) * lengde, (-z / flat) * lengde]
}

/** Teksturens [bredde, høyde]: rundt en meter per piksel, så langt telefonen rekker. Ren. */
export function skyggePx({ widthM, heightM, maksTekstur = MAKS_PX }) {
  const perM = Math.min(1, Math.min(maksTekstur, MAKS_PX) / Math.max(widthM, heightM))
  return [Math.max(1, Math.round(widthM * perM)), Math.max(1, Math.round(heightM * perM))]
}

function materiale(tre, uForskyv, uArk) {
  return new RawShaderMaterial({
    uniforms: { uForskyv, uArk },
    vertexShader: `
      precision highp float;
      attribute vec3 position;
      ${tre ? 'attribute mat4 instanceMatrix;' : 'attribute vec4 color;'}
      uniform vec2 uForskyv, uArk;
      void main() {
        ${tre
    ? `vec4 fot = instanceMatrix * vec4(position.x, 0.0, position.z, 1.0);
        float h = position.y * instanceMatrix[1].y;`
    : `vec4 fot = vec4(position, 1.0);
        float h = ${HUSHOYDE_GLSL};`}
        gl_Position = vec4((fot.xz + uForskyv * max(h, 0.0)) / uArk * 2.0, 0.0, 1.0);
      }`,
    fragmentShader: `
      precision mediump float;
      void main() { gl_FragColor = vec4(${tre ? '0.0, 1.0' : '1.0, 0.0'}, 0.0, 1.0); }`,
    side: 2,
    depthTest: false,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneFactor,
  })
}

export function lagModellSkygge({ renderer, coords, uniforms }) {
  const scene = new Scene()
  const kamera = new Camera()
  const uForskyv = { value: new Vector2() }
  const uArk = { value: new Vector2(coords.widthM, coords.heightM) }
  const husMat = materiale(false, uForskyv, uArk)
  const treMat = materiale(true, uForskyv, uArk)
  const skarpPx = skyggePx({
    widthM: coords.widthM, heightM: coords.heightM,
    maksTekstur: renderer.capabilities.maxTextureSize,
  })
  const grovt = Math.min(1, GROV_PX / Math.max(...skarpPx))
  const maal = {}
  let solEndret = 0
  let bilder = SKARP_ETTER_BILDER
  let tegnet = null

  function flate(navn) {
    if (maal[navn]) return maal[navn]
    const [b, h] = navn === 'skarp' ? skarpPx : skarpPx.map((v) => Math.max(1, Math.round(v * grovt)))
    const t = new WebGLRenderTarget(b, h, {
      format: RGFormat, depthBuffer: false, generateMipmaps: true,
      minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter,
    })
    return (maal[navn] = t)
  }

  function tegn(navn) {
    const t = flate(navn)
    const foer = renderer.getRenderTarget()
    renderer.setRenderTarget(t)
    renderer.render(scene, kamera)
    renderer.setRenderTarget(foer)
    uniforms.uModellSkygge.value = t.texture
    tegnet = navn
  }

  return {
    /** 'grov' mens sola flyttes, 'skarp' når den står, null uten skygger. */
    get tegnet() { return tegnet },
    leggTil(del) {
      for (const m of del?.mesh.children ?? []) {
        let kopi
        if (m.isInstancedMesh) {
          kopi = new InstancedMesh(m.geometry, treMat, 0)
          kopi.instanceMatrix = m.instanceMatrix
          kopi.count = m.count
        } else {
          kopi = new Mesh(m.geometry, husMat)
        }
        kopi.frustumCulled = false
        scene.add(kopi)
      }
      solEndret = 0
      bilder = SKARP_ETTER_BILDER
      tegnet = null
    },
    fjern(del) {
      const borte = new Set(del?.mesh.children.map((m) => m.geometry))
      scene.remove(...scene.children.filter((m) => borte.has(m.geometry)))
      tegnet = null
    },
    solFlyttet() {
      solEndret = performance.now()
      bilder = 0
      tegnet = null
    },
    /** Kalles per bilde, før hovedscenen. Tegner bare når sola har flyttet seg. */
    oppdater() {
      if (tegnet === 'skarp' || (!scene.children.length && !maal.skarp)) return
      const forskyv = skyggeForskyv(uniforms.uSol.value.toArray())
      if (!forskyv) return
      const iRo = ++bilder > SKARP_ETTER_BILDER && performance.now() - solEndret > SKARP_ETTER_MS
      if (!iRo && tegnet === 'grov') return
      uForskyv.value.set(...forskyv)
      tegn(iRo ? 'skarp' : 'grov')
    },
    dispose() {
      for (const t of Object.values(maal)) t.dispose()
      husMat.dispose()
      treMat.dispose()
    },
  }
}

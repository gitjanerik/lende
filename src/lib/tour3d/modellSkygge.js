// Skyggene hus og trær kaster på bakken. Hvert punkt dyttes langs solstrålen ned
// på flat mark og tegnes rett ovenfra i en tekstur over hele arket, som terrengets
// shader leser: R = hus, G = trær. De ligger i hver sin kanal fordi trærne
// kommer og går med zoomen, uten at teksturen tegnes på nytt.

import {
  Camera, CustomBlending, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Mesh,
  OneFactor, RawShaderMaterial, RGFormat, Scene, Vector2, WebGLRenderTarget,
} from 'three'

/** Meter over foten per enhet i `normal.w` på husene (Int8, normalisert). */
export const HUSHOYDE_SKALA = 20
const GROV_PX = 1024
const SKARP_ETTER_MS = 220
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
export function skyggePx({ widthM, heightM, maksTekstur = 4096, minneGb = 4 }) {
  const tak = Math.min(maksTekstur, minneGb > 4 ? 4096 : 3072)
  const perM = Math.min(1, tak / Math.max(widthM, heightM))
  return [Math.max(1, Math.round(widthM * perM)), Math.max(1, Math.round(heightM * perM))]
}

function materiale(tre, uForskyv, uArk) {
  return new RawShaderMaterial({
    uniforms: { uForskyv, uArk },
    vertexShader: `
      precision highp float;
      attribute vec3 position;
      ${tre ? 'attribute mat4 instanceMatrix;' : 'attribute vec4 normal;'}
      uniform vec2 uForskyv, uArk;
      void main() {
        ${tre
    ? `vec4 fot = instanceMatrix * vec4(position.x, 0.0, position.z, 1.0);
        float h = position.y * instanceMatrix[1].y;`
    : `vec4 fot = vec4(position, 1.0);
        float h = normal.w * ${HUSHOYDE_SKALA}.0;`}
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
    minneGb: navigator.deviceMemory ?? 4,
  })
  const grovt = Math.min(1, GROV_PX / Math.max(...skarpPx))
  const maal = {}
  let solEndret = 0
  let tegnet = null

  function flate(navn) {
    if (maal[navn]) return maal[navn]
    const [b, h] = navn === 'skarp' ? skarpPx : skarpPx.map((v) => Math.max(1, Math.round(v * grovt)))
    const t = new WebGLRenderTarget(b, h, {
      format: RGFormat, depthBuffer: false, generateMipmaps: true,
      minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter,
    })
    t.texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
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
      tegnet = null
    },
    solFlyttet() {
      solEndret = scene.children.length ? performance.now() : 0
      tegnet = null
    },
    /** Kalles per bilde, før hovedscenen. Tegner bare når sola har flyttet seg. */
    oppdater() {
      if (!scene.children.length || tegnet === 'skarp') return
      const forskyv = skyggeForskyv(uniforms.uSol.value.toArray())
      if (!forskyv) return
      const iRo = performance.now() - solEndret > SKARP_ETTER_MS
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

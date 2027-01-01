// Landemerkene i 3D. Formene kommer fra landemerker/modeller.js i byggets egne
// akser og moh, og flyttes til scenen her.

import { BufferGeometry, BufferAttribute, Group, Mesh, MeshBasicMaterial } from 'three'
import { sampleElevation } from '../demSampling.js'
import { byggModell } from '../landemerker/modeller.js'
import { festLys } from './kartmodell.js'
import { husAlfa } from './modellSkygge.js'

/** Vinduer og rekkverk er mindre enn en piksel lenger unna enn dette. */
export const DETALJ_M = 1500

/** [u, v, moh] og normaler → scenens koordinater. Ren. */
export function tilScene(del, l, { minE, minN, heightM }, coords, bunn) {
  const c = Math.cos((l.vinkel * Math.PI) / 180), s = Math.sin((l.vinkel * Math.PI) / 180)
  const n = del.pos.length
  const ut = { pos: new Float32Array(n), nor: new Int8Array((n / 3) * 4), col: new Uint8Array((n / 3) * 4) }
  const o = coords.toWorld(0, 0, 0), dx = coords.toWorld(1, 0, 0), dy = coords.toWorld(0, 1, 0)
  const ox = dx.map((v, i) => v - o[i]), oy = dy.map((v, i) => v - o[i])
  for (let i = 0, j = 0; i < n; i += 3, j += 4) {
    const [u, v, h] = [del.pos[i], del.pos[i + 1], Math.max(bunn, del.pos[i + 2])]
    const e = l.midt[0] + u * c - v * s, no = l.midt[1] + u * s + v * c
    ut.pos.set(coords.toWorld(e - minE, heightM - (no - minN), h), i)
    const [nu, nv, nh] = [del.nor[i], del.nor[i + 1], del.nor[i + 2]]
    const ne = nu * c - nv * s, nn = nu * s + nv * c
    ut.nor.set([ne * ox[0] - nn * oy[0], nh, ne * ox[2] - nn * oy[2]].map((q) => Math.round(q * 127)), j)
    ut.col.set([del.col[i], del.col[i + 1], del.col[i + 2], husAlfa(h - bunn)].map((q) => Math.round(q * 255)), j)
  }
  return ut
}

/** @returns {Promise<object[]>} formene, og detaljene, som ikke kaster skygge */
export async function byggLandemerker({ landemerker, dem, meta, coords, uniforms }) {
  const ark = { minE: meta.minE, minN: meta.minN, heightM: coords.heightM }
  const material = new MeshBasicMaterial({ vertexColors: true, side: 2 })
  festLys(material, { ...uniforms, uVekst: { value: 1 } }, coords, { skygge: 0.95 })
  const form = new Group(), detaljer = new Group()
  const geometri = (g) => {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(g.pos, 3))
    geometry.setAttribute('normal', new BufferAttribute(g.nor, 4, true))
    geometry.setAttribute('color', new BufferAttribute(g.col, 4, true))
    return new Mesh(geometry, material)
  }
  for (const l of landemerker) {
    await new Promise((ferdig) => { setTimeout(ferdig, 0) })
    // Terrengmodellen er grov, så foten følger det laveste punktet rundt huset.
    const bunn = Math.min(l.bakke, ...l.omriss.flat().map(([x, y]) => sampleElevation(dem, x, y)).filter(Number.isFinite)) - 1
    const m = byggModell(l.id)
    form.add(geometri(tilScene(m.form, l, ark, coords, bunn)))
    const d = geometri(tilScene(m.detalj, l, ark, coords, bunn))
    const [x, y, z] = coords.toWorld(l.x, l.y, l.bakke)
    d.userData.vis = (k) => Math.hypot(k.position.x - x, k.position.y - y, k.position.z - z) < DETALJ_M
    detaljer.add(d)
  }
  const kast = (g) => { for (const m of g.children) m.geometry.dispose() }
  return [
    { mesh: form, skygge: true, antall: form.children.length, dispose() { kast(form); material.dispose() } },
    {
      mesh: detaljer,
      oppdater(camera) { for (const d of detaljer.children) d.visible = d.userData.vis(camera) },
      dispose: () => kast(detaljer),
    },
  ]
}

// Terrengmesh: geometri fra terrainGrid + drapert karttekstur. Ulit
// materiale — belysningen er baket hillshade i teksturen, og ISOM-fargene
// skal matche 2D-kartet eksakt (ingen tone-mapping-overraskelser).

import { BufferGeometry, BufferAttribute, Mesh, MeshBasicMaterial, DoubleSide } from 'three'
import { buildTerrainGrid, decimateForTerrain } from './terrainGrid.js'

export function buildTerrainMesh(dem, coords, texture, { skirtDropM = 40, blokk = false } = {}) {
  const decimated = decimateForTerrain(dem)
  const grid = buildTerrainGrid(decimated, coords, { skirtDropM })
  const rutenett = decimated.cols * decimated.rows
  const verteksAntall = grid.positions.length / 3
  // Som blokk går skjørtet ned til én felles bunn, og arket får en snittflate.
  const kant = new Float32Array(verteksAntall)
  const dybdeM = Math.max(90, Math.max(coords.widthM, coords.heightM) * 0.022)
  const bunnY = (grid.minElev - dybdeM) * coords.exaggeration
  for (let i = rutenett; i < verteksAntall; i++) {
    kant[i] = 1
    if (blokk) grid.positions[i * 3 + 1] = bunnY
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('aKant', new BufferAttribute(kant, 1))
  geometry.setAttribute('position', new BufferAttribute(grid.positions, 3))
  geometry.setAttribute('uv', new BufferAttribute(grid.uvs, 2))
  geometry.setIndex(new BufferAttribute(grid.indices, 1))
  geometry.computeBoundingSphere()
  const material = new MeshBasicMaterial({ map: texture, side: DoubleSide })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  return { mesh, geometry, material, minElev: grid.minElev, maxElev: grid.maxElev, bunnY, dem: decimated }
}

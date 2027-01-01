// Offentlig inngang til 3D-motoren. Hele tour3d-mappa (inkl. three) lever i
// én lazy chunk — importer aldri herfra statisk utenfor mappa.

export { create3dScene } from './scene3d.js'
export { bruNaaler, hentBruer } from '../nvdbBruer.js'
export { samleBruer } from '../stibruer.js'
export { collectMapFeatures, findParkingSpots, findPauseSpots, loadNveFeatures } from './tourData.js'
export {
  collectAllFeatures, loadHeritageForMap, clusterFeaturesByMeters, PIN_GROUPS, countByGroup,
} from './exploreData.js'

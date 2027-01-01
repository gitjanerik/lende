const STIER = new Set(['path', 'footway', 'cycleway', 'bridleway', 'steps', 'pedestrian'])
const OSM_FORM = {
  suspension: 'heng', 'simple-suspension': 'heng', arch: 'bue', truss: 'fagverk', 'cable-stayed': 'skraastag', floating: 'flyte',
}

/** Det 3D trenger å vite om en bro på kartet, som attributter på det første rekkverket. Ren. */
export function broMerke(t, esc) {
  const traktor = t.highway === 'track'
  if (!traktor && !STIER.has(t.highway)) return ' data-bro="annet"'
  const form = OSM_FORM[t['bridge:structure']]
  const navn = t['bridge:name']
  return ` data-bro="${traktor ? 'traktorvei' : 'sti'}"${form ? ` data-bro-form="${form}"` : ''}${navn ? ` data-bro-navn="${esc(navn)}"` : ''}`
}

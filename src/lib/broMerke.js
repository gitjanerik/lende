const STIER = new Set(['path', 'footway', 'cycleway', 'bridleway', 'steps', 'pedestrian'])
const BANER = { rail: 'jernbane', narrow_gauge: 'jernbane', subway: 'tbane', light_rail: 'tbane', tram: 'trikk' }
const BANENAVN = /(bane|banen|banene|linjen|linja)$/i
const OSM_FORM = {
  suspension: 'heng', 'simple-suspension': 'heng', arch: 'bue', truss: 'fagverk', 'cable-stayed': 'skraastag', floating: 'flyte',
}

function slag(t) {
  if (t.highway === 'track') return 'traktorvei'
  if (STIER.has(t.highway)) return 'sti'
  return (!t.highway && BANER[t.railway]) || 'vei'
}

/**
 * Det 3D trenger å vite om en bro på kartet, som attributter på det første rekkverket.
 * Kart fra før banene kom med, skriver `annet` der det nå står `vei` eller en bane. Ren.
 */
export function broMerke(t, esc) {
  const s = slag(t)
  if (s === 'vei') return ' data-bro="vei"'
  const attr = { '': s, '-form': OSM_FORM[t['bridge:structure']], '-navn': t['bridge:name'] }
  if (s === 'jernbane' && BANENAVN.test(t.name ?? '')) attr['-bane'] = t.name
  return Object.entries(attr).filter(([, v]) => v).map(([k, v]) => ` data-bro${k}="${esc(v)}"`).join('')
}

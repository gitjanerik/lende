// Henter, pakker ut, parser og slår sammen OSM-flisene utenfor hovedtråden.
// Svaret sendes som JSON-TEKST: flisene dekker mer enn kartet (Oslo 8 km:
// 71 MB JSON inn, 31 MB ut), og én JSON.parse av det sammenslåtte er raskere på
// mottakersida enn en struktur-klone av det samme.
import { hentOsmFraFliser, hentOsmManifest } from './osmFlisFetcher.js'

const avbrytere = new Map()

self.onmessage = async (e) => {
  const { id, type, bbox, base } = e.data ?? {}
  if (type === 'avbryt') { avbrytere.get(id)?.abort(); return }
  const stopp = new AbortController()
  avbrytere.set(id, stopp)
  try {
    if (type === 'manifest') {
      await hentOsmManifest({ signal: stopp.signal, base })
      self.postMessage({ id, ok: true })
    } else {
      const svar = await hentOsmFraFliser(bbox, { signal: stopp.signal, base })
      self.postMessage(type === 'varm' ? { id, ok: true } : { id, ok: true, json: JSON.stringify(svar) })
    }
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err?.message ?? err), avbrutt: stopp.signal.aborted })
  } finally {
    avbrytere.delete(id)
  }
}

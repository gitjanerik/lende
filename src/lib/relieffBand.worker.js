import { buildReliefBands } from './reliefBands.js'

self.onmessage = (e) => {
  const { id, shade, opts } = e.data ?? {}
  try {
    self.postMessage({ ok: true, id, bands: buildReliefBands(shade, opts) })
  } catch (err) {
    self.postMessage({ ok: false, id, error: err?.message ?? String(err) })
  }
}

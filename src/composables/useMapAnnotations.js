// Stedsmerker på et kart — brukeren plasserer røde dråpe-pinner over det
// auto-genererte arket. De lagres i IndexedDB sammen med kartet.
//
//   { id, type: 'point', isomCode, x, y, label?, opprettet }
//
// Dataformat lagres som array på kartet sin entry.annotations.
//
// DE FIRE ISOM-SYMBOLENE (knaus, stein, brønn, bro) ER FJERNET (v9.0.1), og
// lista har bare stedsmerket igjen. Den er fortsatt en liste fordi lagrings-
// formatet bærer `isomCode`: et kart med eldre annoteringer leses uten dem
// (`load` filtrerer), og de skrives bort ved neste lagring.

import { ref } from 'vue'
import { loadMap, saveMap } from '../lib/mapStorage.js'

// Code 999 ligger utenfor ISOM-rommet — stedsmerket er ikke et ISOM-symbol.
export const ANNOTATION_SYMBOLS = [
  { code: '999', symbolKey: 'stedsmerke', label: 'Stedsmerke' },
]

const erKjent = (a) => ANNOTATION_SYMBOLS.some((s) => s.code === a?.isomCode)

export function useMapAnnotations(mapId) {
  const annotations = ref([])
  const isAnnotateMode = ref(false)
  const selectedSymbol = ref(null)        // 'stedsmerke' | null
  const isDirty = ref(false)

  // preloaded: allerede-lest IndexedDB-entry fra kallerens loadMap — sparer en
  // full deserialisering av multi-MB SVG-strengen når kartet nettopp er lest.
  async function load(preloaded) {
    if (!mapId || mapId.startsWith('vardasen')) {
      annotations.value = []
      return
    }
    const entry = preloaded ?? await loadMap(mapId)
    annotations.value = (entry?.annotations ?? []).filter(erKjent)
    isDirty.value = false
  }

  async function persist() {
    if (!mapId || mapId.startsWith('vardasen')) return
    const entry = await loadMap(mapId)
    if (!entry) return
    // Unwrap Vue reactive proxy før IndexedDB serialiserer. structuredClone
    // håndterer Proxy i moderne nettlesere, men eldre Safari/iOS-versjoner
    // har throwet «DataCloneError» på reactive arrays. JSON-round-trip gir
    // garantert plain JS-objekter og er trivielt billig på en håndfull
    // punkt-annoteringer.
    entry.annotations = JSON.parse(JSON.stringify(annotations.value))
    await saveMap(entry)
    isDirty.value = false
  }

  function addPoint(isomCode, x, y, label = '') {
    annotations.value = [...annotations.value, {
      id: 'a' + Math.random().toString(36).slice(2, 10),
      type: 'point', isomCode, x, y, label,
      opprettet: Date.now(),
    }]
    isDirty.value = true
  }

  function remove(id) {
    annotations.value = annotations.value.filter(a => a.id !== id)
    isDirty.value = true
  }

  function giNavn(id, label) {
    annotations.value = annotations.value.map((a) => (a.id === id ? { ...a, label: label ?? '' } : a))
    isDirty.value = true
  }

  // Angre etter sletting: tilbake på samme plass, så nummereringen står.
  function gjenopprett(a, indeks) {
    if (!a || annotations.value.some((x) => x.id === a.id)) return
    const liste = [...annotations.value]
    liste.splice(Math.min(Math.max(indeks ?? liste.length, 0), liste.length), 0, a)
    annotations.value = liste
    isDirty.value = true
  }

  function clearAll() {
    annotations.value = []
    isDirty.value = true
  }

  return {
    annotations, isAnnotateMode, selectedSymbol, isDirty,
    load, persist, addPoint, remove, giNavn, gjenopprett, clearAll,
  }
}

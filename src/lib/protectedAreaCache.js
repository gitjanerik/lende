// Klient-side cache for verneområde-oppslag (Naturbase / GBIF / Wikipedia).
//
// ChatGPT-spec'en foreslo Redis; i en statisk PWA er IndexedDB + en
// in-memory session-map den naturlige analogen. Eksterne API-er kalles kun ved
// cache-miss; gjentatte oppslag på samme område er momentane.
//
// TTL etter spec: verne-metadata 30 dager, arter 24 t, Wikipedia 7 dager.

const DB_NAME = 'lende-cache'
const STORE = 'entries'
const DB_VERSION = 1

export const TTL = {
  vern: 30 * 24 * 60 * 60 * 1000,
  naturtype: 30 * 24 * 60 * 60 * 1000,
  species: 24 * 60 * 60 * 1000,
  wiki: 7 * 24 * 60 * 60 * 1000,
  kulturminne: 30 * 24 * 60 * 60 * 1000,
  // Overflatemodellen skannes om med års mellomrom.
  husHoyder: 365 * 24 * 60 * 60 * 1000,
  bruer: 30 * 24 * 60 * 60 * 1000,
  // NVE-stasjoner: selve stasjonslista endrer seg sjelden (7 d), men en
  // vannføringsmåling er ferskvare (24 t). Lista lå fram til v5.20.0 bare i et
  // modul-lokalt minne — den overlevde ikke en reload, og kunne derfor ikke
  // pakkes med i en offline-fil.
  hydro: 7 * 24 * 60 * 60 * 1000,
  // MÅLINGEN ER FERSKVARE, OG 24 t VAR EN DAG FOR MYE (v7.8.14). HydAPI leverer
  // timesoppløsning, så en verdi hentet kl. 23 sto som «siste måling» helt til
  // kl. 23 dagen etter — eieren så 13.09 23:00 i skuffen mens sildre.nve.no
  // hadde 14.09 18:00. Én time er kildens egen takt: ingen oppdatering går tapt,
  // og en stasjon man trykker på to ganger i samme økt koster fortsatt ett kall.
  //
  // OFFLINE-BRUKEN ER IKKE OFRET: `cacheGetStale` leser raden UANSETT alder, og
  // vannstasjon-skuffen faller tilbake på den når nettet ikke svarer. Målingen
  // vises alltid med sitt eget måletidspunkt, så en gammel verdi er lesbar som
  // gammel — i motsetning til værvarselet, som derfor fortsatt ikke pakkes.
  hydroMaaling: 60 * 60 * 1000,
  // Værvarsel er appens klart ferskeste data: MET oppdaterer Locationforecast
  // hver time. 30 min er også debouncingen — to trykk i samme område innen
  // halvtimen koster MET ingenting.
  vaer: 30 * 60 * 1000,
}

// Session-minne foran IndexedDB — unngår en async DB-tur når punktet allerede
// er sett denne økten.
const mem = new Map()

let dbPromise = null
function open() {
  if (dbPromise) return dbPromise
  if (typeof indexedDB === 'undefined') {
    dbPromise = Promise.resolve(null)
    return dbPromise
  }
  dbPromise = new Promise((resolve) => {
    let req
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION)
    } catch {
      resolve(null)
      return
    }
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'key' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => resolve(null) // cache er valgfri — degrader stille
  })
  return dbPromise
}

function asPromise(req) {
  return new Promise((resolve) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => resolve(undefined)
  })
}

/**
 * Hent en cachet verdi, eller null hvis fraværende/utløpt.
 * @param {string} key
 * @returns {Promise<any | null>}
 */
export async function cacheGet(key) {
  const now = Date.now()
  const hit = mem.get(key)
  // EN UTLØPT RAD BLIR LIGGENDE I MINNET, den slettes ikke (v7.8.14). Den ble
  // det fram til `cacheGetStale` kom: uten IndexedDB — privat modus, en
  // nettleser som nekter oss lagring, eller en enhetstest — var minnet den
  // ENESTE kopien, og en `mem.delete` her gjorde siste utvei tom nøyaktig når
  // den trengtes. Raden koster ingenting ekstra: `cacheSet` overskriver den ved
  // neste vellykkede henting, og gaten står på `expires`, ikke på tilstedeværelse.
  if (hit && hit.expires > now) return hit.data
  const db = await open()
  if (!db) return null
  try {
    const store = db.transaction(STORE, 'readonly').objectStore(STORE)
    const row = await asPromise(store.get(key))
    if (row && row.expires > now) {
      mem.set(key, row)
      return row.data
    }
  } catch {
    /* degrader stille */
  }
  return null
}

/**
 * Lagre en verdi med TTL. `data === null/undefined` lagres ikke (vi cacher ikke
 * «ingen treff» — neste oppslag skal kunne prøve på nytt).
 * @param {string} key
 * @param {any} data
 * @param {number} ttlMs
 */
export async function cacheSet(key, data, ttlMs) {
  if (data == null) return
  const row = { key, data, expires: Date.now() + ttlMs }
  mem.set(key, row)
  const db = await open()
  if (!db) return
  try {
    const store = db.transaction(STORE, 'readwrite').objectStore(STORE)
    store.put(row)
  } catch {
    /* degrader stille */
  }
}

/**
 * Les en rad UTEN å bry deg om TTL-en. Til kilder der en gammel verdi fortsatt
 * er nyttig når nettet ikke svarer — vannstasjons-målingen vises med sitt eget
 * måletidspunkt, så brukeren kan lese alderen selv. Brukes ALDRI som førstevalg:
 * kalleren skal prøve `cacheGet` og nettet først, og falle hit bare når begge
 * kom tomhendt tilbake.
 * @param {string} key
 * @returns {Promise<any|null>}
 */
export async function cacheGetStale(key) {
  const hit = mem.get(key)
  if (hit) return hit.data
  const db = await open()
  if (!db) return null
  try {
    const store = db.transaction(STORE, 'readonly').objectStore(STORE)
    const row = await asPromise(store.get(key))
    if (row) return row.data
  } catch {
    /* degrader stille */
  }
  return null
}

/** Nøkkel for verne-oppslag på et grid (~100 m) så nære klikk treffer samme. */
export function pointKey(lat, lon) {
  return `vern:pt:${lat.toFixed(3)},${lon.toFixed(3)}`
}

/** Nøkkel for naturtype-oppslag på samme ~100 m-grid. */
export function naturtypePointKey(lat, lon) {
  return `naturtype:pt:${lat.toFixed(3)},${lon.toFixed(3)}`
}

/** Nøkkel for nærmeste sted (geosearch + navne-søk) på ~100 m-grid. */
export function placePointKey(lat, lon) {
  return `wikiplace6:pt:${lat.toFixed(3)},${lon.toFixed(3)}`
}

/** Nøkkel for værvarsel på ~100 m-grid.
 *
 *  MET krever maks 4 desimaler i lat/lon og sier rett ut hvorfor: varselmodellen
 *  har ~1 km oppløsning, og overpresise koordinater ødelegger cachingen deres.
 *  Vi går enda grovere (3 desimaler, som de andre punkt-nøklene her) — det er
 *  fortsatt godt innenfor METs krav, og det gjør at nære trykk treffer samme rad.
 *
 *  Navnerommet har versjon fra dag én. Lærdommen fra `fredet:` → `fredet:enk:`
 *  under: en TTL som overlever et schema-bytte leverer gammel form som sannhet.
 */
export function vaerPointKey(lat, lon) {
  return `vaer1:pt:${lat.toFixed(3)},${lon.toFixed(3)}`
}

/** Nøkkel for kulturminne-bbox-henting (kvantisert til ~3 desimaler ≈ 100 m). */
export function kulturminneBboxKey(bbox) {
  const q = (v) => Number(v).toFixed(3)
  return `kulturminne:bbox:${q(bbox.south)},${q(bbox.west)},${q(bbox.north)},${q(bbox.east)}`
}

/** Nøkkel for kulturminne-detalj pr UUID (til detalj-skuffens lazy-henting). */
export function kulturminneIdKey(id) {
  return `kulturminne:id:${id}`
}

/** Nøkkel for fredede kulturminner pr kvantisert bbox.
 *  `enk`-navnerommet (v12.1.50): datagrunnlaget ble byttet fra lokalitet- til
 *  ENKELTMINNE-nivå (v12.1.48). Uten et nytt navnerom serverte cachen (30 d TTL)
 *  gammel lokalitet-data etter oppgraderingen → samme navn/tekst på alle
 *  markører (f.eks. «Oscarsborg festning» overalt). Bump navnerommet ved
 *  framtidige schema-endringer. */
export function fredetKulturminneBboxKey(bbox) {
  const q = (v) => Number(v).toFixed(3)
  return `fredet:enk:bbox:${q(bbox.south)},${q(bbox.west)},${q(bbox.north)},${q(bbox.east)}`
}

/** Nøkkel for verneområdene (alle verneformer) i en kvantisert bbox. */
export function vernBboxKey(bbox) {
  const q = (v) => Number(v).toFixed(3)
  return `vern:bbox:${q(bbox.south)},${q(bbox.west)},${q(bbox.north)},${q(bbox.east)}`
}

/** Nøkkel for NVE-stasjonslista pr kvantisert bbox (~100 m, som kulturminnene). */
export function hydroBboxKey(bbox) {
  const q = (v) => Number(v).toFixed(3)
  return `hydro:bbox:${q(bbox.south)},${q(bbox.west)},${q(bbox.north)},${q(bbox.east)}`
}

/** Nøkkel for siste måling ved én stasjon (vannføring/-stand/-temperatur). */
export function hydroLatestKey(stationId) {
  return `hydro:latest:${stationId}`
}

/**
 * TTL-en en nøkkel skal ha, utledet av prefikset. Brukes av offline-importen
 * (offlinePakke.skrivOfflineData): en fil kan ha ligget en måned i en chat, så
 * radenes egen `expires` ville vært utløpt i det samme den ble importert. Vi
 * setter derfor klokka på nytt ved import i stedet for å arve avsenderens.
 */
export function ttlForKey(key) {
  // Vær FØRST og for seg: uten denne grenen faller `vaer1:` gjennom til
  // TTL.kulturminne (30 DAGER). En 30 dager gammel værmelding er ikke en
  // degradering, den er en løgn — og den ville sett helt fersk ut.
  if (key.startsWith('vaer1:')) return TTL.vaer
  if (key.startsWith('hydro:latest:')) return TTL.hydroMaaling
  if (key.startsWith('hydro:')) return TTL.hydro
  if (key.startsWith('naturtype:')) return TTL.naturtype
  if (key.startsWith('vern:')) return TTL.vern
  if (key.startsWith('wikiplace')) return TTL.wiki
  return TTL.kulturminne
}

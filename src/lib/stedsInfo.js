// Leksikon-oppslag for et sted: Wikipedia først, SNL (bare fri lisens) der
// Wikipedia mangler tekst. Delt av infopanelet i kartet (useContextLookups) og
// nålekortet i 3D — de to skal ikke ha hver sin mening om hva et sted er.

import { fetchWikiSummary, titleMatches } from './wikiSummary.js'
import { fetchNearestWikiPlace, placeNameMatches } from './wikiPlace.js'
import { fetchSnlSummary, SNL_LISENS } from './snlFetcher.js'
import { cacheGet, cacheSet, placePointKey, TTL } from './protectedAreaCache.js'

const KILDE_NAVN = { snl: 'Store norske leksikon', wikipedia: 'Wikipedia' }
export function kildeNavn(s) { return KILDE_NAVN[s] ?? 'Wikipedia' }

/** Krediteringen CC BY-SA krever under gjengitt SNL-tekst; tom for alt annet. */
export function kildeKreditt(info) {
  return info?.source === 'snl' && info.extract ? `Tekst: Store norske leksikon, ${info.lisens ?? SNL_LISENS}` : ''
}

/**
 * Wikipedia har forrang. SNL bærer bare teksten der Wikipedia ikke har noen,
 * og treffet beholder da Wikipedias posisjon og avstand.
 */
export function flettSnl(wiki, snl) {
  if (!snl || wiki?.extract) return wiki ?? null
  if (!wiki) return snl
  return { ...wiki, source: 'snl', title: snl.title, extract: snl.extract, url: snl.url, lisens: snl.lisens }
}

/**
 * Nærmeste oppslag for et punkt, med kartets navn som hint. Cachet på ~100 m.
 * @returns {Promise<object|null>} { source, title, extract, url, distanceM, secondary? }
 */
export async function hentStedsInfo(lat, lon, hintName = null) {
  const key = placePointKey(lat, lon)
  let place = await cacheGet(key)
  if (place) return place
  place = await fetchNearestWikiPlace(lat, lon, { hintName })
  if (place) {
    if (!place.extract) place = flettSnl(place, await fetchSnlSummary(place.title, { accept: placeNameMatches }))
    if (place.secondary && (!place.secondary.url || place.secondary.url === place.url)) {
      place = { ...place, secondary: null }
    }
  } else if (hintName) {
    // Siste utvei: navnet alene i SNL, uten koordinat-verifisering.
    const snl = await fetchSnlSummary(hintName, { accept: placeNameMatches })
    if (snl) place = { ...snl, lat: null, lon: null, distanceM: null }
  }
  if (place) cacheSet(key, place, TTL.wiki)
  return place ?? null
}

// Typer som ikke har noe leksikon-oppslag: kulturminner og målestasjoner har
// egne kilder i kortet, og turens egne punkter er ikke steder.
const UTEN_OPPSLAG = new Set(['kulturminne', 'vannstasjon', 'veipunkt', 'parkering', 'rast', 'dyp'])

/** Gjelder oppslaget DENNE nåla, og ikke bare nærmeste artikkel? */
export function oppslagGjelder(navn, place) {
  if (!navn || !place?.title) return false
  if (placeNameMatches(navn, place.title)) return true
  return !!place.secondary?.title && placeNameMatches(navn, place.secondary.title)
}

/**
 * Oppslag for en navngitt nål i 3D. I motsetning til infopanelet — som svarer
 * «hva er nærmest her» — står kortet under nålas eget navn, så et treff som
 * ikke bærer navnet forkastes.
 * @param {{name: string, type: string, lat: number, lon: number}} naal
 */
export async function hentNaalInfo({ name, type, lat, lon }) {
  if (!name || UTEN_OPPSLAG.has(type)) return null
  if (type === 'naturreservat') {
    const key = `naalwiki2:${name}`
    let wiki = await cacheGet(key)
    if (!wiki) {
      wiki = await fetchWikiSummary(name)
      if (!wiki?.extract) wiki = flettSnl(wiki, await fetchSnlSummary(name, { accept: titleMatches }))
      if (wiki) cacheSet(key, wiki, TTL.wiki)
    }
    return wiki ?? null
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
  const place = await hentStedsInfo(lat, lon, name)
  return oppslagGjelder(name, place) ? place : null
}

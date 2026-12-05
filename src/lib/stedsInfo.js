// Leksikon-oppslag for et sted: SNL foretrukket for teksten, Wikipedia for
// lokaliseringen. Delt av infopanelet i kartet (useContextLookups) og
// nålekortet i 3D — de to skal ikke ha hver sin mening om hva et sted er.

import { fetchWikiSummary, titleMatches } from './wikiSummary.js'
import { fetchNearestWikiPlace, placeNameMatches } from './wikiPlace.js'
import { fetchSnlSummary } from './snlFetcher.js'
import { cacheGet, cacheSet, placePointKey, TTL } from './protectedAreaCache.js'

const KILDE_NAVN = { snl: 'Store norske leksikon', wikipedia: 'Wikipedia' }
export function kildeNavn(s) { return KILDE_NAVN[s] ?? 'Wikipedia' }

/**
 * SNL inn i et Wikipedia-treff. SNL gir bare fra seg TEKSTEN for artikler med
 * fri lisens (de fleste er «begrenset»), og da er `extract` tom. Et tomt
 * SNL-treff skal ikke slette Wikipedia-ingressen: teksten og hovedlenka blir
 * Wikipedias, og SNL står som en ekstra lenke.
 */
export function flettSnl(wiki, snl) {
  if (!snl) return wiki
  if (!wiki) return snl
  if (snl.extract || !wiki.extract) {
    return { ...wiki, source: 'snl', title: snl.title, extract: snl.extract || wiki.extract || '',
             url: snl.url, thumbnail: snl.thumbnail ?? wiki.thumbnail }
  }
  return { ...wiki, source: wiki.source ?? 'wikipedia', ekstra: { source: 'snl', title: snl.title, url: snl.url } }
}

/**
 * Nærmeste oppslag for et punkt, med kartets navn som hint. Cachet på ~100 m.
 * @returns {Promise<object|null>} { source, title, extract, url, thumbnail, distanceM, secondary? }
 */
export async function hentStedsInfo(lat, lon, hintName = null) {
  const key = placePointKey(lat, lon)
  let place = await cacheGet(key)
  if (place) return place
  place = await fetchNearestWikiPlace(lat, lon, { hintName })
  if (place) {
    // Wikipedia-geosearch har lokalisert featuren; SNL bytter bare inn tekst og
    // lenke for det bekreftede navnet. SNL har ingen koordinater.
    place = flettSnl(place, await fetchSnlSummary(place.title, { accept: placeNameMatches }))
    // Den overordnede «første del»-artikkelen: bare lenke og tittel, og droppes
    // om den ender på samme URL som primær-lenken.
    if (place.secondary) {
      const snl2 = await fetchSnlSummary(place.secondary.title, { accept: placeNameMatches })
      const sec = snl2
        ? { ...place.secondary, source: 'snl', title: snl2.title, url: snl2.url }
        : place.secondary
      place = (sec.url && sec.url !== place.url)
        ? { ...place, secondary: sec }
        : { ...place, secondary: null }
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
    const key = `naalwiki1:${name}`
    let wiki = await cacheGet(key)
    if (!wiki) {
      const snl = await fetchSnlSummary(name, { accept: titleMatches })
      // Wikipedia spørres også når SNL bare ga en lenke uten tekst.
      wiki = snl?.extract ? snl : flettSnl(await fetchWikiSummary(name), snl)
      if (wiki) cacheSet(key, wiki, TTL.wiki)
    }
    return wiki ?? null
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
  const place = await hentStedsInfo(lat, lon, name)
  return oppslagGjelder(name, place) ? place : null
}

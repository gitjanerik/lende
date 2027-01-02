/**
 * sw.js — Service worker for Lende.
 *
 * Strategy:
 *   - Versioned cache: bump CACHE_VERSION on each deploy to invalidate
 *   - Install: pre-cache the shell (index.html + offline essentials). Does NOT
 *     skipWaiting — a new version waits until the user confirms via the
 *     "Ny versjon"-banner (which posts SKIP_WAITING; see message handler below).
 *   - Activate: delete old caches so stale bundles don't linger, then claim
 *     clients so the reload after SKIP_WAITING lands on the new SW.
 *   - Fetch:
 *       HTML (navigation)  → network first, fall back to cached index.html
 *       Hashed assets (/assets/*-HASH.ext) → cache first, forever
 *       Map data (/maps/*.svg) → network first, fall back to UVERSJONERT cache
 *       Icons, manifest, favicon → stale-while-revalidate
 *       Everything else → network only (Google Fonts, opentype from CDN, etc.)
 */

const CACHE_VERSION = '10.2.41'
// NAVNENE MÅ HA `lende-`-PREFIKSET, og det er ikke pynt: opprydningen under
// gjenkjenner sine egne cacher på det, og github.io er ÉN origin delt med
// eierens andre Pages-prosjekter — en opprydning uten prefiks ville slettet
// deres skall. Fra v6.5.16 til v6.5.38 het de bare `6.5.x-shell`, altså uten
// prefikset, og da traff filteret INGENTING: hver utgave la igjen sitt eget
// skall for alltid. Uten nett svarte `caches.match()` fra den ELDSTE av dem
// (den søker cachene i opprettelsesrekkefølge), så flymodus startet appen i
// v6.5.17 mens nettleseren hadde v6.5.38 på disk.
const SHELL_CACHE   = `lende-${CACHE_VERSION}-shell`
const ASSET_CACHE   = `lende-${CACHE_VERSION}-assets`
// Kartdata er UVERSJONERT med vilje. Et bygget kart-SVG er ikke en app-asset:
// det endres ikke av at appen får en ny versjon, og det er det ENESTE som gjør
// demokartet lesbart i flymodus. Lå det i det versjonerte skallet, ville hver
// deploy slettet offline-kartet til brukeren var på nett igjen.
const DATA_CACHE    = 'lende-data'
// N50-flisene (sti + arealdekke) er 0,5° × 1° — opptil 2,4 MB hver — og et
// 10 km-kart bruker ~3 % av det det laster ned. Fram til v7.7.14 gikk de rett
// på nett hver gang, og GitHub Pages' 10 min max-age gjorde at et nytt kart i
// SAMME område lastet dem om igjen. De er UVERSJONERTE av samme grunn som
// kartdata: de hører ikke til app-versjonen, og en deploy skal ikke koste
// brukeren 100+ MB nedlasting. Invalidering skjer i stedet på URL-en — klienten
// henger en manifest-hash på hver flis (src/lib/n50FlisNokkel.js), så en ny
// bake er en cache-bom, ikke et gammelt svar.
const N50_CACHE     = 'lende-n50'
// OSM-flisene (fase 2) fylles av KLIENTEN (lib/osmFlisFetcher.js), ikke her:
// de kommer fra proxy-Workeren, altså en annen origin, og fetch-handleren
// under rører bare vår egen. Cachen står likevel i lista over det som
// beholdes — ellers ville hver deploy slettet den.
const OSM_CACHE     = 'lende-osm'
const BASE = '/lende/'

// Hvilke cacher opprydningen eier. `beholdes` er de tre gjeldende; alt annet som
// ser ut som VÅRT slettes. Andre mønster enn de to her røres ikke — de kan være
// et annet prosjekt på samme origin.
function ryddesCache(navn, beholdes) {
  if (beholdes.includes(navn)) return false
  if (navn.startsWith('lende-')) return true
  // Etterlatt av v6.5.16–v6.5.38, som droppet prefikset.
  return /^\d+\.\d+\.\d+-(shell|assets)$/.test(navn)
}

// DEMOKARTET ER EN DEL AV APPEN, ikke noe brukeren har lagret. Det ligger
// ferdig bygget i bundelen (`public/maps/vardasen.svg`), men fram til v6.5.41
// havnet det bare i cachen hvis man tilfeldigvis hadde ÅPNET det mens man var
// på nett: kart-ruta under er network-first, og en cache fylles ikke av et
// oppslag som aldri ble gjort. Flymodus ga da et kart som ikke fantes — på det
// ene kartet som ikke kan mangle. Det hentes derfor ved INSTALLASJON, altså ved
// hver deploy, som også er det som holder det ferskt: `lende-data` er
// uversjonert, så uten en henting her ville den aller første kopien blitt
// liggende for alltid.
const DATA_URLS = [
  `${BASE}maps/vardasen.svg`,
]

// Appens JS og CSS, fylt inn av `offlineListe` i vite.config.js ved bygging. Uten
// den ville en side man aldri har åpnet på nett, manglet i flymodus.
const APP_FILER = ["assets/AboutContent-DwW6ZDPI.css","assets/AboutContent-OvFrhEnh.js","assets/AboutView-DNJ02ArU.js","assets/DrawerAboutTab-WjKtoYN4.css","assets/DrawerAboutTab-iYdSFO0i.js","assets/IkkeFunnetView-1omTGWod.js","assets/IkkeFunnetView-BTSXu3bz.css","assets/LandemerkeViser-DI233efv.js","assets/LegendContent-C-sf1leY.css","assets/LegendContent-Ci9jV2Wu.js","assets/LegendView-Ds3o0Xhd.js","assets/LendeChat-CNa5BvQU.js","assets/LendeChat-DUITl_7e.css","assets/MapPickerContent-B8Pgz-pB.css","assets/MapPickerContent-Dvb0FZdI.js","assets/MapPickerView-BP4WYw0n.js","assets/MapView-DYI7qNqO.css","assets/MapView-rZsgV3g4.js","assets/PreferanserInnhold-B8mU5N9B.js","assets/UtseendeInnhold-DYaUrD2i.js","assets/UtseendeInnhold-yja87I8f.css","assets/createMapFlow-Ccz0eJpQ.js","assets/demFetcher-C1hU2qK8.js","assets/demSampling-DsRiSd2Z.js","assets/demTileCache-BN9N0LpS.js","assets/densityProbe-9QCrjoEc.js","assets/elevationProfile-MfJB8o2Y.js","assets/exploreData-CvY4_sZo.js","assets/ferskKart-Bn-qQJDN.js","assets/fjellRundt-Cf6B8A8N.js","assets/gpxExport-CkFUCu5s.js","assets/gpxImport-BCCxeACQ.js","assets/husData-DBU2KPca.js","assets/index-C3Rg3cX7.js","assets/index-C6g66yll.css","assets/innsjoKurver-c4RH_CWU.js","assets/kartFilDeling-BND0bXee.js","assets/kartImport-HvwIHW6Z.js","assets/kartStiler-BID9QGQT.js","assets/kartUtsnitt-Cxb2zD4n.js","assets/kjentPosisjon-DUXN94dp.js","assets/kulturminneFetcher-QlioyTPp.js","assets/kulturminneWfs-A2PeUWGz.js","assets/labelDeclutter-BGWO1XLL.js","assets/lagredeStier-BjTDZwvE.js","assets/mapDensityRules-BjUyj_lE.js","assets/mapLayerCatalog-Bg0NZO8R.js","assets/mapStorage-Dtr2unTV.js","assets/mapSvg.worker-DYy9UZmT.js","assets/nveHydApi-C5QiP4nu.js","assets/offlinePakke-CIaxxoJB.js","assets/osmFlis.worker-CF0HyD2r.js","assets/osmFlisFetcher-DwDWYPHc.js","assets/poiColors-eWEoCasm.js","assets/protectedAreaCache-D4Ny7M3f.js","assets/rbush-BGP4jYJX.js","assets/register-emT5FtiA.js","assets/relieffBand.worker-Cwcr2EFk.js","assets/rolldown-runtime-XKyaHtl9.js","assets/routing-7yVDc2yf.js","assets/runtime-core.esm-bundler-De6xv7lm.js","assets/runtime-dom.esm-bundler-D46HRLXd.js","assets/stibruer-klN-1_R3.js","assets/stinettAnalyse-CmigMO9U.js","assets/strekMonster-ByXaqLDB.js","assets/svgLayerStrip-C7jsmePs.js","assets/symbolizer-CZOUYo2s.js","assets/terrariumDem-D749WGNm.js","assets/useApi-CUWMwLLw-DZVKag8z.js","assets/useLabelFonts-xtTBcWEq.js","assets/useMapHighlight-lQ8oH2FI.js","assets/useMapTheme-NbPORziE.js","assets/useRutePreferanse-BlbUTR3K.js","assets/useScreenWakeLock-BvRUIkY9.js","assets/useSpeechInput-BKUzk0Oq.js","assets/useUiTextScale-vpmN2fKC.js","assets/utm-Dj2gjbgn.js"]

// Moduler hentes med Origin-hodet, filene over uten. Svarer serveren `Vary: Origin`,
// ville oppslaget bommet på en fil som ligger i cachen.
const HASHET = { ignoreVary: true }

// Filnavnet bærer innholdets hash, så en fil forrige utgave alt har, kopieres i
// stedet for å lastes ned på nytt. En fil som feiler hentes ved første bruk.
function hentAppFiler() {
  return caches.open(ASSET_CACHE).then((c) => Promise.all(APP_FILER.map((fil) => {
    const url = `${BASE}${fil}`
    return caches.match(url, HASHET)
      .then((har) => har || fetch(url))
      .then((res) => (res && res.ok ? c.put(url, res) : null))
      .catch(() => null)
  })))
}

// Absolute minimum to boot the app offline
const SHELL_URLS = [
  `${BASE}`,
  `${BASE}index.html`,
  `${BASE}favicon.svg`,
  `${BASE}icon.svg`,
  `${BASE}icon-192.png`,
  `${BASE}icon-512.png`,
  `${BASE}manifest.webmanifest`,
]

self.addEventListener('install', (e) => {
  // Merk: vi kaller IKKE skipWaiting() her. En ny versjon skal stå og VENTE til
  // brukeren bekrefter via «Oppdater»-banneret (som sender SKIP_WAITING, se
  // message-handleren nederst). Første installasjon (ingen gammel SW som
  // kontrollerer) aktiveres uansett umiddelbart — «waiting» oppstår kun når en
  // gammel SW allerede styrer klientene.
  e.waitUntil(Promise.all([
    hentAppFiler(),
    caches.open(SHELL_CACHE).then((c) =>
      c.addAll(SHELL_URLS).catch(() => {
        // Ignore individual failures — a missing icon shouldn't block install
      })
    ),
    // `cache: 'reload'` og ikke `addAll`: HTTP-cachen kan sitte på forrige
    // deploys kart, og da ville installasjonen skrevet det gamle inn i den
    // uversjonerte cachen som ferskt. Feiler hentingen (offline installasjon),
    // skal den IKKE blokkere — kart-ruta fyller cachen ved første oppslag på
    // nett, som er nøyaktig oppførselen vi hadde før.
    caches.open(DATA_CACHE).then((c) => Promise.all(DATA_URLS.map((u) =>
      fetch(u, { cache: 'reload' })
        .then((res) => (res && res.ok ? c.put(u, res) : null))
        .catch(() => null)))),
  ]))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((n) => ryddesCache(n, [SHELL_CACHE, ASSET_CACHE, DATA_CACHE, N50_CACHE, OSM_CACHE]))
          .map((n) => caches.delete(n))
      )
    ).then(() => self.clients.claim())
  )
})

// Slett cachede utgaver av SAMME flis med en annen manifest-hash. Kjøres etter
// at den nye er lagret, så en avbrutt rydding aldri etterlater brukeren uten
// flis. Én flis om gangen: en full gjennomgang av cachen ville skannet alle 206
// oppføringene for hver eneste flis vi henter.
function ryddGamleFliser(cache, url) {
  return cache.keys().then((nokler) => Promise.all(
    nokler
      .map((k) => new URL(k.url))
      .filter((u) => u.pathname === url.pathname && u.search !== url.search)
      .map((u) => cache.delete(u.href))
  )).catch(() => {})
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  // Only handle our origin
  if (url.origin !== self.location.origin) return

  // Navigation → network-first with index.html fallback (SPA routing)
  if (req.mode === 'navigate') {
    const skall = `${BASE}index.html`
    e.respondWith(
      fetch(req)
        .then((res) => {
          // Cache fresh copy of index.html
          const copy = res.clone()
          caches.open(SHELL_CACHE).then((c) => c.put(skall, copy))
          return res
        })
        // SCOPET til gjeldende skall. `caches.match()` uten cacheName søker
        // ALLE cacher i opprettelsesrekkefølge og svarer fra den eldste som har
        // treff — det var den halvdelen av flymodus-feilen som gjorde at appen
        // faktisk BOOTET i en gammel versjon. Slår opprydningen feil igjen, er
        // dette gjerdet som holder.
        .catch(() => caches.open(SHELL_CACHE).then((c) => c.match(skall)))
    )
    return
  }

  // Hashed assets → cache-first (safe: filename changes when content changes)
  if (url.pathname.startsWith(`${BASE}assets/`)) {
    e.respondWith(
      caches.match(req, HASHET).then((hit) => {
        if (hit) return hit
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone()
            caches.open(ASSET_CACHE).then((c) => c.put(req, copy))
          }
          return res
        })
      })
    )
    return
  }

  // Map data (built SVG kart, e.g. maps/vardasen.svg) → network-first.
  // These are large data payloads that the app parses as XML — they must NOT
  // go through the icon stale-while-revalidate branch below, which could serve
  // a stale or truncated cached copy on first load ("Ugyldig SVG"; a refresh
  // then succeeds once the background revalidation has replaced the entry).
  // Always prefer fresh network; fall back to cache only when offline.
  if (url.pathname.startsWith(`${BASE}maps/`)) {
    e.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone()
          caches.open(DATA_CACHE).then((c) => c.put(req, copy))
        }
        return res
      }).catch(() => caches.open(DATA_CACHE).then((c) => c.match(req)))
    )
    return
  }

  // Dybdekurver per innsjø (data/innsjo-dybde/<vatnlnr>.json) → network-first
  // med cache som offline-fallback. Én fil hentes først når innsjøen åpnes i
  // 3D, og en innsjø man har sett skal kunne åpnes igjen uten dekning. Det
  // samme gjelder kartutsnittene under «Kjente bygg i 3D» i «Om».
  if (url.pathname.startsWith(`${BASE}data/innsjo-dybde/`) || url.pathname.startsWith(`${BASE}landemerker/`)) {
    e.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone()
          caches.open(DATA_CACHE).then((c) => c.put(req, copy))
        }
        return res
      }).catch(() => caches.open(DATA_CACHE).then((c) => c.match(req)))
    )
    return
  }

  // N50-fliser (data/n50-sti/, data/n50-areal/) og turrute-flisene (data/turruter/)
  //   *.bin          → cache-first. URL-en bærer manifest-hashen, så en ny bake
  //                    ikke kan få et gammelt svar. Gamle nøkler for SAMME flis
  //                    ryddes i det den nye lagres — ellers ville en bake
  //                    etterlatt begge settene på disken for alltid.
  //   manifest.json  → network-first: det er den som avgjør hvilke fliser som
  //   isbrenavn.json   finnes OG hvilken nøkkel flisene får, så den må aldri bli
  //                    stående gammel. Cachen er bare offline-fallbacken.
  if (url.pathname.startsWith(`${BASE}data/n50-`) || url.pathname.startsWith(`${BASE}data/turruter/`)
    || url.pathname.startsWith(`${BASE}data/skoghoyde/`)) {
    if (url.pathname.endsWith('.bin')) {
      e.respondWith(
        caches.open(N50_CACHE).then((c) => c.match(req).then((hit) => {
          if (hit) return hit
          return fetch(req).then((res) => {
            if (res && res.ok) {
              const copy = res.clone()
              c.put(req, copy).then(() => ryddGamleFliser(c, url))
            }
            return res
          })
        }))
      )
      return
    }
    e.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone()
          caches.open(DATA_CACHE).then((c) => c.put(req, copy))
        }
        return res
      }).catch(() => caches.open(DATA_CACHE).then((c) => c.match(req)))
    )
    return
  }

  // Icons, manifest, favicon → stale-while-revalidate
  if (/\.(svg|png|webmanifest|ico)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then((hit) => {
        const fetching = fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone()
            caches.open(SHELL_CACHE).then((c) => c.put(req, copy))
          }
          return res
        }).catch(() => hit)
        return hit || fetching
      })
    )
    return
  }

  // Everything else (fallback): network, let browser handle errors
})

// Optional: allow the page to ask the SW to activate immediately after update
self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting()
})

// Nærhetsvarsel: brukeren trykker på notification-en (eller dens «Avbryt»-
// knapp) → lukk den, fokuser kart-vinduet og be siden avbryte alarmen. Både
// body-klikk og action behandles som avbryt (tap-for-å-stoppe).
self.addEventListener('notificationclick', (e) => {
  const n = e.notification
  if (!n || n.tag !== 'proximity-alert') return
  n.close()
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const c of cs) c.postMessage({ type: 'PROXIMITY_CANCEL' })
    if (cs.length && 'focus' in cs[0]) {
      try { await cs[0].focus() } catch { /* ignore */ }
    } else if (self.clients.openWindow) {
      try { await self.clients.openWindow(BASE) } catch { /* ignore */ }
    }
  })())
})

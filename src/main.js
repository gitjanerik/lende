import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { setWaitingWorker, checkForUpdateNow } from './lib/swUpdate.js'
import { pickupInviteTokenFromLocation } from './lib/lendeAi.js'
// Maler tema og hovedfarge ved oppstart. Velgeren selv lastes først når den åpnes.
import './composables/useHovedfarge.js'
import { startFrysvakt } from './lib/frysvakt.js'

// KI-invitasjon: en delt lenke med `?ai-token=<guid>` gir tilgang til
// Lende-chatten. Plukkes opp FØR mount/router så parameteren aldri når
// ruting/deling, lagres i localStorage og strippes fra URL-en.
pickupInviteTokenFromLocation()

startFrysvakt()

const app = createApp(App)

// Siste skanse mot en blank/fanget app: en ukjent render-/setup-feil (typisk på
// en kart-rute man ble gjenopptatt til) skal ikke etterlate brukeren på en tom
// side de ikke kommer seg ut av. Rydd gjenopptaks-pekerne så neste last havner
// på forsiden, og send brukeren dit med én gang hvis de står på en kart-rute.
app.config.errorHandler = (err, _instance, info) => {
  console.error('[lende] uhåndtert feil:', err, info)
  if (err?.valgfri) return
  try {
    localStorage.removeItem('lende-boot-pending')
    if (location.pathname.includes('/kart/')) {
      localStorage.removeItem('lende-last-map')
      if (!sessionStorage.getItem('lende-recovered')) {
        sessionStorage.setItem('lende-recovered', '1')
        router.replace({ name: 'kart-hjem' })
      }
    }
  } catch { /* noop */ }
}

app.use(router).mount('#app')

// PWA-filhåndterer: er appen installert, kan brukeren trykke på en delt
// .lendekart-fil i Filer-appen og lande her. `file_handlers` i manifestet
// erklærer koblingen, launchQueue leverer fila. Progressive enhancement —
// nettlesere uten launchQueue ignorerer dette, og importen fra forsiden virker
// like fullt. Importen lastes lazy: den drar inn kart-lagringen, og de aller
// fleste oppstartene handler ikke om en fil.
if ('launchQueue' in window && typeof LaunchParams === 'function' && 'files' in LaunchParams.prototype) {
  window.launchQueue.setConsumer(async (params) => {
    const fil = params?.files?.[0]
    if (!fil) return
    try {
      const handle = typeof fil.getFile === 'function' ? await fil.getFile() : fil
      const { importerKartPakke } = await import('./lib/kartImport.js')
      const { id } = await importerKartPakke(handle)
      router.push({ name: 'kart-vis', params: { id } })
    } catch (e) {
      console.error('[lende] kunne ikke importere kartfila:', e)
      router.push({ name: 'kart-hjem' })
    }
  })
}

// Register service worker for PWA / offline support. Production only — in dev
// the SW would cache stale Vite HMR bundles and make rebuilds confusing.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
      .then((reg) => {
        // En ny SW kan allerede stå og vente før updatefound-listeneren kobles
        // på (registrerings-race). Hvis en gammel SW kontrollerer siden er det
        // en ekte oppdatering → vis banner.
        if (reg.waiting && navigator.serviceWorker.controller) {
          setWaitingWorker(reg.waiting)
        }
        // Ny versjon dukket opp under kjøring (deploy mens appen var åpen).
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing
          if (!nw) return
          nw.addEventListener('statechange', () => {
            // Ferdig installert OG en gammel SW kontrollerer siden = oppdatering
            // (ikke første installasjon). Vent på brukerens «Oppdater».
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              setWaitingWorker(nw)
            }
          })
        })
        // Sjekk etter ny versjon periodisk + når appen kommer i forgrunnen, så
        // banneret dukker opp selv om appen står åpen lenge (typisk PWA på
        // mobil) — uten dette ville en deploy mens appen var åpen gått upåaktet.
        //
        // GÅR GJENNOM `checkForUpdateNow()` OG IKKE RÅ `reg.update()` (v6.5.50),
        // fordi den siste kan kjøre seg fast for godt: `reg.waiting` leses bare
        // ÉN gang, i blokka over, og bare hvis en gammel SW kontrollerte siden
        // da. Sto en ny SW allerede og ventet uten at banneret rakk å bli satt
        // — hard reload, eller `controller` ennå null ved registrering — gir
        // `update()` INGEN `updatefound`, for skriptet på serveren er identisk
        // med det som alt venter. Da kunne appen foregrunnes hver time i en uke
        // uten at banneret noen gang dukket opp. `checkForUpdateNow()` leser
        // `reg.waiting` PÅ NYTT etter hver sjekk, og er dermed den ene av de to
        // som kommer seg løs igjen.
        const checkForUpdate = () => { checkForUpdateNow().catch(() => {}) }
        setInterval(checkForUpdate, 60 * 60 * 1000)
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') checkForUpdate()
        })
      })
      .catch(() => { /* ignore — PWA features just won't be available */ })
  })
  // Reload når den nye SW-en tar kontroll (etter at brukeren bekreftet via
  // applyUpdate() → SKIP_WAITING). Henter den nye bundlen.
  let reloaded = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return
    reloaded = true
    window.location.reload()
  })
}

import { createRouter, createWebHistory } from 'vue-router'

// Kart-hjem er hele appens forside — eager import så forsiden rendrer uten
// ekstra chunk-rundtur. Alt annet lazy-lastes — UNNTATT Om-siden: den er liten,
// statisk og MÅ virke offline. Som lazy chunk lastes den først ved klikk, og en
// bruker som aldri åpnet /om mens de var på nett hadde ingen cachet chunk →
// knappen «gjorde ingenting» offline. Eager import baker den inn i oppstarts-
// grafen som service-workeren cacher, så den alltid er tilgjengelig uten nett.
import MapHomeView from './views/MapHomeView.vue'
import AboutView from './views/AboutView.vue'
// Eager av samme grunn: en ukjent adresse uten nett skal ikke bli en tom side.
import IkkeFunnetView from './views/IkkeFunnetView.vue'

const routes = [
  { path: '/',               name: 'kart-hjem',      component: MapHomeView },
  { path: '/nytt',           name: 'kart-nytt',      component: () => import('./views/MapPickerView.vue') },
  { path: '/kart/:id',       name: 'kart-vis',       component: () => import('./views/MapView.vue') },
  { path: '/tegnforklaring', name: 'tegnforklaring', component: () => import('./views/LegendView.vue') },
  { path: '/om',             name: 'om',             component: AboutView },
  { path: '/about',          redirect: { name: 'om' } },

  // Bakoverkompatible stier fra svg-insights-tiden — gamle bokmerker,
  // interne literal-pushes og delte lenker lander fortsatt riktig.
  { path: '/kart',           redirect: { name: 'kart-hjem' } },
  { path: '/kart/nytt',      redirect: to => ({ name: 'kart-nytt', query: to.query }) },
  // Ruteplanleggeren (til v9.0.1) er slettet. Stiene kan stå i et bokmerke
  // eller i en delt rute-lenke, og skal lande på forsiden — ikke på ingenting.
  // `query: {}` er ikke pynt: vue-router arver query-en inn i en redirect som
  // ikke nevner den, og en delt rute-lenke ville dratt `?fra=…&til=…` med seg.
  { path: '/rute',           redirect: { name: 'kart-hjem', query: {} } },
  { path: '/ruteplanlegger', redirect: { name: 'kart-hjem', query: {} } },
  // Fritt lende (v6.5.0–v7.8.14). Modusen er slettet, men stien kan stå i et
  // bokmerke eller på en hjemskjerm — og en modus som er borte skal lande på
  // forsiden, ikke på ingenting. Redirecten er ren opprydding og har ingen
  // framtid: den kan fjernes når ingen lenger har `/fritt` liggende.
  { path: '/fritt',          redirect: { name: 'kart-hjem' } },
  // Betaen (v9.0.64–v9.0.72) var en egen side under beta/, med kartet i
  // hash-en. Kartflata derfra er appens fra v10.0.0, og adressen lander på
  // forsiden.
  { path: '/beta',           redirect: { name: 'kart-hjem', query: {}, hash: '' } },
  // MÅ stå sist. GitHub Pages svarer med en kopi av index.html på hver ukjent
  // adresse, så uten denne starter appen og tegner en tom side.
  { path: '/:sti(.*)*',      name: 'ikke-funnet',    component: IkkeFunnetView },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // Scroll til topp på hver navigasjon. Uten dette beholdt browser
  // scroll-posisjonen fra forrige rute — så når brukeren scrollet ned i
  // MapPickerView for å trykke «Lag turkart» og ble navigert til /kart/:id,
  // hadde body fortsatt scroll-offset. MapView er h-[100dvh] overflow-hidden,
  // men body-scrollen overstyrer det visuelt og brukeren ser tomt sort
  // område under kartet inntil de scroller opp.
  scrollBehavior(to, from, savedPosition) {
    // Tilbake-navigasjon via nettleser: bevar savedPosition så bruker
    // havner der de var i listen før de åpnet et kart.
    if (savedPosition) return savedPosition
    return { top: 0, left: 0 }
  },
})

// App-start: gjenoppta der brukeren var sist. Kun ved FERSK last på forsiden
// («/»); deep-lenker (delte kart, /kart/...) og all navigasjon inne i appen
// røres ikke. Sist-modus/kart settes av MapLibrary og MapView; kartutsnittet (senter/zoom/rotasjon) gjenopprettes ved å
// seede samme sessionStorage-init-prefs som mosaikk-promoteringen bruker
// (promoteView → loadMap panorerer punktet til skjermsenter uten loader).
let bootChecked = false
router.beforeEach((to) => {
  if (bootChecked) return
  bootChecked = true
  if (to.path !== '/') return
  try {
    const mode = localStorage.getItem('lende-last-mode')
    if (mode === 'kart') {
      const id = localStorage.getItem('lende-last-map')
      if (!id) return
      // Boot-loop-vern: hvis forrige gjenopptak til DETTE kartet aldri fullførte
      // (blank/krasj før MapView rakk å montere — f.eks. ødelagt lagret kart
      // eller stale service-worker-skall), ikke send brukeren tilbake i fella.
      // Rydd pekerne og gå til forsiden i stedet — én reload er nok til å komme
      // seg ut. Flagget settes rett før redirect og fjernes av MapView (onMounted)
      // ved vellykket montering.
      try {
        if (localStorage.getItem('lende-boot-pending') === id) {
          localStorage.removeItem('lende-boot-pending')
          localStorage.removeItem('lende-last-map')
          return
        }
        localStorage.setItem('lende-boot-pending', id)
      } catch { /* noop */ }
      const view = JSON.parse(localStorage.getItem(`lende-view:${id}`) ?? 'null')
      if (view && typeof view.x === 'number') {
        sessionStorage.setItem(`mapview-init-prefs:${id}`, JSON.stringify({
          promoteView: { x: view.x, y: view.y, scale: view.scale ?? 1, rotation: view.rotation ?? 0 },
          isAutoMap: !!view.isAuto,
        }))
      }
      return { name: 'kart-vis', params: { id } }
    }
  } catch { /* noop — fall til forsiden */ }
})

export default router

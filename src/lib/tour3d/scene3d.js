// Orkestratoren for HELE 3D-visningen — én scene, tre innganger.
//
// Fram til v5.7.0 fantes to nesten like scener: `tourScene` (planlagt rute fra
// Stifinneren, kamera låst til ruta, POI som en tidslinje) og `exploreScene`
// (hele kartet, fri kamera, klikkbare nåler og stinett). Splitten var historisk,
// ikke teknisk — og den kostet: turvisningen hadde ingen trefftesting i det hele
// tatt, så POI-klikk var umulig der, og utforskerens POI-klikk under en sti-tur
// var en stille no-op fordi følge-riggen skrev kameraet på nytt hver frame.
//
// Nå er det ÉN scene:
//   • uten tur    → fri utforsking av kartet (fugleperspektiv, stinett, nåler)
//   • med tur     → turen står klar i følge-kameraet; `tour.fixed` skiller den
//                   PLANLAGTE ruta (som kryssvalg ikke får skrive om) fra en
//                   generert sti-tur brukeren startet med et trykk i stinettet
//
// Kameraet har to tilstander, uten modusknapper:
//   FESTET  — følge-riggen (cameraRigs) ruller langs turen. Drag orbiterer.
//   LØSNET  — den frie riggen (freeRig) eier kameraet: panorér, zoom, fly til
//             en nål. Skjer når turen står stille og brukeren tar kameraet,
//             eller når man trykker på en nål (som også pauser).
// Play (og scrubbing) fester kameraet igjen, og ARVER perspektivet man sto i —
// se deriveFollowView i cameraRigs.js.
//
// Verden selv (terreng, karttekstur, himmel, natt, kurver, render-loop) eies av
// den delte kjernen, sceneCore.

import { Raycaster, Vector2, Vector3 } from 'three'
import { buildRoutingGraph, RUTE_GRAF_OPTS } from '../routing.js'
import { realElevationAt, sampleElevation } from '../demSampling.js'
import { horisontTilWorld } from './astronomi.js'
import { naermesteTreff } from './himmelObjekter.js'
import { skalRippe } from './valgRipple.js'
import { createSceneCore, TourSceneError } from './sceneCore.js'
import { treAndel, velgHus } from './kartmodell.js'
import { broSikt, naermesteBru } from './bruModell.js'
import { bruFeature } from '../nvdbBruer.js'
import { landemerkerPaaArket, utenLandemerkehus } from '../landemerker/register.js'
import { hentTak } from '../husHoyder.js'
import { createFreeRig } from './freeRig.js'
import { createFollowRig, terrainFloorY } from './cameraRigs.js'
import { buildPathNetwork } from './pathNetwork.js'
import { createPinLayer } from './pinLayer.js'
import { attachTapDispatcher } from './tapDispatcher.js'
import { walkFromNode, walkStartAt, rerouteAtJunction } from './pathWalk.js'
import { kryssvalg, medRetningsnavn, retningFra, snuTur, startvalg, SNU_MIN_M } from './turretning.js'
import { buildRoutePath, makePositionLookup, elevationSamples } from './routePath.js'
import { buildRouteLine, buildRouteMarker } from './routeLine.js'
import { createPlayback, buildCumulativeAscent, defaultTimeScale } from './playback.js'
import { buildFeatureTimeline } from './featureTimeline.js'
import { createFeatureDirector } from './featureDirector.js'
import { buildWaypointMarkers } from './waypointMarkers.js'
import { drapedWorld } from './pinField.js'
import { buildHighlightMarker } from './highlightMarkers.js'
import { buildGpsMarker } from './gpsMarker.js'
import { createGpsMovement } from './gpsMovement.js'
import { featureType, naalHoyde } from './exploreData.js'
import { decimateForTerrain } from './terrainGrid.js'
import { byggInnsjoBunn, autoDybdeFaktor, senketDem } from './innsjoBunn.js'
import { buildInnsjoVolum, tonBunn } from './innsjoVolum.js'
import {
  dypestePunkt, utenInnsjoNaler, undervannsGulv, dykkSekvens, oppSekvens, ekteDybde,
  undervannsFarge, undervannsDis, undervannsMorke, bratteVegg, dykkeTur, dypRenne, bassengRunde,
  dybdeVed, svommingIgjen,
} from './innsjoDykk.js'

export { TourSceneError }

// Hvor lenge kartet bruker på å reise seg fra flatt ark til terreng.
const REIS_S = 2.6
const NED_S = 0.55
// Så mye terreng rundt stedet at man ser hva som kaster skygge på det.
const STED_RADIUS_M = 320
const PROGRESS_EMIT_MS = 250
const TREKK_EMIT_MS = 120
// Stjernemodus' åpningsbilde: hvor høyt blikket løftes, og hvor lang tid det
// tar. 50° er høyt nok til at himmelen fyller bildet og lavt nok til at
// horisonten fortsatt er i kanten — mister man den, mister man hvor man står.
const STJERNE_HOYDE = (50 * Math.PI) / 180
const STJERNE_LOFT_S = 1.5
// Hvor langt fra en sti et trykk kan lande og fortsatt starte en tur.
const PATH_HIT_TOL_M = 90
// Med krysspause på stopper turen så mange meter FØR krysset — nær nok til å
// se grenene, langt nok unna til at valget skjer før man er forbi.
const JUNCTION_PAUSE_M = 25
// Kryss meldes i god tid før man er der, og pekeren flyttes forbi litt etter.
const JUNCTION_LEAD_M = 120
const JUNCTION_PAST_M = 30

export async function create3dScene(container, {
  dem, meta, getTextureSpec, onProgress = null, onTextureNote = null,
  pathFeatures = [], barrierFeatures = [], bymasseHus = [], features = [],
  tour = null,
  innsjo = null,
  sted = null,
  options = {},
}) {
  if (!dem) throw new TourSceneError('no-dem', 'Kartet mangler høydedata')
  if (tour && (!tour.route?.coordinates || tour.route.coordinates.length < 2)) {
    throw new TourSceneError('no-route', 'Ingen rute å vise')
  }

  const {
    exaggeration = 1.15,
    speedKmh = 4.5,
    timeScale = null,
  } = options

  // Innsjø-volumet (Padling): bunnen regnes på terrengets eget, desimerte
  // gitter og senkes inn i DEM-et som bare MESHEN bygges av. Feiler noe her,
  // åpnes 3D som vanlig — en innsjø uten bunn er bedre enn ingen 3D.
  let innsjoPlan = null
  if (innsjo?.omriss?.length) {
    try {
      const grov = decimateForTerrain(dem)
      const bunn = byggInnsjoBunn(grov, innsjo)
      if (bunn) {
        const faktor = autoDybdeFaktor(bunn, grov)
        innsjoPlan = {
          grov, bunn, faktor, terrengDem: senketDem(grov, bunn, faktor), dykk: dypestePunkt(bunn, grov),
        }
      }
    } catch (e) {
      console.warn('[3D] Innsjøbunnen kunne ikke bygges:', e)
    }
  }

  const hooks = {}
  const core = await createSceneCore(
    container,
    {
      dem, meta, getTextureSpec, onProgress, onTextureNote,
      // tvingHimmel er utvikler-bryteren fra Utvikler-fanen: vis månen og
      // planetene med globe selv når de står under horisonten, så globene kan
      // prøves når som helst.
      options: {
        exaggeration, tvingHimmel: options.tvingHimmel ?? false,
        terrengDem: innsjoPlan?.terrengDem ?? null,
      },
    },
    hooks,
  )
  const { scene, camera, coords, terrain, loop } = core

  let innsjoVolum = null
  if (innsjoPlan) {
    const { grov, bunn, faktor } = innsjoPlan
    tonBunn(terrain.geometry, terrain.material, bunn, grov, innsjoPlan.terrengDem, coords.exaggeration)
    innsjoVolum = buildInnsjoVolum({ bunn, dem: grov, coords, innsjo, faktor, dykkPunkt: innsjoPlan.dykk })
    scene.add(innsjoVolum.group)
    loop.track(innsjoVolum)
    innsjoVolum.setResolution(container.clientWidth, container.clientHeight)
  }

  let reis = null
  let leggNed = null
  let vekst = 0
  let husTall = null
  let bruTall = 0
  let landemerkeTall = 0
  let ventendeBruer = null
  let modellKlar = false
  const settReis = (k) => {
    core.settReis(k)
    const y = Math.max(0.002, k)
    for (const g of [pins.group, paths.group, gps?.group, highlight.group, waypoints?.group]) if (g) g.scale.y = y
  }

  const listeners = new Map()
  const emit = (event, payload) => {
    for (const cb of listeners.get(event) ?? []) {
      try { cb(payload) } catch { /* lytterfeil skal ikke stoppe loopen */ }
    }
  }

  const estWalkMinutes = tour?.estWalkMinutes ?? options.estWalkMinutes ?? null
  let currentTimeScale = timeScale ?? (tour ? defaultTimeScale(tour.route.lengthM) : 128)

  // ---- Stinettet -----------------------------------------------------------

  const paths = buildPathNetwork(pathFeatures, dem, coords)
  let pathsVisible = true
  scene.add(paths.group)
  loop.track(paths)
  paths.setResolution(container.clientWidth, container.clientHeight)

  // Grafen bygges med samme parametre som Stifinneren: kryss blir eksplisitte
  // noder, og løse fragmenter kobles til hovednettet så et trykk på en
  // adkomststump ikke ender i en isolert stubb. Terreng + barrierer sendes med
  // fordi hull-broingen — og sti-vandringens hull-hopp — skal nekte å krysse
  // vann, hovedvei, jernbane, bygning og stup.
  let graph = null
  const ensureGraph = () => {
    if (graph === null) {
      graph = pathFeatures?.length
        ? buildRoutingGraph(pathFeatures, {
          ...RUTE_GRAF_OPTS,
          elevationAt: realElevationAt(dem),
          barriers: barrierFeatures,
        })
        : false
    }
    return graph || null
  }

  // ---- Nåler, markører, GPS ------------------------------------------------

  const pins = createPinLayer({ scene, dem, coords, project: core.project })
  // Innsjøens egne vann-nåler viker for dykke-ringen; alle andre står.
  const utenVannNaler = (list) => utenInnsjoNaler(list ?? [], innsjoPlan?.bunn, innsjoPlan?.grov)
  if (features?.length) pins.setFeatures(utenVannNaler(features))

  const highlight = buildHighlightMarker()
  scene.add(highlight.group)
  loop.track({
    dispose: () => {
      for (const g of highlight.geometries) g.dispose()
      for (const m of highlight.materials) m.dispose()
    },
  })

  // Bygges lazily ved første posisjon — de fleste øktene har ikke GPS på.
  // Bevegelses-sporet mater «fly til meg»: har man forflyttet seg nylig,
  // legges kameraet bak posisjonen så blikket peker videre framover.
  let gps = null
  const movement = createGpsMovement()
  const setUserPosition = (pos) => {
    if (pos && !gps) {
      gps = buildGpsMarker(dem, coords)
      scene.add(gps.group)
      loop.track(gps)
    }
    gps?.setPosition(pos)
    if (pos) movement.push(pos.x, pos.y, Date.now())
    else movement.reset()
  }

  // Start-/mål-/via-nåler + P-skilt og hjem-skilt hører til en PLANLAGT tur.
  // En generert sti-tur har ingen avtalte punkter — der er markøren nok.
  let waypoints = null
  if (tour || (sted && !sted.modell)) {
    waypoints = buildWaypointMarkers({
      sted,
      route: tour?.route ?? null,
      via: tour?.via ?? [],
      isLoop: !!tour?.isLoop,
      parkingSpots: tour?.parkingSpots ?? [],
      pauseSpots: tour?.pauseSpots ?? [],
    }, dem, coords)
    scene.add(waypoints.group)
    loop.track(waypoints)
  }

  // ---- Turen ---------------------------------------------------------------

  // `fixed` = planlagt rute som kom inn med visningen. Kryssvalg, krysspause og
  // «Avslutt turen» gjelder bare genererte turer — en planlagt tur skal ikke
  // kunne bli en annen tur enn den brukeren la.
  let trip = null
  let tripLookup = null
  let tripLine = null
  let tripMarker = null
  let playback = null
  let followRig = null
  let junctionIdx = 0
  let activeJunction = null
  let autoPauseJunctions = false
  let pausedJunction = null
  // Veiene man kan velge mellom før turen er i gang: { valg, valgt, start }.
  let retningsvalg = null

  let avsluttet = null
  function settRetningsvalg(neste) {
    if (!neste && !retningsvalg) return
    retningsvalg = neste
    emit('retningsvalg', { valg: neste?.valg ?? null, valgt: neste?.valgt ?? null })
  }

  // Kameraets tilstand: 'follow' = festet til turen, 'free' = løsnet.
  let camMode = 'free'
  let reattachPending = false

  const hoydeVed = realElevationAt(dem)
  const featureWorldPos = (f) => {
    const e = sampleElevation(dem, f.x, f.y)
    return coords.toWorld(f.x, f.y, Number.isFinite(e) ? e : 0)
  }

  // POI-koreografien: turen bremser og stopper ved severdigheter, kameraet
  // rammer dem inn. Direktøren finnes alltid, men er tom (og dermed inert) for
  // turer uten tidslinje — og den rører aldri et løsnet kamera.
  const director = createFeatureDirector([], {
    onEnter: (ev) => {
      const [fx, fy, fz] = featureWorldPos(ev)
      highlight.showAt(fx, fy, fz)
      if (camMode === 'follow') {
        followRig?.setFrameTarget({
          x: fx, y: fy, z: fz,
          radius: ev.areaM2 ? Math.sqrt(ev.areaM2 / Math.PI) : 60,
        })
      }
      emit('feature-enter', { feature: { ...ev, ele: naalHoyde(ev, hoydeVed) } })
    },
    onExit: (ev) => {
      highlight.hide()
      followRig?.clearFrameTarget()
      emit('feature-exit', { feature: ev })
    },
  })
  let poiStopsEnabled = false
  director.setEnabled(false)

  const dropTripMeshes = () => {
    if (tripLine) {
      scene.remove(tripLine.mesh)
      tripLine.geometry.dispose()
      tripLine.material.dispose()
      tripLine = null
    }
    if (tripMarker) {
      scene.remove(tripMarker.sphere)
      scene.remove(tripMarker.ring)
      for (const g of tripMarker.geometries) g.dispose()
      for (const m of tripMarker.materials) m.dispose()
      tripMarker = null
    }
  }

  const teardownTrip = () => {
    dropTripMeshes()
    followRig?.dispose()
    followRig = null
    playback = null
    tripLookup = null
    trip = null
    activeJunction = null
    pausedJunction = null
    junctionIdx = 0
    settRetningsvalg(null)
    director.setEvents([], 0)
  }

  /**
   * Bygg (eller bygg om) scenen rundt en tur.
   * @param {{fixed:boolean, coordinates:Array, lengthM:number, nodeIds?:Array,
   *          junctions?:Array, hops?:Array}} next
   */
  function buildTripScene(next, { alongM = 0, autoplay = false, animateCamera = true } = {}) {
    dropTripMeshes()
    avsluttet = null
    trip = next
    const rp = buildRoutePath(next.coordinates, dem, coords)
    tripLookup = makePositionLookup(rp)
    tripLine = buildRouteLine(rp)
    scene.add(tripLine.mesh)
    tripMarker = buildRouteMarker()
    scene.add(tripMarker.sphere)
    scene.add(tripMarker.ring)

    // Stigning og ETA: den planlagte turen bruker 2D-sidens egen høydeprofil
    // (samme tall som ruteinfoen viste), en generert sti-tur måler terrenget
    // langs kurven vi nettopp bygde.
    const samples = next.fixed && !next.snudd && tour?.profileSamples?.length
      ? tour.profileSamples
      : elevationSamples(rp, coords)
    playback = createPlayback({
      totalM: rp.totalM,
      estWalkMinutes,
      cumAscent: buildCumulativeAscent(samples),
      speedKmh,
      timeScale: currentTimeScale,
    })
    if (alongM > 0) playback.seek(Math.min(alongM, rp.totalM))

    if (!followRig) {
      followRig = createFollowRig({
        camera, dem, coords,
        routeLookup: tripLookup,
        domElement: core.renderer.domElement,
      })
      // Hold-for-å-se-rundt: HUD-en viser et lite hint mens fingeren er nede,
      // slik at den som fant det ved uhell forstår hva som skjedde.
      followRig.onHold((holding) => emit('camera-hold', { holding }))
    } else {
      // Riggen leser posisjoner gjennom lookup-objektet; bytt det ut i stedet
      // for å bygge riggen på nytt, ellers nullstilles brukerens blikkvinkel
      // hver gang de velger en annen gren i et kryss.
      followRig.setRouteLookup(tripLookup)
    }

    // POI-tidslinjen bygges av severdighetene langs NETTOPP denne kurven.
    director.setEvents(
      tour?.routeFeatures?.length ? buildFeatureTimeline(tour.routeFeatures, next.coordinates) : [],
      playback.alongM,
    )
    director.setEnabled(poiStopsEnabled)

    junctionIdx = 0
    activeJunction = null
    pausedJunction = null
    while (junctionIdx < (trip.junctions?.length ?? 0)
      && trip.junctions[junctionIdx].alongM <= playback.alongM) junctionIdx++

    attachCamera({ inherit: false, animate: animateCamera })
    if (autoplay) playback.play()
    armFreeRigIfIdle()
    emit('retur', { retur: !!next.utgang })
  }

  // ---- Kamera: festet ↔ løsnet --------------------------------------------

  function attachCamera({ inherit = true, animate = true } = {}) {
    if (!trip || !followRig) return
    camMode = 'follow'
    reattachPending = false
    // Ringen rundt det man fløy bort for å se på hører til avstikkeren, ikke
    // til turen — den skal ikke stå og lyse midt i bildet når turen ruller.
    // (POI-stopp langs turen setter den på nytt selv, gjennom direktøren.)
    highlight.hide()
    freeRig.setEnabled(false)
    followRig.enter(playback.alongM, { inherit, animate })
    followRig.setInputEnabled(playback.playing)
    emit('camera', { detached: false })
  }

  function detachCamera() {
    if (!trip) return
    if (camMode === 'free') return
    camMode = 'free'
    reattachPending = false
    followRig?.setInputEnabled(false)
    followRig?.clearFrameTarget()
    const p = tripLookup.at(playback.alongM)
    const distM = Math.hypot(
      camera.position.x - p[0], camera.position.y - p[1], camera.position.z - p[2],
    )
    freeRig.armFromCamera(distM)
    emit('camera', { detached: true })
  }

  // Står turen stille, skal fingeren kunne ta kameraet: den frie riggen skrus
  // på (uten å røre bildet — følge-riggen skriver fortsatt posen) og melder fra
  // når brukeren faktisk tar over. Spiller turen, er det vogn-draget som eier
  // fingeren i stedet.
  function armFreeRigIfIdle() {
    if (!trip || camMode !== 'follow') return
    const spiller = playback.playing
    freeRig.setEnabled(!spiller)
    followRig?.setInputEnabled(spiller)
  }

  const freeRig = await createFreeRig({
    camera, dem, coords,
    domElement: core.renderer.domElement,
    // Med en tur eier følge-riggen åpningsbildet; da skal ikke den frie riggen
    // sette fugleperspektivet først (et blaff av oversikt før turen).
    autoRotate: !tour && options.snurr !== false,
    enabled: !tour,
  })
  // Med en innsjø åpner kameraet på den, ikke på hele arket.
  if (innsjoVolum) {
    const { senter, radius } = innsjoVolum
    freeRig.flyTo(senter.x, senter.y, senter.z, { radiusM: Math.max(150, radius * 0.9) })
  }
  freeRig.onTakeOver(() => {
    if (!trip || playback?.playing) return
    detachCamera()
  })
  freeRig.onTakeOverCancelled(() => {
    // Gesten var et rent trykk. Var det et trykk på en nål, sørger trykk-
    // håndteringen for å bli stående løsnet (den nuller flagget); ellers festes
    // kameraet tilbake på neste frame, uten å flytte bildet.
    if (trip && camMode === 'free') reattachPending = true
  })

  // ---- Dykket i innsjøen ---------------------------------------------------
  //
  // Kameraet går ned til det dypeste punktet og ser opp. Banen spilles av den
  // frie riggen; her bor det som ikke er kamera: gulvet, disen, flata sett
  // nedenfra og meldingene til viseren.

  let dykkTilstand = null   // null | 'ned' | 'bunn' | 'tur' | 'opp'
  let varUnder = false
  let sisteDykkEmit = 0
  let vegg   // undefined = ikke regnet ennå, null = ingen
  let renne  // samme

  // Den bratteste veggen regnes først når noen dykker: den skanner hele
  // strandlinja, og de fleste åpner innsjøen uten å dykke.
  function finnVegg() {
    if (vegg !== undefined) return vegg
    vegg = null
    try {
      const { grov, bunn, terrengDem, dykk } = innsjoPlan
      vegg = bratteVegg(terrengDem.data, bunn.maske, grov, bunn.nivaa, dykk)
    } catch (e) {
      console.warn('[3D] Fant ingen vegg for dykketuren:', e)
    }
    return vegg
  }

  // Har innsjøen en lang, dyp renne, svømmer turen langs den i stedet for
  // mot land.
  function finnRenne() {
    if (renne !== undefined) return renne
    renne = null
    try {
      const { grov, bunn, dykk } = innsjoPlan
      const r = dypRenne(bunn, grov, dykk)
      if (r) renne = r.punkter.map(([x, y]) => { const [wx, , wz] = coords.toWorld(x, y, 0); return [wx, wz] })
    } catch (e) {
      console.warn('[3D] Fant ingen renne for dykketuren:', e)
    }
    return renne
  }

  // Et stort basseng får en rundtur i hele vannmassen i stedet.
  let runde  // undefined = ikke regnet ennå, null = ingen
  function finnRunde() {
    if (runde !== undefined) return runde
    runde = null
    try {
      const { grov, bunn, dykk } = innsjoPlan
      const r = bassengRunde(bunn, grov, dykk)
      if (r) runde = r.punkter.map(([x, y]) => { const [wx, , wz] = coords.toWorld(x, y, 0); return [wx, wz] })
    } catch (e) {
      console.warn('[3D] Fant ingen rundtur i bassenget:', e)
    }
    return runde
  }

  function turMaal() {
    if (!innsjoPlan) return null
    if (finnRunde()) return 'runde'
    if (finnRenne()) return 'renne'
    return finnVegg() ? 'vegg' : null
  }

  function startDykketur({ redusert = false } = {}) {
    const m = dykkMaal()
    const maal = turMaal()
    if (!m || !maal || dykkTilstand !== 'bunn') return false
    let mot = null
    if (maal === 'vegg') {
      const [vx, , vz] = coords.toWorld(vegg.x, vegg.y, 0)
      mot = { x: vx, z: vz }
    }
    const p = camera.position
    dykkTilstand = 'tur'
    freeRig.spillSekvens(dykkeTur({
      fra: { x: p.x, y: p.y, z: p.z },
      mot,
      rute: maal === 'runde' ? runde.slice(1) : maal === 'renne' ? renne : null,
      lukket: maal === 'runde',
      ring: { x: m.x, z: m.z },
      flateY: m.flateY,
      gulv: (wx, wz) => undervannsGulv(innsjoPlan.terrengDem, coords, wx, wz, m.flateY),
      land: (wx, wz) => terrainFloorY(innsjoPlan.terrengDem, coords, wx, wz, 0),
      klaring: 6 * coords.exaggeration,
      redusert,
    }), {
      friBlikk: true,
      // «Stopp her» kan treffe over eller under flata.
      underVann: () => camera.position.y < m.flateY,
      blikkpunkt: [m.x, m.flateY, m.z],
      tempo: dykkTempo,
      ferdig: () => {
        if (dykkTilstand !== 'tur') return
        if (camera.position.y < m.flateY) dykkTilstand = 'bunn'
        else {
          dykkTilstand = null
          freeRig.settGulv(null)
        }
        sendDykk(true)
      },
    })
    sendDykk(true)
    return true
  }

  const AUTOTUR_MS = 1500
  // Svømmeturens tempo gjelder også turer som starter av seg selv etterpå.
  let dykkTempo = 1

  function dykkMaal() {
    const d = innsjoPlan?.dykk
    if (!d || !innsjoVolum) return null
    const [x, , z] = coords.toWorld(d.x, d.y, 0)
    const flateY = innsjoVolum.flateY
    return { x, z, flateY, bunnY: undervannsGulv(innsjoPlan.terrengDem, coords, x, z, flateY) }
  }

  function dykkNed({ redusert = false } = {}) {
    const m = dykkMaal()
    if (!m || dykkTilstand) return false
    if (trip) { playback?.pause(); detachCamera(); reattachPending = false }
    highlight.hide()
    dykkTilstand = 'ned'
    freeRig.settGulv((wx, wz) => (camera.position.y < m.flateY
      ? undervannsGulv(innsjoPlan.terrengDem, coords, wx, wz, m.flateY)
      : -Infinity))
    freeRig.spillSekvens(dykkSekvens({ ...m, redusert }), {
      underVann: true,
      ferdig: () => {
        dykkTilstand = 'bunn'
        sendDykk(true)
        // Svømmeturen starter av seg selv etter et pust på bunnen. Med
        // redusert bevegelse er turen et kutt, og da venter den på knappen.
        if (!redusert && turMaal()) {
          setTimeout(() => { if (dykkTilstand === 'bunn') startDykketur() }, AUTOTUR_MS)
        }
      },
    })
    sendDykk(true)
    return true
  }

  function dykkOpp({ redusert = false } = {}) {
    if (!dykkTilstand || dykkTilstand === 'opp') return
    const p = camera.position
    dykkTilstand = 'opp'
    freeRig.spillSekvens(oppSekvens({ x: p.x, z: p.z, flateY: innsjoVolum.flateY, redusert }), {
      ferdig: () => {
        dykkTilstand = null
        freeRig.settGulv(null)
        sendDykk(true)
        const { senter, radius } = innsjoVolum
        freeRig.flyTo(senter.x, senter.y, senter.z, { radiusM: Math.max(150, radius * 0.9) })
      },
    })
    sendDykk(true)
  }

  // Under svømmeturen: innsjøens dybde der svømmeren er, og hvor langt det er
  // igjen å svømme.
  function turStatus(under) {
    if (dykkTilstand !== 'tur') return { pauset: false }
    const st = freeRig.sekvensStatus
    const p = camera.position
    const { x, y } = coords.toSvg(p.x, p.z)
    return {
      pauset: freeRig.pauset,
      bunnDybde: under ? dybdeVed(innsjoPlan.bunn, innsjoPlan.grov, x, y) : null,
      igjen: st ? svommingIgjen(st.steg, st.i, p.x, p.z) : 0,
    }
  }

  function sendDykk(straks = false, nowMs = 0) {
    if (!straks && nowMs - sisteDykkEmit < TREKK_EMIT_MS) return
    sisteDykkEmit = nowMs
    const under = !!innsjoVolum && camera.position.y < innsjoVolum.flateY
    const dybde = under
      ? ekteDybde({ camY: camera.position.y, flateY: innsjoVolum.flateY, coords, faktor: innsjoPlan.faktor })
      : 0
    emit('dykk', {
      tilstand: dykkTilstand,
      tur: dykkTilstand === 'bunn' ? turMaal() : null,
      fase: freeRig.sekvensFase,
      under,
      dybde,
      morke: under ? undervannsMorke(dybde) : 0,
      ...turStatus(under),
    })
  }

  // Disen og flata følger kameraet hver frame — gjennom flata skal byttet skje
  // i samme bilde som kameraet krysser den.
  function oppdaterUnderVann(nowMs) {
    if (!innsjoVolum) return
    const flateY = innsjoVolum.flateY
    const under = camera.position.y < flateY
    if (under) {
      const d = ekteDybde({ camY: camera.position.y, flateY, coords, faktor: innsjoPlan.faktor })
      const { near, far } = undervannsDis(d, flateY - camera.position.y)
      core.setUnderVann({ farge: undervannsFarge(d), near, far, flateY })
    } else if (varUnder) {
      core.setUnderVann(null)
    }
    if (under !== varUnder) {
      varUnder = under
      innsjoVolum.settUnderside(under)
      sendDykk(true, nowMs)
    } else if (dykkTilstand) {
      sendDykk(false, nowMs)
    }
    const ringSynlig = (!dykkTilstand || freeRig.sekvensFase === 'fugl') && !under
    innsjoVolum.oppdaterRing(camera, container.clientHeight, ringSynlig, nowMs / 1000)
  }

  // Et trykk innenfor ringen starter dykket. Målt i skjermrom, som nålene.
  function treffDykkRing(e) {
    const p = innsjoVolum?.ringPunkt
    if (!p || dykkTilstand || camera.position.y < innsjoVolum.flateY) return false
    const s = core.project(p.x, p.y, p.z)
    if (s.behind) return false
    const rect = core.renderer.domElement.getBoundingClientRect()
    const dx = e.clientX - rect.left - s.x
    const dy = e.clientY - rect.top - s.y
    if (Math.hypot(dx, dy) > 34) return false
    return dykkNed({ redusert: reduserBevegelse() })
  }

  function reduserBevegelse() {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  // ---- Turer fra stinettet -------------------------------------------------

  function startWalkAt(svgX, svgY) {
    const rg = ensureGraph()
    if (!rg) return false
    const camXY = freeRig.cameraSvgXY()
    const start = walkStartAt(rg, [svgX, svgY], camXY, { tolM: PATH_HIT_TOL_M })
    if (!start) return false
    const w = walkFromNode(rg, start.nodeId, { headingXY: start.headingXY })
    if (w.coordinates.length < 2) return false
    // Ingen autostart: kameraet glir inn i følge-posen ved stistart, og
    // avspillingen venter på play — brukeren skal rekke å orientere seg.
    // Gren-valg i kryss (chooseBranch) fortsetter derimot av seg selv;
    // der HAR brukeren nettopp sagt «gå denne veien».
    buildTripScene({ ...w, fixed: false }, { autoplay: false })
    emit('trip-start', { lengthM: w.lengthM, junctions: w.junctions.length, fixed: false })
    const valg = startvalg(rg, start.nodeId)
    settRetningsvalg(valg.length ? { valg, valgt: w.nodeIds[1], start: start.nodeId } : null)
    return true
  }

  function planlagteRetninger() {
    const { coordinates, lengthM } = tour.route
    const slutt = coordinates[coordinates.length - 1]
    const rundtur = Math.hypot(slutt[0] - coordinates[0][0], slutt[1] - coordinates[0][1]) < 30
    return medRetningsnavn([
      { nodeId: 'fram', retning: retningFra(coordinates), lengthM, fra: rundtur ? 'slik turen er lagt' : 'fra start' },
      { nodeId: 'mot', retning: retningFra([...coordinates].reverse()), lengthM, fra: rundtur ? 'motsatt vei' : 'fra mål' },
    ])
  }

  function velgRetning(id) {
    if (!trip || !retningsvalg) return false
    let neste
    if (trip.fixed) {
      neste = id === 'mot' ? { ...snuTur(tour.route), snudd: true } : tour.route
    } else {
      neste = walkFromNode(ensureGraph(), retningsvalg.start, { firstNodeId: id })
    }
    const fixed = trip.fixed
    settRetningsvalg(null)
    buildTripScene({ ...neste, fixed }, { autoplay: true })
    return playback.playing
  }

  // Snur der man står. Første gang går turen tilbake til start; neste gang
  // fortsetter den opprinnelige turen fra samme sted.
  function snu() {
    if (!trip || !playback) return false
    const { alongM } = playback
    const { totalM } = tripLookup
    const { utgang } = trip
    if (!utgang && alongM < SNU_MIN_M) return playback.playing
    settRetningsvalg(null)
    if (activeJunction) emit('junction', { junction: null })
    if (utgang) {
      buildTripScene(utgang.trip, { alongM: Math.max(0, utgang.alongM - alongM), autoplay: true })
    } else {
      buildTripScene(
        { ...snuTur(trip, alongM / totalM), fixed: trip.fixed, snudd: true, utgang: { trip, alongM } },
        { autoplay: true },
      )
    }
    return playback.playing
  }

  function endTrip() {
    if (!trip) return
    const sist = { trip, alongM: playback?.alongM ?? 0, retningsvalg }
    const p = tripLookup?.at(playback?.alongM ?? 0)
    const distM = p
      ? Math.hypot(camera.position.x - p[0], camera.position.y - p[1], camera.position.z - p[2])
      : 400
    teardownTrip()
    avsluttet = sist
    highlight.hide()
    camMode = 'free'
    freeRig.armFromCamera(distM)
    emit('trip-end', {})
  }

  function gjenopptaTur() {
    if (trip || !avsluttet) return false
    const sist = avsluttet
    buildTripScene(sist.trip, { alongM: sist.alongM })
    emit('trip-start', { lengthM: trip.lengthM, junctions: trip.junctions?.length ?? 0, fixed: !!trip.fixed })
    settRetningsvalg(sist.retningsvalg)
    return true
  }

  // ---- Trykk ---------------------------------------------------------------

  const raycaster = new Raycaster()
  const ndc = new Vector2()

  // Se på noe: turen pauser (man skal ikke gå videre mens man studerer et
  // vann), kameraet løsner og flyr dit.
  function lookAt(world, { radiusM = 60, headingXY = null } = {}) {
    if (trip) {
      playback.pause()
      detachCamera()
      reattachPending = false
    }
    freeRig.flyTo(world[0], world[1], world[2], { radiusM, headingXY })
  }

  // Blikkretningen i GRADER, lest av kameraets verdensmatrise. Scenen har
  // nord = −Z, øst = +X og opp = +Y (coords.js), og kompasset vil ha azimut fra
  // nord og høyde over horisonten.
  const blikkVec = new Vector3()
  function blikkNaa() {
    camera.getWorldDirection(blikkVec)
    return {
      azimut: (Math.atan2(blikkVec.x, -blikkVec.z) * 180) / Math.PI,
      hoyde: (Math.asin(Math.max(-1, Math.min(1, blikkVec.y))) * 180) / Math.PI,
      // Avstanden til blikkpunktet følger med fordi zoom-skyven på desktop skal
      // vise hvor man ER og ikke bare hvor man sist dro den. Samme takt som
      // resten av blikket — 8 avlesninger i sekundet henger med i et drag.
      avstand: freeRig.avstand,
      traer: Math.round(vekst * 100),
      hus: husTall?.hus ?? 0,
      maalteHus: husTall?.maalte ?? 0,
      bruer: bruTall,
      landemerker: landemerkeTall,
      modellSkygge: core.modellSkygge,
    }
  }

  // Kameraposen fra FØR et nåletrykk. X-en på infokortet skal angre hele
  // trykket — fremhevingen OG flyturen — og da må vi vite hvor vi kom fra.
  let poseForFeature = null

  // Himmel-tilstand: hva som er valgbart nå, og hva som er valgt.
  let himmelListe = []
  let valgtHimmel = null
  let sisteNdc = { x: 0, y: 0 }

  /**
   * Plukk et himmelobjekt i SKJERMROM.
   *
   * Hvorfor ikke raycast: en stjernebilde-strek er 1,7 piksler bred og en
   * planetskive 0,45°. Å treffe dem med en stråle er praktisk umulig på en
   * telefon. I skjermrom kan vi i stedet spørre «hva er nærmest fingeren», som
   * er det brukeren mener.
   *
   * Skiver (månen, planetene) vinner over formasjoner når begge er innenfor
   * terskelen: de har reell utstrekning, så et trykk PÅ månen skal velge månen
   * og ikke stjernebildet bak.
   *
   * EN FORMASJON MÅLES MOT STJERNENE OG STREKENE SINE, ikke mot senterpunktet
   * (v6.3.11). Senteret er middelretningen, og for en figur som spenner 40° —
   * Dragen, Karlsvognen — ligger det i tom himmel langt fra alt man ser: man
   * måtte sikte på ingenting, og eieren meldte at det var vrient å treffe.
   * Alternativet vi FORKASTET var å gjøre strekene og stjernene større, eller å
   * gi hver formasjon en pulsende ring som planetene: det er støy på en
   * natthimmel, og problemet var ikke at figuren var vanskelig å SE.
   */
  /**
   * Hvor mange piksler et treff «rabatteres» med, per type. Se bruken under.
   * Formasjonene står ikke her — de har ingen rabatt, og et manglende oppslag
   * gir 0.
   */
  // Sola veies som månen: begge er skiver på ~0,5°, altså store mål man sikter
  // midt på — ikke prikker man sikter presist på.
  const VEKT_PX = { sol: 18, mane: 18, planet: 18, stjerne: 8 }

  /** @returns {boolean} sant hvis et himmelobjekt ble valgt. */
  function plukkHimmel() {
    if (!himmelListe.length) return false
    const w = core.renderer.domElement.clientWidth
    const h = core.renderer.domElement.clientHeight
    const fx = ((sisteNdc.x + 1) / 2) * w
    const fy = ((1 - sisteNdc.y) / 2) * h
    // Terskelen er i CSS-piksler og romslig: en finger er ~9 mm.
    const TERSKEL = 46

    // Himmelen følger kameraet, så en retning må projiseres FRA kameraets
    // posisjon. Radien er vilkårlig — det er retningen som betyr noe.
    const tilSkjerm = ({ azimut, hoyde }) => {
      const [wx, wy, wz] = horisontTilWorld(azimut, hoyde, 20000)
      const p = core.project(
        camera.position.x + wx, camera.position.y + wy, camera.position.z + wz,
      )
      return { x: p.x, y: p.y, bak: p.behind }
    }

    let best = null
    let bestAvstand = Infinity
    for (const o of himmelListe) {
      let d
      if (o.type === 'formasjon') {
        // Én projeksjon per stjerne i figuren — bare ved trykk, altså ~130
        // projeksjoner for hele himmelen. Gratis.
        d = naermesteTreff(fx, fy, (o.punkter ?? []).map(tilSkjerm), o.segmenter)
      } else {
        const p = tilSkjerm(o)
        if (p.bak) continue
        d = Math.hypot(p.x - fx, p.y - fy)
      }
      if (d > TERSKEL) continue
      // Punkt-mål foran figurer: trekk fra litt for dem, så de vinner et
      // uavgjort trykk. Nå som figuren treffes langs strekene er dette viktigere
      // enn før — månen står ofte oppå et stjernebilde.
      //
      // TO ULIKE FRADRAG, og det er ikke smak: en skive er et STORT mål man
      // sikter midt på (månen er 1,6° bred), mens en løs stjerne er én piksel
      // man sikter presist på. Fikk stjerna samme fradrag som månen, ville den
      // stjålet trykk fra en stjernebilde-strek den tilfeldigvis lå nær — og en
      // strek er det man ser og altså det man siktet på.
      const vektet = d - (VEKT_PX[o.type] ?? 0)
      if (vektet < bestAvstand) {
        bestAvstand = vektet
        best = o
      }
    }
    if (!best) return false
    velgHimmel(best)
    emit('himmel-valgt', { objekt: best })
    return true
  }

  /** Fremhev og se mot et himmelobjekt. Delt av trykk og valg fra lista. */
  function velgHimmel(o) {
    valgtHimmel = o ?? null
    // Både en formasjon og en enkeltstjerne fremheves av settValgt — den tar
    // {stjerner, linjer}, og en løs stjerne er ett indeks og ingen strek.
    const fremhev = o?.type === 'formasjon' || o?.type === 'stjerne' ? o : null
    core.settValgtFormasjon(fremhev)
    // KVITTERINGEN. Blikket står der fingeren var, mens svaret kommer i en pille
    // et helt annet sted — og var den alt synlig og sammenlagt (v6.3.11), er det
    // ingenting som beveger seg der man ser. Bølgene sier «det skjedde», og de
    // sier det PÅ legemet. Hvem som får dem avgjøres av skalRippe, ikke her.
    if (skalRippe(o)) core.startValgRipple(o)
    else core.stoppValgRipple()
    if (o) freeRig.seMot(o.azimut, o.hoyde)
    // Sola, månen, Mars, Jupiter og Saturn åpner en globe. Alt annet lukker den,
    // så man aldri sitter med en måne foran seg mens infokortet snakker om Orion.
    // core.aapneGlobe sier selv nei til legemer uten globe (Merkur, Venus,
    // stjernebilder), så porten står ETT sted — se harGlobe i himmelGlobe.js.
    if (o && (o.type === 'sol' || o.type === 'mane' || o.type === 'planet')) aapneGlobe(o)
    else lukkGlobe()
  }

  // ── Globene: månen, Mars, Jupiter, Saturn ─────────────────────────────────
  // Trykk på legemet (eller velg det i lista) og skiva vokser til en kule man
  // kan snurre. Man har IKKE reist dit: kula henger i legemets virkelige
  // himmelretning, med kveldens ekte skyggelinje, og kartet ligger under.
  //
  // Mens den står åpen eier fingeren KULA og ikke kameraet. Den frie riggen
  // skrus derfor av — ellers ville samme drag både snurret månen og panorert
  // kartet, og man fikk ingen av dem.
  let globeDrag = null

  function aapneGlobe(o) {
    // `legeme` er nøkkelen i HIMMELLEGEMER. Månen har id 'mane'; planetene har
    // 'planet:<id>' i himmellista, og globen vil ha id-en alene.
    const legeme = o.type === 'mane' ? 'mane' : String(o.id ?? '').replace(/^planet:/, '')
    if (!core.aapneGlobe({ ...o, legeme })) {
      // Legemet har ingen globe (Merkur, Venus). Da skal en globe som sto åpen
      // fra forrige valg lukkes — ellers står Mars framme mens kortet sier Venus.
      lukkGlobe()
      return
    }
    freeRig.setEnabled(false)
    emit('globe', {
      apen: true, legeme, navn: core.globeNavn, harTekstur: core.globeHarTekstur,
    })
  }

  function lukkGlobe() {
    if (!core.globeAapen) return
    core.lukkGlobe()
    globeDrag = null
    // Riggen tilbake bare der den skulle vært på: står en tur og spiller, er
    // det vogn-draget som eier fingeren (se armFreeRigIfIdle).
    if (!trip || camMode === 'free' || !playback?.playing) freeRig.setEnabled(true)
    emit('globe', { apen: false })
  }

  /**
   * Veien UT av et nærbilde: legg kula tilbake på himmelen og la viseren legge
   * kortet sammen.
   *
   * ÉN KILDE for de to inngangene — trykket utenfor kula, og knappen «Tilbake
   * til natthimmel» under den (v6.5.40). Knappen kom fordi gesten ikke er å
   * gjette: brukere trykket i stedet X-en oppe til høyre, som lukker HELE
   * 3D-visningen. Den forklarende teksten i kortet er fortsatt fjernet med vilje
   * (v6.3.3) — dette er en knapp, ikke en bruksanvisning.
   */
  function avsluttGlobe() {
    if (!core.globeAapen) return false
    lukkGlobe()
    emit('globe-avsluttet', { objekt: valgtHimmel })
    return true
  }

  const globeNed = (e) => {
    if (core.globeAapen) globeDrag = { x: e.clientX, y: e.clientY }
  }
  const globeFlytt = (e) => {
    if (!globeDrag || !core.globeAapen) return
    // Fortegnene: overflaten skal følge fingeren. Positiv rotasjon om Y flytter
    // punktet som vender mot kameraet mot HØYRE, og positiv om X flytter det
    // NED — så begge utslagene sendes videre som de er, i skjermens retning.
    core.dreiGlobe(e.clientX - globeDrag.x, e.clientY - globeDrag.y)
    globeDrag = { x: e.clientX, y: e.clientY }
  }
  const globeOpp = () => { globeDrag = null }

  function handleTap(e) {
    // Ble gesten et hold (fingeren lå stille og så seg rundt), var den ikke et
    // trykk. tapDispatcher godtar opptil 600 ms nede, holdet slår inn etter 320,
    // så uten dette ville et kort hold også valgt nåla man tilfeldigvis så mot.
    if (camMode === 'follow' && followRig?.holdConsumed) return
    // Står globen åpen, er et trykk veien ut. Et drag snurrer den (og blir aldri
    // et trykk, slop-terskelen tar det), så de to gestene kolliderer ikke.
    //
    // VALGET BEHOLDES (v6.3.5). Fram til da kalte dette `velgHimmel(null)`, som
    // nullstiller alt — og da lukket infokortet seg helt i det man forlot
    // nærbildet. Det forvirret: man er fortsatt på Saturn, man har bare lagt kula
    // tilbake på himmelen. Nå lukkes bare globen, og `globe-avsluttet` sier til
    // viseren at kortet skal LEGGES SAMMEN — ikke lukkes. Da står navnet igjen,
    // og «sett i fokus» i den minimerte pilla er veien tilbake etter panorering.
    if (core.globeAapen) { avsluttGlobe(); return }
    // Under vann finnes ingen nåler eller stier å trykke på.
    if (dykkTilstand) return
    if (treffDykkRing(e)) return
    const rect = core.renderer.domElement.getBoundingClientRect()
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(ndc, camera)
    sisteNdc = { x: ndc.x, y: ndc.y }

    // GPS-nåla først — «fly til meg». Med fersk forflytning (siste 5 min)
    // vinkles kameraet slik at man ser videre i sannsynlig bevegelsesretning.
    if (gps?.visible && raycaster.intersectObjects(gps.hitMeshes, false)[0]) {
      const p = gps.position
      highlight.hide()
      lookAt([p.x, p.y, p.z], { radiusM: 90, headingXY: movement.heading(Date.now()) })
      emit('fly-to-gps', {})
      return
    }

    // Nåler — de stikker opp av terrenget og er det mest presise målet.
    //
    // Bommer strålen, spør vi i SKJERMROM: et nålehode er en liten kule og
    // stammen er tynn, så det geometriske treffet er noen få piksler bredt, og
    // eieren meldte at det var vrient å treffe (v6.3.12). Terskelen er 34 px —
    // mindre enn himmelens 46, fordi nålene står tett og fordi en sti under
    // fingeren fortsatt skal kunne velges når man er i sti-modus.
    const NAAL_TERSKEL_PX = 34
    const rectW = core.renderer.domElement.clientWidth
    const rectH = core.renderer.domElement.clientHeight
    const fx = ((ndc.x + 1) / 2) * rectW
    const fy = ((1 - ndc.y) / 2) * rectH
    const visBru = (treff) => {
      poseForFeature = freeRig.hentPose?.() ?? null
      // Lyssøylen ville dekket broen, så den er bare for dem uten form.
      if (treff.bru.linje && core.levende) highlight.hide()
      else highlight.showAt(...treff.world)
      lookAt(treff.world, broSikt(treff.bru, [camera.position.x - treff.world[0], camera.position.z - treff.world[2]]))
      emit('feature', { feature: { ...bruFeature(treff.bru), type: 'bru' } })
    }
    const pin = pins.raycast(raycaster)
      ?? pins.naermesteISkjerm?.(core.project, fx, fy, NAAL_TERSKEL_PX)
    if (pin?.feature.detail?.bru) { visBru({ bru: pin.feature.detail.bru, world: pin.world }); return }
    if (pin) {
      // Posen FØR flyturen legges til side, så X-en på kortet kan angre både
      // fremhevingen og forflytningen (se angreFeature).
      poseForFeature = freeRig.hentPose?.() ?? null
      highlight.showAt(...pin.world)
      lookAt(pin.world, { radiusM: pin.radiusM })
      emit('feature', {
        feature: { ...pin.feature, type: featureType(pin.feature), ele: naalHoyde(pin.feature, hoydeVed) },
      })
      return
    }

    // Turens egne nåler: start, mål, vendepunkt, parkering, rasteplass.
    const wp = waypoints?.pick(raycaster)
    if (wp) {
      highlight.showAt(...wp.world)
      lookAt(wp.world, { radiusM: 70 })
      emit('feature', {
        feature: {
          name: wp.name,
          type: ['parkering', 'rast', 'sted'].includes(wp.kind) ? wp.kind : 'veipunkt',
          waypoint: wp.kind,
          ele: naalHoyde(coords.toSvg(wp.world[0], wp.world[2]), hoydeVed),
        },
      })
      return
    }

    // Ellers: traff vi terrenget, ser vi etter en sti der.
    const hit = raycaster.intersectObject(terrain.mesh, false)[0]
    // Selve broen er trykkbar når ingen sti kan være ment. En bro bak en ås
    // ligger lenger unna enn terrenget strålen traff.
    if (!trip && !pathsVisible && !core.erNatt) {
      const bro = naermesteBru(core.bruTrykk, core.project, fx, fy, { medSmaa: vekst > 0.5 })
      const unna = bro && camera.position.distanceTo(new Vector3(...bro.world))
      if (bro && (!hit || unna < hit.distance * 1.15 + 30)) { visBru(bro); return }
    }
    // BOMMET TERRENGET = trykket gikk i himmelen. Det er den eneste situasjonen
    // himmel-plukkingen kjører i, og derfor kan den per konstruksjon ikke stjele
    // et trykk fra en nål, en sti eller GPS-en — de er alle avklart over.
    if (!hit) return void plukkHimmel()
    // TRAFF TERRENGET — MEN OM NATTA LIGGER HIMMELEN LIKEVEL DER (v6.5.40).
    //
    // En stjerne rett over horisonten har silhuetten under seg, og bommet man
    // nedover, spiste terrenget trykket: bare den ØVRE halvdelen av flaten
    // virket, og sto stjerna oppå en fjellside virket den ikke i det hele tatt.
    // Eieren meldte det for de løse stjernene, som er de minste målene, men det
    // gjaldt hvert himmelobjekt nær horisonten.
    //
    // Gaten er NATTA og ikke en terskel: da er kurver, stier og nåler skjult
    // (se aapneStjernemodus i Viewer3D), så det eneste et terreng-trykk kan
    // gjøre er å melde at stiene er borte — mens himmelen er hele grunnen til at
    // man står her. Invarianten fra v6.0.0 holder: himmelen kan fortsatt ikke
    // stjele et trykk fra en nål, et veipunkt eller GPS-en, for de er avklart
    // over. Om DAGEN er rekkefølgen uendret, og det må den være — himmellista
    // ryddes ikke når natta slås av, så en dagshimmel bærer fortsatt objekter
    // ingen kan se.
    if (core.erNatt && plukkHimmel()) return
    const { x, y } = coords.toSvg(hit.point.x, hit.point.z)

    // Traff trykket en sti? Grafen bygges bare når svaret betyr noe — den
    // koster, og under en pågående tur er dette bare en forklaring.
    const stiUnder = () => {
      const rg = ensureGraph()
      return !!rg && !!walkStartAt(rg, [x, y], freeRig.cameraSvgXY(), { tolM: PATH_HIT_TOL_M })
    }

    // Står en PLANLAGT tur i visningen, skal et trykk i stinettet ikke bytte
    // den ut med en annen tur — da mister brukeren ruta si uten å ha bedt om det.
    if (trip) {
      if (trip.fixed && pathsVisible && stiUnder()) emit('tour-locked', {})
      return
    }
    // Med stinettet skjult starter et trykk ingen tur: man skal ikke bli tatt
    // med langs en sti man ikke kan se.
    if (!pathsVisible) {
      if (stiUnder()) emit('paths-hidden', { x, y })
      return
    }
    if (!startWalkAt(x, y)) emit('no-path', { x, y })
  }

  const taps = attachTapDispatcher(core.renderer.domElement, handleTap)
  {
    const el = core.renderer.domElement
    el.addEventListener('pointerdown', globeNed)
    el.addEventListener('pointermove', globeFlytt)
    el.addEventListener('pointerup', globeOpp)
    el.addEventListener('pointercancel', globeOpp)
  }

  // ---- Loop ----------------------------------------------------------------

  let lastProgressEmit = 0
  let sisteTrekkEmit = 0
  let sisteBlikkEmit = 0
  let disposedFlag = false

  Object.assign(hooks, {
    onResize(w, h) {
      paths.setResolution(w, h)
      innsjoVolum?.setResolution(w, h)
    },
    onFrame(dt, timeS) {
      if (reis) {
        reis.t += dt
        const k = Math.min(1, Math.max(0, (reis.t - 0.35) / (REIS_S - 0.35)))
        settReis(1 - (1 - k) ** 3)
        if (k === 1) { reis = null; settOppModell() }
      }
      if (leggNed) {
        leggNed.t += dt
        const k = Math.min(1, leggNed.t / NED_S)
        settReis(leggNed.fra * (1 - k) ** 2)
        if (k === 1 && !leggNed.meldt) { leggNed.meldt = true; emit('kart-klart', leggNed.blikk) }
      }
      const vekstMaal = treAndel({
        avstandM: freeRig.avstand,
        valgtNaal: highlight.group.visible,
        fri: camMode === 'free' && !dykkTilstand,
      })
      if (vekst !== vekstMaal) {
        const steg = reduserBevegelse() ? 1 : dt / 0.5
        vekst += Math.min(steg, Math.max(-steg, vekstMaal - vekst))
        core.settVekst(vekst)
      }
      if (reattachPending) attachCamera({ inherit: true, animate: false })

      if (trip && playback) {
        const dtMs = dt * 1000
        const varFerdig = playback.finished
        playback.tick(dt)
        const alongM = playback.alongM
        // Tok turen slutt midt i et POI-stopp, må holdet avsluttes: direktøren
        // fryses under (kjører bare mens turen spiller), så kortet ville ellers
        // stått igjen på skjermen for alltid. seek() kaller onExit.
        if (!varFerdig && playback.finished) {
          director.seek(alongM)
          armFreeRigIfIdle()
        }
        // Direktøren kjører BARE mens turen spiller (v4.8.5). Står visningen
        // pauset eller ferdig, skal ingen severdighet utløses — kameraet ville
        // ellers pendlet mellom POI-innramming og posisjonen turen stoppet på.
        const dir = playback.playing
          ? director.tick(alongM, dtMs)
          : { speedFactor: 1, state: director.state, active: director.active }
        playback.setSpeedFactor(dir.speedFactor)

        const p = tripLookup.at(alongM)
        tripMarker.setPosition(p[0], p[1], p[2])
        tripMarker.pulse(timeS)
        tripLine.setProgress(alongM)
        if (camMode === 'follow') followRig.update(dt, alongM)
        else freeRig.update(dt)

        tickJunctions(alongM)
      } else {
        freeRig.update(dt)
      }

      highlight.update(timeS, camera)
      gps?.update(timeS, camera)
      waypoints?.update(camera)
      core.updateAmbient(dt, timeS)
      pins.update(camera)
      oppdaterUnderVann(timeS * 1000)

      core.render()

      const nowMs = timeS * 1000
      pins.maybeDeclutter(nowMs)
      // Labels på globen: skjermkoordinater må ut hver gang kula har flyttet
      // seg, men en Vue-oppdatering pr frame er sløsing. 8/s er raskt nok til
      // at navnene henger med i draget.
      if (core.globeAapen && nowMs - sisteTrekkEmit > TREKK_EMIT_MS) {
        sisteTrekkEmit = nowMs
        emit('globe-trekk', { trekk: core.globeTrekkPaaSkjerm() })
      }
      // BLIKKRETNINGEN til himmelkompasset. Bare om natta — det er der kartet er
      // ute av bildet og retningene forsvinner. Samme takt som måne-labelene:
      // en Vue-oppdatering pr frame er sløsing, 8 i sekundet henger med i draget.
      //
      // Leses av KAMERAETS EGEN matrise og ikke av riggens vipp-tall: det er den
      // eneste kilden som er sann uansett hva riggen holder på med (animasjon,
      // hold, overgang), og et kompass som viser noe annet enn det man ser er
      // verre enn ingen.
      // FRA v6.3.2 EMITTES DEN I ALLE MODUSER, ikke bare om natta. Skyveknappen
      // på desktop viser blikkets høyde, og et håndtak som bare er sant om natta
      // er et håndtak som lyver om dagen. Takten er den samme, 8 i sekundet.
      if (nowMs - sisteBlikkEmit > TREKK_EMIT_MS) {
        sisteBlikkEmit = nowMs
        emit('blikk', blikkNaa())
      }
      if (nowMs - lastProgressEmit > PROGRESS_EMIT_MS) {
        lastProgressEmit = nowMs
        if (trip && playback) {
          const stats = playback.stats()
          const p = tripLookup.at(playback.alongM)
          emit('progress', {
            ...stats,
            walking: true,
            fixed: !!trip.fixed,
            detached: camMode === 'free',
            serOpp: camMode === 'free' && freeRig.himmelVipp > 0,
            elevM: coords.worldYToElev(p[1]) - 3,
          })
          if (stats.finished) emit('finished', stats)
        } else {
          emit('progress', {
            walking: false,
            autoRotating: freeRig.autoRotating,
            // Blikket er vippet opp i himmelen. Viseren bruker det til å si
            // hvordan man kommer tilbake — uten kart i bildet er det ikke
            // åpenbart at samme drag den andre veien er veien ned.
            serOpp: freeRig.himmelVipp > 0,
            elevM: coords.worldYToElev(camera.position.y),
          })
        }
      }
    },
    onContextLost: () => emit('context-lost', {}),
    onDead: () => emit('engine-dead', {}),
  })

  // Kryss gjelder bare genererte turer — en planlagt rute har ingen valg å ta.
  function tickJunctions(alongM) {
    if (!trip.junctions?.length) return
    const nextJ = trip.junctions[junctionIdx]
    // Meld fra om krysset i god tid før man er der, så brukeren rekker å
    // velge. Gjør de ingenting, går turen rett fram som planlagt.
    if (nextJ && alongM >= nextJ.alongM - JUNCTION_LEAD_M && activeJunction !== nextJ) {
      activeJunction = nextJ
      const rg = ensureGraph()
      emit('junction', { junction: rg ? { ...nextJ, options: kryssvalg(rg, nextJ) } : nextJ })
    }
    // Krysspause: stopp like før krysset så valget kan tas i ro. Gjelder
    // hvert kryss én gang — play etterpå betyr «fortsett rett fram».
    if (autoPauseJunctions && activeJunction && pausedJunction !== activeJunction
        && playback.playing && alongM >= activeJunction.alongM - JUNCTION_PAUSE_M) {
      pausedJunction = activeJunction
      playback.pause()
      armFreeRigIfIdle()
      emit('junction-pause', { junction: activeJunction })
    }
    if (nextJ && alongM > nextJ.alongM + JUNCTION_PAST_M) {
      junctionIdx++
      if (pausedJunction === nextJ) pausedJunction = null
      if (activeJunction === nextJ) {
        activeJunction = null
        emit('junction', { junction: null })
      }
    }
  }

  // Åpningsbildet: en tur står klar i følge-kameraet ved startpunktet.
  if (tour) {
    buildTripScene(
      { ...tour.route, fixed: true },
      { autoplay: false, animateCamera: false },
    )
    settRetningsvalg({ valg: planlagteRetninger(), valgt: 'fram', start: null })
  }

  const stedMaal = () => {
    const [x, y, z] = drapedWorld(dem, coords, sted.x, sted.y)
    const { vinkelFra } = sted
    const fra = Number.isFinite(vinkelFra) ? (vinkelFra * Math.PI) / 180 : null
    return {
      x, z, y: y + (sted.loft ?? 0), radiusM: sted.radiusM ?? STED_RADIUS_M,
      dirXZ: fra === null ? null : [Math.cos(fra), -Math.sin(fra)],
    }
  }

  // Kartet reiser seg: det åpner flatt, slik man nettopp så det i 2D.
  const fraKart = !tour && core.levende ? options.startBlikk : null
  if (fraKart) {
    const rolig = reduserBevegelse()
    if (!rolig) {
      reis = { t: 0 }
      settReis(0)
    }
    freeRig.aapneFraKart(fraKart, rolig ? 0 : REIS_S)
  } else if (!tour && core.levende && options.reis && !reduserBevegelse()) {
    reis = { t: 0 }
    settReis(0)
    freeRig.aapneOvenfra(REIS_S, sted && stedMaal())
  } else if (!tour && sted) {
    freeRig.visSted(stedMaal())
  }

  if (!tour && core.levende) {
    freeRig.settNedsveip((fra) => {
      if (trip || leggNed || core.globeAapen) return
      reis = null
      const tid = reduserBevegelse() ? 0 : NED_S
      const blikk = freeRig.leggNedMotKart(fra, tid)
      emit('kart-start')
      if (!tid) { emit('kart-klart', blikk); return }
      leggNed = { t: 0, fra: core.reis, blikk, meldt: false }
    })
  }

  loop.start()
  const landemerker = core.levende ? landemerkerPaaArket(meta) : []
  const alleHus = barrierFeatures
    .filter((f) => String(f.isomCode) === '521').map((f) => f.coordinates)
    .concat(bymasseHus)
  const hus = utenLandemerkehus(alleHus, landemerker)
  const beholdt = new Set(hus)
  const husUnder = alleHus.filter((h) => !beholdt.has(h))
  const avbrytTak = new AbortController()
  const tak = core.levende
    ? hentTak(velgHus(alleHus).map((h) => h.flate), meta, { signal: avbrytTak.signal })
      .catch((e) => { console.warn('[3D] Hushøydene uteble:', e); return null })
    : null
  // Bygges etter reisningen: dekodingen er det tyngste som skjer i 3D, og ville
  // hakket midt i kamerabevegelsen.
  function byggVentendeBruer() {
    if (!ventendeBruer || !modellKlar) return
    const liste = ventendeBruer
    ventendeBruer = null
    core.settBruer(liste).then((n) => { bruTall = n ?? bruTall })
      .catch((e) => console.warn('[3D] Broene uteble:', e))
  }
  function settOppModell() {
    setTimeout(() => {
      modellKlar = true
      byggVentendeBruer()
      core.settLandemerker(landemerker).then((n) => { landemerkeTall = n })
        .catch((e) => console.warn('[3D] Landemerkene uteble:', e))
      core.byggModell({ hus, husUnder, tak, onHus: (m) => { husTall = m }, voks: !reduserBevegelse() })
        .catch((e) => console.warn('[3D] Skog og hus uteble:', e))
    }, 60)
  }
  core.settVekst(0)
  if (!reis) settOppModell()
  emit('ready', { pathCount: pathFeatures?.length ?? 0, fixed: !!tour })

  return {
    // --- nåler ---
    setFeatures(list) { pins.setFeatures(utenVannNaler(list)) },
    setPinsVisible(v) {
      pins.setVisible(v)
      waypoints?.setPinsVisible(v)
      if (!v) highlight.hide()
    },
    /** @param {Set<string>|null} groups null = alle grupper */
    setPinGroups(groups) { pins.setGroups(groups) },

    // --- stinett ---
    setPathsVisible(v) {
      pathsVisible = !!v
      paths.setVisible(pathsVisible)
    },
    get hasPaths() { return !paths.isEmpty },

    // --- live GPS-posisjon ---
    setUserPosition,

    /** Innsjø-volumet, eller null: navnet viseren skriver og dybde-forsterkningen. */
    innsjo: innsjoPlan
      ? { navn: innsjo.navn ?? null, faktor: innsjoPlan.faktor, maksDybde: innsjo.maks ?? innsjoPlan.bunn.maksDybde }
      : null,
    /** Kan man dykke her (innsjø-volum med en bunn)? */
    get kanDykke() { return !!innsjoPlan?.dykk },
    /** Dykk ned til det dypeste punktet. */
    dykkNed(opts) { return dykkNed(opts) },
    /** Opp til overflaten igjen, og tilbake til innsjø-innrammingen. */
    dykkOpp(opts) { dykkOpp(opts) },
    /** Fra bunnen: gli til den bratteste veggen og stig langs berget. */
    dykketur(opts) { return startDykketur(opts) },
    /** Forlat stoppet ved største dyp uten å vente det ut. */
    fortsettDykk() {
      if (dykkTilstand !== 'tur' || freeRig.sekvensFase !== 'dyp') return
      freeRig.settPause(false)
      freeRig.hoppSteg()
      sendDykk(true)
    },
    /** Sett dykketuren på pause eller i gang igjen. */
    pauseDykketur(paa) {
      if (dykkTilstand !== 'tur') return
      freeRig.settPause(paa)
      sendDykk(true)
    },
    /** Svømmeturens tempo, 1 = normal. */
    settDykkeTempo(x) {
      if (!(x > 0)) return
      dykkTempo = x
      if (dykkTilstand === 'tur') freeRig.settTempo(x)
    },
    /** Fly tilbake til innsjøen. Under vann: opp først. */
    tilInnsjoen() {
      if (!innsjoVolum) return
      if (dykkTilstand) { dykkOpp({ redusert: reduserBevegelse() }); return }
      const { senter, radius } = innsjoVolum
      freeRig.flyTo(senter.x, senter.y, senter.z, { radiusM: Math.max(150, radius * 0.9) })
    },

    // --- kamera ---
    /** Fugleperspektiv over hele kartet. En planlagt tur beholdes. */
    overview() {
      highlight.hide()
      if (dykkTilstand) {
        dykkTilstand = null
        freeRig.settGulv(null)
        sendDykk(true)
      }
      // «Oversikt» er den ene knappen som alltid skal gi oversikt — da kan den
      // ikke etterlate en måne på 34° midt i bildet.
      velgHimmel(null)
      if (trip) {
        playback.pause()
        detachCamera()
        reattachPending = false
      }
      freeRig.resetToOverview()
    },
    get detached() { return camMode === 'free' },
    get autoRotating() { return freeRig.autoRotating },
    /** Radianer blikket er vippet opp over horisonten. 0 = ser i kartet. */
    get himmelVipp() { return freeRig.himmelVipp },

    /** Hvor kameraet ser NÅ, i grader. Se blikkNaa. */
    get blikk() { return blikkNaa() },
    /** Utvikler-bryter: løft månen over horisonten. Se astronomi.himmelFor. */
    settTvingHimmel(paa) { core.settTvingHimmel(paa) },

    /**
     * Vend blikket mot nord, i den høyden man alt står i.
     *
     * HØYDEN BEHOLDES med vilje: står man og ser på stjerner 50° oppe, skal et
     * trykk på kompasset snu en om — ikke også dra blikket ned i bakken. Det er
     * retningen man ba om, ingenting annet.
     */
    seMotNord() {
      freeRig.vendMotNord()
    },

    /**
     * Blikkets høyde, i GRADER, satt direkte. Skyveknappen på desktop.
     *
     * HVORFOR DEN FINNES: himmelvippen drives av et DRAG, og på desktop er
     * venstre museknapp satt om til panorering (se mouseButtons i freeRig) — så
     * bare høyre knapp roterer, og det er ingenting på skjermen som sier det.
     * Uten en kontroll kan man altså ikke løfte blikket til himmelen i det hele
     * tatt med mus, og hele stjernekikkeren er utilgjengelig. Gjelder ALL
     * 3D-visning, ikke bare natt.
     */
    settBlikkHoyde(grader) {
      if (!Number.isFinite(grader)) return
      freeRig.settBlikkHoyde((grader * Math.PI) / 180)
    },

    /**
     * Retningsrosa på desktop: begge blikkaksene i GRADER, satt direkte.
     *
     * HVORFOR VED SIDA AV settBlikkHoyde: den siste bor i vippe-regimet og kan
     * bare se OPP (se freeRig.settBlikkHoyde). Rosa skal også kunne tilte
     * landskapet ned til fugleperspektiv, altså under horisonten, og det er
     * orbitens jobb. `settBlikkRetning` eier begge regimene.
     *
     * @param {number|null} azimut grader fra nord; null = behold retningen
     * @param {number} hoyde grader over horisonten
     */
    settBlikkRetning(azimut, hoyde) {
      if (!Number.isFinite(hoyde)) return
      freeRig.settBlikkRetning(
        Number.isFinite(azimut) ? (azimut * Math.PI) / 180 : null,
        (hoyde * Math.PI) / 180,
      )
    },

    /** Avstand til blikkpunktet, i meter — zoom-skyvens område og avlesning. */
    get avstand() { return freeRig.avstand },
    avstandsGrenser() { return freeRig.avstandsGrenser() },
    settAvstand(meter) { freeRig.settAvstand(meter) },

    /**
     * Løft blikket opp i himmelen av seg selv — stjernemodus' åpningsbilde.
     *
     * HVORFOR EN EGEN INNGANG OG IKKE BARE seMot: retningen skal IKKE endres.
     * Brukeren står i oversiktsbildet og ser nordover; nattmodus skal løfte
     * blikket derfra, ikke snurre henne rundt først. Azimuten leses derfor av
     * riggen og sendes tilbake uendret.
     *
     * Bevegelsen er den samme brukeren selv gjør med fingeren, bare kjørt for
     * henne — det er hele poenget: neste gang vet hun at draget finnes.
     *
     * @param {number} [hoyde] radianer over horisonten
     */
    seOppMotHimmelen(hoyde = STJERNE_HOYDE) {
      freeRig.seMot(freeRig.blikkAzimut, hoyde, { tid: STJERNE_LOFT_S, ease: 'ut' })
    },

    /**
     * Hele inngangen til stjernemodus: still kameraet tilbake til oversikten,
     * og løft så blikket opp i himmelen derfra.
     *
     * HVORFOR RESETTEN ER MED (v6.4.0): man kommer nesten alltid til natt fra
     * dagmodus, etter å ha panorert rundt i terrenget — og da lå blikket der
     * turen tilfeldigvis endte, i en retning man ikke kjente. Med resetten
     * starter hver kveld likt: midt over kartet, med nesa mot NORD. Det er den
     * ene retningen man kan bygge en himmel ut fra, og den samme knappen
     * brukeren selv har nede til venstre.
     *
     * Asimuten leses av riggen ETTER resetten og sendes uendret inn i løftet:
     * oversiktsposen ER nordvendt, og å skrive 0 her ville vært det samme
     * faktumet lagret to steder.
     */
    apneStjernehimmel(hoyde = STJERNE_HOYDE) {
      highlight.hide()
      // Som «Oversikt»: står en tur og spiller, er det ikke turkameraet som
      // skal bære en stjernehimmel.
      if (trip) {
        playback.pause()
        detachCamera()
        reattachPending = false
      }
      freeRig.settOversiktStraks()
      freeRig.seMot(freeRig.blikkAzimut, hoyde, { tid: STJERNE_LOFT_S, ease: 'ut' })
    },

    /**
     * Hva som er valgbart på himmelen nå. Viseren regner lista (den kjenner
     * stedet og tida) og gir den hit, så trykk-plukkingen og søkefeltet aldri
     * kan ha ulike meninger om hva som er synlig.
     */
    setHimmelObjekter(liste) {
      himmelListe = Array.isArray(liste) ? liste : []
      // Forsvant det valgte ut av lista, skal ikke fremhevingen bli stående.
      if (valgtHimmel && !himmelListe.some((o) => o.id === valgtHimmel.id)) {
        velgHimmel(null)
      }
    },
    /** Velg fra lista (eller null for å rydde). Samme vei som et trykk. */
    velgHimmel,
    /**
     * Rett blikket mot det som ALLEREDE er valgt, uten å velge det på nytt.
     *
     * Egen inngang og ikke `velgHimmel(samme)`: det siste ville også åpnet globen
     * på nytt og skrevet fremhevingen om. Her er det bare kameraet som skal
     * flytte seg.
     *
     * HVORFOR DEN FINNES BARE I DEN MINIMERTE PILLA (v6.3.5): med kortet
     * sammenlagt og legemet tilbake i normal størrelse kan man panorere fritt —
     * og da er dette veien tilbake til det man så på. I det ÅPNE kortet har den
     * ingen jobb: et valg fra lista og et trykk i himmelen retter blikket dit
     * selv, så knappen sto der bare og tok plass i en header man leser i mørket.
     */
    fokuserHimmel() {
      if (!valgtHimmel) return false
      freeRig.seMot(valgtHimmel.azimut, valgtHimmel.hoyde)
      return true
    },
    get valgtHimmel() { return valgtHimmel },
    get globeAapen() { return core.globeAapen },
    lukkGlobe: lukkGlobe,
    /** Lukk globen OG legg kortet sammen — samme vei som et trykk utenfor. */
    avsluttGlobe,
    /** Navngitte hav og krater med skjermkoordinater. Kalles etter render. */
    globeTrekkPaaSkjerm: () => core.globeTrekkPaaSkjerm(),

    // --- turen ---
    get walking() { return !!trip },
    get isFixedTour() { return !!trip?.fixed },
    get tripLengthM() { return trip?.lengthM ?? 0 },
    get totalM() { return tripLookup?.totalM ?? 0 },
    play() {
      if (!playback) return
      settRetningsvalg(null)
      // Play NULLSTILLER kameraet til standard følge-pose: skrått bakfra, i
      // fugleperspektiv (v5.18.0). Fram til da arvet play perspektivet man sto
      // i, og det var riktig så lenge en avstikker var noe unntaksvis. Nå er
      // utforsking selve poenget underveis — man ser rundt seg, holder fingeren
      // nede, flyr til en nål — og da må play være den ENE forutsigbare veien
      // tilbake til «vis meg ruta». Glidningen er myk (enter animerer).
      attachCamera({ inherit: false, animate: true })
      playback.play()
      armFreeRigIfIdle()
    },
    pause() {
      playback?.pause()
      armFreeRigIfIdle()
    },
    restart() {
      if (!playback) return
      settRetningsvalg(null)
      // Som play: standard følge-pose ved starten av ruta. Avspillingen spoles
      // FØR kameraet festes, så glidningen sikter mot startpunktet og ikke mot
      // der man tilfeldigvis sto da man trykket.
      playback.restart()
      director.seek(0)
      attachCamera({ inherit: false, animate: true })
      armFreeRigIfIdle()
    },
    stopTrip() { endTrip() },
    gjenopptaTur,
    get harTurstopp() { return !!(trip?.fixed && tour?.routeFeatures?.length) },
    get spiller() { return !!playback?.playing },
    get retningsvalg() { return retningsvalg },
    velgRetning,
    snu,

    // Tidsakse-scrubbing: brukeren drar seg fram og tilbake langs turen.
    // Kameraet festes igjen (man navigerer i turen, da skal man se den), og
    // avspillingen forblir pauset når man slipper — som før.
    // Å dra i tidsaksen er å navigere I turen — da skal man se den, så kameraet
    // festes tilbake (med perspektivet man sto i) og følger dragingen.
    scrubStart() {
      playback?.pause()
      if (camMode === 'free') attachCamera({ inherit: true })
      armFreeRigIfIdle()
    },
    scrub(alongM) {
      if (!playback || !trip) return
      settRetningsvalg(null)
      playback.seek(alongM)
      director.seek(alongM)
      // Kryss-pekeren må flyttes med, ellers ville turen meldt kryss man alt
      // har dratt forbi — eller hoppet over dem man dro tilbake til.
      junctionIdx = 0
      while (junctionIdx < (trip.junctions?.length ?? 0)
        && trip.junctions[junctionIdx].alongM <= playback.alongM) junctionIdx++
      if (activeJunction) {
        activeJunction = null
        pausedJunction = null
        emit('junction', { junction: null })
      }
    },
    scrubEnd() { armFreeRigIfIdle() },
    setTimeScale(x) {
      currentTimeScale = x
      playback?.setTimeScale(x)
    },

    // --- kryss (genererte turer) ---
    setAutoPauseJunctions(v) { autoPauseJunctions = !!v },
    /** Velg en annen gren i krysset som er meldt aktivt. */
    chooseBranch(nodeId) {
      const rg = ensureGraph()
      if (!rg || !trip || trip.fixed || !activeJunction) return
      const next = rerouteAtJunction(rg, trip, activeJunction, nodeId)
      if (next === trip) return
      const alongM = playback.alongM
      activeJunction = null
      emit('junction', { junction: null })
      buildTripScene({ ...next, fixed: false }, { alongM, autoplay: true })
    },

    // --- severdigheter langs en planlagt tur ---
    setPoiStops(v) {
      poiStopsEnabled = !!v
      director.setEnabled(poiStopsEnabled)
      // Synk direktøren til der turen FAKTISK står (v4.8.5). Var POI-stopp av
      // under avspillingen, sto peker-indeksen urørt på 0 — slo man den så på
      // etter at turen var ferdig, spilte direktøren seg gjennom hele lista fra
      // starten mens posisjonen lå på mål.
      if (poiStopsEnabled && playback) director.seek(playback.alongM)
    },
    skipFeature() { director.skip() },

    /**
     * X-en på infokortet for en nål: angre HELE trykket (v6.3.12).
     *
     * Et trykk gjorde to ting — fremhevet nåla med en gul ring og fløy dit — og
     * kortet var det eneste som forsvant når man lukket det. Ringen ble stående
     * på en nål ingenting lenger fortalte om, og man sto igjen i et nærbilde man
     * ikke hadde bedt om å bli i. Nå settes begge tilbake.
     *
     * Posen settes bare tilbake om den ikke er rørt av noe annet siden: er man i
     * en tur, eller har man alt flydd videre til en annen nål, eier det siste
     * valget kameraet.
     */
    angreFeature() {
      highlight.hide()
      if (poseForFeature) {
        freeRig.settPose?.(poseForFeature)
        poseForFeature = null
      }
    },

    // --- delt verden ---
    setModellVisible: (v) => core.setModellVisible(v),
    settBruer(liste) { ventendeBruer = liste; byggVentendeBruer() },
    setBruerVisible: (v) => core.setBruerVisible(v),
    /** Landemerkene på arket: id, navn og sted i arkets meter. */
    landemerker: landemerker.map(({ id, navn, kort, x, y }) => ({ id, navn, kort, x, y })),
    settSnurr: (v) => freeRig.settSnurr(v),
    setLandemerkerVisible: (v) => core.setLandemerkerVisible(v),
    settSoltid: (dato) => core.settSoltid(dato),
    settFjellRundt: (rundt) => core.settFjellRundt(rundt),
    get levende() { return core.levende },
    setContoursVisible: (v) => core.setContoursVisible(v),
    get contoursVisible() { return core.contoursVisible },
    setNightMode: (on) => core.setNightMode(on),
    // Værpreg fra lib/tour3d/vaerHimmel.js. null = standard-himmelen.
    setVaer: (preg) => core.setVaer(preg),
    setNordlys: (preg) => core.setNordlys(preg),
    get nordlysStyrke() { return core.nordlysStyrke },
    get nordlysGardiner() { return core.nordlysGardiner },

    on: (event, cb) => {
      if (!listeners.has(event)) listeners.set(event, new Set())
      listeners.get(event).add(cb)
    },
    off: (event, cb) => listeners.get(event)?.delete(cb),
    resize: () => core.resize(),
    get state() {
      return playback
        ? { ...playback.stats(), walking: true, fixed: !!trip?.fixed, detached: camMode === 'free' }
        : { walking: false }
    },
    dispose() {
      if (disposedFlag) return
      disposedFlag = true
      taps.dispose()
      {
        const el = core.renderer.domElement
        el.removeEventListener('pointerdown', globeNed)
        el.removeEventListener('pointermove', globeFlytt)
        el.removeEventListener('pointerup', globeOpp)
        el.removeEventListener('pointercancel', globeOpp)
      }
      teardownTrip()
      freeRig.dispose()
      pins.dispose()
      listeners.clear()
      avbrytTak.abort()
      core.dispose()
    },
  }
}

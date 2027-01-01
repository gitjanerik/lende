// Den FRIE kamerariggen: orbit rundt kartet, med en åpningspose som viser hele
// utsnittet nordover fra god høyde, og en meget langsom rotasjon som gir liv i
// bildet til brukeren tar over.
//
// Rotasjonen stopper ved FØRSTE berøring og kommer ikke tilbake av seg selv —
// et kamera som begynner å snurre igjen mens man studerer en fjellside er
// irriterende, ikke elegant. «Oversikt»-knappen er veien tilbake, og den
// starter rotasjonen på nytt fordi brukeren da eksplisitt ba om oversikten.
//
// Riggen er også kameraets LØSNEDE tilstand under en tur: står turen stille,
// armeres den (`arm`) med turpunktet som blikkpunkt, og første gest gjør at
// brukeren tar over (`onTakeOver`). Terrengklaringen, innrammingen og
// overgangstiden deles med følge-riggen (cameraRigs.js).

import { blikkTilAvstand, avstandTilBlikk, tolkToFingre, KART_VIPP } from '../vippBro.js'
import { Vector3, Quaternion, Matrix4, MOUSE, Euler } from 'three'
import {
  terrainYAt, terrainFloorY, clearSightLine, easeInOutCubic, framePose, TRANSITION_S,
} from './cameraRigs.js'

// ≈ 5 minutter per omdreining ved 60 fps. OrbitControls' egen default (2.0)
// er 30 sekunder — det leses som en skjermsparer, ikke som et kart som lever.
const AUTO_ROTATE_SPEED = 0.2

// Hvor lavt orbiten selv slipper kameraet: 89° fra senit er et praktisk
// vannrett blikk med horisonten midt i bildet. Videre opp er ikke OrbitControls'
// jobb — den ser alltid PÅ blikkpunktet, og et blikkpunkt over kameraet finnes
// ikke i en orbit. Derfor himmelvippen under.
const POLAR_MAKS = (89 * Math.PI) / 180
// Så nær taket at vi regner orbiten som klampet. Dempingen (enableDamping) gjør
// at den nærmer seg asymptotisk, så en eksakt sammenlikning ville aldri slått til.
const TAK_SLARK = 0.02
const SVEIP_MS = 350
const SVEIP_PX = 60
// Hvor langt opp man kan vippe: 75°, altså nesten rett opp i senit. Resten av
// veien ville gitt et bilde uten et eneste holdepunkt.
export const HIMMEL_VIPP_MAKS = (75 * Math.PI) / 180
// Hvor lang en «se mot»-sving tar. Kort nok til at det ikke føles som venting,
// langt nok til at man beholder retningssansen — flytter blikket seg momentant,
// mister man hvor på himmelen man var.
const BLIKK_TID_S = 0.9

// Ease-OUT: full fart fra første frame, og bremser inn i målet. Brukt når
// kameraet løfter blikket av seg selv (stjernemodus) — der skal bevegelsen
// starte umiddelbart, så man ser HVA som skjer, og legge seg mykt til ro. Den
// symmetriske easeInOutCubic er riktig når brukeren ba om flyttingen; her ba
// hun bare om natt.
const easeOutCubic = (t) => 1 - (1 - t) ** 3

// Hvor fort orbiten synker tilbake når terrenget under kameraet faller bort.
// λ = 1,6 gir ~1 sekund. Bare NEDOVER: se loftSteg.
const LOFT_DEMPING = 1.6

/**
 * Neste verdi for terrengløftet — HARDT OPP, MYKT NED, og asymmetrien er hele
 * regelen.
 *
 * Opp skjer i samme frame som behovet oppstår: å være inne i en fjellside i så
 * mye som ett bilde er nettopp feilen løftet finnes for. Ned dempes, fordi
 * gulvet følger terrenget under kameraet — panorerer man ut over en kant, ville
 * et hardt fall gitt et rykk i bildet av at bakken forsvant, ikke av at man
 * gjorde noe.
 *
 * Ren funksjon: dette er tallet som avgjør om kameraet står trygt, og det er
 * lettere å holde fast i en test enn i en frame-løkke.
 *
 * @param {number} forrige løftet i forrige frame, i world-meter
 * @param {number} behov hvor mye som trengs NÅ (0 = ingenting)
 * @param {number} dt sekunder siden forrige frame
 * @returns {number}
 */
export function loftSteg(forrige, behov, dt, lambda = LOFT_DEMPING) {
  const f = Number.isFinite(forrige) && forrige > 0 ? forrige : 0
  const b = Number.isFinite(behov) && behov > 0 ? behov : 0
  if (b >= f) return b
  if (!Number.isFinite(dt) || dt <= 0) return f
  return f + (b - f) * (1 - Math.exp(-lambda * dt))
}

/**
 * Hvilken orbit-asimut og himmelvipp som får blikket til å peke mot et punkt på
 * himmelen. Ren funksjon, fordi det er her fortegnene kan gå galt.
 *
 * Orbiten ser alltid PÅ blikkpunktet, så kameraet må stå på MOTSATT side av
 * retningen man vil se. Og orbiten kan ikke løfte blikket over horisonten i det
 * hele tatt (se POLAR_MAKS), så all høyde over den går inn i vippen.
 *
 * Scenen har nord = −Z og øst = +X. three sin spherical måler theta som
 * atan2(x, z) på OFFSET-vektoren kamera − blikkpunkt.
 *
 * @param {number} azimut radianer fra nord mot øst
 * @param {number} hoyde radianer over horisonten
 * @returns {{theta: number, vipp: number}}
 */
/**
 * Orbitens theta → himmel-azimut. INVERSEN av `blikkMot`s theta-regning.
 *
 * Den er sin egen inverse (en speiling), og det er verdt å si fordi det ser ut
 * som en tilfeldighet: samme uttrykk brukt begge veier. Trengs for å løfte
 * blikket UTEN å dreie det — stjernemodus skal se opp i den retningen brukeren
 * allerede står i, ikke snurre til nord først.
 *
 * @param {number} theta radianer
 * @returns {number} azimut i radianer, 0 = nord
 */
export function azimutFraTheta(theta) {
  return Math.atan2(-Math.sin(theta), Math.cos(theta))
}

/**
 * Kamera-forskyvning fra blikkpunktet for gitt radius og orbit-vinkler.
 *
 * Ren, og eksportert for TEST: konvensjonen er three sin egen
 * (`Spherical.setFromVector3`), og et ombyttet fortegn her ville sendt kameraet
 * til motsatt side av himmelen uten at noe kastet. `orbitPosisjon` mot three sin
 * Spherical er derfor egen test.
 *
 * @param {number} radius
 * @param {number} theta asimut, radianer
 * @param {number} phi polarvinkel fra +Y, radianer
 * @returns {[number, number, number]}
 */
export function orbitPosisjon(radius, theta, phi) {
  return [
    radius * Math.sin(phi) * Math.sin(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.cos(theta),
  ]
}

export function vippForHoyde(hoyde) {
  // Orbiten står på taket sitt; resten er vippens. Taket gir et blikk
  // (90° − POLAR_MAKS) UNDER horisonten, så det må legges til.
  const fraTaket = Math.PI / 2 - POLAR_MAKS
  return Math.max(0, Math.min(HIMMEL_VIPP_MAKS, hoyde + fraTaket))
}

// Hvor bratt NED orbiten slipper kameraet når blikket skal under horisonten.
// Ikke 0: en orbit rett over blikkpunktet er degenerert — asimuten mister
// mening, og OrbitControls' egen oppvektor kan vippe kameraet rundt.
const POLAR_MIN_BLIKK = (5 * Math.PI) / 180

/**
 * Orbitens polarvinkel for en ønsket blikkhøyde.
 *
 * TO REGIMER, OG GRENSA ER TAKET. Over horisonten — og det ene graden under
 * taket rekker — står orbiten stille i POLAR_MAKS og VIPPEN bærer høyden
 * (se vippForHoyde). Under det kan ikke vippen hjelpe: den går bare oppover.
 * Da er det ORBITEN som må bære blikket, ved å heve kameraet og se ned på
 * blikkpunktet — nøyaktig den bevegelsen man gjør når man drar for å se kartet
 * ovenfra.
 *
 * Geometrien: kameraet står i polarvinkel φ fra senit og ser MOT blikkpunktet,
 * så blikkets høyde er −(π/2 − φ). Altså φ = π/2 + høyde for en negativ høyde.
 *
 * Den finnes fordi SOLA (v6.5.6) er det ene himmellegemet som står under
 * horisonten når man mest sannsynlig ser etter den: om natta er den under føttene
 * dine, altså under terrengarket. Uten dette ville et valg i søkelista rettet
 * blikket mot horisonten og latt sola stå utenfor skjermen.
 *
 * @param {number} hoyde radianer over horisonten (negativ = under)
 * @returns {number} polarvinkel i radianer
 */
export function polarForHoyde(hoyde) {
  if (!Number.isFinite(hoyde)) return POLAR_MAKS
  const phi = Math.PI / 2 + hoyde
  if (phi >= POLAR_MAKS) return POLAR_MAKS
  return Math.max(POLAR_MIN_BLIKK, phi)
}

/**
 * Hvilke blikkhøyder riggen FAKTISK kan levere, i grader.
 *
 * Avledet av POLAR_MAKS og HIMMEL_VIPP_MAKS og ikke skrevet av: en skyveknapp
 * med et annet område enn riggen har, ender i et håndtak som står stille i
 * endene og en bruker som tror kontrollen er ødelagt.
 */
/**
 * HELE området riggen kan levere, ned til fugleperspektivet.
 *
 * FORSKJELLEN FRA `blikkHoydeGrenser` ER REGIMET, ikke en strammere klamp:
 * skyveknappen (`settBlikkHoyde`) bor i VIPPE-regimet, som bare går oppover, og
 * kan derfor ikke komme under horisonten i det hele tatt. Retningsrosa går
 * gjennom `settBlikkRetning`, som eier begge regimene — og da er det ORBITEN som
 * bærer blikket nedover, ned til POLAR_MIN_BLIKK. Det er den bevegelsen «tilt»
 * betyr på et kart: fra rett ovenfra til vannrett.
 */
export function blikkHoydeGrenserFullt() {
  const grad = 180 / Math.PI
  const fraTaket = Math.PI / 2 - POLAR_MAKS
  return {
    minGrader: Math.round((POLAR_MIN_BLIKK - Math.PI / 2) * grad),
    maksGrader: Math.round((HIMMEL_VIPP_MAKS - fraTaket) * grad),
  }
}

export function blikkHoydeGrenser() {
  const grad = 180 / Math.PI
  const fraTaket = Math.PI / 2 - POLAR_MAKS
  // HELE GRADER, og det er ikke kosmetikk. Regnestykket gir flyttall-støy
  // (−0,9999999999999887 og 74,00000000000001), og en <input type="range"> med
  // step=1 og et brøkete `min` har da INGEN stopp på et helt tall: hvert steg
  // ligger en brøkdel unna, den viste avrundede verdien matcher ikke input-ens
  // egen, og Playwright avviser en heltallsverdi som «Malformed value». Røyken
  // fanget det; en bruker ville sett en teller som ikke stemmer med håndtaket.
  return {
    minGrader: Math.round(-fraTaket * grad),
    maksGrader: Math.round((HIMMEL_VIPP_MAKS - fraTaket) * grad),
  }
}

export function blikkMot(azimut, hoyde) {
  // Ønsket blikkretning: (sin A, sin h, −cos A). Offset er den motsatte.
  const theta = Math.atan2(-Math.sin(azimut), Math.cos(azimut))
  // `polar` er POLAR_MAKS for alt som er oppe — da er det vippen som gjelder, og
  // kallstedet rører ikke orbiten. Er den lavere, er målet under horisonten og
  // orbiten bærer blikket i stedet. Se polarForHoyde.
  return { theta, vipp: vippForHoyde(hoyde), polar: polarForHoyde(hoyde) }
}

/**
 * Ett steg av himmelvippen, som ren funksjon — det er her regelen bor.
 *
 * Gesten er en FORTSETTELSE av orbiten, ikke en ny modus: står orbiten på taket
 * og fingeren dras videre i samme retning, går utslaget inn i vippen. Dras den
 * tilbake, spises vippen opp FØR orbiten får bevege seg igjen. Én finger som
 * fortsetter forbi horisonten vipper altså blikket opp i himmelen, og samme
 * finger tilbake lander deg i kartet.
 *
 * `utslag` er i VIPPENS retning og ikke i skjermens: positivt = mot himmelen.
 * Oversettelsen fra fingerens dy bor på kallstedet, som er der OrbitControls'
 * eget fortegn hører hjemme.
 *
 * @param {number} vipp     nåværende vipp i radianer (0 = ser mot horisonten)
 * @param {number} utslag   piksler i vippens retning; positivt = mot himmelen
 * @param {boolean} paaTaket om orbiten står i POLAR_MAKS
 * @param {number} radPrPiksel  samme følsomhet som orbitens egen rotasjon
 * @returns {number} ny vipp
 */
export function himmelVippSteg(vipp, utslag, paaTaket, radPrPiksel) {
  if (!Number.isFinite(utslag) || utslag === 0) return vipp
  // Mot himmelen: bare når orbiten ikke har mer å gi. Uten den betingelsen ville
  // hvert drag både vippet himmelen og tiltet kartet, og de to bevegelsene hadde
  // lagt seg oppå hverandre.
  if (utslag > 0) {
    if (!paaTaket) return vipp
    return Math.min(HIMMEL_VIPP_MAKS, vipp + utslag * radPrPiksel)
  }
  // Tilbake ned: bare så langt vippen rekker. Resten er orbitens.
  if (vipp <= 0) return 0
  return Math.max(0, vipp + utslag * radPrPiksel)
}

const _q = new Quaternion()
const _m4 = new Matrix4()
const _up = new Vector3(0, 1, 0)
function quatLookingAt(pos, look) {
  _m4.lookAt(pos, look, _up)
  return _q.setFromRotationMatrix(_m4).clone()
}

/**
 * @param {{camera:object, dem:object, coords:object, domElement:HTMLElement,
 *          autoRotate?: boolean, enabled?: boolean}} arg
 *   autoRotate  false når 3D åpnes med en tur: kameraet står i følge-riggen,
 *               og en snurrende oversikt ville bare vært et blaff før turen.
 */
export async function createFreeRig({ camera, dem, coords, domElement, autoRotate = true, enabled = true }) {
  const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
  const controls = new OrbitControls(camera, domElement)
  controls.enableDamping = true
  controls.maxPolarAngle = POLAR_MAKS
  controls.minDistance = 50
  // Rikelig takhøyde for fugleperspektiv — hele kartet skal kunne rammes inn
  // med god margin uansett hvor avlangt utsnittet er.
  controls.maxDistance = 3 * Math.max(coords.widthM, coords.heightM)
  controls.autoRotate = autoRotate
  controls.autoRotateSpeed = AUTO_ROTATE_SPEED
  controls.enabled = enabled
  // Desktop: venstre-drag PANORERER kartet — det er det man forventer av et
  // kart, og OrbitControls' default (venstre = rotér, panorering gjemt på
  // høyre musetast) gjorde at kameraposisjonen ikke lot seg flytte i praksis.
  // Høyre-drag roterer, hjulet zoomer. Touch-oppsettet røres ikke (mobil
  // fungerer som før: én finger roterer, to fingre panorerer/zoomer).
  controls.mouseButtons = { LEFT: MOUSE.PAN, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.ROTATE }
  // Panorér langs bakkeplanet, ikke skjermplanet — kartet skal gli under
  // kameraet, ikke drive opp i himmelen.
  controls.screenSpacePanning = false

  let transition = null
  let userTook = false
  let takeOverCb = null
  let takeOverCancelCb = null
  // Egne, programmatiske kall til controls.update() sender også 'change'.
  // Flagget skiller dem fra brukerens egne bevegelser.
  let quiet = false
  // Pågående gest: OrbitControls melder 'start' på pointerdown, 'change' først
  // når update() faktisk flytter kameraet. Et TRYKK gir start+end uten change —
  // da var det ikke et kamera-drag, og turen skal ikke bli løsnet av det.
  let gesture = null
  // Himmelvippen: hvor mange radianer blikket er løftet OVER orbitens eget tak.
  // 0 = kameraet ser dit OrbitControls peker det. Se himmelVippSteg for regelen.
  let himmelVipp = 0
  // Pågående «se mot»-animasjon: { fraTheta, tilTheta, fraVipp, tilVipp, t }.
  // Egen mekanisme og ikke `transition`, som animerer POSISJON og kvaternion mot
  // en pose — den ville kjempet mot vippen om den fikk styre begge.
  let blikkAnim = null
  // Orbitens polarvinkel er FROSSET mens vippen er i bruk, ellers ville et drag
  // både vippet himmelen og tiltet kartet. Asimuten er fortsatt fri — man skal
  // kunne se rundt seg på himmelen.
  let polarLast = false
  // TERRENGLØFTET: hvor mange world-meter hele orbiten er hevet over den posen
  // brukeren selv har dratt fram. Se `hevOverTerreng` — det er en STIV
  // FORFLYTNING av kamera OG blikkpunkt, ikke en ny vinkel, så retning, tilt og
  // avstand er fortsatt nøyaktig brukerens egne.
  let terrengLoft = 0
  // Gulvet kan byttes (innsjø-dykket: den senkede bunnen). null = terrengets.
  let gulvFn = null
  // Under vann ser man seg rundt fra ett punkt; orbiten står da med blikkpunktet
  // en meter foran kameraet, og vippen er av.
  let underVann = false
  // Pågående kamerabane (spillSekvens): steg med pose, tid og fase.
  let sekvens = null
  // Fritt blikk under en bane: et utslag brukeren drar fram OPPÅ banens eget
  // blikk. Det glir tilbake en stund etter at fingeren er løftet, så banen
  // fortsatt viser det den skal vise.
  const blikkUtslag = { az: 0, h: 0, sidenSlipp: 0 }
  let blikkDrag = null
  const listeners = []

  const on = (target, event, fn, opts) => {
    target.addEventListener(event, fn, opts)
    listeners.push([target, event, fn, opts])
  }

  const quietUpdate = () => {
    quiet = true
    controls.update()
    quiet = false
  }

  /**
   * Sett orbitens polar- og/eller asimutvinkel.
   *
   * HVORFOR EN EGEN FUNKSJON: OrbitControls i three 0.185 har `getPolarAngle`
   * og `getAzimuthalAngle`, men INGEN settere — de finnes bare i noen forks, og
   * `controls.setPolarAngle(...)` kaster «is not a function». Det gikk gjennom
   * hele enhetstest-suiten og bygget, og ble fanget av røyktesten i CI: 3D
   * krever WebGL, så ingen test som ikke kjører en nettleser ser det.
   *
   * Vi setter i stedet vinklene slik kontrollen selv LESER dem — ved å plassere
   * kameraet i sfæriske koordinater rundt blikkpunktet. Konvensjonen er three
   * sin egen (Spherical.setFromVector3): x = r·sinφ·sinθ, y = r·cosφ,
   * z = r·sinφ·cosθ. `controls.update()` leser posisjonen tilbake inn i sin
   * egen tilstand, så ingen private felt røres.
   *
   * @param {{theta?: number, phi?: number, radius?: number, oppdater?: boolean}} arg
   *   radius i meter fra blikkpunktet; utelatt = behold avstanden man står i.
   *   oppdater=false når kalleren kjører controls.update() rett etterpå selv —
   *   dempingen skal ikke tikke to ganger i samme frame.
   */
  const settOrbitVinkler = ({ theta, phi, radius, oppdater = true } = {}) => {
    const r = Number.isFinite(radius) && radius > 0
      ? radius
      : camera.position.distanceTo(controls.target) || 1
    const t = Number.isFinite(theta) ? theta : controls.getAzimuthalAngle()
    const f = Number.isFinite(phi) ? phi : controls.getPolarAngle()
    const [dx, dy, dz] = orbitPosisjon(r, t, f)
    camera.position.set(
      controls.target.x + dx, controls.target.y + dy, controls.target.z + dz,
    )
    if (oppdater) quietUpdate()
  }

  // Første interaksjon slår av rotasjonen. `controls.autoRotate` settes også
  // av OrbitControls' egen 'start', men vi vil fange hjul og berøring før
  // dempingen rekker å flytte noe.
  const stopAuto = () => {
    // En pågående «se mot» skal gi seg straks brukeren rører kameraet selv;
    // ellers drar animasjonen blikket ut av fingeren.
    blikkAnim = null
    if (!controls.autoRotate) return
    controls.autoRotate = false
    userTook = true
  }
  on(domElement, 'pointerdown', stopAuto)
  on(domElement, 'wheel', stopAuto, { passive: true })
  // Brukeren tar over kameraet. Meldingen går på 'start' (pointerdown) fordi
  // OrbitControls samler dragets utslag der og først bruker det i update() —
  // ventet vi på bevegelse, ville scenen ikke rukket å gi riggen kameraet, og
  // første drag blitt borte. Var gesten et rent trykk, meldes det som avbrutt
  // like etter, og scenen fester kameraet tilbake til turen.
  on(controls, 'start', () => {
    gesture = { moved: false }
    userTook = true
    takeOverCb?.()
  })
  on(controls, 'change', () => {
    if (!quiet && gesture) gesture.moved = true
  })
  on(controls, 'end', () => {
    const g = gesture
    gesture = null
    if (g && !g.moved) takeOverCancelCb?.()
  })

  // ── Himmelvippen ────────────────────────────────────────────────────────────
  // OrbitControls eksponerer ikke dragets utslag, så vi sporer det selv. Vi kan
  // ikke hindre den fra å konsumere samme pointermove — derfor FRYSER vi
  // polarvinkelen (min = maks) så lenge vippen er i bruk, framfor å forsøke å
  // trekke bevegelsen fra i etterkant.
  const nedePekere = new Set()
  let dragY = null

  function settPolarLast(paa) {
    if (paa === polarLast) return
    polarLast = paa
    controls.minPolarAngle = paa ? POLAR_MAKS : 0
  }

  // Er dette en ROTASJONS-gest? På berøring er én finger rotasjon og to er
  // panorering/zoom (OrbitControls' eget oppsett). På mus er venstre PANORERING
  // i denne appen — se mouseButtons over — så bare høyre knapp roterer.
  const erRotasjon = (e) => (e.pointerType === 'touch'
    ? nedePekere.size === 1
    : (e.buttons & 2) !== 0)

  on(domElement, 'pointerdown', (e) => {
    nedePekere.add(e.pointerId)
    dragY = e.clientY
    if (sekvens?.friBlikk && !blikkDrag) {
      blikkDrag = { id: e.pointerId, x: e.clientX, y: e.clientY }
      domElement.setPointerCapture?.(e.pointerId)
    }
  })
  // Et raskt sveip ned med to fingre legger kartet flatt igjen. Et rolig drag
  // med to fingre er panorering og skal forbli det.
  const berorte = new Map()
  let sveip = null
  let paaNedsveip = null
  on(domElement, 'pointerdown', (e) => {
    if (e.pointerType !== 'touch') return
    berorte.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (berorte.size !== 2) { sveip = null; return }
    const [[a, pa], [b, pb]] = [...berorte]
    // Under en flytur er blikkpunktet ikke flyttet ennå; da gjelder posen den ender i.
    const pose = transition
      ? { pos: transition.toPos.clone(), target: transition.toTarget.clone() }
      : { pos: camera.position.clone(), target: controls.target.clone() }
    sveip = { a, b, pa, pb, t: e.timeStamp, pose }
  })
  on(domElement, 'pointermove', (e) => {
    if (berorte.has(e.pointerId)) berorte.set(e.pointerId, { x: e.clientX, y: e.clientY })
  })
  const slippBerorte = (e) => {
    const s = sveip
    if (s && e.type === 'pointerup' && (e.pointerId === s.a || e.pointerId === s.b)) {
      sveip = null
      const a = berorte.get(s.a), b = berorte.get(s.b)
      const vei = Math.min(a.y - s.pa.y, b.y - s.pb.y)
      if (controls.enabled && !sekvens && !underVann
        && e.timeStamp - s.t < SVEIP_MS && vei > SVEIP_PX
        && tolkToFingre(s.pa, s.pb, a, b) === 'ned') paaNedsveip?.(s.pose)
    }
    berorte.delete(e.pointerId)
  }
  on(domElement, 'pointerup', slippBerorte)
  on(domElement, 'pointercancel', (e) => { sveip = null; slippBerorte(e) })

  const slippPeker = (e) => {
    nedePekere.delete(e.pointerId)
    if (!nedePekere.size) dragY = null
    if (blikkDrag?.id === e.pointerId) { blikkDrag = null; blikkUtslag.sidenSlipp = 0 }
  }
  // «Grip vannet», som under vann ellers: drag mot høyre ser til venstre,
  // drag ned ser opp.
  on(domElement, 'pointermove', (e) => {
    if (!blikkDrag || e.pointerId !== blikkDrag.id || !sekvens?.friBlikk) return
    const k = (1.2 * Math.PI) / (domElement.clientHeight || 1)
    vriBlikk(-(e.clientX - blikkDrag.x) * k, (e.clientY - blikkDrag.y) * k)
    blikkDrag.x = e.clientX
    blikkDrag.y = e.clientY
  })
  if (typeof window !== 'undefined') on(window, 'keydown', (e) => {
    if (!sekvens?.friBlikk || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.target?.closest?.('input, textarea, select')) return
    const steg = PILSTEG[e.key]
    if (!steg) return
    e.preventDefault()
    vriBlikk(steg[0], steg[1])
    blikkUtslag.sidenSlipp = 0
  })
  on(domElement, 'pointerup', slippPeker)
  on(domElement, 'pointercancel', slippPeker)

  on(domElement, 'pointermove', (e) => {
    if (dragY === null || !controls.enabled || transition || underVann || sekvens) { dragY = e.clientY; return }
    const dy = e.clientY - dragY
    dragY = e.clientY
    if (!erRotasjon(e)) return
    // Samme følsomhet som orbitens egen polarrotasjon: 2π over elementets høyde
    // (OrbitControls' rotateUp). Da fortsetter bevegelsen i akkurat samme tempo
    // over horisonten som under den, og overgangen kjennes ikke.
    const h = domElement.clientHeight || 1
    const radPrPiksel = (2 * Math.PI * controls.rotateSpeed) / h
    const paaTaket = controls.getPolarAngle() >= POLAR_MAKS - TAK_SLARK
    // FORTEGNET, og det var feil i første utgave — røyktesten fanget det.
    // OrbitControls gjør `phi -= 2π·dy/h` (rotateUp), så et drag OPPOVER
    // (dy < 0) ØKER polarvinkelen og senker blikket mot horisonten, mens et
    // drag nedover løfter kameraet til fugleperspektiv. Retningen som
    // fortsetter forbi horisonten er altså OPPOVER, og vippens utslag er −dy.
    const ny = himmelVippSteg(himmelVipp, -dy, paaTaket, radPrPiksel)
    if (ny === himmelVipp) return
    himmelVipp = ny
    settPolarLast(himmelVipp > 0)
  })

  /** Tilbake til et blikk langs orbitens egen retning. */
  function nullstillVipp() {
    himmelVipp = 0
    blikkAnim = null
    settPolarLast(false)
  }

  /**
   * KAMERAET SKAL ALDRI STÅ UNDER TERRENGET — heller ikke i utforskermodus.
   *
   * Følge-riggen har alltid løftet kameraet over bakken; det er den som gjør at
   * man ikke havner inne i fjellsida når stien går bratt. Den frie riggen hadde
   * ikke noe gulv: `controls.target` beholder høyden sin når man panorerer, og
   * med polarvinkelen nesten vannrett står kameraet omtrent i blikkpunktets
   * høyde. Panorerte man inn i en fjellside — eller bare langt nok ut — havnet
   * man under arket og kunne bevege seg fritt på UNDERSIDA av kartet.
   *
   * LØFTET ER EN STIV FORFLYTNING AV HELE ORBITEN, kamera og blikkpunkt sammen.
   * Det er det som gjør at det ikke kan komme i konflikt med noe annet her:
   * polarvinkel, asimut og avstand er uendret, så himmelvippens polarlås
   * (`settPolarLast`) klemmer ikke imot, zoomen driver ikke, og bildet man ser
   * er det samme — bare et stykke høyere. Å klemme polarvinkelen i stedet ville
   * slåss med nettopp den låsen; å klemme bare kameraets Y ville endret både
   * avstand og tilt bak ryggen på brukeren.
   *
   * Å ZOOME UT TIL MAN SER ARKETS KANTER ER MENINGEN og røres ikke — gulvet er
   * en HØYDE, ikke en lenke i planet. Utenfor arket er gulvet kantens eget
   * terreng (se terrainFloorY), så man kommer helt ut og ser arket fra sida.
   */
  function hevOverTerreng(dt) {
    const gulv = gulvFn
      ? gulvFn(camera.position.x, camera.position.z)
      : terrainFloorY(dem, coords, camera.position.x, camera.position.z)
    if (!Number.isFinite(gulv)) return
    // BARE DELTAEN FLYTTES, og løftet er ÉN variabel. Alternativet — ta løftet
    // av først i frama og legge det på til slutt — trenger et flagg for om det
    // ligger på akkurat nå, og to variabler som må holdes i takt er nettopp den
    // slags feil som ikke kaster: de gir bare et kamera som synker litt for
    // hver frame.
    const brukerY = camera.position.y - terrengLoft
    const nytt = loftSteg(terrengLoft, gulv - brukerY, dt)
    const delta = nytt - terrengLoft
    if (!delta) return
    terrengLoft = nytt
    camera.position.y += delta
    controls.target.y += delta
  }

  /**
   * Åpningsposen: blikkpunkt midt i kartet, kamera sør for sentrum og høyt
   * nok til at hele utsnittet får plass i bildet. Nord er −Z i world-rommet,
   * så «utsyn nordover» = kameraet står på +Z-siden og ser mot −Z.
   */
  function overviewPose() {
    const centerY = terrainYAt(dem, coords, 0, 0, 0)
    const target = new Vector3(0, centerY, 0)

    // Avstanden som trengs for å ramme inn den største utstrekningen, regnet
    // fra kameraets faktiske FOV — samme resonnement som innrammingen av en
    // severdighet i turvisningen.
    const span = Math.max(coords.widthM, coords.heightM)
    const vFov = (camera.fov * Math.PI) / 180
    const dist = (span / 2) / Math.tan(vFov / 2) * 1.15

    // ~35° over horisonten (42 på en stående skjerm, som ellers blir halvt himmel): høyt nok til å lese terrengformene som et kart,
    // lavt nok til at fjellene fortsatt har profil.
    const pitch = ((camera.aspect < 1 ? 42 : 35) * Math.PI) / 180
    const pos = new Vector3(
      0,
      target.y + Math.sin(pitch) * dist,
      Math.cos(pitch) * dist,
    )
    const minY = terrainYAt(dem, coords, pos.x, pos.z, 0) + 120 * coords.exaggeration
    if (pos.y < minY) pos.y = minY
    clearSightLine(dem, coords, pos, target)
    return { pos, target }
  }

  function stedPose({ x, y, z, radiusM, dirXZ = null }) {
    return framePose({ camera, dem, coords, target: new Vector3(x, y, z), radiusM, dirXZ })
  }

  function applyPose({ pos, target }, { animate = false, tid = TRANSITION_S } = {}) {
    // Enhver programmatisk pose er et blikk NED i kartet, så himmelvippen skal
    // ikke overleve den. «Oversikt» skal alltid gi oversikt.
    if (sekvens?.friBlikk) controls.enabled = sekvens.kontrollerPa
    sekvens = null
    if (underVann) settUnderVann(false)
    nullstillVipp()
    // Posen er ABSOLUTT og har sin egen klaring (overviewPose/framePose løfter
    // selv). Beholdt løftet ville neste frame trukket det fra en pose som aldri
    // fikk det lagt på — og senket kameraet ned i bakken.
    terrengLoft = 0
    if (animate) {
      transition = {
        t: 0,
        tid,
        fromPos: camera.position.clone(),
        fromQuat: camera.quaternion.clone(),
        toPos: pos.clone(),
        toTarget: target.clone(),
      }
      return
    }
    camera.position.copy(pos)
    controls.target.copy(target)
    quietUpdate()
  }

  const _euler = new Euler(0, 0, 0, 'YXZ')
  const _retning = new Vector3()
  const EASE = {
    'inn-ut': easeInOutCubic,
    ut: (t) => 1 - (1 - t) ** 3,
    lineaer: (t) => t,
    'inn-kvad': (t) => t * t,
    'ut-kvad': (t) => 1 - (1 - t) ** 2,
  }

  function settBlikk(azimut, hoyde) {
    // Kameraet ser langs −Z (nord) uten rotasjon; asimut er med klokka sett
    // ovenfra, og en positiv Y-rotasjon dreier mot klokka. Derfor −azimut.
    _euler.set(hoyde, -azimut, 0, 'YXZ')
    camera.quaternion.setFromEuler(_euler)
  }

  const STANDARD = {
    minDistance: controls.minDistance,
    maxDistance: controls.maxDistance,
    rotateSpeed: controls.rotateSpeed,
  }

  // Under vann står kameraet stille og ser seg rundt. Orbiten gjør det med et
  // blikkpunkt en meter foran og polarvinkelen åpen helt opp mot flata. Negativ
  // rotasjonsfart gjør draget til «grip vannet»: drag ned, se opp.
  function settUnderVann(paa) {
    underVann = paa
    nullstillVipp()
    terrengLoft = 0
    if (paa) {
      camera.getWorldDirection(_retning)
      controls.target.copy(camera.position).add(_retning)
      controls.minDistance = 0.5
      controls.maxDistance = 2
      controls.minPolarAngle = (80 * Math.PI) / 180
      controls.maxPolarAngle = (175 * Math.PI) / 180
      controls.enablePan = false
      controls.enableZoom = false
      controls.rotateSpeed = -0.5
    } else {
      controls.minDistance = STANDARD.minDistance
      controls.maxDistance = STANDARD.maxDistance
      controls.minPolarAngle = 0
      controls.maxPolarAngle = POLAR_MAKS
      controls.enablePan = true
      controls.enableZoom = true
      controls.rotateSpeed = STANDARD.rotateSpeed
    }
    controls.autoRotate = false
  }

  const PILSTEG = {
    ArrowLeft: [-Math.PI / 12, 0],
    ArrowRight: [Math.PI / 12, 0],
    ArrowUp: [0, Math.PI / 18],
    ArrowDown: [0, -Math.PI / 18],
  }
  const BLIKK_HOYDE_TAK = (80 * Math.PI) / 180

  function vriBlikk(dAz, dH) {
    blikkUtslag.az = Math.atan2(Math.sin(blikkUtslag.az + dAz), Math.cos(blikkUtslag.az + dAz))
    blikkUtslag.h = Math.max(-Math.PI, Math.min(Math.PI, blikkUtslag.h + dH))
  }

  function slippBlikk(dt) {
    if (blikkDrag || (!blikkUtslag.az && !blikkUtslag.h)) return
    blikkUtslag.sidenSlipp += dt
    if (blikkUtslag.sidenSlipp < 2) return
    const f = Math.exp(-dt / 0.9)
    blikkUtslag.az *= f
    blikkUtslag.h *= f
    if (Math.abs(blikkUtslag.az) + Math.abs(blikkUtslag.h) < 1e-3) { blikkUtslag.az = 0; blikkUtslag.h = 0 }
  }

  function sekvensSteg(dt) {
    const s = sekvens
    if (s.friBlikk && !s.pauset) slippBlikk(dt)
    const steg = s.steg[s.i]
    // På pause står banen, men blikket kan fortsatt dras rundt.
    if (!s.pauset) s.t += steg.tid > 0 ? (dt * s.tempo) / steg.tid : 1
    const k = s.t >= 1 ? 1 : (EASE[steg.ease] ?? easeInOutCubic)(s.t)
    camera.position.set(
      s.fra.pos[0] + (steg.pos[0] - s.fra.pos[0]) * k,
      s.fra.pos[1] + (steg.pos[1] - s.fra.pos[1]) * k,
      s.fra.pos[2] + (steg.pos[2] - s.fra.pos[2]) * k,
    )
    const tilAz = steg.azimut ?? s.fra.azimut
    // Korteste vei rundt, ellers snurrer et bytte fra 350° til 10° hele runden.
    const dAz = Math.atan2(Math.sin(tilAz - s.fra.azimut), Math.cos(tilAz - s.fra.azimut))
    const hoyde = s.fra.hoyde + (steg.hoyde - s.fra.hoyde) * k
    settBlikk(
      s.fra.azimut + dAz * k + blikkUtslag.az,
      Math.max(-BLIKK_HOYDE_TAK, Math.min(BLIKK_HOYDE_TAK, hoyde + blikkUtslag.h)),
    )
    if (s.t < 1) return
    s.fra = { pos: steg.pos, hoyde: steg.hoyde, azimut: s.fra.azimut + dAz }
    s.t = 0
    s.i++
    if (s.i < s.steg.length) return
    avsluttSekvens(s)
  }

  function avsluttSekvens(s) {
    sekvens = null
    blikkDrag = null
    blikkUtslag.az = 0
    blikkUtslag.h = 0
    if (s.friBlikk) controls.enabled = s.kontrollerPa
    const ned = typeof s.underVann === 'function' ? s.underVann() : s.underVann
    if (ned) settUnderVann(true)
    else if (s.blikkpunkt) {
      controls.target.set(...s.blikkpunkt)
      camera.lookAt(controls.target)
    } else {
      camera.getWorldDirection(_retning)
      controls.target.copy(camera.position).addScaledVector(_retning, 200)
    }
    quietUpdate()
    s.ferdig?.()
  }

  // Åpningsposen settes bare når den frie riggen ER kameraet fra start; åpnes
  // 3D med en tur, eier følge-riggen posen og vi skal ikke røre den.
  if (enabled) applyPose(overviewPose())

  return {
    controls,
    /** Hvor mange radianer blikket er løftet over horisonten. 0 = ser i kartet. */
    get himmelVipp() { return himmelVipp },
    nullstillVipp,

    /**
     * Rett blikket mot et punkt på himmelen, mykt. Brukt av alle tre veiene inn:
     * valg i lista, trykk i himmelen, og månen. ÉN metode, tre kallere — så
     * himmelvippen aldri får en andre, konkurrerende eier.
     *
     * @param {number} azimut radianer fra nord mot øst
     * @param {number} hoyde radianer over horisonten
     */
    /**
     * @param {number} azimut radianer, 0 = nord
     * @param {number} hoyde radianer over horisonten
     * @param {{tid?: number, ease?: 'inn-ut'|'ut'}} [opts]
     */
    /**
     * Vend blikket mot nord, i den høyden man står i — også under vann og under
     * en bane, der `seMot` ikke rører kameraet. Under en bane er vendingen et
     * utslag som et drag: det glir tilbake mens turen går, og blir stående på
     * pause. Under vann dreies blikkpunktet rundt kameraet.
     */
    vendMotNord() {
      camera.getWorldDirection(_retning)
      const az = Math.atan2(_retning.x, -_retning.z)
      if (sekvens?.friBlikk) {
        vriBlikk(-az, 0)
        blikkUtslag.sidenSlipp = 0
        return
      }
      if (sekvens) return
      if (underVann) {
        const y = Math.max(-1, Math.min(1, _retning.y))
        const d = camera.position.distanceTo(controls.target) || 1
        controls.target.set(
          camera.position.x,
          camera.position.y + y * d,
          camera.position.z - Math.sqrt(1 - y * y) * d,
        )
        quietUpdate()
        return
      }
      this.seMot(0, Math.asin(Math.max(-1, Math.min(1, _retning.y))))
    },

    seMot(azimut, hoyde, { tid = BLIKK_TID_S, ease = 'inn-ut' } = {}) {
      if (underVann || sekvens) return
      if (!Number.isFinite(azimut) || !Number.isFinite(hoyde)) return
      controls.enabled = true
      controls.autoRotate = false
      userTook = true
      transition = null
      const { theta, vipp, polar } = blikkMot(azimut, hoyde)
      // TO REGIMER, og de kan ikke være i bruk samtidig (se polarForHoyde).
      // Over horisonten bærer VIPPEN høyden, og polaren låses UMIDDELBART til
      // taket — en orbit som fortsatt kan bevege seg i polar ville dratt blikket
      // ned mens animasjonen løfter det. Under horisonten er det ORBITEN som
      // bærer blikket, og da må låsen tvert imot være AV: med minPolarAngle på
      // taket ville hvert eneste `controls.update()` klemt kameraet rett opp
      // igjen, og sola forblitt utenfor skjermen.
      const underHorisonten = polar < POLAR_MAKS - 1e-6
      const fraPhi = underHorisonten ? controls.getPolarAngle() : POLAR_MAKS
      if (!underHorisonten) settOrbitVinkler({ phi: POLAR_MAKS })
      settPolarLast(!underHorisonten)
      // Korteste vei rundt: uten dette snurrer kameraet 350° for å komme 10°.
      const fra = controls.getAzimuthalAngle()
      let dTheta = theta - fra
      while (dTheta > Math.PI) dTheta -= 2 * Math.PI
      while (dTheta < -Math.PI) dTheta += 2 * Math.PI
      blikkAnim = {
        t: 0,
        fraTheta: fra,
        dTheta,
        fraVipp: himmelVipp,
        tilVipp: vipp,
        fraPhi,
        tilPhi: polar,
        tid: Number.isFinite(tid) && tid > 0 ? tid : BLIKK_TID_S,
        ease: ease === 'ut' ? easeOutCubic : easeInOutCubic,
      }
    },
    /**
     * Sett blikkets høyde DIREKTE, uten animasjon. Radianer over horisonten.
     *
     * HVORFOR EN EGEN INNGANG OG IKKE seMot: en skyveknapp sender et event per
     * piksel fingeren flytter seg, og `seMot` starter en 0,9-sekunders animasjon
     * hver gang. Hundre animasjoner som avbryter hverandre gir et blikk som
     * henger etter håndtaket og rykker. Denne setter vippen rett, så håndtaket og
     * bildet er samme bevegelse.
     *
     * AZIMUTEN RØRES IKKE — skyveknappen er høyde og bare høyde. Og vippen har
     * fortsatt ÉN eier: den bor her, som draget, så de to ikke kan komme i utakt.
     */
    settBlikkHoyde(hoyde) {
      if (underVann || sekvens) return
      if (!Number.isFinite(hoyde)) return
      controls.enabled = true
      controls.autoRotate = false
      userTook = true
      transition = null
      blikkAnim = null
      // Polaren låses til taket, som i seMot: vippen er det som bærer høyden, og
      // en orbit som fortsatt kan bevege seg i polar ville dratt blikket ned.
      settOrbitVinkler({ phi: POLAR_MAKS })
      settPolarLast(true)
      himmelVipp = vippForHoyde(hoyde)
    },

    /**
     * Sett BEGGE blikkaksene direkte, uten animasjon — retningsrosa på desktop.
     *
     * Den er `seMot` uten flyturen, av samme grunn som `settBlikkHoyde` finnes:
     * en pute som dras sender et event per piksel, og hundre 0,9-sekunders
     * animasjoner som avbryter hverandre gir et bilde som rykker etter fingeren.
     *
     * TO REGIMER, OG LÅSEN MÅ SETTES FØRST. Over horisonten bærer VIPPEN høyden
     * og orbiten står låst på taket; under bærer ORBITEN, og da må låsen være AV
     * — ellers klemmer `controls.update()` inne i `settOrbitVinkler` kameraet
     * rett opp igjen og blikket kommer aldri ned. Rekkefølgen er derfor motsatt
     * av i `seMot`, der animasjonen setter vinklene etterpå.
     *
     * @param {number|null} azimut radianer fra nord; null = behold retningen
     * @param {number} hoyde radianer over horisonten (negativ = ned i kartet)
     */
    settBlikkRetning(azimut, hoyde) {
      if (underVann || sekvens) return
      if (!Number.isFinite(hoyde)) return
      controls.enabled = true
      controls.autoRotate = false
      userTook = true
      transition = null
      blikkAnim = null
      const az = Number.isFinite(azimut)
        ? azimut
        : azimutFraTheta(controls.getAzimuthalAngle())
      const { theta, vipp, polar } = blikkMot(az, hoyde)
      const underHorisonten = polar < POLAR_MAKS - 1e-6
      settPolarLast(!underHorisonten)
      settOrbitVinkler({ theta, phi: polar })
      himmelVipp = vipp
    },

    /** Avstanden fra blikkpunktet nå, i meter. Zoom-skyvens avlesning. */
    get avstand() { return camera.position.distanceTo(controls.target) },

    /** Området orbiten tillater. Leses av skyven, ikke skrevet av — se blikkHoydeGrenser. */
    avstandsGrenser() {
      return { min: controls.minDistance, maks: controls.maxDistance }
    },

    /**
     * Flytt kameraet inn eller ut langs sin egen orbit-stråle. Retning og høyde
     * røres ikke — dette er zoom, og bare zoom.
     */
    settAvstand(meter) {
      if (!Number.isFinite(meter)) return
      controls.enabled = true
      stopAuto()
      transition = null
      const r = Math.max(controls.minDistance, Math.min(controls.maxDistance, meter))
      settOrbitVinkler({
        theta: controls.getAzimuthalAngle(),
        phi: controls.getPolarAngle(),
        radius: r,
      })
    },

    get autoRotating() { return controls.autoRotate },
    get userTookOver() { return userTook },
    /** @param {() => void} cb brukeren tok kameraet (gest startet) */
    onTakeOver(cb) { takeOverCb = cb },
    /** @param {() => void} cb gesten var bare et trykk — ingen kamerabevegelse */
    onTakeOverCancelled(cb) { takeOverCancelCb = cb },
    get enabled() { return controls.enabled },
    /** Himmelretningen kameraet ser i nå. Se azimutFraTheta. */
    get blikkAzimut() { return azimutFraTheta(controls.getAzimuthalAngle()) },

    /**
     * Ta over kameraet der det står, uten å endre bildet: blikkpunktet settes
     * til det kameraet FAKTISK ser på, `distM` unna. Det gjør overtakelsen
     * usynlig — OrbitControls' første update() ville ellers vridd kameraet mot
     * et blikkpunkt det ikke pekte på (følge-riggen ser et stykke foran
     * turpunktet, ikke rett på det).
     */
    armFromCamera(distM = 400) {
      controls.enabled = true
      controls.autoRotate = false
      // Blikkpunktet settes til det kameraet FAKTISK ser på, altså med vippen
      // innbakt — da skal vippen nulles, ellers legges den på en gang for mye.
      nullstillVipp()
      const dir = new Vector3()
      camera.getWorldDirection(dir)
      controls.target.copy(camera.position).addScaledVector(dir, Math.max(50, distM))
    },

    setEnabled(v) {
      controls.enabled = !!v
      if (!v) {
        controls.autoRotate = false
        transition = null
      }
    },

    /**
     * Åpningsposen UMIDDELBART, uten flytur og uten autorotasjon.
     *
     * HVORFOR EN EGEN INNGANG VED SIDA AV resetToOverview (v6.4.0): inngangen
     * til nattmodus skal stille kameraet tilbake til oversikten OG DERETTER
     * løfte blikket opp i himmelen. De to kan ikke begge animeres — `seMot`
     * nuller `transition`, så en flytur til oversikten ville blitt avbrutt midt
     * i, og blikkløftet ville dessuten lest av asimuten kameraet sto i FØR
     * flyturen. Altså: posen settes straks, og bevegelsen brukeren ser er
     * løftet mot stjernene.
     *
     * Autorotasjonen skal heller ikke starte her: den ville snurret himmelen
     * under føttene på en som nettopp fikk beskjed om at hun ser nordover.
     */
    settOversiktStraks() {
      controls.enabled = true
      controls.autoRotate = false
      applyPose(overviewPose())
    },

    /** Åpningen: kartet sett rett ovenfra, og så ned i fugleperspektivet. */
    aapneOvenfra(tid, til = null) {
      const tanV = Math.tan((camera.fov * Math.PI) / 360)
      const y = Math.max(coords.heightM / 2 / tanV, coords.widthM / 2 / (tanV * camera.aspect)) * 1.04
      applyPose({ pos: new Vector3(0, y, y * 0.001), target: new Vector3(0, 0, 0) })
      applyPose(til ? stedPose(til) : overviewPose(), { animate: true, tid })
    },

    /** Rett til et sted, uten bevegelse. */
    visSted(til) { applyPose(stedPose(til)) },

    /**
     * Åpningen fra et vippet 2D-kart: kameraet står der 2D-kartet så fra, og
     * synker så til fugleperspektiv mens terrenget reiser seg under det.
     * @param {{x:number, y:number, pxPerM:number, r:number, vipp?:number}} blikk 2D-utsnittet, i arkets meter
     */
    aapneFraKart(blikk, tid) {
      controls.enabled = true
      stopAuto()
      const flate = { w: domElement.clientWidth || 1, h: domElement.clientHeight || 1 }
      const [x, , z] = coords.toWorld(blikk.x, blikk.y)
      const pose = (vipp, y) => {
        const a = blikkTilAvstand(blikk, { ...flate, vipp })
        const target = new Vector3(x, y, z)
        return { pos: new Vector3(a.x, a.y, a.z).add(target), target }
      }
      const til = pose((48 * Math.PI) / 180, terrainYAt(dem, coords, x, z, 0))
      clearSightLine(dem, coords, til.pos, til.target)
      if (!(tid > 0)) { applyPose(til); return }
      applyPose(pose((blikk.vipp ?? 1) * KART_VIPP, 0))
      applyPose(til, { animate: true, tid })
    },

    /** Legger kameraet rett over blikkpunktet. Svarer med 2D-utsnittet det ender i. */
    leggNedMotKart(fra, tid) {
      const { pos, target } = fra ?? { pos: camera.position, target: controls.target }
      const a = pos.clone().sub(target)
      const { pxPerM, r } = avstandTilBlikk(a, { w: domElement.clientWidth || 1, h: domElement.clientHeight || 1 })
      const d = a.length()
      const maal = new Vector3(target.x, 0, target.z)
      controls.enabled = false
      applyPose({
        pos: new Vector3(Math.sin(r) * 0.001 * d, d, Math.cos(r) * 0.001 * d).add(maal),
        target: maal,
      }, { animate: tid > 0, tid })
      const { x, y } = coords.toSvg(maal.x, maal.z)
      return { x, y, pxPerM, r }
    },

    /** Den langsomme runden rundt blikkpunktet, av eller på. */
    settSnurr(v) { controls.autoRotate = !!v },

    settNedsveip(fn) { paaNedsveip = fn },

    /** Tilbake til fugleperspektivet, mykt, og rotasjonen starter igjen. */
    resetToOverview() {
      controls.enabled = true
      applyPose(overviewPose(), { animate: true })
      controls.autoRotate = true
    },

    stopAutoRotate: stopAuto,

    /**
     * Fly til et punkt i verden og ramm det inn. `radiusM` er objektets
     * omtrentlige utstrekning; avstanden regnes av kameraets FOV slik at små
     * ting kommer nær og store rammes inn på avstand.
     *
     * `headingXY` (enhetsvektor i SVG-meter) legger kameraet BAK punktet i
     * forhold til retningen, så blikket peker videre framover — brukt når
     * GPS-posisjonen er i bevegelse og man vil se dit man sannsynligvis skal.
     */
    flyTo(x, y, z, { radiusM = 60, headingXY = null } = {}) {
      controls.enabled = true
      stopAuto()
      const target = new Vector3(x, y, z)
      // Uten heading: behold kameraets nåværende asimut, så flyturen leses
      // som en innzooming og ikke som en desorienterende omplassering.
      // SVG-y vokser sørover = world-Z, så vektoren mapper direkte.
      const dirXZ = headingXY
        ? [-headingXY[0], -headingXY[1]]
        : [camera.position.x - target.x, camera.position.z - target.z]
      applyPose(framePose({ camera, dem, coords, target, radiusM, dirXZ }), { animate: true })
    },

    /**
     * Posen slik den står NÅ — kopier, ikke referanser, så den kan legges til
     * side og settes tilbake senere (v6.3.12: et trykk på en nål skal kunne
     * angres). Blikkpunktet er `controls.target`, som er det `applyPose` tar.
     */
    hentPose() {
      return { pos: camera.position.clone(), target: controls.target.clone() }
    },

    /** Sett en pose fra `hentPose` tilbake, med samme myke flytur som flyTo. */
    settPose(pose, { animate = true } = {}) {
      if (!pose?.pos || !pose?.target) return
      controls.enabled = true
      stopAuto()
      applyPose({ pos: pose.pos.clone(), target: pose.target.clone() }, { animate })
    },

    /**
     * Spill en kamerabane (se innsjoDykk.dykkSekvens). Asimuten er fast — den
     * kameraet står i nå — og hvert steg sier hvor kameraet skal stå og hvor
     * høyt det ser når steget er ferdig. `underVann` setter kameraet i
     * se-seg-rundt-modus på slutten (en funksjon avgjøres der banen slutter —
     * den kan stoppes over eller under flata). `friBlikk` lar brukeren dra
     * blikket rundt mens banen spilles; orbiten er av så lenge. `blikkpunkt`
     * er orbitens sentrum når banen ender over vann.
     */
    spillSekvens(steg, { underVann: ned = false, ferdig = null, friBlikk = false, blikkpunkt = null, tempo = 1 } = {}) {
      if (!steg?.length) return
      if (underVann) settUnderVann(false)
      transition = null
      blikkAnim = null
      nullstillVipp()
      terrengLoft = 0
      controls.autoRotate = false
      camera.getWorldDirection(_retning)
      const hoyde = Math.asin(Math.max(-1, Math.min(1, _retning.y)))
      const azimut = Math.atan2(_retning.x, -_retning.z)
      blikkUtslag.az = 0
      blikkUtslag.h = 0
      blikkDrag = null
      const kontrollerPa = sekvens?.friBlikk ? sekvens.kontrollerPa : controls.enabled
      if (friBlikk) controls.enabled = false
      else controls.enabled = kontrollerPa
      sekvens = {
        steg, i: 0, t: 0, underVann: ned, ferdig, friBlikk, kontrollerPa, blikkpunkt, tempo,
        fra: { pos: [camera.position.x, camera.position.y, camera.position.z], hoyde, azimut },
      }
    },
    /** Sett banen på pause eller i gang igjen. */
    settPause(paa) {
      if (sekvens) sekvens.pauset = !!paa
    },
    get pauset() { return !!sekvens?.pauset },
    /** Tempoet banen spilles i (1 = som stegene er skrevet). */
    settTempo(x) {
      if (sekvens && x > 0) sekvens.tempo = x
    },
    /** Gjør steget som spilles ferdig nå — et stopp man ikke vil vente ut. */
    hoppSteg() {
      if (sekvens) sekvens.t = 1
    },
    /** Stegene og steget som spilles nå, eller null. */
    get sekvensStatus() { return sekvens ? { steg: sekvens.steg, i: sekvens.i } : null },
    /** Stopp banen der kameraet står, som om den var ferdig. */
    stoppSekvens() {
      if (sekvens) avsluttSekvens(sekvens)
    },
    /** Fasen i banen som spilles nå, eller null. */
    get sekvensFase() { return sekvens ? sekvens.steg[sekvens.i]?.fase ?? null : null },
    get underVann() { return underVann },
    /** Bytt gulvet: fn(wx, wz) → laveste world-Y. null = terrengets eget. */
    settGulv(fn) { gulvFn = typeof fn === 'function' ? fn : null },

    /** Kameraets posisjon i kartets SVG-meter — brukes til «bort fra kamera». */
    cameraSvgXY() {
      const { x, y } = coords.toSvg(camera.position.x, camera.position.z)
      return [x, y]
    },

    update(dt) {
      // Panorering skal ikke kunne miste kartet: blikkpunktet klampes til
      // utsnittet med litt margin, så man alltid kan finne tilbake.
      const mx = (coords.widthM / 2) * 1.15
      const mz = (coords.heightM / 2) * 1.15
      if (controls.target.x < -mx) controls.target.x = -mx
      if (controls.target.x > mx) controls.target.x = mx
      if (controls.target.z < -mz) controls.target.z = -mz
      if (controls.target.z > mz) controls.target.z = mz
      if (sekvens) { sekvensSteg(dt); return }
      if (transition) {
        transition.t += dt / transition.tid
        const k = transition.t >= 1 ? 1 : easeInOutCubic(transition.t)
        camera.position.lerpVectors(transition.fromPos, transition.toPos, k)
        const targetQuat = quatLookingAt(camera.position, transition.toTarget)
        camera.quaternion.slerpQuaternions(transition.fromQuat, targetQuat, k)
        if (transition.t >= 1) {
          controls.target.copy(transition.toTarget)
          transition = null
          quietUpdate()
        }
        return
      }
      if (blikkAnim) {
        blikkAnim.t += dt / blikkAnim.tid
        const k = blikkAnim.t >= 1 ? 1 : blikkAnim.ease(blikkAnim.t)
        // Asimuten settes på orbiten; vippen legges på etterpå, som ellers.
        settOrbitVinkler({
          theta: blikkAnim.fraTheta + blikkAnim.dTheta * k,
          // Polaren animeres MED for mål under horisonten; for alt som er oppe
          // er fraPhi === tilPhi === POLAR_MAKS, så linja er en no-op og
          // oppførselen er den samme som før v6.5.6.
          phi: blikkAnim.fraPhi + (blikkAnim.tilPhi - blikkAnim.fraPhi) * k,
          // controls.update() kjører noen linjer under; dempingen skal ikke
          // tikke to ganger i samme frame.
          oppdater: false,
        })
        himmelVipp = blikkAnim.fraVipp + (blikkAnim.tilVipp - blikkAnim.fraVipp) * k
        if (blikkAnim.t >= 1) {
          blikkAnim = null
          settPolarLast(himmelVipp > 0)
        }
      }
      quiet = true
      controls.update()
      quiet = false
      // Terrenggulvet legges på FØR vippen: løftet flytter kameraet, vippen
      // dreier det. Motsatt rekkefølge ville vært like riktig for bildet, men
      // da ville `camera.rotateX` stått mellom to skriv til posisjonen, og
      // neste øye som leser koden må sjekke om det spiller noen rolle.
      hevOverTerreng(dt)
      // Himmelvippen legges PÅ orbitens orientering, hver frame, fordi
      // controls.update() setter kvaternionen på nytt hver gang. Bare
      // orienteringen røres — posisjon, blikkpunkt og avstand er fortsatt
      // orbitens, så panorering og zoom virker som før mens man ser opp.
      if (himmelVipp > 0) camera.rotateX(himmelVipp)
    },

    dispose() {
      for (const [target, event, fn, opts] of listeners) target.removeEventListener(event, fn, opts)
      listeners.length = 0
      takeOverCb = null
      takeOverCancelCb = null
      controls.dispose()
    },
  }
}

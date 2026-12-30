/**
 * Katalogen over turkartets FUNKSJONER, og reglene for hvor mange av dem som får plass på
 * snarvei-raden. Innstillinger bor i «Valg»; alt man GJØR ligger i denne lista.
 *
 * REKKEFØLGEN ER BRUKERENS. Standarden under er en påstand om hva folk bruker mest, og på
 * en smal skjerm avgjør rekkefølgen hva som havner bak håndtaket.
 *
 * Modulen er REN — ingen DOM, ingen Vue, ingen localStorage-lesing på modulnivå — slik at
 * reglene kan enhetstestes uten en nettleser.
 */

export const SNARVEI_REKKEFOLGE_KEY = 'lende-snarvei-rekkefolge'

/**
 * Cellas minstehøyde i piksler. 44 er WCAG 2.5.5 (AAA) og Apples minstemål. Tallet bor her
 * og ikke i CSS-en fordi cella bærer `zoom` fra tekststørrelsen, og minstehøyden settes
 * inline på knappen.
 */
export const SNARVEI_MIN_H = 44

// `kunEgne`: på de innebygde demokartene (Vardåsen) finnes verken egne markeringer eller
// GPS-spor å vise.
//
// Alle snarveier er likeverdige og sorterbare. Strek og relieff er innstillinger og hører
// ikke hjemme her; samles alt i raden, dekker den mer kart enn den sparer.
//
// ETIKETTEN ER KORT, `aria` ER FULL. Den LENGSTE etiketten setter kolonnebredden for ALLE
// cellene, så hold den på fem tegn eller under.
export const SNARVEIER = [
  { id: 'posisjon',   label: 'GPS',   aria: 'Posisjon' },
  // «RUTE» OG IKKE «STI» FRA v9.0.45: ved siden av «Lagret» (før «Stier») leste
  // de to som samme ting. Stifinneren lager en rute; en lagret rute er en sti.
  { id: 'stifinner',  label: 'Rute',  aria: 'Stifinner' },
  { id: 'tre-d',      label: '3D',    aria: 'Se kartet i 3D' },
  { id: 'maaling',    label: 'Mål',   aria: 'Måling' },
  // «LAGRET» (v9.0.45) er ARKIVET: ett ark med fanene Stier · Steder · Spor ·
  // Stjerner. Rute, Runde, Merk og Spor LAGER ting; denne viser dem. Id-en er
  // fortsatt `stier` (v9.0.43), så lagrede rekkefølger står. Seks tegn er det
  // ene bestilte unntaket fra femtegnsregelen over.
  { id: 'stier',      label: 'Lagret', aria: 'Lagret i kartet', kunEgne: true },
  { id: 'skraa',      label: 'Skrå',  aria: 'Skrått kart' },
  { id: 'runde',      label: 'Runde', aria: 'Gå en runde' },
  { id: 'annotering', label: 'Merk',  aria: 'Stedsmerker', kunEgne: true },
  { id: 'sporing',    label: 'Spor',  aria: 'Sporing',    kunEgne: true },
  // NATT ER EN VEKSEL, OG DEN VISER HANDLINGEN OG IKKE TILSTANDEN (v7.8.6):
  // står kartet lyst heter den «Natt» med en måne, står det mørkt heter den
  // «Dag» med en sol. Derfor bærer den ingen `aktiv`/`aria-pressed` — ordet og
  // ikonet ER svaret, og en grønn «på»-flate ved siden av dem ville sagt det
  // samme en gang til med motsatt fortegn. Etiketten her er den lyse
  // stillingen; kallstedet bytter begge deler (`label`/`ikon`).
  { id: 'natt',       label: 'Natt',  aria: 'Mørkt turkart' },
  // Nest sist, rett foran «Valg»: noe man slår opp i når man har stoppet. Id-en er `hjelp`
  // fordi lagrede rekkefølger bærer den. Panelet har «Om Lende» øverst.
  { id: 'hjelp',      label: 'Info',  aria: 'Info og tegnforklaring' },
  { id: 'innstillinger', label: 'Valg', aria: 'Valg' },
  // Sist av alle, og den eneste som ikke finnes for alle: `kunChat` er skjult uten
  // invitasjonstoken.
  { id: 'chat',       label: 'Chat',  aria: 'Spør Lende om kartet', kunChat: true },
]

export const STANDARD_REKKEFOLGE = SNARVEIER.map(s => s.id)

// Første rad viser fem, også når flere får plass. Resten ligger ett drag unna.
export const MAKS_I_RAD = 5

/**
 * Normaliserer en lagret rekkefølge mot katalogen: ukjente ider droppes, og nye settes inn
 * rett ETTER den nærmeste FORGJENGEREN fra katalogen som brukeren har i lista si. Ingen
 * eksisterende id bytter plass med en annen. Med etterfølger-regelen ville en liste som
 * begynte med «Info» fått hele katalogen dyttet inn foran den. Uten en forgjenger legges
 * id-en bakerst.
 */
export function normaliserRekkefolge(lagret) {
  const kjente = new Set(STANDARD_REKKEFOLGE)
  const sett = new Set()
  const ut = []
  for (const id of Array.isArray(lagret) ? lagret : []) {
    if (kjente.has(id) && !sett.has(id)) { ut.push(id); sett.add(id) }
  }
  for (let i = 0; i < STANDARD_REKKEFOLGE.length; i++) {
    const id = STANDARD_REKKEFOLGE[i]
    if (sett.has(id)) continue
    let inn = ut.length
    for (let j = i - 1; j >= 0; j--) {
      const k = ut.indexOf(STANDARD_REKKEFOLGE[j])
      if (k >= 0) { inn = k + 1; break }
    }
    ut.splice(inn, 0, id)
    sett.add(id)
  }
  return ut
}

/**
 * Katalog-oppslagene i brukerens rekkefølge, filtrert på kart-typen OG på
 * hvem brukeren er.
 *
 * De to portene er ulike, og forskjellen er verdt å holde: `kunEgne` gjelder
 * KARTET (på et demokart finnes verken egne markeringer eller GPS-spor), mens
 * `kunChat` gjelder BRUKEREN (uten invitasjonstoken skal chatten ikke vises i
 * det hele tatt). Begge lar id-en bli stående i den lagrede rekkefølgen — se
 * `flettSynligRekkefolge` — så en snarvei som er skjult i dag ikke mister
 * plassen sin av at man sorterte raden mens den var borte.
 */
export function snarveierIRekkefolge(rekkefolge, { egetKart = true, chat = false } = {}) {
  const kat = new Map(SNARVEIER.map(s => [s.id, s]))
  return normaliserRekkefolge(rekkefolge)
    .map(id => kat.get(id))
    .filter(s => s && (egetKart || !s.kunEgne) && (chat || !s.kunChat))
}

/**
 * Snarvei-skuffas ØVERSTE nivå. Skuffa har tre: 0 = sammenlagt (første rad),
 * 1 = alle radene, 2 = kart-innstillingene (strek og relieff).
 *
 * TO NIVÅER BLE TRE I v7.8.0, og grunnen er at strek og relieff er de to
 * innstillingene man rører MENS man går. De bor i Innstillinger → Kartstil
 * (v7.4.0), og det står fast — fana er fortsatt det ene stedet der hele
 * uttrykket stilles inn, med per-element-strek, relieff-stil og «angi som
 * standard». Det nye nivået er en SNARVEI til de to knottene i den fana, ikke
 * en andre bolig for dem: den bærer grov-knotten og ingenting som lagres som
 * standard. Skillet mellom funksjon og innstilling er derfor ikke rørt — det
 * er lagt et eget nivå BAK funksjonene, ikke en knott inn blant dem, og det
 * koster ingen kartflate før man har dratt to ganger.
 */
export const SNARVEI_NIVAER = 2

/**
 * Spennet et drag får bevege seg i, gitt hvor skuffa sto og hvilken vei
 * fingeren går.
 *
 * ÅPNE GÅR ETT NIVÅ OM GANGEN, LEGGE SAMMEN GÅR I ETT STEG. Asymmetrien er
 * bestilt, og den er den samme som i et hvilket som helst ark man drar fram:
 * å åpne er et valg man tar ett hakk av gangen og ser resultatet av, mens å
 * legge sammen er å bli ferdig — og da skal man ikke måtte dra to ganger for
 * å få kartet tilbake. Spennet må klemmes MENS fingeren er nede og ikke bare
 * ved slipp: et langt sveip fra sammenlagt skal stoppe på nivå 1 og vise at
 * det stopper der.
 *
 * Funksjonen vet ikke hvilken vei som er «åpne» på skjermen. Dokka står i
 * bunnen fra v9.0.0, så der er det OPP; kallstedet oversetter.
 *
 * @param {number} fra     nivået skuffa sto i da draget startet
 * @param {boolean} apner  true = draget åpner skuffa
 * @param {number} maks    øverste nivå
 * @returns {{lo: number, hi: number}} spennet draget klemmes til
 */
export function draSpenn(fra, apner, maks = SNARVEI_NIVAER) {
  const f = Math.max(0, Math.min(maks, Number(fra) || 0))
  return apner ? { lo: f, hi: Math.min(maks, Math.floor(f) + 1) } : { lo: 0, hi: f }
}

/** Flytter ett element fra `fra` til `til`. Utenfor rekkevidde = uendret. */
export function flyttSnarvei(rekkefolge, fra, til) {
  const ut = [...rekkefolge]
  if (fra < 0 || fra >= ut.length || til < 0 || til >= ut.length || fra === til) return ut
  const [el] = ut.splice(fra, 1)
  ut.splice(til, 0, el)
  return ut
}

/**
 * Hvor mange KOLONNER raden har plass til.
 *
 * RADEN ER ET GITTER FRA v7.5.0, og kolonnetallet er det samme sammenlagt som
 * utfoldet. Fram til nå var raden en flex-rad som målte hver knapp for seg, og
 * da endret antallet per linje seg med tilstanden. Nå måles den BREDESTE cella,
 * og alle celler får den bredden. Sammenlagt viser gitteret første rad; draget
 * avdekker resten.
 *
 * NAVNET STÅR ALLTID (v7.6.0). Sammenlagt var cella et rent ikon, og draget
 * avdekket etiketten. Det ble målt i felt og forkastet: gevinsten er de fjorten
 * pikslene etiketten er høy — raden er uansett bare ÉN rad sammenlagt — mens
 * prisen er at ikonene må bære betydningen alene, og en linjal-med-prikker eller
 * en åttekant med streker gjør ikke det. Cella er derfor like bred og like høy i
 * begge tilstandene, og draget avdekker bare FLERE RADER.
 *
 * Gapet betales for hvert MELLOMROM og ikke per kolonne — derfor `+ gapPx` på
 * begge sider av brøken. Gulvet er ÉN: en rad uten en eneste synlig funksjon er
 * bare et håndtak, og da har raden ingen grunn til å stå der. Taket er antallet
 * snarveier, ellers ville et bredt vindu gitt tomme kolonner.
 *
 * @param {number} cellePx   bredden på den bredeste cella
 * @param {number} ledigPx   radens budsjett — viewporten minus kant og polstring
 * @param {number} gapPx     mellomrom mellom kolonner
 * @param {number} maks      antall snarveier
 */
export function antallKolonner(cellePx, ledigPx, gapPx, maks) {
  if (!(cellePx > 0) || !(maks > 0)) return 0
  const n = Math.floor((ledigPx + gapPx) / (cellePx + gapPx))
  return Math.max(1, Math.min(maks, n))
}

/** Hvor mange rader gitteret får. */
// LIGGENDE: ALLE CELLENE PÅ ÉN RAD, UANSETT TEKSTSTØRRELSE (v7.8.31).
//
// Motsatt spørsmål av `antallKolonner`: der er kolonnetallet det ukjente og
// cellebredden gitt, her er antallet gitt og cellene må gi etter. Svaret er
// faktoren man ganger per-celle-zoomen med.
//
// To ting den IKKE gjør, og begge er med vilje. Den går aldri OVER 1: er det
// god plass, skal cellene stå i brukerens egen tekststørrelse og ikke blåses
// opp til å fylle linja. Og den har et GULV (`minSkala`) — under det er
// etiketten uleselig uansett hvor pent den står, og da er en rad som stikker
// litt utenfor det minste onde.
export function passSkala(cellePx, ledigPx, gapPx, antall, minSkala = 0.35) {
  if (!(cellePx > 0) || !(antall > 0)) return 1
  const behov = antall * cellePx + (antall - 1) * gapPx
  if (behov <= ledigPx) return 1
  const rom = ledigPx - (antall - 1) * gapPx
  if (!(rom > 0)) return minSkala
  return Math.max(minSkala, Math.min(1, rom / (antall * cellePx)))
}

export function antallRader(antall, kolonner) {
  if (!(kolonner > 0) || !(antall > 0)) return 0
  return Math.ceil(antall / kolonner)
}

/**
 * Hvilken PLASS i gitteret et punkt peker på — sorteringens ene måling.
 *
 * SORTERINGEN SKJER I SELVE RADEN (v7.7.0), ikke i en liste i et panel, og da
 * er målet et 2D-gitter og ikke en kolonne. Koordinatene er relative til FØRSTE
 * celles hjørne, og stegene er MÅLT av den ekte layouten (avstanden mellom to
 * naboceller) og ikke regnet av cellebredde + gap: cellene bærer `zoom`, så en
 * utregning ville vært riktig ved 100 % og feil ved 200 %.
 *
 * Punktet som sendes inn er den dratte cellas SENTER, ikke fingeren: griper man
 * i kanten av en knapp, skal den lande der knappen er — ikke der tommelen er.
 */
export function gitterIndeks(x, y, kolSteg, radSteg, kolonner, antall) {
  if (!(kolSteg > 0) || !(radSteg > 0) || !(kolonner > 0) || !(antall > 0)) return 0
  const k = Math.max(0, Math.min(kolonner - 1, Math.floor(x / kolSteg)))
  const r = Math.max(0, Math.min(antallRader(antall, kolonner) - 1, Math.floor(y / radSteg)))
  return Math.min(antall - 1, r * kolonner + k)
}

/**
 * Hvor mange kolonner og rader celle `i` må gli for å åpne gapet der cella som
 * dras (`fra`) vil lande (`til`).
 *
 * Dette er forhåndsvisningen av slippet, og den er hele grunnen til at ingenting
 * flyttes før fingeren slippes: rekkefølgen står stille, så stegene er konstante
 * og forskyvningen ren aritmetikk. I et gitter kan ett hakk bety at cella hopper
 * til NESTE RAD — derfor to tall og ikke ett.
 */
export function gitterForskyvning(i, fra, til, kolonner) {
  const ingen = { dKol: 0, dRad: 0 }
  if (!(kolonner > 0) || fra < 0 || til < 0 || fra === til || i === fra) return ingen
  let ny = i
  if (fra < til && i > fra && i <= til) ny = i - 1
  else if (til < fra && i >= til && i < fra) ny = i + 1
  if (ny === i) return ingen
  return {
    dKol: (ny % kolonner) - (i % kolonner),
    dRad: Math.floor(ny / kolonner) - Math.floor(i / kolonner),
  }
}

/**
 * Fletter en ny SYNLIG rekkefølge inn i den fulle.
 *
 * Raden sorterer bare det den viser, og på de innebygde demokartene faller
 * Annotering og Sporing bort (`kunEgne`) — de står fortsatt i brukerens lagrede
 * rekkefølge og skal ikke miste plassen sin av at man sorterte et kart der de
 * ikke finnes. Hver skjulte id blir derfor liggende ETTER den synlige den lå
 * etter fra før; lå den først av alt, blir den liggende først.
 */
export function flettSynligRekkefolge(full, synligNy) {
  const synlig = new Set(synligNy)
  const etter = new Map()
  let forrige = null
  for (const id of Array.isArray(full) ? full : []) {
    if (synlig.has(id)) { forrige = id; continue }
    const arr = etter.get(forrige) || []
    arr.push(id)
    etter.set(forrige, arr)
  }
  const ut = [...(etter.get(null) || [])]
  for (const id of synligNy) {
    ut.push(id)
    for (const skjult of etter.get(id) || []) ut.push(skjult)
  }
  return normaliserRekkefolge(ut)
}

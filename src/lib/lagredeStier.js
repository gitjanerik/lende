// Lagrede stier (v9.0.43): en rute fra Stifinner eller Runde som brukeren har
// tatt vare på. Lagres i `entry.stier[]` på kartet, som GPS-sporene i
// `entry.tracks[]`. Geometrien ER sannheten — stinettet kan endre seg ved neste
// bygg, og en lagret tur som stille blir en annen tur er verre enn ingen.
// Oppskriften (start, mål, via) følger med for deling og for å kunne følge
// stien i Stifinner.
//
//   { id, navn, opprettet, type: 'sti' | 'rundtur', coordinates: [[x, y]],
//     lengthM, stigningM, fallM, gangtidMin, synlig,
//     oppskrift: { start: {svgX, svgY}, maal: {svgX, svgY}, via: [{svgX, svgY}] } }
//
// Ren og DOM-fri; composable-en (useLagredeStier) eier lagring og tegning.

const MND = ['jan.', 'feb.', 'mars', 'apr.', 'mai', 'juni', 'juli', 'aug.', 'sep.', 'okt.', 'nov.', 'des.']

export function kortDato(ms) {
  const d = new Date(ms)
  return `${d.getDate()}. ${MND[d.getMonth()]}`
}

function km(m) {
  return `${(m / 1000).toFixed(1).replace('.', ',')} km`
}

/** Auto-navn: «Sandtjern → Vardåsen», «Runde fra Kolsås · 6,2 km» eller «Sti 17. des.». */
export function autoStiNavn({ isLoop = false, startSted = null, maalSted = null, lengdeM = 0, naa = Date.now() } = {}) {
  if (isLoop) {
    return startSted ? `Runde fra ${startSted} · ${km(lengdeM)}` : `Runde ${kortDato(naa)} · ${km(lengdeM)}`
  }
  if (startSted && maalSted && startSted !== maalSted) return `${startSted} → ${maalSted}`
  if (maalSted) return `Sti til ${maalSted}`
  return `Sti ${kortDato(naa)}`
}

const punkt = (p) => (p && Number.isFinite(p.svgX) && Number.isFinite(p.svgY)
  ? { svgX: +p.svgX.toFixed(1), svgY: +p.svgY.toFixed(1) } : null)

export function lagSti(rute, {
  isLoop = false, start = null, maal = null, via = [], climb = null,
  gangtidMin = null, navn, naa = Date.now(),
  id = 's' + Math.random().toString(36).slice(2, 10),
} = {}) {
  const coordinates = (rute?.coordinates ?? []).map((c) => [+c[0].toFixed(1), +c[1].toFixed(1)])
  return {
    id,
    navn: navn ?? autoStiNavn({ isLoop, lengdeM: rute?.lengthM ?? 0, naa }),
    opprettet: naa,
    type: isLoop ? 'rundtur' : 'sti',
    coordinates,
    lengthM: Math.round(rute?.lengthM ?? 0),
    stigningM: climb ? Math.round(climb.ascent) : null,
    fallM: climb ? Math.round(climb.descent) : null,
    gangtidMin: Number.isFinite(gangtidMin) ? gangtidMin : null,
    synlig: true,
    oppskrift: {
      start: punkt(start),
      maal: punkt(isLoop ? start : maal),
      via: (via ?? []).map(punkt).filter(Boolean),
    },
  }
}

// Antatt ganghastighet for estimert tid (m/min ≈ 4 km/t).
const WALK_M_PER_MIN = 4000 / 60
// Naismith-tillegg: +1 min per 10 høydemeter stigning (600 m/t vertikalt).
const ASCENT_M_PER_MIN = 10
// Mildt tillegg for nedstigning: +1 min per 30 høydemeter fall.
const DESCENT_M_PER_MIN = 30

/** Estimert gangtid. Uten høydeprofil (`climb`) regnes bare distansen. */
export function estGangtidMin(lengthM, climb = null) {
  let min = lengthM / WALK_M_PER_MIN
  if (climb) {
    min += (climb.ascent || 0) / ASCENT_M_PER_MIN
    min += (climb.descent || 0) / DESCENT_M_PER_MIN
  }
  return Math.max(1, Math.round(min))
}

/** Flytt innholdet brukeren har på et kart over til et ark med en annen utstrekning. */
export function flyttBrukerdata(entry, tilUtmBbox) {
  const fra = entry?.utmBbox
  if (!fra || !tilUtmBbox) return {}
  const dx = fra.minE - tilUtmBbox.minE, dy = tilUtmBbox.maxN - fra.maxN
  const p = (q) => (q ? { svgX: q.svgX + dx, svgY: q.svgY + dy } : q)
  return {
    ...(entry.importertFra ? { importertFra: entry.importertFra } : {}),
    ...(entry.stier?.length ? {
      stier: entry.stier.map((s) => ({
        ...s,
        coordinates: s.coordinates.map(([x, y]) => [x + dx, y + dy]),
        oppskrift: s.oppskrift && {
          start: p(s.oppskrift.start), maal: p(s.oppskrift.maal), via: (s.oppskrift.via ?? []).map(p),
        },
      })),
    } : {}),
    ...(entry.annotations?.length ? {
      annotations: entry.annotations.map((a) => ({ ...a, x: a.x + dx, y: a.y + dy })),
    } : {}),
  }
}

/** Samme geometri? Brukes så «Lagre» ikke lager en kopi av det som alt er lagret. */
export function sammeSti(a, b) {
  const ka = a?.coordinates, kb = b?.coordinates
  if (!ka?.length || !kb?.length || ka.length !== kb.length) return false
  const naer = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1
  if (!naer(ka[0], kb[0]) || !naer(ka[ka.length - 1], kb[kb.length - 1])) return false
  return Math.abs((a.lengthM ?? 0) - (b.lengthM ?? 0)) < 2
}

export function stiAntallTittel(n) {
  return n === 1 ? '1 lagret sti' : `${n} lagrede stier`
}

export function stedsmerkeAntallTittel(n) {
  return n === 1 ? '1 stedsmerke' : `${n} stedsmerker`
}

/** Telleren «Mine kart» leser fra meta-storet, der stier og merker er strippet. */
export function innholdsTall(entry) {
  return {
    antallStier: Array.isArray(entry?.stier) ? entry.stier.length : 0,
    antallStedsmerker: Array.isArray(entry?.annotations)
      ? entry.annotations.filter((a) => a?.isomCode === '999').length : 0,
  }
}

const MAKS_I_CHAT = 10
// Profilen er bare for den VALGTE stien — det er den spørsmålene gjelder, og
// ti profiler ville sprengt konteksten.
const PROFIL_STEG_M = 250

/**
 * Stiene slik chatten ser dem. Avhengighetene sendes inn (som
 * stedsmerkerForChat), så funksjonen kan testes uten DEM og kart-meta.
 */
export function stierForChat(stier, { tilWgs, naermeste, valgtId = null, profilFor = null } = {}) {
  if (!Array.isArray(stier) || !stier.length || !tilWgs) return null
  const ende = (c) => {
    if (!c) return undefined
    const { lat, lon } = tilWgs(c[0], c[1])
    const sted = naermeste?.(c[0], c[1])
    return { lat: +lat.toFixed(5), lon: +lon.toFixed(5), ...(sted?.name ? { naermesteSted: sted.name } : {}) }
  }
  const kort = (s, nr) => ({
    nr,
    navn: s.navn,
    type: s.type,
    lengdeM: s.lengthM,
    ...(Number.isFinite(s.stigningM) ? { stigningM: s.stigningM, fallM: s.fallM } : {}),
    ...(Number.isFinite(s.gangtidMin) ? { estimertGangtidMin: s.gangtidMin } : {}),
    start: ende(s.coordinates?.[0]),
    ...(s.type === 'rundtur' ? {} : { maal: ende(s.coordinates?.[s.coordinates.length - 1]) }),
    synlig: s.synlig !== false,
    lagret: new Date(s.opprettet).toISOString().slice(0, 10),
  })
  const ut = { antall: stier.length, stier: stier.slice(0, MAKS_I_CHAT).map((s, i) => kort(s, i + 1)) }
  const vi = valgtId ? stier.findIndex((s) => s.id === valgtId) : -1
  if (vi >= 0) {
    const valgt = kort(stier[vi], vi + 1)
    const prof = profilFor?.(stier[vi])
    if (prof?.samples?.length) {
      valgt.hoyesteM = Math.round(prof.maxElev)
      valgt.lavesteM = Math.round(prof.minElev)
      valgt.profil = tynnProfil(prof.samples)
    }
    ut.valgt = valgt
  }
  return ut
}

export function tynnProfil(samples, stegM = PROFIL_STEG_M) {
  const ut = []
  let neste = 0
  for (const s of samples) {
    if (s.elev == null) continue
    if (s.distM >= neste || s === samples[samples.length - 1]) {
      ut.push({ km: +(s.distM / 1000).toFixed(2), moh: Math.round(s.elev) })
      neste = s.distM + stegM
    }
  }
  return ut
}

function avstandTilSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay
  const l2 = dx * dx + dy * dy
  const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

/** Den synlige stien nærmest (x, y) innen `tolM` meter, eller null. `utenom` er en id som ikke tegnes (den som følges). */
export function stiNaerPunkt(stier, x, y, tolM, { utenom = null } = {}) {
  let best = null, bestD = tolM
  for (const s of stier ?? []) {
    if (s.synlig === false || s.id === utenom) continue
    const c = s.coordinates ?? []
    for (let i = 1; i < c.length; i++) {
      const d = avstandTilSegment(x, y, c[i - 1][0], c[i - 1][1], c[i][0], c[i][1])
      if (d <= bestD) { bestD = d; best = s }
    }
  }
  return best
}

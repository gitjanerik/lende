// Landemerkene som har egen 3D-modell. Ett oppslag for 3D, 2D-kortet og «Om», og
// kilden til ATTRIBUTION.md. En modell uten godkjent lisens skal ikke inn her.

/** Lisensene som er godkjent. Alle tillater kommersiell bruk. */
export const GODKJENTE_LISENSER = {
  'CC0-1.0': { navn: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/', kreditering: false },
  'CC-BY-4.0': { navn: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/', kreditering: true },
}

const EGEN = {
  skaper: 'Lende',
  lisens: 'CC-BY-4.0',
  kommersiell: true,
  kilde: 'Høydedata © Kartverket',
  kildeUrl: 'https://hoydedata.no/',
  kreditering: 'Egen modell, bygget på høydedata © Kartverket (CC BY 4.0)',
  endringer: 'Grunnflate, høyder og takform er målt i laserdata. Fasader og farger er forenklet og tegnet for hånd.',
}

/**
 * `midt` er modellens nullpunkt i UTM 32. `vinkel` er u-aksens retning i grader mot
 * klokka fra øst, og v-aksen står 90 grader videre. `front` er siden man ser bygget fra
 * når det åpnes, også i grader fra øst. `fot` er omrissene i [u, v], og
 * det er de som fjerner de vanlige husene under. Har bygget `laser`, er formen utledet av
 * laserdata innenfor omrissene (scripts/bak-landemerker.mjs). Ellers er den i modeller.js.
 * `laser.vegg` er én farge, eller én per omriss.
 */
export const LANDEMERKER = [
  {
    id: 'slottet', navn: 'Det kongelige slott', kort: 'Slottet', by: 'Oslo', aar: '1849', arkitekt: 'H.D.F. Linstow',
    midt: [596575, 6643441], front: -45, vinkel: 61.5, bakke: 34.5, hoyde: 28,
    fot: [[[-46, -30], [-8, -30], [-8, -38], [21, -38], [21, -30], [59, -30], [59, 38], [41, 38], [41, -2], [-27, -2], [-27, 38], [-46, 38]]],
    ...EGEN,
  },
  {
    id: 'operaen', navn: 'Operahuset', kort: 'Operaen', by: 'Oslo', aar: '2008', arkitekt: 'Snøhetta',
    midt: [598055, 6642408], front: 215, vinkel: 66, bakke: 2.6, hoyde: 36,
    fot: [[[-61, -97], [4, -88], [50, -80], [50, -22], [41, 40], [-14, 100], [-61, 100]]],
    ...EGEN,
  },
  {
    id: 'munch', navn: 'MUNCH', kort: 'MUNCH', by: 'Oslo', aar: '2021', arkitekt: 'estudio Herreros',
    midt: [598163, 6642200], front: 205, vinkel: 66, bakke: 2.8, hoyde: 58,
    fot: [[[-36, -31], [45, -31], [45, 24], [3, 24], [-36, 19]]],
    ...EGEN,
  },
  {
    id: 'plaza', navn: 'Oslo Plaza', kort: 'Plaza', by: 'Oslo', aar: '1990', arkitekt: 'White Arkitekter',
    midt: [598192, 6642953], front: 285, vinkel: 31, bakke: 4, hoyde: 110,
    fot: [[[-26, -6], [39, -6], [39, 15], [-26, 15]]],
    ...EGEN,
  },
  {
    id: 'posthuset', navn: 'Posthuset', kort: 'Posthuset', by: 'Oslo', aar: '1975', arkitekt: 'Rolf Christian Krognes',
    midt: [598128, 6642855], front: 285, vinkel: 65.5, bakke: 4.3, hoyde: 108,
    fot: [[[-14.5, -12], [14.5, -12], [14.5, 59], [-14.5, 59]]],
    ...EGEN,
  },
  {
    id: 'raadhuset', navn: 'Oslo rådhus', kort: 'Rådhuset', by: 'Oslo', aar: '1950', arkitekt: 'Arnstein Arneberg og Magnus Poulsson',
    midt: [596945.5, 6642880], front: 222, vinkel: 66.5, bakke: 4.3, hoyde: 75,
    fot: [[[-37, -33], [49, -33], [49, 32], [-37, 32]]],
    ...EGEN,
  },
  {
    id: 'barcode', navn: 'Barcode', kort: 'Barcode', by: 'Oslo', aar: '2009–2016', arkitekt: 'Blant andre Snøhetta, MVRDV, Dark og a-lab',
    midt: [598410, 6642490], vinkel: 66, front: 225, bakke: 4, hoyde: 66,
    fot: [[[-50, 147], [24, 147], [24, 173], [-50, 173]], [[-51, 98], [27, 98], [27, 141], [-51, 141]], [[-51, 72], [31, 72], [31, 91], [-51, 91]], [[-51, 31], [38, 31], [38, 51], [-51, 51]], [[-51, 9], [43, 9], [43, 22], [-51, 22]], [[-51, -14], [52, -14], [52, 4], [-51, 4]], [[-51, -59], [57, -59], [57, -27], [-51, -27]], [[-51, -92], [57, -92], [57, -69], [-51, -69]], [[-49, -120], [54, -120], [54, -105], [-49, -105]], [[3, -155], [43, -155], [43, -140], [3, -140]], [[-52, -168], [33, -168], [33, -155], [-52, -155]]],
    laser: { vegg: ['#aebbc2', '#8f8a80', '#dfe5e6', '#a9a79f', '#4b4f52', '#c9cfd1', '#9c8f84', '#ece9e2', '#7d8a90', '#d5d8d6', '#b9a58c'], takfarge: '#a7abab' }, ...EGEN,
  },
  {
    id: 'deichman', navn: 'Deichman Bjørvika', kort: 'Deichman', by: 'Oslo', aar: '2020', arkitekt: 'Lund Hagem og Atelier Oslo',
    midt: [598014, 6642541], vinkel: 155.7, front: 215, bakke: 3, hoyde: 36,
    fot: [[[-40, -26], [40, -26], [40, 26], [-40, 26]]],
    laser: { vegg: '#dfe4e4', takfarge: '#c9cccb', glass: '#9fb4bd', etasje: 5 }, ...EGEN,
  },
  {
    id: 'stortinget', navn: 'Stortinget', kort: 'Stortinget', by: 'Oslo', aar: '1866', arkitekt: 'Emil Victor Langlet',
    midt: [597307, 6643001], vinkel: -28.2, front: 150, bakke: 12, hoyde: 24,
    fot: [[[-36, -33], [36, -33], [36, 33], [-36, 33]]],
    laser: { vegg: '#d8b98a', takfarge: '#7d8a80', glass: '#5d564c', etasje: 6 }, ...EGEN,
  },
  {
    id: 'domkirken', navn: 'Oslo domkirke', kort: 'Domkirken', by: 'Oslo', aar: '1697', arkitekt: 'Ukjent, ombygd av Alexis de Chateauneuf',
    midt: [597685, 6642961], vinkel: -23.5, front: 240, bakke: 8, hoyde: 40,
    fot: [[[-32, -24], [32, -24], [32, 24], [-32, 24]]],
    laser: { vegg: '#a66d50', takfarge: '#6f8f80', vindu: 0, valg: { avvik: 2.2, minFlateM2: 24, tolM: 1.5 } }, ...EGEN,
  },
  {
    id: 'nationaltheatret', navn: 'Nationaltheatret', kort: 'Nationaltheatret', by: 'Oslo', aar: '1899', arkitekt: 'Henrik Bull',
    midt: [596976, 6643147], vinkel: -29, front: -30, bakke: 14, hoyde: 28,
    fot: [[[-46, -23], [46, -23], [46, 23], [-46, 23]]],
    laser: { vegg: '#dcc08c', takfarge: '#74867c', glass: '#5d564c', etasje: 5.5 }, ...EGEN,
  },
  {
    id: 'universitetet', navn: 'Universitetet i Oslo, Domus Media', kort: 'Universitetet', by: 'Oslo', aar: '1851', arkitekt: 'Christian H. Grosch',
    midt: [597043, 6643290], vinkel: 61.5, front: -118, bakke: 16, hoyde: 25,
    fot: [[[-44, -40], [44, -40], [44, 40], [-44, 40]]],
    laser: { vegg: '#e2d3ab', takfarge: '#7b827e', glass: '#565f66', etasje: 5 }, ...EGEN,
  },
  {
    id: 'spektrum', navn: 'Oslo Spektrum', kort: 'Spektrum', by: 'Oslo', aar: '1990', arkitekt: 'LPO arkitekter',
    midt: [598115, 6643029], vinkel: 31.1, front: 240, bakke: 4, hoyde: 30,
    fot: [[[-50, -38], [50, -38], [50, 38], [-50, 38]]],
    laser: { vegg: '#9a6a52', takfarge: '#8b8f8e', vindu: 0 }, ...EGEN,
  },
]

/** Ønsket, men uten en modell vi kan bruke ennå. Vises i ATTRIBUTION.md. */
export const MANGLER = [
  { navn: 'Akershus festning', by: 'Oslo', hvorfor: 'Ingen fri modell funnet. Kan bygges av laserdata.' },
  { navn: 'Astrup Fearnley Museet', by: 'Oslo', hvorfor: 'Ingen fri modell funnet. Kan bygges av laserdata.' },
  { navn: 'Holmenkollbakken', by: 'Oslo', hvorfor: 'Ingen fri modell funnet. Kan bygges av laserdata.' },
]

/** [u, v] i modellen → [øst, nord] i UTM 32. Ren. */
export function tilUtm({ midt, vinkel }, [u, v]) {
  const c = Math.cos((vinkel * Math.PI) / 180), s = Math.sin((vinkel * Math.PI) / 180)
  return [midt[0] + u * c - v * s, midt[1] + u * s + v * c]
}

/** Landemerkene med hele grunnflaten på arket, med omriss i arkets meter. Ren. */
export function landemerkerPaaArket({ minE, minN, widthM, heightM }) {
  const til = (l) => (p) => { const [e, n] = tilUtm(l, p); return [e - minE, heightM - (n - minN)] }
  return LANDEMERKER.map((l) => {
    const omriss = l.fot.map((r) => r.map(til(l)))
    const alle = omriss.flat()
    const x = alle.reduce((s, p) => s + p[0], 0) / alle.length, y = alle.reduce((s, p) => s + p[1], 0) / alle.length
    return { ...l, x, y, omriss }
  }).filter((l) => l.omriss.flat().every(([x, y]) => x >= 0 && y >= 0 && x <= widthM && y <= heightM))
}

const TREFF_M = 15

/** Landemerket et trykk på kartet gjelder, eller null. x og y i arkets meter. Ren. */
export function landemerkeVed(x, y, meta) {
  return landemerkerPaaArket(meta).find((l) => l.omriss.some((r) => inni(r, [x, y])
    || r.some((a, i) => {
      const b = r[(i + 1) % r.length], dx = b[0] - a[0], dy = b[1] - a[1]
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)))
      return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y) < TREFF_M
    }))) ?? null
}

function inni(ring, [x, y]) {
  let inne = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inne = !inne
  }
  return inne
}

/** Husene uten dem landemerkene erstatter: midten, eller over halve omrisset, er inne. Ren. */
export function utenLandemerkehus(hus, landemerker) {
  const ringer = landemerker.flatMap((l) => l.omriss)
  if (!ringer.length) return hus
  return hus.filter((h) => {
    const m = h.reduce((s, p) => [s[0] + p[0] / h.length, s[1] + p[1] / h.length], [0, 0])
    return !ringer.some((r) => inni(r, m) || h.filter((p) => inni(r, p)).length > h.length / 2)
  })
}

/** Blikket som åpner 3D på et landemerke. Ren. */
export const stedForLandemerke = (l) => ({
  x: l.x, y: l.y, navn: l.navn, landemerke: l.id, modell: true, loft: l.hoyde * 0.45, vinkelFra: l.front,
  radiusM: Math.max(75, l.hoyde * 0.8, ...l.fot.flat().map(([u, v]) => 0.8 * Math.hypot(u, v))),
})

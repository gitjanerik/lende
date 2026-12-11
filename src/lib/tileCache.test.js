import { describe, it, expect } from 'vitest'
import { tileDistance, selectTilesToEvict, tileOffset, rectOverlapFraction, tilesAreGridCompatible, findGridGaps, plassIArket, flisTakForAreal, arkCelleAntall, foreldreloseFliser, MIN_ARK_FLISER, MAKS_ARK_FLISER } from './tileCache.js'

const at = (id, lat, lon) => ({ id, center: { lat, lon } })

describe('tileDistance', () => {
  it('er 0 for samme punkt', () => {
    expect(tileDistance({ lat: 59.9, lon: 10.7 }, { lat: 59.9, lon: 10.7 })).toBe(0)
  })

  it('vokser monotont med avstand', () => {
    const c = { lat: 59.9, lon: 10.7 }
    const near = tileDistance(c, { lat: 59.91, lon: 10.7 })
    const far = tileDistance(c, { lat: 60.0, lon: 10.7 })
    expect(far).toBeGreaterThan(near)
  })

  it('returnerer Infinity ved manglende senter', () => {
    expect(tileDistance(null, { lat: 1, lon: 2 })).toBe(Infinity)
    expect(tileDistance({ lat: 1, lon: 2 }, undefined)).toBe(Infinity)
    expect(tileDistance({ lon: 2 }, { lat: 1, lon: 2 })).toBe(Infinity)
  })
})

describe('selectTilesToEvict', () => {
  const center = { lat: 59.90, lon: 10.70 }

  it('sletter ingenting når antallet er på/under cap', () => {
    const tiles = [at('a', 59.90, 10.70), at('b', 59.91, 10.71)]
    expect(selectTilesToEvict(tiles, center, 2)).toEqual([])
    expect(selectTilesToEvict(tiles, center, 5)).toEqual([])
  })

  it('sletter de fjerneste flisene først', () => {
    const tiles = [
      at('near', 59.90, 10.70),   // = senter
      at('mid', 59.93, 10.70),
      at('far', 60.05, 10.70),    // lengst unna
    ]
    // cap = 2 → 1 skal slettes: den fjerneste («far»)
    expect(selectTilesToEvict(tiles, center, 2)).toEqual(['far'])
  })

  it('sletter flere når cachen er langt over cap, fjerneste-først', () => {
    const tiles = [
      at('a', 59.90, 10.70),
      at('b', 59.92, 10.70),
      at('c', 59.95, 10.70),
      at('d', 60.10, 10.70),  // fjernest
    ]
    // cap = 2 → 2 slettes: de to fjerneste (d, c) i den rekkefølgen
    expect(selectTilesToEvict(tiles, center, 2)).toEqual(['d', 'c'])
  })

  it('beskytter aldri-slett-id-er selv om de er fjernest', () => {
    const tiles = [
      at('near', 59.90, 10.70),
      at('mid', 59.93, 10.70),
      at('far', 60.05, 10.70),
    ]
    // cap = 2, men «far» er beskyttet → nest-fjerneste («mid») slettes i stedet
    expect(selectTilesToEvict(tiles, center, 2, ['far'])).toEqual(['mid'])
  })

  it('overskrider ikke ved å slette beskyttede fliser', () => {
    const tiles = [at('a', 59.90, 10.70), at('b', 59.95, 10.70), at('c', 60.05, 10.70)]
    // cap = 1 ⇒ vil slette 2, men a+b beskyttet ⇒ kun «c» kan slettes
    expect(selectTilesToEvict(tiles, center, 1, ['a', 'b'])).toEqual(['c'])
  })

  it('tåler manglende senter på en flis (behandles som fjernest)', () => {
    const tiles = [
      at('near', 59.90, 10.70),
      { id: 'broken' },           // mangler center → Infinity-avstand
      at('mid', 59.93, 10.70),
    ]
    expect(selectTilesToEvict(tiles, center, 2)).toEqual(['broken'])
  })

  it('returnerer [] for ugyldig input', () => {
    expect(selectTilesToEvict(null, center, 2)).toEqual([])
    expect(selectTilesToEvict(undefined, center, 2)).toEqual([])
  })
})

describe('tileOffset', () => {
  it('en nabo rett øst plasseres én bredde til høyre, samme y', () => {
    // aktiv: minE=1000, maxN=5000, 500 m bred. nabo rett øst: minE=1500, maxN=5000.
    const active = { minE: 1000, maxN: 5000 }
    const ghost = { minE: 1500, maxN: 5000 }
    expect(tileOffset(active, ghost)).toEqual({ dx: 500, dy: 0 })
  })

  it('en nabo rett nord plasseres over (negativ y) pga speilet akse', () => {
    // nabo nord har høyere maxN → mindre y (oppover på skjermen)
    const active = { minE: 1000, maxN: 5000 }
    const ghost = { minE: 1000, maxN: 5500 }
    expect(tileOffset(active, ghost)).toEqual({ dx: 0, dy: -500 })
  })

  it('en nabo sør får positiv y (nedover)', () => {
    const active = { minE: 1000, maxN: 5000 }
    const ghost = { minE: 1000, maxN: 4500 }
    expect(tileOffset(active, ghost)).toEqual({ dx: 0, dy: 500 })
  })

  it('returnerer null ved manglende koordinater', () => {
    expect(tileOffset(null, { minE: 1, maxN: 2 })).toBeNull()
    expect(tileOffset({ minE: 1, maxN: 2 }, { minE: 1 })).toBeNull()
  })
})

describe('tilesAreGridCompatible', () => {
  // aktiv flis: origo (1000, 4000), 500×600 m
  const active = { minE: 1000, minN: 4000, widthM: 500, heightM: 600 }

  it('godtar nabo rett øst (på gitteret, samme størrelse)', () => {
    expect(tilesAreGridCompatible(active, { minE: 1500, minN: 4000, widthM: 500, heightM: 600 })).toBe(true)
  })

  it('godtar diagonal nabo på gitteret', () => {
    expect(tilesAreGridCompatible(active, { minE: 1500, minN: 4600, widthM: 500, heightM: 600 })).toBe(true)
  })

  it('godtar nabo vest/sør (negativt offset)', () => {
    expect(tilesAreGridCompatible(active, { minE: 500, minN: 4000, widthM: 500, heightM: 600 })).toBe(true)
    expect(tilesAreGridCompatible(active, { minE: 1000, minN: 3400, widthM: 500, heightM: 600 })).toBe(true)
  })

  it('godtar float-rest innen toleranse (wrap-around)', () => {
    // delta = 999.6 ≈ 2*500 - 0.4 → wrap-around-restavstand 0.4 ≤ 1
    expect(tilesAreGridCompatible(active, { minE: 1999.6, minN: 4000, widthM: 500, heightM: 600 })).toBe(true)
  })

  it('avviser ulik størrelse (bredde/høyde utenfor toleranse)', () => {
    expect(tilesAreGridCompatible(active, { minE: 1500, minN: 4000, widthM: 550, heightM: 600 })).toBe(false)
    expect(tilesAreGridCompatible(active, { minE: 1500, minN: 4000, widthM: 500, heightM: 650 })).toBe(false)
  })

  it('avviser samme størrelse men utenfor gitteret', () => {
    // forskjøvet en halv flis i øst → ikke på gitteret
    expect(tilesAreGridCompatible(active, { minE: 1250, minN: 4000, widthM: 500, heightM: 600 })).toBe(false)
  })

  it('avviser null / 0-størrelse input', () => {
    expect(tilesAreGridCompatible(null, active)).toBe(false)
    expect(tilesAreGridCompatible(active, null)).toBe(false)
    expect(tilesAreGridCompatible({ minE: 0, minN: 0, widthM: 0, heightM: 600 }, active)).toBe(false)
    expect(tilesAreGridCompatible(active, { minE: 1500, minN: 4000, widthM: 0, heightM: 600 })).toBe(false)
  })
})

describe('rectOverlapFraction', () => {
  const a = { x: 0, y: 0, w: 100, h: 100 }

  it('er 0 for abuttende (ikke-overlappende) rektangler', () => {
    expect(rectOverlapFraction(a, { x: 100, y: 0, w: 100, h: 100 })).toBe(0)
  })

  it('er 1 for identiske rektangler', () => {
    expect(rectOverlapFraction(a, { x: 0, y: 0, w: 100, h: 100 })).toBe(1)
  })

  it('regner riktig delvis overlapp', () => {
    // b dekker høyre halvdel av a → 50 %
    expect(rectOverlapFraction(a, { x: 50, y: 0, w: 100, h: 100 })).toBeCloseTo(0.5)
    // forskjøvet både x og y med 50 → 25 % overlapp
    expect(rectOverlapFraction(a, { x: 50, y: 50, w: 100, h: 100 })).toBeCloseTo(0.25)
  })

  it('er 0 for ugyldig/0-areal input', () => {
    expect(rectOverlapFraction(null, a)).toBe(0)
    expect(rectOverlapFraction({ x: 0, y: 0, w: 0, h: 100 }, a)).toBe(0)
  })
})

describe('findGridGaps', () => {
  const W = 4000, H = 6000
  const active = { w: W, h: H }
  // Nabo-flis i celle (col,row) uttrykt i aktiv-flis-meter-rom.
  const cell = (col, row) => ({ x: col * W, y: row * H })

  it('gir ingen hull for bare aktiv flis', () => {
    expect(findGridGaps(active, [])).toEqual([])
  })

  it('gir ingen hull for et komplett 2×2', () => {
    // aktiv = (0,0); naboer = (1,0),(0,1),(1,1)
    const gaps = findGridGaps(active, [cell(1, 0), cell(0, 1), cell(1, 1)])
    expect(gaps).toEqual([])
  })

  it('finner en manglende senter-celle i et 3×3', () => {
    const ghosts = []
    for (let r = 0; r <= 2; r++) for (let c = 0; c <= 2; c++) {
      if ((c === 0 && r === 0) || (c === 1 && r === 1)) continue
      ghosts.push(cell(c, r))
    }
    const gaps = findGridGaps(active, ghosts)
    expect(gaps).toHaveLength(1)
    expect(gaps[0]).toMatchObject({ col: 1, row: 1, x: W, y: H })
  })

  it('en manglende celle i en enkelt rad er en kant, ikke et hull', () => {
    expect(findGridGaps(active, [cell(2, 0), cell(3, 0)])).toEqual([])
  })

  it('rapporterer IKKE fantom-hull for en diagonal mosaikk', () => {
    // (0,0)+(1,-1)+(2,-2): bounding-box-logikken ga før 6 fantom-hull. Ingen
    // celle er omsluttet på en hel akse → ingen hull.
    const gaps = findGridGaps(active, [cell(1, -1), cell(2, -2)])
    expect(gaps).toEqual([])
  })

  it('rapporterer IKKE hull for et L-formet sett (kun hjørne-nabofliser)', () => {
    // (0,0)+(1,1): hjørne-cellene (1,0)/(0,1) har bare én nabo på hver akse →
    // perimeter, ikke hull.
    const gaps = findGridGaps(active, [cell(1, 1)])
    expect(gaps).toEqual([])
  })

  it('et hakk i ytterkanten med fliser på tre sider er ikke et hull', () => {
    // Ark bygd bit for bit: (1,-1) har fliser vest, øst og sør, men ingen i nord.
    const ghosts = [cell(1, 0), cell(2, 0), cell(0, -1), cell(2, -1)]
    expect(findGridGaps(active, ghosts)).toEqual([])
  })

  it('ignorerer rektangler som ikke ligger på gitteret', () => {
    // en flis forskjøvet en halv celle (ikke en gitter-nabo) teller ikke
    const gaps = findGridGaps(active, [{ x: W * 0.5, y: 0 }])
    expect(gaps).toEqual([])
  })

  it('toler liten float-rest i offset', () => {
    const gaps = findGridGaps(active, [{ x: W + 0.3, y: 0 }, { x: 0, y: H - 0.2 }, cell(1, 1)])
    expect(gaps).toEqual([])
  })
})

describe('plassIArket — porten som hindrer bygg-og-slett', () => {
  it('gir plass når arket har rom under taket', () => {
    const p = plassIArket({ arkFliser: 9, nye: 7, max: 16 })
    expect(p.ok).toBe(true)
    expect(p.ledig).toBe(7)
    expect(p.mangler).toBe(0)
  })

  it('nekter når arket alt står på taket', () => {
    const p = plassIArket({ arkFliser: 16, nye: 5, max: 16 })
    expect(p.ok).toBe(false)
    expect(p.ledig).toBe(0)
    expect(p.mangler).toBe(5)
  })

  it('nekter delvis plass — brukeren skal se hvor mange som mangler', () => {
    const p = plassIArket({ arkFliser: 13, nye: 7, max: 16 })
    expect(p.ok).toBe(false)
    expect(p.ledig).toBe(3)
    expect(p.mangler).toBe(4)
  })

  it('siste flisa som fyller taket eksakt slipper gjennom', () => {
    expect(plassIArket({ arkFliser: 15, nye: 1, max: 16 }).ok).toBe(true)
    expect(plassIArket({ arkFliser: 15, nye: 2, max: 16 }).ok).toBe(false)
  })

  // FLIS-TAKET ER NI FRA v7.8.15 (`maxTiles` i MapView), og fra samme versjon er
  // det også taket lende-pilene SKJULES ved: `arketErFullt` i useMapExtend
  // spør DENNE funksjonen med `nye: 1` og leser `ledig === 0`. Derfor står
  // sekvensen her — den er kontrakten pilene og porten deler, og en endring i
  // gulvet under (`MAX_AUTO_TILES` som fallback) ville ellers flyttet begge
  // uten at noe sa fra.
  it('ni-taket: 1 → +3 → +5 fyller arket, og da er det ingenting ledig igjen', () => {
    expect(plassIArket({ arkFliser: 1, nye: 3, max: 9 }).ok).toBe(true)   // 1 → 4
    expect(plassIArket({ arkFliser: 4, nye: 5, max: 9 }).ok).toBe(true)   // 4 → 9
    // Fullt: `ledig === 0` er nøyaktig det `arketErFullt` leser.
    expect(plassIArket({ arkFliser: 9, nye: 1, max: 9 }).ledig).toBe(0)
    expect(plassIArket({ arkFliser: 9, nye: 1, max: 9 }).ok).toBe(false)
    // Og under taket er det IKKE fullt — pilene skal stå så lenge én flis får plass.
    expect(plassIArket({ arkFliser: 8, nye: 1, max: 9 }).ledig).toBe(1)
  })

    it('Kirkenes-sekvensen: 1 → +3 → +5 → +7 stopper på det fjerde steget ved 16', () => {
    // Arket vokser 1 → 4 → 9 → 16 → 25; taket er 16.
    const steg = [{ har: 1, nye: 3 }, { har: 4, nye: 5 }, { har: 9, nye: 7 }, { har: 16, nye: 9 }]
    expect(steg.map(s => plassIArket({ arkFliser: s.har, nye: s.nye, max: 16 }).ok))
      .toEqual([true, true, true, false])
    // Med grensa hevet til 36 går hele sekvensen igjennom.
    expect(steg.map(s => plassIArket({ arkFliser: s.har, nye: s.nye, max: 36 }).ok))
      .toEqual([true, true, true, true])
  })

  it('tåler tull i inndata uten å slippe gjennom et ubegrenset bygg', () => {
    expect(plassIArket().ok).toBe(true)              // 0 nye fliser er alltid ok
    expect(plassIArket({ arkFliser: NaN, nye: 99, max: 16 }).ok).toBe(false)
    expect(plassIArket({ arkFliser: -5, nye: 1, max: 0 }).tak).toBe(16)
  })
})

describe('flisTakForAreal (v8.0.6)', () => {
  it('gir 32 × 32 km uansett flisstørrelse', () => {
    expect(flisTakForAreal(8000, 8000)).toBe(16)
    expect(flisTakForAreal(4000, 4000)).toBe(64)
    expect(flisTakForAreal(16000, 16000)).toBe(4)
  })
  it('har et gulv på 2 × 2 og et tak for små fliser', () => {
    expect(flisTakForAreal(20000, 20000)).toBe(MIN_ARK_FLISER)
    expect(flisTakForAreal(1000, 1000)).toBe(MAKS_ARK_FLISER)
    expect(flisTakForAreal(undefined, 8000)).toBe(MIN_ARK_FLISER)
  })
})

describe('arkCelleAntall (v8.0.6)', () => {
  const r = (cx, cy, id) => ({ id, x: cx * 8000, y: cy * 8000, w: 8000, h: 8000 })
  it('teller aktiv flis med', () => {
    expect(arkCelleAntall([])).toBe(1)
    expect(arkCelleAntall([r(1, 0), r(0, 1)])).toBe(3)
  })
  it('teller to kart i samme celle som én flis — «2 av 3» på et ark med seks', () => {
    const seks = [r(1, 0), r(0, 1), r(1, 1), r(0, 2), r(1, 2)]
    expect(arkCelleAntall([...seks, r(0, 0, 'dobbel')])).toBe(6)
    expect(arkCelleAntall([...seks, r(1, 1, 'dobbel')])).toBe(6)
  })
})

describe('foreldreloseFliser (v9.0.24)', () => {
  const b = (minE, minN, w = 8000) => ({ minE, minN, maxE: minE + w, maxN: minN + w })
  const flis = (id, minE, minN, w) => ({ id, isAuto: true, utmBbox: b(minE, minN, w) })
  const kart = (id, minE, minN, w) => ({ id, utmBbox: b(minE, minN, w) })

  it('fliser uten noe kart på gitteret er foreldreløse', () => {
    expect(foreldreloseFliser([flis('a', 0, 0), flis('b', 8000, 0)])).toEqual(['a', 'b'])
  })

  it('fliser på gitteret til et kart beholdes', () => {
    const alle = [kart('k', 0, 0), flis('a', 8000, 0), flis('b', -16000, 24000)]
    expect(foreldreloseFliser(alle)).toEqual([])
  })

  it('fliser på et annet gitter eller i en annen størrelse ryddes', () => {
    const alle = [kart('k', 0, 0), flis('skjev', 8500, 0), flis('liten', 8000, 0, 4000), flis('ok', 0, 8000)]
    expect(foreldreloseFliser(alle)).toEqual(['skjev', 'liten'])
  })

  it('et kart uten utmBbox stopper all rydding', () => {
    expect(foreldreloseFliser([{ id: 'gammelt' }, flis('a', 0, 0)])).toEqual([])
  })

  it('en flis uten utmBbox røres ikke', () => {
    expect(foreldreloseFliser([{ id: 'x', isAuto: true }])).toEqual([])
  })
})

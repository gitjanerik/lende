import { describe, it, expect } from 'vitest'
import { fillNoData, buildContours, detectSummits, smoothGridGaussian, syntheticDEM, klippLinje } from './dem.js'
import { skjaerMedKant } from './demTileCache.js'
import { downsampleDem } from './demSampling.js'

const NO_DATA = -9999

function makeDem(values, cols, rows, { noData = NO_DATA, res = 10 } = {}) {
  return {
    data: Float32Array.from(values),
    cols,
    rows,
    transform: { originX: 0, originY: 0, pixelWidth: res, pixelHeight: res },
    noData,
    resolution: res,
  }
}

describe('smoothGridGaussian', () => {
  it('sigma ≤ 0.3 celler returnerer uendret referanse (for svakt)', () => {
    const data = Float32Array.from([1, 2, 3, 4])
    expect(smoothGridGaussian(data, 2, 2, 0.2)).toBe(data)
  })

  it('reduserer høyfrekvent varians (demper mikro-relieff)', () => {
    // Sjakkbrett-mønster = maks høyfrekvens. Glatting skal trekke det mot snittet.
    const cols = 16, rows = 16
    const data = new Float32Array(cols * rows)
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        data[r * cols + c] = (r + c) % 2 === 0 ? 10 : 0
    const variance = (arr) => {
      const m = arr.reduce((a, b) => a + b, 0) / arr.length
      return arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length
    }
    const out = smoothGridGaussian(data, cols, rows, 1.0)
    expect(out).not.toBe(data)
    expect(variance(out)).toBeLessThan(variance(data) * 0.5)
  })

  it('bevarer omtrent snittet (ingen bias) på en helning', () => {
    const cols = 32, rows = 32
    const data = new Float32Array(cols * rows)
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        data[r * cols + c] = c * 2   // jevn øst-helning
    const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length
    const out = smoothGridGaussian(data, cols, rows, 1.5)
    // Kant-klamping gir en bitteliten drift; snittet skal holde seg nær.
    expect(Math.abs(mean(out) - mean(data))).toBeLessThan(0.5)
  })
})

describe('fillNoData', () => {
  it('returnerer samme data-referanse når det ikke finnes noData', () => {
    const dem = makeDem([1, 2, 3, 4], 2, 2)
    const { data, hadNoData } = fillNoData(dem)
    expect(hadNoData).toBe(false)
    expect(data).toBe(dem.data)   // ingen kopi → byte-identisk pipeline
  })

  it('fyller en kant-noData-celle med snitt av gyldige naboer', () => {
    // 3×3, midtcellen er ekte, ett hjørne er noData. noData-cellen skal fylles
    // til en endelig verdi i terreng-spennet (ikke -9999).
    const dem = makeDem([
      NO_DATA, 100, 100,
      100, 100, 100,
      100, 100, 100,
    ], 3, 3)
    const { data, hadNoData } = fillNoData(dem)
    expect(hadNoData).toBe(true)
    expect(data[0]).toBe(100)
    for (const v of data) expect(v).toBeGreaterThan(0)   // ingen -9999 igjen
  })

  it('fyller en hel noData-periferi uten å etterlate -9999', () => {
    // Ekte terreng i en sentral blokk, hele ytre ring er noData (typisk
    // dekningsfri kant). Etter fyll skal ingen celle være noData/NaN.
    const cols = 9, rows = 9
    const vals = new Array(cols * rows).fill(NO_DATA)
    for (let y = 3; y <= 5; y++) {
      for (let x = 3; x <= 5; x++) vals[y * cols + x] = 120 + x + y
    }
    const dem = makeDem(vals, cols, rows)
    const { data } = fillNoData(dem)
    for (const v of data) {
      expect(Number.isFinite(v)).toBe(true)
      expect(v).not.toBe(NO_DATA)
    }
  })
})

describe('detectSummits', () => {
  // Bygg en DEM som er en jevn skråning fra V (lav) mot Ø (høy), med ÉN ekte
  // kolle midt på skråningen. Skråningens høyeste celle (Ø-kant) er IKKE en
  // topp (det stiger forbi vindus-kanten ikke, men den er global maks) — for å
  // teste «på vei opp»-tilfellet legger vi kollen lavere enn Ø-kanten.
  function rampWithBump(cols, rows, res, bump) {
    const vals = new Array(cols * rows)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        vals[y * cols + x] = 1000 + x * 5   // jevn øst-stigning, 5 m pr celle
      }
    }
    // legg en lokal kolle
    const { cx, cy, r, h } = bump
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const d = Math.hypot(x - cx, y - cy)
        if (d <= r) vals[y * cols + x] += h * (1 - d / r)
      }
    }
    return makeDem(vals, cols, rows, { res })
  }

  it('finner en ekte kolle, ikke et hellings-tall «på vei opp»', () => {
    const cols = 60, rows = 30, res = 10
    // Kolle ved (15, 15), radius 6 celler, +80 m over rampa der.
    const dem = rampWithBump(cols, rows, res, { cx: 15, cy: 15, r: 6, h: 80 })
    const summits = detectSummits(dem, { windowM: 100, minProminenceM: 15, maxCount: 10 })
    // Kollen skal være blant toppene; ingen topp skal ligge midt på den rene
    // rampa (der en celle alltid har en høyere nabo mot øst).
    expect(summits.length).toBeGreaterThan(0)
    const top = summits.find(s => Math.abs(s.gx - 15) <= 3 && Math.abs(s.gy - 15) <= 3)
    expect(top).toBeTruthy()
    // Ingen «topp» midt på rampa (f.eks. gx=30,gy=25 langt fra kollen): en
    // ren skråning har ingen lokale maksima i et 100 m-vindu.
    const onRamp = summits.some(s => s.gx === 30 && s.gy === 25)
    expect(onRamp).toBe(false)
  })

  it('finner toppen på et ~10 m-nedskalert fint (2 m) DEM (perf-fiks)', () => {
    // mapBuilder kjører detectSummits på et nedskalert DEM fordi 250 m-vinduet
    // på et 2 m-rutenett blir 125 celler ⇒ ~48 s. Nedskalering til 10 m må
    // fortsatt finne toppen (world-koord bevart av downsampleDem).
    const fine = syntheticDEM(720, 720, { originX: 0, originY: 0, pixelWidth: 2, pixelHeight: 2 },
      [{ x: 360, y: 360, h: 200, sigma: 120 }], 100)
    const summits = detectSummits(downsampleDem(fine, 10), { windowM: 250, minProminenceM: 15, maxCount: 5 })
    expect(summits.length).toBeGreaterThan(0)
    // Toppen ligger i sentrum (world ~360, 360).
    const near = summits.find(s => Math.abs(s.x - 360) < 80 && Math.abs(s.y - 360) < 80)
    expect(near).toBeTruthy()
  })

  it('en flat havflate koster ikke et helt vindu per celle', () => {
    const cols = 820, rows = 820
    const data = new Float32Array(cols * rows)
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      data[y * cols + x] = 180 * Math.exp(-((x - 600) ** 2 + (y - 300) ** 2) / (2 * 30 * 30))
    }
    const dem = { data, cols, rows, noData: -9999, transform: { originX: 0, originY: 0, pixelWidth: 10, pixelHeight: -10 } }
    const t0 = performance.now()
    const summits = detectSummits(dem, { windowM: 250, minProminenceM: 15, maxCount: 60 })
    expect(performance.now() - t0).toBeLessThan(600)
    expect(summits).toHaveLength(1)
    expect(summits[0]).toMatchObject({ gx: 600, gy: 300, ele: 180 })
  })

  it('kollapser doble maksima i samme kolle til ett punkt', () => {
    const cols = 40, rows = 40, res = 10
    const dem = rampWithBump(cols, rows, res, { cx: 20, cy: 20, r: 8, h: 100 })
    const summits = detectSummits(dem, { windowM: 150, minProminenceM: 20, maxCount: 10 })
    // Én kolle → maks ett toppunkt innenfor dens radius.
    const near = summits.filter(s => Math.hypot(s.gx - 20, s.gy - 20) <= 8)
    expect(near.length).toBe(1)
  })
})

describe('buildContours med noData i periferien', () => {
  // Reproduserer «røde sirkler i periferien»: en flat terreng-skråning med en
  // klynge noData-celler. Uten fillNoData lager -9999↔terreng-spranget en
  // konsentrisk blink av ringer rundt klyngen. Med fyll skal antallet kontur-
  // features holde seg lavt (ingen blink).
  function rampWithHole() {
    const cols = 40, rows = 40
    const vals = new Float32Array(cols * rows)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        vals[y * cols + x] = 20 + x * 5   // jevn øst-vest-rampe, 20→215 m
      }
    }
    // noData-klynge midt i (3×3) — etterligner en dekningsfri flekk.
    for (let y = 18; y <= 20; y++) {
      for (let x = 18; x <= 20; x++) vals[y * cols + x] = NO_DATA
    }
    return makeDem(vals, cols, rows, { res: 10 })
  }

  it('lager ingen konsentrisk blink rundt en noData-klynge', () => {
    const dem = rampWithHole()
    const { features } = buildContours(dem, 20, 5)
    // En ren 20→215 m rampe gir ~10 kontur-linjer. En bullseye-blink ville
    // lagt mange korte ringer rundt klyngen og blåst tallet opp. Taket er
    // romslig men fanger regresjonen (uten fyll: titalls ekstra ringer).
    expect(features.length).toBeLessThan(20)
    // Ingen kontur skal ha en absurd lav «elevasjon» som bare -9999-spranget
    // kan produsere.
    for (const f of features) expect(f.elevation).toBeGreaterThan(0)
  })
})

describe('buildContours — periferi-void-masking (v9.3.37)', () => {
  // «Periferifeilen»: et noData-void mellom to ulike-høye kanter blir av
  // fillNoData en kunstig rampe, og rampens konturer er lange rette linjer som
  // vifter ut mot kantene. Masken skal klippe bort kontur-punkter over
  // opprinnelige noData-celler.
  it('legger ingen kontur-punkter inne i et periferi-void', () => {
    const cols = 60, rows = 60
    const vals = new Float32Array(cols * rows)
    // Lav vestlig platå (50 m) og høyt østlig platå (250 m) med et bredt
    // noData-belte i midten (kolonne 25–34). fillNoData ramper over beltet →
    // uten masking ville rampen gi rette konturlinjer tvers gjennom voidet.
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let v
        if (x < 25) v = 50
        else if (x > 34) v = 250
        else v = NO_DATA
        vals[y * cols + x] = v
      }
    }
    const dem = makeDem(vals, cols, rows, { res: 10 })
    const { features } = buildContours(dem, 20, 5)
    // Voidet er kolonne 25–34 → world-x 250…349 m. Ingen kontur-vertex skal
    // lande i det indre av voidet (gi rom for 1-celles dilatasjon ved kanten).
    const voidMinX = 26 * 10, voidMaxX = 33 * 10
    let inVoid = 0
    for (const f of features) {
      for (const [x] of f.coordinates) {
        if (x > voidMinX && x < voidMaxX) inVoid++
      }
    }
    expect(inVoid).toBe(0)
  })

  it('beholder INDRE lukkede ringer uberørt (kjegle som ikke når kanten)', () => {
    // En kjegle som flater ut til 0 godt INNENFOR rutenettet → alle konturer er
    // indre lukkede ringer som ikke berører grid-ytterkanten, og skal forbli
    // lukkede (closed !== false). Verifiserer at kant-klippingen (v10.1.x) ikke
    // rører konturer som ikke ligger ved kanten.
    const cols = 40, rows = 40
    const vals = new Float32Array(cols * rows)
    const cx = 20, cy = 20
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const d = Math.hypot(x - cx, y - cy)
        vals[y * cols + x] = Math.max(0, 200 - d * 20)  // når 0 ved d=10 ⇒ helt inne i 40×40
      }
    }
    const dem = makeDem(vals, cols, rows, { res: 10 })
    const { features } = buildContours(dem, 20, 5)
    expect(features.length).toBeGreaterThan(0)
    for (const f of features) expect(f.closed).not.toBe(false)
  })

  it('klipper bort grid-kant-følgende kontursegmenter (kant-spaghetti)', () => {
    // En monoton rampe (plan som stiger mot øst) → hver kontur krysser hele
    // kartet og «lukkes» av d3-contour LANGS ytterkanten. Med kant-klippingen
    // skal disse bli ÅPNE løp (closed === false) — ingen falske lukkede ringer
    // som tegner rektangel-kanter/hjørne-spaghetti — og ingen vertex skal ligge
    // PÅ selve ytterkanten (world-x/y = 0 eller cols/rows·res).
    const cols = 40, rows = 40
    const vals = new Float32Array(cols * rows)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) vals[y * cols + x] = x * 10   // 0…390 m øst-over
    }
    const res = 10
    const dem = makeDem(vals, cols, rows, { res })
    const { features } = buildContours(dem, 20, 5)
    expect(features.length).toBeGreaterThan(0)
    for (const f of features) {
      expect(f.closed).toBe(false)
      for (const [x, yy] of f.coordinates) {
        expect(x).toBeGreaterThan(0)
        expect(x).toBeLessThan(cols * res)
        expect(yy).toBeGreaterThan(0)
        expect(yy).toBeLessThan(rows * res)
      }
    }
  })
})

describe('klippLinje', () => {
  const rekt = [0, 0, 10, 10]

  it('lar en lukket ring helt innenfor stå', () => {
    const ring = [[2, 2], [8, 2], [8, 8], [2, 2]]
    expect(klippLinje(ring, true, rekt)).toEqual([{ pts: ring, closed: true }])
  })

  it('kapper en åpen linje nøyaktig på kanten', () => {
    const [bit] = klippLinje([[-5, 5], [5, 5], [15, 5]], false, rekt)
    expect(bit).toEqual({ pts: [[0, 5], [5, 5], [10, 5]], closed: false })
  })

  it('deler en linje som går ut og inn igjen', () => {
    const biter = klippLinje([[5, 5], [5, 15], [8, 15], [8, 5]], false, rekt)
    expect(biter.map((b) => b.pts)).toEqual([[[5, 5], [5, 10]], [[8, 10], [8, 5]]])
  })

  it('gjør en lukket ring som krysser kanten til åpne biter', () => {
    const biter = klippLinje([[5, 5], [15, 5], [15, 8], [5, 8], [5, 5]], true, rekt)
    expect(biter).toHaveLength(1)
    expect(biter[0].closed).toBe(false)
    expect(biter[0].pts[0]).toEqual([10, 8])
    expect(biter[0].pts.at(-1)).toEqual([10, 5])
  })
})

describe('buildContours — skjøten mellom to fliser', () => {
  const res = 20
  const hoyde = (x, y) => 300 + 120 * Math.sin(x / 700) * Math.cos(y / 500) + 0.02 * x + 60 * Math.sin(y / 230)
  // To fliser side om side på samme rutenett, hver hentet med én celle kant.
  function flis(minE, cols = 100, rows = 100) {
    const c2 = cols + 2, r2 = rows + 2
    const data = new Float32Array(c2 * r2)
    for (let r = 0; r < r2; r++) {
      for (let c = 0; c < c2; c++) data[r * c2 + c] = hoyde(minE + (c - 0.5) * res, (r - 0.5) * res)
    }
    return skjaerMedKant({
      data, cols: c2, rows: r2, noData: NO_DATA, resolution: res,
      transform: { originX: 0, originY: 0, pixelWidth: res, pixelHeight: res },
    })
  }
  // Endene som står på den loddrette kanten `x`. Hjørnene er holdt utenfor: der
  // kan biten på den ene sida være for kort til å telle som en kurve.
  const ender = (dem, x) => buildContours(dem, 20).features
    .flatMap((f) => (f.closed ? [] : [f.coordinates[0], f.coordinates.at(-1)])
      .filter((p) => Math.abs(p[0] - x) < 1e-6 && p[1] > 100 && p[1] < 1900)
      .map((p) => `${f.elevation}:${p[1].toFixed(3)}`))
    .sort()

  it('kurvene ender i samme punkt på hver side', () => {
    const vest = ender(flis(0), 2000), ost = ender(flis(2000), 0)
    expect(vest.length).toBeGreaterThan(10)
    expect(ost).toEqual(vest)
  })

  it('ingen kurve går utenfor utsnittet', () => {
    for (const f of buildContours(flis(0), 20).features) {
      for (const [x, y] of f.coordinates) {
        expect(x).toBeGreaterThanOrEqual(0)
        expect(x).toBeLessThanOrEqual(2000)
        expect(y).toBeGreaterThanOrEqual(0)
        expect(y).toBeLessThanOrEqual(2000)
      }
    }
  })

  it('uten kant slutter kurvene før kanten, som før', () => {
    const dem = flis(0)
    delete dem.kant
    expect(ender(dem, 2000)).toEqual([])
  })
})

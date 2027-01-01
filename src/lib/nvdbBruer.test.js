import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  bruAnslag, bruFakta, bruFeature, bruNaaler, bruNavn, bruerPaaArket, bruform, bruVed, harNaal, hentBruer, hentBruerVed, lesWkt, linjeLengde,
  stedForBru, tolkBru, tynnLinje, vegkartUrl,
} from './nvdbBruer.js'

const egenskaper = (o) => Object.entries(o).map(([navn, verdi]) => ({ navn, verdi }))
const objekt = ({ wkt, egen = false, veg = null, ...e } = {}) => ({
  id: 7,
  egenskaper: egenskaper({
    Navn: 'Testbrua', Brukategori: 'Vegbru', Status: 'Trafikkert ', Byggverkstype: 'Bjelkebru (300)', Lengde: 100, ...e,
  }),
  geometri: { wkt: wkt ?? 'LINESTRING Z (500000 6600000 10, 500100 6600000 12)', egengeometri: egen },
  lokasjon: { geometri: { wkt: veg ?? (egen ? null : wkt ?? 'LINESTRING Z (500000 6600000 10, 500100 6600000 12)') } },
})

describe('bruform', () => {
  it.each([
    ['Hengebru (731)', 'heng'], ['Skråstagbru (740)', 'skraastag'], ['Flytebru (766)', 'flyte'],
    ['Fagverksbru (621)', 'fagverk'], ['Sprengverksbru (664)', 'sprengverk'], ['Buebru (532)', 'bue'],
    ['Hvelvbru (560)', 'hvelv'], ['Bue/hvelv (5)', 'bue'], ['Platebru (2)', 'plate'], ['Kassebru (415)', 'kasse'],
    ['Stålbjelkebru (360)', 'bjelke'], ['Klaffebru (851)', 'bevegelig'], ['Reservebru (880)', 'bjelke'],
    [undefined, 'ukjent'], ['Henge/flytebru (7)', 'ukjent'],
  ])('%s → %s', (type, form) => expect(bruform(type)).toBe(form))

  it.each(['Kulvert, plassp (111)', 'Ferjekaibru (810)', 'Støttemur (911)', 'Tunnelportal (953)'])(
    '%s er ikke en bro', (type) => expect(bruform(type)).toBeNull())
})

describe('tolkBru', () => {
  it('tar med navn, mål og linja med høyder', () => {
    const b = tolkBru(objekt({ 'Lengste spenn': 30, Bredde: 8, Byggeår: 1975, Materialtype: 'Stål' }))
    expect(b).toMatchObject({ navn: 'Testbrua', form: 'bjelke', lengde: 100, spenn: 30, bredde: 8, byggeaar: 1975 })
    expect(b.linje).toEqual([[500000, 6600000, 10], [500100, 6600000, 12]])
    expect(b.midt).toEqual([500050, 6600000])
  })

  it('utelater kulverter, planlagte og nedlagte', () => {
    expect(tolkBru(objekt({ Brukategori: 'Bru i fylling' }))).toBeNull()
    expect(tolkBru(objekt({ Status: 'Planlagt ' }))).toBeNull()
    expect(tolkBru(objekt({ Status: 'Nedlagt/Sperret ' }))).toBeNull()
  })

  it('tegner ikke en bro som er stedfestet på veien under seg', () => {
    const b = tolkBru(objekt({ Lengde: 60, wkt: 'LINESTRING Z (500000 6600000 10, 500008 6600000 10)' }))
    expect(b.linje).toBeNull()
    expect(b.midt[0]).toBeGreaterThanOrEqual(500000)
  })

  it('en flate på tvers av veien gir retningen fra flaten', () => {
    const b = tolkBru(objekt({
      egen: true, Lengde: 60,
      wkt: 'POLYGON Z ((500000 6600000 20, 500006 6600000 20, 500006 6600060 20, 500000 6600060 20, 500000 6600000 20))',
      veg: 'LINESTRING Z (499990 6600030 12, 500016 6600030 12)',
    }))
    expect(linjeLengde(b.linje)).toBeCloseTo(60, 0)
    expect(b.linje[0][0]).toBeCloseTo(500003, 0)
    expect(b.linje[0][2]).toBe(20)
    expect(b.bredde).toBeCloseTo(6, 0)
  })

  it('en flate langs veien får veiens høyder', () => {
    const b = tolkBru(objekt({
      egen: true, Lengde: 60,
      wkt: 'POLYGON ((500000 6600000, 500006 6600000, 500006 6600060, 500000 6600060, 500000 6600000))',
      veg: 'LINESTRING Z (500003 6599950 12, 500003 6600110 12)',
    }))
    expect(linjeLengde(b.linje)).toBeGreaterThan(55)
    expect(b.linje.every((p) => p[2] === 12)).toBe(true)
  })

  it('-999999 er ukjent høyde, ikke et dypt hull', () => {
    expect(lesWkt('LINESTRING Z (1 2 -999999, 3 4 5)')).toEqual([[[1, 2, null], [3, 4, 5]]])
  })
})

describe('visning', () => {
  const b = (o) => ({ form: 'plate', materiale: 'Betong', lengde: 8, linje: [[0, 0, 1], [8, 0, 2]], ...o })
  it('nål til lange broer, trebroer og særpregede typer', () => {
    expect(harNaal(b())).toBe(false)
    expect(harNaal(b({ lengde: 20 }))).toBe(true)
    expect(harNaal(b({ form: 'heng' }))).toBe(true)
    expect(harNaal(b({ materiale: 'Tre' }))).toBe(true)
    expect(bruNaaler([b(), b({ lengde: 30 })])).toHaveLength(1)
  })
  it('navngir typen, og trebro når formen er vanlig', () => {
    expect(bruNavn(b({ materiale: 'Tre' }))).toBe('Trebro')
    expect(bruNavn(b({ form: 'heng', materiale: 'Tre' }))).toBe('Hengebro')
  })
  it('sier hva som er anslått, og tier når ingenting er tegnet', () => {
    expect(bruAnslag(b({ form: 'heng', linje: [[0, 0, null], [8, 0, 2]] })))
      .toEqual(['bredden', 'spennet', 'høyden over bakken', 'tårnene og kablene'])
    expect(bruAnslag(b({ linje: null }))).toEqual([])
  })
  it('nåla står i høyde med brobanen', () => expect(bruFeature(b()).ele).toBe(2))
  it('lenken peker på broen i Vegkart', () => {
    expect(vegkartUrl(474313127)).toBe('https://vegkart.atlas.vegvesen.no/#valgt:474313127:60')
  })
  it('tynner uten å miste knekk i høyden', () => {
    expect(tynnLinje([[0, 0, 0], [5, 0, 0], [10, 0, 5], [20, 0, 5]])).toHaveLength(4)
    expect(tynnLinje([[0, 0, 0], [5, 0, 1], [10, 0, 2]])).toHaveLength(2)
  })
})

describe('hentBruer', () => {
  const meta = (n) => ({ minE: 499000 + n * 10, minN: 6599000, widthM: 2000, heightM: 2000 })
  const svar = (objekter) => ({ ok: true, json: async () => ({ objekter, metadata: {} }) })
  beforeEach(() => { vi.stubGlobal('fetch', vi.fn()) })
  afterEach(() => { vi.unstubAllGlobals() })

  it('spør med UTM 33-utsnitt, ett kall, og husker svaret', async () => {
    fetch.mockResolvedValue(svar([objekt()]))
    const [b] = await hentBruer(meta(0))
    const q = new URL(fetch.mock.calls[0][0]).searchParams
    const [vest, sor, ost, nord] = q.get('kartutsnitt').split(',').map(Number)
    expect(vest).toBeLessThan(200000)
    expect(ost - vest).toBeGreaterThan(2000)
    expect(nord - sor).toBeGreaterThan(2000)
    expect(q.get('srid')).toBe('5972')
    expect([b.x, b.y]).toEqual([1050, 1000])
    await hentBruer(meta(0))
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('et tomt svar huskes også', async () => {
    fetch.mockResolvedValue(svar([]))
    expect(await hentBruer(meta(1))).toEqual([])
    expect(await hentBruer(meta(1))).toEqual([])
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('en feil huskes ikke', async () => {
    fetch.mockResolvedValueOnce({ ok: false, status: 503 }).mockResolvedValueOnce(svar([objekt()]))
    await expect(hentBruer(meta(2))).rejects.toThrow('503')
    expect(await hentBruer(meta(2))).toHaveLength(1)
  })

  it('rundt et punkt svares det i arkets meter, og nabotrykk fra lageret', async () => {
    fetch.mockResolvedValue(svar([objekt()]))
    const ark = { minE: 499300, minN: 6599200, widthM: 500, heightM: 500 }
    const [b] = await hentBruerVed(ark, 750, -300)
    expect([b.x, b.y]).toEqual([750, -300])
    expect(b.linje.map(([x, y]) => [x, y])).toEqual([[700, -300], [800, -300]])
    await hentBruerVed(ark, 760, -310)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('broer med midten utenfor arket er ute', () => {
    expect(bruerPaaArket([tolkBru(objekt())], { minE: 0, minN: 0, widthM: 100, heightM: 100 })).toEqual([])
  })
})

describe('broen man trykket på', () => {
  const bro = (mer) => ({ navn: 'A', x: 50, y: 0, bredde: 10, lengde: 100, linje: [[0, 0, 12], [100, 0, 12]], ...mer })

  it('er den nærmeste innen rekkevidde, målt fra brokanten', () => {
    expect(bruVed([bro()], 90, 16)?.navn).toBe('A')
    expect(bruVed([bro()], 90, 18)).toBeNull()
    expect(bruVed([bro(), bro({ navn: 'B', linje: [[0, 14, 1], [100, 14, 1]] })], 50, 13)?.navn).toBe('B')
  })

  it('uten kjent linje teller bare midten', () => {
    expect(bruVed([bro({ linje: null })], 55, 5)?.navn).toBe('A')
    expect(bruVed([bro({ linje: null })], 90, 0)).toBeNull()
  })

  it('vises fra siden i 3D, løftet til brobanen', () => {
    const s = stedForBru(bro(), 2)
    expect(s).toMatchObject({ x: 50, y: 0, modell: true, loft: 10 })
    expect(s.radiusM).toBeCloseTo(70)
    expect(Math.sin((s.vinkelFra * Math.PI) / 180)).toBeLessThan(-0.8)
  })

  it('viser bare det kilden vet', () => {
    expect(bruFakta(bro({ materiale: 'Stål', byggeaar: 1999 }))).toEqual([['Lengde', '100 m'], ['Bredde', '10 m'], ['Materiale', 'Stål'], ['Bygget', 1999]])
    expect(bruFakta(bro({ kilde: 'kart', materiale: 'Tre', bredde: null }))).toEqual([['Lengde', '100 m']])
  })
})

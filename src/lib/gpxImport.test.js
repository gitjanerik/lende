import { describe, it, expect } from 'vitest'
import { DOMParser } from 'linkedom'
import { MAKS_GPX_BYTES, sjekkGpxStorrelse, lesGpx, turAvtrykk, utsnittForTur, turTilBrukerdata } from './gpxImport.js'
import { buildKartGpx } from './gpxExport.js'
import { importMerke } from './importMerke.js'
import { flyttBrukerdata } from './lagredeStier.js'
import { bboxFromCenter } from './kartUtsnitt.js'
import { utm32BboxFromWgs84 } from './utm.js'

const parseXml = (t) => new DOMParser().parseFromString(t, 'text/xml')
const les = (t, o) => lesGpx(t, { parseXml, ...o })
const pkt = (ps) => ps.map(([lat, lon]) => `<trkpt lat="${lat}" lon="${lon}"><ele>489</ele></trkpt>`).join('')
const RUNDE = [[59.863, 9.976], [59.846, 9.965], [59.858, 9.95], [59.871, 9.959], [59.8631, 9.9761]]
const utNo = (ps, navn = 'Rundtur til Fjellet &amp; Kollen') => `<?xml version="1.0" encoding="UTF-8"?>
<gpx creator="fabulator:gpx-builder" version="1.1" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata><name>${navn}</name>
    <copyright author="UT.no"><year>2027</year><license>http://creativecommons.org/licenses/by-nc/4.0/deed.no</license></copyright>
    <link href="https://ut.no"></link></metadata>
  <trk><trkseg>${pkt(ps)}</trkseg></trk></gpx>`

const arkFor = (u) => utm32BboxFromWgs84(bboxFromCenter(u.center.lat, u.center.lon, u.halfKm, u.aspect))

describe('lesGpx', () => {
  it('leser navn, kilde og spor fra en fil på ut.no sin form', () => {
    const t = les(utNo(RUNDE))
    expect(t.navn).toBe('Rundtur til Fjellet & Kollen')
    expect(t.kilde).toBe('UT.no')
    expect(t.lisens).toContain('by-nc')
    expect(t.linjer[0].points).toHaveLength(5)
    expect(t.linjer[0].points[0]).toEqual([9.976, 59.863])
  })

  it('faller tilbake til sporets navn, og så til filnavnet', () => {
    const fil = (n) => `<gpx xmlns="http://www.topografix.com/GPX/1/1"><trk>${n}<trkseg>${pkt(RUNDE)}</trkseg></trk></gpx>`
    expect(les(fil('<name>Sporet</name>')).navn).toBe('Sporet')
    expect(les(fil(''), { filnavn: 'min-tur.gpx' }).navn).toBe('min-tur')
  })

  it('leser vår egen eksport tilbake, med stedsmerker', () => {
    const t = les(buildKartGpx({
      navn: 'Kartet', punkter: [{ lat: 59.85, lon: 9.96, navn: 'Rast' }],
      stier: [{ navn: 'Stien', points: RUNDE.map(([la, lo]) => [lo, la]) }],
    }))
    expect(t).toMatchObject({ navn: 'Kartet', kilde: 'Lende', steder: [{ navn: 'Rast', lat: 59.85, lon: 9.96 }] })
    expect(t.linjer[0].navn).toBe('Stien')
  })

  it('avviser filer uten tur', () => {
    expect(() => les('<html></html>')).toThrow(/gyldig GPX/)
    expect(() => les('<gpx></gpx>')).toThrow(/ingen tur/)
  })
})

describe('sjekkGpxStorrelse', () => {
  it('slipper gjennom 10 MB og avviser alt over', () => {
    expect(() => sjekkGpxStorrelse(MAKS_GPX_BYTES)).not.toThrow()
    expect(() => sjekkGpxStorrelse(MAKS_GPX_BYTES + 1)).toThrow('10,1 MB). Grensen er 10 MB')
    expect(() => sjekkGpxStorrelse(2.5 * MAKS_GPX_BYTES)).toThrow('25,0 MB')
  })
})

describe('utsnittForTur', () => {
  it('dekker hele turen med luft rundt', () => {
    const tur = les(utNo(RUNDE))
    const u = utsnittForTur(tur)
    expect(u.forStor).toBe(false)
    const ark = arkFor(u)
    const { stier } = turTilBrukerdata(tur)({ utmBbox: ark })
    for (const [x, y] of stier[0].coordinates) {
      expect(Math.min(x, y, ark.maxE - ark.minE - x, ark.maxN - ark.minN - y)).toBeGreaterThan(300)
    }
  })

  it('holder starten på arket når turen er for stor', () => {
    const tur = les(utNo([[59.9, 10], [60.6, 10.9]]))
    const u = utsnittForTur(tur)
    expect(u.forStor).toBe(true)
    expect(u.halfKm).toBe(8)
    const ark = arkFor(u)
    const [x, y] = turTilBrukerdata(tur)({ utmBbox: ark }).stier[0].coordinates[0]
    expect(x).toBeGreaterThan(0)
    expect(y).toBeGreaterThan(0)
    expect(x).toBeLessThan(ark.maxE - ark.minE)
    expect(y).toBeLessThan(ark.maxN - ark.minN)
  })

  it('avviser turer utenfor Norge', () => {
    expect(() => utsnittForTur(les(utNo([[46.5, 8], [46.6, 8.1]])))).toThrow(/utenfor Norge/)
  })
})

describe('turTilBrukerdata', () => {
  const tur = les(utNo(RUNDE))
  const ark = arkFor(utsnittForTur(tur))

  it('gir en rundtur med samme id ved hver lagring', () => {
    const lag = turTilBrukerdata(tur)
    const a = lag({ utmBbox: ark }).stier[0]
    expect(a.type).toBe('rundtur')
    expect(a.navn).toBe(tur.navn)
    expect(a.lengthM).toBeGreaterThan(5000)
    expect(a.gangtidMin).toBeGreaterThan(60)
    expect(lag({ utmBbox: ark }).stier[0].id).toBe(a.id)
  })

  it('tynner et tett opptak uten å endre lengden', () => {
    const tett = Array.from({ length: 5001 }, (_, i) => [59.85 + i * 1e-6, 9.96])
    const sti = turTilBrukerdata(les(utNo(tett)))({ utmBbox: ark }).stier[0]
    expect(sti.coordinates.length).toBeLessThan(50)
    expect(sti.lengthM).toBeGreaterThan(550)
    expect(sti.lengthM).toBeLessThan(565)
  })

  it('følger terrenget når stien flyttes til et annet ark', () => {
    const lag = turTilBrukerdata(tur)
    const nytt = { minE: ark.minE - 40, maxE: ark.maxE + 20, minN: ark.minN - 60, maxN: ark.maxN + 80 }
    const flyttet = flyttBrukerdata({ ...lag({ utmBbox: ark }), utmBbox: ark }, nytt)
    const fasit = lag({ utmBbox: nytt })
    expect(flyttet.importertFra).toEqual(fasit.importertFra)
    flyttet.stier[0].coordinates.forEach(([x, y], i) => {
      expect(x).toBeCloseTo(fasit.stier[0].coordinates[i][0], 0)
      expect(y).toBeCloseTo(fasit.stier[0].coordinates[i][1], 0)
    })
  })

  it('kjenner igjen samme tur, men ikke en annen med samme navn', () => {
    expect(turAvtrykk(les(utNo(RUNDE)))).toBe(turAvtrykk(tur))
    expect(turAvtrykk(les(utNo(RUNDE.slice(0, 4))))).not.toBe(turAvtrykk(tur))
  })
})

describe('importMerke', () => {
  it('skiller tur, delt kart og egne kart', () => {
    expect(importMerke(undefined)).toBeNull()
    expect(importMerke({ type: 'gpx', kilde: 'UT.no' }).tekst).toBe('Tur fra UT.no')
    expect(importMerke({ type: 'gpx', kilde: null }).tekst).toBe('Importert tur')
    expect(importMerke({ type: 'lenke' }).tekst).toBe('Delt kart')
    expect(importMerke({ opprinneligNavn: 'X' }).tekst).toBe('Delt kart')
  })
})

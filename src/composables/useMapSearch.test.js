import { describe, it, expect } from 'vitest'
import { parseHTML } from 'linkedom'
import {
  filterIndex, medNavnevarianter, erNavnevariant, tilgjengeligeTips, velgTips, verneformFor, buildLagSearchIndex, foldName, elementPosition, dedupeHeightPoints, readPeakLabel,
  buildSearchIndex, avstandKort,
} from './useMapSearch.js'

// Pure-funksjons-tester. buildSearchIndex tester vi ikke her — den krever
// reell DOM (jsdom er ikke installert), og vi har hverken @napi-rs eller
// happy-dom i devDeps. DOM-baserte ende-til-ende-scenarier verifiseres
// manuelt i nettleseren.

describe('useMapSearch', () => {
  describe('foldName', () => {
    it('folds Norwegian chars and case', () => {
      expect(foldName('Hestesund')).toBe('hestesund')
      // å decomposes to a + combining ring via NFD og blir 'a', ikke 'aa' —
      // dette er bevisst trade-off (typing 'a' matcher også 'å') og var slik
      // før denne PR-en. ø dekomposeres ikke og blir 'oe' som forventet.
      expect(foldName('Vågen')).toBe('vagen')
      expect(foldName('Tjernet ')).toBe('tjernet')
      expect(foldName('Ærø')).toBe('aeroe')
    })
  })

  describe('filterIndex', () => {
    // Mini-indeks som dekker de viktige tilfellene
    const mockIndex = [
      {
        id: 'a', name: 'Hestesund', folded: 'hestesund', kind: 'omrade',
        label: 'Vann', x: 100, y: 100, categories: ['vann'], areaM2: 50_000,
      },
      {
        id: 'b', name: 'Innsjø uten navn (~1 ha)', folded: 'innsjoe uten navn (~1 ha)',
        kind: 'vann-omrade', label: 'Vann', x: 200, y: 200,
        categories: ['vann'], areaM2: 10_000,
      },
      {
        id: 'c', name: 'Tjern uten navn (~500 m²)', folded: 'tjern uten navn (~500 m2)',
        kind: 'vann-omrade', label: 'Vann', x: 300, y: 300,
        categories: ['vann'], areaM2: 500,
      },
      {
        id: 'd', name: 'Bergetoppen', folded: 'bergetoppen', kind: 'peak',
        label: 'Topp', x: 400, y: 400, categories: null, areaM2: null,
      },
      {
        id: 'e', name: 'Trondheimsfjorden', folded: 'trondheimsfjorden', kind: 'omrade',
        label: 'Vann', x: 500, y: 500, categories: null, areaM2: 1_000_000,
      },
    ]

    it('regular name search matches by substring', () => {
      const results = filterIndex(mockIndex, 'berge')
      expect(results.length).toBe(1)
      expect(results[0].name).toBe('Bergetoppen')
    })

    it('returns all freshwater entries when query is "vann"', () => {
      const results = filterIndex(mockIndex, 'vann')
      const names = results.map(r => r.name)
      // Hestesund (kategori vann) + 2 unnavngitte (kategori vann)
      expect(names).toContain('Hestesund')
      expect(names).toContain('Innsjø uten navn (~1 ha)')
      expect(names).toContain('Tjern uten navn (~500 m²)')
      // Bergetoppen er IKKE vann
      expect(names).not.toContain('Bergetoppen')
      // Trondheimsfjorden har ingen vann-kategori (saltvann) og navnet
      // inneholder ikke "vann" — skal IKKE matche.
      expect(names).not.toContain('Trondheimsfjorden')
    })

    it('treats "tjern", "innsjø" and "vann" as synonyms — all return same set', () => {
      const vannResults = filterIndex(mockIndex, 'vann').map(r => r.name)
      const tjernResults = filterIndex(mockIndex, 'tjern').map(r => r.name)
      const innsjoResults = filterIndex(mockIndex, 'innsjø').map(r => r.name)
      // Alle tre keyword-formene må returnere identisk resultat
      expect(tjernResults).toEqual(vannResults)
      expect(innsjoResults).toEqual(vannResults)
      // Sjekk at faktisk innholdet er det vi forventer (alle ferskvann)
      expect(vannResults).toContain('Hestesund')
      expect(vannResults).toContain('Innsjø uten navn (~1 ha)')
      expect(vannResults).toContain('Tjern uten navn (~500 m²)')
    })

    it('partial query "vannet" does NOT trigger category mode', () => {
      // "vannet" er ikke et eksakt kategori-keyword. Vi får tilbake bare
      // entries der "vannet" finnes som substring i navnet. Ingen gjør.
      const results = filterIndex(mockIndex, 'vannet')
      expect(results.length).toBe(0)
    })

    // ── Avstand fra utsnittet (v6.5.81) ────────────────────────────────────
    // Erstatter merkelappen «i naboflis», som sto på hver rad i et utbygd ark
    // og fortalte om appens indre oppdeling i stedet for om turen.
    describe('avstand fra utsnittet', () => {
      // Utsnittet står nær Tjern (300,300) og langt fra Hestesund (100,100).
      const senter = { x: 320, y: 300 }

      it('lar rekkefølgen stå urørt uten et senter — funksjonen er fortsatt ren', () => {
        expect(filterIndex(mockIndex, 'vann').map(r => r.name)).toEqual([
          'Hestesund',
          'Innsjø uten navn (~1 ha)',
          'Tjern uten navn (~500 m²)',
        ])
        expect(filterIndex(mockIndex, 'vann')[0].avstand).toBeUndefined()
      })

      it('sorterer navngitte treff nærmest først når senteret er kjent', () => {
        const mini = [
          { id: 'x', name: 'Åvatnet', folded: 'aavatnet', kind: 'omrade', label: 'Vann', x: 300, y: 300, categories: ['vann'] },
          { id: 'y', name: 'Bortevatnet', folded: 'bortevatnet', kind: 'omrade', label: 'Vann', x: 5000, y: 300, categories: ['vann'] },
        ]
        // Alfabetisk ville Bortevatnet kommet først (Å sist i norsk collation).
        expect(filterIndex(mini, 'vann', 60, senter).map(r => r.name))
          .toEqual(['Åvatnet', 'Bortevatnet'])
      })

      it('holder navnløse vann nederst, sortert på areal — også med senter', () => {
        const navn = filterIndex(mockIndex, 'vann', 60, senter).map(r => r.name)
        expect(navn).toEqual([
          'Hestesund',
          'Innsjø uten navn (~1 ha)',
          'Tjern uten navn (~500 m²)',
        ])
      })

      it('måler i kartets meter-rom og formaterer teksten', () => {
        const treff = filterIndex(mockIndex, 'hestesund', 60, senter)[0]
        expect(Math.round(treff.avstandM)).toBe(Math.round(Math.hypot(220, 200)))
        expect(treff.avstand).toBe('300 m')
      })

      it('rører ikke indeks-objektene — avstanden er et øyeblikksbilde', () => {
        filterIndex(mockIndex, 'hestesund', 60, senter)
        expect(mockIndex[0].avstandM).toBeUndefined()
      })

      it('topp-lista står rangert på høyde, men bærer avstanden', () => {
        const topper = [
          { id: 'p1', name: 'Nær men lav', folded: 'naer men lav', kind: 'peak', label: 'Topp', x: 300, y: 300, ele: 400 },
          { id: 'p2', name: 'Fjern og høy', folded: 'fjern og hoey', kind: 'peak', label: 'Topp', x: 9000, y: 300, ele: 1200 },
        ]
        const ut = filterIndex(topper, 'topp', 60, senter)
        expect(ut.map(r => r.name)).toEqual(['Fjern og høy', 'Nær men lav'])
        expect(ut[0].avstand).toBe('8,7 km')
      })
    })

    it('returns [] for empty query', () => {
      expect(filterIndex(mockIndex, '')).toEqual([])
      expect(filterIndex(mockIndex, '   ')).toEqual([])
    })

    it('sorts named entries alphabetically, unnamed lakes last by area desc', () => {
      // Query "vann" treffer 3 entries via categories.
      //   - Hestesund (named, kind=omrade) — alfabetisk gruppe, alene
      //   - 2 unavngitte vann-omrader — sorteres etter areal desc til
      //     slutt: innsjø (10 000 m²) før tjern (500 m²)
      const results = filterIndex(mockIndex, 'vann')
      const names = results.map(r => r.name)
      expect(names).toEqual([
        'Hestesund',
        'Innsjø uten navn (~1 ha)',
        'Tjern uten navn (~500 m²)',
      ])
    })

    it('unnamed lakes sort by area desc regardless of alphabetic order', () => {
      // Konstruer eksempel der alfabetisk ville gitt motsatt rekkefølge
      const mini = [
        {
          id: 'small', name: 'Innsjø uten navn (~200 m²)',
          folded: 'innsjoe uten navn (~200 m2)', kind: 'vann-omrade',
          x: 0, y: 0, categories: ['vann'], areaM2: 200,
        },
        {
          id: 'big', name: 'Tjern uten navn (~5 ha)',
          folded: 'tjern uten navn (~5 ha)', kind: 'vann-omrade',
          x: 0, y: 0, categories: ['vann'], areaM2: 50_000,
        },
      ]
      const results = filterIndex(mini, 'vann')
      // Alfabetisk ville 'Innsjø …' kommet før 'Tjern …', men her
      // sorteres unavngitte etter areal desc → Tjern (5 ha) først.
      expect(results.map(r => r.name)).toEqual([
        'Tjern uten navn (~5 ha)',
        'Innsjø uten navn (~200 m²)',
      ])
    })

    it('alphabetical sort works across mixed kinds', () => {
      const mini = [
        { id: '1', name: 'Åse', folded: 'aase', kind: 'stedsnavn', x: 0, y: 0 },
        { id: '2', name: 'Berg', folded: 'berg', kind: 'peak', x: 0, y: 0 },
        { id: '3', name: 'Almenningen', folded: 'almenningen', kind: 'omrade', x: 0, y: 0 },
        // Substring-match på "e" treffer alle tre. Alfabetisk: Almenningen,
        // Berg, Åse (norsk: æøå kommer sist).
      ]
      const results = filterIndex(mini, 'e')
      expect(results.map(r => r.name)).toEqual(['Almenningen', 'Berg', 'Åse'])
    })

    it('folding lets ASCII-only input match diakritisk navn', () => {
      const results = filterIndex(mockIndex, 'trondheimsfjord')
      expect(results.length).toBe(1)
      expect(results[0].name).toBe('Trondheimsfjorden')
    })

    it('category search is NOT truncated by limit (alphabetical list must not stop halfway)', () => {
      // 100 navngitte tjern, alfabetisk a000…a099, alle med vann-kategori.
      // Med en limit på 60 ville lista stoppet ved a059 og «Landfalltjern»-
      // analogen aldri vist. Kategori-søk skal returnere ALLE.
      const many = Array.from({ length: 100 }, (_, i) => {
        const name = `Tjern ${String(i).padStart(3, '0')}`
        return {
          id: `t${i}`, name, folded: foldName(name), kind: 'omrade',
          label: 'Vann', x: i, y: i, categories: ['vann'], areaM2: 1000,
        }
      })
      const results = filterIndex(many, 'vann', 60)
      expect(results.length).toBe(100)
      expect(results[results.length - 1].name).toBe('Tjern 099')
    })

    it('free-text name search still respects the limit', () => {
      const many = Array.from({ length: 100 }, (_, i) => {
        const name = `Bekk ${String(i).padStart(3, '0')}`
        return {
          id: `b${i}`, name, folded: foldName(name), kind: 'omrade',
          label: 'Vann', x: i, y: i, categories: null, areaM2: null,
        }
      })
      // "bekk" er ikke et kategori-keyword → fritekst, limit gjelder.
      const results = filterIndex(many, 'bekk', 60)
      expect(results.length).toBe(60)
    })

    describe('parkering-kategori (utfartsparkering)', () => {
      // folded settes via foldName så vi ikke hardkoder feil (å → a, ikke aa)
      const entry = (id, name, extra) => ({ id, name, folded: foldName(name), ...extra })
      const idx = [
        entry('p1', 'Utfartsparkering Knivåsen', {
          kind: 'parkering', label: 'Parkering', x: 100, y: 100, categories: ['parkering'], areaM2: null,
        }),
        entry('p2', 'Utfartsparkering Vardåsen', {
          kind: 'parkering', label: 'Parkering', x: 200, y: 200, categories: ['parkering'], areaM2: null,
        }),
        entry('v1', 'Hestesund', {
          kind: 'omrade', label: 'Vann', x: 300, y: 300, categories: ['vann'], areaM2: 9000,
        }),
      ]

      it('"parkering" lister alle utfartsparkeringer, ikke vann', () => {
        const names = filterIndex(idx, 'parkering').map(r => r.name)
        expect(names).toContain('Utfartsparkering Knivåsen')
        expect(names).toContain('Utfartsparkering Vardåsen')
        expect(names).not.toContain('Hestesund')
      })

      it('"utfart" og "utfartsparkering" er synonymer for kategorien', () => {
        const base = filterIndex(idx, 'parkering').map(r => r.name).sort()
        expect(filterIndex(idx, 'utfart').map(r => r.name).sort()).toEqual(base)
        expect(filterIndex(idx, 'utfartsparkering').map(r => r.name).sort()).toEqual(base)
      })

      it('navnesøk på nærmeste-feature ("knivåsen") treffer P-en', () => {
        const results = filterIndex(idx, 'knivåsen')
        expect(results.map(r => r.name)).toEqual(['Utfartsparkering Knivåsen'])
      })
    })

    describe('topp-modus (kartets høyeste punkter)', () => {
      const peak = (id, name, ele) => ({
        id, name, folded: foldName(name), kind: 'peak', label: 'Topp',
        x: ele, y: ele, categories: ['topp'], areaM2: null, ele,
      })
      const idx = [
        peak('p1', 'Tretoppen', 412),
        peak('p2', 'Storetoppen', 980),
        peak('p3', 'Topp', 655),       // navnløs, ingen sted innenfor 50 m
        peak('p4', 'Midttoppen', 720),
        peak('p5', 'Lavtoppen', 210),
        peak('p6', 'Småtoppen', 305),
        { id: 'v1', name: 'Hestesund', folded: 'hestesund', kind: 'omrade',
          label: 'Vann', x: 0, y: 0, categories: ['vann'], areaM2: 9000, ele: null },
      ]

      it('«topp» lister de høyeste, sortert på høyde desc', () => {
        const results = filterIndex(idx, 'topp')
        expect(results.map(r => r.name)).toEqual([
          'Storetoppen', 'Midttoppen', 'Topp', 'Tretoppen', 'Småtoppen', 'Lavtoppen',
        ])
        expect(results.map(r => r.ele)).toEqual([980, 720, 655, 412, 305, 210])
      })

      it('«topper» er synonym for «topp»', () => {
        expect(filterIndex(idx, 'topper').map(r => r.name))
          .toEqual(filterIndex(idx, 'topp').map(r => r.name))
      })

      it('topp-modus tar aldri med ikke-topper (vann)', () => {
        const names = filterIndex(idx, 'topp').map(r => r.name)
        expect(names).not.toContain('Hestesund')
      })

      it('kapper til ti treff selv med flere topper', () => {
        const many = Array.from({ length: 25 }, (_, i) => peak(`m${i}`, `Topp ${i}`, 100 + i))
        expect(filterIndex(many, 'topp').length).toBe(10)
        // Høyeste først (ele 124 ned til 115)
        expect(filterIndex(many, 'topp')[0].ele).toBe(124)
      })

      it('partial «top» trigger ikke topp-modus (vanlig substring-søk)', () => {
        // «top» er ikke et eksakt nøkkelord → substring-søk. Treffer navn som
        // inneholder «top» (alle -toppen), men IKKE den navnløse «Topp» som
        // sorteres på høyde i topp-modus — her er det rein alfabetisk liste.
        const results = filterIndex(idx, 'top')
        expect(results.map(r => r.name)).toContain('Storetoppen')
        // Ikke høyde-sortert: navn som STARTER med søket først, så alfabetisk.
        expect(results[0].name).toBe('Topp')
        expect(results[1].name).toBe('Lavtoppen')
      })

      it('faller tilbake til kontur-høydepunkter når kartet mangler ekte topper', () => {
        const hp = (id, ele) => ({
          id, name: 'Høyde', folded: 'hoeyde', kind: 'hoydepunkt', label: 'Høyde',
          x: ele, y: ele, categories: null, areaM2: null, ele,
        })
        const noPeaks = [
          hp('h1', 200), hp('h2', 240), hp('h3', 180),
          { id: 'v1', name: 'Hestesund', folded: 'hestesund', kind: 'omrade',
            label: 'Vann', x: 0, y: 0, categories: ['vann'], areaM2: 9000, ele: null },
        ]
        const results = filterIndex(noPeaks, 'topp')
        expect(results.map(r => r.ele)).toEqual([240, 200, 180])
      })

      it('ekte topper vinner over kontur-høydepunkter når begge finnes', () => {
        const mixed = [
          ...idx,
          { id: 'h1', name: 'Høyde', folded: 'hoeyde', kind: 'hoydepunkt',
            label: 'Høyde', x: 1, y: 1, categories: null, areaM2: null, ele: 9999 },
        ]
        const results = filterIndex(mixed, 'topp')
        // Kontur-høydepunktet (9999) skal IKKE være med — vi har ekte topper.
        expect(results.every(r => r.kind === 'peak')).toBe(true)
        expect(results.map(r => r.ele)).not.toContain(9999)
      })

      it('hoydepunkt dukker ALDRI opp i vanlig navnesøk', () => {
        const withHp = [
          { id: 'h1', name: 'Høyde', folded: 'hoeyde', kind: 'hoydepunkt',
            label: 'Høyde', x: 1, y: 1, categories: null, areaM2: null, ele: 300 },
        ]
        expect(filterIndex(withHp, 'høyde')).toEqual([])
      })
    })

    describe('dedupeHeightPoints', () => {
      it('kollapser like høyder innen radius til det midterste', () => {
        // Tre punkter med samme høyde langs en linje innen 200 m → ett igjen,
        // det midterste (nærmest sentroiden).
        const pts = [
          { x: 0, y: 0, ele: 200 },
          { x: 100, y: 0, ele: 200 },
          { x: 180, y: 0, ele: 200 },
        ]
        const out = dedupeHeightPoints(pts, 200)
        expect(out.length).toBe(1)
        // Sentroide ≈ x=93 → nærmest er x=100
        expect(out[0].x).toBe(100)
      })

      it('beholder like høyder som ligger lenger fra hverandre enn radius', () => {
        const pts = [
          { x: 0, y: 0, ele: 200 },
          { x: 500, y: 0, ele: 200 },   // > 200 m unna → egen klynge
        ]
        expect(dedupeHeightPoints(pts, 200).length).toBe(2)
      })

      it('ulike høyder er aldri samme klynge selv om de er nære', () => {
        const pts = [
          { x: 0, y: 0, ele: 200 },
          { x: 10, y: 0, ele: 220 },
        ]
        expect(dedupeHeightPoints(pts, 200).length).toBe(2)
      })
    })
  })

  describe('elementPosition', () => {
    // Stub-elementer (ingen jsdom nødvendig): elementPosition bruker bare
    // tagName, getAttribute, getBBox og parentElement. Stubbene speiler
    // mapBuilder-markup eksakt.
    const svgStub = { nodeType: 1, tagName: 'svg' }
    const layerG = (transform = null) => ({
      nodeType: 1, tagName: 'g',
      getAttribute: (n) => (n === 'transform' ? transform : null),
      parentElement: svgStub,
    })
    const attrs = (map) => (n) => map[n] ?? null

    it('punkt-gruppe med posisjon i EGEN transform (holdeplass/parkering) — «Bondivann»-buggen', () => {
      // <g data-name="Bondivann" transform="translate(2456.1,2234.5)">
      //   <use x="-3mm" …/> → lokal bbox sentrert rundt (0,0)
      const el = {
        nodeType: 1, tagName: 'g',
        getAttribute: attrs({ transform: 'translate(2456.1,2234.5)' }),
        getBBox: () => ({ x: -11.3, y: -11.3, width: 22.6, height: 22.6 }),
        parentElement: layerG(),
      }
      const pos = elementPosition(svgStub, el)
      // Uten egen-translate var dette (0,0) = kartets NV-hjørne.
      expect(pos.x).toBeCloseTo(2456.1, 6)
      expect(pos.y).toBeCloseTo(2234.5, 6)
    })

    it('egen translate kombineres med rotate (upright-counter-rotasjon)', () => {
      const el = {
        nodeType: 1, tagName: 'g',
        getAttribute: attrs({ transform: 'translate(100, 200) rotate(45)' }),
        getBBox: () => ({ x: -5, y: -5, width: 10, height: 10 }),
        parentElement: layerG(),
      }
      const pos = elementPosition(svgStub, el)
      expect(pos.x).toBeCloseTo(100, 6)
      expect(pos.y).toBeCloseTo(200, 6)
    })

    it('path uten egen transform er uendret (bbox-senter + parent-translate)', () => {
      const el = {
        nodeType: 1, tagName: 'path',
        getAttribute: attrs({}),
        getBBox: () => ({ x: 1000, y: 2000, width: 400, height: 200 }),
        parentElement: layerG('translate(10,20)'),
      }
      const pos = elementPosition(svgStub, el)
      expect(pos.x).toBeCloseTo(1000 + 200 + 10, 6)
      expect(pos.y).toBeCloseTo(2000 + 100 + 20, 6)
    })

    it('text bruker x/y-attributter + parent-translate', () => {
      const el = {
        nodeType: 1, tagName: 'text',
        getAttribute: attrs({ x: '2mm', y: '-0.4mm' }),
        parentElement: layerG('translate(500,600)'),
      }
      const pos = elementPosition(svgStub, el)
      expect(pos.x).toBeCloseTo(502, 6)
      expect(pos.y).toBeCloseTo(600 - 0.4, 6)
    })

    it('degenerert bbox (display:none) → null', () => {
      const el = {
        nodeType: 1, tagName: 'path',
        getAttribute: attrs({}),
        getBBox: () => ({ x: 0, y: 0, width: 0, height: 0 }),
        parentElement: layerG(),
      }
      expect(elementPosition(svgStub, el)).toBeNull()
    })
  })
})

// Duck-typede element-stubs for readPeakLabel (ingen jsdom nødvendig —
// funksjonen bruker kun getAttribute/textContent/childNodes/querySelector).
function peakTextStub({ label = 'peak', nameFull = null, textNodes = [], inlineEle = null }) {
  const inline = inlineEle != null ? { textContent: String(inlineEle) } : null
  const children = textNodes.map((s) => ({ nodeType: 3, textContent: s }))
  if (inline) children.push({ nodeType: 1, textContent: inline.textContent })
  return {
    getAttribute: (k) => (k === 'data-label' ? label : k === 'data-name-full' ? nameFull : null),
    textContent: textNodes.join('') + (inline ? inline.textContent : ''),
    childNodes: children,
    querySelector: (sel) => (sel === '[data-label="peak-ele"]' ? inline : null),
  }
}

describe('readPeakLabel', () => {
  it('v12.0.7-format: navn + inline <tspan data-label="peak-ele"> — navnet leses uten tallet', () => {
    const t = peakTextStub({ textNodes: ['Slottsberget'], inlineEle: 293 })
    // textContent konkatenerer («Slottsberget293») — bug-scenarioet fra felttest.
    expect(t.textContent).toBe('Slottsberget293')
    expect(readPeakLabel(t)).toEqual({ name: 'Slottsberget', ele: 293 })
  })
  it('gammelt format: søsken-<text data-label="peak-ele"> gir høyde', () => {
    const t = peakTextStub({ label: 'peak-ele', textNodes: ['604'] })
    expect(readPeakLabel(t)).toEqual({ ele: 604 })
  })
  it('gammelt format: peak-tekst uten tspan gir bare navn', () => {
    const t = peakTextStub({ textNodes: ['Stubdalskampen'] })
    expect(readPeakLabel(t)).toEqual({ name: 'Stubdalskampen' })
  })
  it('navnløs topp: numerisk peak-label tolkes som høyde', () => {
    const t = peakTextStub({ textNodes: ['540'] })
    expect(readPeakLabel(t)).toEqual({ ele: 540 })
  })
  it('data-name-full vinner over tekst-nodene (flerspråklige navn)', () => {
    const t = peakTextStub({ nameFull: 'Ráisduottarháldi - Raisduoddarhaldde', textNodes: ['Ráisduottarháldi'], inlineEle: 1361 })
    expect(readPeakLabel(t)).toEqual({ name: 'Ráisduottarháldi - Raisduoddarhaldde', ele: 1361 })
  })
  it('høyde-forurenset data-name-full («Vardåsen349», ≤ v12.1.28) strippes', () => {
    const t = peakTextStub({ nameFull: 'Vardåsen349', textNodes: ['Vardåsen'], inlineEle: 349 })
    expect(readPeakLabel(t)).toEqual({ name: 'Vardåsen', ele: 349 })
  })
})

// Headless ende-til-ende av buildSearchIndex via linkedom (samme DOM-motor som
// MCP-serverens headless.js). Sikrer at «vann»/«topp»-spesialsøkene virker uten
// nettleser — og at getBBox-fallbacken (linkedom har ingen getBBox) gir
// navngitte polygoner ekte koordinat i stedet for (0,0). tagName er UPPERCASE i
// linkedom, så dette fanger også case-følsomme tagName-sammenligninger.
describe('buildSearchIndex (headless via linkedom)', () => {
  // Koordinater i meter (SVG-units). Firkantene er store nok til å passere
  // MIN_LAKE_AREA_M2 (300 m²).
  const svgMarkup = `
    <svg viewBox="0 0 1000 1000">
      <g data-iso="301">
        <path d="M0,0 L60,0 L60,60 L0,60 Z M100,100 L130,100 L130,130 L100,130 Z"/>
        <path data-name="Bjørnsjøen" d="M300,300 L360,300 L360,360 L300,360 Z"/>
      </g>
      <g data-iso="302">
        <path d="M200,200 L250,200 L250,250 L200,250 Z"/>
      </g>
      <g transform="translate(500,500)">
        <text data-label="peak" x="0" y="0">Stortoppen<tspan data-label="peak-ele">980</tspan></text>
      </g>
      <g transform="translate(600,600)">
        <text data-label="peak" x="0" y="0">Lilletoppen<tspan data-label="peak-ele">320</tspan></text>
      </g>
    </svg>`

  const buildIndex = () => {
    const { document } = parseHTML(`<html><body>${svgMarkup}</body></html>`)
    return buildSearchIndex(document.querySelector('svg'))
  }

  it('«topp» rangerer topper på moh desc (label-tekst, uten getBBox)', () => {
    const results = filterIndex(buildIndex(), 'topp')
    expect(results.map(r => r.name)).toEqual(['Stortoppen', 'Lilletoppen'])
    expect(results.map(r => r.ele)).toEqual([980, 320])
  })

  it('«vann» lister navnløse innsjøer sortert på areal + den navngitte', () => {
    const results = filterIndex(buildIndex(), 'vann')
    const names = results.map(r => r.name)
    expect(names).toContain('Bjørnsjøen')
    // 3 navnløse: 301 (3600 m²), 302 (2500 m²), 301 (900 m²)
    const unnamed = results.filter(r => r.kind === 'vann-omrade')
    expect(unnamed.length).toBe(3)
    // Sortert på areal desc innenfor den navnløse gruppa
    expect(unnamed.map(r => Math.round(r.areaM2))).toEqual([3600, 2500, 900])
  })

  it('getBBox-fallback gir navngitt polygon ekte koordinat (ikke 0,0)', () => {
    const bjorn = buildIndex().find(r => r.name === 'Bjørnsjøen')
    expect(bjorn).toBeTruthy()
    // Union-bbox-senter av firkanten 300..360 = (330, 330)
    expect(bjorn.x).toBeCloseTo(330, 3)
    expect(bjorn.y).toBeCloseTo(330, 3)
    // Og den fikk vann-kategori via data-iso="301"-forelderen (case-insensitiv
    // tagName-sjekk headless).
    expect(bjorn.categories).toContain('vann')
  })

  it('gir navngitte vann ekte areal — ellers kan «største innsjø» ikke rangeres', () => {
    // Firkanten 300..360 = 60 × 60 m = 3600 m². Uten dette arealet var
    // kategori-lista alfabetisk og ingenting annet, så chatten pekte på
    // «Andedammen» som kartets største vann (v4.8.10).
    const bjorn = buildIndex().find(r => r.name === 'Bjørnsjøen')
    expect(Math.round(bjorn.areaM2)).toBe(3600)
  })
})

// Elveflate: rennende vann tegnet som FLATE er 301 (blått er blått), men skal
// ikke presenteres som innsjø. Drammenselva dukket opp som «Innsjø uten navn
// (~3,4 km²)» og vant «største innsjø i kartet» (v4.8.11).
describe('buildSearchIndex — elveflate er ikke innsjø', () => {
  const svg = (attr) => {
    const { document } = parseHTML(`<html><body>
      <svg viewBox="0 0 1000 1000">
        <g data-iso="301">
          <path ${attr} d="M0,0 L400,0 L400,20 L0,20 Z"/>
          <path d="M0,500 L100,500 L100,600 L0,600 Z"/>
        </g>
      </svg></body></html>`)
    return buildSearchIndex(document.querySelector('svg'))
  }

  it('navnløs elveflate merkes som elv og kalles elveflate', () => {
    const index = svg('data-vanntype="elv"')
    const elv = index.find((r) => r.name.startsWith('Elveflate'))
    expect(elv).toBeTruthy()
    expect(elv.elv).toBe(true)
    expect(Math.round(elv.areaM2)).toBe(8000)
    // Det ekte vannet er urørt.
    const vann = index.find((r) => r.name.startsWith('Innsjø uten navn'))
    expect(vann.elv).toBe(false)
    expect(Math.round(vann.areaM2)).toBe(10_000)
  })

  it('uten merkelappen er den fortsatt en innsjø (kart bygget før v4.8.12)', () => {
    const index = svg('')
    expect(index.filter((r) => r.name.startsWith('Innsjø uten navn')).length).toBe(2)
    expect(index.every((r) => r.elv === false)).toBe(true)
  })

  it('navngitt elveflate arver elv-flagget til navne-labelen', () => {
    const { document } = parseHTML(`<html><body>
      <svg viewBox="0 0 1000 1000">
        <g data-iso="301">
          <path data-vanntype="elv" data-name="Drammenselva" d="M0,0 L400,0 L400,20 L0,20 Z"/>
        </g>
        <text data-label="vann-navn" x="200" y="10">Drammenselva</text>
      </svg></body></html>`)
    const treff = buildSearchIndex(document.querySelector('svg'))
      .filter((r) => r.name === 'Drammenselva')
    expect(treff.length).toBe(1)
    expect(treff[0].elv).toBe(true)
    expect(Math.round(treff[0].areaM2)).toBe(8000)
  })
})

// Navne-LABELEN indekseres i runde 1 (uten geometri), polygonet i runde 2 (med).
// Dedupe beholder labelen — arealet må derfor flettes over, ellers mister det
// navngitte vannet størrelsen sin igjen.
describe('buildSearchIndex — areal flettes fra polygon til navne-label', () => {
  it('vann-navn-labelen arver arealet fra polygonet med samme navn', () => {
    const { document } = parseHTML(`<html><body>
      <svg viewBox="0 0 1000 1000">
        <g data-iso="301">
          <path data-name="Storsjøen" d="M0,0 L100,0 L100,100 L0,100 Z"/>
        </g>
        <text data-label="vann-navn" x="50" y="50">Storsjøen</text>
      </svg></body></html>`)
    const index = buildSearchIndex(document.querySelector('svg'))
    const treff = index.filter((r) => r.name === 'Storsjøen')
    expect(treff.length).toBe(1)                 // deduplisert
    expect(treff[0].kind).toBe('vann-navn')      // labelen vant
    expect(Math.round(treff[0].areaM2)).toBe(10_000)
    expect(treff[0].categories).toContain('vann')
  })
})

// Avstanden i trefflista. Avrundingen er den samme som linjalen i Fritt lende
// bruker, og av samme grunn: et siste siffer som teller opp og ned leses som
// støy og ikke som avstand.
describe('avstandKort', () => {
  it('runder til 10 m under kilometeren', () => {
    expect(avstandKort(0)).toBe('0 m')
    expect(avstandKort(312)).toBe('310 m')
    expect(avstandKort(996)).toBe('1000 m')
  })

  it('går over til km med komma-desimal', () => {
    expect(avstandKort(1000)).toBe('1,0 km')
    expect(avstandKort(1234)).toBe('1,2 km')
    expect(avstandKort(12_400)).toBe('12,4 km')
  })

  it('gir tom streng for ukjent avstand — raden viser da ingenting', () => {
    expect(avstandKort(null)).toBe('')
    expect(avstandKort(NaN)).toBe('')
    expect(avstandKort(undefined)).toBe('')
  })
})

describe('søk som tåler skrivemåter, og navnevarianter av samme vann', () => {
  const e = (id, name, x, y, ekstra = {}) => ({
    id, name, folded: foldName(name), kind: 'omrade', label: 'Vann', x, y,
    categories: ['vann'], areaM2: 27000, iso: '302', ...ekstra,
  })

  it('Svarteputt (N50) og Svartputten (OSM) blir én rad med begge navnene', () => {
    const idx = [e('a', 'Svartputten', 0, 0, { kilde: 'osm' }), e('b', 'Svarteputt', 10, 8, { kilde: 'n50' })]
    const ut = filterIndex(idx, 'svart')
    expect(ut.map(r => r.name)).toEqual(['Svarteputt'])
    expect(ut[0].aliaser).toEqual(['Svartputten'])
    expect(filterIndex(idx, 'svartputten').map(r => r.name)).toEqual(['Svarteputt'])
  })

  it('ulike vann slås ikke sammen: langt fra hverandre, ulik start eller ulikt tall', () => {
    const idx = [
      e('a', 'Holmevannet', 0, 0), e('b', 'Holmenvannet', 5000, 0),
      e('c', 'Nordvannet', 0, 100), e('d', 'Sørvannet', 0, 150),
      e('f', 'Tjern 1', 300, 300), e('g', 'Tjern 2', 310, 300),
    ]
    expect(medNavnevarianter(idx)).toHaveLength(6)
    expect(erNavnevariant(idx[0], idx[1])).toBe(true)
  })

  it('treffer skrivefeil, å skrevet som a og navn uten bindestrek', () => {
    const idx = [e('a', 'Svarteputt', 0, 0), e('b', 'Rams-åsen', 0, 0, { categories: null })]
    expect(filterIndex(idx, 'svarteputen').map(r => r.name)).toEqual(['Svarteputt'])
    expect(filterIndex(idx, 'ramsasen').map(r => r.name)).toEqual(['Rams-åsen'])
    expect(filterIndex(idx, 'xyz')).toEqual([])
  })

  it('rangerer eksakt > starten > ordstart > inni, før avstand', () => {
    const idx = [
      e('a', 'Storvannet', 0, 0), e('b', 'Vannet', 900, 0), e('c', 'Lille Vannkollen', 10, 0),
      e('d', 'Grunnvannet', 5, 0),
    ]
    const ut = filterIndex(idx, 'vannet', 60, { x: 0, y: 0 })
    expect(ut.map(r => r.name)).toEqual(['Vannet', 'Storvannet', 'Grunnvannet'])
    expect(filterIndex(idx, 'vannk', 60, { x: 0, y: 0 }).map(r => r.name)).toEqual(['Lille Vannkollen'])
  })

  it('raden sier Tjern/Innsjø og arealet', () => {
    const [r] = filterIndex([e('a', 'Svarteputt', 0, 0)], 'svarte')
    expect(r.label).toBe('Tjern')
    expect(r.areal).toBe('3 ha')
    const [s] = filterIndex([e('b', 'Storen', 0, 0, { iso: '301', areaM2: 1_500_000 })], 'storen')
    expect(s.label).toBe('Innsjø')
    expect(s.areal).toBe('1,5 km²')
  })
})

describe('søketips og lag-listene (kultur, nve, natur)', () => {
  it('tipser bare om lister kartet har innhold for', () => {
    const idx = [
      { categories: ['vann'] }, { categories: ['kultur'] }, { kind: 'peak', categories: ['topp'] },
    ]
    expect(tilgjengeligeTips(idx).map(t => t.ord)).toEqual(['vann', 'topp', 'kultur'])
    expect(tilgjengeligeTips([]).length).toBe(0)
  })

  it('velger et annet tips enn sist når det finnes flere', () => {
    const tips = [{ ord: 'vann' }, { ord: 'nve' }]
    expect(velgTips(tips, 'vann', () => 0.99).ord).toBe('nve')
    expect(velgTips(tips, 'nve', () => 0).ord).toBe('vann')
    expect(velgTips([{ ord: 'vann' }], 'vann').ord).toBe('vann')
    expect(velgTips([], null)).toBeNull()
  })

  it('verneformen leses av navnet', () => {
    expect(verneformFor('Snøheim naturreservat')).toBe('Naturreservat')
    expect(verneformFor('Østmarka landskapsvernområde')).toBe('Landskapsvernområde')
    expect(verneformFor('Kjerringholmen fuglefredningsområde')).toBe('Biotopvern')
  })

  it('leser kulturminner, fredede og målestasjoner fra markørene, men ikke fra nabofliser', () => {
    const { document } = parseHTML(`<svg>
      <g data-kulturminne-id="1" data-tittel="Gravhaug" transform="translate(100,200)"></g>
      <g id="fredet"><g data-fredet-id="2" data-navn="Kirkeruin" transform="translate(5,6)"></g></g>
      <g data-hydro-station-id="12.3" data-navn="Fiskum" transform="translate(50,60)"></g>
      <svg data-nabo="" x="4000" y="0"><g data-kulturminne-id="9" data-tittel="Naboflis" transform="translate(1,1)"></g></svg>
    </svg>`)
    const svg = document.querySelector('svg')
    const idx = buildLagSearchIndex(svg)
    expect(idx.map(r => [r.name, r.label, r.categories[0], r.x, r.y])).toEqual([
      ['Gravhaug', 'Kulturminne', 'kultur', 100, 200],
      ['Kirkeruin', 'Fredet kulturminne', 'kultur', 5, 6],
      ['Fiskum', 'Målestasjon', 'nve', 50, 60],
    ])
    expect(filterIndex(idx, 'kultur').map(r => r.name).sort()).toEqual(['Gravhaug', 'Kirkeruin'])
    expect(filterIndex(idx, 'nve').map(r => r.name)).toEqual(['Fiskum'])
  })

  it('med et helt dokument leses innbakte markører derfra, og bare overleggene fra rota', () => {
    const { document } = parseHTML(`<div>
      <svg id="rot">
        <svg id="flis"><g data-kulturminne-id="1" data-tittel="Gravhaug" transform="translate(100,200)"></g></svg>
        <svg id="nabo"><g data-kulturminne-id="7" data-tittel="Nabo" transform="translate(3,4)"></g></svg>
        <g id="fredet"><g data-fredet-id="2" data-navn="Kirkeruin" transform="translate(5,6)"></g></g>
      </svg>
      <svg id="hele">
        <g data-kulturminne-id="1" data-tittel="Gravhaug" transform="translate(100,200)"></g>
        <g data-kulturminne-id="3" data-tittel="Utenfor bildet" transform="translate(900,800)"></g>
      </svg>
    </div>`)
    const idx = buildLagSearchIndex(document.querySelector('#rot'), [], null, [], document.querySelector('#hele'))
    expect(idx.map(r => [r.name, r.x, r.y])).toEqual([
      ['Gravhaug', 100, 200],
      ['Utenfor bildet', 900, 800],
      ['Kirkeruin', 5, 6],
    ])
  })

  it('verneområder fra Naturbase kommer i natur-lista, uten å doble navn arket har', () => {
    const { document } = parseHTML(`<svg>
      <text data-label="naturreservat-navn">Sandungen naturreservat</text>
    </svg>`)
    const svg = document.querySelector('svg')
    const meta = { bbox: { south: 59.9, west: 10.6, north: 60.1, east: 10.9 }, widthM: 16000, heightM: 22000, minE: 590000, minN: 6640000 }
    const idx = buildLagSearchIndex(svg, [], meta, [
      { id: 'VV1', navn: 'Oslomarka', verneform: 'landskapsvernområde', punkt: [10.7, 60] },
      { id: 'VV2', navn: 'Sandungen', verneform: 'Naturreservat', punkt: [10.75, 60.05] },
      { id: 'VV3', navn: 'Kjerkeberget naturreservat', verneform: 'Naturreservat', punkt: [10.8, 60.02] },
    ])
    expect(idx.map(r => [r.name, r.label])).toEqual([
      ['Oslomarka landskapsvernområde', 'Landskapsvernområde'],
      ['Kjerkeberget naturreservat', 'Naturreservat'],
    ])
    expect(filterIndex(idx, 'natur')).toHaveLength(2)
    expect(tilgjengeligeTips(idx).map(t => t.ord)).toContain('natur')
  })
})

describe('strand-søket', () => {
  const svg = `
    <svg viewBox="0 0 2000 2000">
      <g data-iso="301">
        <path data-name="Semsvannet" d="M0,0 L400,0 L400,400 L0,400 Z"/>
        <path d="M1000,1000 L1200,1000 L1200,1200 L1000,1200 Z"/>
        <path d="M100,1500 L140,1500 L140,1900 L100,1900 Z"/>
      </g>
      <g data-iso="304"><path data-name="Storelva" d="M120,1400 L120,2000"/></g>
      <g data-iso="303" data-src="dem-sea">
        <path d="M1500,0 L2000,0 L2000,2000 L1500,2000 Z"/>
      </g>
      <g data-iso="556">
        <path data-name="Hvalstrand" d="M1480,500 L1500,500 L1500,560 L1480,560 Z"/>
        <path d="M400,100 L420,100 L420,140 L400,140 Z M1200,1100 L1215,1100 L1215,1130 L1200,1130 Z M700,1700 L720,1700 L720,1730 L700,1730 Z M140,1600 L150,1600 L150,1640 L140,1640 Z"/>
      </g>
      <text data-label="stedsnavn" x="1400" y="520">Hvalstrand</text>
      <text data-label="stedsnavn" x="760" y="1750">Sandvika</text>
      <text data-label="vann-navn" x="1100" y="1100">Lilletjern</text>
      <g data-layer="sjo-navn"><text data-label="vann-navn" x="1700" y="600">Oslofjorden</text></g>
    </svg>`
  const indeks = () => {
    const { document } = parseHTML(`<html><body>${svg}</body></html>`)
    return buildSearchIndex(document.querySelector('svg'))
  }

  it('«strand» lister navngitte og navnløse strender med vannet de ligger ved', () => {
    const treff = filterIndex(indeks(), 'strand')
    const strender = treff.filter(r => r.kind === 'strand')
    expect(strender).toHaveLength(5)
    const vann = Object.fromEntries(strender.map(r => [`${r.name}@${Math.round(r.x)}`, r.vann]))
    expect(vann['Hvalstrand@1490']).toBe('Oslofjorden')
    // En navnløs strand heter det vannet heter, og gjentar det ikke under.
    expect(vann['Semsvannet@410']).toBeNull()
    // Flata har ikke data-name; navnet er etiketten som står i den.
    expect(vann['Lilletjern@1208']).toBeNull()
    // Elveflata har ikke navn; senterlinja i den har.
    expect(vann['Storelva@145']).toBeNull()
    // Uten vann i nærheten: nærmeste sted.
    expect(vann['Sandvika@710']).toBeNull()
    expect(strender.some(r => /uten navn/.test(r.name))).toBe(false)
    expect(strender.find(r => r.name === 'Hvalstrand').lengde).toBe('63 m')
  })

  it('en navnløs strand ved sjøen heter bukta den ligger i, foran neset og stedet på land', () => {
    const sjo = `
      <svg viewBox="0 0 2000 2000">
        <g data-iso="303" data-src="dem-sea"><path d="M1500,0 L2000,0 L2000,2000 L1500,2000 Z"/></g>
        <g data-iso="556"><path d="M1480,500 L1500,500 L1500,560 L1480,560 Z"/></g>
        <text data-label="stedsnavn" x="1450" y="530">Løvøya</text>
        <g data-layer="sjo-navn">
          <text data-label="vann-navn" x="1560" y="540">Vealøsodden</text>
          <text data-label="vann-navn" x="1700" y="700">Østre Veggbukt</text>
        </g>
      </svg>`
    const { document } = parseHTML(`<html><body>${sjo}</body></html>`)
    const strender = buildSearchIndex(document.querySelector('svg')).filter(r => r.kind === 'strand')
    expect(strender.map(r => r.name)).toEqual(['Østre Veggbukt'])
  })

  it('bare ferskvann bærer flata en målestasjon kan måles mot', () => {
    const strender = indeks().filter(r => r.kind === 'strand')
    expect(strender.find(r => r.name === 'Semsvannet').vannflate).toBeTruthy()
    expect(strender.find(r => r.vann === 'Oslofjorden').vannflate).toBeNull()
  })

  it('stranda står ved siden av stedet med samme navn, og «badeplass» er samme liste', () => {
    const navn = filterIndex(indeks(), 'hvalstrand')
    expect(navn.map(r => r.kind).sort()).toEqual(['stedsnavn', 'strand'])
    expect(filterIndex(indeks(), 'badeplass').filter(r => r.kind === 'strand')).toHaveLength(5)
  })

  it('tipset tilbys bare når kartet har en strand', () => {
    expect(tilgjengeligeTips(indeks()).some(t => t.ord === 'strand')).toBe(true)
    expect(tilgjengeligeTips([{ categories: ['vann'] }]).some(t => t.ord === 'strand')).toBe(false)
  })
})

import { describe, it, expect } from 'vitest'
import {
  AI_TOOLS, buildTourQuery, buildRundturQuery, buildLagKartQuery, projectForModel,
  kmUtenforBbox, kmMellom, bboxAvstandKm, metaFraSvgEl, toolStatusLabel,
  erStinettSporsmaal, stinettSvarTekst, harOppdiktedeTurtall, paastaarTegnetTur, paastaarNyttKart, turSvarTekst,
  formatGangtid, forhaandsberegnTur, er3dOnske, losTemaNokkel, losLagNokler, temaOnskeFra,
  merkeSvarTekst, paastaarMerking, erMerkeOnske, tolkKategoriOnske, velgEtterStorrelse,
  velgMosaikkFliser, MOSAIKK_RADIUS_FLISER,
} from './lendeAiTools.js'
import { parseHTML } from 'linkedom'
import { parseTourQuery, parseTourNameQuery } from './tour3dLink.js'
import { svgToWgs84 } from './utm.js'

describe('AI_TOOLS', () => {
  it('har OpenAI-formen modellen leser', () => {
    for (const t of AI_TOOLS) {
      expect(t.type).toBe('function')
      expect(t.function.name).toBeTruthy()
      expect(t.function.description).toBeTruthy()
      expect(t.function.parameters.type).toBe('object')
    }
  })

  it('har unike verktøynavn', () => {
    const navn = AI_TOOLS.map((t) => t.function.name)
    expect(new Set(navn).size).toBe(navn.length)
  })

  it('hold_skjermen_vaken krever minutter, og sier at 0 slår av', () => {
    // Uten «0 slår av» i beskrivelsen har modellen ingen vei tilbake: verktøyet
    // er den eneste inngangen chatten har til nedtellingen.
    const t = AI_TOOLS.find((x) => x.function.name === 'hold_skjermen_vaken')
    expect(t.function.parameters.properties.minutter.type).toBe('number')
    expect(t.function.parameters.required).toEqual(['minutter'])
    expect(t.function.description).toMatch(/0 slår den AV/)
    expect(t.function.description).toMatch(/1–30/)
  })

  it('turverktøyene tar stedsnavn, og krever bare kartId', () => {
    // Navn slår koordinater (v4.4.2): appen slår dem opp i kartets egne navn,
    // så en navnebror milevis unna ikke kan snike seg inn via sok_sted.
    const tur = AI_TOOLS.find((x) => x.function.name === 'foreslaa_tur')
    expect(tur.function.parameters.properties.fraNavn.type).toBe('string')
    expect(tur.function.parameters.properties.tilNavn.type).toBe('string')
    expect(tur.function.parameters.required).toEqual(['kartId'])

    const rundt = AI_TOOLS.find((x) => x.function.name === 'foreslaa_rundtur')
    expect(rundt.function.parameters.properties.origoNavn.type).toBe('string')
    expect(rundt.function.parameters.properties.viaNavn.type).toBe('string')
    expect(rundt.function.parameters.required).toEqual(['kartId'])
  })

  it('kartverktøyene tar stedsnavn i «sted» og krever ikke koordinater', () => {
    // v4.4.3: modellen gjenbrukte lat/lon fra et annet sted i samtalen, så
    // «Sirikjerke i Øvre Eiker» ga et kart over Stormoen. Nå geokoder appen.
    for (const navn of ['lag_kart', 'foreslaa_nytt_kart']) {
      const t = AI_TOOLS.find((x) => x.function.name === navn)
      expect(t.function.parameters.properties.sted.type, navn).toBe('string')
      expect(t.function.parameters.required, navn).toEqual([])
    }
  })

  it('analyser_stinett er deklarert uten påkrevde argumenter', () => {
    // required: [] med vilje — llama nekter å kalle verktøy der et required-
    // felt må hentes ut av kontekst-JSON-en («function definitions are not
    // comprehensive enough»). losKart faller uansett tilbake til kontekstens
    // kartId når argumentet mangler.
    const t = AI_TOOLS.find((x) => x.function.name === 'analyser_stinett')
    expect(t).toBeDefined()
    expect(t.function.parameters.required).toEqual([])
    expect(t.function.parameters.properties.kartId.type).toBe('string')
    expect(t.function.parameters.properties.minTurKm.type).toBe('number')
  })
})

describe('erStinettSporsmaal', () => {
  it('gjenkjenner stinett-spørsmål på varierte formuleringer', () => {
    for (const sp of [
      'Hvor mange kilometer sti i kartet',
      'Hvor mange kilometer tursti i kartet',
      'hvor mye sti er det her?',
      'Hvor mange km sti er det på Røst?',
      'Hva er den lengste turen jeg kan gå?',
      'lengste sammenhengende stitur?',
      'Hvilken tur er bratteste tur?',
      'analyser stinettet',
    ]) expect(erStinettSporsmaal(sp), sp).toBe(true)
  })
  it('slår ikke inn på andre spørsmål', () => {
    for (const sp of [
      'Hvor høyt er Konnerudkollen?',
      'Lag en rundtur fra parkeringen',
      'Hvor langt er det til Oslo?',
      'Hva heter vannet sør i kartet?',
      '',
    ]) expect(erStinettSporsmaal(sp), sp).toBe(false)
  })
})

describe('stinettSvarTekst', () => {
  it('bygger norsk sammendrag med avrundet total og lengste tur', () => {
    const tekst = stinettSvarTekst({
      kartKm: { bredde: 6.1, hoyde: 11.2 },
      totalStiTekst: 'mer enn 240 km',
      stinett: { totalStiKm: 240 },
      lengsteVandringKm: 11.5,
      treff: 4,
      turer: [{ type: 'AtilB', lengdeKm: 9.2, stigningM: 310 }],
    })
    expect(tekst).toContain('mer enn 240 km turstier')
    expect(tekst).toContain('6,1 × 11,2 km')
    expect(tekst).toContain('11,5 km')
    expect(tekst).toContain('4 turforslag')
    expect(tekst).toContain('9,2 km med 310 m stigning')
  })

  it('takler små nett uten turforslag og uten kartKm', () => {
    const tekst = stinettSvarTekst({
      stinett: { totalStiKm: 9.7 },
      lengsteVandringKm: 1.8,
      treff: 0,
      turer: [],
    })
    expect(tekst).toContain('9,7 km tursti')
    expect(tekst).toContain('minstekravet')
    expect(stinettSvarTekst(null)).toBe('')
  })
})

describe('harOppdiktedeTurtall', () => {
  it('fanger rutetall modellen ikke kan kjenne', () => {
    // Ekte tilfelle: turen ble aldri beregnet, men modellen svarte med tall.
    expect(harOppdiktedeTurtall(
      'Turen er tegnet inn i kartet ditt. Den er 4,7 km lang med 180 høydemeter stigning og en gangtid på 1 time 14 minutter.',
    )).toBe(true)
    // v4.8.4 (Bondivann→Vardåsen): kallet ble skrevet som tekst og aldri
    // utført, så disse tallene er diktet opp — «349 moh» er brukerens eget tall
    // speilet tilbake. Vakten kjenner setningen igjen; feilen var at den var
    // gatet på turSendt, som er null når ingen tur ble sendt.
    expect(harOppdiktedeTurtall(
      'Turen er tegnet inn i kartet ditt. Den er 11,9 km lang, med 349 moh stigning og en gangtid på 3 timer 11 minutter.',
    )).toBe(true)
    expect(harOppdiktedeTurtall('Ruten er 3.2 km.')).toBe(true)
    expect(harOppdiktedeTurtall('Det tar ca 45 min å gå.')).toBe(true)
    expect(harOppdiktedeTurtall('Stigningen er 210 m.')).toBe(true)
  })
  it('godtar bekreftelser uten tall', () => {
    expect(harOppdiktedeTurtall('Jeg åpner kartet og beregner turen nå.')).toBe(false)
    expect(harOppdiktedeTurtall('Turen er sendt til kartet — vil du se den i 3D?')).toBe(false)
    expect(harOppdiktedeTurtall('')).toBe(false)
  })
})

describe('paastaarTegnetTur', () => {
  it('kjenner igjen påstander om at turen finnes', () => {
    expect(paastaarTegnetTur('Turen er tegnet inn i kartet ditt. Den er 4,7 km lang.')).toBe(true)
    expect(paastaarTegnetTur('Ruten er beregnet og tegnes inn nå.')).toBe(true)
    expect(paastaarTegnetTur('Rundturen er sendt til kartet.')).toBe(true)
  })

  it('lar ærlige svar med tall passere', () => {
    // v4.8.9: disse ble byttet ut med «Jeg fikk ikke tegnet turen …» fordi
    // vakten bare så etter tall.
    expect(paastaarTegnetTur('Det er mer enn 370 km turstier i kartet (kartet er 12,0 × 12,0 km).')).toBe(false)
    expect(paastaarTegnetTur('Den lengste sammenhengende strekningen er 18,4 km.')).toBe(false)
    expect(paastaarTegnetTur('Otersjøen ligger 612 moh.')).toBe(false)
    expect(paastaarTegnetTur('Jeg fant 3 turforslag — det lengste er en tur på 12,1 km med 340 m stigning.')).toBe(false)
    // Tilbudet som avslutter stinettSvarTekst er ikke en påstand.
    expect(paastaarTegnetTur(stinettSvarTekst({
      stinett: { totalStiKm: 372.4 },
      totalStiTekst: 'mer enn 370 km',
      kartKm: { bredde: 12, hoyde: 12 },
      lengsteVandringKm: 18.4,
      treff: 2,
      turer: [{ type: 'tur', lengdeKm: 12.1, stigningM: 340 }],
    }))).toBe(false)
    expect(paastaarTegnetTur('')).toBe(false)
  })

  it('fanger påstanden UTEN tall (v5.0.1)', () => {
    // Den faktisk observerte løgnen: Sørenga → Maridalsvannet ga to markører og
    // ingen strek, men svaret meldte turen som ferdig. Setningen har ingen tall,
    // så vakten som krevde tall så den aldri.
    expect(paastaarTegnetTur('Turen fra Sørenga til Maridalsvannet er tegnet inn i kartet. Vil du se den i 3D?')).toBe(true)
    expect(paastaarTegnetTur('Ruten er lagt inn i kartet.')).toBe(true)
  })

  it('regner den deterministiske «beregner nå»-teksten som ærlig', () => {
    // turSvarTekst uten rute lover bare at beregningen er i gang — den skal
    // ikke trigge vakten som erstatter den med seg selv.
    expect(paastaarTegnetTur(turSvarTekst({ type: 'tur' }))).toBe(false)
  })
})

describe('paastaarNyttKart', () => {
  it('kjenner igjen påstander om at et nytt kart er opprettet', () => {
    // Faktisk observert: ingen verktøy kjørte, chatten ble stående åpen.
    expect(paastaarNyttKart('Jeg åpner «Nytt turkart» med Hurum i Asker som senter. Du kan endre kartnavn, størrelse og andre innstillinger senere.')).toBe(true)
    expect(paastaarNyttKart('Jeg lager et kart over Hurumlandet nå.')).toBe(true)
    expect(paastaarNyttKart('Kartet er opprettet.')).toBe(true)
    expect(paastaarNyttKart('Jeg bygger kartet nå — det tar 15–60 sekunder.')).toBe(true)
    expect(paastaarNyttKart('Byggeskjemaet er åpnet.')).toBe(true)
  })

  it('lar tilbud og spørsmål passere', () => {
    expect(paastaarNyttKart('Vil du at jeg skal lage et kart over Hurum?')).toBe(false)
    expect(paastaarNyttKart('Skal jeg opprette et kart der?')).toBe(false)
    expect(paastaarNyttKart('Si fra hvis du vil at jeg lager et kart over området.')).toBe(false)
    expect(paastaarNyttKart('Du kan søke etter steder på nett for å finne koordinatene.')).toBe(false)
  })

  it('forveksler ikke «åpner kartet» med et NYTT kart', () => {
    // Den deterministiske tur-teksten sier nettopp dette, og den er sann.
    expect(paastaarNyttKart(turSvarTekst({ type: 'tur' }))).toBe(false)
    expect(paastaarNyttKart('Jeg åpner kartet Vardåsen for deg.')).toBe(false)
    expect(paastaarNyttKart('Kartet er 12,0 × 12,0 km.')).toBe(false)
    expect(paastaarNyttKart('')).toBe(false)
  })
})

describe('turSvarTekst', () => {
  it('uten forhåndsberegning: ingen tall i det hele tatt', () => {
    const tur = turSvarTekst({ type: 'tur' })
    expect(tur).toContain('beregner turen')
    expect(harOppdiktedeTurtall(tur)).toBe(false)
    expect(turSvarTekst({ type: 'rundtur' })).toContain('rundturen')
    expect(turSvarTekst({ type: 'tur', vis3d: true })).toContain('3D')
  })

  it('med forhåndsberegnet rute: ekte tall i norsk form', () => {
    const tekst = turSvarTekst({
      type: 'tur',
      rute: { lengdeKm: 4.7, stigningM: 180, fallM: 120, gangtidMin: 74 },
    })
    expect(tekst).toContain('4,7 km')
    expect(tekst).toContain('180 høydemeter')
    expect(tekst).toContain('1 t 14 min')
    expect(tekst).toContain('tegnes inn')
  })

  it('tar med snap-merknaden når målet ligger utenfor stinettet', () => {
    const tekst = turSvarTekst({
      rute: { lengdeKm: 3, gangtidMin: 45, snapMerknad: 'Ruten går så nær som stinettet kommer — målet 158 m fra nærmeste sti.' },
    })
    expect(tekst).toContain('158 m')
    expect(tekst).not.toContain('høydemeter')   // uten DEM: ingen påstand om stigning
  })
})

describe('merk_i_kartet', () => {
  it('krever ingen argumenter og tar navn, koordinater og fjern', () => {
    const t = AI_TOOLS.find((x) => x.function.name === 'merk_i_kartet')
    expect(t).toBeDefined()
    expect(t.function.parameters.required).toEqual([])
    expect(t.function.parameters.properties.navn.type).toBe('string')
    expect(t.function.parameters.properties.lat.type).toBe('number')
    expect(t.function.parameters.properties.fjern.type).toBe('boolean')
  })

  it('gir norsk statuslinje for merking og fjerning', () => {
    expect(toolStatusLabel('merk_i_kartet', { navn: 'Stordammen' })).toContain('Stordammen')
    expect(toolStatusLabel('merk_i_kartet', { fjern: true })).toContain('Fjerner')
  })
})

describe('merkeSvarTekst', () => {
  it('bekrefter markeringen uten å ramse opp koordinater', () => {
    const tekst = merkeSvarTekst({ navn: 'Bijjie Gaajsjaevrie' })
    expect(tekst).toContain('Bijjie Gaajsjaevrie')
    expect(tekst).toContain('rosa')
    expect(tekst).not.toMatch(/\d/)
  })

  it('sier hvilket sted som vant rangeringen, og hvor mange det ble målt mot', () => {
    const tekst = merkeSvarTekst({
      navn: 'Storsjøen',
      rangering: { kategori: 'vann', retning: 'storst', antall: 14, storrelse: '~2,1 km²' },
    })
    expect(tekst).toContain('Storsjøen')
    expect(tekst).toContain('største av 14 vann')
    expect(tekst).toContain('~2,1 km²')
  })

  it('sier fra når elveflater ble holdt utenfor rangeringen', () => {
    const tekst = merkeSvarTekst({
      navn: 'Storsjøen',
      rangering: { kategori: 'vann', retning: 'storst', antall: 12, storrelse: '~2,1 km²', elverUtelatt: 2 },
    })
    expect(tekst).toContain('2 elveflater er holdt utenfor')
    expect(tekst).toContain('regnes ikke som innsjø')
    expect(merkeSvarTekst({
      navn: 'Storsjøen',
      rangering: { kategori: 'vann', retning: 'storst', antall: 12, elverUtelatt: 1 },
    })).toContain('Én elveflate er holdt utenfor')
    // Ingen elver utelatt → ingen støy i svaret.
    expect(merkeSvarTekst({
      navn: 'Storsjøen',
      rangering: { kategori: 'vann', retning: 'storst', antall: 12, elverUtelatt: 0 },
    })).not.toContain('elveflate')
  })

  it('nevner kartet bare når det er et ANNET av brukerens kart', () => {
    // byttetKart settes fra v6.5.81 KUN ved et ekte bytte i biblioteket. Et sted
    // lenger ute i det samme arket merkes uten et ord om hvor det lå — begrepet
    // «kartflis» var appens indre oppdeling, ikke noe brukeren har bedt om.
    const bytte = merkeSvarTekst({ navn: 'Kvitvatnet', byttetKart: 'Rondane vest' })
    expect(bytte).toContain('kartet «Rondane vest»')
    expect(bytte).not.toContain('flis')
    expect(merkeSvarTekst({ navn: 'Kvitvatnet' })).not.toContain('flis')
  })

  it('bøyer superlativet riktig for topper og for minste', () => {
    expect(merkeSvarTekst({ navn: 'Vardåsen', rangering: { kategori: 'topp', retning: 'storst', antall: 9, storrelse: '349 moh' } }))
      .toContain('den høyeste av 9 topper')
    expect(merkeSvarTekst({ navn: 'Andedammen', rangering: { kategori: 'vann', retning: 'minst', antall: 3 } }))
      .toContain('det minste av 3 vann')
    expect(merkeSvarTekst({ navn: 'Eneste', rangering: { kategori: 'vann', retning: 'storst', antall: 1 } }))
      .toContain('det største vannet i kartet')
  })

  it('sier fra når markeringen lå i en annen kartflis', () => {
    expect(merkeSvarTekst({ navn: 'Kvitvatnet', byttetKart: 'Otersjøen nord' }))
      .toContain('Otersjøen nord')
  })

  it('bekrefter fjerning', () => {
    expect(merkeSvarTekst({ fjernet: true })).toContain('fjernet')
  })
})

describe('tolkKategoriOnske', () => {
  it('leser superlativ + kategori ut av det brukeren skrev', () => {
    expect(tolkKategoriOnske('største innsjø i kartet')).toEqual({ kategori: 'vann', retning: 'storst' })
    expect(tolkKategoriOnske('den største innsjøen')).toEqual({ kategori: 'vann', retning: 'storst' })
    expect(tolkKategoriOnske('minste tjern')).toEqual({ kategori: 'vann', retning: 'minst' })
    expect(tolkKategoriOnske('det største vannet i kartet')).toEqual({ kategori: 'vann', retning: 'storst' })
    expect(tolkKategoriOnske('høyeste topp')).toEqual({ kategori: 'topp', retning: 'storst' })
    expect(tolkKategoriOnske('laveste toppen')).toEqual({ kategori: 'topp', retning: 'minst' })
    // Bar kategori uten superlativ: fortsatt en oversikt, ikke et stedsnavn.
    expect(tolkKategoriOnske('vann')).toEqual({ kategori: 'vann', retning: null })
  })

  it('lar stedsnavn være stedsnavn', () => {
    // Kritisk: disse skal slå opp navnet, ikke rangere kartets vann.
    for (const navn of [
      'Andedammen', 'Stordammen', 'Bijjie Gaajsjaevrie', 'Storsjøen',
      'Vardåsen', 'Tjernsrudtjernet', '',
    ]) expect(tolkKategoriOnske(navn), navn).toBe(null)
  })
})

describe('velgEtterStorrelse', () => {
  const vann = [
    { navn: 'Andedammen', arealM2: 4_000, areal: '~4000 m²' },
    { navn: 'Storsjøen', arealM2: 2_100_000, areal: '~2,1 km²' },
    { navn: 'Midttjern', arealM2: 90_000, areal: '~9 ha' },
    { navn: 'Uten areal' },
  ]

  it('velger største, ikke første — det var v4.8.10-feilen', () => {
    const r = velgEtterStorrelse(vann, { kategori: 'vann', retning: 'storst' })
    expect(r.valgt.navn).toBe('Storsjøen')
    expect(r.antall).toBe(3)
    expect(r.utenTall).toBe(1)
  })

  it('velger minste når brukeren ba om det', () => {
    expect(velgEtterStorrelse(vann, { kategori: 'vann', retning: 'minst' }).valgt.navn)
      .toBe('Andedammen')
  })

  it('rangerer topper på høyde', () => {
    const topper = [{ navn: 'Lille', moh: 320 }, { navn: 'Store', moh: 980 }]
    expect(velgEtterStorrelse(topper, { kategori: 'topp' }).valgt.navn).toBe('Store')
    expect(velgEtterStorrelse(topper, { kategori: 'topp', retning: 'minst' }).valgt.navn).toBe('Lille')
  })

  it('lar ikke en elveflate vinne «største innsjø»', () => {
    // Drammenselva-tilfellet: kartets største blå flate, men ikke et vann.
    const medElv = [
      { navn: 'Innsjø uten navn (~3,4 km²)', arealM2: 3_400_000, elv: true },
      { navn: 'Storsjøen', arealM2: 2_100_000, areal: '~2,1 km²' },
      ...vann.slice(0, 1),
    ]
    const r = velgEtterStorrelse(medElv, { kategori: 'vann', retning: 'storst' })
    expect(r.valgt.navn).toBe('Storsjøen')
    expect(r.antall).toBe(2)
    expect(r.elverUtelatt).toBe(1)
  })

  it('rangerer elveflater med når kategorien ikke er vann', () => {
    // «høyeste topp» skal ikke filtrere på elv i det hele tatt.
    const topper = [{ navn: 'Høy', moh: 900, elv: true }, { navn: 'Lav', moh: 100 }]
    expect(velgEtterStorrelse(topper, { kategori: 'topp' }).valgt.navn).toBe('Høy')
  })

  it('gir null når alle vannene er elveflater', () => {
    expect(velgEtterStorrelse(
      [{ navn: 'Elva', arealM2: 3_400_000, elv: true }], { kategori: 'vann' },
    )).toBe(null)
  })

  it('gir null når ingen rader har tallet', () => {
    expect(velgEtterStorrelse([{ navn: 'A' }, { navn: 'B' }], { kategori: 'vann' })).toBe(null)
    expect(velgEtterStorrelse([], { kategori: 'vann' })).toBe(null)
  })
})

describe('erMerkeOnske / paastaarMerking', () => {
  it('kjenner igjen at brukeren ber om merking', () => {
    for (const sp of [
      'Kan du merke det', 'merk Stordammen', 'Marker det største vannet',
      'vis meg hvor det er', 'kan du highlighte det',
    ]) expect(erMerkeOnske(sp), sp).toBe(true)
    for (const sp of [
      'Hvor mange km sti i kartet', 'Lag en rundtur', '',
      'Hvilke steder har jeg markert i kartet?', 'Hvor høyt ligger stedsmerkene mine?',
      'hva har jeg merket her',
    ]) {
      expect(erMerkeOnske(sp), sp).toBe(false)
    }
  })

  it('skiller påstand fra tilbud', () => {
    expect(paastaarMerking('Vannet Bijjie Gaajsjaevrie er merket i kartet.')).toBe(true)
    expect(paastaarMerking('Stedet er markert med en rosa ring.')).toBe(true)
    expect(paastaarMerking('Vil du at jeg skal merke det i kartet?')).toBe(false)
    expect(paastaarMerking('Skal jeg markere det for deg?')).toBe(false)
    expect(paastaarMerking('Det største vannet i kartet er Bijjie Gaajsjaevrie.')).toBe(false)
  })
})

describe('losLagNokler', () => {
  const LAG = [
    { key: 'sti', label: 'Sti' },
    { key: 'kontur', label: 'Høydekurver' },
    { key: 'bygning', label: 'Hus og hytter' },
    { key: 'kulturminne', label: 'Kultur­minner' },   // myk bindestrek
  ]
  it('godtar både nøkkel og norsk etikett', () => {
    expect(losLagNokler(['sti', 'Høydekurver'], LAG).nokler).toEqual(['sti', 'kontur'])
    expect(losLagNokler(['kontur'], LAG).nokler).toEqual(['kontur'])
  })
  it('matcher etiketter med myk bindestrek og delvis treff', () => {
    expect(losLagNokler(['kulturminner'], LAG).nokler).toEqual(['kulturminne'])
    expect(losLagNokler(['hus'], LAG).nokler).toEqual(['bygning'])
  })
  it('forstår vinter-ord som ikke står i etikettene', () => {
    const VINTER = [
      { key: 'lysloype', label: 'Ski- og lysløyper' },
      { key: 'heistrase', label: 'Heistrasé' },
      { key: 'slalombakke', label: 'Slalombakke' },
    ]
    expect(losLagNokler(['skiløyper', 'langrenn', 'lysløypa'], VINTER)).toEqual({ nokler: ['lysloype'], ukjente: [] })
    expect(losLagNokler(['skiheis', 'slalåmbakker', 'alpin'], VINTER)).toEqual({ nokler: ['heistrase', 'slalombakke'], ukjente: [] })
  })
  it('deduplikerer og rapporterer ukjente', () => {
    const r = losLagNokler(['sti', 'Sti', 'enhjørninger'], LAG)
    expect(r.nokler).toEqual(['sti'])
    expect(r.ukjente).toEqual(['enhjørninger'])
  })
  it('tåler tom og manglende input', () => {
    expect(losLagNokler(undefined, LAG).nokler).toEqual([])
    expect(losLagNokler('sti', LAG).nokler).toEqual(['sti'])   // enkeltverdi
  })
})

describe('losTemaNokkel', () => {
  const TEMAER = [
    { key: 'light', label: 'Standard' },
    { key: 'dark', label: 'Mørk' },
    { key: 'sepia', label: 'Sepia' },
  ]
  it('godtar nøkkel, etikett og norske omskrivinger', () => {
    expect(losTemaNokkel('dark', TEMAER)).toBe('dark')
    expect(losTemaNokkel('Mørk', TEMAER)).toBe('dark')
    expect(losTemaNokkel('mørkt', TEMAER)).toBe('dark')
    expect(losTemaNokkel('dark mode', TEMAER)).toBe('dark')
    expect(losTemaNokkel('nattkart', TEMAER)).toBe('dark')
    expect(losTemaNokkel('sepia', TEMAER)).toBe('sepia')
  })
  it('finner tilbake til standardpaletten', () => {
    for (const s of ['lyst', 'standard', 'vanlige farger', 'normal']) {
      expect(losTemaNokkel(s, TEMAER), s).toBe('light')
    }
  })
  it('null for ukjent og tomt ønske', () => {
    expect(losTemaNokkel('turkis', TEMAER)).toBeNull()
    expect(losTemaNokkel('', TEMAER)).toBeNull()
  })
})

describe('temaOnskeFra', () => {
  const TEMAER = [
    { key: 'light', label: 'Lys (ISOM)' },
    { key: 'dark', label: 'Mørk' },
    { key: 'mono-sepia', label: 'Sepia' },
    { key: 'mono-slate', label: 'Petrol' },
    { key: 'curves', label: 'Curves' },
    { key: 'forest', label: 'Forest' },
  ]
  it('fanger klare bestillinger — også de modellen bare bekreftet', () => {
    expect(temaOnskeFra('Bytt til curves', TEMAER)).toBe('curves')
    expect(temaOnskeFra('endre tema til sepia', TEMAER)).toBe('mono-sepia')
    expect(temaOnskeFra('bytt til mørkt kart', TEMAER)).toBe('dark')
    expect(temaOnskeFra('sett tema til Petrol', TEMAER)).toBe('mono-slate')
    expect(temaOnskeFra('vis meg forest-temaet', TEMAER)).toBe('forest')
  })
  it('lar spørsmål gå til modellen (den skal liste temaene)', () => {
    for (const s of [
      'Hvilke monokrome tema finnes',
      'hva slags temaer kan du bytte til?',
      'kan du endre tema?',
    ]) expect(temaOnskeFra(s, TEMAER), s).toBeNull()
  })
  it('rører ikke vanlige meldinger', () => {
    for (const s of [
      'Hvor mange innsjøer i kartet?',
      'gå en tur fra Stormoen til Stordammen',
      'skjul navnene',
      '',
    ]) expect(temaOnskeFra(s, TEMAER), s).toBeNull()
  })
})

describe('er3dOnske', () => {
  it('godtar alle bestemte former og formuleringer', () => {
    for (const sp of [
      'se ruta i 3D',          // feilet før: modellen dumpet kallet som tekst
      'se ruten i 3D',
      'Vis turen i 3d',
      'kan jeg se løypa i 3-D?',
      'åpne i 3D',
    ]) expect(er3dOnske(sp), sp).toBe(true)
  })
  it('bart «ja» gjelder bare når 3D nettopp ble tilbudt', () => {
    expect(er3dOnske('ja takk', true)).toBe(true)
    expect(er3dOnske('gjerne', true)).toBe(true)
    expect(er3dOnske('ja takk', false)).toBe(false)
  })
  it('rører ikke andre spørsmål', () => {
    for (const sp of ['hvor mange km sti i kartet', 'lag en rundtur', '']) {
      expect(er3dOnske(sp, true), sp).toBe(false)
    }
  })
})

describe('formatGangtid', () => {
  it('under en time i minutter, over i t + min', () => {
    expect(formatGangtid(45)).toBe('45 min')
    expect(formatGangtid(74)).toBe('1 t 14 min')
    expect(formatGangtid(120)).toBe('2 t 00 min')
    expect(formatGangtid(0.2)).toBe('1 min')
  })
})

describe('forhaandsberegnTur', () => {
  // Kart 1×1 km forankret i UTM 32N, med én sti langs y=500 (SVG-meter).
  const META = { minE: 500000, minN: 6600000, widthM: 1000, heightM: 1000 }
  function kartSvg(d = 'M0,500L1000,500') {
    const { document } = parseHTML(
      `<html><body><svg viewBox="0 0 1000 1000">
         <g data-layer="roads" data-iso="505"><path d="${d}"/></g>
       </svg></body></html>`,
    )
    return document.querySelector('svg')
  }
  // SVG-meter → WGS84 → tilbake, så testen bruker samme projeksjon som appen.
  const somWgs84 = (x, y) => svgToWgs84(x, y, META)

  it('beregner ekte lengde og gangtid for A→B', () => {
    const res = forhaandsberegnTur({
      svgEl: kartSvg(), meta: META,
      punkter: [somWgs84(0, 500), somWgs84(1000, 500)],
    })
    expect(res.rute.lengdeKm).toBeCloseTo(1, 1)
    expect(res.rute.gangtidMin).toBeGreaterThan(10)
    expect(res.rute.stigningM).toBeUndefined()   // ingen DEM → ingen påstand
    expect(res.rute.snapMerknad).toBeUndefined()
  })

  it('mål 250 m fra stien (sentroide i et vann): rute + merknad', () => {
    const res = forhaandsberegnTur({
      svgEl: kartSvg(), meta: META,
      punkter: [somWgs84(0, 500), somWgs84(1000, 250)],
    })
    expect(res.rute).toBeDefined()
    expect(res.rute.snapMerknad).toMatch(/målet 250 m/i)
  })

  it('mål 450 m unna: ærlig feil FØR navigering', () => {
    const res = forhaandsberegnTur({
      svgEl: kartSvg(), meta: META,
      punkter: [somWgs84(0, 500), somWgs84(1000, 50)],
    })
    expect(res.feil).toMatch(/i nærheten av målet/i)
    expect(res.rute).toBeUndefined()
  })

  it('kart uten stier: ingenRute (navigerer som før, uten tall)', () => {
    const { document } = parseHTML('<html><body><svg viewBox="0 0 1000 1000"></svg></body></html>')
    const res = forhaandsberegnTur({
      svgEl: document.querySelector('svg'), meta: META,
      punkter: [somWgs84(0, 500), somWgs84(1000, 500)],
    })
    expect(res.ingenRute).toBe(true)
  })
})

describe('toolStatusLabel', () => {
  it('har norsk statuslinje for stinett-analysen', () => {
    expect(toolStatusLabel('analyser_stinett', {})).toBe('Analyserer stinettet …')
  })
})

describe('buildTourQuery', () => {
  it('bygger query som parseTourQuery i MapView leser tilbake', () => {
    const q = buildTourQuery({
      fraLat: 59.7412, fraLon: 10.1934,
      tilLat: 59.7211, tilLon: 10.1533,
      navn: 'Stormoen–Konnerudkollen',
    })
    const tur = parseTourQuery(q)
    expect(tur.origin.lat).toBeCloseTo(59.7412, 4)
    expect(tur.dest.lon).toBeCloseTo(10.1533, 4)
    expect(tur.name).toBe('Stormoen–Konnerudkollen')
  })

  it('åpner 3D kun når vis3d er satt (brukeren må be om det)', () => {
    expect(buildTourQuery({ fraLat: 1, fraLon: 2, tilLat: 3, tilLon: 4 }).v3d).toBeUndefined()
    const q = buildTourQuery({ fraLat: 1, fraLon: 2, tilLat: 3, tilLon: 4, vis3d: true })
    expect(parseTourQuery(q).open3d).toBe(true)
  })

  it('utelater turnavn når det mangler', () => {
    const q = buildTourQuery({ fraLat: 1, fraLon: 2, tilLat: 3, tilLon: 4 })
    expect(q.tn).toBeUndefined()
  })
})

describe('buildRundturQuery', () => {
  it('bygger rundtur-query som parseTourQuery leser tilbake (dest=null, via satt)', () => {
    const q = buildRundturQuery({
      origoLat: 59.7412, origoLon: 10.1934,
      viaLat: 59.7211, viaLon: 10.1533,
      navn: 'Rundtur Konnerudkollen',
    })
    const tur = parseTourQuery(q)
    expect(tur.dest).toBeNull()
    expect(tur.origin.lat).toBeCloseTo(59.7412, 4)
    expect(tur.via).toHaveLength(1)
    expect(tur.via[0].lon).toBeCloseTo(10.1533, 4)
    expect(tur.open3d).toBe(false)
    expect(tur.name).toBe('Rundtur Konnerudkollen')
  })

  it('setter v3d kun når vis3d er sann', () => {
    expect(buildRundturQuery({ origoLat: 1, origoLon: 2, viaLat: 3, viaLon: 4 }).v3d).toBeUndefined()
    expect(buildRundturQuery({ origoLat: 1, origoLon: 2, viaLat: 3, viaLon: 4, vis3d: true }).v3d).toBe('1')
  })
})

describe('buildLagKartQuery', () => {
  it('bygger query som parseShareInvite i MapPickerContent leser, med auto=1', () => {
    const q = buildLagKartQuery({ lat: 59.813746, lon: 10.414616, km: 4, navn: 'Vardåsen' })
    expect(q).toEqual({ lat: '59.81375', lon: '10.41462', km: '4', hl: 'Vardåsen', auto: '1' })
  })

  it('clamper km til 1–16 og defaulter til 4', () => {
    expect(buildLagKartQuery({ lat: 1, lon: 2, km: 99 }).km).toBe('16')
    expect(buildLagKartQuery({ lat: 1, lon: 2, km: 0.2 }).km).toBe('1')
    expect(buildLagKartQuery({ lat: 1, lon: 2 }).km).toBe('4')
  })

  it('bærer tur-navnene gjennom byggingen (tfn/ttn) når begge er satt', () => {
    const q = buildLagKartQuery({
      lat: 59.8, lon: 9.9, navn: 'Sirikjerke',
      turFraNavn: 'Brynsetertjern', turTilNavn: 'Sirikjerke', vis3d: true,
    })
    expect(q.tfn).toBe('Brynsetertjern')
    expect(q.ttn).toBe('Sirikjerke')
    expect(q.v3d).toBe('1')
    // MapView leser dem tilbake når kartet er bygget og indeksen er klar.
    const nav = parseTourNameQuery(q)
    expect(nav.fromName).toBe('Brynsetertjern')
    expect(nav.toName).toBe('Sirikjerke')
    expect(nav.open3d).toBe(true)
  })

  it('krever BEGGE tur-navnene — ett alene gir ingen tur', () => {
    const q = buildLagKartQuery({ lat: 1, lon: 2, turFraNavn: 'Bare start' })
    expect(q.tfn).toBeUndefined()
    expect(parseTourNameQuery(q)).toBeNull()
  })

  it('utelater hl uten navn og kutter lange navn til 60 tegn', () => {
    expect(buildLagKartQuery({ lat: 1, lon: 2 }).hl).toBeUndefined()
    expect(buildLagKartQuery({ lat: 1, lon: 2, navn: 'x'.repeat(80) }).hl).toHaveLength(60)
  })
})

describe('kmUtenforBbox', () => {
  // Konnerudkollen-aktig kart: ~4×4 km rundt (59.72, 10.15).
  const bbox = { south: 59.702, north: 59.738, west: 10.114, east: 10.186 }

  it('gir 0 for punkter innenfor kartet', () => {
    expect(kmUtenforBbox(bbox, { lat: 59.72, lon: 10.15 })).toBe(0)
    expect(kmUtenforBbox(bbox, { lat: 59.703, lon: 10.185 })).toBe(0)
  })

  it('gir ~km-avstand for punkter utenfor (feil navnebror milevis unna)', () => {
    // ~20 km nord for kartet — som Stormoen-tilfellet.
    const km = kmUtenforBbox(bbox, { lat: 59.918, lon: 10.15 })
    expect(km).toBeGreaterThan(19)
    expect(km).toBeLessThan(21)
  })

  it('tåler manglende bbox og ugyldige punkter (0 = slipp gjennom)', () => {
    expect(kmUtenforBbox(null, { lat: 60, lon: 10 })).toBe(0)
    expect(kmUtenforBbox({ south: 59, north: 60, west: 9, east: 11 }, { lat: NaN, lon: 10 })).toBe(0)
  })
})

describe('bboxAvstandKm', () => {
  const a = { south: 59.70, north: 59.72, west: 10.10, east: 10.14 }
  it('0 for overlappende/berørende bokser (nabofliser i mosaikk)', () => {
    expect(bboxAvstandKm(a, { south: 59.70, north: 59.72, west: 10.14, east: 10.18 })).toBe(0)
    expect(bboxAvstandKm(a, a)).toBe(0)
  })
  it('~km-avstand for adskilte bokser', () => {
    const km = bboxAvstandKm(a, { south: 59.74, north: 59.76, west: 10.10, east: 10.14 })
    expect(km).toBeGreaterThan(1.8)
    expect(km).toBeLessThan(2.6)
  })
})

describe('metaFraSvgEl', () => {
  const fake = (attr) => ({ getAttribute: () => attr })
  it('leser utmBbox-nestet data-meta (mapBuilder-formen)', () => {
    const m = metaFraSvgEl(fake(JSON.stringify({
      utmBbox: { minE: 561000, minN: 6620000 }, widthM: 2044.5, heightM: 2042.3,
    })))
    expect(m).toEqual({ minE: 561000, minN: 6620000, widthM: 2044.5, heightM: 2042.3 })
  })
  it('null ved manglende/ugyldig data-meta', () => {
    expect(metaFraSvgEl(fake(null))).toBeNull()
    expect(metaFraSvgEl(fake('{"widthM":100}'))).toBeNull()
  })
})

describe('kmMellom', () => {
  it('regner luftlinje omtrent riktig (Drammen–Oslo ~35 km)', () => {
    const km = kmMellom({ lat: 59.744, lon: 10.204 }, { lat: 59.913, lon: 10.752 })
    expect(km).toBeGreaterThan(30)
    expect(km).toBeLessThan(40)
  })
})

describe('projectForModel', () => {
  it('projiserer kompakt og tåler hull i data', () => {
    const ut = projectForModel(
      [{ id: 'kart_a', navn: 'Håøya', meta: { widthM: 4200 }, updatedAt: 't1' }, { id: 'kart_b' }],
    )
    expect(ut.kart[0]).toEqual({ id: 'kart_a', navn: 'Håøya', kmBredde: 4.2, sistEndret: 't1' })
    expect(ut.kart[1].navn).toBe('Uten navn')
    expect(ut.kart[1].kmBredde).toBeNull()
    expect(ut.grusruter).toBeUndefined()
  })
})

// Chatten og kartflaten MÅ være enige om hva «arket mitt» er. Fram til v5.19.9
// tok chatten bare fliser som RØRTE den aktive (WGS84-bbox ≤ 0,3 km), mens
// useGhostTiles tegner tre flis-bredder ut. Resultatet: søkefeltet listet
// «Stormoen · i naboflis», chatten svarte «fant ingen treff i dette kartet».
describe('velgMosaikkFliser', () => {
  const FLIS_M = 8000
  // Flis n hakk nord (og k hakk øst) for den aktive, på samme gitter.
  const flis = (n, k = 0, over = {}) => ({
    id: `flis_${k}_${n}`,
    bbox: { south: 60 + n * 0.072, north: 60.072 + n * 0.072, west: 10 + k * 0.144, east: 10.144 + k * 0.144 },
    utmBbox: {
      minE: 500000 + k * FLIS_M, maxE: 508000 + k * FLIS_M,
      minN: 6600000 + n * FLIS_M, maxN: 6608000 + n * FLIS_M,
    },
    ...over,
  })
  const AKTIV = flis(0)
  const navnene = (liste) => liste.slice(1).map((e) => e.id)

  it('tar med flisa TO hakk nord — regresjonen fra Stormoen-søket', () => {
    // Den lå 8,00 km unna, altså 27× utenfor den gamle 0,3 km-terskelen.
    expect(navnene(velgMosaikkFliser(AKTIV, [AKTIV, flis(2)]))).toEqual(['flis_0_2'])
  })

  it('rekker like langt som kartflaten, og ikke lenger', () => {
    // 8 km-fliser: areal-taket (32 × 32 km) gir 16 fliser, og radien følger det.
    const kandidater = [AKTIV, flis(1), flis(3), flis(16), flis(17)]
    expect(navnene(velgMosaikkFliser(AKTIV, kandidater)))
      .toEqual(['flis_0_1', 'flis_0_3', 'flis_0_16'])
    expect(MOSAIKK_RADIUS_FLISER).toBe(3)
  })

  it('sorterer naboene nærmest først, så tidlig treff stopper lastingen', () => {
    expect(navnene(velgMosaikkFliser(AKTIV, [AKTIV, flis(3), flis(1), flis(2)])))
      .toEqual(['flis_0_1', 'flis_0_2', 'flis_0_3'])
  })

  it('siler bort et overlappende kart som ikke ligger på flis-gitteret', () => {
    // Gammel bbox-regel slapp dette inn og lot det spise en plass i nabolista.
    const skjevt = {
      id: 'gammelt_kart',
      bbox: { south: 60.01, north: 60.06, west: 10.01, east: 10.10 },
      utmBbox: { minE: 501234, maxE: 507234, minN: 6601234, maxN: 6607234 },
    }
    expect(navnene(velgMosaikkFliser(AKTIV, [AKTIV, skjevt, flis(1)]))).toEqual(['flis_0_1'])
  })

  it('lar en eldre post uten utmBbox bli med — bakerst', () => {
    const gammel = { id: 'uten_utm', bbox: { south: 60.072, north: 60.144, west: 10, east: 10.144 } }
    expect(navnene(velgMosaikkFliser(AKTIV, [AKTIV, gammel, flis(2)])))
      .toEqual(['flis_0_2', 'uten_utm'])
  })

  it('faller helt tilbake til bbox-regelen når AKTIV flis er for gammel', () => {
    const { utmBbox, ...aktivUtenUtm } = AKTIV
    expect(navnene(velgMosaikkFliser(aktivUtenUtm, [aktivUtenUtm, flis(1), flis(2)])))
      .toEqual(['flis_0_1'])
  })
})

describe('kartinnhold-pekere og omvei', () => {
  it('pekereFraSvar plukker treff, objekt og nærmeste', async () => {
    const { pekereFraSvar } = await import('./lendeAiTools.js')
    const p = pekereFraSvar({
      objekt: { id: 'fm:1', navn: 'A', type: 'kulturminne', lat: 1, lon: 2 },
      treff: [{ id: 'km:2', navn: 'B', type: 'kulturminne', lat: 3, lon: 4, naermeste: { id: 'sti:0', navn: 'Sti', type: 'sti', lat: 5, lon: 6 } }],
    })
    expect(p.map((x) => x.id)).toEqual(['fm:1', 'km:2', 'sti:0'])
    expect(pekereFraSvar({ feil: 'x' })).toEqual([])
  })

  it('turSvarTekst sier fra om omveien', async () => {
    const { turSvarTekst } = await import('./lendeAiTools.js')
    const t = turSvarTekst({ rute: { lengdeKm: 2.4, stigningM: 180, gangtidMin: 50, omveiMerknad: 'Luftlinja er bare 0,8 km.' } })
    expect(t).toContain('2,4 km')
    expect(t).toContain('Luftlinja er bare 0,8 km.')
  })
})

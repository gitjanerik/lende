import { describe, it, expect } from 'vitest'
import {
  SNARVEIER, STANDARD_REKKEFOLGE, MAKS_I_RAD, normaliserRekkefolge, snarveierIRekkefolge,
  flyttSnarvei, antallKolonner, antallRader, passSkala,
  gitterIndeks, gitterForskyvning, flettSynligRekkefolge, SNARVEI_MIN_H,
  SNARVEI_NIVAER, draSpenn,
} from './snarveier.js'

describe('cellas minstehøyde', () => {
  it('holder WCAG 2.5.5 sitt AAA-mål', () => {
    // Navnene står alltid fra v7.7.6, så det finnes bare ETT tall — og cella
    // er en trykkflate på et kart man betjener med tommelen.
    expect(SNARVEI_MIN_H).toBeGreaterThanOrEqual(44)
  })
})

describe('katalogen', () => {
  it('har unike ider og en etikett per funksjon', () => {
    const ider = SNARVEIER.map(s => s.id)
    expect(new Set(ider).size).toBe(ider.length)
    expect(SNARVEIER.every(s => s.label && s.aria)).toBe(true)
  })
  it('bærer funksjonene, «Valg», og chatten HELT sist (v7.8.17)', () => {
    // Søket og de eksterne kartene er fortsatt ute (v7.2.0). Innstillingene kom
    // tilbake som snarvei i v7.6.0, og chatten i v7.8.17 — den siste bak «Valg»,
    // fordi et spørsmål til Lende er noe man skriver når man har stoppet.
    expect(STANDARD_REKKEFOLGE).toEqual(
      ['posisjon', 'stifinner', 'tre-d', 'maaling', 'stier', 'skraa', 'runde', 'annotering',
       'sporing', 'natt', 'hjelp', 'innstillinger', 'chat'])
    expect(STANDARD_REKKEFOLGE.slice(0, MAKS_I_RAD)).toHaveLength(5)
    expect(STANDARD_REKKEFOLGE.at(-1)).toBe('chat')
    expect(STANDARD_REKKEFOLGE).not.toContain('sok')
  })
  it('holder etikettene korte — de setter kolonnebredden (v7.6.0)', () => {
    // Alle cellene er like brede, så den LENGSTE etiketten koster for alle ni.
    // «Annotering» gjorde hver celle så bred som det ordet og halverte antallet
    // som fikk plass på en telefon; kortformene er det som kjøpte plassen
    // tilbake da navnene sluttet å være skjult sammenlagt.
    // «Lagret» (v9.0.45) er det ene bestilte unntaket på seks tegn.
    for (const s of SNARVEIER) expect(s.label.length).toBeLessThanOrEqual(s.id === 'stier' ? 6 : 5)
    expect(SNARVEIER.find(s => s.id === 'posisjon').label).toBe('GPS')
    expect(SNARVEIER.find(s => s.id === 'stifinner').label).toBe('Rute')
    expect(SNARVEIER.find(s => s.id === 'stier').label).toBe('Lagret')
    expect(SNARVEIER.find(s => s.id === 'annotering').label).toBe('Merk')
    expect(SNARVEIER.find(s => s.id === 'hjelp').label).toBe('Info')
    expect(SNARVEIER.find(s => s.id === 'chat').label).toBe('Chat')
  })
  it('lar `aria` bære det fulle navnet der etiketten er en kortform', () => {
    // Det er ikke to navn på samme ting: «Merk» leses sammen med ikonet, mens
    // en skjermleser bare får ordet. Der finnes ingen kolonnebredde å spare.
    const merk = SNARVEIER.find(s => s.id === 'annotering')
    expect(merk.aria).toBe('Stedsmerker')
    expect(SNARVEIER.find(s => s.id === 'posisjon').aria).toBe('Posisjon')
  })
  it('kaller innstillingene «Valg» BEGGE steder (v7.6.0)', () => {
    // Etiketten i raden og `aria` på knappen er det samme ordet, og det samme
    // som overskriften i skuffa. Et kort ord i raden og «Innstillinger» i
    // headeren ville vært to navn på samme sted.
    const valg = SNARVEIER.find(s => s.id === 'innstillinger')
    expect(valg.label).toBe('Valg')
    expect(valg.aria).toBe('Valg')
  })
  it('gir posisjonen plass #1, og kompasset er ikke i lista (v7.3.0)', () => {
    // Alle snarveier er likeverdige og sorterbare: den faste venstregruppen er
    // borte. Posisjonen står først i STANDARDEN — altså kan den bare havne bak
    // «Mer» hvis brukeren selv har sortert den dit — og kompasset har forlatt
    // raden helt, til fordel for linjal-boksen nede til venstre.
    expect(STANDARD_REKKEFOLGE[0]).toBe('posisjon')
    expect(STANDARD_REKKEFOLGE).not.toContain('kompass')
  })
  it('bærer ingen knotter — strek og relieff er innstillinger (v7.4.0)', () => {
    // De sto som gruppe-piller ved siden av funksjonene fram til v7.4.0, med
    // en egen form (`gruppe`) og et eget bunn-ark. Begge deler er slettet, og
    // en gjenoppstått `gruppe`-oppføring her ville bygget pille-formen på nytt.
    expect(SNARVEIER.some(s => s.gruppe)).toBe(false)
    expect(STANDARD_REKKEFOLGE).not.toContain('strek')
    expect(STANDARD_REKKEFOLGE).not.toContain('relieff')
  })
})

describe('normaliserRekkefolge', () => {
  it('beholder brukerens rekkefølge', () => {
    // Målt RELATIVT og ikke på indeks: en ny katalog-id kan lande MELLOM to
    // lagrede (se testen under), og det er ikke en omsortering av brukerens
    // valg. Det som må holde, er at «natt» fortsatt kommer før «tre-d».
    const ut = normaliserRekkefolge(['natt', 'tre-d'])
    expect(ut[0]).toBe('natt')
    expect(ut.indexOf('natt')).toBeLessThan(ut.indexOf('tre-d'))
  })
  it('dropper ukjente ider og dubletter', () => {
    const ut = normaliserRekkefolge(['natt', 'finnesikke', 'natt'])
    expect(ut.filter(id => id === 'natt')).toHaveLength(1)
    expect(ut).not.toContain('finnesikke')
  })
  it('legger nye funksjoner bakerst, ikke først', () => {
    const ut = normaliserRekkefolge(['natt'])
    expect(ut[0]).toBe('natt')
    expect(ut).toHaveLength(STANDARD_REKKEFOLGE.length)
  })
  it('setter en ny id ved NABOEN sin, ikke bakerst (v7.8.6)', () => {
    // «Natt» kom inn på plass #9, foran «Valg». En bruker med en lagret liste
    // fra før ville fått den bakerst — altså ETTER innstillingene — og da er
    // plasseringen i katalogen en påstand som bare gjelder ferske brukere.
    // Regelen er FORGJENGEREN: den nye id-en legges rett bak den nærmeste
    // katalog-naboen FØR seg som brukeren faktisk har. Varianten med
    // ETTERFØLGER ble prøvd og målt feil: en liste som starter med «Info» fikk
    // hele resten av katalogen dyttet inn foran seg.
    const lagret = STANDARD_REKKEFOLGE.filter(id => id !== 'natt')
    const ut = normaliserRekkefolge(lagret)
    expect(ut.indexOf('natt')).toBe(ut.indexOf('sporing') + 1)
    expect(ut.indexOf('natt')).toBe(ut.indexOf('hjelp') - 1)
    expect(ut).toEqual(STANDARD_REKKEFOLGE)
  })
  it('setter «Hjelp» mellom «Natt» og «Valg» hos den som har sortert (v7.8.13)', () => {
    // Tegnforklaringen kom inn på plass #10, mellom «Natt» og «Valg». Samme
    // regel som «Natt» fikk i v7.8.6 — forgjengeren avgjør — og her er det den
    // som holder den foran «Valg» i stedet for bakerst.
    const lagret = STANDARD_REKKEFOLGE.filter(id => id !== 'hjelp')
    const ut = normaliserRekkefolge(lagret)
    expect(ut.indexOf('hjelp')).toBe(ut.indexOf('natt') + 1)
    expect(ut.indexOf('hjelp')).toBe(ut.indexOf('innstillinger') - 1)
    expect(ut).toEqual(STANDARD_REKKEFOLGE)
  })
  it('setter chatten bakerst hos den som har sortert (v7.8.17)', () => {
    // Her faller forgjenger-regelen sammen med den gamle «bakerst»-regelen,
    // fordi chatten ER katalogens siste. Testen finnes likevel: flyttes den
    // fram i katalogen en dag, skal en lagret liste følge etter og ikke bli
    // hengende igjen med chatten sist.
    const lagret = STANDARD_REKKEFOLGE.filter(id => id !== 'chat')
    const ut = normaliserRekkefolge(lagret)
    expect(ut.indexOf('chat')).toBe(ut.indexOf('innstillinger') + 1)
    expect(ut).toEqual(STANDARD_REKKEFOLGE)
  })
  it('dropper den slettede «info»-id-en fra en lagret rekkefølge (v9.0.52)', () => {
    const ut = normaliserRekkefolge(['info', 'natt', 'hjelp'])
    expect(ut).not.toContain('info')
    expect(ut.slice(0, 2)).toEqual(['natt', 'hjelp'])
  })
  it('tåler søppel', () => {
    expect(normaliserRekkefolge(null)).toEqual(STANDARD_REKKEFOLGE)
    expect(normaliserRekkefolge('info')).toEqual(STANDARD_REKKEFOLGE)
  })
})

describe('snarveierIRekkefolge', () => {
  it('filtrerer bort de kart-egne på innebygde kart', () => {
    const ider = snarveierIRekkefolge(STANDARD_REKKEFOLGE, { egetKart: false }).map(s => s.id)
    expect(ider).not.toContain('annotering')
    expect(ider).not.toContain('sporing')
    expect(ider).toContain('maaling')
  })
  it('gir alle på egne kart, når chatten også er invitert', () => {
    expect(snarveierIRekkefolge(STANDARD_REKKEFOLGE, { chat: true }))
      .toHaveLength(SNARVEIER.length)
  })
  it('skjuler chatten uten invitasjonstoken (v7.8.17)', () => {
    // Samme port som Lende-FAB-en hadde: uinviterte skal ikke se at funksjonen
    // finnes. Default er AV — en kaller som glemmer flagget viser den ikke,
    // som er den trygge retningen å feile i.
    expect(snarveierIRekkefolge(STANDARD_REKKEFOLGE).map(s => s.id)).not.toContain('chat')
    expect(snarveierIRekkefolge(STANDARD_REKKEFOLGE, { chat: true }).map(s => s.id))
      .toContain('chat')
  })
  it('holder de to portene fra hverandre — kartet og brukeren (v7.8.17)', () => {
    // `kunEgne` gjelder KARTET, `kunChat` gjelder BRUKEREN. Et demokart hos en
    // invitert bruker skal ha chatten men ikke sporet, og motsatt.
    const demoInvitert = snarveierIRekkefolge(STANDARD_REKKEFOLGE,
      { egetKart: false, chat: true }).map(s => s.id)
    expect(demoInvitert).toContain('chat')
    expect(demoInvitert).not.toContain('sporing')
    const egetUinvitert = snarveierIRekkefolge(STANDARD_REKKEFOLGE,
      { egetKart: true, chat: false }).map(s => s.id)
    expect(egetUinvitert).toContain('sporing')
    expect(egetUinvitert).not.toContain('chat')
  })
})

describe('flyttSnarvei', () => {
  it('flytter framover og bakover', () => {
    expect(flyttSnarvei(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
    expect(flyttSnarvei(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b'])
  })
  it('er uendret utenfor rekkevidde', () => {
    expect(flyttSnarvei(['a', 'b'], 0, 5)).toEqual(['a', 'b'])
    expect(flyttSnarvei(['a', 'b'], -1, 0)).toEqual(['a', 'b'])
    expect(flyttSnarvei(['a', 'b'], 1, 1)).toEqual(['a', 'b'])
  })
  it('rører ikke originalen', () => {
    const inn = ['a', 'b']
    flyttSnarvei(inn, 0, 1)
    expect(inn).toEqual(['a', 'b'])
  })
})

describe('antallKolonner', () => {
  it('betaler gap for mellomrommene og ikke for første kolonne', () => {
    // 3 × 70 px + 2 × 4 px gap = 218.
    expect(antallKolonner(70, 218, 4, 8)).toBe(3)
    expect(antallKolonner(70, 217, 4, 8)).toBe(2)
  })
  it('gulvet er én kolonne — et gitter uten celler er bare et håndtak', () => {
    expect(antallKolonner(200, 10, 4, 8)).toBe(1)
  })
  it('taket er antall snarveier, ellers blir det tomme kolonner', () => {
    expect(antallKolonner(44, 4000, 4, 8)).toBe(8)
  })
  it('gir null uten en målt cellebredde', () => {
    expect(antallKolonner(0, 500, 4, 8)).toBe(0)
  })
})

describe('antallRader', () => {
  it('runder opp — siste rad kan være halvfull', () => {
    expect(antallRader(8, 4)).toBe(2)
    expect(antallRader(8, 3)).toBe(3)
    expect(antallRader(8, 8)).toBe(1)
  })
  it('gir null før gitteret er målt', () => {
    expect(antallRader(8, 0)).toBe(0)
    expect(antallRader(0, 4)).toBe(0)
  })
})

describe('gitterIndeks', () => {
  // 9 snarveier i et 4-kolonners gitter: tre rader, den siste med én celle.
  const idx = (x, y) => gitterIndeks(x, y, 60, 50, 4, 9)

  it('leser kolonne og rad av punktet', () => {
    expect(idx(5, 5)).toBe(0)
    expect(idx(65, 5)).toBe(1)
    expect(idx(5, 55)).toBe(4)
    expect(idx(185, 55)).toBe(7)
  })
  it('klemmes til gitteret, ikke til rektangelet', () => {
    // Siste rad har bare plass 8; et punkt langt til høyre der skal ikke gi 11.
    expect(idx(230, 120)).toBe(8)
    expect(idx(-500, -500)).toBe(0)
    expect(idx(5000, 5000)).toBe(8)
  })
  it('gir null før stegene er målt', () => {
    expect(gitterIndeks(100, 100, 0, 50, 4, 9)).toBe(0)
    expect(gitterIndeks(100, 100, 60, 50, 0, 9)).toBe(0)
  })
})

describe('gitterForskyvning', () => {
  it('lar alt utenfor strekningen stå', () => {
    expect(gitterForskyvning(0, 2, 5, 4)).toEqual({ dKol: 0, dRad: 0 })
    expect(gitterForskyvning(7, 2, 5, 4)).toEqual({ dKol: 0, dRad: 0 })
    expect(gitterForskyvning(2, 2, 5, 4)).toEqual({ dKol: 0, dRad: 0 })
  })
  it('skyver de mellomliggende ett hakk MOT den som dras', () => {
    // 2 → 5: plassene 3, 4 og 5 rykker ned til 2, 3 og 4.
    expect(gitterForskyvning(3, 2, 5, 4)).toEqual({ dKol: -1, dRad: 0 })
    expect(gitterForskyvning(5, 2, 5, 4)).toEqual({ dKol: -1, dRad: 0 })
    // 5 → 2: samme strekning, motsatt vei. Plass 3 er siste celle i rad 1 og
    // rykker opp til første celle i rad 2 — ett hakk, men en ny rad.
    expect(gitterForskyvning(3, 5, 2, 4)).toEqual({ dKol: -3, dRad: 1 })
    expect(gitterForskyvning(4, 5, 2, 4)).toEqual({ dKol: 1, dRad: 0 })
  })
  it('bytter RAD når hakket krysser en radkant', () => {
    // Plass 4 er første celle i rad 2; ett hakk ned er siste celle i rad 1.
    expect(gitterForskyvning(4, 1, 6, 4)).toEqual({ dKol: 3, dRad: -1 })
    expect(gitterForskyvning(3, 6, 1, 4)).toEqual({ dKol: -3, dRad: 1 })
  })
  it('står stille uten et gyldig drag', () => {
    expect(gitterForskyvning(1, -1, -1, 4)).toEqual({ dKol: 0, dRad: 0 })
    expect(gitterForskyvning(1, 0, 2, 0)).toEqual({ dKol: 0, dRad: 0 })
  })
})

describe('flettSynligRekkefolge', () => {
  const full = [...STANDARD_REKKEFOLGE]
  const skjulte = ['annotering', 'sporing']
  const synlig = full.filter(id => !skjulte.includes(id))

  it('beholder alle idene', () => {
    const ny = flettSynligRekkefolge(full, [...synlig].reverse())
    expect([...ny].sort()).toEqual([...full].sort())
  })
  it('gir den synlige rekkefølgen forrang', () => {
    const snudd = [...synlig].reverse()
    const ny = flettSynligRekkefolge(full, snudd)
    expect(ny.filter(id => !skjulte.includes(id))).toEqual(snudd)
  })
  it('lar en skjult id følge den synlige den lå etter', () => {
    // Standarden er ... runde, annotering, sporing, natt ... — flytter vi
    // «runde» bakerst, skal Annotering og Sporing bli med dit.
    const utenRunde = synlig.filter(id => id !== 'runde')
    const ny = flettSynligRekkefolge(full, [...utenRunde, 'runde'])
    expect(ny.slice(-3)).toEqual(['runde', 'annotering', 'sporing'])
  })
  it('holder en skjult id først når den lå først', () => {
    const ny = flettSynligRekkefolge(['sporing', ...synlig], synlig)
    expect(ny[0]).toBe('sporing')
  })
})

describe('draSpenn — skuffas tre nivåer', () => {
  it('har tre nivåer: sammenlagt, radene, knottene', () => {
    expect(SNARVEI_NIVAER).toBe(2)
  })

  it('åpner ETT nivå per drag nedover', () => {
    expect(draSpenn(0, true)).toEqual({ lo: 0, hi: 1 })
    expect(draSpenn(1, true)).toEqual({ lo: 1, hi: 2 })
  })

  it('minimerer i ETT steg oppover, uansett nivå', () => {
    // Dette er hele asymmetrien: fra knottene skal ett sveip opp gi kartet
    // tilbake. Hakkene i draget er spennets to ender, så `pickSnapTarget`
    // kan per konstruksjon ikke dokke på mellomnivået.
    expect(draSpenn(2, false)).toEqual({ lo: 0, hi: 2 })
    expect(draSpenn(1, false)).toEqual({ lo: 0, hi: 1 })
  })

  it('gir et tomt spenn i endene, så draget ikke kan skyte forbi', () => {
    expect(draSpenn(2, true)).toEqual({ lo: 2, hi: 2 })
    expect(draSpenn(0, false)).toEqual({ lo: 0, hi: 0 })
  })

  it('tåler en halvveis posisjon og et tall utenfor rekkevidde', () => {
    // Slippes fingeren midt i en animasjon og et nytt drag starter, er `fra`
    // ikke et helt tall. Ned skal fortsatt sikte på NESTE hakk.
    expect(draSpenn(0.4, true)).toEqual({ lo: 0.4, hi: 1 })
    expect(draSpenn(1.6, true)).toEqual({ lo: 1.6, hi: 2 })
    expect(draSpenn(9, true)).toEqual({ lo: 2, hi: 2 })
    expect(draSpenn(-3, false)).toEqual({ lo: 0, hi: 0 })
  })
})

// LIGGENDE-KLEMMEN (v7.8.31). Den er det motsatte spørsmålet av
// `antallKolonner`: antallet er gitt, og cellene må gi etter.
describe('passSkala', () => {
  it('lar cellene stå urørt når de får plass', () => {
    // 6 × 50 + 5 × 4 = 320, og det er under budsjettet.
    expect(passSkala(50, 400, 4, 6)).toBe(1)
    // Akkurat på grensa teller som plass.
    expect(passSkala(50, 320, 4, 6)).toBe(1)
  })

  it('blåser aldri opp en rad som alt har plass', () => {
    // Halve budsjettet brukt — svaret er fortsatt 1, ikke 2.
    expect(passSkala(30, 800, 4, 6)).toBe(1)
  })

  it('klemmer akkurat nok til at raden går opp', () => {
    // 6 × 60 + 5 × 4 = 380 mot 320 ledig. Gapene er FASTE (de bæres ikke av
    // cellenes zoom), så rommet cellene deler på er 320 − 20 = 300.
    expect(passSkala(60, 320, 4, 6)).toBeCloseTo(300 / 360, 6)
  })

  it('har et gulv — en uleselig etikett er ingen løsning', () => {
    expect(passSkala(400, 320, 4, 6)).toBe(0.35)
    // Gapene alene sprenger budsjettet: ingen faktor redder det.
    expect(passSkala(40, 10, 4, 6)).toBe(0.35)
  })

  it('svarer 1 på tomme eller ugyldige mål', () => {
    expect(passSkala(0, 320, 4, 6)).toBe(1)
    expect(passSkala(50, 320, 4, 0)).toBe(1)
  })
})

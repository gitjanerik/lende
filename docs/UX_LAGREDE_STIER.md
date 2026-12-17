# UX-forslag: lagrede stier

Status: forslag (des. 2026), ingen kode. Gjelder Stifinner (A→B) og Runde.

## 0. Grunnidé

En lagret sti er **en linje brukeren eier på dette kartet**, akkurat som et
GPS-spor. Den skal derfor IKKE bli en ny ting med eget ark, egen liste og egen
snarvei. Mønsteret finnes: `useTrackRecorder` lagrer `entry.tracks[]` i
SVG-meter, og `DrawerTracksTab` lister dem med øye (vis/skjul), navn, tall,
GPX og slett. Stiene blir en søsterliste i samme ark.

Regelen fra CLAUDE.md («FUNKSJON og INNSTILLING»): å lagre, velge og følge en
sti er FUNKSJON (punkt-ark/snarvei). Å velge hva som tas med i en fil er
INNSTILLING på utgangen (Eksport-fana).

## 1. Datamodell (det UX-en hviler på)

```
entry.stier[] = {
  id, navn, opprettet,
  type: 'sti' | 'rundtur',
  coordinates,            // SVG-meter, som tracks — geometrien ER sannheten
  lengthM, stigningM, fallM, gangtidMin,
  oppskrift: { start, maal, via[], rtv?, ri? },   // for lenke-deling
  synlig: true,
}
```

- **Geometrien lagres, ikke bare oppskriften.** Stinettet kan endre seg ved
  neste bygg (ny OSM-bake), og en lagret tur som stille blir en annen tur er
  verre enn ingen. Oppskriften følger med bare for lenke-delingen (§6).
- `projectMetaEntry` (mapStorage) stripper `annotations`/`tracks` fra lista.
  «Mine kart» trenger tallene, så meta-projeksjonen må bære
  `antallStier` og `antallStedsmerker` (regnet ved `saveMap`). Kart lagret
  før feltet fantes viser ingenting til de lagres neste gang — samme
  «(–) er ikke 0»-tanke som lag-tellingen.
- Innebygde kart (`BUILTIN`) kan ikke lagre (som `kunEgne` for Merk/Spor):
  «Lagre»-knappen vises ikke der.

## 2. «Lagre» i rute-panelet

I dag er panelet (MapModeChips, `showing`): forslagene, Via-chips, tall, så
tre fullbredde-knapper stablet: **Bruk rute** (primær), **Vis turen i 3D**,
**Spør Lende om turen**. En fjerde stablet knapp gjør panelet høyere enn
kartet tåler. Forslag: primærknappen står, de sekundære blir en rad med like
fliser (ikon over kort etikett — samme `FLIS`-form som punkt-arket, v9.0.1):

```
┌───────────────────────────────────────┐
│ ① 6,2 km · 1 t 50  ② 7,0 km  ③ 8,1 km │
│ [Via 1 ×]  [+ Via]                     │
│ Valgt rute: ↑320 m ↓310 m              │
│ ┌───────────────────────────────────┐ │
│ │        ✓  Bruk rute               │ │  primær, min-h-11
│ └───────────────────────────────────┘ │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│ │   ☆+    │ │   ⬡     │ │   💬    │   │  min-h-11, like brede
│ │ Lagre   │ │   3D    │ │ Spør    │   │
│ └─────────┘ └─────────┘ └─────────┘   │
└───────────────────────────────────────┘
```

Samme «Lagre» står i følge-pillens chip-rad (`Til forslag · Del · Vis i 3D ·
Spør Lende` → `… · Lagre`).

**Hva skjer ved trykk — ett trykk, ingen dialog:**
1. Valgt forslag lagres straks med **auto-navn**:
   - sti: «{nærmeste sted ved start} → {nærmeste sted ved mål}»
     (`findNearestPlace`, som chatten alt bruker), f.eks. «Sandtjern → Vardåsen»
   - rundtur: «Runde fra {sted} · 6,2 km»
   - uten stedsnavn: «Sti 17. des.»
2. Flisa blir **«Lagret ✓»** (deaktivert, `aria-disabled`), så et dobbelttrykk
   ikke lager to. Samme geometri lagret fra før → samme tilstand, ingen kopi.
3. Toast (aria-live): «Lagret som «Sandtjern → Vardåsen»» med knappen
   **Gi navn**, som åpner `RenameMapDialog`-mønsteret (samme ark, egen tittel).

Begrunnelse: et navnefelt FØR lagring er et skjema midt i ute-situasjonen;
auto-navnet er godt nok i 90 % av tilfellene, og retting er ett trykk unna.

## 3. Hvor stiene listes og velges

**Spor-arket blir «Stier og spor»** (snarvei-id `sporing` beholdes for lagrede
rekkefølger; etikett «Stier», aria «Stier og spor»). To seksjoner, stier
først fordi de er planen og spor er dagboka:

```
┌ ═══ ─────────────────────────── A  × ┐
│ Stier og spor                         │
│ LAGREDE STIER (3)                     │
│ 👁  Sandtjern → Vardåsen          ⋯   │
│     6,2 km · ↑320 m · ca. 1 t 50      │
│ 👁  Runde fra Kolsås · 8,4 km     ⋯   │
│ ◌   Sti 12. des.                  ⋯   │
│                                       │
│ GPS-SPOR (2)                          │
│ [● Start opptak]                      │
│ 👁  Tur 14. des.  ▁▃▅▇▅▃  4,1 km  ⋯   │
└───────────────────────────────────────┘
```

- **Øyet** = vis/skjul på kartet (`aria-pressed`), som spor i dag.
- **Trykk på raden = velg**: stien vises, kartet rammer den inn
  (`visHeleRuta`/`ruteUtsnitt.js` gjenbrukes), arket legger seg ned, og en
  **sti-pille** tar plassen der følge-pillen står:

```
┌─────────────────────────────────────┐
│ Sandtjern → Vardåsen          ˄  ×  │
│ 6,2 km · ↑320 ↓310 · ca. 1 t 50     │
│ [▶ Følg] [Del] [3D] [Spør Lende]    │
└─────────────────────────────────────┘
```
  «Følg» legger stien inn i Stifinner som eneste forslag og går til
  `following` — ingen ny følge-modus.
- **⋯** åpner rad-menyen: Gi nytt navn · Eksporter GPX · Slett.
- **Trykk på linja i kartet** velger den også (v2; treffsone 44 px i
  skjermrom, samme tanke som nålene i 3D). Lista er tastatur-veien.
- Tom tilstand: «Ingen lagrede stier. Finn en med Sti eller Runde og trykk
  Lagre.» — ikke skjul seksjonen; den lærer bort funksjonen.

*Beslutning for eieren:* alternativet er en egen snarvei «Stier». Den koster
en plass i dokka og deler et ark med noe som ser helt likt ut. Jeg anbefaler
det felles arket.

## 4. Visuell stil på kartet

| Linje | Stil |
|---|---|
| Aktive forslag (Stifinner) | uendret — valgt forslag tykk, alternativer tynne |
| **Lagret sti** | **ISOM-løypefiolett** (overtrykk, ~#a626ff), heltrukket 0,5 mm med lys glorie; startprikk og mål-dobbelsirkel i samme farge |
| GPS-spor | uendret (rosa/brukerens stil) |
| Valgt lagret sti | samme farge, +50 % strek og glorie; de andre lagrede tones til 50 % |

Fiolett er orienteringens eget språk for «planlagt løype», står fritt mot
ISOM-paletten og er tydelig adskilt fra forslagenes farge. Rosa spor og
fiolett sti kan ligge nær hverandre i kulør — **må prøves i Natt og i
Stemning-temaene**; om de flyter sammen, gis sporet stiplet strek.
Strekbredden følger `--stroke-scale` som alt annet (zoom-kompensert).

## 5. Slett

**Angre-toast, ikke `confirm()`.** En sti er billig å lage og lett å slette
ved et feiltrykk i en meny; toasten «Slettet «…» · Angre» (6 s) er riktig
vekt. `confirm()` er forbeholdt hele kart (MapLibrary), der tapet er stort.
Slettes den VALGTE stien, lukkes sti-pillen. *(Spor bør få samme mønster —
egen sak.)*

## 6. Deling

**Lenke (useKartDeling):** sti-pillens «Del» deler kartets oppskrift +
stiens oppskrift (de eksisterende `olat/olon/dlat/dlon/rtv/ri` + via + navn i
`tn`). Mottakeren bygger kartet, Stifinner regner ruta på nytt og lander i
følge-modus — som delt tur i dag (`useDeltTur`) — og får «Lagre»-flisa.
Ærlig begrensning: lenka deler OPPSKRIFTEN, så ruta kan bli litt annerledes
hos mottakeren. Det er lenkas natur (CLAUDE.md: to veier, med vilje).

**Fil (.lendekart):** stiene følger med som standard — samme begrunnelse som
stjerneminnene (v6.5.53): en lagret sti er kuratering, «dette er turen», og
har verdi hos mottakeren. Stedsmerker og spor forblir private som standard,
men blir et VALG (§7). `PERSONLIGE_FELTER` blir dermed en standard, ikke en
lov: pakkingen tar imot en `taMed`-liste.

## 7. Eksport og «Ta med»

Ny seksjon øverst i Eksport-fana (over «Sann nord»), og **den samme
komponenten** brukes i «Del som offline-fil», så valget gjøres likt begge
steder (én komponent, `TaMedValg.vue`):

```
TA MED I FILA
☑ Lagrede stier (3)          ˅    ← utvides: én hake per sti
☐ Stedsmerker (5)                  røde dråper med navn
☑ Stjernemerkede kulturminner (2)
☐ GPS-spor (2)                     bare offline-fil og GPX
```

Standarder: stier **på** (synlige stier hakes av som utgangspunkt),
stedsmerker **av**, stjerner **på** (status quo for fil), spor **av**.
Rader med 0 vises ikke. Valget huskes per kart.

Hva hver utgang gjør med valgene:

| Utgang | Stier | Stedsmerker | Stjerner |
|---|---|---|---|
| SVG / PNG / PDF / Skriv ut | fiolett overtrykk + nr. og navn i kolofonen («① Sandtjern → Vardåsen 6,2 km ↑320 m») | dråpe + etikett | statisk stjerne (ringen strippes fortsatt) |
| **Ny: Lagre .gpx** | `<trk>` per sti | `<wpt>` | `<wpt>` |
| Offline-fil | data | data | data (som i dag) |

- GPX-knappen blir femte knapp i rutenettet (eller erstatter «Skriv ut» på
  rad to og gir 3+2). `buildRouteGpx`/`buildGpx` i `gpxExport.js` gjenbrukes;
  waypoints er det GPS-klokker faktisk viser.
- Teknisk merknad: `printExport.stripRuntimeOverlays` fjerner brukerlaget i
  dag. Valgene legges til ETTER strippingen i klonen, i arkets egne mm, så
  fila ikke arver skjerm-stil.

## 8. Telleren i «Mine kart»

I dag: én gul ★-pille (stjernemerkede kulturminner) til venstre i
handlingsraden, borte ved null. Forslag: **én samlet merke-gruppe** på samme
plass, med opptil tre segmenter, hvert borte ved null:

```
[ ⟋ 3 │ 💧 5 │ ★ 2 ]                         ⤓   🗑
  fiolett  rød    gul
```

- Én pille med tynne skillestreker, ikke tre løse: tre runde chips ved siden
  av nedlastings-ikonet blir støy, én gruppe leses som «innhold i kartet».
- Ikon + tall, farge bare på ikonet (tallet i `text-ink-2`), så kontrasten er
  målbar i begge temaer. Stjernen beholder gult fordi den alt har det.
- Hvert segment er en egen knapp (h-11, 44 px treffhøyde) som åpner kartet med
  riktig ark: stier → «Stier og spor», merker → «Stedsmerker», stjerne → som
  `openStjerne` i dag.
- aria-label: «3 lagrede stier på {kart} – vis i kartet» (entall/flertall
  som `stjerneTittel`).
- *Merk:* eierens «lagrede steder (med stjernemarkering)» — stjernen teller i
  dag KULTURMINNER, ikke brukerens stedsmerker. Forslaget gir dem hvert sitt
  segment i stedet for å blande dem.

## 9. Chatten

Ren funksjon `stierForChat` i `lib/mapContext.js`, ved siden av
`stedsmerkerForChat` og med samme form. I chat-watchen i MapView:

```
ctx.lagredeStier = [{ nr, navn, type, lengdeM, stigningM, fallM,
  estimertGangtidMin, start:{lat,lon,naermesteSted}, maal:{…},
  hoyesteM, lavesteM, synlig, lagret }]           // maks 10, + antallTotalt
ctx.valgtSti = { …samme, profil: [{ km, moh }] }   // hver 250 m, bare valgt
```

- Profilen gis bare for den VALGTE stien — det er den spørsmålene gjelder
  («hvor er den bratteste bakken?»), og ti profiler sprenger konteksten.
- Sti-pillens «Spør Lende» åpner chatten med stien valgt; uten valg kan
  brukeren fortsatt spørre «hvilken av stiene mine er kortest?».
- `aktivTur` (Stifinner) står urørt; følger man en lagret sti, er den begge.

## 10. Tilgjengelighet

- Alle nye knapper ≥ 44 px (fliser, rader, segmenter); X/A i arket som før.
- Øye: `aria-pressed`; «Lagret ✓»: `aria-disabled` + synlig tekst, ikke bare
  ikon. Toasten i `role="status"`.
- Avkrysning er ekte `<input type="checkbox">` med `<label>`; underlista for
  enkeltstier er `aria-expanded` på utvid-knappen.
- Farge bærer aldri alene: sti/merke/stjerne har hver sin FORM i telleren og
  på kartet. Fiolett og rosa måles mot hvert tema (`kartFlate.test.js`-mønster).
- Tastatur: lista er veien til å velge (linja i SVG er ikke fokuserbar);
  Escape lukker sti-pillen.
- Tekststørrelse: sti-pille og liste følger `zoom` på innhold, ikke på
  kontrollraden (SkuffHeader-regelen).

## 11. Leveranseplan

**v1 — lagre og bruke**
1. `entry.stier`, meta-tellerne, «Lagre» med auto-navn + toast.
2. «Stier og spor»-arket: vis/skjul, velg (sti-pille, Følg/3D/Spør), slett
   med angre, gi navn.
3. Fiolett stil på kartet.
4. `stierForChat` + `valgtSti` i chat-konteksten.
5. Merke-gruppa i «Mine kart».

**v2 — ut av appen**
6. `TaMedValg` i Eksport-fana: stier/stedsmerker/stjerner i SVG/PNG/PDF.
7. «Lagre .gpx» med stier som spor og merker som waypoints.
8. Samme valg i «Del som offline-fil»; stier med som standard.

**v3 — finpuss**
9. Lenke-deling av en lagret sti. 10. Trykk på linja i kartet.
11. Angre-toast også for GPS-spor.

## 12. Beslutninger for eieren

1. Felles ark «Stier og spor» (anbefalt) eller egen snarvei «Stier»?
2. Fiolett løypefarge — eller en annen, f.eks. brukerens sti-farge fra Kartstil?
3. Stedsmerker i offline-fil: av som standard (anbefalt) — eller på?
4. Angre-toast for sletting (anbefalt) — eller `confirm()` som for kart?
5. GPX: egen knapp i Eksport-fana (anbefalt) eller bare per sti i ⋯-menyen?
6. Lagre geometri (anbefalt) — vi godtar at en delt LENKE kan gi en litt
   annen rute hos mottakeren.

# Plan — v10: kartflata byttes ut med den virtualiserte

**Status: STEG 0–2 LEVERT (v9.0.68).** Avtalt med eieren 22. desember 2026, etter
at betaen (`/lende/beta/`, v9.0.64) var prøvd på telefon.

## Beslutningen

Appen skrives ikke om fra bunnen. **Kartflata byttes**, og panelene blir
stående: hovedmenyen, «Mine kart», skjemaet for nytt kart, innstillingene,
arkene, 3D-viseren og chatten er Vue-komponenter som virker, og de er ikke det
som er tregt. Kartflata selv er ren JS uten rammeverk og eies av
`src/lib/kartflate/`. Å ta Vue helt ut er et eget spørsmål etter v10.

Tre ting eieren har bestemt, og som gjør jobben mindre:

- **Lagrede kart og preferanser trenger ikke videreføres.** Lagringsformatet
  kan endres uten migrering om et steg tjener på det.
- **Det finnes ingen andre brukere å ta hensyn til.** Byttet kan skje i én
  versjon, uten en overgangsperiode med to flater.
- **Versjonen blir 10.0.0**, og «Om appen» skrives om i samme leveranse.

## Hvorfor

Målt i Chromium, 412 × 915, DPR 2, CPU 4× (medianer, 22. desember 2026):

| | Appen | Betaen |
| --- | --- | --- |
| Skallet er oppe | 614 ms | 355 ms |
| Åpne Vardåsen 8 km | 2 671 ms | 966 ms |
| Åpne Gjende 8 km | 2 575 ms | 869 ms |
| Blokkert tid, panorering og zoom, ett ark | referanse | 13–40 ganger lavere |
| Blokkert tid, 3 × 3-ark | referanse | 20–70 ganger lavere |
| Kode for å åpne et kart (gzip) | ca. 480 kB | ca. 51 kB |

Forskjellen kommer av at bare det som ligger i utsnittet står i DOM-en
(`src/lib/virtuellArk.js`), ikke av at Vue er borte.

Det som skal erstattes: `MapView.vue` (4 771 linjer) og de 25 composablene som
er bundet til den monterte SVG-en (9 245 linjer). Det som gjenbrukes uendret:
`src/lib` (35 000 linjer uten rammeverk) og 3D-motoren (15 000).

## Regler for leveransen

- Ett steg er én PR, og hvert steg kan prøves på `/lende/beta/`.
- Appen virker som før til steg 7. Den gamle kartflata røres ikke underveis.
- Hvert steg legger sine sjekker i `npm run royk:beta`.
- Ytelsen har en port fra steg 1. Den måler noder i DOM-en og skrivinger per
  bilde, ikke millisekunder: et tall i ms er en påstand om runnerens fart.

## Stegene

**0. Fingerzoom som i appen — levert i v9.0.66.** Knipet regnes én gang per
bilde, vridning under 1,5° per bilde kastes, fingeren som blir igjen etter et
knip flytter ikke kartet, og grensene gjelder skjermens midtpunkt med en halv
flis slakk. Zoom-gulvet er appens: hele arket i flata.

**1. Kartflata som modul — levert i v9.0.67.** `src/lib/kartflate/` har
indeksen (`virtuellArk.js`), kameraet, flis-byggeren og inngangen
`apneKartflate`: åpne ark, legg til og fjern flis, kameraets tilstand,
hendelser (trykk, endring, ro, montert), omregning mellom skjerm og kart, lag
av og på, tema, og overleggs-lag andre kan tegne i. `beta/visning.js` er sida
rundt modulen. En test holder `document` og `window` ute av mappa.
Ytelses-porten står i `royk:beta` og teller med en MutationObserver: et kort
drag skriver ingenting i arket, et langt drag monterer i høyst fem bilder,
ingenting står montert utenfor den ytre margen, og DOM-en har bare skjelettet
og de monterte bladene.

**2. Uttrykket — levert i v9.0.68.** Relieff (skarpt som vektorbånd fra
appens worker, mjukt som ett bilde per flis), tema-bytte i to bilder, strek- og
tekst-kompensasjon ved dyp zoom, navne-LOD med appens budsjett
(`lib/navneLod.js`, delt), hvile i sann nord, og en oversikts-LOD.
`npm run paritet:beta` åpner samme kart i appen og kartflata, flytter appen med
berøring til fem utsnitt og sammenlikner piksel for piksel: største avvik uten
navn er 0,02 % (tak 1 %). Navnene måles for seg — to regler velger dem, og
avviket der er 0,1–1,2 %. Pariteten fant en feil i APPEN: den åpne bakgrunnen
på ark med N50-skog (`data-areal`) nådde aldri aktiv flis. Den er rettet.

**3. Mosaikken.** Naboflisene i samme indeks, de åtte lende-pilene,
«Fyll hullene» og «Gjør arket firkantet», taket på 32 × 32 km og
varmingen av nabofliser.
*Ferdig når* et ark kan utvides og kappes i betaen med samme regler som i appen.

**4. Bygging.** Terreng-først tegnes inn uten omlasting: previewen, så
N50-arket, så OSM-arket, med bannerne for et ufullstendig kart.
*Ferdig når* «Nytt turkart» kan bygge og vise kartet i betaen.

**5. Overleggene (to PR-er).** Først Stifinner og Runde, måling, lagrede
stier og stedsmerker. Så stjernemerker, kulturminner, NVE-stasjoner, GPS-spor,
nærhetsvarsel og innsjø-knappene.
*Ferdig når* hver av dem har en sjekk som trykker på den i betaen.

**6. Ut av arket.** Eksport til bilde og PDF, `.lendekart`, 3D-teksturen,
søket og chattens kartinnhold leser HELE dokumentet, ikke det som er montert.
*Ferdig når* en eksport fra betaen er lik en eksport fra appen.

**7. Byttet — v10.0.0.** En ny, tynn `MapView` rundt kartflata med de
eksisterende panelene. Den gamle kartflata og composablene som bare tjente den
slettes. `beta/` slettes, og `/beta/` sender til forsiden. «Om appen» skrives
om, kart-seksjonene i `CLAUDE.md` ryddes, og røyk-sjekkene i
`scripts/royk-mapview.mjs` pekes om eller slettes.

## Risiko

- **Farten kan forvitre** når relieff, navne-LOD og mosaikk kommer inn.
  Derfor porten i steg 1, før noe av det legges til.
- **Stille feil i alt som leser hele arket.** Eksporten, 3D-teksturen,
  Stifinnerens stinett, søket og lag-tellingen har alle antatt at arket står i
  DOM-en. Steg 6 finnes for det, og hver leser får en sjekk mot appens svar.
- **Den lange halen i MapView.** Mye oppførsel står bare i `CLAUDE.md` og i
  96 røyk-sjekker. De er sjekklista for steg 7.
- **To kartflater side om side** til steg 7. Feil rettes i begge, eller i
  ingen: betaen får ikke egne regler for noe appen alt har en regel for.

## Kjent, ikke løst

- **Langt utzoomet på et stort ark er tyngre enn nært.** Årsaken er målt
  (steg 2): Chromium går gjennom alt som står montert i hvert bilde der
  kartlaget flytter seg, og i oversikten er alt i bildet. Oversikts-LOD-en tar
  ut det som er under en piksel — 35 700 → 14 500 noder på 3 × 3 fliser — og et
  bilde under panorering gikk fra 62 til 43 ms med CPU 4×. Det er fortsatt ikke
  60 bilder i sekundet der. Neste trinn, om det trengs: slå høydekurvene
  sammen til færre, lengre paths i oversikten.
- **Vridning på et stort ark** blokkerer fortsatt (5,5 s målt på 3 × 3).
  Navnenes motrotasjon har et budsjett, men layout og maling etterpå har ikke.

## Etter v10

**v10.1.0: autofliser som supplement til pilene.** Bestilt av eieren i des.
2026, etter steg 0. Automatisk påfyll av nabofliser er lagt bort tre ganger
(`CLAUDE.md`, «arket utvides BARE på bestilling»), sist fordi arkene blir store
uten bestilling og minnet på telefonen er grensa. Det nye argumentet er
kartflata: en flis utenfor utsnittet står i indeksen, ikke i DOM-en, og
OSM-flisene og nabo-varmingen har alt tatt ventetida ned. Det som må måles før
noe bygges: minnet per flis som bare ligger i indeksen, hvor fort lagringen
vokser, og hvilken regel som utløser et bygg (retning og dveling, ikke
geometri). Pilene blir stående: de sier hvor og hva det koster.

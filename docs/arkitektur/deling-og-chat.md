# Deling av kart, offline-pakke og Lende-chatten

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).

## To veier for deling

- **Lenke og fil er to løsninger på to situasjoner. Ikke slå dem sammen.**
- **Lenka deler oppskriften** (`useKartDeling.js`): utsnitt, ekvidistanse og
  aspekt. Mottakeren bygger sin egen kopi, så begge trenger nett. Innebygde kart
  deles som direkte adresse.
- **Aspektet må være med.** Uten det brukes mottakerens skjermform, og kartet kan
  bli dobbelt så stort som avsenderens.
- **En lagret sti deles som selve streken** (`lib/turStrekLink.js`, `stl`/`stn`), ikke som punkter å rute
  på nytt. En importert tur har ingen vendepunkter, og ny ruting kunne gitt en annen tur. Turer rett
  fra Stifinneren deles fortsatt som punkter.
- **Fila deler hele kartet** (`useKartPakke.js` → `lib/kartPakke.js`): en gzip-et
  `.lendekart` med ferdig SVG, DEM og datalag. Den virker uten dekning.
- **«Del som offline-fil» og nedlastingen i «Mine kart» skal gi samme fil.**
  Begge går gjennom `lib/kartFilDeling.js`.
- **`data-meta` må stå på SVG-en i fila** (`sikreDataMeta`). Den monterte SVG-en
  har den ikke, og uten den kan ikke mottakeren åpne kartet.

## Import av en tur (GPX)

- **GPX har bare streken, så kartet må bygges** (`lib/gpxImport.js`, rene funksjoner). Importen krever
  derfor nett, i motsetning til `.lendekart`.
- **Turen følger med inn i byggeren som `brukerdata`**, en funksjon og ikke ferdige felter. Byggeren
  lagrer kartet to–tre ganger (terreng, N50-ark, fullt), og en sti lagt på etterpå ville blitt
  overskrevet. Id-ene er faste, koordinatene regnes mot arket.
- **Stigningen regnes fra arkets DEM**, ikke fra høydene i fila, så tallet er det samme som i kartet.
- **`importertFra` driver merkelappen i «Mine kart»** (`lib/importMerke.js`): `type: 'gpx'`, `'lenke'`,
  eller ingen type for en kartfil. `avtrykk` kjenner igjen samme tur.
- **Streken tynnes til 1,5 m ved import.** Et opptak på 42 000 punkter ga rykk på ~0,5 s ved hver zoom
  (målt med 4× tregere CPU). Lengde og stigning regnes før tynningen. Filgrensen er 10 MB.
- **Filvelgeren må godta `application/octet-stream`.** Android kjenner ikke `.gpx`.

## Hva av brukerens eget som følger med

- **«Ta med i fila» er ett valg per kart** (`lib/taMed.js`), felles for bildefiler,
  GPX og `.lendekart`, også i «Mine kart».
- **Standarden er bestilt: stier og stjerner er med, stedsmerker og GPS-spor er
  ikke.** En stjerne eller en lagret sti er en anbefaling for turen. Merker og
  spor er en dagbok.
- **Stjernene virker hos mottakeren** fordi nøklene er kildens egne ider
  (`k:`/`f:`). `stjerneminner` skal derfor ikke inn i `PERSONLIGE_FELTER`.
- **Pakka bærer `medtatt`, og leseren slipper bare inn de personlige feltene den
  lista nevner.** En fil uten lista får dem fjernet, så en gammel fil aldri kan
  smugle dem inn.
- **Bildefiler får stjerneringen uten puls, og bare når stjerner er valgt.** Pulsen
  bor i appens CSS og ville blitt tre frosne sirkler. I 3D-teksturen fjernes
  ringen helt.
- **Stier og stedsmerker tegnes på nytt i print-mm i bildefiler**
  (`lib/eksportMerker.js`). Streken i skjermlaget er delt på zoomen.

## Offline-data i fila

- **Lagene virker offline fordi de spør `protectedAreaCache` før nettet.**
  `samleOfflineData` (`lib/offlinePakke.js`) fyller cachen mens det er dekning og
  legger radene i fila. Lag-koden vet ingenting.
- **Nytt lag som hentes i drift: hent det i `samleOfflineData` med nøyaktig samme
  cache-nøkkel som laget slår opp på.** Bommer nøkkelen med én desimal, er fila
  full av data ingen leter etter, og det oppdages først på fjellet.
- **Bboksen kommer fra `wgs84BboxFromMeta` (`utm.js`).** Regn den aldri ut selv.
  Brukerminner er unntaket: de nøkles på kartets lagrede `bbox` når den finnes.
- **Importen gir radene ny levetid** (`skrivOfflineData` → `ttlForKey`). En fil kan
  ha ligget en måned i en chat og ville ellers vært utløpt.
- **Værvarsel pakkes ikke, med vilje.** Med ny levetid ville en månedsgammel
  prognose sett ut som den gjaldt nå. `ttlForKey` gir `vaer1:` 30 minutter.
- **NVE-målinger pakkes**, fordi de alltid vises med sitt eget måletidspunkt.
- **Hver kilde kan feile alene.** Halve datalag er bedre enn ingen fil.

## Forkastet: direkte overføring mellom telefoner

- **Web Bluetooth:** Safari støtter det ikke, og på Android kan en nettside bare
  koble seg til en enhet, ikke annonsere seg som en. To telefoner ser aldri
  hverandre.
- **WebRTC over felles hotspot med QR:** ville virket teknisk, men krever kamera,
  en utveksling begge veier og Apples lokalnett-tillatelse. Eieren vurderte
  kostnaden ved å teste det i felt som for høy.
- **Operativsystemet gjør jobben alt.** `navigator.share({ files })` åpner arket
  der AirDrop, Quick Share og Bluetooth bor, uten nett. Derfor leverer eksporten
  en fil.

## Lende-chatten

- **Chatten leser kartinnholdet, den regner ikke.** Verktøyet `kartinnhold`
  (`lendeAiTools.js`) lager en indeks av kulturminner, NVE-stasjoner og stier
  (`lib/kartInnhold.js`, ren) og svarer med ferdige tall.
- **Cache-nøklene er lagenes egne:** brukerminner på kartets lagrede `bbox`,
  fredede og stasjoner på hjørne-bboksen. En annen nøkkel henter alt på nytt og
  virker ikke offline.
- **Pekerne er koordinater, ikke navn** (`sendMerkeKommando({ punkt: true })`).
  Uten flagget slår MapView opp navnet, og stasjonen «Stordammen» merker vannet
  Stordammen.
- **«Hva er arket mitt?» må besvares likt her og i kartflata.** Chatten bruker
  `velgMosaikkFliser`, kartflata `useArkFliser`. Endrer du rekkevidden i den ene,
  endre den i den andre.
- **Forkastet kilde: Riksantikvarens OGC API for Askeladden**
  (`LokaliteterEnkeltminnerOgSikringssoner`). Målt i november 2026: `geometry:
  null`, og bbox ignoreres. Fredede kulturminner hentes fra Geonorge WFS.

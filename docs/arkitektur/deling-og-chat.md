# Deling av kart, offline-pakke og Lende-chatten

Oversikten og reglene som alltid gjelder, står i [CLAUDE.md](../../CLAUDE.md).
Sier to avsnitt hver sin ting, gjelder det med høyest versjonsnummer.

## chatten leser kartinnholdet, den regner ikke (v8.0.8)

`kartinnhold` i `lendeAiTools.js` bygger en indeks av kulturminner, NVE-stasjoner
og stier (`lib/kartInnhold.js`, ren) og svarer med ferdige tall. Tre ting er
lette å «rydde» bort:
1. **Cache-nøklene er LAGENES.** Brukerminner nøkles på kartets lagrede `bbox`
   (som `useHeritageLayers`), fredede og stasjoner på hjørne-bboxen. En annen
   nøkkel gir en indeks som henter alt på nytt og ikke virker offline.
2. **Pekerne er koordinater, ikke navn** (`sendMerkeKommando({ punkt: true })`).
   Uten flagget slår MapView opp navnet i søkeindeksen, og stasjonen
   «Stordammen» ville merket VANNET Stordammen.
3. **Riksantikvarens OGC API for Askeladden (`LokaliteterEnkeltminnerOgSikringssoner`)
   er MÅLT ubrukelig for kartet** (nov. 2026): `geometry: null` og bbox ignoreres.
   Fredede kulturminner kommer derfor fortsatt fra Geonorge WFS.

## deling av kart har TO veier, og det er med vilje

1. **Lenke (`useKartDeling.js`)** — deler OPPSKRIFTEN: bbox, ekvidistanse,
   aspekt. Mottakeren bygger sin egen kopi. Lett, men krever nett hos begge.
2. **Fil (`useKartPakke.js` → `lib/kartPakke.js`)** — deler HELE kartet som en
   gzip-et `.lendekart`: ferdig SVG, DEM, kulturminner og NVE-stasjoner. Tung,
   men virker uten dekning. Fila går til telefonens delings-ark.

Ikke slå dem sammen. De løser hver sin situasjon, og begge skal stå.

**Stjernemerkede kulturminner FØLGER MED i fila, og det er en beslutning
(v6.5.53).** `PERSONLIGE_FELTER` i `kartPakke.js` stripper markeringer, GPS-spor
og strekstil på vei ut; `stjerneminner` står bevisst IKKE der. En stjerne er
kuratering — «disse er verdt å se på denne turen» — og det er nettopp det som har
verdi for den som får fila, mens markeringer og spor er en dagbok. Nøklene er
kildens egne ider (`k:`/`f:`), altså de samme hos mottakeren, og
`samleOfflineData` tar allerede med begge bboksene og detaljteksten bak hvert
ikon. Ringen strippes derimot i BEGGE klone-stiene i `useKartEksport`: pulsen bor
i app-CSS, så et statisk ark ville vist tre frosne sirkler som leses som en feil
i kartet.

**Datalagene virker offline fordi de allerede sjekker `protectedAreaCache` før
nettet.** Eksporten (`lib/offlinePakke.js`) fyller cachen mens den har dekning,
tar radene med i fila, og importen skriver dem inn igjen med FERSK TTL — en fil
kan ha ligget en måned i en chat. Lag-koden vet ingenting. **Legger du til et nytt
runtime-hentet lag, er det ÉN ting som må gjøres:** hent det i `samleOfflineData`
med nøyaktig samme cache-nøkkel som laget slår opp på.

**Unntaket, og det er med vilje: VÆRVARSEL PAKKES IKKE (v5.21.0).** Det er det
eneste laget der utdatert betyr FEIL og ikke bare mindre presist. Importen
(`skrivOfflineData`) setter FERSK TTL på hver rad — det er hele poenget for
kulturminner og verneområder — men en prognose fra en fil som har ligget en måned
i en chat ville da blitt vist som om den gjaldt nå. `vaer1:`-nøkkelen har derfor
ingen linje i `samleOfflineData`, og `ttlForKey` gir den 30 minutter. Ikke «rett»
dette som en glemt kilde. Bboksen må komme fra
`wgs84BboxFromMeta` (`utm.js`) — den lå i tre kopier fram til v5.20.0, og en
nøkkel som bommer med én desimal gir en fil full av data ingen leter etter.
Det oppdages først når turkameraten står på fjellet.

**Direkte overføring telefon-til-telefon (Bluetooth/WebRTC) er VURDERT OG
FORKASTET (v5.20.1).** Ikke ta det opp igjen uten nye argumenter:

- *Web Bluetooth* er blindvei. Safari/iOS støtter det ikke i det hele tatt, og
  Apple har sagt de ikke vil. På Android er API-et dessuten bare «central»: en
  nettside kan koble seg TIL en dings, men kan ikke selv annonsere seg som en.
  To telefoner ser derfor aldri hverandre. BLE-hastigheten ville uansett gjort
  et 5 MB-kart til flere minutters overføring.
- *WebRTC over felles hotspot med QR-håndhilsning* ville teknisk virket på begge
  plattformer, men krever kamera, QR, en SDP-utveksling som må gå opp, og Apples
  lokalnett-tillatelse. Eieren vurderte test-kostnaden i felt som for høy mot
  gevinsten.
- **Vi har allerede Bluetooth — via operativsystemet.** `navigator.share({files})`
  åpner delings-arket, der AirDrop, Quick Share, Nearby Share og Bluetooth bor.
  Ingen av dem trenger nett. Det er hele poenget med at eksporten leverer en FIL
  og ikke en strøm: OS-et er bedre på nærradio enn vi noen gang blir.
